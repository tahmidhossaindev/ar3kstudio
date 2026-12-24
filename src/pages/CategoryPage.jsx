import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Play } from 'lucide-react';
import Footer from '../components/Footer';
import Lightbox from '../components/Lightbox';
import MediaFrame from '../components/MediaFrame';
import ShareMenu from '../components/ShareMenu';
import { CATEGORIES, STUDIO_INFO, shuffleItems } from '../data/portfolio';

function buildJustifiedRows(items, targetRatioSum = 4.2) {
  const rows = [];
  let current = [];
  let sum = 0;

  items.forEach((item, index) => {
    const ratio = item.ratio || 1;
    current.push({ ...item, flatIndex: index });
    sum += ratio;

    if (sum >= targetRatioSum) {
      rows.push({ items: current, sum });
      current = [];
      sum = 0;
    }
  });

  if (current.length > 0) {
    rows.push({ items: current, sum: Math.max(sum, targetRatioSum * 0.85) });
  }

  return rows;
}

function buildMobileRows(items) {
  const rows = [];
  const ordered = [];
  let pendingPortrait = null;

  items.forEach((item) => {
    const ratio = item.ratio || 1;
    if (ratio >= 1) {
      const mobileIndex = ordered.length;
      const entry = { ...item, mobileIndex };
      ordered.push(entry);
      rows.push({ kind: 'landscape', items: [entry] });
    } else if (!pendingPortrait) {
      pendingPortrait = item;
    } else {
      const firstIndex = ordered.length;
      const first = { ...pendingPortrait, mobileIndex: firstIndex };
      const second = { ...item, mobileIndex: firstIndex + 1 };
      ordered.push(first, second);
      rows.push({ kind: 'portrait-pair', items: [first, second] });
      pendingPortrait = null;
    }
  });

  if (pendingPortrait) {
    const mobileIndex = ordered.length;
    const entry = { ...pendingPortrait, mobileIndex };
    ordered.push(entry);
    rows.push({ kind: 'portrait-single', items: [entry] });
  }

  return { rows, ordered };
}

function getPhotoSlug(filename = '') {
  return filename.replace(/\.[^.]+$/, '');
}

function buildPhotoPath(categorySlug, filename) {
  return `/work/${categorySlug}/${encodeURIComponent(getPhotoSlug(filename))}`;
}

export default function CategoryPage() {
  const { category, photo } = useParams();
  const navigate = useNavigate();
  const activeCategory =
    CATEGORIES.find((c) => c.slug === category) || CATEGORIES[0];
  const items = useMemo(
    () => shuffleItems(activeCategory.gallery || []),
    [activeCategory]
  );

  const [zoomOrder, setZoomOrder] = useState(null); // 'desktop' | 'mobile' | null
  const [favorites, setFavorites] = useState({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    setZoomOrder(null);
  }, [category]);

  const rows = useMemo(() => buildJustifiedRows(items, 4.1), [items]);
  const mobileGallery = useMemo(() => buildMobileRows(items), [items]);

  // Resolve the active Lightbox photo list & index directly from the URL `:photo` param
  const activeList = useMemo(() => {
    if (zoomOrder === 'mobile') return mobileGallery.ordered;
    if (zoomOrder === 'desktop') return items;
    const isMobileViewport =
      typeof window !== 'undefined' && window.innerWidth < 768;
    return isMobileViewport ? mobileGallery.ordered : items;
  }, [zoomOrder, items, mobileGallery.ordered]);

  const activePhotoIndex = useMemo(() => {
    if (!photo) return -1;
    let decoded = photo;
    try {
      decoded = decodeURIComponent(photo);
    } catch {
      decoded = photo;
    }
    const target = decoded.toLowerCase();
    return activeList.findIndex(
      (entry) =>
        (entry.filename || '').toLowerCase() === target ||
        getPhotoSlug(entry.filename).toLowerCase() === target
    );
  }, [photo, activeList]);

  const openPhoto = (item, order) => {
    setZoomOrder(order);
    navigate(buildPhotoPath(activeCategory.slug, item.filename));
  };

  const handleChangePhotoIndex = useCallback(
    (nextIdx) => {
      const nextItem = activeList[nextIdx];
      if (!nextItem) return;
      navigate(buildPhotoPath(activeCategory.slug, nextItem.filename), {
        replace: true,
      });
    },
    [activeList, activeCategory.slug, navigate]
  );

  const handleCloseLightbox = useCallback(() => {
    setZoomOrder(null);
    navigate(`/work/${activeCategory.slug}`, { replace: true });
  }, [activeCategory.slug, navigate]);

  const activeShareUrl =
    activePhotoIndex >= 0 && activeList[activePhotoIndex] && typeof window !== 'undefined'
      ? `${window.location.origin}${buildPhotoPath(
          activeCategory.slug,
          activeList[activePhotoIndex].filename
        )}`
      : undefined;

  const toggleFavorite = (id) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const hasAnyFav = items.some((i) => favorites[i.id]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-transparent text-[#DFCEBC]">
      <main className="pt-20 md:pt-24 pb-14 px-4 md:px-6 flex-1 w-full">
        {/* Gallery Header Bar (mobile-friendly back & category switching) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
          <div>
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#B5A08B] hover:text-[#FFBC48] mb-2 transition-colors"
            >
              <ArrowLeft size={13} strokeWidth={1.8} />
              <span>All Categories</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[0.08em] text-[#DFCEBC]">
              {activeCategory.title}
            </h1>
            <div className="mt-1 text-xs md:text-sm uppercase tracking-[0.2em] text-[#8E755D]">
              {STUDIO_INFO.name}
            </div>
          </div>

          {/* Category quick switcher (visible on mobile & desktop) + view-only actions */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-6">
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.06em]">
              {CATEGORIES.map((cat) => {
                const isCurrent = cat.slug === activeCategory.slug;
                return (
                  <Link
                    key={cat.slug}
                    to={`/work/${cat.slug}`}
                    className={`nav-bouncy py-1 ${
                      isCurrent
                        ? 'font-bold text-[#FFBC48] underline underline-offset-4'
                        : 'text-[#C8B49E] hover:text-[#DFCEBC]'
                    }`}
                  >
                    {cat.title}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-4 text-[#8E755D]">
              <button
                type="button"
                onClick={() => items[0] && toggleFavorite(items[0].id)}
                aria-label="Favorite gallery"
                className="nav-bouncy p-1 hover:text-[#FFBC48]"
              >
                <Heart
                  size={17}
                  strokeWidth={1.5}
                  className={hasAnyFav ? 'fill-[#FFBC48] text-[#FFBC48]' : ''}
                />
              </button>

              <ShareMenu
                title={`AR3K Studio — ${activeCategory.title}`}
                onFeedback={showToast}
                iconSize={16}
                strokeWidth={1.5}
                ariaLabel="Share gallery"
                buttonClassName="nav-bouncy p-1 hover:text-[#FFBC48]"
              />

              <button
                type="button"
                onClick={() => items[0] && openPhoto(items[0], 'desktop')}
                aria-label="Open slideshow"
                className="nav-bouncy p-1 hover:text-[#FFBC48]"
              >
                <Play size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Justified Row Gallery */}
        <section aria-label={`${activeCategory.title} gallery`} className="hidden md:flex flex-col gap-2">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-2 w-full">
              {row.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openPhoto(item, 'desktop')}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`View ${item.filename || item.alt}`}
                  style={{
                    flexGrow: item.ratio || 1,
                    flexBasis: 0,
                    aspectRatio: `${item.ratio || 1} / 1`,
                  }}
                  className="group relative overflow-hidden bg-[#231910] p-0 border-0 block focus:outline-none"
                >
                  <MediaFrame
                    media={item}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                </button>
              ))}
            </div>
          ))}
        </section>

        {/* Mobile / Tablet: full-width landscape rows + 2-up portrait rows matching natural aspect ratios */}
        <section
          aria-label={`${activeCategory.title} mobile gallery`}
          className="md:hidden flex flex-col gap-2"
        >
          {mobileGallery.rows.map((row, rIdx) => (
            <div
              key={rIdx}
              className={
                row.kind === 'portrait-pair'
                  ? 'grid grid-cols-2 gap-2'
                  : 'grid grid-cols-1'
              }
            >
              {row.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openPhoto(item, 'mobile')}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`View ${item.filename || item.alt}`}
                  style={{ aspectRatio: `${item.ratio || 1} / 1` }}
                  className="group relative overflow-hidden bg-[#231910] w-full p-0 border-0 block focus:outline-none"
                >
                  <MediaFrame
                    media={item}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          ))}
        </section>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] rounded-full bg-[#FFBC48] text-[#2D2115] font-medium text-xs px-4 py-2 shadow-lg">
          {toast}
        </div>
      )}

      {activePhotoIndex >= 0 && (
        <Lightbox
          items={activeList}
          activeIndex={activePhotoIndex}
          onClose={handleCloseLightbox}
          onChangeIndex={handleChangePhotoIndex}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onFeedback={showToast}
          shareUrl={activeShareUrl}
        />
      )}

      <Footer />
    </div>
  );
}
