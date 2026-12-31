export const VERTICAL_IMAGE_MAP: Record<string, string> = {
  'event-management': '/images/hero-indore-celebration.jpg',
  'photography-videography': '/images/studios/studio-malwa-lens.jpg',
  'music-entertainment': '/images/studios/studio-kabir-sangeet.jpg',
  'decoration-design': '/images/studios/studio-narmada-decor.jpg',
  'food-catering': '/images/studios/studio-indori-zayka.jpg',
  'beauty-personal-services': '/images/studios/studio-nandini-bridal.jpg',
  'venue-accommodation': '/images/studios/studio-malwa-heritage.jpg',
  'sound-lighting-equipment': '/images/editorial-corporate-summit.jpg',
  transportation: '/images/verticals/transportation.jpg',
  'other-event-services': '/images/verticals/other-event-services.jpg',
};

export function resolveCategoryImage(slug?: string, customUrl?: string | null): string {
  if (customUrl) return customUrl;
  if (slug && VERTICAL_IMAGE_MAP[slug]) return VERTICAL_IMAGE_MAP[slug];
  return '/images/hero-indore-celebration.jpg';
}
