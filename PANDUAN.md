# Panduan Pengaturan, Instalasi, dan Deploy — Website & CMS TPQ Nurul Hikmah

Panduan ini menjelaskan langkah lengkap untuk menjalankan secara lokal, menghubungkan database Google Spreadsheet (`google-apps-script/code.gs`), mengelola Admin CMS, serta melakukan deployment ke **Vercel** maupun **hosting pribadi** (cPanel/Shared Hosting, Nginx, atau VPS Node.js).

---

## 1. Memahami Mode Data (`IS_PREVIEW`)

Aplikasi ini memiliki dua mode kerja yang diatur di `src/config/appConfig.ts` atau melalui Environment Variables:

- **Mode Preview (`IS_PREVIEW = true`)**:
  Menggunakan server lokal (`server.ts`) dan penyimpanan sementara di folder `/data/cms-store.json` serta data bawaan (`src/constants/dummyData.ts`). Cocok untuk uji coba tampilan di komputer lokal.
- **Mode Produksi / Live Spreadsheet (`IS_PREVIEW = false`)**:
  Seluruh data website (identitas, logo, hero, tentang kami, program, fasilitas, artikel, galeri, footer/peta, akun admin, dan pendaftar PPDB) dibaca dan disimpan langsung ke **Google Spreadsheet** melalui Web App Google Apps Script (`google-apps-script/code.gs`).

> **Penting untuk Vercel & Shared Hosting (cPanel/Statis):**  
> Hosting statis tidak menjalankan server Node (`server.ts`). Agar login admin, pengeditan konten, dan penyimpanan data PPDB berfungsi penuh di website live, pastikan Anda sudah men-deploy `code.gs` dan mengaktifkan mode **`IS_PREVIEW = false`** (atau `VITE_IS_PREVIEW=false`).

---

## 2. Prasyarat & Instalasi Lokal

### Prasyarat
- **Node.js** versi **`>= 20.19.0`** (disarankan Node.js 20 LTS terbaru atau Node.js 22 LTS).
- **npm** (otomatis terpasang bersama Node.js).
- Akun Google (untuk Google Sheets & Apps Script).

### Langkah Instalasi di Komputer Lokal
1. Clone atau ekstrak folder proyek ini, lalu masuk ke direktori proyek:
   ```bash
   cd webtpq
   ```
2. Pasang seluruh dependensi:
   ```bash
   npm install
   ```
3. (Opsional) Salin `.env.example` menjadi `.env` jika ingin mengatur variabel lingkungan lokal:
   ```bash
   cp .env.example .env
   ```
4. Jalankan server pengembangan (berjalan di `http://localhost:3000`):
   ```bash
   npm run dev
   ```
5. Untuk menguji build produksi dan pengecekan TypeScript:
   ```bash
   npm run lint
   npm run build
   ```
   Hasil build statis akan berada di folder `dist/`.

---

## 3. Setup Database Google Spreadsheet (`code.gs`)

Backend spreadsheet berada pada file `google-apps-script/code.gs`.

1. Buka [Google Sheets](https://sheets.new) dan buat **Spreadsheet baru** (beri nama misalnya `Database TPQ Nurul Hikmah`).
2. Di Google Sheets tersebut, klik menu **Extensions → Apps Script**.
3. Hapus seluruh kode bawaan (`function myFunction() {}`) di editor Apps Script.
4. Buka file **`google-apps-script/code.gs`** dari proyek ini (atau salin langsung dari Dashboard Admin menu **Spreadsheet & Akun**), lalu tempel seluruh isinya ke editor Apps Script.
5. Klik ikon **Save** (`Ctrl + S`).
6. *(Opsional — untuk langsung mengisi data contoh ke sheet)*:
   - Pada dropdown fungsi di toolbar atas Apps Script, pilih **`initDefaultSpreadsheetData`**, lalu klik **Run**.
   - Jika muncul dialog otorisasi Google, klik **Review Permissions → pilih akun Google Anda → Advanced → Go to ... (unsafe) → Allow**.
   - Jika langkah ini dilewati, sheet (`Settings`, `KontenBeranda`, `LogoIdentitas`, `FooterLokasi`, `Programs`, `Facilities`, `Articles`, `Gallery`, `Registrations`, `AdminAuth`) tetap akan dibuat dan diisi otomatis saat website pertama kali mengakses Web App.
7. Publikasikan sebagai Web App:
   - Klik **Deploy → New deployment**.
   - Klik ikon gear di sebelah *Select type*, pilih **Web app**.
   - **Description**: misalnya `Backend TPQ Nurul Hikmah v1`.
   - **Execute as**: pilih **`Me` (Saya)**.
   - **Who has access**: pilih **`Anyone` (Siapa saja)**.
   - Klik **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).

> **Catatan:** Setiap kali Anda mengubah isi `code.gs` di Google Apps Script di masa mendatang, lakukan **Deploy → Manage deployments → ikon pensil (Edit) → Version: New version → Deploy** agar perubahan aktif pada URL yang sama.

---

## 4. Menghubungkan Website ke Google Spreadsheet

Anda dapat mengatur konfigurasi melalui **salah satu** dari dua cara berikut:

### Cara A: Langsung di File `src/config/appConfig.ts` (Cocok untuk Semua Hosting)
Buka `src/config/appConfig.ts` lalu ubah:
```ts
const DEFAULT_IS_PREVIEW = false;
```
dan masukkan Web App URL Anda pada `APPS_SCRIPT_URL`:
```ts
export const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/MASUKKAN_ID_DEPLOYMENT_ANDA/exec';
```

### Cara B: Melalui Environment Variables (Disarankan untuk Vercel)
Biarkan `src/config/appConfig.ts` apa adanya, lalu atur variabel lingkungan berikut saat deploy (atau di file `.env` sebelum menjalankan `npm run build`):
```env
VITE_IS_PREVIEW=false
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/MASUKKAN_ID_DEPLOYMENT_ANDA/exec
```

---

## 5. Aktivasi Admin & Pengelolaan CMS

### Cara Membuka Halaman Login Admin
Halaman login terpisah ada di **`/login.html`** (atau `/login`) dan dashboard di **`/dashboard.html`** (atau `/dashboard`). Untuk keamanan, akses admin disembunyikan di website utama dan dapat dibuka melalui:
1. **Ikon gembok kecil** yang terletak di sebelah kanan teks copyright pada bagian paling bawah **Footer**.
2. Shortcut keyboard **`Ctrl + Shift + A`** pada halaman utama.
3. Mengakses langsung `https://domain-anda.com/login.html`.

### Aktivasi Pertama Kali
1. Saat pertama kali membuka halaman login setelah terhubung ke Spreadsheet kosong, form akan menampilkan **Aktivasi Akun Admin CMS Pertama**.
2. Buat **Username** (minimal 3 karakter) dan **Password** (minimal 6 karakter).
3. Password akan di-hash menggunakan salt acak dan key-stretching (SHA-256 1000x di Apps Script / `scrypt` di server lokal), lalu form aktivasi otomatis terkunci.

### Fitur Utama di Dashboard Admin (`/dashboard.html`)
- **Logo & Identitas**: Unggah file logo (PNG/JPG/SVG/WebP) atau tempel URL gambar, lengkap dengan preview real-time untuk navbar, footer, halaman login/dashboard, dan favicon browser sebelum disimpan.
- **Hero, Tentang & Video**: Atur teks hero, foto latar, cerita lengkap lembaga, Visi & Misi, statistik, dan URL video YouTube (otomatis memperbarui thumbnail YouTube dan popup pemutar video).
- **Program, Fasilitas & PPDB**: Kelola daftar program pembelajaran, fasilitas TPQ, serta judul & status pendaftaran PPDB Online.
- **Daftar PPDB**: Melihat tabel seluruh calon santri yang mendaftar, mengubah status (`Menunggu` / `Diterima` / `Cadangan`), ekspor CSV, menghapus data (dengan popup konfirmasi), serta tombol **Hubungi WA** langsung ke WhatsApp orang tua/wali.
- **Galeri Foto & Artikel Blog**: Tambah, edit, cari, publikasikan/draft artikel, dan kelola foto kegiatan karusel.
- **Footer & Lokasi**: Mengatur alamat, telepon, nomor WhatsApp tujuan form PPDB, email, tautan media sosial, serta link Google Maps (tombol perbesar peta di footer membuka link Maps di tab baru).
- **Spreadsheet & Akun**: Salin/unduh kode `code.gs` terbaru dan perbarui username/password admin.

---

## 6. Panduan Deploy ke Vercel

Proyek ini sudah dilengkapi file `vercel.json` untuk build Vite multi-halaman (`/`, `/login`, `/dashboard`).

1. **Push proyek ke GitHub** (pastikan semua file termasuk `src/constants/dummyData.ts`, `vercel.json`, `public/.htaccess`, dan `google-apps-script/code.gs` ikut ter-commit).
2. Buka [Vercel Dashboard](https://vercel.com), klik **Add New → Project**, lalu import repository GitHub Anda.
3. Pastikan pengaturan build (otomatis terdeteksi dari `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Buka bagian **Environment Variables** sebelum klik Deploy, lalu tambahkan:
   - `VITE_IS_PREVIEW` = `false`
   - `VITE_APPS_SCRIPT_URL` = `https://script.google.com/macros/s/.../exec` *(URL Web App Apps Script Anda)*
5. Klik **Deploy** dan tunggu hingga proses selesai.
6. Setelah aktif:
   - Halaman utama: `https://nama-project.vercel.app/`
   - Halaman login admin: `https://nama-project.vercel.app/login` atau `/login.html`
   - Halaman dashboard admin: `https://nama-project.vercel.app/dashboard` atau `/dashboard.html`

---

## 7. Panduan Deploy ke Hosting Pribadi

### Opsi A: Shared Hosting / cPanel / Apache / Nginx (Hosting Statis — Paling Umum)
Cocok untuk hampir semua paket hosting standar (Niagahoster, Hostinger, Rumahweb, cPanel, dll.) tanpa perlu menjalankan Node.js di server:

1. Pastikan `IS_PREVIEW` sudah bernilai `false` dan URL Apps Script sudah diisi (di `src/config/appConfig.ts` atau file `.env` dengan `VITE_IS_PREVIEW=false` dan `VITE_APPS_SCRIPT_URL=...`).
2. Jalankan build di komputer lokal:
   ```bash
   npm install
   npm run build
   ```
3. Buka folder **`dist/`** yang terbentuk. Di dalamnya sudah tersedia `index.html`, `login.html`, `dashboard.html`, `.htaccess`, `assets/`, dan `src/assets/`.
4. Unggah **seluruh isi folder `dist/`** (bukan folder `dist`-nya sendiri, melainkan file/folder di dalamnya) ke direktori **`public_html/`** (atau folder root domain Anda) melalui File Manager cPanel atau FTP.
5. Pastikan file tersembunyi **`.htaccess`** ikut terunggah agar rute `/login` dan `/dashboard` berfungsi di Apache/LiteSpeed.
6. *(Khusus jika server pribadi memakai **Nginx** dan bukan Apache)*, tambahkan baris berikut di blok `server { ... }` konfigurasi Nginx Anda:
   ```nginx
   location = /login {
     try_files /login.html =404;
   }
   location = /dashboard {
     try_files /dashboard.html =404;
   }
   location / {
     try_files $uri $uri/ /index.html;
   }
   ```

### Opsi B: VPS dengan Node.js (`server.ts`)
Gunakan opsi ini jika Anda ingin menjalankan server Express (`server.ts`) di VPS (Ubuntu/Debian) bersama PM2:

1. Pastikan Node.js `>= 20.19.0` terpasang di VPS.
2. Upload/clone proyek ke VPS, lalu jalankan:
   ```bash
   npm install
   npm run build
   ```
3. Atur file `.env` di VPS (`SESSION_SECRET` minimal 16 karakter, dan opsional `VITE_IS_PREVIEW`, `VITE_APPS_SCRIPT_URL`, `ADMIN_USERNAME`, `ADMIN_PASSCODE`).
4. Jalankan server dalam mode produksi di port `3000` (menggunakan `tsx` agar import `.ts` berjalan mulus):
   ```bash
   NODE_ENV=production npx tsx server.ts
   ```
   Atau dengan **PM2** agar berjalan otomatis di latar belakang:
   ```bash
   NODE_ENV=production pm2 start "npx tsx server.ts" --name tpq-nurul-hikmah
   ```
5. Arahkan Nginx/Caddy reverse proxy domain Anda ke `http://127.0.0.1:3000`.

---

## 8. Troubleshooting Umum

- **Error `Respons Google Apps Script tidak valid` saat login/memuat data:**
  Pastikan saat deploy di Apps Script, opsi **Who has access** dipilih **`Anyone`** (bukan *Only myself*) dan URL yang dimasukkan diakhiri `/exec` (bukan `/dev`).
- **Muncul pesan `Server preview (/api) tidak aktif di hosting statis` saat login di Vercel/cPanel:**
  Artinya `IS_PREVIEW` masih bernilai `true`. Ubah `VITE_IS_PREVIEW=false` di Environment Variables Vercel (lalu **Redeploy**) atau ubah `DEFAULT_IS_PREVIEW = false` di `src/config/appConfig.ts` sebelum menjalankan `npm run build`.
- **Upload gambar gagal masuk Spreadsheet:**
  Google Sheets membatasi 1 sel maksimal 50.000 karakter. Sistem sudah mengompresi gambar unggahan secara otomatis agar muat di bawah batas tersebut; untuk foto beresolusi sangat tinggi, Anda juga dapat menempel link URL gambar eksternal.
- **Error `/login` atau `/dashboard` 404 di Shared Hosting:**
  Pastikan mode tampilan file tersembunyi (*Show Hidden Files / dotfiles*) aktif di File Manager cPanel sehingga file `dist/.htaccess` ikut terunggah ke `public_html/`.
