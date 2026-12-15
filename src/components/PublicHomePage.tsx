import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
  Play,
  ArrowRight,
  Award,
  Users,
  Trophy,
  Heart,
  Leaf,
  BookOpen,
  Star,
  Shield,
  Newspaper,
  Images,
  Calendar,
  CheckCircle2,
  Globe,
  Music,
  Compass,
  Menu,
  X,
  Lock,
  Sparkles,
  Maximize2,
  Building2,
  Wind,
  Trees,
} from 'lucide-react';
import type {
  ArticleItem,
  FacilityItem,
  FeatureIconKey,
  FullCmsData,
  GalleryItem,
} from '../types/cms';
import {
  filterArticles,
  getVisibleGallerySlice,
  isSafeAssetUrl,
  resolveGoogleMapsUrl,
  resolveYouTubeThumbnailUrl,
} from '../utils/cmsLogic';
import { SiteLogo } from './SiteLogo';
import {
  AboutDetailModal,
  AllArticlesModal,
  ArticleModal,
  GalleryLightboxModal,
  PpdbModal,
  ProgramsModal,
  SearchModal,
  VisiMisiModal,
  YouTubeVideoModal,
} from './PublicModals';

interface PublicHomePageProps {
  cmsData: FullCmsData;
  onOpenAdmin: () => void;
}

function renderFeatureIcon(key: FeatureIconKey, className = 'w-6 h-6') {
  switch (key) {
    case 'award':
      return <Award className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'shield':
      return <Shield className={className} />;
  }
}

function renderGalleryIcon(key: GalleryItem['iconKey']) {
  switch (key) {
    case 'music':
      return <Music className="w-4 h-4 text-white" />;
    case 'compass':
      return <Compass className="w-4 h-4 text-white" />;
    case 'users':
      return <Users className="w-4 h-4 text-white" />;
    case 'award':
      return <Award className="w-4 h-4 text-white" />;
    default:
      return <BookOpen className="w-4 h-4 text-white" />;
  }
}

function renderFacilityIcon(icon: FacilityItem['icon'], className = 'w-5 h-5') {
  switch (icon) {
    case 'building':
      return <Building2 className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'trees':
      return <Trees className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shield':
      return <Shield className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

const FEATURE_COLOR_MAP: Record<string, string> = {
  amber: 'bg-gradient-to-br from-amber-400 to-amber-500 text-white',
  green: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white',
  teal: 'bg-gradient-to-br from-teal-500 to-[#0E5A52] text-white',
  gold: 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white',
  lime: 'bg-gradient-to-br from-lime-500 to-emerald-600 text-white',
};

export function PublicHomePage({ cmsData, onOpenAdmin }: PublicHomePageProps) {
  const [galleryOffset, setGalleryOffset] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'profil' | 'akademik' | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [allArticlesOpen, setAllArticlesOpen] = useState(false);
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);
  const [ppdbModalOpen, setPpdbModalOpen] = useState(false);
  const [visiMisiModalOpen, setVisiMisiModalOpen] = useState(false);
  const [programsModalOpen, setProgramsModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [youtubeModalOpen, setYoutubeModalOpen] = useState(false);
  const [activeYoutubeUrl, setActiveYoutubeUrl] = useState('');
  const [youtubeThumbFailed, setYoutubeThumbFailed] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const { siteConfig, hero, features, about, ppdb, facilities, articles, gallery } = cmsData;
  const publishedArticles = filterArticles(articles).slice(0, 3);
  const visibleGallery = getVisibleGallerySlice(gallery, galleryOffset, 5);
  const googleMapsUrl = resolveGoogleMapsUrl(
    siteConfig.mapUrl,
    siteConfig.mapLabel,
    siteConfig.address
  );
  const effectiveAboutVideoUrl = about.videoUrl.trim() || hero.videoUrl.trim();
  const effectiveHeroVideoUrl = hero.videoUrl.trim() || about.videoUrl.trim();
  const youtubeThumbUrl = resolveYouTubeThumbnailUrl(effectiveAboutVideoUrl);
  const aboutThumbnailSrc =
    youtubeThumbUrl && !youtubeThumbFailed ? youtubeThumbUrl : about.imageUrl;

  useEffect(() => {
    setYoutubeThumbFailed(false);
  }, [effectiveAboutVideoUrl]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openVisiMisiModal = () => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setVisiMisiModalOpen(true);
  };

  const openYoutubeModal = (preferredUrl?: string) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setActiveYoutubeUrl((preferredUrl || effectiveHeroVideoUrl || '').trim());
    setYoutubeModalOpen(true);
  };

  const openProgramsModal = () => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setProgramsModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F7] text-[#0D3B36]">
      {/* TOP UTILITY BAR */}
      <div className="bg-[#0B4B44] text-white/90 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">{siteConfig.shortAddress}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums">
              <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{siteConfig.phone}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{siteConfig.email}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={isSafeAssetUrl(siteConfig.socialLinks.facebook) ? siteConfig.socialLinks.facebook : '#'}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook TPQ Nurul Hikmah"
              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors font-bold text-[11px]"
            >
              f
            </a>
            <a
              href={isSafeAssetUrl(siteConfig.socialLinks.instagram) ? siteConfig.socialLinks.instagram : '#'}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram TPQ Nurul Hikmah"
              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors text-[11px] font-semibold"
            >
              IG
            </a>
            <a
              href={isSafeAssetUrl(siteConfig.socialLinks.youtube) ? siteConfig.socialLinks.youtube : '#'}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube TPQ Nurul Hikmah"
              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
            </a>
            <a
              href={isSafeAssetUrl(siteConfig.socialLinks.tiktok) ? siteConfig.socialLinks.tiktok : '#'}
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok TPQ Nurul Hikmah"
              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors font-bold text-[11px]"
            >
              ♪
            </a>
          </div>
        </div>
      </div>

      {/* MAIN HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-950/10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('beranda');
            }}
            className="flex items-center gap-3 shrink-0"
          >
            <SiteLogo logoUrl={siteConfig.logoUrl} alt={`Logo ${siteConfig.siteName}`} className="w-11 h-11" />
            <div className="leading-tight">
              <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-[#0D3B36] whitespace-nowrap">
                {siteConfig.siteName}
              </span>
              <span className="block text-[11px] font-medium text-slate-500 whitespace-nowrap">
                {siteConfig.tagline}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2 text-sm font-semibold text-[#0D3B36]">
            <button
              type="button"
              onClick={() => scrollToSection('beranda')}
              className="px-4 py-2 rounded-full bg-[#126E63] text-white whitespace-nowrap shrink-0 shadow-xs hover:bg-[#0E5A52] transition-colors"
            >
              Beranda
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'profil' ? null : 'profil')}
                aria-expanded={openDropdown === 'profil'}
                className="px-3.5 py-2 rounded-full hover:bg-emerald-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Profil</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>
              {openDropdown === 'profil' && (
                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50">
                  <button
                    type="button"
                    onClick={() => scrollToSection('tentang-kami')}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-[#0E5A52]"
                  >
                    Tentang TPQ
                  </button>
                  <button
                    type="button"
                    onClick={openVisiMisiModal}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-[#0E5A52]"
                  >
                    Visi, Misi & Video Profil
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'akademik' ? null : 'akademik')}
                aria-expanded={openDropdown === 'akademik'}
                className="px-3.5 py-2 rounded-full hover:bg-emerald-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Akademik</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>
              {openDropdown === 'akademik' && (
                <div className="absolute left-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50">
                  <button
                    type="button"
                    onClick={openProgramsModal}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-[#0E5A52]"
                  >
                    Program Belajar & Tahfidz
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('berita')}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-[#0E5A52]"
                  >
                    Berita & Agenda TPQ
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('fasilitas')}
              className="px-3.5 py-2 rounded-full hover:bg-emerald-50 whitespace-nowrap shrink-0 transition-colors"
            >
              Fasilitas
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('galeri')}
              className="px-3.5 py-2 rounded-full hover:bg-emerald-50 whitespace-nowrap shrink-0 transition-colors"
            >
              Galeri
            </button>
          </nav>

          {/* Header Right CTAs */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPpdbModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#2E9E44] to-[#15803D] text-white text-sm font-bold shadow-sm hover:brightness-105 transition-all whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-4 h-4 text-amber-200" />
              <span>PPDB Online</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Cari di website"
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-emerald-50 text-[#0D3B36] flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-10 h-10 rounded-full bg-slate-100 text-[#0D3B36] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-1">
            <button
              type="button"
              onClick={() => scrollToSection('beranda')}
              className="w-full text-left px-3 py-2.5 rounded-lg bg-[#126E63] text-white font-semibold text-sm"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('tentang-kami')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Tentang Kami
            </button>
            <button
              type="button"
              onClick={openVisiMisiModal}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Visi, Misi & Video Profil
            </button>
            <button
              type="button"
              onClick={openProgramsModal}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Program & Kurikulum TPQ
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('berita')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Berita Terbaru
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('fasilitas')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Fasilitas
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('galeri')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold text-sm"
            >
              Galeri
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setPpdbModalOpen(true);
              }}
              className="w-full text-center px-3 py-2.5 rounded-lg bg-[#1B7A43] text-white font-bold text-sm mt-2"
            >
              PPDB Online
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION — FULL-BLEED MADRASAH TPQ PANORAMA */}
        <section
          id="beranda"
          className="relative overflow-hidden bg-[#E9F5EE] min-h-[470px] lg:min-h-[540px] flex items-center"
        >
          {/* Full-bleed Madrasah TPQ panoramic backdrop */}
          {isSafeAssetUrl(hero.heroImageUrl) && (
            <img
              src={hero.heroImageUrl}
              alt={`Pemandangan Madrasah dan Santri ${siteConfig.siteName}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-[78%_center] lg:object-right"
            />
          )}

          {/* Measured left-to-right atmospheric light gradient scrim for crisp text legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F7FBF9]/95 via-[#F7FBF9]/82 to-[#F7FBF9]/35 lg:from-[#F7FBF9]/96 lg:via-[#F7FBF9]/72 lg:via-45% lg:to-transparent pointer-events-none"
          />

          {/* Organic left green curve ribbon matching reference */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 600"
            preserveAspectRatio="none"
            className="hidden lg:block absolute left-0 top-0 bottom-0 h-full w-24 xl:w-32 pointer-events-none"
          >
            <defs>
              <linearGradient id="heroLeftRibbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#84CC16" />
                <stop offset="48%" stopColor="#1B7A43" />
                <stop offset="100%" stopColor="#0E5A52" />
              </linearGradient>
            </defs>
            <path
              d="M0,0 L78,0 C22,120 112,265 44,445 C24,500 58,560 95,600 L0,600 Z"
              fill="url(#heroLeftRibbon)"
              opacity="0.92"
            />
            <path
              d="M0,0 L42,0 C8,140 75,280 20,460 C8,510 30,565 55,600 L0,600 Z"
              fill="#A3E635"
              opacity="0.45"
            />
          </svg>

          {/* Organic bottom green wave curve flowing into the 5-pillar strip */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-20 sm:h-24 lg:h-28 pointer-events-none"
          >
            <defs>
              <linearGradient id="heroBottomWave" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0E5A52" />
                <stop offset="50%" stopColor="#1B7A43" />
                <stop offset="100%" stopColor="#0D524A" />
              </linearGradient>
            </defs>
            <path
              d="M0,45 C320,105 640,10 1040,55 C1240,78 1360,42 1440,22 L1440,120 L0,120 Z"
              fill="#65A30D"
              opacity="0.35"
            />
            <path
              d="M0,62 C360,115 720,25 1120,66 C1280,82 1380,55 1440,38 L1440,120 L0,120 Z"
              fill="url(#heroBottomWave)"
            />
          </svg>

          {/* Hero Content Container */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-12 pt-10 pb-24 lg:pt-12 lg:pb-28">
            <div className="max-w-xl space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-200/95 text-[#0D3B36] text-xs sm:text-sm font-bold shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>{hero.welcomeBadge}</span>
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-[#0D3B36] leading-[1.06] text-balance drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
                {hero.title}
              </h1>

              <p className="text-base sm:text-lg text-[#134E4A] max-w-md leading-relaxed font-semibold">
                {hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPpdbModalOpen(true)}
                  className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-gradient-to-r from-[#52B738] to-[#15803D] text-white shadow-lg hover:shadow-xl hover:brightness-105 transition-all text-left"
                >
                  <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5 text-amber-200" />
                  </span>
                  <span className="leading-tight pr-1">
                    <span className="block text-sm font-extrabold">{hero.primaryCtaTitle}</span>
                    <span className="block text-xs text-emerald-100 font-medium">
                      {hero.primaryCtaSubtitle} →
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openYoutubeModal(effectiveHeroVideoUrl)}
                  className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-white/95 text-[#0D3B36] border border-emerald-900/15 shadow-md hover:border-[#1B7A43] hover:bg-white transition-all text-left"
                >
                  <span className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 text-[#1B7A43] fill-current ml-0.5" />
                  </span>
                  <span className="leading-tight pr-1">
                    <span className="block text-sm font-extrabold">{hero.secondaryCtaTitle}</span>
                    <span className="block text-xs text-slate-500 font-medium">
                      {hero.secondaryCtaSubtitle}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* OVERLAPPING 5-COLUMN FEATURE STRIP */}
        <section aria-label="Keunggulan TPQ" className="relative z-20 -mt-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg border border-emerald-950/8 px-4 py-5 sm:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
              {features.slice(0, 5).map((feat, idx) => (
                <div
                  key={feat.id}
                  className={`flex items-center gap-3 ${
                    idx === 4 ? 'col-span-2 sm:col-span-1 justify-center sm:justify-start' : ''
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                      FEATURE_COLOR_MAP[feat.color] || FEATURE_COLOR_MAP.green
                    }`}
                  >
                    {renderFeatureIcon(feat.icon, 'w-5 h-5')}
                  </div>
                  <span className="text-sm font-bold text-[#0D3B36] leading-snug">
                    {feat.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TENTANG KAMI + STATS */}
        <section id="tentang-kami" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Building / YouTube Video Thumbnail Card */}
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={() => openYoutubeModal(effectiveAboutVideoUrl)}
                className="group relative w-full rounded-2xl overflow-hidden shadow-lg aspect-[4/3] bg-emerald-950 block text-left"
                aria-label={`Tonton video YouTube ${about.title}`}
              >
                {isSafeAssetUrl(aboutThumbnailSrc) && (
                  <img
                    src={aboutThumbnailSrc}
                    alt={`Thumbnail video ${about.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (youtubeThumbUrl && !youtubeThumbFailed) {
                        setYoutubeThumbFailed(true);
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-white/90 text-[#0D3B36] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <Play className="w-7 h-7 fill-current ml-1" />
                  </span>
                </div>
              </button>
            </div>

            {/* Middle About Copy */}
            <div className="lg:col-span-4 space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-100 text-[#15803D] text-xs font-bold">
                {about.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D3B36] tracking-tight">
                {about.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {about.description}
              </p>
              <button
                type="button"
                onClick={() => setAboutModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 bg-white text-[#0D3B36] text-sm font-bold hover:border-[#1B7A43] hover:text-[#1B7A43] transition-colors"
              >
                <span>{about.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Vertical Stats */}
            <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-4 lg:border-l lg:border-emerald-950/10 lg:pl-8">
              {about.stats.map((stat) => (
                <div key={stat.id} className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[#1B7A43] flex items-center justify-center shrink-0">
                    {renderFeatureIcon(stat.icon, 'w-5 h-5')}
                  </div>
                  <div className="leading-tight">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#0D3B36] tabular-nums">
                      {stat.value}
                    </div>
                    <div className="text-xs font-medium text-slate-500">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BERITA TERBARU */}
        <section id="berita" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
                <Newspaper className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D3B36]">Berita Terbaru</h2>
            </div>

            <button
              type="button"
              onClick={() => setAllArticlesOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0E5A52] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Berita</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {publishedArticles.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setSelectedArticle(article)}
                className="group text-left bg-white rounded-2xl p-3.5 border border-emerald-950/8 shadow-xs hover:shadow-md hover:border-[#1B7A43]/40 transition-all flex gap-4 items-center"
              >
                <div className="w-28 h-24 rounded-xl overflow-hidden shrink-0 bg-emerald-50">
                  {isSafeAssetUrl(article.imageUrl) && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{article.date}</span>
                  </div>
                  <h3 className="font-bold text-sm text-[#0D3B36] group-hover:text-[#15803D] transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h3>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-50 text-[#15803D] text-[11px] font-semibold">
                    {article.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* GALERI KEGIATAN TPQ */}
        <section id="galeri" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
                <Images className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D3B36]">
                Galeri Kegiatan TPQ
              </h2>
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => setGalleryOffset((prev) => prev - 1)}
                aria-label="Galeri sebelumnya"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGalleryOffset((prev) => prev + 1)}
                aria-label="Galeri berikutnya"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setGalleryOffset((prev) => prev - 1)}
              aria-label="Geser galeri ke kiri"
              className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-slate-100 items-center justify-center text-[#0D3B36] hover:bg-emerald-50 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedGalleryItem(item)}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-emerald-950 shadow-sm hover:shadow-lg transition-all text-left"
                >
                  {isSafeAssetUrl(item.imageUrl) && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                      {renderGalleryIcon(item.iconKey)}
                    </span>
                    <span className="text-white font-bold text-xs sm:text-sm truncate">
                      {item.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setGalleryOffset((prev) => prev + 1)}
              aria-label="Geser galeri ke kanan"
              className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-slate-100 items-center justify-center text-[#0D3B36] hover:bg-emerald-50 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* FASILITAS TPQ */}
        <section id="fasilitas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D3B36]">
                  Fasilitas TPQ
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Sarana belajar dan ibadah yang nyaman, bersih, serta ramah bagi seluruh santri.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-white rounded-2xl p-5 border border-emerald-950/8 shadow-xs hover:shadow-md hover:border-[#1B7A43]/35 transition-all flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                  {renderFacilityIcon(fac.icon, 'w-5 h-5')}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                    {fac.category}
                  </p>
                  <h3 className="font-bold text-base text-[#0D3B36] leading-snug">{fac.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PPDB BANNER */}
        <section id="ppdb" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0E5A52] via-[#1B7A43] to-[#2E9E44] text-white px-6 py-7 sm:px-10 sm:py-8 shadow-xl">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 flex items-center gap-4">
                <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/15 border border-white/20 items-center justify-center shrink-0">
                  <GraduationCap className="w-9 h-9 text-amber-300" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold leading-snug">{ppdb.title}</h2>
              </div>

              <div className="lg:col-span-4 space-y-2">
                {ppdb.highlights.map((point, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-emerald-50 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-3 flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => setPpdbModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-[#0D3B36] font-extrabold text-sm shadow-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{ppdb.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-gradient-to-b from-[#0B4B44] to-[#07342F] text-white pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
            {/* Brand */}
            <div className="lg:col-span-3 flex items-start gap-3">
              <SiteLogo logoUrl={siteConfig.logoUrl} alt={`Logo ${siteConfig.siteName}`} className="w-12 h-12" />
              <div>
                <h3 className="text-lg font-extrabold leading-tight">{siteConfig.siteName}</h3>
                <p className="text-xs text-emerald-100/80 mt-1">{siteConfig.tagline}</p>
              </div>
            </div>

            {/* Alamat */}
            <div className="lg:col-span-2 space-y-2.5">
              <h4 className="text-sm font-bold text-white">Alamat</h4>
              <p className="text-xs text-emerald-100/80 flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{siteConfig.address}</span>
              </p>
            </div>

            {/* Kontak */}
            <div className="lg:col-span-3 space-y-2.5">
              <h4 className="text-sm font-bold text-white">Kontak</h4>
              <ul className="space-y-2 text-xs text-emerald-100/85">
                <li className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{siteConfig.phone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{siteConfig.email}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{siteConfig.website}</span>
                </li>
              </ul>
            </div>

            {/* Tautan Cepat */}
            <div className="lg:col-span-2 space-y-2.5">
              <h4 className="text-sm font-bold text-white">Tautan Cepat</h4>
              <ul className="space-y-1.5 text-xs text-emerald-100/85">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('beranda')}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> Beranda
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('tentang-kami')}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> Profil TPQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openProgramsModal}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> Akademik
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('fasilitas')}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> Fasilitas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('galeri')}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> Galeri
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setPpdbModalOpen(true)}
                    className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3" /> PPDB Online
                  </button>
                </li>
              </ul>
            </div>

            {/* Lokasi TPQ Mini Map */}
            <div className="lg:col-span-2 space-y-2.5">
              <h4 className="text-sm font-bold text-white">Lokasi TPQ</h4>
              <div className="relative rounded-xl overflow-hidden bg-[#D9ECE7] h-24 border border-white/20 p-2.5 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 100"
                  className="absolute inset-0 w-full h-full opacity-70"
                >
                  <path d="M0 30 L200 50 M40 0 L60 100 M140 0 L120 100" stroke="#99C7BD" strokeWidth="6" fill="none" />
                  <path d="M0 75 L200 20" stroke="#FFFFFF" strokeWidth="4" fill="none" />
                </svg>
                <div className="relative z-10 flex items-center gap-1.5 bg-white/95 text-[#0D3B36] px-2.5 py-1 rounded-lg shadow text-[11px] font-bold">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span className="truncate max-w-[110px]">{siteConfig.mapLabel}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka lokasi TPQ di Google Maps"
                  title="Buka di Google Maps"
                  className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded bg-white/90 text-slate-700 flex items-center justify-center hover:bg-white shadow-xs transition-colors"
                >
                  <Maximize2 className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Hidden Admin Trigger */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-100/75">
            <div className="flex items-center gap-2">
              <span>{siteConfig.copyrightText}</span>
              {/* Hidden/Discreet Admin Trigger tucked unobtrusively beside copyright */}
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Portal Admin"
                title="Pengaturan Internal"
                className="p-1 rounded text-white/20 hover:text-white/70 focus-visible:text-white transition-colors"
              >
                <Lock className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span>Ikuti Kami:</span>
              <a
                href={isSafeAssetUrl(siteConfig.socialLinks.facebook) ? siteConfig.socialLinks.facebook : '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold"
              >
                f
              </a>
              <a
                href={isSafeAssetUrl(siteConfig.socialLinks.instagram) ? siteConfig.socialLinks.instagram : '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[10px] font-bold"
              >
                IG
              </a>
              <a
                href={isSafeAssetUrl(siteConfig.socialLinks.youtube) ? siteConfig.socialLinks.youtube : '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <Play className="w-3 h-3 fill-current" />
              </a>
              <a
                href={isSafeAssetUrl(siteConfig.socialLinks.tiktok) ? siteConfig.socialLinks.tiktok : '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold"
              >
                ♪
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* PUBLIC MODALS */}
      <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      <AllArticlesModal
        isOpen={allArticlesOpen}
        articles={articles}
        onClose={() => setAllArticlesOpen(false)}
        onSelectArticle={(art) => {
          setAllArticlesOpen(false);
          setSelectedArticle(art);
        }}
      />
      <GalleryLightboxModal
        items={gallery}
        activeItem={selectedGalleryItem}
        onClose={() => setSelectedGalleryItem(null)}
        onSelect={(item) => setSelectedGalleryItem(item)}
      />
      <PpdbModal
        isOpen={ppdbModalOpen}
        cmsData={cmsData}
        onClose={() => setPpdbModalOpen(false)}
      />
      <VisiMisiModal
        isOpen={visiMisiModalOpen}
        cmsData={cmsData}
        onClose={() => setVisiMisiModalOpen(false)}
        onOpenPpdb={() => setPpdbModalOpen(true)}
      />
      <ProgramsModal
        isOpen={programsModalOpen}
        cmsData={cmsData}
        onClose={() => setProgramsModalOpen(false)}
        onOpenPpdb={() => setPpdbModalOpen(true)}
      />
      <AboutDetailModal
        isOpen={aboutModalOpen}
        cmsData={cmsData}
        onClose={() => setAboutModalOpen(false)}
        onOpenPpdb={() => setPpdbModalOpen(true)}
        onOpenVisiMisi={() => setVisiMisiModalOpen(true)}
      />
      <YouTubeVideoModal
        isOpen={youtubeModalOpen}
        cmsData={cmsData}
        videoUrl={activeYoutubeUrl}
        onClose={() => setYoutubeModalOpen(false)}
      />
      <SearchModal
        isOpen={searchModalOpen}
        cmsData={cmsData}
        onClose={() => setSearchModalOpen(false)}
        onSelectArticle={(art) => setSelectedArticle(art)}
        onSelectGallery={(item) => setSelectedGalleryItem(item)}
      />
    </div>
  );
}
