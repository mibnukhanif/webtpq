import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeAssetUrl,
  resolveEffectiveLogo,
  extractGoogleMapsIframeSrc,
  isShortGoogleMapsUrl,
  resolveGoogleMapsEmbedUrl,
  resolveGoogleMapsUrl,
  extractYouTubeVideoId,
  resolveYouTubeEmbedUrl,
  resolveYouTubeThumbnailUrl,
  filterArticles,
  getVisibleGallerySlice,
  exportRegistrationsToCsv,
  parseCookieValue,
  isSameOriginHost,
  normalizeWhatsAppNumber,
  buildPpdbWhatsAppUrl,
  buildContactParentWhatsAppUrl,
} from './cmsLogic';
import { DEFAULT_CMS_DATA, DEFAULT_LOGO_SVG_DATA_URI } from '../constants/dummyData';

test('isSafeAssetUrl accepts safe paths and blocks unsafe protocols', () => {
  assert.equal(isSafeAssetUrl('https://example.com/logo.png'), true);
  assert.equal(isSafeAssetUrl('http://example.com/logo.jpg'), true);
  assert.equal(isSafeAssetUrl('/src/assets/images/sample.jpg'), true);
  assert.equal(isSafeAssetUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeAssetUrl('data:image/svg+xml,%3Csvg%3E%3C/svg%3E'), true);

  assert.equal(isSafeAssetUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAssetUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeAssetUrl('//evil.com/payload.png'), false);
  assert.equal(isSafeAssetUrl(''), false);
});

test('resolveEffectiveLogo prioritizes valid real-time preview over saved logo', () => {
  const saved = 'https://example.com/saved.png';
  const preview = 'https://example.com/preview.png';
  assert.equal(resolveEffectiveLogo(preview, saved, DEFAULT_LOGO_SVG_DATA_URI), preview);
  assert.equal(resolveEffectiveLogo('javascript:alert(1)', saved, DEFAULT_LOGO_SVG_DATA_URI), saved);
  assert.equal(resolveEffectiveLogo('', '', DEFAULT_LOGO_SVG_DATA_URI), DEFAULT_LOGO_SVG_DATA_URI);
});

test('filterArticles excludes drafts by default and filters by category and search query', () => {
  const sample = [
    ...DEFAULT_CMS_DATA.articles,
    {
      ...DEFAULT_CMS_DATA.articles[0],
      id: 'draft-1',
      title: 'Draft Rahasia',
      status: 'draft' as const,
    },
  ];

  const publishedOnly = filterArticles(sample);
  assert.equal(publishedOnly.length, 3);

  const prestasiOnly = filterArticles(sample, { category: 'Prestasi' });
  assert.equal(prestasiOnly.length, 1);
  assert.equal(prestasiOnly[0].id, 'art-1');

  const searchResult = filterArticles(sample, { query: 'munaqasyah' });
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'art-3');

  const withDrafts = filterArticles(sample, { includeDrafts: true });
  assert.equal(withDrafts.length, 4);
});

test('getVisibleGallerySlice wraps around smoothly when shifting carousel index', () => {
  const gallery = DEFAULT_CMS_DATA.gallery;
  const shifted = getVisibleGallerySlice(gallery, 2, 5);
  assert.equal(shifted.length, 5);
  assert.equal(shifted[0].id, 'gal-3');
  assert.equal(shifted[3].id, 'gal-1');
  assert.equal(shifted[4].id, 'gal-2');
});

test('exportRegistrationsToCsv escapes quotes and prevents formula injection', () => {
  const csv = exportRegistrationsToCsv([
    {
      ...DEFAULT_CMS_DATA.registrations[0],
      childName: '=HYPERLINK("http://bad")',
      notes: 'Note',
    },
  ]);
  assert.ok(csv.includes('"\'=HYPERLINK(""http://bad"")"'));
});

test('resolveGoogleMapsUrl accepts valid http/https links and falls back safely for empty or unsafe links', () => {
  assert.equal(
    resolveGoogleMapsUrl('https://maps.app.goo.gl/abc123', 'TPQ Nurul Hikmah', 'Jl. Pendidikan'),
    'https://maps.app.goo.gl/abc123'
  );
  assert.equal(
    resolveGoogleMapsUrl('javascript:alert(1)', 'TPQ Nurul Hikmah', 'Jl. Pendidikan'),
    'https://www.google.com/maps/search/?api=1&query=TPQ%20Nurul%20Hikmah%2C%20Jl.%20Pendidikan'
  );
  assert.equal(
    resolveGoogleMapsUrl('', 'TPQ Nurul Hikmah', 'Kota Harapan'),
    'https://www.google.com/maps/search/?api=1&query=TPQ%20Nurul%20Hikmah%2C%20Kota%20Harapan'
  );
});

test('Google Maps embed helpers validate hosts, extract iframe src, flag short links, and build embed URLs', () => {
  assert.equal(
    extractGoogleMapsIframeSrc('<iframe src="https://www.google.com/maps/embed?pb=!1m18" width="600"></iframe>'),
    'https://www.google.com/maps/embed?pb=!1m18'
  );

  assert.equal(isShortGoogleMapsUrl('https://maps.app.goo.gl/abc123'), true);
  assert.equal(isShortGoogleMapsUrl('https://goo.gl/maps/xyz789'), true);
  assert.equal(isShortGoogleMapsUrl('https://www.google.com/maps/place/Monas/@-6.175392,106.827153,17z'), false);

  const placeWithPin = resolveGoogleMapsEmbedUrl(
    'https://www.google.com/maps/place/TPQ+Nurul+Hikmah/@-6.2087634,106.845599,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d-6.2091111!4d106.8462222'
  );
  assert.equal(placeWithPin.isValidInput, true);
  assert.equal(placeWithPin.isShortLink, false);
  assert.equal(
    placeWithPin.embedUrl,
    'https://www.google.com/maps?q=-6.2091111%2C106.8462222&hl=id&z=17&output=embed'
  );

  const searchLink = resolveGoogleMapsEmbedUrl(
    'https://www.google.com/maps/search/?api=1&query=TPQ+Nurul+Hikmah,+Kota+Harapan'
  );
  assert.equal(searchLink.isValidInput, true);
  assert.equal(
    searchLink.embedUrl,
    'https://www.google.com/maps?q=TPQ%20Nurul%20Hikmah%2C%20Kota%20Harapan&hl=id&z=15&output=embed'
  );

  const directEmbed = resolveGoogleMapsEmbedUrl('https://www.google.com/maps/embed?pb=!1m18!1m12');
  assert.equal(directEmbed.embedUrl, 'https://www.google.com/maps/embed?pb=!1m18!1m12');

  const unresolvedShort = resolveGoogleMapsEmbedUrl('https://maps.app.goo.gl/abc123');
  assert.equal(unresolvedShort.isShortLink, true);
  assert.equal(unresolvedShort.embedUrl, null);

  const resolvedShort = resolveGoogleMapsEmbedUrl(
    'https://maps.app.goo.gl/abc123',
    'https://www.google.com/maps?q=-6.2091,106.8462&hl=id&z=16&output=embed'
  );
  assert.equal(resolvedShort.isShortLink, false);
  assert.equal(
    resolvedShort.embedUrl,
    'https://www.google.com/maps?q=-6.2091,106.8462&hl=id&z=16&output=embed'
  );

  const emptyOrBad = resolveGoogleMapsEmbedUrl('https://evil.example.com/phish');
  assert.equal(emptyOrBad.isValidInput, false);
  assert.equal(emptyOrBad.embedUrl, null);
  assert.equal(resolveGoogleMapsEmbedUrl('').embedUrl, null);
});

test('YouTube URL helpers extract ID, build embed URL, and derive thumbnail across formats', () => {
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12s'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?si=xyz'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('javascript:alert(1)'), null);

  assert.equal(
    resolveYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ', true),
    'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&autoplay=1'
  );
  assert.equal(
    resolveYouTubeThumbnailUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
  );
  assert.equal(resolveYouTubeThumbnailUrl(''), null);
});

test('parseCookieValue extracts matching decoded cookie safely', () => {
  const header = 'foo=bar; tpq_admin_session=abc.def%3D%3D; theme=light';
  assert.equal(parseCookieValue(header, 'tpq_admin_session'), 'abc.def==');
  assert.equal(parseCookieValue(header, 'missing'), null);
  assert.equal(parseCookieValue(undefined, 'tpq_admin_session'), null);
});

test('isSameOriginHost validates matching origin and host while rejecting foreign origins', () => {
  assert.equal(isSameOriginHost('https://example.com', 'example.com'), true);
  assert.equal(isSameOriginHost('http://localhost:3000', 'localhost:3000'), true);
  assert.equal(isSameOriginHost('https://evil.com', 'example.com'), false);
  assert.equal(isSameOriginHost('not-a-url', 'example.com'), false);
  assert.equal(isSameOriginHost(undefined, 'example.com'), false);
});

test('WhatsApp helpers normalize Indonesian numbers and generate wa.me registration and parent links', () => {
  assert.equal(normalizeWhatsAppNumber('0812-3456-7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('+62 856-7890-1234'), '6285678901234');
  assert.equal(normalizeWhatsAppNumber('8123456789'), '628123456789');
  assert.equal(normalizeWhatsAppNumber('123'), '');

  const ppdbUrl = buildPpdbWhatsAppUrl(
    '081234567890',
    {
      childName: 'Muhammad Fatih',
      birthDate: '2019-03-10',
      gender: 'Laki-laki',
      parentName: 'Bapak Ahmad',
      whatsapp: '085611112222',
      programChoice: 'Kelas Iqra & Dasar Tajwid',
      address: 'Jl. Melati No. 5',
      notes: 'Iqra 2',
    },
    'TPQ Nurul Hikmah',
    'ppdb-999'
  );
  assert.ok(ppdbUrl.startsWith('https://wa.me/6281234567890?text='));
  assert.ok(decodeURIComponent(ppdbUrl).includes('Muhammad Fatih'));
  assert.ok(decodeURIComponent(ppdbUrl).includes('ppdb-999'));

  const parentUrl = buildContactParentWhatsAppUrl(
    {
      childName: 'Aisyah',
      parentName: 'Ibu Nurul',
      whatsapp: '085678901234',
      programChoice: 'Tahfidz Juz 30',
      status: 'Menunggu',
    },
    'TPQ Nurul Hikmah'
  );
  assert.ok(parentUrl.startsWith('https://wa.me/6285678901234?text='));
  assert.ok(decodeURIComponent(parentUrl).includes('Aisyah'));
});

