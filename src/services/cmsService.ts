import { APPS_SCRIPT_URL, IS_PREVIEW } from '../config/appConfig';
import { DEFAULT_CMS_DATA, DEFAULT_LOGO_SVG_DATA_URI } from '../constants/dummyData';
import type {
  ArticleItem,
  AuthStatusResponse,
  FullCmsData,
  GalleryItem,
  PpdbRegistration,
} from '../types/cms';
import { isSafeAssetUrl } from '../utils/cmsLogic';
import codeGsFallback from '../../google-apps-script/code.gs?raw';

/**
 * Synchronizes document title and <link id="app-favicon"> dynamically across the browser tab.
 */
export function syncDocumentBranding(siteName: string, logoUrl: string): void {
  if (typeof document === 'undefined') return;
  if (siteName.trim()) {
    document.title = `${siteName.trim()} — Qur'ani · Berakhlak · Berprestasi`;
  }
  const safeLogo = isSafeAssetUrl(logoUrl) ? logoUrl.trim() : DEFAULT_LOGO_SVG_DATA_URI;
  let link = document.getElementById('app-favicon') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = 'app-favicon';
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = safeLogo;
}

/**
 * Reads an uploaded image file and resizes/compresses raster images to a clean data URL
 * so they remain crisp while fitting comfortably inside Google Sheets cells.
 */
export function readAndOptimizeImageFile(
  file: File,
  maxDimension = 320,
  preferPng = true
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('File gambar kosong.'));
        return;
      }
      if (file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const MAX_SHEETS_CELL_CHARS = 44000;
        const renderAt = (dim: number, mime: string, quality?: number): string => {
          const scale = Math.min(1, dim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return result;
          ctx.drawImage(img, 0, 0, width, height);
          return quality !== undefined ? canvas.toDataURL(mime, quality) : canvas.toDataURL(mime);
        };

        let dataUrl = renderAt(
          maxDimension,
          preferPng ? 'image/png' : 'image/jpeg',
          preferPng ? undefined : 0.85
        );

        if (dataUrl.length > MAX_SHEETS_CELL_CHARS) {
          const attempts: Array<[number, string, number]> = [
            [Math.min(maxDimension, 640), 'image/jpeg', 0.78],
            [Math.min(maxDimension, 520), 'image/jpeg', 0.68],
            [Math.min(maxDimension, 400), 'image/jpeg', 0.58],
            [Math.min(maxDimension, 280), 'image/jpeg', 0.5],
          ];
          for (const [dim, mime, q] of attempts) {
            const candidate = renderAt(dim, mime, q);
            dataUrl = candidate;
            if (candidate.length <= MAX_SHEETS_CELL_CHARS) break;
          }
        }
        resolve(dataUrl);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

const APPS_SCRIPT_SESSION_KEY = 'tpq_apps_script_session';

function saveAppsScriptSession(token: string, username: string): void {
  if (IS_PREVIEW || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      APPS_SCRIPT_SESSION_KEY,
      JSON.stringify({ token, username })
    );
  } catch {
    // Ignore storage unavailability
  }
}

function readAppsScriptSession(): { token: string; username: string } | null {
  if (IS_PREVIEW || typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(APPS_SCRIPT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string; username?: string };
    if (parsed.token && parsed.username) {
      return { token: parsed.token, username: parsed.username };
    }
    return null;
  } catch {
    return null;
  }
}

function clearAppsScriptSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(APPS_SCRIPT_SESSION_KEY);
  } catch {
    // Ignore storage unavailability
  }
}

function assertAppsScriptConfigured(): void {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('GANTI_DENGAN_ID_DEPLOYMENT_ANDA')) {
    throw new Error(
      'APPS_SCRIPT_URL belum diatur. Masukkan URL Web App Google Apps Script di src/config/appConfig.ts.'
    );
  }
}

async function parseLocalApiJson(res: Response) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Server preview (/api) tidak aktif di hosting statis. Atur IS_PREVIEW = false (atau env VITE_IS_PREVIEW=false) dan VITE_APPS_SCRIPT_URL untuk terhubung ke Google Spreadsheet.'
    );
  }
  return res.json();
}

async function parseAppsScriptResponse(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      'Respons Google Apps Script tidak valid. Pastikan Web App sudah di-deploy dengan akses "Anyone".'
    );
  }
}

async function callAppsScriptGet(params: Record<string, string>) {
  assertAppsScriptConfigured();
  const url = new URL(APPS_SCRIPT_URL);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
  return parseAppsScriptResponse(res);
}

async function callAppsScriptPost(payload: Record<string, unknown>) {
  assertAppsScriptConfigured();
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return parseAppsScriptResponse(res);
}

function mergeWithDefaults(partial: Partial<FullCmsData> | null | undefined): FullCmsData {
  if (!partial) return structuredClone(DEFAULT_CMS_DATA);
  return {
    siteConfig: {
      ...DEFAULT_CMS_DATA.siteConfig,
      ...(partial.siteConfig || {}),
      socialLinks: {
        ...DEFAULT_CMS_DATA.siteConfig.socialLinks,
        ...(partial.siteConfig?.socialLinks || {}),
      },
    },
    hero: {
      ...DEFAULT_CMS_DATA.hero,
      ...(partial.hero || {}),
    },
    features: Array.isArray(partial.features) ? partial.features : DEFAULT_CMS_DATA.features,
    about: {
      ...DEFAULT_CMS_DATA.about,
      ...(partial.about || {}),
      mission: Array.isArray(partial.about?.mission) && partial.about.mission.length
        ? partial.about.mission
        : DEFAULT_CMS_DATA.about.mission,
      stats: Array.isArray(partial.about?.stats) && partial.about.stats.length
        ? partial.about.stats
        : DEFAULT_CMS_DATA.about.stats,
    },
    ppdb: {
      ...DEFAULT_CMS_DATA.ppdb,
      ...(partial.ppdb || {}),
      highlights: Array.isArray(partial.ppdb?.highlights) && partial.ppdb.highlights.length
        ? partial.ppdb.highlights
        : DEFAULT_CMS_DATA.ppdb.highlights,
    },
    programs: Array.isArray(partial.programs) ? partial.programs : DEFAULT_CMS_DATA.programs,
    facilities: Array.isArray(partial.facilities) ? partial.facilities : DEFAULT_CMS_DATA.facilities,
    articles: Array.isArray(partial.articles) ? partial.articles : DEFAULT_CMS_DATA.articles,
    gallery: Array.isArray(partial.gallery) ? partial.gallery : DEFAULT_CMS_DATA.gallery,
    registrations: Array.isArray(partial.registrations) ? partial.registrations : [],
  };
}

export async function fetchPublicCmsData(): Promise<{
  data: FullCmsData;
  appsScriptUrl: string;
}> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptGet({ action: 'getAll' });
    if (!json.ok) throw new Error(json.error || 'Gagal mengambil data Spreadsheet.');
    return { data: mergeWithDefaults(json.data), appsScriptUrl: APPS_SCRIPT_URL };
  }

  try {
    const res = await fetch('/api/cms');
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { data: structuredClone(DEFAULT_CMS_DATA), appsScriptUrl: '' };
    }
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Gagal memuat data.');
    return {
      data: mergeWithDefaults(json.data),
      appsScriptUrl: json.appsScriptUrl || '',
    };
  } catch {
    return { data: structuredClone(DEFAULT_CMS_DATA), appsScriptUrl: '' };
  }
}

export async function fetchAdminCmsData(token: string): Promise<{
  data: FullCmsData;
  appsScriptUrl: string;
}> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptGet({ action: 'adminGetAll', token });
    if (!json.ok) throw new Error(json.error || 'Gagal mengambil data admin Spreadsheet.');
    return { data: mergeWithDefaults(json.data), appsScriptUrl: APPS_SCRIPT_URL };
  }

  const res = await fetch('/api/cms/admin', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal memuat data admin.');
  return {
    data: mergeWithDefaults(json.data),
    appsScriptUrl: json.appsScriptUrl || '',
  };
}

export async function fetchAuthStatus(token?: string | null): Promise<AuthStatusResponse> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptGet({
      action: 'authStatus',
      token: token || '',
    });
    return {
      hasAdmin: Boolean(json.hasAdmin),
      envOverrideActive: Boolean(json.envOverrideActive),
      authenticated: Boolean(json.authenticated),
      username: json.username,
    };
  }

  const res = await fetch('/api/auth/status', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const json = await parseLocalApiJson(res);
  return {
    hasAdmin: Boolean(json.hasAdmin),
    envOverrideActive: Boolean(json.envOverrideActive),
    authenticated: Boolean(json.authenticated),
    username: json.username,
  };
}

export async function setupAdminAccount(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'setupAdmin', username, password });
    if (!json.ok) throw new Error(json.error || 'Gagal membuat akun admin.');
    saveAppsScriptSession(json.token, json.username);
    return { token: json.token, username: json.username };
  }

  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal membuat akun admin.');
  return { token: json.token, username: json.username };
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'login', username, password });
    if (!json.ok) throw new Error(json.error || 'Login gagal.');
    saveAppsScriptSession(json.token, json.username);
    return { token: json.token, username: json.username };
  }

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Username atau password salah.');
  return { token: json.token, username: json.username };
}

export async function restoreAdminSession(): Promise<{
  authenticated: boolean;
  token?: string;
  username?: string;
}> {
  if (!IS_PREVIEW) {
    const stored = readAppsScriptSession();
    if (!stored) return { authenticated: false };
    try {
      const status = await fetchAuthStatus(stored.token);
      if (status.authenticated && status.username) {
        return { authenticated: true, token: stored.token, username: status.username };
      }
    } catch {
      // Clear invalid session below
    }
    clearAppsScriptSession();
    return { authenticated: false };
  }
  try {
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { authenticated: false };
    }
    const json = await res.json();
    if (json.ok && json.authenticated && json.token && json.username) {
      return { authenticated: true, token: json.token, username: json.username };
    }
    return { authenticated: false };
  } catch {
    return { authenticated: false };
  }
}

export async function logoutAdminSession(): Promise<void> {
  if (!IS_PREVIEW) {
    clearAppsScriptSession();
    return;
  }
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
  } catch {
    // Ignore network failures during logout
  }
}

export async function updateAdminCredentials(
  token: string,
  currentPassword: string,
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({
      action: 'updateCredentials',
      token,
      currentPassword,
      username,
      password,
    });
    if (!json.ok) throw new Error(json.error || 'Gagal memperbarui akun.');
    saveAppsScriptSession(json.token, json.username);
    return { token: json.token, username: json.username };
  }

  const res = await fetch('/api/auth/update-credentials', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, username, password }),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal memperbarui akun.');
  return { token: json.token, username: json.username };
}

export async function saveCmsSettings(
  token: string,
  payload: Partial<
    Pick<
      FullCmsData,
      'siteConfig' | 'hero' | 'features' | 'about' | 'ppdb' | 'programs' | 'facilities'
    >
  > & { appsScriptUrl?: string }
): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const { appsScriptUrl: _ignored, ...sections } = payload;
    const json = await callAppsScriptPost({ action: 'saveSettings', token, sections });
    if (!json.ok) throw new Error(json.error || 'Gagal menyimpan pengaturan.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch('/api/cms/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menyimpan pengaturan.');
  return mergeWithDefaults(json.data);
}

export async function saveCmsArticle(
  token: string,
  article: Partial<ArticleItem>
): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'saveArticle', token, article });
    if (!json.ok) throw new Error(json.error || 'Gagal menyimpan artikel.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch('/api/cms/articles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(article),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menyimpan artikel.');
  return mergeWithDefaults(json.data);
}

export async function deleteCmsArticle(token: string, id: string): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'deleteArticle', token, id });
    if (!json.ok) throw new Error(json.error || 'Gagal menghapus artikel.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch(`/api/cms/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menghapus artikel.');
  return mergeWithDefaults(json.data);
}

export async function saveCmsGalleryItem(
  token: string,
  galleryItem: Partial<GalleryItem>
): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'saveGallery', token, galleryItem });
    if (!json.ok) throw new Error(json.error || 'Gagal menyimpan galeri.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch('/api/cms/gallery', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(galleryItem),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menyimpan galeri.');
  return mergeWithDefaults(json.data);
}

export async function deleteCmsGalleryItem(token: string, id: string): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'deleteGallery', token, id });
    if (!json.ok) throw new Error(json.error || 'Gagal menghapus foto.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch(`/api/cms/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menghapus foto.');
  return mergeWithDefaults(json.data);
}

export async function submitPpdbRegistration(
  registration: Omit<PpdbRegistration, 'id' | 'status' | 'submittedAt'>
): Promise<PpdbRegistration> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'submitPpdb', registration });
    if (!json.ok) throw new Error(json.error || 'Gagal mengirim pendaftaran.');
    return json.registration;
  }

  const res = await fetch('/api/ppdb', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registration),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal mengirim pendaftaran.');
  return json.registration;
}

export async function updatePpdbStatus(
  token: string,
  id: string,
  status: PpdbRegistration['status']
): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'updatePpdbStatus', token, id, status });
    if (!json.ok) throw new Error(json.error || 'Gagal memperbarui status.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch(`/api/cms/registrations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal memperbarui status.');
  return mergeWithDefaults(json.data);
}

export async function deletePpdbRegistration(token: string, id: string): Promise<FullCmsData> {
  if (!IS_PREVIEW) {
    const json = await callAppsScriptPost({ action: 'deleteRegistration', token, id });
    if (!json.ok) throw new Error(json.error || 'Gagal menghapus data pendaftar.');
    return mergeWithDefaults(json.data);
  }

  const res = await fetch(`/api/cms/registrations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await parseLocalApiJson(res);
  if (!json.ok) throw new Error(json.error || 'Gagal menghapus data pendaftar.');
  return mergeWithDefaults(json.data);
}

export async function fetchCodeGsSource(): Promise<string> {
  try {
    const res = await fetch('/api/code-gs');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const json = await res.json();
      if (json.ok && typeof json.code === 'string') return json.code;
    }
  } catch {
    // Fallback to bundled code.gs source on static hosting (Vercel / cPanel / Nginx)
  }
  return codeGsFallback;
}

export async function resolveShortGoogleMapsUrl(
  shortUrl: string
): Promise<{ resolvedUrl: string; embedUrl: string | null }> {
  const trimmed = shortUrl.trim();
  if (!trimmed) return { resolvedUrl: '', embedUrl: null };

  if (!IS_PREVIEW) {
    try {
      const json = await callAppsScriptGet({ action: 'resolveMapUrl', url: trimmed });
      if (json.ok && typeof json.embedUrl === 'string' && json.embedUrl) {
        return {
          resolvedUrl: typeof json.resolvedUrl === 'string' ? json.resolvedUrl : trimmed,
          embedUrl: json.embedUrl,
        };
      }
    } catch {
      // Fall back to /api/resolve-map below when local/Node proxy is available
    }
  }

  try {
    const res = await fetch(`/api/resolve-map?url=${encodeURIComponent(trimmed)}`);
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { resolvedUrl: trimmed, embedUrl: null };
    }
    const json = await res.json();
    if (json.ok) {
      return {
        resolvedUrl: typeof json.resolvedUrl === 'string' ? json.resolvedUrl : trimmed,
        embedUrl: typeof json.embedUrl === 'string' && json.embedUrl ? json.embedUrl : null,
      };
    }
  } catch {
    // Graceful fallback when offline or blocked
  }
  return { resolvedUrl: trimmed, embedUrl: null };
}
