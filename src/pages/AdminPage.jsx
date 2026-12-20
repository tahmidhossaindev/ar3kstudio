import { useMemo, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  ImagePlus,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import CoverCropImage, {
  DEFAULT_COVER_CROP,
  normalizeCoverCrop,
} from '../components/CoverCropImage';
import initialManifest from '../data/media.json';
import { CATEGORY_META, buildImageUrl } from '../data/portfolio';
import { optimizePhotoForWeb } from '../utils/imageOptimizer';
import { WORK_CARD_LAYOUT } from './WorkPage';

const FOLDER_BY_SLUG = Object.fromEntries(CATEGORY_META.map((c) => [c.slug, c.folder]));

function cloneManifest(m) {
  return {
    covers: { ...(m.covers || {}) },
    coverCrops: {
      portraits: normalizeCoverCrop(m.coverCrops?.portraits),
      couples: normalizeCoverCrop(m.coverCrops?.couples),
      events: normalizeCoverCrop(m.coverCrops?.events),
    },
    galleries: {
      portraits: [...(m.galleries?.portraits || [])],
      couples: [...(m.galleries?.couples || [])],
      events: [...(m.galleries?.events || [])],
    },
    carousel: (m.carousel || []).map((c) => ({
      ...c,
      crop: normalizeCoverCrop(c.crop),
    })),
  };
}

function updateCropEdge(crop, side, rawValue) {
  const val = Math.max(0, Math.min(45, Number(rawValue) || 0));
  const updated = { ...normalizeCoverCrop(crop), [side]: val };
  if (side === 'left' && updated.left + updated.right > 80) {
    updated.left = 80 - updated.right;
  } else if (side === 'right' && updated.left + updated.right > 80) {
    updated.right = 80 - updated.left;
  } else if (side === 'top' && updated.top + updated.bottom > 80) {
    updated.top = 80 - updated.bottom;
  } else if (side === 'bottom' && updated.top + updated.bottom > 80) {
    updated.bottom = 80 - updated.top;
  }
  return updated;
}

const CROP_SIDES = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
];

export default function AdminPage() {
  const fileInputRef = useRef(null);

  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [isLocalPreview, setIsLocalPreview] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [baseManifest, setBaseManifest] = useState(() => cloneManifest(initialManifest));
  const [draft, setDraft] = useState(() => cloneManifest(initialManifest));
  const [activeTab, setActiveTab] = useState('portraits');

  // Pending uploads keyed by `${slug}/${filename}` -> { slug, folder, filename, ratio, base64, previewUrl, origBytes, optimizedBytes }
  const [pendingUploads, setPendingUploads] = useState({});
  const [pendingDeletions, setPendingDeletions] = useState([]);
  const [optimizing, setOptimizing] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [publishState, setPublishState] = useState({
    busy: false,
    step: '',
    error: '',
    commitUrl: '',
    deployStatus: '',
  });

  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const resolveThumbUrl = (slug, filename) => {
    const pending = pendingUploads[`${slug}/${filename}`];
    if (pending) return pending.previewUrl;
    return buildImageUrl(FOLDER_BY_SLUG[slug], filename);
  };

  const hasChanges = useMemo(() => {
    return (
      Object.keys(pendingUploads).length > 0 ||
      pendingDeletions.length > 0 ||
      JSON.stringify(draft) !== JSON.stringify(baseManifest)
    );
  }, [pendingUploads, pendingDeletions, draft, baseManifest]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          isLocalhost
            ? 'API endpoint is offline during local `vite dev`. Use "Open Local Preview" below or deploy to Vercel.'
            : 'Admin API did not respond with JSON.'
        );
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not authenticate.');
      }

      const synced = cloneManifest(data.manifest || initialManifest);
      setBaseManifest(synced);
      setDraft(cloneManifest(synced));
      setIsLocalPreview(false);
      setUnlocked(true);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEnterLocalPreview = () => {
    setAuthError('');
    setIsLocalPreview(true);
    setUnlocked(true);
  };

  const handleFilesSelected = async (fileList) => {
    if (!fileList?.length || activeTab === 'carousel') return;
    const files = Array.from(fileList).filter((f) =>
      /\.(jpe?g|png|webp)$/i.test(f.name) || f.type.startsWith('image/')
    );
    if (!files.length) return;

    setOptimizing(true);
    setPublishState((prev) => ({ ...prev, error: '', commitUrl: '', deployStatus: '' }));

    try {
      const slug = activeTab;
      const folder = FOLDER_BY_SLUG[slug];
      const existingNames = (draft.galleries[slug] || []).map(([name]) => name);
      const newlyAddedNames = [...existingNames];
      const addedEntries = [];
      const newUploadMap = {};

      for (const file of files) {
        const optimized = await optimizePhotoForWeb(file, newlyAddedNames);
        newlyAddedNames.push(optimized.filename);
        addedEntries.push([optimized.filename, optimized.ratio]);
        newUploadMap[`${slug}/${optimized.filename}`] = {
          slug,
          folder,
          ...optimized,
        };
      }

      setPendingUploads((prev) => ({ ...prev, ...newUploadMap }));
      setDraft((prev) => ({
        ...prev,
        galleries: {
          ...prev.galleries,
          [slug]: [...addedEntries, ...(prev.galleries[slug] || [])],
        },
      }));
    } catch (err) {
      setPublishState((prev) => ({
        ...prev,
        error: err.message || 'Could not process selected photo(s).',
      }));
    } finally {
      setOptimizing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveFromGallery = (slug, filename) => {
    const key = `${slug}/${filename}`;
    const wasPending = Boolean(pendingUploads[key]);

    if (wasPending) {
      URL.revokeObjectURL(pendingUploads[key].previewUrl);
      setPendingUploads((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    } else {
      const relPath = `public/images/${FOLDER_BY_SLUG[slug]}/${filename}`;
      setPendingDeletions((prev) => (prev.includes(relPath) ? prev : [...prev, relPath]));
    }

    setDraft((prev) => {
      const remainingGallery = (prev.galleries[slug] || []).filter(
        ([name]) => name !== filename
      );
      const nextCovers = { ...prev.covers };
      const nextCoverCrops = { ...prev.coverCrops };
      if (nextCovers[slug] === filename) {
        nextCovers[slug] = remainingGallery[0]?.[0] || '';
        nextCoverCrops[slug] = { ...DEFAULT_COVER_CROP };
      }
      const nextCarousel = prev.carousel.filter(
        (c) => !(c.categorySlug === slug && c.filename === filename)
      );
      return {
        covers: nextCovers,
        coverCrops: nextCoverCrops,
        galleries: { ...prev.galleries, [slug]: remainingGallery },
        carousel: nextCarousel,
      };
    });
  };

  const handleSetCover = (slug, filename) => {
    setDraft((prev) => ({
      ...prev,
      covers: { ...prev.covers, [slug]: filename },
      coverCrops: {
        ...prev.coverCrops,
        [slug]: { ...DEFAULT_COVER_CROP },
      },
    }));
  };

  const handleUpdateCoverCrop = (slug, side, rawValue) => {
    setDraft((prev) => ({
      ...prev,
      coverCrops: {
        ...prev.coverCrops,
        [slug]: updateCropEdge(prev.coverCrops?.[slug], side, rawValue),
      },
    }));
  };

  const handleResetCoverCrop = (slug) => {
    setDraft((prev) => ({
      ...prev,
      coverCrops: {
        ...prev.coverCrops,
        [slug]: { ...DEFAULT_COVER_CROP },
      },
    }));
  };

  const isInCarousel = (slug, filename) =>
    draft.carousel.some((c) => c.categorySlug === slug && c.filename === filename);

  const handleToggleCarousel = (slug, filename) => {
    setDraft((prev) => {
      const exists = prev.carousel.some(
        (c) => c.categorySlug === slug && c.filename === filename
      );
      if (exists) {
        return {
          ...prev,
          carousel: prev.carousel.filter(
            (c) => !(c.categorySlug === slug && c.filename === filename)
          ),
        };
      }
      return {
        ...prev,
        carousel: [
          ...prev.carousel,
          {
            categorySlug: slug,
            filename,
            objectPosition: '50% 22%',
            crop: { ...DEFAULT_COVER_CROP },
          },
        ],
      };
    });
  };

  const handleUpdateCarouselCrop = (index, side, rawValue) => {
    setDraft((prev) => ({
      ...prev,
      carousel: prev.carousel.map((item, idx) =>
        idx === index
          ? { ...item, crop: updateCropEdge(item.crop, side, rawValue) }
          : item
      ),
    }));
  };

  const handleResetCarouselCrop = (index) => {
    setDraft((prev) => ({
      ...prev,
      carousel: prev.carousel.map((item, idx) =>
        idx === index ? { ...item, crop: { ...DEFAULT_COVER_CROP } } : item
      ),
    }));
  };

  const handleDiscard = () => {
    Object.values(pendingUploads).forEach((u) => URL.revokeObjectURL(u.previewUrl));
    setPendingUploads({});
    setPendingDeletions([]);
    setDraft(cloneManifest(baseManifest));
    setPublishState({ busy: false, step: '', error: '', commitUrl: '', deployStatus: '' });
  };

  const pollDeployStatus = async (commitSha) => {
    for (let attempt = 0; attempt < 18; attempt += 1) {
      await new Promise((r) => setTimeout(r, 5000));
      try {
        const res = await fetch('/api/admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'deploy-status', password, commitSha }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.state === 'success') {
          setPublishState((prev) => ({
            ...prev,
            step: 'Live on Vercel!',
            deployStatus: 'success',
          }));
          return;
        }
        if (data.state === 'failure' || data.state === 'error') {
          setPublishState((prev) => ({
            ...prev,
            step: 'GitHub committed — check Vercel deploy log.',
            deployStatus: data.state,
          }));
          return;
        }
      } catch {
        return;
      }
    }
  };

  const handlePublish = async () => {
    if (isLocalPreview) {
      setPublishState({
        busy: false,
        step: '',
        error:
          'Local Preview Mode cannot push to GitHub. Deploy to Vercel with ADMIN_PASSWORD, GITHUB_TOKEN, and GITHUB_REPO set to publish directly from /admin.',
        commitUrl: '',
        deployStatus: '',
      });
      return;
    }

    const uploadsList = Object.values(pendingUploads);
    setPublishState({
      busy: true,
      step: uploadsList.length
        ? `Uploading 0 / ${uploadsList.length} optimized photos...`
        : 'Committing changes to GitHub...',
      error: '',
      commitUrl: '',
      deployStatus: '',
    });

    try {
      const uploadedBlobs = [];
      for (let i = 0; i < uploadsList.length; i += 1) {
        const item = uploadsList[i];
        setPublishState((prev) => ({
          ...prev,
          step: `Uploading ${i + 1} / ${uploadsList.length}: ${item.filename}`,
        }));

        const res = await fetch('/api/admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'upload',
            password,
            path: `public/images/${item.folder}/${item.filename}`,
            contentBase64: item.base64,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Upload failed for ${item.filename}`);
        uploadedBlobs.push({ path: data.path, sha: data.sha });
      }

      setPublishState((prev) => ({
        ...prev,
        step: 'Pushing commit to GitHub & triggering Vercel deploy...',
      }));

      const pubRes = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'publish',
          password,
          manifest: draft,
          uploads: uploadedBlobs,
          deletions: pendingDeletions,
          commitMessage: `Admin update (+${uploadedBlobs.length} added, -${pendingDeletions.length} removed)`,
        }),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok) throw new Error(pubData.error || 'Publish commit failed.');

      // Reset local staging cleanly to newly committed manifest
      Object.values(pendingUploads).forEach((u) => URL.revokeObjectURL(u.previewUrl));
      setPendingUploads({});
      setPendingDeletions([]);
      setBaseManifest(cloneManifest(draft));

      setPublishState({
        busy: false,
        step: 'Committed to GitHub! Vercel is deploying (~1 min)...',
        error: '',
        commitUrl: pubData.commitUrl || '',
        deployStatus: 'pending',
      });

      if (pubData.commitSha) {
        pollDeployStatus(pubData.commitSha);
      }
    } catch (err) {
      setPublishState({
        busy: false,
        step: '',
        error: err.message || 'Publish failed.',
        commitUrl: '',
        deployStatus: '',
      });
    }
  };

  if (!unlocked) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16 text-[#DFCEBC]">
        <div className="liquid-glass rounded-2xl w-full max-w-md p-7 md:p-9">
          <div className="flex items-center gap-2.5 text-[#FFBC48] text-xs uppercase tracking-[0.14em] font-semibold">
            <Lock size={14} />
            <span>AR3K Studio Admin</span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-white">
            Manage Galleries & Deploy
          </h1>
          <p className="mt-2 text-xs text-[#B5A08B] leading-relaxed">
            Upload new photos, remove shots, update covers, and push straight to GitHub + Vercel.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoFocus
              required
              className="w-full rounded-xl bg-[#161009]/80 border border-[#5A4531]/80 px-4 py-3 text-sm text-white placeholder:text-[#7D664E] focus:outline-none focus:border-[#FFBC48]"
            />

            {authError && (
              <div className="rounded-xl bg-red-950/50 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-[#FFBC48] hover:bg-[#ffc96b] text-[#1D150D] font-semibold text-sm py-3 transition-colors disabled:opacity-60"
            >
              {authLoading ? 'Checking...' : 'Unlock Studio'}
            </button>
          </form>

          {isLocalhost && (
            <button
              type="button"
              onClick={handleEnterLocalPreview}
              className="mt-3 w-full rounded-xl border border-[#5A4531]/80 hover:border-[#FFBC48]/60 py-2.5 text-xs text-[#C8B49E] hover:text-white transition-colors"
            >
              Open Local Preview (UI Test Only)
            </button>
          )}
        </div>
      </main>
    );
  }

  const activeMeta = CATEGORY_META.find((c) => c.slug === activeTab);
  const activeGallery =
    activeTab !== 'carousel' && activeTab !== 'covers'
      ? draft.galleries[activeTab] || []
      : [];
  const addedCount = Object.keys(pendingUploads).length;
  const removedCount = pendingDeletions.length;

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 md:px-8 max-w-6xl mx-auto text-[#DFCEBC]">
      {/* Top Control Panel */}
      <div className="liquid-glass rounded-2xl p-4 md:p-6 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#FFBC48] font-semibold">
            <Sparkles size={13} />
            <span>{isLocalPreview ? 'Admin UI — Local Preview' : 'Studio Admin — Live Git Sync'}</span>
          </div>
          <h1 className="mt-1 text-xl md:text-2xl font-semibold text-white tracking-[-0.02em]">
            Photo Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasChanges && (
            <span className="text-xs text-[#FFBC48] bg-[#FFBC48]/10 border border-[#FFBC48]/30 px-3 py-1.5 rounded-full">
              +{addedCount} added · -{removedCount} removed · Unsaved changes
            </span>
          )}

          {hasChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={publishState.busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#5A4531] px-4 py-2 text-xs text-[#C8B49E] hover:text-white hover:border-[#FFBC48]/60 transition-colors"
            >
              <RotateCcw size={13} />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePublish}
            disabled={!hasChanges || publishState.busy}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFBC48] hover:bg-[#ffc96b] text-[#1D150D] font-semibold text-xs px-5 py-2.5 transition-colors disabled:opacity-40"
          >
            <UploadCloud size={15} />
            <span>{publishState.busy ? 'Publishing...' : 'Publish & Deploy'}</span>
          </button>
        </div>
      </div>

      {/* Publish / Deploy Status Feedback */}
      {(publishState.step || publishState.error) && (
        <div
          className={`mb-6 rounded-2xl px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-3 ${
            publishState.error
              ? 'bg-red-950/60 border border-red-400/35 text-red-200'
              : 'bg-[#FFBC48]/12 border border-[#FFBC48]/35 text-[#FFE2A6]'
          }`}
        >
          <span>{publishState.error || publishState.step}</span>
          {publishState.commitUrl && (
            <a
              href={publishState.commitUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline text-[#FFBC48] hover:text-white"
            >
              <span>View GitHub Commit</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}

      {/* Category & Carousel Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {CATEGORY_META.map((cat) => {
          const isCurrent = activeTab === cat.slug;
          const count = (draft.galleries[cat.slug] || []).length;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveTab(cat.slug)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                isCurrent
                  ? 'bg-[#FFBC48] text-[#1D150D] font-semibold'
                  : 'liquid-glass text-[#DFCEBC] hover:text-white'
              }`}
            >
              {cat.title} ({count})
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveTab('covers')}
          className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
            activeTab === 'covers'
              ? 'bg-[#FFBC48] text-[#1D150D] font-semibold'
              : 'liquid-glass text-[#DFCEBC] hover:text-white'
          }`}
        >
          Work Covers (3)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('carousel')}
          className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
            activeTab === 'carousel'
              ? 'bg-[#FFBC48] text-[#1D150D] font-semibold'
              : 'liquid-glass text-[#DFCEBC] hover:text-white'
          }`}
        >
          Home Carousel ({draft.carousel.length})
        </button>
      </div>

      {/* Category Gallery Manager */}
      {activeTab !== 'carousel' && activeTab !== 'covers' && activeMeta && (
        <div className="space-y-6">
          {/* Multi-file Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`liquid-glass rounded-2xl border-2 border-dashed p-6 md:p-8 text-center transition-colors ${
              dragOver ? 'border-[#FFBC48] bg-[#FFBC48]/10' : 'border-[#6A5139]/70 hover:border-[#FFBC48]/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FFBC48]/15 text-[#FFBC48] mb-3">
              <ImagePlus size={20} />
            </div>
            <div className="text-sm font-medium text-white">
              {optimizing
                ? 'Compressing & resizing photos to 2048px...'
                : `Drop photos here or tap to add to ${activeMeta.title}`}
            </div>
            <div className="mt-1 text-xs text-[#A9927A]">
              Automatically resized to 2048px JPEG (under ~500 KB) with upright orientation.
            </div>
          </div>

          {/* Photo Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {activeGallery.map(([filename, ratio]) => {
              const isCover = draft.covers[activeMeta.slug] === filename;
              const inCarousel = isInCarousel(activeMeta.slug, filename);
              const isNew = Boolean(pendingUploads[`${activeMeta.slug}/${filename}`]);

              return (
                <div
                  key={filename}
                  className="liquid-glass rounded-xl overflow-hidden flex flex-col justify-between p-2 gap-2"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#161009]">
                    <img
                      src={resolveThumbUrl(activeMeta.slug, filename)}
                      alt={filename}
                      loading="lazy"
                      className="w-full h-full object-cover object-[50%_22%]"
                    />
                    <div className="absolute top-1.5 left-1.5 flex flex-wrap gap-1">
                      {isNew && (
                        <span className="rounded bg-[#FFBC48] text-[#1D150D] text-[10px] font-bold px-1.5 py-0.5">
                          NEW
                        </span>
                      )}
                      {isCover && (
                        <span className="rounded bg-black/75 text-[#FFBC48] border border-[#FFBC48]/50 text-[10px] font-semibold px-1.5 py-0.5">
                          COVER
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 text-[10px] text-[#DFCEBC] px-1.5 py-0.5">
                      {ratio < 1 ? 'Portrait' : 'Landscape'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetCover(activeMeta.slug, filename)}
                      className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors inline-flex items-center justify-center gap-1 ${
                        isCover
                          ? 'bg-[#FFBC48] text-[#1D150D]'
                          : 'bg-[#2B1F14] text-[#DFCEBC] hover:text-white'
                      }`}
                    >
                      <Star size={11} />
                      <span>{isCover ? 'Cover' : 'Set Cover'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleCarousel(activeMeta.slug, filename)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors inline-flex items-center gap-1 ${
                        inCarousel
                          ? 'bg-[#FFBC48]/20 text-[#FFBC48] border border-[#FFBC48]/45'
                          : 'bg-[#2B1F14] text-[#B5A08B] hover:text-white'
                      }`}
                      title="Toggle in Home Carousel"
                    >
                      {inCarousel && <Check size={11} />}
                      <span>Wheel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveFromGallery(activeMeta.slug, filename)}
                      aria-label={`Remove ${filename}`}
                      className="rounded-lg bg-red-950/50 hover:bg-red-900/70 text-red-200 p-1.5 transition-colors"
                      title="Remove photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Work Page Covers — 4-Direction Crop Editor */}
      {activeTab === 'covers' && (
        <div className="space-y-4">
          <div className="liquid-glass rounded-2xl p-4 text-xs text-[#C8B49E] flex flex-wrap items-center justify-between gap-2">
            <span>
              Trim any of the 4 sides (Top, Right, Bottom, Left) to center each category cover exactly how it will appear on the Work page.
            </span>
            <span className="text-[#FFBC48] font-medium">
              Live 1:1 Work card preview
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {CATEGORY_META.map((cat) => {
              const filename = draft.covers[cat.slug];
              const galleryEntry = (draft.galleries[cat.slug] || []).find(
                ([name]) => name === filename
              );
              const imgRatio = galleryEntry?.[1] || 1;
              const layout = WORK_CARD_LAYOUT[cat.slug] || {
                aspect: 'aspect-[4/5]',
                aspectValue: 4 / 5,
              };
              const crop = normalizeCoverCrop(draft.coverCrops?.[cat.slug]);
              const isCropped =
                crop.top > 0 || crop.right > 0 || crop.bottom > 0 || crop.left > 0;
              const src = filename ? resolveThumbUrl(cat.slug, filename) : '';

              return (
                <div
                  key={cat.slug}
                  className="liquid-glass rounded-2xl p-4 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-editorial italic text-2xl text-white">
                        {cat.title}
                      </h2>
                      <div className="text-[11px] text-[#A9927A] truncate max-w-[180px]">
                        {filename || 'No cover selected'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleResetCoverCrop(cat.slug)}
                      disabled={!isCropped}
                      className="rounded-lg border border-[#5A4531] hover:border-[#FFBC48]/60 px-2.5 py-1.5 text-[11px] text-[#C8B49E] hover:text-white disabled:opacity-35 inline-flex items-center gap-1"
                    >
                      <RotateCcw size={11} />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Exact /work Card Live Preview */}
                  <div className="rounded-xl bg-[#1A130C]/60 border border-white/10 p-2 pb-3">
                    <div
                      className={`relative overflow-hidden rounded-lg ${layout.aspect} bg-[#150F09] border border-white/10`}
                    >
                      {src && (
                        <CoverCropImage
                          src={src}
                          alt={`${cat.title} cover preview`}
                          crop={crop}
                          containerAspect={layout.aspectValue}
                          initialRatio={imgRatio}
                        />
                      )}
                    </div>
                  </div>

                  {/* Full Photo Reference Map with Active 4-Way Crop Frame */}
                  {src && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="relative w-20 shrink-0 rounded-md overflow-hidden border border-[#5A4531] bg-[#150F09]">
                        <img
                          src={src}
                          alt=""
                          aria-hidden="true"
                          className="w-full h-auto block opacity-45"
                        />
                        <div
                          className="absolute border-2 border-[#FFBC48] bg-transparent pointer-events-none"
                          style={{
                            top: `${crop.top}%`,
                            right: `${crop.right}%`,
                            bottom: `${crop.bottom}%`,
                            left: `${crop.left}%`,
                            boxShadow: '0 0 0 999px rgba(0, 0, 0, 0.35)',
                          }}
                        />
                      </div>

                      <div className="flex-1 space-y-2">
                        {CROP_SIDES.map(({ side, label }) => (
                          <div key={side} className="flex items-center gap-2">
                            <label className="text-[11px] text-[#C8B49E] w-12">
                              {label}
                            </label>
                            <input
                              type="range"
                              min={0}
                              max={45}
                              value={crop[side]}
                              onChange={(e) =>
                                handleUpdateCoverCrop(cat.slug, side, e.target.value)
                              }
                              className="flex-1 accent-[#FFBC48]"
                            />
                            <span className="text-[11px] text-[#FFBC48] tabular-nums w-8 text-right">
                              {crop[side]}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Home Carousel 4-Direction Crop & Slot Manager */}
      {activeTab === 'carousel' && (
        <div className="space-y-4">
          <div className="liquid-glass rounded-2xl p-4 text-xs text-[#C8B49E] flex flex-wrap items-center justify-between gap-2">
            <span>
              Trim any of the 4 sides (Top, Right, Bottom, Left) to frame each slide cleanly inside the 3D carousel wheel card.
            </span>
            <span className="text-[#FFBC48] font-medium">
              {draft.carousel.length} active slides (recommended: 14–16)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
            {draft.carousel.map((slide, idx) => {
              const meta = CATEGORY_META.find((c) => c.slug === slide.categorySlug);
              const galleryEntry = (draft.galleries[slide.categorySlug] || []).find(
                ([name]) => name === slide.filename
              );
              const imgRatio = galleryEntry?.[1] || 1;
              const crop = normalizeCoverCrop(slide.crop);
              const isCropped =
                crop.top > 0 || crop.right > 0 || crop.bottom > 0 || crop.left > 0;
              const src = resolveThumbUrl(slide.categorySlug, slide.filename);

              return (
                <div
                  key={`${slide.categorySlug}-${slide.filename}-${idx}`}
                  className="liquid-glass rounded-2xl p-3.5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-black/70 text-[#FFBC48] text-[10px] font-semibold px-2.5 py-0.5">
                        {meta?.title}
                      </span>
                      <div className="mt-1 text-[11px] text-[#A9927A] truncate">
                        {slide.filename}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleResetCarouselCrop(idx)}
                        disabled={!isCropped}
                        className="rounded-lg border border-[#5A4531] hover:border-[#FFBC48]/60 px-2 py-1 text-[11px] text-[#C8B49E] hover:text-white disabled:opacity-35 inline-flex items-center gap-1"
                      >
                        <RotateCcw size={11} />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleCarousel(slide.categorySlug, slide.filename)
                        }
                        className="rounded-lg bg-red-950/50 hover:bg-red-900/70 text-red-200 px-2 py-1 text-[11px] inline-flex items-center gap-1"
                      >
                        <Trash2 size={11} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  {/* Exact Carousel Card Ratio Preview (1 : 0.66) */}
                  <div
                    className="relative w-full overflow-hidden rounded-xl bg-[#161009] border border-[#4A3828]/80"
                    style={{ aspectRatio: '1 / 0.66' }}
                  >
                    <CoverCropImage
                      src={src}
                      alt={slide.filename}
                      crop={crop}
                      containerAspect={1 / 0.66}
                      initialRatio={imgRatio}
                      fallbackObjectPosition={slide.objectPosition || '50% 25%'}
                    />
                  </div>

                  {/* Full Photo Reference Map + 4-Direction Sliders */}
                  <div className="flex items-center gap-3 pt-0.5">
                    <div className="relative w-20 shrink-0 rounded-md overflow-hidden border border-[#5A4531] bg-[#150F09]">
                      <img
                        src={src}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-auto block opacity-45"
                      />
                      <div
                        className="absolute border-2 border-[#FFBC48] bg-transparent pointer-events-none"
                        style={{
                          top: `${crop.top}%`,
                          right: `${crop.right}%`,
                          bottom: `${crop.bottom}%`,
                          left: `${crop.left}%`,
                          boxShadow: '0 0 0 999px rgba(0, 0, 0, 0.35)',
                        }}
                      />
                    </div>

                    <div className="flex-1 space-y-1.5">
                      {CROP_SIDES.map(({ side, label }) => (
                        <div key={side} className="flex items-center gap-2">
                          <label className="text-[11px] text-[#C8B49E] w-12">
                            {label}
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={45}
                            value={crop[side]}
                            onChange={(e) =>
                              handleUpdateCarouselCrop(idx, side, e.target.value)
                            }
                            className="flex-1 accent-[#FFBC48]"
                          />
                          <span className="text-[11px] text-[#FFBC48] tabular-nums w-8 text-right">
                            {crop[side]}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
