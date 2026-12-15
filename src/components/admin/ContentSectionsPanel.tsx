import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2, Upload, Plus, Trash2, Video, Play } from 'lucide-react';
import type {
  AboutContent,
  FacilityItem,
  FeatureItem,
  HeroContent,
  PpdbConfig,
  ProgramItem,
} from '../../types/cms';
import { readAndOptimizeImageFile } from '../../services/cmsService';
import {
  createId,
  isSafeAssetUrl,
  resolveYouTubeEmbedUrl,
  resolveYouTubeThumbnailUrl,
} from '../../utils/cmsLogic';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface ContentSectionsPanelProps {
  hero: HeroContent;
  features: FeatureItem[];
  about: AboutContent;
  ppdb: PpdbConfig;
  programs: ProgramItem[];
  facilities: FacilityItem[];
  onSaveSections: (payload: {
    hero: HeroContent;
    features: FeatureItem[];
    about: AboutContent;
    ppdb: PpdbConfig;
    programs: ProgramItem[];
    facilities: FacilityItem[];
  }) => Promise<void>;
}

export function ContentSectionsPanel({
  hero,
  features,
  about,
  ppdb,
  programs,
  facilities,
  onSaveSections,
}: ContentSectionsPanelProps) {
  const [heroState, setHeroState] = useState<HeroContent>(hero);
  const [featuresState, setFeaturesState] = useState<FeatureItem[]>(features);
  const [aboutState, setAboutState] = useState<AboutContent>(about);
  const [ppdbState, setPpdbState] = useState<PpdbConfig>(ppdb);
  const [programsState, setProgramsState] = useState<ProgramItem[]>(programs);
  const [facilitiesState, setFacilitiesState] = useState<FacilityItem[]>(facilities);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<
    | { type: 'program'; id: string; title: string }
    | { type: 'facility'; id: string; title: string }
    | null
  >(null);

  useEffect(() => {
    setHeroState(hero);
    setFeaturesState(features);
    setAboutState(about);
    setPpdbState(ppdb);
    setProgramsState(programs);
    setFacilitiesState(facilities);
  }, [hero, features, about, ppdb, programs, facilities]);

  const detectedYoutubeThumb = resolveYouTubeThumbnailUrl(aboutState.videoUrl);
  const detectedYoutubeEmbed = resolveYouTubeEmbedUrl(aboutState.videoUrl);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'hero' | 'about'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAndOptimizeImageFile(file, 900, false);
    if (target === 'hero') {
      setHeroState((prev) => ({ ...prev, heroImageUrl: dataUrl }));
    } else {
      setAboutState((prev) => ({ ...prev, imageUrl: dataUrl }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const cleanedAbout: AboutContent = {
        ...aboutState,
        mission: aboutState.mission.map((line) => line.trim()).filter(Boolean),
      };
      const cleanedPpdb: PpdbConfig = {
        ...ppdbState,
        highlights: ppdbState.highlights.map((line) => line.trim()).filter(Boolean),
      };
      await onSaveSections({
        hero: heroState,
        features: featuresState,
        about: cleanedAbout,
        ppdb: cleanedPpdb,
        programs: programsState,
        facilities: facilitiesState,
      });
      setSavedMsg('Semua konten halaman utama berhasil diperbarui!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#15803D] font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* HERO SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0D3B36] border-b border-slate-100 pb-3">
          1. Bagian Hero (Utama Atas)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Badge Sambutan</label>
            <input
              type="text"
              value={heroState.welcomeBadge}
              onChange={(e) => setHeroState({ ...heroState, welcomeBadge: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Judul Utama Hero</label>
            <input
              type="text"
              value={heroState.title}
              onChange={(e) => setHeroState({ ...heroState, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Subjudul Deskripsi</label>
            <textarea
              rows={2}
              value={heroState.subtitle}
              onChange={(e) => setHeroState({ ...heroState, subtitle: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL Gambar Hero (atau Upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={heroState.heroImageUrl.startsWith('data:') ? '[Gambar Terupload]' : heroState.heroImageUrl}
                onChange={(e) => setHeroState({ ...heroState, heroImageUrl: e.target.value })}
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'hero')}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSafeAssetUrl(heroState.heroImageUrl) && (
              <img
                src={heroState.heroImageUrl}
                alt="Preview Hero"
                className="w-24 h-14 object-cover rounded-lg border border-slate-200"
              />
            )}
            <div className="grid grid-cols-2 gap-2 flex-1">
              <input
                type="text"
                value={heroState.primaryCtaTitle}
                onChange={(e) => setHeroState({ ...heroState, primaryCtaTitle: e.target.value })}
                aria-label="Judul CTA Utama"
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={heroState.secondaryCtaTitle}
                onChange={(e) => setHeroState({ ...heroState, secondaryCtaTitle: e.target.value })}
                aria-label="Judul CTA Sekunder"
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="hero-youtube-url" className="block text-xs font-bold text-slate-700 mb-1">
              Link Video YouTube Hero (Untuk Tombol “Profil TPQ” di Hero — Kosongkan untuk ikuti link YouTube Tentang Kami)
            </label>
            <input
              id="hero-youtube-url"
              type="url"
              value={heroState.videoUrl}
              onChange={(e) => setHeroState({ ...heroState, videoUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* 5 PILAR KEUNGGULAN */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0D3B36] border-b border-slate-100 pb-3">
          2. Strip 5 Keunggulan TPQ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {featuresState.map((feat, idx) => (
            <div key={feat.id} className="p-3 rounded-xl border border-slate-200 space-y-2 bg-slate-50">
              <span className="text-[11px] font-bold text-slate-400">Pilar #{idx + 1}</span>
              <input
                type="text"
                value={feat.title}
                onChange={(e) => {
                  const next = [...featuresState];
                  next[idx] = { ...feat, title: e.target.value };
                  setFeaturesState(next);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* TENTANG KAMI, VISI, MISI, YOUTUBE & STATISTIK */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0D3B36]">
            3. Tentang Kami, Visi, Misi, Video YouTube & Statistik
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Atur konten popup Tentang Kami, Visi & Misi, serta link YouTube yang otomatis menjadi thumbnail dan pemutar video popup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="abt-badge" className="block text-xs font-bold text-slate-700 mb-1">
              Label Badge Section
            </label>
            <input
              id="abt-badge"
              type="text"
              value={aboutState.badge}
              onChange={(e) => setAboutState({ ...aboutState, badge: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="abt-title" className="block text-xs font-bold text-slate-700 mb-1">
              Judul Tentang Kami
            </label>
            <input
              id="abt-title"
              type="text"
              value={aboutState.title}
              onChange={(e) => setAboutState({ ...aboutState, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[#F8FBFA] border border-slate-200 rounded-xl p-4">
            <div className="lg:col-span-7 space-y-2">
              <label htmlFor="abt-youtube-url" className="block text-xs font-bold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Link Video YouTube (Tentang Kami & Video Profil)</span>
                </span>
              </label>
              <input
                id="abt-youtube-url"
                type="url"
                value={aboutState.videoUrl}
                onChange={(e) => setAboutState({ ...aboutState, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              />
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Mendukung link YouTube standar (<code className="font-mono">youtube.com/watch?v=...</code>),{' '}
                <code className="font-mono">youtu.be/...</code>, maupun link embed. Thumbnail di section Tentang Kami otomatis mengikuti thumbnail YouTube Anda.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-1.5">
              <span className="block text-[11px] font-bold text-slate-600">
                {detectedYoutubeThumb
                  ? 'Preview Thumbnail YouTube (Aktif Otomatis)'
                  : 'Preview Thumbnail Fallback (Belum ada link YouTube)'}
              </span>
              <div className="relative h-28 rounded-xl overflow-hidden bg-emerald-950 border border-slate-200">
                {(detectedYoutubeThumb || isSafeAssetUrl(aboutState.imageUrl)) && (
                  <img
                    src={detectedYoutubeThumb || aboutState.imageUrl}
                    alt="Preview thumbnail YouTube"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-white/90 text-[#0D3B36] flex items-center justify-center shadow">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                </div>
              </div>
              {aboutState.videoUrl.trim() && !detectedYoutubeEmbed && (
                <p className="text-[11px] text-amber-700 font-medium">
                  Format link belum dikenali sebagai link video HTTPS yang valid.
                </p>
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="abt-desc" className="block text-xs font-bold text-slate-700 mb-1">
              Ringkasan Tentang Kami (Tampil di Beranda)
            </label>
            <textarea
              id="abt-desc"
              rows={2}
              value={aboutState.description}
              onChange={(e) => setAboutState({ ...aboutState, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="abt-story" className="block text-xs font-bold text-slate-700 mb-1">
              Isi Lengkap Popup Tentang Kami (Saat klik tombol Selengkapnya)
            </label>
            <textarea
              id="abt-story"
              rows={3}
              value={aboutState.fullStory}
              onChange={(e) => setAboutState({ ...aboutState, fullStory: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="abt-vision" className="block text-xs font-bold text-slate-700 mb-1">
              Visi TPQ (Popup Visi, Misi & Video Profil)
            </label>
            <input
              id="abt-vision"
              type="text"
              value={aboutState.vision}
              onChange={(e) => setAboutState({ ...aboutState, vision: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="abt-mission" className="block text-xs font-bold text-slate-700 mb-1">
              Misi TPQ (satu poin misi per baris)
            </label>
            <textarea
              id="abt-mission"
              rows={4}
              value={aboutState.mission.join('\n')}
              onChange={(e) =>
                setAboutState({
                  ...aboutState,
                  mission: e.target.value.split('\n'),
                })
              }
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="abt-cta-text" className="block text-xs font-bold text-slate-700 mb-1">
              Teks Tombol Selengkapnya
            </label>
            <input
              id="abt-cta-text"
              type="text"
              value={aboutState.ctaText}
              onChange={(e) => setAboutState({ ...aboutState, ctaText: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="abt-image-url" className="block text-xs font-bold text-slate-700 mb-1">
              Foto Gedung TPQ (Popup Tentang Kami & Fallback)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="abt-image-url"
                type="text"
                value={aboutState.imageUrl.startsWith('data:') ? '[Gambar Terupload]' : aboutState.imageUrl}
                onChange={(e) => setAboutState({ ...aboutState, imageUrl: e.target.value })}
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'about')}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {aboutState.stats.map((stat, idx) => (
            <div key={stat.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <input
                type="text"
                value={stat.value}
                onChange={(e) => {
                  const next = [...aboutState.stats];
                  next[idx] = { ...stat, value: e.target.value };
                  setAboutState({ ...aboutState, stats: next });
                }}
                aria-label={`Angka statistik ${idx + 1}`}
                className="w-full px-2.5 py-1.5 text-sm font-extrabold border border-slate-200 rounded-lg bg-white tabular-nums"
              />
              <input
                type="text"
                value={stat.label}
                onChange={(e) => {
                  const next = [...aboutState.stats];
                  next[idx] = { ...stat, label: e.target.value };
                  setAboutState({ ...aboutState, stats: next });
                }}
                aria-label={`Label statistik ${idx + 1}`}
                className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* BANNER PPDB & PROGRAM */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0D3B36] border-b border-slate-100 pb-3">
          4. Banner PPDB Online & Daftar Program TPQ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Judul Banner PPDB</label>
            <input
              type="text"
              value={ppdbState.title}
              onChange={(e) => setPpdbState({ ...ppdbState, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tahun Ajaran</label>
            <input
              type="text"
              value={ppdbState.academicYear}
              onChange={(e) => setPpdbState({ ...ppdbState, academicYear: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Teks Tombol PPDB</label>
            <input
              type="text"
              value={ppdbState.buttonText}
              onChange={(e) => setPpdbState({ ...ppdbState, buttonText: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Poin Keunggulan Banner PPDB (satu poin per baris)
            </label>
            <textarea
              rows={3}
              value={ppdbState.highlights.join('\n')}
              onChange={(e) =>
                setPpdbState({ ...ppdbState, highlights: e.target.value.split('\n') })
              }
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Program Pembelajaran TPQ</span>
            <button
              type="button"
              onClick={() =>
                setProgramsState([
                  ...programsState,
                  {
                    id: createId('prog'),
                    title: 'Program Baru',
                    level: 'Semua Usia',
                    schedule: 'Senin – Jumat · 16.00 WIB',
                    description: 'Deskripsi singkat program pembelajaran.',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#15803D] text-xs font-bold hover:bg-emerald-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Program</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {programsState.map((prog, idx) => (
              <div key={prog.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={prog.title}
                    onChange={(e) => {
                      const next = [...programsState];
                      next[idx] = { ...prog, title: e.target.value };
                      setProgramsState(next);
                    }}
                    className="flex-1 px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDelete({
                        type: 'program',
                        id: prog.id,
                        title: prog.title || 'Program Pembelajaran',
                      })
                    }
                    aria-label={`Hapus program ${prog.title}`}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={prog.level}
                    onChange={(e) => {
                      const next = [...programsState];
                      next[idx] = { ...prog, level: e.target.value };
                      setProgramsState(next);
                    }}
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    value={prog.schedule}
                    onChange={(e) => {
                      const next = [...programsState];
                      next[idx] = { ...prog, schedule: e.target.value };
                      setProgramsState(next);
                    }}
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={prog.description}
                  onChange={(e) => {
                    const next = [...programsState];
                    next[idx] = { ...prog, description: e.target.value };
                    setProgramsState(next);
                  }}
                  className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FASILITAS TPQ */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0D3B36]">5. Fasilitas TPQ</h2>
          <button
            type="button"
            onClick={() =>
              setFacilitiesState([
                ...facilitiesState,
                {
                  id: createId('fac'),
                  title: 'Fasilitas Baru',
                  category: 'Sarana Belajar',
                  description: 'Deskripsi singkat fasilitas pendukung kegiatan santri.',
                  icon: 'building',
                },
              ])
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#15803D] text-xs font-bold hover:bg-emerald-100"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Fasilitas</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {facilitiesState.map((fac, idx) => (
            <div key={fac.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={fac.title}
                  onChange={(e) => {
                    const next = [...facilitiesState];
                    next[idx] = { ...fac, title: e.target.value };
                    setFacilitiesState(next);
                  }}
                  aria-label={`Judul fasilitas ${idx + 1}`}
                  className="flex-1 px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPendingDelete({
                      type: 'facility',
                      id: fac.id,
                      title: fac.title || 'Fasilitas TPQ',
                    })
                  }
                  aria-label={`Hapus fasilitas ${fac.title}`}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={fac.category}
                  onChange={(e) => {
                    const next = [...facilitiesState];
                    next[idx] = { ...fac, category: e.target.value };
                    setFacilitiesState(next);
                  }}
                  aria-label={`Kategori fasilitas ${idx + 1}`}
                  className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                />
                <select
                  value={fac.icon}
                  onChange={(e) => {
                    const next = [...facilitiesState];
                    next[idx] = {
                      ...fac,
                      icon: e.target.value as FacilityItem['icon'],
                    };
                    setFacilitiesState(next);
                  }}
                  aria-label={`Ikon fasilitas ${idx + 1}`}
                  className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="wind">AC / Sirkulasi</option>
                  <option value="building">Gedung / Mushalla</option>
                  <option value="book">Perpustakaan / Kitab</option>
                  <option value="sparkles">Kebersihan / Wudhu</option>
                  <option value="trees">Taman / Lingkungan</option>
                  <option value="shield">Keamanan</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={fac.description}
                onChange={(e) => {
                  const next = [...facilitiesState];
                  next[idx] = { ...fac, description: e.target.value };
                  setFacilitiesState(next);
                }}
                aria-label={`Deskripsi fasilitas ${idx + 1}`}
                className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0E5A52] hover:bg-[#0B4B44] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Semua Konten Beranda'}</span>
        </button>
      </div>
      <ConfirmDeleteModal
        isOpen={Boolean(pendingDelete)}
        title={pendingDelete?.type === 'program' ? 'Hapus Program Belajar' : 'Hapus Fasilitas TPQ'}
        itemName={pendingDelete?.title}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          if (pendingDelete.type === 'program') {
            setProgramsState((prev) => prev.filter((p) => p.id !== pendingDelete.id));
          } else {
            setFacilitiesState((prev) => prev.filter((f) => f.id !== pendingDelete.id));
          }
          setPendingDelete(null);
        }}
      />
    </form>
  );
}
