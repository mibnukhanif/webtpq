import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_CMS_DATA } from './src/constants/dummyData';
import type { ArticleItem, FullCmsData, GalleryItem, PpdbRegistration } from './src/types/cms';
import {
  createId,
  extractGoogleMapsIframeSrc,
  isSafeAssetUrl,
  isSameOriginHost,
  isShortGoogleMapsUrl,
  isValidGoogleMapsHost,
  parseCookieValue,
  resolveGoogleMapsEmbedUrl,
} from './src/utils/cmsLogic';

dotenv.config();

interface AdminCredentialRecord {
  username: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface PersistedStore {
  admin: AdminCredentialRecord | null;
  cms: FullCmsData;
  appsScriptUrl: string;
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');
const CODE_GS_PATH = path.resolve(process.cwd(), 'google-apps-script', 'code.gs');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = 'tpq_admin_session';

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      admin: null,
      cms: structuredClone(DEFAULT_CMS_DATA),
      appsScriptUrl: process.env.APPS_SCRIPT_URL || '',
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as PersistedStore;
    if (!parsed.cms) parsed.cms = structuredClone(DEFAULT_CMS_DATA);
    return parsed;
  } catch {
    const fallback: PersistedStore = {
      admin: null,
      cms: structuredClone(DEFAULT_CMS_DATA),
      appsScriptUrl: process.env.APPS_SCRIPT_URL || '',
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordScrypt(password: string, salt: string, expectedHex: string): boolean {
  const computed = Buffer.from(hashPasswordScrypt(password, salt), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function verifyTimingSafeString(a: string, b: string): boolean {
  const bufA = Buffer.from(crypto.createHash('sha256').update(a).digest());
  const bufB = Buffer.from(crypto.createHash('sha256').update(b).digest());
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + TOKEN_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { username: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return { username: parsed.u };
  } catch {
    return null;
  }
}

function getEnvAdminOverride(): { username: string; passcode: string } | null {
  const passcode = (process.env.ADMIN_PASSCODE || '').trim();
  if (!passcode) return null;
  const username = (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  return { username, passcode };
}

interface AuthedRequest extends Request {
  adminUser?: string;
}

function requireAdminAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  if (!match) {
    res.status(401).json({ ok: false, error: 'Autentikasi diperlukan.' });
    return;
  }
  const session = verifyToken(match[1]);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Sesi admin tidak valid atau kedaluwarsa.' });
    return;
  }
  req.adminUser = session.username;
  next();
}

function sanitizeImageOrLogoUrl(url: unknown, fallback: string): string {
  if (typeof url !== 'string' || !url.trim()) return fallback;
  return isSafeAssetUrl(url) ? url.trim() : fallback;
}

function setSessionCookie(res: Response, token: string): void {
  const maxAge = Math.floor(TOKEN_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function isTrustedSameOriginRequest(req: Request): boolean {
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    return false;
  }
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  if (!originHeader) {
    return true;
  }
  const forwardedHost =
    typeof req.headers['x-forwarded-host'] === 'string' ? req.headers['x-forwarded-host'] : undefined;
  return isSameOriginHost(originHeader, forwardedHost || req.headers.host);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Health & Code.gs source endpoint
  app.get('/api/code-gs', (_req: Request, res: Response) => {
    try {
      const source = fs.readFileSync(CODE_GS_PATH, 'utf8');
      res.json({ ok: true, code: source });
    } catch {
      res.status(404).json({ ok: false, error: 'File code.gs tidak ditemukan.' });
    }
  });

  // Resolve shortened Google Maps share links (maps.app.goo.gl / goo.gl/maps) into embeddable URLs
  app.get('/api/resolve-map', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const cleaned = extractGoogleMapsIframeSrc(rawUrl);
    if (!cleaned) {
      res.status(400).json({ ok: false, error: 'URL Google Maps wajib diisi.' });
      return;
    }
    try {
      const parsed = new URL(cleaned);
      if (!isValidGoogleMapsHost(parsed)) {
        res.status(400).json({ ok: false, error: 'URL bukan tautan resmi Google Maps.' });
        return;
      }
      const direct = resolveGoogleMapsEmbedUrl(cleaned);
      if (direct.embedUrl) {
        res.json({ ok: true, resolvedUrl: cleaned, embedUrl: direct.embedUrl });
        return;
      }
      if (!isShortGoogleMapsUrl(cleaned)) {
        res.json({ ok: true, resolvedUrl: cleaned, embedUrl: null });
        return;
      }

      let current = cleaned;
      for (let hop = 0; hop < 5; hop++) {
        const currentParsed = new URL(current);
        if (!isValidGoogleMapsHost(currentParsed)) break;
        const response = await fetch(current, {
          method: 'GET',
          redirect: 'manual',
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        const location = response.headers.get('location');
        if (location && response.status >= 300 && response.status < 400) {
          const nextUrl = new URL(location, current).toString();
          current = nextUrl;
          const resolvedCheck = resolveGoogleMapsEmbedUrl(current);
          if (resolvedCheck.embedUrl) {
            res.json({ ok: true, resolvedUrl: current, embedUrl: resolvedCheck.embedUrl });
            return;
          }
        } else {
          break;
        }
      }

      const finalCheck = resolveGoogleMapsEmbedUrl(current);
      res.json({ ok: true, resolvedUrl: current, embedUrl: finalCheck.embedUrl });
    } catch {
      res.json({ ok: true, resolvedUrl: cleaned, embedUrl: null });
    }
  });

  // Auth status
  app.get('/api/auth/status', (req: Request, res: Response) => {
    const store = ensureStore();
    const envOverride = getEnvAdminOverride();
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    const cookieToken = parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);
    const session = match
      ? verifyToken(match[1])
      : cookieToken
        ? verifyToken(cookieToken)
        : null;

    res.json({
      ok: true,
      hasAdmin: Boolean(envOverride || store.admin),
      envOverrideActive: Boolean(envOverride),
      authenticated: Boolean(session),
      username: session?.username,
    });
  });

  // Restore in-memory Bearer token from HttpOnly session cookie across /login.html and /
  app.post('/api/auth/session', (req: Request, res: Response) => {
    if (!isTrustedSameOriginRequest(req)) {
      res.status(403).json({ ok: false, error: 'Permintaan lintas origin ditolak.' });
      return;
    }
    const cookieToken = parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);
    const session = cookieToken ? verifyToken(cookieToken) : null;
    if (!cookieToken || !session) {
      res.json({ ok: true, authenticated: false });
      return;
    }
    res.json({ ok: true, authenticated: true, token: cookieToken, username: session.username });
  });

  // Logout (clear HttpOnly session cookie)
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    if (!isTrustedSameOriginRequest(req)) {
      res.status(403).json({ ok: false, error: 'Permintaan lintas origin ditolak.' });
      return;
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // First-run admin setup (atomically locks once an admin exists or env passcode is configured)
  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const store = ensureStore();
    const envOverride = getEnvAdminOverride();
    if (envOverride || store.admin) {
      res.status(409).json({
        ok: false,
        error: 'Akun admin sudah terdaftar. Silakan login menggunakan username dan password.',
      });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length < 3 || username.length > 40) {
      res.status(400).json({ ok: false, error: 'Username harus 3–40 karakter.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ ok: false, error: 'Password minimal 6 karakter.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(password, salt);
    store.admin = {
      username,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signToken(username);
    setSessionCookie(res, token);
    res.json({ ok: true, token, username });
  });

  // Admin Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const store = ensureStore();
    const envOverride = getEnvAdminOverride();
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ ok: false, error: 'Username dan password wajib diisi.' });
      return;
    }

    if (envOverride) {
      const userOk = verifyTimingSafeString(username, envOverride.username);
      const passOk = verifyTimingSafeString(password, envOverride.passcode);
      if (!userOk || !passOk) {
        res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
        return;
      }
      const token = signToken(envOverride.username);
      setSessionCookie(res, token);
      res.json({ ok: true, token, username: envOverride.username });
      return;
    }

    if (!store.admin) {
      res.status(400).json({
        ok: false,
        error: 'Akun admin belum diaktivasi. Silakan buat akun admin terlebih dahulu.',
      });
      return;
    }

    const userMatches = verifyTimingSafeString(username, store.admin.username);
    const passMatches = verifyPasswordScrypt(password, store.admin.salt, store.admin.hash);

    if (!userMatches || !passMatches) {
      res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
      return;
    }

    const token = signToken(store.admin.username);
    setSessionCookie(res, token);
    res.json({ ok: true, token, username: store.admin.username });
  });

  // Update admin credentials (requires valid session)
  app.post('/api/auth/update-credentials', requireAdminAuth, (req: AuthedRequest, res: Response) => {
    const envOverride = getEnvAdminOverride();
    if (envOverride) {
      res.status(400).json({
        ok: false,
        error: 'Kredensial dikelola via variabel lingkungan ADMIN_PASSCODE.',
      });
      return;
    }

    const store = ensureStore();
    if (!store.admin) {
      res.status(400).json({ ok: false, error: 'Akun admin tidak ditemukan.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername =
      typeof req.body?.username === 'string' ? req.body.username.trim() : store.admin.username;
    const newPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!verifyPasswordScrypt(currentPassword, store.admin.salt, store.admin.hash)) {
      res.status(401).json({ ok: false, error: 'Password saat ini tidak sesuai.' });
      return;
    }
    if (newUsername.length < 3 || newPassword.length < 6) {
      res.status(400).json({
        ok: false,
        error: 'Username minimal 3 karakter dan password baru minimal 6 karakter.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(newPassword, salt);
    store.admin = {
      username: newUsername,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const newToken = signToken(newUsername);
    setSessionCookie(res, newToken);
    res.json({ ok: true, token: newToken, username: newUsername });
  });

  // Public CMS Read (excludes drafts & registrations)
  app.get('/api/cms', (_req: Request, res: Response) => {
    const store = ensureStore();
    res.json({
      ok: true,
      appsScriptUrl: store.appsScriptUrl,
      data: {
        ...store.cms,
        articles: store.cms.articles.filter((a) => a.status === 'published'),
        registrations: [],
      },
    });
  });

  // Admin Full CMS Read
  app.get('/api/cms/admin', requireAdminAuth, (_req: Request, res: Response) => {
    const store = ensureStore();
    res.json({
      ok: true,
      appsScriptUrl: store.appsScriptUrl,
      data: store.cms,
    });
  });

  // Update site settings / hero / features / about / ppdb / programs
  app.put('/api/cms/settings', requireAdminAuth, async (req: Request, res: Response) => {
    const store = ensureStore();
    const body = req.body || {};

    if (body.siteConfig) {
      const mergedSocial = {
        ...store.cms.siteConfig.socialLinks,
        ...(body.siteConfig.socialLinks || {}),
      };
      const rawMapUrl =
        typeof body.siteConfig.mapUrl === 'string'
          ? extractGoogleMapsIframeSrc(body.siteConfig.mapUrl)
          : store.cms.siteConfig.mapUrl;
      const safeMapUrl =
        rawMapUrl === ''
          ? ''
          : isSafeAssetUrl(rawMapUrl) && /^https?:\/\//i.test(rawMapUrl)
            ? rawMapUrl
            : store.cms.siteConfig.mapUrl;

      let safeMapEmbedUrl = '';
      if (typeof body.siteConfig.mapEmbedUrl === 'string' && body.siteConfig.mapEmbedUrl.trim()) {
        const checkProvided = resolveGoogleMapsEmbedUrl(safeMapUrl, body.siteConfig.mapEmbedUrl);
        safeMapEmbedUrl = checkProvided.embedUrl || '';
      }
      if (!safeMapEmbedUrl && safeMapUrl) {
        const direct = resolveGoogleMapsEmbedUrl(safeMapUrl);
        if (direct.embedUrl) {
          safeMapEmbedUrl = direct.embedUrl;
        } else if (isShortGoogleMapsUrl(safeMapUrl)) {
          try {
            let current = safeMapUrl;
            for (let hop = 0; hop < 5; hop++) {
              const currentParsed = new URL(current);
              if (!isValidGoogleMapsHost(currentParsed)) break;
              const resp = await fetch(current, {
                method: 'GET',
                redirect: 'manual',
                headers: { 'User-Agent': 'Mozilla/5.0' },
              });
              const loc = resp.headers.get('location');
              if (loc && resp.status >= 300 && resp.status < 400) {
                current = new URL(loc, current).toString();
                const attempt = resolveGoogleMapsEmbedUrl(current);
                if (attempt.embedUrl) {
                  safeMapEmbedUrl = attempt.embedUrl;
                  break;
                }
              } else {
                break;
              }
            }
          } catch {
            // Keep safeMapEmbedUrl empty if short link cannot be expanded offline
          }
        }
      }

      store.cms.siteConfig = {
        ...store.cms.siteConfig,
        ...body.siteConfig,
        socialLinks: mergedSocial,
        mapUrl: safeMapUrl,
        mapEmbedUrl: safeMapEmbedUrl,
        logoUrl: sanitizeImageOrLogoUrl(body.siteConfig.logoUrl, store.cms.siteConfig.logoUrl),
      };
    }
    if (body.hero) {
      store.cms.hero = {
        ...store.cms.hero,
        ...body.hero,
        heroImageUrl: sanitizeImageOrLogoUrl(body.hero.heroImageUrl, store.cms.hero.heroImageUrl),
      };
    }
    if (Array.isArray(body.features)) {
      store.cms.features = body.features;
    }
    if (body.about) {
      const rawVideoUrl = typeof body.about.videoUrl === 'string' ? body.about.videoUrl.trim() : store.cms.about.videoUrl;
      const safeVideoUrl =
        rawVideoUrl === ''
          ? ''
          : isSafeAssetUrl(rawVideoUrl) && /^https?:\/\//i.test(rawVideoUrl)
            ? rawVideoUrl
            : store.cms.about.videoUrl;
      store.cms.about = {
        ...store.cms.about,
        ...body.about,
        videoUrl: safeVideoUrl,
        imageUrl: sanitizeImageOrLogoUrl(body.about.imageUrl, store.cms.about.imageUrl),
      };
    }
    if (body.ppdb) {
      store.cms.ppdb = { ...store.cms.ppdb, ...body.ppdb };
    }
    if (Array.isArray(body.programs)) {
      store.cms.programs = body.programs;
    }
    if (Array.isArray(body.facilities)) {
      store.cms.facilities = body.facilities;
    }
    if (typeof body.appsScriptUrl === 'string') {
      store.appsScriptUrl = body.appsScriptUrl.trim();
    }

    saveStore(store);
    res.json({ ok: true, appsScriptUrl: store.appsScriptUrl, data: store.cms });
  });

  // Articles CRUD
  app.post('/api/cms/articles', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    const input = req.body as Partial<ArticleItem>;
    if (!input.title || !input.summary) {
      res.status(400).json({ ok: false, error: 'Judul dan ringkasan artikel wajib diisi.' });
      return;
    }
    const article: ArticleItem = {
      id: input.id || createId('art'),
      title: String(input.title).trim(),
      category: String(input.category || 'Kegiatan').trim(),
      date: String(input.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })),
      author: String(input.author || 'Admin TPQ').trim(),
      summary: String(input.summary).trim(),
      content: String(input.content || input.summary).trim(),
      imageUrl: sanitizeImageOrLogoUrl(
        input.imageUrl,
        '/src/assets/images/tpq_ujian_iqra_1797307919590.jpg'
      ),
      status: input.status === 'draft' ? 'draft' : 'published',
    };

    const existingIdx = store.cms.articles.findIndex((a) => a.id === article.id);
    if (existingIdx >= 0) {
      store.cms.articles[existingIdx] = article;
    } else {
      store.cms.articles.unshift(article);
    }
    saveStore(store);
    res.json({ ok: true, article, data: store.cms });
  });

  app.delete('/api/cms/articles/:id', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    store.cms.articles = store.cms.articles.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true, data: store.cms });
  });

  // Gallery CRUD
  app.post('/api/cms/gallery', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    const input = req.body as Partial<GalleryItem>;
    if (!input.title) {
      res.status(400).json({ ok: false, error: 'Judul foto galeri wajib diisi.' });
      return;
    }
    const item: GalleryItem = {
      id: input.id || createId('gal'),
      title: String(input.title).trim(),
      category: String(input.category || 'Kegiatan').trim(),
      description: String(input.description || '').trim(),
      imageUrl: sanitizeImageOrLogoUrl(
        input.imageUrl,
        '/src/assets/images/tpq_galeri_tahfidz_1797307921013.jpg'
      ),
      iconKey: input.iconKey || 'book',
    };

    const existingIdx = store.cms.gallery.findIndex((g) => g.id === item.id);
    if (existingIdx >= 0) {
      store.cms.gallery[existingIdx] = item;
    } else {
      store.cms.gallery.unshift(item);
    }
    saveStore(store);
    res.json({ ok: true, item, data: store.cms });
  });

  app.delete('/api/cms/gallery/:id', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    store.cms.gallery = store.cms.gallery.filter((g) => g.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true, data: store.cms });
  });

  // Public PPDB Registration Submission
  app.post('/api/ppdb', (req: Request, res: Response) => {
    const store = ensureStore();
    const input = req.body as Partial<PpdbRegistration>;
    if (!input.childName?.trim() || !input.parentName?.trim() || !input.whatsapp?.trim()) {
      res.status(400).json({
        ok: false,
        error: 'Nama calon santri, nama orang tua/wali, dan nomor WhatsApp wajib diisi.',
      });
      return;
    }

    const registration: PpdbRegistration = {
      id: createId('ppdb'),
      childName: input.childName.trim(),
      birthDate: (input.birthDate || '').trim(),
      gender: input.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
      parentName: input.parentName.trim(),
      whatsapp: input.whatsapp.trim(),
      programChoice: (input.programChoice || 'Kelas Iqra & Dasar Tajwid').trim(),
      address: (input.address || '').trim(),
      notes: (input.notes || '').trim(),
      status: 'Menunggu',
      submittedAt: new Date().toISOString(),
    };

    store.cms.registrations.unshift(registration);
    saveStore(store);
    res.json({ ok: true, registration });
  });

  // Admin PPDB Status Update
  app.patch('/api/cms/registrations/:id', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    const status = req.body?.status;
    if (status !== 'Menunggu' && status !== 'Diterima' && status !== 'Cadangan') {
      res.status(400).json({ ok: false, error: 'Status tidak valid.' });
      return;
    }
    const target = store.cms.registrations.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Data pendaftar tidak ditemukan.' });
      return;
    }
    target.status = status;
    saveStore(store);
    res.json({ ok: true, data: store.cms });
  });

  // Admin PPDB Delete
  app.delete('/api/cms/registrations/:id', requireAdminAuth, (req: Request, res: Response) => {
    const store = ensureStore();
    store.cms.registrations = store.cms.registrations.filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true, data: store.cms });
  });

  app.get('/login', (_req: Request, res: Response) => {
    res.redirect('/login.html');
  });

  app.get('/dashboard', (_req: Request, res: Response) => {
    res.redirect('/dashboard.html');
  });

  // Protect /dashboard.html in preview mode so unauthenticated requests redirect immediately to /login.html
  app.get('/dashboard.html', (req: Request, res: Response, next: NextFunction) => {
    let previewEnabled = process.env.VITE_IS_PREVIEW !== 'false';
    try {
      const cfg = fs.readFileSync(path.resolve(process.cwd(), 'src', 'config', 'appConfig.ts'), 'utf8');
      if (/(?:DEFAULT_)?IS_PREVIEW\s*=\s*false\b/.test(cfg)) {
        previewEnabled = false;
      }
    } catch {
      // Keep env-derived previewEnabled default
    }
    if (!previewEnabled) {
      next();
      return;
    }
    const cookieToken = parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);
    const session = cookieToken ? verifyToken(cookieToken) : null;
    if (!session) {
      res.redirect('/login.html');
      return;
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/login.html', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'login.html'));
    });
    app.get('/dashboard.html', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'dashboard.html'));
    });
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TPQ Nurul Hikmah server listening on http://localhost:${PORT}`);
  });
}

startServer();
