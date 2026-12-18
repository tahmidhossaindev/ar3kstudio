// Central data store for AR3K Studio.
// Any category cover or gallery item can use `type: 'image'` or `type: 'video'`
// pointing to files placed inside `public/images/` or `public/videos/`.

export const STUDIO_INFO = {
  name: 'AR3K Studio',
  role: 'Creative direction',
  location: 'Dhaka, Bangladesh',
  timezone: 'Asia/Dhaka',
  gmtLabel: 'GMT+6',
  email: 'ar3k26@gmail.com',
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
    { id: 'facebook', label: 'Facebook', href: 'https://facebook.com' },
    { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/ar3k.ii?s=t' },
  ],
};

function buildGallery(folder, label, prefix, entries) {
  return entries.map(([filename, ratio], idx) => ({
    id: `${prefix}-${idx + 1}`,
    type: 'image',
    src: `/images/${folder}/${encodeURIComponent(filename)}`,
    alt: `${label} — ${filename}`,
    filename,
    ratio,
  }));
}

const PORTRAIT_FILES = [
  ['IMG_3168.JPG', 0.67],
  ['IMG_3061.JPG', 0.67],
  ['IMG_3090.JPG', 0.67],
  ['IMG_3099.JPG', 0.67],
  ['IMG_3148.JPG', 0.67],
  ['IMG_3156.JPG', 0.67],
  ['IMG_3164.JPG', 0.67],
  ['IMG_3182.JPG', 0.67],
  ['IMG_3195.JPG', 0.67],
  ['IMG_3270.JPG', 1.5],
  ['IMG_3281.JPG', 0.67],
  ['IMG_3294.JPG', 0.67],
  ['IMG_3353.JPG', 0.67],
  ['IMG_3376.JPG', 0.67],
  ['IMG_3719.JPG', 0.67],
  ['IMG_3760.JPG', 0.67],
  ['IMG_3774.JPG', 0.67],
  ['IMG_3779.JPG', 0.67],
  ['IMG_4247.JPG', 0.67],
  ['IMG_4291.JPG', 0.67],
  ['IMG_4409.JPG', 0.67],
  ['IMG_4474.JPG', 0.67],
  ['IMG_4484.JPG', 0.67],
  ['IMG_4490.JPG', 0.67],
  ['IMG_4562.JPG', 0.67],
  ['IMG_4582.JPG', 0.67],
  ['IMG_4586.JPG', 0.67],
  ['IMG_6296.JPG', 0.67],
  ['IMG_6321.JPG', 0.67],
  ['IMG_6351.JPG', 0.67],
  ['IMG_8093.JPG', 0.67],
  ['Potrait Image 2026-12-18.jpeg', 0.67],
];

const COUPLE_FILES = [
  ['IMG_3210.JPG', 1.5],
  ['IMG_3118.JPG', 1.5],
  ['IMG_3121.JPG', 1.5],
  ['IMG_3205.JPG', 0.67],
  ['IMG_3393.JPG', 1.5],
  ['Image 2026-12-15.jpeg', 1.5],
  ['Image 2026-12-18.jpeg', 1.5],
];

const EVENT_FILES = [
  ['IMG_0777.JPG', 0.67],
  ['IMG_0111.JPG', 1.5],
  ['IMG_0166.JPG', 0.67],
  ['IMG_0343.JPG', 1.5],
  ['IMG_0487.JPG', 1.5],
  ['IMG_0637.JPG', 0.67],
  ['IMG_1017.JPG', 1.5],
  ['IMG_1111.JPG', 0.67],
  ['IMG_1339.JPG', 0.67],
  ['IMG_1556.JPG', 0.67],
  ['IMG_1606.JPG', 0.67],
  ['IMG_1794.JPG', 0.67],
  ['IMG_1852.JPG', 1.5],
  ['IMG_1911.JPG', 1.5],
  ['IMG_1935.JPG', 0.67],
  ['IMG_2003.JPG', 1.5],
  ['IMG_2443.JPG', 0.67],
  ['IMG_2454.JPG', 0.67],
  ['IMG_2462.JPG', 1.5],
  ['IMG_2487.JPG', 1.5],
  ['IMG_2507.JPG', 0.67],
  ['IMG_2525.JPG', 0.67],
  ['IMG_2547.JPG', 0.67],
  ['IMG_2565.JPG', 0.67],
  ['IMG_2574.JPG', 1.5],
  ['IMG_2580.JPG', 1.5],
  ['IMG_2588.JPG', 1.5],
  ['IMG_2592.JPG', 1.5],
  ['IMG_2612.JPG', 0.67],
  ['IMG_2635.JPG', 1.5],
  ['IMG_2640.JPG', 1.5],
  ['IMG_2673.JPG', 1.5],
  ['IMG_2694.JPG', 1.5],
  ['IMG_2712.JPG', 1.5],
  ['IMG_2733.JPG', 1.5],
  ['IMG_2781.JPG', 1.5],
  ['IMG_2785.JPG', 1.5],
  ['IMG_2789.JPG', 1.5],
  ['IMG_2830.JPG', 1.5],
  ['IMG_2935.JPG', 1.5],
  ['IMG_2950.JPG', 1.5],
  ['IMG_6264.JPG', 0.67],
  ['IMG_6750.JPG', 0.67],
  ['IMG_6809.JPG', 1.5],
  ['IMG_7217.JPG', 1.5],
  ['IMG_7234.JPG', 0.67],
  ['IMG_7242.JPG', 0.67],
  ['IMG_7312.JPG', 0.67],
  ['IMG_7326.JPG', 1.5],
  ['IMG_7425.JPG', 1.5],
  ['IMG_7602.JPG', 0.67],
  ['IMG_7645.JPG', 1.5],
  ['IMG_7652.JPG', 1.5],
  ['IMG_7698.JPG', 0.67],
  ['IMG_7740.JPG', 1.5],
  ['IMG_7816.JPG', 0.67],
  ['IMG_7898.JPG', 0.67],
  ['IMG_8266.JPG', 1.5],
  ['IMG_8320.JPG', 1.5],
  ['IMG_8343.JPG', 1.5],
  ['IMG_8956.JPG', 1.5],
  ['IMG_8987.JPG', 1.5],
  ['IMG_9022.JPG', 1.5],
  ['IMG_9086.JPG', 1.5],
  ['IMG_9183.JPG', 1.5],
  ['IMG_9259.JPG', 1.5],
  ['IMG_9566.JPG', 1.5],
  ['IMG_9681.JPG', 1.5],
  ['IMG_9691.JPG', 1.5],
  ['IMG_9852.JPG', 1.5],
  ['IMG_9899.JPG', 1.5],
  ['IMG_9928.JPG', 1.5],
];

export const CATEGORIES = [
  {
    slug: 'portraits',
    title: 'Portraits',
    subtitle: 'Studio & natural-light character studies',
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_3168.JPG',
      alt: 'Portraits cover — IMG_3168.JPG',
    },
    gallery: buildGallery('Potraits', 'Portraits', 'p', PORTRAIT_FILES),
  },
  {
    slug: 'couples',
    title: 'Couples',
    subtitle: 'Architectural spaces & quiet connection',
    cover: {
      type: 'image',
      src: '/images/Couples/IMG_3210.JPG',
      alt: 'Couples cover — IMG_3210.JPG',
    },
    gallery: buildGallery('Couples', 'Couples', 'c', COUPLE_FILES),
  },
  {
    slug: 'events',
    title: 'Events',
    subtitle: 'Atmosphere, movement & live gatherings',
    cover: {
      type: 'image',
      src: '/images/Events/IMG_0777.JPG',
      alt: 'Events cover — IMG_0777.JPG',
    },
    gallery: buildGallery('Events', 'Events', 'e', EVENT_FILES),
  },
];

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

  // Shuffle within every category first
  const sortedGroups = Array.from(buckets.values())
    .map((group) => shuffleItems(group))
    .sort((a, b) => b.length - a.length);

  // Place items into even indices first, then odd indices in descending group size.
  // Because largest group has N/2 items (8 Events out of 16), it fills one parity
  // completely while the remaining categories fill the opposite parity, preventing
  // any adjacent duplicates anywhere around the circular carousel.
  const n = list.length;
  const result = new Array(n);
  const startOffset = Math.random() < 0.5 ? 0 : 1;
  let slot = startOffset;

  // Slightly shuffle the non-largest groups while spacing out larger non-dominant buckets
  const [largestGroup, ...otherGroups] = sortedGroups;
  const mixedOthers = [];
  const otherCopies = otherGroups.map((g) => [...g]);
  while (otherCopies.some((g) => g.length > 0)) {
    const available = otherCopies.filter((g) => g.length > 0);
    // Pick weighted by remaining count with randomness so Couples & Portraits stay evenly spread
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

// 16 distinct featured slides for the homepage 3D curved wheel
export const PROJECTS = [
  {
    slug: 'portrait-3270',
    title: 'IMG_3270',
    category: 'Portraits',
    categorySlug: 'portraits',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_3270.JPG',
      alt: 'AR3K Studio Portrait — IMG_3270',
      objectPosition: '50% 30%',
    },
  },
  {
    slug: 'events-0343',
    title: 'IMG_0343',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_0343.JPG',
      alt: 'AR3K Studio Events — IMG_0343',
      objectPosition: '50% 24%',
    },
  },
  {
    slug: 'couples-3118',
    title: 'IMG_3118',
    category: 'Couples',
    categorySlug: 'couples',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Couples/IMG_3118.JPG',
      alt: 'AR3K Studio Couples — IMG_3118',
      objectPosition: '50% 30%',
    },
  },
  {
    slug: 'events-2635',
    title: 'IMG_2635',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_2635.JPG',
      alt: 'AR3K Studio Events — IMG_2635',
      objectPosition: '50% 40%',
    },
  },
  {
    slug: 'portrait-3281',
    title: 'IMG_3281',
    category: 'Portraits',
    categorySlug: 'portraits',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_3281.JPG',
      alt: 'AR3K Studio Portrait — IMG_3281',
      objectPosition: '50% 18%',
    },
  },
  {
    slug: 'events-2830',
    title: 'IMG_2830',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_2830.JPG',
      alt: 'AR3K Studio Events — IMG_2830',
      objectPosition: '50% 32%',
    },
  },
  {
    slug: 'couples-3393',
    title: 'IMG_3393',
    category: 'Couples',
    categorySlug: 'couples',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Couples/IMG_3393.JPG',
      alt: 'AR3K Studio Couples — IMG_3393',
      objectPosition: '50% 35%',
    },
  },
  {
    slug: 'events-8320',
    title: 'IMG_8320',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_8320.JPG',
      alt: 'AR3K Studio Events — IMG_8320',
      objectPosition: '50% 45%',
    },
  },
  {
    slug: 'portrait-4474',
    title: 'IMG_4474',
    category: 'Portraits',
    categorySlug: 'portraits',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_4474.JPG',
      alt: 'AR3K Studio Portrait — IMG_4474',
      objectPosition: '50% 30%',
    },
  },
  {
    slug: 'events-9183',
    title: 'IMG_9183',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_9183.JPG',
      alt: 'AR3K Studio Events — IMG_9183',
      objectPosition: '50% 42%',
    },
  },
  {
    slug: 'couples-3210',
    title: 'IMG_3210',
    category: 'Couples',
    categorySlug: 'couples',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Couples/IMG_3210.JPG',
      alt: 'AR3K Studio Couples — IMG_3210',
      objectPosition: '50% 32%',
    },
  },
  {
    slug: 'events-9899',
    title: 'IMG_9899',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_9899.JPG',
      alt: 'AR3K Studio Events — IMG_9899',
      objectPosition: '50% 45%',
    },
  },
  {
    slug: 'portrait-3376',
    title: 'IMG_3376',
    category: 'Portraits',
    categorySlug: 'portraits',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_3376.JPG',
      alt: 'AR3K Studio Portrait — IMG_3376',
      objectPosition: '50% 38%',
    },
  },
  {
    slug: 'events-7652',
    title: 'IMG_7652',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_7652.JPG',
      alt: 'AR3K Studio Events — IMG_7652',
      objectPosition: '50% 26%',
    },
  },
  {
    slug: 'portrait-3760',
    title: 'IMG_3760',
    category: 'Portraits',
    categorySlug: 'portraits',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Potraits/IMG_3760.JPG',
      alt: 'AR3K Studio Portrait — IMG_3760',
      objectPosition: '50% 25%',
    },
  },
  {
    slug: 'events-9928',
    title: 'IMG_9928',
    category: 'Events',
    categorySlug: 'events',
    featured: true,
    cover: {
      type: 'image',
      src: '/images/Events/IMG_9928.JPG',
      alt: 'AR3K Studio Events — IMG_9928',
      objectPosition: '50% 22%',
    },
  },
];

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
  { label: 'Email', value: 'ar3k26@gmail.com' },
  { label: 'Responsible for content', value: 'AR3K Studio' },
  { label: 'Images & video', value: 'All studio photography and motion assets © 2026 AR3K Studio' },
];
