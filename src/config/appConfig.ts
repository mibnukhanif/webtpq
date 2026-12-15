/**
 * Pengaturan mode data aplikasi TPQ Nurul Hikmah.
 *
 * - IS_PREVIEW = true  -> Menggunakan data dummy/lokal melalui API preview internal (/api/cms)
 *                         sehingga tampilan dan fitur Admin CMS dapat diuji langsung.
 * - IS_PREVIEW = false -> Mengambil dan menyimpan data asli langsung dari Google Spreadsheet
 *                         melalui Web App URL Google Apps Script (file: google-apps-script/code.gs).
 */
export const IS_PREVIEW = true;

/**
 * Masukkan URL Web App Google Apps Script Anda di sini setelah deploy code.gs,
 * atau atur melalui VITE_APPS_SCRIPT_URL.
 */
export const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT_ANDA/exec';
