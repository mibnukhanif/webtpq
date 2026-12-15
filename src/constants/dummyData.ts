import type { FullCmsData } from '../types/cms';

// Default TPQ Nurul Hikmah Emblem SVG encoded cleanly as a data URI
export const DEFAULT_LOGO_SVG_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230E5A52'/%3E%3Cstop offset='100%25' stop-color='%23228B4E'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='40' cy='40' r='36' fill='url(%23g)'/%3E%3Cpath d='M18 30c7.5-3 14.5-0.5 22 5.5C47.5 29.5 54.5 27 62 30v23c-7.5-3-14.5-0.5-22 5.5-7.5-6-14.5-8.5-22-5.5V30z' fill='%23FFFFFF'/%3E%3Cpath d='M40 35.5v23' stroke='%230E5A52' stroke-width='2.5' stroke-linecap='round'/%3E%3Cpath d='M40 16l3.5 7.5L51 25l-5.5 5 1.3 7.5L40 34l-6.8 3.5 1.3-7.5L29 25l7.5-1.5L40 16z' fill='%23FACC15'/%3E%3C/svg%3E";

export const DEFAULT_CMS_DATA: FullCmsData = {
  siteConfig: {
    siteName: 'TPQ Nurul Hikmah',
    tagline: "Qur'ani · Berakhlak · Berprestasi",
    logoUrl: DEFAULT_LOGO_SVG_DATA_URI,
    shortAddress: 'Jl. Pendidikan No.10, Kota Harapan',
    address: 'Jl. Pendidikan No.10, Kota Harapan, 12345',
    phone: '(021) 8888 1234',
    whatsapp: '081234567890',
    email: 'info@tpqnurulhikmah.sch.id',
    website: 'www.tpqnurulhikmah.sch.id',
    mapLabel: 'TPQ Nurul Hikmah',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=TPQ+Nurul+Hikmah,+Jl.+Pendidikan+No.10,+Kota+Harapan',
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
    {
      id: 'feat-1',
      title: 'Pendidikan Berkualitas',
      icon: 'award',
      color: 'amber',
    },
    {
      id: 'feat-2',
      title: 'Ustadz Profesional',
      icon: 'users',
      color: 'green',
    },
    {
      id: 'feat-3',
      title: 'Prestasi Gemilang',
      icon: 'trophy',
      color: 'teal',
    },
    {
      id: 'feat-4',
      title: 'Lingkungan Nyaman',
      icon: 'heart',
      color: 'gold',
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Lengkap',
      icon: 'leaf',
      color: 'lime',
    },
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
      "Membina hafalan Juz 30 dan surat-surat pilihan melalui program tahfidz yang terpantau bersama orang tua.",
      "Menanamkan akhlakul karimah, adab harian, serta pembiasaan ibadah shalat berjamaah dan doa sehari-hari.",
      "Mengembangkan bakat dan keberanian santri melalui seni Islami, MTQ, serta kegiatan sosial cinta lingkungan.",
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
      description: 'Ruang kelas bersih, pencahayaan alami, ber-AC, serta dilengkapi meja belajar ergonomis ramah anak.',
      icon: 'wind',
    },
    {
      id: 'fac-2',
      title: 'Mushalla & Aula Tahfidz',
      category: 'Ibadah & Halaqah',
      description: 'Mushalla luas berkarpet lembut untuk praktek shalat berjamaah, doa bersama, dan setoran hafalan.',
      icon: 'building',
    },
    {
      id: 'fac-3',
      title: 'Perpustakaan Mini Islami',
      category: 'Literasi Santri',
      description: 'Koleksi buku sirah nabawiyah, kisah teladan sahabat, buku Iqra, dan media belajar Al-Qur’an interaktif.',
      icon: 'book',
    },
    {
      id: 'fac-4',
      title: 'Area Wudhu & Sanitasi Bersih',
      category: 'Kebersihan',
      description: 'Tempat wudhu terpisah putra dan putri dengan tinggi kran sesuai anak-anak serta selalu terjaga kebersihannya.',
      icon: 'sparkles',
    },
    {
      id: 'fac-5',
      title: 'Taman Belajar & Halaman Hijau',
      category: 'Lingkungan Asri',
      description: 'Halaman terbuka yang rindang dan aman untuk kegiatan tadabur alam serta interaksi sosial santri.',
      icon: 'trees',
    },
    {
      id: 'fac-6',
      title: 'Sistem Keamanan & Antar-Jemput',
      category: 'Keamanan Terpadu',
      description: 'Area gerbang terpantau CCTV dan petugas piket guna memastikan keamanan santri saat tiba dan pulang.',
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
