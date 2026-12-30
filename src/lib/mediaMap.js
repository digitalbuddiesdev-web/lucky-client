import { resolveImageUrl } from './format';

const MEDIA_RULES = [
  {
    match: ['hyderabadi', 'haydrabadi'],
    image: '/images/live-hyderabadi.jpg',
    video: '/videos/hyderabadi.mp4',
    isStudio: true,
  },
  {
    match: ['gavrani', 'country', 'desi'],
    image: '/images/live-gavrani.jpg',
    video: '/videos/gavrani.mp4',
    isStudio: true,
  },
  {
    match: ['cockerel', 'cockrail', 'cockeral'],
    image: '/images/live-cockerel.jpg',
    video: '/videos/cockerel.mp4',
    isStudio: true,
  },
  {
    match: ['layer', 'leagon', 'leghorn'],
    image: '/images/live-cockerel.jpg',
    video: '/videos/layer.mp4',
    isStudio: true,
  },
  {
    match: ['parent'],
    image: '/images/live-broiler.jpg',
    video: '/videos/parent.mp4',
    isStudio: true,
  },
  {
    match: ['broiler', 'whole-chicken', 'fresh-whole-chicken'],
    exclude: ['dressed'],
    image: '/images/live-broiler.jpg',
    video: '/videos/broiler.mp4',
    isStudio: true,
  },
  // Dressed Chicken cuts — clean ABIS Pro-style top-down white-board studio photography
  {
    match: ['boneless', 'breast', 'fillet', 'cube'],
    image: '/images/dressed-boneless.jpg',
    video: null,
    isStudio: false,
  },
  {
    match: ['leg', 'drumstick', 'tangdi', 'thigh'],
    image: '/images/dressed-legs.jpg',
    video: null,
    isStudio: false,
  },
  {
    match: ['wing', 'lollipop'],
    image: '/images/dressed-wings-lollipop.jpg',
    video: null,
    isStudio: false,
  },
  {
    match: ['dressed', 'curry', 'boiler'],
    image: '/images/dressed-curry-cut.jpg',
    video: null,
    isStudio: false,
  },
];

/**
 * Resolves the best static studio image and hover-to-play 360° video
 * for any category or product based on its slug and name.
 */
export function resolveCategoryOrProductMedia({ slug = '', name = '', fallbackImage = '' } = {}) {
  const haystack = `${slug} ${name}`.toLowerCase();

  for (const rule of MEDIA_RULES) {
    const excluded = rule.exclude?.some((word) => haystack.includes(word));
    if (excluded) continue;
    if (rule.match.some((word) => haystack.includes(word))) {
      return {
        image: rule.image,
        video: rule.video,
        isStudio: rule.isStudio,
      };
    }
  }

  return {
    image: resolveImageUrl(fallbackImage),
    video: null,
    isStudio: false,
  };
}
