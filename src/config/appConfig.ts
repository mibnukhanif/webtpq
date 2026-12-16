/**
 * Pengaturan mode data aplikasi TPQ Nurul Hikmah.
 *
 * - IS_PREVIEW = true  -> Menggunakan data dummy/lokal melalui API preview internal (/api/cms)
 *                         sehingga tampilan dan fitur Admin CMS dapat diuji langsung.
 * - IS_PREVIEW = false -> Mengambil dan menyimpan data asli langsung dari Google Spreadsheet
 *                         melalui Web App URL Google Apps Script (file: google-apps-script/code.gs).
 */
/**
 * Ubah menjadi false (atau atur env VITE_IS_PREVIEW=false di Vercel/hosting)
 * untuk membaca & menyimpan data asli langsung dari Google Spreadsheet.
 */
const DEFAULT_IS_PREVIEW = false;

export const IS_PREVIEW =
  import.meta.env.VITE_IS_PREVIEW === 'false'
    ? false
    : import.meta.env.VITE_IS_PREVIEW === 'true'
      ? true
      : DEFAULT_IS_PREVIEW;

/**
 * Masukkan URL Web App Google Apps Script Anda di sini setelah deploy code.gs,
 * atau atur melalui Environment Variable VITE_APPS_SCRIPT_URL.
 */
export const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbwqAA8J1aUTSkZK17hlYseh78Nj-GL_qvJvN0FW34kXnfr3FZ07E-1kZGXa5i0WfYeI5Q/exec';
