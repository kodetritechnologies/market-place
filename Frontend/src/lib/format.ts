const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN ??
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? '' : 'http://localhost:4000');

const STUDIO_MIRROR_IMAGES: Record<string, string> = {
  'malwa-lens-craft-studio-indore': '/images/studios/studio-malwa-lens.jpg',
  'narmada-floral-mandap-design-indore': '/images/studios/studio-narmada-decor.jpg',
  'indori-zayka-royal-caterers-indore': '/images/studios/studio-indori-zayka.jpg',
  'kabir-beats-sangeet-audio-indore': '/images/studios/studio-kabir-sangeet.jpg',
  'malwa-heritage-lawn-banquets-indore': '/images/studios/studio-malwa-heritage.jpg',
  'nandini-bridal-artistry-indore': '/images/studios/studio-nandini-bridal.jpg',
  'kalyani-tent-power-house-indore': '/images/studios/studio-kalyani-tents.jpg',
};

export function formatINR(paise?: number | null): string {
  if (typeof paise !== 'number' || Number.isNaN(paise)) return 'Custom Quote';
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(rupees);
}

export function formatDateIN(value?: string | Date | null): string {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/') || url.startsWith('/api/')) return `${API_ORIGIN}${url}`;
  return url;
}

export function resolveStudioFallbackUrl(slug?: string | null): string {
  if (!slug) return '';
  return STUDIO_MIRROR_IMAGES[slug] ?? '';
}

export function getInitials(name?: string | null): string {
  if (!name) return 'SE';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'SE';
}
