/**
 * ============================================================================
 * BACKEND GOOGLE APPS SCRIPT — WEBSITE & CMS TPQ NURUL HIKMAH
 * ============================================================================
 * Petunjuk Singkat:
 * 1. Buka Google Sheets baru (https://sheets.new).
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Hapus semua kode bawaan, lalu tempel seluruh isi file code.gs ini.
 * 4. Simpan (Ctrl+S). (Opsional: jalankan fungsi `initDefaultSpreadsheetData`
 *    sekali untuk langsung mengisi seluruh sheet dengan data default; jika
 *    tidak dijalankan manual, sheet akan terisi otomatis saat akses pertama).
 * 5. Klik Deploy -> New deployment -> Web app.
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Salin Web App URL dan masukkan ke src/config/appConfig.ts (serta ubah
 *    IS_PREVIEW = false).
 * ============================================================================
 */

var SHEET_SETTINGS = 'Settings';
var SHEET_KONTEN_BERANDA = 'KontenBeranda';
var SHEET_LOGO_IDENTITAS = 'LogoIdentitas';
var SHEET_FOOTER_LOKASI = 'FooterLokasi';
var SHEET_PROGRAMS = 'Programs';
var SHEET_FACILITIES = 'Facilities';
var SHEET_ARTICLES = 'Articles';
var SHEET_GALLERY = 'Gallery';
var SHEET_REGISTRATIONS = 'Registrations';
var SHEET_AUTH = 'AdminAuth';
var TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

var LOGO_IDENTITAS_COLUMNS = ['field', 'value', 'description'];
var LOGO_IDENTITAS_FIELDS = [
  { key: 'siteName', description: 'Nama Lembaga TPQ' },
  { key: 'tagline', description: 'Tagline / Semboyan Lembaga' },
  { key: 'logoUrl', description: 'URL Gambar atau Data URI Logo' },
];
var KONTEN_BERANDA_COLUMNS = ['section', 'field', 'value', 'description'];
var KONTEN_BERANDA_HERO_FIELDS = [
  { key: 'welcomeBadge', description: 'Badge Sambutan Hero' },
  { key: 'title', description: 'Judul Utama Hero' },
  { key: 'subtitle', description: 'Subjudul Deskripsi Hero' },
  { key: 'primaryCtaTitle', description: 'Judul Tombol Utama Hero' },
  { key: 'primaryCtaSubtitle', description: 'Subteks Tombol Utama Hero' },
  { key: 'secondaryCtaTitle', description: 'Judul Tombol Sekunder Hero' },
  { key: 'secondaryCtaSubtitle', description: 'Subteks Tombol Sekunder Hero' },
  { key: 'videoUrl', description: 'Link Video YouTube Hero (Tombol Profil TPQ)' },
  { key: 'heroImageUrl', description: 'URL atau Data URI Gambar Hero' },
];
var KONTEN_BERANDA_ABOUT_FIELDS = [
  { key: 'badge', description: 'Label Badge Tentang Kami' },
  { key: 'title', description: 'Judul Tentang Kami' },
  { key: 'videoUrl', description: 'Link Video YouTube (Tentang Kami & Video Profil)' },
  { key: 'description', description: 'Ringkasan Tentang Kami (Tampil di Beranda)' },
  { key: 'fullStory', description: 'Isi Lengkap Popup Tentang Kami (Tombol Selengkapnya)' },
  { key: 'vision', description: 'Visi TPQ' },
  { key: 'mission', description: 'Misi TPQ (satu poin per baris)' },
  { key: 'ctaText', description: 'Teks Tombol Selengkapnya' },
  { key: 'imageUrl', description: 'Foto Gedung TPQ (Popup & Fallback Thumbnail)' },
];
var KONTEN_BERANDA_PPDB_FIELDS = [
  { key: 'badge', description: 'Label Badge Banner PPDB' },
  { key: 'title', description: 'Judul Banner PPDB' },
  { key: 'academicYear', description: 'Tahun Ajaran PPDB' },
  { key: 'buttonText', description: 'Teks Tombol Banner PPDB' },
  { key: 'highlights', description: 'Poin Keunggulan Banner PPDB (satu poin per baris)' },
  { key: 'isOpen', description: 'Status PPDB Dibuka (true / false)' },
];
var FOOTER_LOKASI_COLUMNS = ['field', 'value', 'description'];
var FOOTER_LOKASI_FIELDS = [
  { key: 'mapLabel', description: 'Label Pin Peta Lokasi TPQ' },
  { key: 'mapUrl', description: 'Link Google Maps (Link Bagikan, Link Pendek, atau Embed)' },
  { key: 'mapEmbedUrl', description: 'URL Embed Google Maps (Terisi Otomatis)' },
  { key: 'address', description: 'Alamat Lengkap (Kolom Alamat Footer)' },
  { key: 'shortAddress', description: 'Alamat Singkat (Top Bar Atas)' },
  { key: 'phone', description: 'Nomor Telepon (Header & Footer)' },
  { key: 'whatsapp', description: 'Nomor WhatsApp Admin (Tujuan Formulir PPDB)' },
  { key: 'email', description: 'Email Resmi' },
  { key: 'website', description: 'Domain Website' },
  { key: 'copyrightText', description: 'Teks Copyright Footer' },
  { key: 'facebook', description: 'Link Facebook' },
  { key: 'instagram', description: 'Link Instagram' },
  { key: 'youtube', description: 'Link YouTube' },
  { key: 'tiktok', description: 'Link TikTok' },
];
var PROGRAM_COLUMNS = ['id', 'title', 'level', 'schedule', 'description'];
var FACILITY_COLUMNS = ['id', 'title', 'category', 'description', 'icon'];
var ARTICLE_COLUMNS = [
  'id',
  'title',
  'category',
  'date',
  'author',
  'summary',
  'content',
  'imageUrl',
  'status',
];
var GALLERY_COLUMNS = ['id', 'title', 'category', 'description', 'imageUrl', 'iconKey'];
var REGISTRATION_COLUMNS = [
  'id',
  'childName',
  'birthDate',
  'gender',
  'parentName',
  'whatsapp',
  'programChoice',
  'address',
  'notes',
  'status',
  'submittedAt',
];

function doGet(e) {
  try {
    ensureSheets_();
    var params = (e && e.parameter) || {};
    var action = params.action || 'getAll';

    if (action === 'authStatus') {
      var admin = getAdminRecord_();
      var token = params.token || '';
      var session = token ? verifySessionToken_(token) : null;
      return jsonResponse_({
        ok: true,
        hasAdmin: Boolean(admin),
        envOverrideActive: false,
        authenticated: Boolean(session),
        username: session ? session.username : undefined,
      });
    }

    if (action === 'adminGetAll') {
      var auth = verifySessionToken_(params.token || '');
      if (!auth) {
        return jsonResponse_({ ok: false, error: 'Sesi admin tidak valid atau kedaluwarsa.' });
      }
      return jsonResponse_({
        ok: true,
        data: readFullCmsData_(true),
      });
    }

    if (action === 'resolveMapUrl') {
      var mapInput = String(params.url || '').trim();
      var resolvedInfo = resolveGoogleMapsUrlForEmbed_(mapInput);
      return jsonResponse_({
        ok: true,
        resolvedUrl: resolvedInfo.resolvedUrl,
        embedUrl: resolvedInfo.embedUrl,
      });
    }

    // Default public getAll
    return jsonResponse_({
      ok: true,
      data: readFullCmsData_(false),
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  try {
    ensureSheets_();
    var rawBody = (e && e.postData && e.postData.contents) || '{}';
    var payload = JSON.parse(rawBody);
    var action = payload.action || '';

    // 1. Setup Admin Pertama (terkunci otomatis setelah akun dibuat)
    if (action === 'setupAdmin') {
      if (getAdminRecord_()) {
        return jsonResponse_({ ok: false, error: 'Akun admin sudah terdaftar.' });
      }
      var newUsername = String(payload.username || '').trim();
      var newPassword = String(payload.password || '');
      if (newUsername.length < 3 || newPassword.length < 6) {
        return jsonResponse_({
          ok: false,
          error: 'Username minimal 3 karakter dan password minimal 6 karakter.',
        });
      }
      saveAdminRecord_(newUsername, newPassword);
      var token = createSessionToken_(newUsername);
      return jsonResponse_({ ok: true, token: token, username: newUsername });
    }

    // 2. Login Admin
    if (action === 'login') {
      var username = String(payload.username || '').trim();
      var password = String(payload.password || '');
      var record = getAdminRecord_();
      if (!record) {
        return jsonResponse_({ ok: false, error: 'Akun admin belum diaktifkan.' });
      }
      if (
        !constantTimeEquals_(record.username, username) ||
        !verifyPasswordHash_(password, record.salt, record.hash)
      ) {
        return jsonResponse_({ ok: false, error: 'Username atau password salah.' });
      }
      var loginToken = createSessionToken_(record.username);
      return jsonResponse_({ ok: true, token: loginToken, username: record.username });
    }

    // 3. Pendaftaran PPDB Publik (tidak perlu login admin)
    if (action === 'submitPpdb') {
      var reg = payload.registration || {};
      if (
        !String(reg.childName || '').trim() ||
        !String(reg.parentName || '').trim() ||
        !String(reg.whatsapp || '').trim()
      ) {
        return jsonResponse_({ ok: false, error: 'Data pendaftaran wajib diisi lengkap.' });
      }
      var created = appendRegistration_(reg);
      return jsonResponse_({ ok: true, registration: created });
    }

    // Semua aksi di bawah ini wajib memiliki token admin yang valid
    var session = verifySessionToken_(payload.token || '');
    if (!session) {
      return jsonResponse_({ ok: false, error: 'Akses ditolak. Silakan login ulang.' });
    }

    if (action === 'updateCredentials') {
      var updatedUser = String(payload.username || '').trim();
      var updatedPass = String(payload.password || '');
      var currentPass = String(payload.currentPassword || '');
      var currentRecord = getAdminRecord_();
      if (
        !currentRecord ||
        !verifyPasswordHash_(currentPass, currentRecord.salt, currentRecord.hash)
      ) {
        return jsonResponse_({ ok: false, error: 'Password saat ini tidak sesuai.' });
      }
      if (updatedUser.length < 3 || updatedPass.length < 6) {
        return jsonResponse_({
          ok: false,
          error: 'Username minimal 3 karakter dan password baru minimal 6 karakter.',
        });
      }
      saveAdminRecord_(updatedUser, updatedPass);
      var nextToken = createSessionToken_(updatedUser);
      return jsonResponse_({ ok: true, token: nextToken, username: updatedUser });
    }

    if (action === 'saveSettings') {
      saveSettingsSections_(payload.sections || {});
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'saveArticle') {
      upsertRowById_(SHEET_ARTICLES, payload.article || {}, ARTICLE_COLUMNS, 'art');
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'deleteArticle') {
      deleteRowById_(SHEET_ARTICLES, payload.id);
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'saveGallery') {
      upsertRowById_(SHEET_GALLERY, payload.galleryItem || {}, GALLERY_COLUMNS, 'gal');
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'deleteGallery') {
      deleteRowById_(SHEET_GALLERY, payload.id);
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'updatePpdbStatus') {
      updateRegistrationStatus_(payload.id, payload.status);
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'deleteRegistration') {
      deleteRowById_(SHEET_REGISTRATIONS, payload.id);
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    if (action === 'seedAll') {
      seedFullData_(
        payload.data && Object.keys(payload.data).length > 0
          ? payload.data
          : getDefaultCmsData_()
      );
      return jsonResponse_({ ok: true, data: readFullCmsData_(true) });
    }

    return jsonResponse_({ ok: false, error: 'Aksi tidak dikenali: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/* ============================================================================
 * HELPER KEAMANAN (SALTED KEY-STRETCHED SHA-256 & HMAC TOKEN)
 * ============================================================================ */

function getSecretKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('TPQ_HMAC_SECRET');
  if (!key) {
    key = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('TPQ_HMAC_SECRET', key);
  }
  return key;
}

function hashPassword_(password, salt) {
  var value = salt + ':' + password;
  for (var i = 0; i < 1000; i++) {
    var digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      value + ':' + i,
      Utilities.Charset.UTF_8
    );
    value = Utilities.base64Encode(digest);
  }
  return value;
}

function constantTimeEquals_(a, b) {
  var strA = String(a || '');
  var strB = String(b || '');
  if (strA.length !== strB.length) return false;
  var diff = 0;
  for (var i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

function verifyPasswordHash_(password, salt, expectedHash) {
  var computed = hashPassword_(password, salt);
  return constantTimeEquals_(computed, expectedHash);
}

function createSessionToken_(username) {
  var payload = JSON.stringify({
    u: username,
    exp: new Date().getTime() + TOKEN_TTL_MS,
  });
  var encodedPayload = Utilities.base64EncodeWebSafe(payload);
  var sigBytes = Utilities.computeHmacSha256Signature(encodedPayload, getSecretKey_());
  var sig = Utilities.base64EncodeWebSafe(sigBytes);
  return encodedPayload + '.' + sig;
}

function verifySessionToken_(token) {
  if (!token || String(token).indexOf('.') === -1) return null;
  var parts = String(token).split('.');
  if (parts.length !== 2) return null;
  var encodedPayload = parts[0];
  var providedSig = parts[1];
  var expectedSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(encodedPayload, getSecretKey_())
  );
  if (!constantTimeEquals_(providedSig, expectedSig)) return null;
  try {
    var json = Utilities.newBlob(Utilities.base64DecodeWebSafe(encodedPayload)).getDataAsString();
    var parsed = JSON.parse(json);
    if (!parsed.exp || new Date().getTime() > parsed.exp) return null;
    return { username: parsed.u };
  } catch (e) {
    return null;
  }
}

/* ============================================================================
 * HELPER SPREADSHEET CRUD & NORMALISASI DATA
 * ============================================================================ */

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheets_() {
  var ss = getSpreadsheet_();
  var settingsResult = ensureSheetHeaders_(ss, SHEET_SETTINGS, ['section', 'jsonValue']);
  var kontenBerandaResult = ensureSheetHeaders_(ss, SHEET_KONTEN_BERANDA, KONTEN_BERANDA_COLUMNS);
  var logoIdentitasResult = ensureSheetHeaders_(ss, SHEET_LOGO_IDENTITAS, LOGO_IDENTITAS_COLUMNS);
  var footerLokasiResult = ensureSheetHeaders_(ss, SHEET_FOOTER_LOKASI, FOOTER_LOKASI_COLUMNS);
  var programsResult = ensureSheetHeaders_(ss, SHEET_PROGRAMS, PROGRAM_COLUMNS);
  var facilitiesResult = ensureSheetHeaders_(ss, SHEET_FACILITIES, FACILITY_COLUMNS);
  ensureSheetHeaders_(ss, SHEET_ARTICLES, ARTICLE_COLUMNS);
  ensureSheetHeaders_(ss, SHEET_GALLERY, GALLERY_COLUMNS);
  ensureSheetHeaders_(ss, SHEET_REGISTRATIONS, REGISTRATION_COLUMNS);
  ensureSheetHeaders_(ss, SHEET_AUTH, ['username', 'salt', 'hash', 'updatedAt']);

  // Isi data default otomatis jika Settings masih kosong pada spreadsheet baru
  if (settingsResult.sheet.getLastRow() < 2) {
    seedFullData_(getDefaultCmsData_());
    return true;
  }

  // Migrasi otomatis sheet tabel jika berasal dari versi spreadsheet sebelumnya atau kosong
  var defaults = getDefaultCmsData_();
  var settingsMap = readSettingsMap_();
  var existingSiteConfig = mergeSiteConfigWithDefaults_(
    defaults.siteConfig,
    settingsMap.siteConfig
  );
  if (kontenBerandaResult.sheet.getLastRow() < 2) {
    syncKontenBerandaSheet_({
      hero: mergeObjects_(defaults.hero, settingsMap.hero),
      features:
        Array.isArray(settingsMap.features) && settingsMap.features.length
          ? settingsMap.features
          : defaults.features,
      about: mergeAboutWithDefaults_(defaults.about, settingsMap.about),
      ppdb: mergePpdbWithDefaults_(defaults.ppdb, settingsMap.ppdb),
    });
  }
  if (logoIdentitasResult.sheet.getLastRow() < 2) {
    syncLogoIdentitasSheet_(existingSiteConfig);
  }
  if (footerLokasiResult.sheet.getLastRow() < 2) {
    syncFooterLokasiSheet_(existingSiteConfig);
  }
  if (programsResult.sheet.getLastRow() < 2 && (programsResult.created || settingsMap.programs === undefined)) {
    var progSeed = Array.isArray(settingsMap.programs) ? settingsMap.programs : defaults.programs;
    replaceTableRows_(SHEET_PROGRAMS, progSeed, PROGRAM_COLUMNS);
  }
  if (facilitiesResult.sheet.getLastRow() < 2 && (facilitiesResult.created || settingsMap.facilities === undefined)) {
    var facSeed = Array.isArray(settingsMap.facilities)
      ? settingsMap.facilities
      : defaults.facilities;
    replaceTableRows_(SHEET_FACILITIES, facSeed, FACILITY_COLUMNS);
  }
  return false;
}

function ensureSheetHeaders_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  var created = false;
  if (!sheet) {
    sheet = ss.insertSheet(name);
    created = true;
  }
  if (sheet.getLastRow() === 0) {
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0E5A52');
    headerRange.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return { sheet: sheet, created: created };
}

function getAdminRecord_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_AUTH);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var row = sheet.getRange(2, 1, 1, 4).getValues()[0];
  if (!row[0] || !row[1] || !row[2]) return null;
  return { username: String(row[0]), salt: String(row[1]), hash: String(row[2]) };
}

function saveAdminRecord_(username, password) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_AUTH);
  var salt = Utilities.getUuid();
  var hash = hashPassword_(password, salt);
  var now = new Date().toISOString();
  var targetRange = sheet.getRange(2, 1, 1, 4);
  targetRange.setNumberFormat('@');
  targetRange.setValues([[String(username), salt, hash, now]]);
  SpreadsheetApp.flush();
}

function readSettingsMap_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_SETTINGS);
  var map = {};
  if (!sheet || sheet.getLastRow() < 2) return map;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  for (var i = 0; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    var val = String(rows[i][1] || '');
    if (key && val) {
      try {
        map[key] = JSON.parse(val);
      } catch (e) {}
    }
  }
  return map;
}

function mergeSiteConfigWithDefaults_(defaultsCfg, overrideCfg) {
  var merged = mergeObjects_(defaultsCfg || {}, overrideCfg || {});
  merged.socialLinks = mergeObjects_(
    (defaultsCfg && defaultsCfg.socialLinks) || {},
    (overrideCfg && overrideCfg.socialLinks) || {}
  );
  if (!merged.logoUrl && defaultsCfg && defaultsCfg.logoUrl) {
    merged.logoUrl = defaultsCfg.logoUrl;
  }
  return merged;
}

function mergeAboutWithDefaults_(defaultsAbout, overrideAbout) {
  var merged = mergeObjects_(defaultsAbout || {}, overrideAbout || {});
  if (!Array.isArray(merged.mission) || merged.mission.length === 0) {
    merged.mission = (defaultsAbout && defaultsAbout.mission) || [];
  }
  if (!Array.isArray(merged.stats) || merged.stats.length === 0) {
    merged.stats = (defaultsAbout && defaultsAbout.stats) || [];
  }
  return merged;
}

function mergePpdbWithDefaults_(defaultsPpdb, overridePpdb) {
  var merged = mergeObjects_(defaultsPpdb || {}, overridePpdb || {});
  if (!Array.isArray(merged.highlights) || merged.highlights.length === 0) {
    merged.highlights = (defaultsPpdb && defaultsPpdb.highlights) || [];
  }
  return merged;
}

function readLogoIdentitasMap_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_LOGO_IDENTITAS);
  var values = {};
  if (!sheet || sheet.getLastRow() < 2) {
    return { hasSheetData: false, values: values };
  }
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  var count = 0;
  for (var i = 0; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    if (!key) continue;
    values[key] = rows[i][1] === null || rows[i][1] === undefined ? '' : String(rows[i][1]);
    count++;
  }
  return { hasSheetData: count > 0, values: values };
}

function syncLogoIdentitasSheet_(siteConfig) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_LOGO_IDENTITAS);
  if (!sheet) return;
  var cfg = siteConfig || {};
  var rows = LOGO_IDENTITAS_FIELDS.map(function (item) {
    var val = cfg[item.key] !== undefined && cfg[item.key] !== null ? String(cfg[item.key]) : '';
    if (val.length > 49500) {
      throw new Error(
        'Ukuran data "' +
          item.key +
          '" melebihi batas 50.000 karakter sel Google Sheets. Gunakan URL gambar eksternal atau ukuran lebih kecil.'
      );
    }
    return [item.key, val, item.description];
  });

  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, LOGO_IDENTITAS_COLUMNS.length).clearContent();
  }
  var range = sheet.getRange(2, 1, rows.length, LOGO_IDENTITAS_COLUMNS.length);
  range.setNumberFormat('@');
  range.setValues(rows);
  SpreadsheetApp.flush();
}

function readKontenBerandaMap_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_KONTEN_BERANDA);
  var result = {
    hasSheetData: false,
    hero: {},
    featuresTitleById: {},
    about: {},
    statsById: {},
    ppdb: {},
  };
  if (!sheet || sheet.getLastRow() < 2) return result;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues();
  for (var i = 0; i < rows.length; i++) {
    var sec = String(rows[i][0] || '').trim();
    var field = String(rows[i][1] || '').trim();
    if (!sec || !field) continue;
    var rawVal = rows[i][2];
    var strVal = rawVal === null || rawVal === undefined ? '' : String(rawVal);
    result.hasSheetData = true;

    if (sec === 'hero') {
      result.hero[field] = strVal;
    } else if (sec === 'features') {
      var featMatch = /^(.+)\.title$/.exec(field);
      var featId = featMatch ? featMatch[1] : field;
      result.featuresTitleById[featId] = strVal;
    } else if (sec === 'about') {
      var statMatch = /^(.+)\.(value|label)$/.exec(field);
      if (statMatch) {
        if (!result.statsById[statMatch[1]]) result.statsById[statMatch[1]] = {};
        result.statsById[statMatch[1]][statMatch[2]] = strVal;
      } else if (field === 'mission') {
        result.about.mission = strVal
          .split(/\r?\n/)
          .map(function (line) {
            return line.trim();
          })
          .filter(Boolean);
      } else {
        result.about[field] = strVal;
      }
    } else if (sec === 'ppdb') {
      if (field === 'highlights') {
        result.ppdb.highlights = strVal
          .split(/\r?\n/)
          .map(function (line) {
            return line.trim();
          })
          .filter(Boolean);
      } else if (field === 'isOpen') {
        result.ppdb.isOpen = String(strVal).trim().toLowerCase() !== 'false';
      } else {
        result.ppdb[field] = strVal;
      }
    }
  }
  return result;
}

function syncKontenBerandaSheet_(data) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_KONTEN_BERANDA);
  if (!sheet) return;
  var defaults = getDefaultCmsData_();
  var hero = mergeObjects_(defaults.hero, (data && data.hero) || {});
  var features =
    data && Array.isArray(data.features) && data.features.length ? data.features : defaults.features;
  var about = mergeAboutWithDefaults_(defaults.about, (data && data.about) || {});
  var ppdb = mergePpdbWithDefaults_(defaults.ppdb, (data && data.ppdb) || {});

  var rows = [];
  for (var hi = 0; hi < KONTEN_BERANDA_HERO_FIELDS.length; hi++) {
    var hf = KONTEN_BERANDA_HERO_FIELDS[hi];
    var hv = hero[hf.key] !== undefined && hero[hf.key] !== null ? String(hero[hf.key]) : '';
    if (hv.length > 49500) {
      throw new Error(
        'Ukuran data "hero.' +
          hf.key +
          '" melebihi batas 50.000 karakter sel Google Sheets. Gunakan URL gambar atau ukuran lebih kecil.'
      );
    }
    rows.push(['hero', hf.key, hv, hf.description]);
  }

  for (var fi = 0; fi < features.length; fi++) {
    var feat = features[fi];
    var fId = String((feat && feat.id) || 'feat-' + (fi + 1));
    var fTitle = feat && feat.title !== undefined && feat.title !== null ? String(feat.title) : '';
    rows.push(['features', fId + '.title', fTitle, 'Judul Pilar Keunggulan #' + (fi + 1)]);
  }

  for (var ai = 0; ai < KONTEN_BERANDA_ABOUT_FIELDS.length; ai++) {
    var af = KONTEN_BERANDA_ABOUT_FIELDS[ai];
    var av = '';
    if (af.key === 'mission') {
      av = Array.isArray(about.mission) ? about.mission.join('\n') : String(about.mission || '');
    } else {
      av = about[af.key] !== undefined && about[af.key] !== null ? String(about[af.key]) : '';
    }
    if (av.length > 49500) {
      throw new Error(
        'Ukuran data "about.' +
          af.key +
          '" melebihi batas 50.000 karakter sel Google Sheets. Gunakan URL gambar atau ukuran lebih kecil.'
      );
    }
    rows.push(['about', af.key, av, af.description]);
  }

  for (var si = 0; si < about.stats.length; si++) {
    var st = about.stats[si];
    var sId = String((st && st.id) || 'stat-' + (si + 1));
    rows.push([
      'about',
      sId + '.value',
      st && st.value !== undefined && st.value !== null ? String(st.value) : '',
      'Angka Statistik #' + (si + 1),
    ]);
    rows.push([
      'about',
      sId + '.label',
      st && st.label !== undefined && st.label !== null ? String(st.label) : '',
      'Label Statistik #' + (si + 1),
    ]);
  }

  for (var pi = 0; pi < KONTEN_BERANDA_PPDB_FIELDS.length; pi++) {
    var pf = KONTEN_BERANDA_PPDB_FIELDS[pi];
    var pv = '';
    if (pf.key === 'highlights') {
      pv = Array.isArray(ppdb.highlights)
        ? ppdb.highlights.join('\n')
        : String(ppdb.highlights || '');
    } else if (pf.key === 'isOpen') {
      pv = ppdb.isOpen === false ? 'false' : 'true';
    } else {
      pv = ppdb[pf.key] !== undefined && ppdb[pf.key] !== null ? String(ppdb[pf.key]) : '';
    }
    rows.push(['ppdb', pf.key, pv, pf.description]);
  }

  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, KONTEN_BERANDA_COLUMNS.length).clearContent();
  }
  var range = sheet.getRange(2, 1, rows.length, KONTEN_BERANDA_COLUMNS.length);
  range.setNumberFormat('@');
  range.setValues(rows);
  SpreadsheetApp.flush();
}

function readFooterLokasiMap_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_FOOTER_LOKASI);
  var values = {};
  if (!sheet || sheet.getLastRow() < 2) {
    return { hasSheetData: false, values: values };
  }
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  var count = 0;
  for (var i = 0; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    if (!key) continue;
    values[key] = rows[i][1] === null || rows[i][1] === undefined ? '' : String(rows[i][1]);
    count++;
  }
  return { hasSheetData: count > 0, values: values };
}

function syncFooterLokasiSheet_(siteConfig) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_FOOTER_LOKASI);
  if (!sheet) return;
  var cfg = siteConfig || {};
  var social = cfg.socialLinks || {};
  var rows = FOOTER_LOKASI_FIELDS.map(function (item) {
    var val = '';
    if (
      item.key === 'facebook' ||
      item.key === 'instagram' ||
      item.key === 'youtube' ||
      item.key === 'tiktok'
    ) {
      val = social[item.key] !== undefined && social[item.key] !== null ? String(social[item.key]) : '';
    } else {
      val = cfg[item.key] !== undefined && cfg[item.key] !== null ? String(cfg[item.key]) : '';
    }
    return [item.key, val, item.description];
  });

  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, FOOTER_LOKASI_COLUMNS.length).clearContent();
  }
  var range = sheet.getRange(2, 1, rows.length, FOOTER_LOKASI_COLUMNS.length);
  range.setNumberFormat('@');
  range.setValues(rows);
  SpreadsheetApp.flush();
}

function saveSettingsSections_(sections) {
  if (sections && sections.siteConfig) {
    var cfg = sections.siteConfig;
    var cleanedMapUrl = extractGoogleMapsIframeSrc_(cfg.mapUrl);
    cfg.mapUrl = cleanedMapUrl;
    var currentEmbed = extractGoogleMapsIframeSrc_(cfg.mapEmbedUrl);
    if (!currentEmbed && cleanedMapUrl) {
      var resolvedMap = resolveGoogleMapsUrlForEmbed_(cleanedMapUrl);
      cfg.mapEmbedUrl = resolvedMap.embedUrl || '';
    } else if (!cleanedMapUrl) {
      cfg.mapEmbedUrl = '';
    } else {
      cfg.mapEmbedUrl = currentEmbed;
    }
  }

  var sheet = getSpreadsheet_().getSheetByName(SHEET_SETTINGS);
  var keys = Object.keys(sections);
  var existingRows =
    sheet.getLastRow() >= 2 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues() : [];
  var rowMap = {};
  for (var i = 0; i < existingRows.length; i++) {
    rowMap[String(existingRows[i][0])] = i + 2;
  }
  for (var k = 0; k < keys.length; k++) {
    var section = keys[k];
    var serialized = JSON.stringify(sections[section]);
    if (serialized.length > 49500) {
      throw new Error(
        'Ukuran data bagian "' +
          section +
          '" melebihi batas 50.000 karakter sel Google Sheets. Gunakan URL gambar eksternal atau unggah gambar dengan ukuran lebih kecil.'
      );
    }
    if (rowMap[section]) {
      var existingCell = sheet.getRange(rowMap[section], 2);
      existingCell.setNumberFormat('@');
      existingCell.setValue(serialized);
    } else {
      var nextSettingsRow = Math.max(2, sheet.getLastRow() + 1);
      var newRange = sheet.getRange(nextSettingsRow, 1, 1, 2);
      newRange.setNumberFormat('@');
      newRange.setValues([[section, serialized]]);
      rowMap[section] = nextSettingsRow;
    }
  }

  // Sinkronkan sheet KontenBeranda, LogoIdentitas, FooterLokasi, Programs & Facilities
  if (sections && (sections.hero || sections.features || sections.about || sections.ppdb)) {
    var currentSettings = readSettingsMap_();
    var defaults = getDefaultCmsData_();
    syncKontenBerandaSheet_({
      hero: sections.hero || currentSettings.hero || defaults.hero,
      features: sections.features || currentSettings.features || defaults.features,
      about: sections.about || currentSettings.about || defaults.about,
      ppdb: sections.ppdb || currentSettings.ppdb || defaults.ppdb,
    });
  }
  if (sections && sections.siteConfig) {
    syncLogoIdentitasSheet_(sections.siteConfig);
    syncFooterLokasiSheet_(sections.siteConfig);
  }
  if (Array.isArray(sections.programs)) {
    replaceTableRows_(SHEET_PROGRAMS, sections.programs, PROGRAM_COLUMNS);
  }
  if (Array.isArray(sections.facilities)) {
    replaceTableRows_(SHEET_FACILITIES, sections.facilities, FACILITY_COLUMNS);
  }
  SpreadsheetApp.flush();
}

function normalizeCellValue_(colName, rawVal) {
  if (rawVal === null || rawVal === undefined) return '';
  if (rawVal instanceof Date) {
    if (colName === 'submittedAt') {
      return rawVal.toISOString();
    }
    if (colName === 'birthDate') {
      return Utilities.formatDate(rawVal, Session.getScriptTimeZone() || 'Asia/Jakarta', 'yyyy-MM-dd');
    }
    return Utilities.formatDate(rawVal, Session.getScriptTimeZone() || 'Asia/Jakarta', 'd MMM yyyy');
  }
  if (colName === 'status') {
    var normalized = String(rawVal).trim();
    if (normalized.toLowerCase() === 'published') return 'published';
    if (normalized.toLowerCase() === 'draft') return 'draft';
    return normalized;
  }
  return String(rawVal);
}

function readTableObjects_(sheetName, columns) {
  var sheet = getSpreadsheet_().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, columns.length).getValues();
  var list = [];
  for (var i = 0; i < rows.length; i++) {
    if (!rows[i][0]) continue;
    var obj = {};
    for (var c = 0; c < columns.length; c++) {
      obj[columns[c]] = normalizeCellValue_(columns[c], rows[i][c]);
    }
    list.push(obj);
  }
  return list;
}

function replaceTableRows_(sheetName, items, columns) {
  var sheet = getSpreadsheet_().getSheetByName(sheetName);
  if (!sheet) return;
  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, columns.length).clearContent();
  }
  if (!items || items.length === 0) {
    SpreadsheetApp.flush();
    return;
  }

  var rows = items.map(function (item, idx) {
    return columns.map(function (col) {
      if (col === 'id' && !item.id) {
        return sheetName.toLowerCase() + '-' + (idx + 1);
      }
      return item[col] !== undefined && item[col] !== null ? String(item[col]) : '';
    });
  });

  var range = sheet.getRange(2, 1, rows.length, columns.length);
  range.setNumberFormat('@');
  range.setValues(rows);
  SpreadsheetApp.flush();
}

function upsertRowById_(sheetName, item, columns, prefix) {
  var sheet = getSpreadsheet_().getSheetByName(sheetName);
  var id = String(item.id || (prefix || 'row') + '-' + new Date().getTime()).trim();
  var values = columns.map(function (col) {
    if (col === 'id') return id;
    return item[col] !== undefined && item[col] !== null ? String(item[col]) : '';
  });

  if (sheet.getLastRow() >= 2) {
    var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === id) {
        var editRange = sheet.getRange(i + 2, 1, 1, columns.length);
        editRange.setNumberFormat('@');
        editRange.setValues([values]);
        SpreadsheetApp.flush();
        return;
      }
    }
  }
  var nextRow = Math.max(2, sheet.getLastRow() + 1);
  var insertRange = sheet.getRange(nextRow, 1, 1, columns.length);
  insertRange.setNumberFormat('@');
  insertRange.setValues([values]);
  SpreadsheetApp.flush();
}

function deleteRowById_(sheetName, id) {
  var sheet = getSpreadsheet_().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return;
  var targetId = String(id || '').trim();
  var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]).trim() === targetId) {
      sheet.deleteRow(i + 2);
      SpreadsheetApp.flush();
      return;
    }
  }
}

function appendRegistration_(reg) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_REGISTRATIONS);
  var record = {
    id: reg.id ? String(reg.id) : 'ppdb-' + new Date().getTime(),
    childName: String(reg.childName || '').trim(),
    birthDate: String(reg.birthDate || '').trim(),
    gender: reg.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
    parentName: String(reg.parentName || '').trim(),
    whatsapp: String(reg.whatsapp || '').trim(),
    programChoice: String(reg.programChoice || 'Kelas Iqra & Dasar Tajwid').trim(),
    address: String(reg.address || '').trim(),
    notes: String(reg.notes || '').trim(),
    status: reg.status === 'Diterima' || reg.status === 'Cadangan' ? reg.status : 'Menunggu',
    submittedAt: reg.submittedAt ? String(reg.submittedAt) : new Date().toISOString(),
  };

  var values = REGISTRATION_COLUMNS.map(function (col) {
    return record[col];
  });
  var nextRow = Math.max(2, sheet.getLastRow() + 1);
  var range = sheet.getRange(nextRow, 1, 1, REGISTRATION_COLUMNS.length);
  // Format teks agar angka 0 di awal nomor WhatsApp & format tanggal tidak berubah otomatis
  range.setNumberFormat('@');
  range.setValues([values]);
  SpreadsheetApp.flush();
  return record;
}

function updateRegistrationStatus_(id, status) {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_REGISTRATIONS);
  if (!sheet || sheet.getLastRow() < 2) return;
  if (status !== 'Menunggu' && status !== 'Diterima' && status !== 'Cadangan') return;
  var targetId = String(id || '').trim();
  var statusCol = REGISTRATION_COLUMNS.indexOf('status') + 1;
  var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === targetId) {
      var cell = sheet.getRange(i + 2, statusCol);
      cell.setNumberFormat('@');
      cell.setValue(status);
      SpreadsheetApp.flush();
      return;
    }
  }
}

function readFullCmsData_(includePrivate) {
  var defaults = getDefaultCmsData_();
  var settings = readSettingsMap_();

  var kontenBeranda = readKontenBerandaMap_();
  var logoIdentitas = readLogoIdentitasMap_();
  var footerLokasi = readFooterLokasiMap_();
  var tablePrograms = readTableObjects_(SHEET_PROGRAMS, PROGRAM_COLUMNS);
  var tableFacilities = readTableObjects_(SHEET_FACILITIES, FACILITY_COLUMNS);
  var articles = readTableObjects_(SHEET_ARTICLES, ARTICLE_COLUMNS);
  var gallery = readTableObjects_(SHEET_GALLERY, GALLERY_COLUMNS);
  var registrations = includePrivate
    ? readTableObjects_(SHEET_REGISTRATIONS, REGISTRATION_COLUMNS)
    : [];

  var mergedSiteConfig = mergeSiteConfigWithDefaults_(defaults.siteConfig, settings.siteConfig);

  // Terapkan nilai dari sheet LogoIdentitas apabila tersedia (sinkron dua arah Spreadsheet <-> Website)
  if (logoIdentitas.hasSheetData) {
    var logoVals = logoIdentitas.values;
    if (logoVals.siteName !== undefined) mergedSiteConfig.siteName = logoVals.siteName;
    if (logoVals.tagline !== undefined) mergedSiteConfig.tagline = logoVals.tagline;
    if (logoVals.logoUrl !== undefined) {
      mergedSiteConfig.logoUrl = logoVals.logoUrl || defaults.siteConfig.logoUrl;
    }
  }

  // Terapkan nilai dari sheet FooterLokasi apabila tersedia (sinkron dua arah Spreadsheet <-> Website)
  if (footerLokasi.hasSheetData) {
    var sheetVals = footerLokasi.values;
    var socialKeys = ['facebook', 'instagram', 'youtube', 'tiktok'];
    var flKeys = Object.keys(sheetVals);
    for (var fi = 0; fi < flKeys.length; fi++) {
      var fKey = flKeys[fi];
      if (socialKeys.indexOf(fKey) !== -1) {
        mergedSiteConfig.socialLinks[fKey] = sheetVals[fKey];
      } else {
        mergedSiteConfig[fKey] = sheetVals[fKey];
      }
    }

    // Jika admin mengubah mapUrl langsung di sheet FooterLokasi tanpa mengubah mapEmbedUrl,
    // segarkan mapEmbedUrl otomatis agar lokasi peta tidak tertinggal pada embed lama.
    var prevMapUrl = settings.siteConfig ? String(settings.siteConfig.mapUrl || '') : '';
    var prevMapEmbedUrl = settings.siteConfig ? String(settings.siteConfig.mapEmbedUrl || '') : '';
    if (
      sheetVals.mapUrl !== undefined &&
      String(mergedSiteConfig.mapUrl || '') !== prevMapUrl &&
      String(mergedSiteConfig.mapEmbedUrl || '') === prevMapEmbedUrl
    ) {
      mergedSiteConfig.mapEmbedUrl = deriveEmbedFromGoogleMapsUrl_(mergedSiteConfig.mapUrl);
    }
  }

  var mergedHero = mergeObjects_(defaults.hero, settings.hero);
  var mergedFeatures =
    Array.isArray(settings.features) && settings.features.length
      ? settings.features.map(function (item) {
          return mergeObjects_(item, {});
        })
      : defaults.features.map(function (item) {
          return mergeObjects_(item, {});
        });
  var mergedAbout = mergeAboutWithDefaults_(defaults.about, settings.about);
  var mergedPpdb = mergePpdbWithDefaults_(defaults.ppdb, settings.ppdb);

  // Terapkan nilai dari sheet KontenBeranda apabila tersedia (sinkron dua arah Spreadsheet <-> Website)
  if (kontenBeranda.hasSheetData) {
    mergedHero = mergeObjects_(mergedHero, kontenBeranda.hero);

    mergedFeatures = mergedFeatures.map(function (feat) {
      if (kontenBeranda.featuresTitleById[feat.id] !== undefined) {
        return mergeObjects_(feat, { title: kontenBeranda.featuresTitleById[feat.id] });
      }
      return feat;
    });

    mergedAbout = mergeObjects_(mergedAbout, kontenBeranda.about);
    if (!Array.isArray(mergedAbout.mission) || mergedAbout.mission.length === 0) {
      mergedAbout.mission = defaults.about.mission;
    }
    mergedAbout.stats = mergedAbout.stats.map(function (stat) {
      var overrideStat = kontenBeranda.statsById[stat.id];
      return overrideStat ? mergeObjects_(stat, overrideStat) : stat;
    });

    mergedPpdb = mergeObjects_(mergedPpdb, kontenBeranda.ppdb);
    if (!Array.isArray(mergedPpdb.highlights) || mergedPpdb.highlights.length === 0) {
      mergedPpdb.highlights = defaults.ppdb.highlights;
    }
  }

  return {
    siteConfig:
      settings.siteConfig || logoIdentitas.hasSheetData || footerLokasi.hasSheetData
        ? mergedSiteConfig
        : defaults.siteConfig,
    hero: settings.hero || kontenBeranda.hasSheetData ? mergedHero : defaults.hero,
    features:
      (Array.isArray(settings.features) && settings.features.length) || kontenBeranda.hasSheetData
        ? mergedFeatures
        : defaults.features,
    about: settings.about || kontenBeranda.hasSheetData ? mergedAbout : defaults.about,
    ppdb: settings.ppdb || kontenBeranda.hasSheetData ? mergedPpdb : defaults.ppdb,
    programs: tablePrograms,
    facilities: tableFacilities,
    articles: includePrivate
      ? articles
      : articles.filter(function (a) {
          return String(a.status || '').trim().toLowerCase() === 'published';
        }),
    gallery: gallery,
    registrations: registrations,
  };
}

function mergeObjects_(baseObj, overrideObj) {
  var result = {};
  var baseKeys = Object.keys(baseObj || {});
  for (var i = 0; i < baseKeys.length; i++) {
    result[baseKeys[i]] = baseObj[baseKeys[i]];
  }
  if (overrideObj) {
    var overKeys = Object.keys(overrideObj);
    for (var j = 0; j < overKeys.length; j++) {
      if (overrideObj[overKeys[j]] !== undefined) {
        result[overKeys[j]] = overrideObj[overKeys[j]];
      }
    }
  }
  return result;
}

function seedFullData_(data) {
  var defaults = getDefaultCmsData_();
  saveSettingsSections_({
    siteConfig: data.siteConfig || defaults.siteConfig,
    hero: data.hero || defaults.hero,
    features: data.features || defaults.features,
    about: data.about || defaults.about,
    ppdb: data.ppdb || defaults.ppdb,
    programs: data.programs || defaults.programs,
    facilities: data.facilities || defaults.facilities,
  });

  var articlesList =
    Array.isArray(data.articles) && data.articles.length ? data.articles : defaults.articles;
  replaceTableRows_(SHEET_ARTICLES, articlesList, ARTICLE_COLUMNS);

  var galleryList =
    Array.isArray(data.gallery) && data.gallery.length ? data.gallery : defaults.gallery;
  replaceTableRows_(SHEET_GALLERY, galleryList, GALLERY_COLUMNS);

  var registrationsList =
    Array.isArray(data.registrations) && data.registrations.length
      ? data.registrations
      : defaults.registrations;
  replaceTableRows_(SHEET_REGISTRATIONS, registrationsList, REGISTRATION_COLUMNS);
}

/**
 * Jalankan fungsi ini sekali dari editor Apps Script jika ingin mengisi atau
 * mereset seluruh sheet dengan struktur & data default terbaru TPQ Nurul Hikmah.
 */
function initDefaultSpreadsheetData() {
  var seeded = ensureSheets_();
  if (!seeded) {
    seedFullData_(getDefaultCmsData_());
  }
}

function getDefaultCmsData_() {
  return {
    siteConfig: {
      siteName: 'TPQ Nurul Hikmah',
      tagline: "Qur'ani · Berakhlak · Berprestasi",
      logoUrl:
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230E5A52'/%3E%3Cstop offset='100%25' stop-color='%23228B4E'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='40' cy='40' r='36' fill='url(%23g)'/%3E%3Cpath d='M18 30c7.5-3 14.5-0.5 22 5.5C47.5 29.5 54.5 27 62 30v23c-7.5-3-14.5-0.5-22 5.5-7.5-6-14.5-8.5-22-5.5V30z' fill='%23FFFFFF'/%3E%3Cpath d='M40 35.5v23' stroke='%230E5A52' stroke-width='2.5' stroke-linecap='round'/%3E%3Cpath d='M40 16l3.5 7.5L51 25l-5.5 5 1.3 7.5L40 34l-6.8 3.5 1.3-7.5L29 25l7.5-1.5L40 16z' fill='%23FACC15'/%3E%3C/svg%3E",
      shortAddress: 'Jl. Pendidikan No.10, Kota Harapan',
      address: 'Jl. Pendidikan No.10, Kota Harapan, 12345',
      phone: '(021) 8888 1234',
      whatsapp: '081234567890',
      email: 'info@tpqnurulhikmah.sch.id',
      website: 'www.tpqnurulhikmah.sch.id',
      mapLabel: 'TPQ Nurul Hikmah',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=TPQ+Nurul+Hikmah,+Jl.+Pendidikan+No.10,+Kota+Harapan',
      mapEmbedUrl: '',
      socialLinks: {
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
        youtube: 'https://youtube.com',
        tiktok: 'https://tiktok.com',
      },
      copyrightText: '© 2026 TPQ Nurul Hikmah. All Rights Reserved.',
    },
    hero: {
      welcomeBadge: 'Selamat Datang di',
      title: 'TPQ Nurul Hikmah',
      subtitle:
        "Tempat Tumbuhnya Generasi Qur'ani, Berakhlak Mulia, Cerdas, dan Berprestasi.",
      primaryCtaTitle: 'PPDB Online',
      primaryCtaSubtitle: 'Daftar Sekarang',
      secondaryCtaTitle: 'Profil TPQ',
      secondaryCtaSubtitle: 'Tonton Video',
      videoUrl: '',
      heroImageUrl: '/src/assets/images/tpq_hero_scene_clean_1797308897625.jpg',
    },
    features: [
      { id: 'feat-1', title: 'Pendidikan Berkualitas', icon: 'award', color: 'amber' },
      { id: 'feat-2', title: 'Ustadz Profesional', icon: 'users', color: 'green' },
      { id: 'feat-3', title: 'Prestasi Gemilang', icon: 'trophy', color: 'teal' },
      { id: 'feat-4', title: 'Lingkungan Nyaman', icon: 'heart', color: 'gold' },
      { id: 'feat-5', title: 'Fasilitas Lengkap', icon: 'leaf', color: 'lime' },
    ],
    about: {
      badge: 'Tentang Kami',
      title: 'TPQ Nurul Hikmah',
      description:
        "Lembaga pendidikan Al-Qur'an yang berkomitmen memberikan pembelajaran berkualitas, mengembangkan potensi santri, serta membentuk akhlak mulia dan generasi cinta Al-Qur'an.",
      fullStory:
        "TPQ Nurul Hikmah didirikan sebagai wadah pembinaan Al-Qur'an dan karakter Islami bagi anak-anak usia dini hingga remaja. Dengan metode pembelajaran terstruktur mulai dari Iqra, Tajwid, Tahfidz Juz Amma, hingga pembiasaan adab dan ibadah harian, kami mendampingi setiap santri tumbuh menjadi pribadi yang fasih membaca Al-Qur'an, berakhlakul karimah, serta siap berprestasi di tingkat daerah maupun nasional.",
      vision:
        "Menjadi lembaga pendidikan Al-Qur'an unggulan yang melahirkan generasi Qur'ani, berakhlak mulia, cinta ilmu, dan berprestasi.",
      mission: [
        "Menyelenggarakan pembelajaran baca tulis Al-Qur'an dan tajwid yang tartil, menyenangkan, dan terstruktur sesuai usia santri.",
        'Membina hafalan Juz 30 dan surat-surat pilihan melalui program tahfidz yang terpantau bersama orang tua.',
        'Menanamkan akhlakul karimah, adab harian, serta pembiasaan ibadah shalat berjamaah dan doa sehari-hari.',
        'Mengembangkan bakat dan keberanian santri melalui seni Islami, MTQ, serta kegiatan sosial cinta lingkungan.',
      ],
      imageUrl: '/src/assets/images/tpq_building_campus_1797307919649.jpg',
      videoUrl: '',
      ctaText: 'Selengkapnya',
      stats: [
        { id: 'stat-1', value: '350+', label: 'Santri Aktif', icon: 'users' },
        { id: 'stat-2', value: '25+', label: 'Ustadz & Staf', icon: 'book' },
        { id: 'stat-3', value: '120+', label: 'Prestasi', icon: 'trophy' },
        { id: 'stat-4', value: '10+', label: 'Program TPQ', icon: 'award' },
      ],
    },
    ppdb: {
      badge: 'Pendaftaran Santri Baru',
      title: 'Pendaftaran Santri Baru (PPDB) Tahun Ajaran 2027/2028 Sudah Dibuka!',
      academicYear: '2027/2028',
      highlights: [
        'Pendaftaran Online, Mudah & Cepat',
        'Informasi Lengkap & Transparan',
        'Kuota Terbatas, Segera Daftar!',
      ],
      buttonText: 'Daftar PPDB Online',
      isOpen: true,
    },
    programs: [
      {
        id: 'prog-1',
        title: 'Kelas Iqra & Dasar Tajwid',
        level: 'Usia 4–7 Tahun',
        schedule: 'Senin – Kamis · 15.30 – 17.00 WIB',
        description:
          'Pengenalan huruf hijaiyah, makharijul huruf, dan kelancaran membaca Iqra jilid 1 hingga 6 dengan pendekatan ramah anak.',
      },
      {
        id: 'prog-2',
        title: 'Kelas Al-Qur’an & Gharib',
        level: 'Usia 7–12 Tahun',
        schedule: 'Senin – Jumat · 16.00 – 17.30 WIB',
        description:
          'Pembelajaran tilawah Al-Qur’an tartil, pendalaman hukum tajwid, gharib, serta tartil bil-qalam.',
      },
      {
        id: 'prog-3',
        title: 'Tahfidz Juz 30 & Surat Pilihan',
        level: 'Semua Jenjang',
        schedule: 'Selasa, Kamis & Sabtu · 15.30 – 17.15 WIB',
        description:
          'Program hafalan Al-Qur’an bersanad dengan setoran harian (ziyadah), muraja’ah berkala, dan munaqasyah semester.',
      },
      {
        id: 'prog-4',
        title: 'Pembinaan Adab, Doa & Ibadah',
        level: 'Terintegrasi',
        schedule: 'Setiap Pertemuan & Jumat Berkah',
        description:
          'Praktek wudhu, shalat berjamaah, hafalan doa harian, hadits pendek, serta penanaman akhlak mulia dalam keseharian.',
      },
    ],
    facilities: [
      {
        id: 'fac-1',
        title: 'Ruang Kelas Nyaman & Ber-AC',
        category: 'Ruang Belajar',
        description:
          'Ruang kelas bersih, pencahayaan alami, ber-AC, serta dilengkapi meja belajar ergonomis ramah anak.',
        icon: 'wind',
      },
      {
        id: 'fac-2',
        title: 'Mushalla & Aula Tahfidz',
        category: 'Ibadah & Halaqah',
        description:
          'Mushalla luas berkarpet lembut untuk praktek shalat berjamaah, doa bersama, dan setoran hafalan.',
        icon: 'building',
      },
      {
        id: 'fac-3',
        title: 'Perpustakaan Mini Islami',
        category: 'Literasi Santri',
        description:
          'Koleksi buku sirah nabawiyah, kisah teladan sahabat, buku Iqra, dan media belajar Al-Qur’an interaktif.',
        icon: 'book',
      },
      {
        id: 'fac-4',
        title: 'Area Wudhu & Sanitasi Bersih',
        category: 'Kebersihan',
        description:
          'Tempat wudhu terpisah putra dan putri dengan tinggi kran sesuai anak-anak serta selalu terjaga kebersihannya.',
        icon: 'sparkles',
      },
      {
        id: 'fac-5',
        title: 'Taman Belajar & Halaman Hijau',
        category: 'Lingkungan Asri',
        description:
          'Halaman terbuka yang rindang dan aman untuk kegiatan tadabur alam serta interaksi sosial santri.',
        icon: 'trees',
      },
      {
        id: 'fac-6',
        title: 'Sistem Keamanan & Antar-Jemput',
        category: 'Keamanan Terpadu',
        description:
          'Area gerbang terpantau CCTV dan petugas piket guna memastikan keamanan santri saat tiba dan pulang.',
        icon: 'shield',
      },
    ],
    articles: [
      {
        id: 'art-1',
        title: 'Santri Nurul Hikmah Raih Juara Umum Festival MTQ Tingkat Kota',
        category: 'Prestasi',
        date: '2 Des 2026',
        author: 'Ustadz Ahmad Fauzan',
        summary:
          'Kafilah santri TPQ Nurul Hikmah berhasil membawa pulang piala juara umum pada ajang Festival MTQ Pelajar 2026.',
        content:
          'Alhamdulillah, delegasi santri TPQ Nurul Hikmah menorehkan prestasi membanggakan pada Festival Musabaqah Tilawatil Qur’an (MTQ) Tingkat Kota tahun 2026. Pada perlombaan tersebut, para santri meraih Juara 1 Cabang Tahfidz Juz 30, Juara 1 Tartil Al-Qur’an Putra, dan Juara 2 Kaligrafi Anak.\n\nKepala TPQ Nurul Hikmah menyampaikan apresiasi setinggi-tingginya kepada para asatidz pembimbing dan wali santri yang terus mendukung proses belajar dengan penuh kesabaran. Semoga capaian ini semakin memotivasi seluruh santri untuk mencintai dan mengamalkan Al-Qur’an.',
        imageUrl: '/src/assets/images/tpq_prestasi_mtq_1797307920305.jpg',
        status: 'published',
      },
      {
        id: 'art-2',
        title: 'Aksi Peduli Lingkungan: Gerakan Tanam Pohon di Halaman TPQ',
        category: 'Kegiatan',
        date: '28 Nov 2026',
        author: 'Ustadzah Siti Aminah',
        summary:
          'Mengajarkan nilai amanah menjaga alam kepada santri melalui kegiatan penanaman bibit pohon buah dan tanaman hias.',
        content:
          'Dalam rangka menanamkan kesadaran menjaga kelestarian alam sebagai bagian dari iman, TPQ Nurul Hikmah menyelenggarakan kegiatan Gerakan Tanam Pohon bersama seluruh santri dan dewan guru.\n\nSetiap kelompok halaqah menanam bibit tanaman produktif di area taman TPQ sambil mempelajari doa dan adab berbuat baik terhadap makhluk Allah. Suasana kebersamaan di pagi hari berlangsung hangat, ceria, dan penuh semangat gotong royong.',
        imageUrl: '/src/assets/images/tpq_kegiatan_baksos_1797307920582.jpg',
        status: 'published',
      },
      {
        id: 'art-3',
        title: 'Munaqasyah & Evaluasi Akhir Semester Berjalan Tertib dan Lancar',
        category: 'Akademik',
        date: '25 Nov 2026',
        author: 'Bagian Kurikulum TPQ',
        summary:
          'Sebanyak 350 santri mengikuti ujian evaluasi bacaan Iqra, tajwid, hafalan surat pendek, dan praktek ibadah harian.',
        content:
          'Pelaksanaan Munaqasyah atau Ujian Akhir Semester Ganjil TPQ Nurul Hikmah berlangsung tertib selama satu pekan penuh. Penilaian meliputi kelancaran membaca Al-Qur’an dan Iqra, ketepatan makhraj serta tajwid, hafalan doa harian, hingga praktek gerakan dan bacaan shalat.\n\nHasil evaluasi ini menjadi laporan perkembangan belajar santri yang akan dibagikan kepada orang tua pada akhir semester sekaligus penentuan kenaikan jilid dan jenjang tahfidz.',
        imageUrl: '/src/assets/images/tpq_ujian_iqra_1797307919590.jpg',
        status: 'published',
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        title: "Tahfidz Al-Qur'an",
        category: 'Program Inti',
        description: 'Halaqah setoran hafalan Juz 30 dan surat pilihan bersama ustadz pembimbing.',
        imageUrl: '/src/assets/images/tpq_galeri_tahfidz_1797307921013.jpg',
        iconKey: 'book',
      },
      {
        id: 'gal-2',
        title: 'Seni Hadrah & Rebana',
        category: 'Ekstrakurikuler',
        description: 'Latihan shalawat dan irama rebana untuk menumbuhkan kecintaan kepada Rasulullah SAW.',
        imageUrl: '/src/assets/images/tpq_prestasi_mtq_1797307920305.jpg',
        iconKey: 'music',
      },
      {
        id: 'gal-3',
        title: 'Kelas Iqra & Tajwid',
        category: 'Pembelajaran',
        description: 'Bimbingan membaca Al-Qur’an bertahap dengan metode tartil yang mudah dipahami.',
        imageUrl: '/src/assets/images/tpq_ujian_iqra_1797307919590.jpg',
        iconKey: 'compass',
      },
      {
        id: 'gal-4',
        title: 'Tadabur & Cinta Alam',
        category: 'Karakter',
        description: 'Kegiatan bakti lingkungan dan penanaman karakter peduli sesama di halaman TPQ.',
        imageUrl: '/src/assets/images/tpq_kegiatan_baksos_1797307920582.jpg',
        iconKey: 'users',
      },
      {
        id: 'gal-5',
        title: 'Kampus & Taman TPQ',
        category: 'Fasilitas',
        description: 'Gedung belajar nyaman, bersih, ber-AC, dan dilengkapi taman bermain edukatif.',
        imageUrl: '/src/assets/images/tpq_building_campus_1797307919649.jpg',
        iconKey: 'award',
      },
    ],
    registrations: [
      {
        id: 'ppdb-1',
        childName: 'Muhammad Rayyan Al-Fatih',
        birthDate: '2019-05-14',
        gender: 'Laki-laki',
        parentName: 'Bapak Hendra Wijaya',
        whatsapp: '081234567890',
        programChoice: 'Kelas Iqra & Dasar Tajwid',
        address: 'Jl. Melati Indah No. 14, Kota Harapan',
        notes: 'Sudah mengenal huruf hijaiyah dasar.',
        status: 'Diterima',
        submittedAt: '2026-12-01T09:30:00.000Z',
      },
      {
        id: 'ppdb-2',
        childName: 'Aisyah Humaira Putri',
        birthDate: '2017-08-22',
        gender: 'Perempuan',
        parentName: 'Ibu Nurul Hidayah',
        whatsapp: '085678901234',
        programChoice: 'Tahfidz Juz 30 & Surat Pilihan',
        address: 'Perum Griya Asri Blok C2, Kota Harapan',
        notes: 'Hafal 15 surat pendek Juz Amma.',
        status: 'Menunggu',
        submittedAt: '2026-12-03T14:15:00.000Z',
      },
    ],
  };
}

function extractGoogleMapsIframeSrc_(rawInput) {
  var trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (/<iframe\b/i.test(trimmed)) {
    var match = /\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(trimmed);
    return String((match && (match[1] || match[2] || match[3])) || '').trim();
  }
  return trimmed;
}

function isAllowedGoogleMapsUrl_(url) {
  var match = /^https?:\/\/([^/?#]+)(\/[^?#]*)?(\?[^#]*)?/i.exec(String(url || '').trim());
  if (!match) return false;
  var host = match[1].toLowerCase();
  var path = (match[2] || '/').toLowerCase();
  if (host === 'maps.app.goo.gl') return true;
  if (host === 'goo.gl') return path.indexOf('/maps') === 0;
  if (host === 'g.co') return path.indexOf('/kgs') === 0;
  if (/^maps\.google\.[a-z.]{2,6}$/.test(host)) return true;
  if (/^(?:www\.)?google\.[a-z.]{2,6}$/.test(host)) return path.indexOf('/maps') === 0;
  return false;
}

function deriveEmbedFromGoogleMapsUrl_(url) {
  var candidate = extractGoogleMapsIframeSrc_(url);
  if (!isAllowedGoogleMapsUrl_(candidate)) return '';

  if (/\/maps\/(?:embed|d\/embed|d\/u\/\d+\/embed)/i.test(candidate) || /[?&]output=embed\b/i.test(candidate)) {
    return candidate.replace(/^http:\/\//i, 'https://');
  }
  if (/\/maps\/d\/(?:u\/\d+\/)?viewer\b/i.test(candidate)) {
    return candidate.replace(/^http:\/\//i, 'https://').replace(/\/viewer\b/i, '/embed');
  }

  var atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/.exec(candidate);
  var zoom = (atMatch && atMatch[3]) || '15';
  var pinMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(candidate);
  if (pinMatch) {
    return 'https://www.google.com/maps?q=' + encodeURIComponent(pinMatch[1] + ',' + pinMatch[2]) + '&hl=id&z=' + zoom + '&output=embed';
  }

  var qMatch = /[?&](?:q|query|ll|sll|center|destination)=([^&#]+)/i.exec(candidate);
  if (qMatch && qMatch[1]) {
    var decodedQ = decodeURIComponent(qMatch[1].replace(/\+/g, ' ')).trim();
    if (decodedQ) {
      return 'https://www.google.com/maps?q=' + encodeURIComponent(decodedQ) + '&hl=id&z=' + zoom + '&output=embed';
    }
  }

  var cidMatch = /[?&]cid=(\d+)/i.exec(candidate);
  if (cidMatch && cidMatch[1]) {
    return 'https://www.google.com/maps?cid=' + encodeURIComponent(cidMatch[1]) + '&hl=id&output=embed';
  }

  if (atMatch) {
    return 'https://www.google.com/maps?q=' + encodeURIComponent(atMatch[1] + ',' + atMatch[2]) + '&hl=id&z=' + zoom + '&output=embed';
  }

  var placeMatch = /\/maps\/(?:place|search)\/([^/?#]+)/i.exec(candidate);
  if (placeMatch && placeMatch[1]) {
    var placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
    if (placeName && placeName.charAt(0) !== '@') {
      return 'https://www.google.com/maps?q=' + encodeURIComponent(placeName) + '&hl=id&z=15&output=embed';
    }
  }

  return '';
}

function resolveGoogleMapsUrlForEmbed_(rawUrl) {
  var cleaned = extractGoogleMapsIframeSrc_(rawUrl);
  if (!isAllowedGoogleMapsUrl_(cleaned)) {
    return { resolvedUrl: cleaned, embedUrl: '' };
  }
  var direct = deriveEmbedFromGoogleMapsUrl_(cleaned);
  if (direct) {
    return { resolvedUrl: cleaned, embedUrl: direct };
  }
  var current = cleaned;
  for (var hop = 0; hop < 5; hop++) {
    if (!isAllowedGoogleMapsUrl_(current)) break;
    try {
      var res = UrlFetchApp.fetch(current, {
        followRedirects: false,
        muteHttpExceptions: true,
      });
      var code = res.getResponseCode();
      var headers = res.getHeaders();
      var loc = headers.Location || headers.location;
      if (loc && code >= 300 && code < 400) {
        current = String(loc);
        var derived = deriveEmbedFromGoogleMapsUrl_(current);
        if (derived) {
          return { resolvedUrl: current, embedUrl: derived };
        }
      } else {
        break;
      }
    } catch (e) {
      break;
    }
  }
  return { resolvedUrl: current, embedUrl: deriveEmbedFromGoogleMapsUrl_(current) };
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
