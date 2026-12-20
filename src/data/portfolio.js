import mediaManifest from './media.json';

// Central data store for AR3K Studio.
// Category galleries, covers, and carousel items are stored in `src/data/media.json`
// so `/admin` can add/remove photos and auto-commit updates via Vercel + GitHub.

export const STUDIO_INFO = {
  name: 'AR3K Studio',
  role: 'Creative direction',
  location: 'Dhaka, Bangladesh',
  timezone: 'Asia/Dhaka',
  gmtLabel: 'GMT+6',
  email: 'ar3kstudio@gmail.com',
  phone: '+880 1700-000000',
  availability: 'Q1 / Q2 — 2 slots open',
  replyTime: 'Within 24 hours',
  tagline: 'Portraits, Couples And Events',
  since: 'Independent since 2019',
  credit: 'se9k',
  creditUrl: 'https://www.instagram.com/se9k.mp4/',
  heroBio:
    'Independent creative studio in Dhaka. We shoot portraits, couples and live events with editorial calm and motion.',
  aboutHeadline:
    "We're AR3K Studio. Portraits, intimate couple stories and live event coverage in Dhaka.",
  contactHeadline: 'Got a project? Write to us. We read every email ourselves.',
  socials: [
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/ar3k.m/' },
    { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/share/1ZTnYWi8ML/' },
    { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/ar3k.ii?s=t' },
  ],
};

export const CATEGORY_META = [
  {
    slug: 'portraits',
    folder: 'Potraits',
    prefix: 'p',
    title: 'Portraits',
    subtitle: 'Studio & natural-light character studies',
  },
  {
    slug: 'couples',
    folder: 'Couples',
    prefix: 'c',
    title: 'Couples',
    subtitle: 'Architectural spaces & quiet connection',
  },
  {
    slug: 'events',
    folder: 'Events',
    prefix: 'e',
    title: 'Events',
    subtitle: 'Atmosphere, movement & live gatherings',
  },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORY_META.map((c) => [c.slug, c]));

export function buildImageUrl(folder, filename) {
  return `/images/${folder}/${encodeURIComponent(filename)}`;
}

function buildGallery(folder, label, prefix, entries = []) {
  return entries.map(([filename, ratio], idx) => ({
    id: `${prefix}-${idx + 1}`,
    type: 'image',
    src: buildImageUrl(folder, filename),
    alt: `${label} — ${filename}`,
    filename,
    ratio,
  }));
}

export function buildPortfolioData(manifest = mediaManifest) {
  const categories = CATEGORY_META.map((meta) => {
    const entries = manifest.galleries?.[meta.slug] || [];
    const fallbackCover = entries[0]?.[0] || '';
    const coverFilename = manifest.covers?.[meta.slug] || fallbackCover;
    const coverEntry = entries.find(([name]) => name === coverFilename);
    const coverCrop = manifest.coverCrops?.[meta.slug] || {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    };

    return {
      slug: meta.slug,
      folder: meta.folder,
      title: meta.title,
      subtitle: meta.subtitle,
      cover: {
        type: 'image',
        src: coverFilename ? buildImageUrl(meta.folder, coverFilename) : '',
        alt: `${meta.title} cover — ${coverFilename}`,
        filename: coverFilename,
        ratio: coverEntry?.[1] || 1,
        crop: coverCrop,
      },
      gallery: buildGallery(meta.folder, meta.title, meta.prefix, entries),
    };
  });

  const projects = (manifest.carousel || []).map((entry, idx) => {
    const meta = CATEGORY_MAP[entry.categorySlug] || CATEGORY_META[0];
    const cleanBase = (entry.filename || `slide-${idx + 1}`).replace(/\.[^.]+$/, '');
    const galleryEntry = (manifest.galleries?.[meta.slug] || []).find(
      ([name]) => name === entry.filename
    );
    return {
      slug: `${meta.slug}-${cleanBase.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx + 1}`,
      title: cleanBase,
      filename: entry.filename,
      category: meta.title,
      categorySlug: meta.slug,
      featured: true,
      cover: {
        type: 'image',
        src: buildImageUrl(meta.folder, entry.filename),
        alt: `AR3K Studio ${meta.title} — ${cleanBase}`,
        objectPosition: entry.objectPosition || '50% 25%',
        ratio: galleryEntry?.[1] || 1,
        crop: entry.crop || null,
      },
    };
  });

  return { categories, projects };
}

export function shuffleItems(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles carousel projects while guaranteeing no two adjacent slides
 * (including wrap-around from last to first) belong to the same category.
 */
export function shuffleCarouselProjects(list) {
  if (list.length <= 1) return [...list];

  const buckets = new Map();
  list.forEach((item) => {
    const key = item.categorySlug;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  });

  const sortedGroups = Array.from(buckets.values())
    .map((group) => shuffleItems(group))
    .sort((a, b) => b.length - a.length);

  const n = list.length;
  const result = new Array(n);
  const startOffset = Math.random() < 0.5 ? 0 : 1;
  let slot = startOffset;

  const [largestGroup, ...otherGroups] = sortedGroups;
  const mixedOthers = [];
  const otherCopies = otherGroups.map((g) => [...g]);
  while (otherCopies.some((g) => g.length > 0)) {
    const available = otherCopies.filter((g) => g.length > 0);
    const totalLeft = available.reduce((acc, g) => acc + g.length, 0);
    let r = Math.random() * totalLeft;
    for (const g of available) {
      r -= g.length;
      if (r <= 0) {
        mixedOthers.push(g.pop());
        break;
      }
    }
  }

  for (const item of [...largestGroup, ...mixedOthers]) {
    result[slot] = item;
    slot += 2;
    if (slot >= n) {
      slot = startOffset === 0 ? 1 : 0;
    }
  }

  return result;
}

const initialData = buildPortfolioData(mediaManifest);
export const CATEGORIES = initialData.categories;
export const PROJECTS = initialData.projects;

export const ABOUT_DATA = {
  portrait: '/images/Potraits/IMG_3168.JPG',
  clients: ['AR3K Studio Dhaka'],
  experience: [
    { role: 'Creative Direction & Photography', place: 'AR3K Studio, Dhaka', years: '2019 to now' },
  ],
  recognition: [],
};

export const IMPRINT_ROWS = [
  { label: 'Site owner', value: 'AR3K Studio' },
  { label: 'Location', value: 'Dhaka, Bangladesh' },
  { label: 'Email', value: 'ar3kstudio@gmail.com' },
  { label: 'Responsible for content', value: 'AR3K Studio' },
  { label: 'Images & video', value: 'All studio photography and motion assets © 2026 AR3K Studio' },
];
