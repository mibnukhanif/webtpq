import type { ArticleItem, GalleryItem, PpdbRegistration } from '../types/cms';

/**
 * Validates that a URL is safe to bind to <img src>, <a href>, or <link href>.
 * Blocks javascript:, vbscript:, and untrusted HTML data URIs while allowing
 * standard http/https URLs, local asset paths (/src/assets/...), and image data URIs.
 */
export function isSafeAssetUrl(url: string): boolean {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return false;

  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }

  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)(;|,)/i.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Resolves the effective logo URL during real-time preview vs saved config.
 */
export function resolveEffectiveLogo(
  previewLogoUrl: string | null | undefined,
  savedLogoUrl: string,
  fallbackLogoUrl: string
): string {
  if (previewLogoUrl && isSafeAssetUrl(previewLogoUrl)) {
    return previewLogoUrl.trim();
  }
  if (savedLogoUrl && isSafeAssetUrl(savedLogoUrl)) {
    return savedLogoUrl.trim();
  }
  return fallbackLogoUrl;
}

/**
 * Resolves a safe external Google Maps URL for opening the TPQ location in a new tab.
 * Accepts valid http/https links or constructs a Google Maps search query from label and address.
 */
export function resolveGoogleMapsUrl(
  mapUrl: string | undefined,
  mapLabel: string,
  address: string
): string {
  const candidate = (mapUrl ?? '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      // Fallback to query URL below
    }
  }
  const query = [mapLabel.trim(), address.trim()].filter(Boolean).join(', ') || 'TPQ Nurul Hikmah';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Extracts an 11-character YouTube video ID from watch, share, embed, or shorts URLs.
 */
export function extractYouTubeVideoId(url: string | undefined): string | null {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let candidate = '';

    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments[0] === 'watch' || parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') {
        candidate = segments[1] || '';
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

/**
 * Converts any valid YouTube link into a safe embed URL, or passes through safe https embed URLs.
 */
export function resolveYouTubeEmbedUrl(
  url: string | undefined,
  autoplay = false
): string | null {
  const videoId = extractYouTubeVideoId(url);
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?rel=0${autoplay ? '&autoplay=1' : ''}`;
  }
  const trimmed = (url ?? '').trim();
  if (!trimmed) return null;
  if (isSafeAssetUrl(trimmed) && /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Derives the standard YouTube thumbnail URL when a valid YouTube video URL is configured.
 */
export function resolveYouTubeThumbnailUrl(url: string | undefined): string | null {
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Filters articles by search query and category, optionally excluding drafts.
 */
export function filterArticles(
  articles: ArticleItem[],
  options: {
    query?: string;
    category?: string;
    includeDrafts?: boolean;
  } = {}
): ArticleItem[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const category = (options.category ?? 'Semua').trim();
  const includeDrafts = options.includeDrafts ?? false;

  return articles.filter((article) => {
    if (!includeDrafts && article.status !== 'published') return false;
    if (category && category !== 'Semua' && article.category !== category) return false;
    if (!query) return true;
    return (
      article.title.toLowerCase().includes(query) ||
      article.summary.toLowerCase().includes(query) ||
      article.category.toLowerCase().includes(query) ||
      article.author.toLowerCase().includes(query)
    );
  });
}

/**
 * Returns a wrap-around slice of gallery items for the 5-card carousel.
 */
export function getVisibleGallerySlice(
  gallery: GalleryItem[],
  startIndex: number,
  windowSize = 5
): GalleryItem[] {
  if (gallery.length === 0) return [];
  if (gallery.length < windowSize) return gallery;

  const result: GalleryItem[] = [];
  for (let i = 0; i < windowSize; i++) {
    const idx = (((startIndex + i) % gallery.length) + gallery.length) % gallery.length;
    result.push(gallery[idx]);
  }
  return result;
}

/**
 * Generates clean CSV content for PPDB registrations with CSV formula injection protection.
 */
export function exportRegistrationsToCsv(registrations: PpdbRegistration[]): string {
  const headers = [
    'ID',
    'Nama Santri',
    'Tanggal Lahir',
    'Jenis Kelamin',
    'Nama Wali',
    'WhatsApp',
    'Program Pilihan',
    'Alamat',
    'Status',
    'Waktu Daftar',
  ];

  const escapeCell = (raw: string): string => {
    const str = String(raw ?? '');
    // Prefix dangerous spreadsheet formula starters
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const rows = registrations.map((item) =>
    [
      item.id,
      item.childName,
      item.birthDate,
      item.gender,
      item.parentName,
      item.whatsapp,
      item.programChoice,
      item.address,
      item.status,
      item.submittedAt,
    ]
      .map(escapeCell)
      .join(',')
  );

  return [headers.map(escapeCell).join(','), ...rows].join('\n');
}

/**
 * Generates a unique timestamped ID with prefix.
 */
export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Parses a named cookie value from an HTTP Cookie header string.
 */
export function parseCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader || !name) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      const rawVal = pair.slice(idx + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return null;
}

/**
 * Normalizes an Indonesian phone number into international WhatsApp digits (e.g. 62812...).
 */
export function normalizeWhatsAppNumber(raw: string | undefined): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length < 8) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Builds a pre-filled WhatsApp registration URL from the PPDB online form.
 */
export function buildPpdbWhatsAppUrl(
  adminWhatsapp: string | undefined,
  form: {
    childName: string;
    birthDate?: string;
    gender: string;
    parentName: string;
    whatsapp: string;
    programChoice: string;
    address?: string;
    notes?: string;
  },
  siteName: string,
  registrationId?: string
): string {
  const lines = [
    `Assalamu'alaikum Admin *${siteName.trim() || 'TPQ Nurul Hikmah'}*, saya mengajukan pendaftaran santri baru (PPDB Online):`,
    '',
    registrationId ? `*Kode Pendaftaran:* ${registrationId}` : '',
    `*Nama Calon Santri:* ${form.childName.trim()}`,
    `*Jenis Kelamin:* ${form.gender}`,
    form.birthDate ? `*Tanggal Lahir:* ${form.birthDate}` : '',
    `*Program Pilihan:* ${form.programChoice}`,
    `*Nama Orang Tua/Wali:* ${form.parentName.trim()}`,
    `*No. WhatsApp Wali:* ${form.whatsapp.trim()}`,
    form.address?.trim() ? `*Alamat:* ${form.address.trim()}` : '',
    form.notes?.trim() ? `*Catatan Awal:* ${form.notes.trim()}` : '',
    '',
    'Mohon informasi jadwal observasi selanjutnya. Terima kasih.',
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const message = encodeURIComponent(lines.join('\n'));
  const target = normalizeWhatsAppNumber(adminWhatsapp);
  if (target) {
    return `https://wa.me/${target}?text=${message}`;
  }
  return `https://api.whatsapp.com/send?text=${message}`;
}

/**
 * Builds a pre-filled WhatsApp outreach URL from Admin Dashboard to a PPDB parent/guardian.
 */
export function buildContactParentWhatsAppUrl(
  reg: Pick<PpdbRegistration, 'childName' | 'parentName' | 'whatsapp' | 'programChoice' | 'status'>,
  siteName: string
): string {
  const target = normalizeWhatsAppNumber(reg.whatsapp);
  const msg = encodeURIComponent(
    `Assalamu'alaikum Bapak/Ibu ${reg.parentName}, kami dari Admin *${siteName.trim() || 'TPQ Nurul Hikmah'}* menghubungi terkait pendaftaran PPDB ananda *${reg.childName}* (Program: ${reg.programChoice}, Status: ${reg.status}).`
  );
  if (target) {
    return `https://wa.me/${target}?text=${msg}`;
  }
  return `https://api.whatsapp.com/send?text=${msg}`;
}

/**
 * Validates that an HTTP Origin header matches the expected Host / X-Forwarded-Host.
 */
export function isSameOriginHost(
  originHeader: string | undefined,
  hostHeader: string | undefined
): boolean {
  if (!originHeader || !hostHeader) return false;
  try {
    const parsedOrigin = new URL(originHeader);
    const primaryHost = hostHeader.split(',')[0].trim().toLowerCase();
    return Boolean(primaryHost) && parsedOrigin.host.toLowerCase() === primaryHost;
  } catch {
    return false;
  }
}


