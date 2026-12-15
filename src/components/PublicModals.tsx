import React, { useState } from 'react';
import {
  X,
  Calendar,
  User,
  CheckCircle2,
  Search,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Clock,
  GraduationCap,
  Target,
  ListChecks,
  Video,
  Play,
  Building2,
  Award,
  Users,
  Trophy,
  Heart,
  Leaf,
  Star,
  Shield,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import type {
  ArticleItem,
  FeatureIconKey,
  FullCmsData,
  GalleryItem,
  ProgramItem,
} from '../types/cms';
import {
  buildPpdbWhatsAppUrl,
  filterArticles,
  isSafeAssetUrl,
  resolveYouTubeEmbedUrl,
  resolveYouTubeThumbnailUrl,
} from '../utils/cmsLogic';
import { submitPpdbRegistration } from '../services/cmsService';

interface ArticleModalProps {
  article: ArticleItem | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-950/10">
        <div className="relative h-60 sm:h-72 bg-emerald-950">
          {isSafeAssetUrl(article.imageUrl) && (
            <img
              src={article.imageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup artikel"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center hover:bg-white transition-colors shadow"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100 mb-2">
              <span className="font-semibold text-amber-300">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {article.date}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {article.author}
              </span>
            </div>
            <h2 id="article-modal-title" className="text-xl sm:text-2xl font-bold leading-snug">
              {article.title}
            </h2>
          </div>
        </div>
        <div className="p-6 sm:p-8 space-y-4">
          <p className="text-base font-medium text-[#0E5A52] leading-relaxed">{article.summary}</p>
          <div className="border-t border-slate-100 pt-4 space-y-3 text-slate-700 leading-relaxed whitespace-pre-line text-sm sm:text-base">
            {article.content}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AllArticlesModalProps {
  isOpen: boolean;
  articles: ArticleItem[];
  onClose: () => void;
  onSelectArticle: (article: ArticleItem) => void;
}

export function AllArticlesModal({
  isOpen,
  articles,
  onClose,
  onSelectArticle,
}: AllArticlesModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');

  if (!isOpen) return null;

  const categories = ['Semua', ...Array.from(new Set(articles.map((a) => a.category)))];
  const filtered = filterArticles(articles, { query, category });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-articles-title"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2 id="all-articles-title" className="text-xl font-bold text-[#0D3B36]">
              Semua Berita & Artikel TPQ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Kabar kegiatan, prestasi santri, dan pengumuman akademik
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar berita"
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#0E5A52] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-[#0E5A52]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berita..."
              aria-label="Cari berita"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
            />
          </div>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500 text-sm">
              Tidak ada artikel yang cocok dengan pencarian Anda.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectArticle(item)}
                className="text-left bg-white border border-slate-200 rounded-xl p-3 flex gap-3.5 hover:border-[#1B7A43] hover:shadow-md transition-all"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 bg-emerald-50">
                  {isSafeAssetUrl(item.imageUrl) && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span>{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#15803D] font-semibold">{item.category}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#0D3B36] mt-1 line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.summary}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeItem: GalleryItem | null;
  onClose: () => void;
  onSelect: (item: GalleryItem) => void;
}

export function GalleryLightboxModal({
  items,
  activeItem,
  onClose,
  onSelect,
}: GalleryLightboxProps) {
  if (!activeItem) return null;
  const idx = items.findIndex((i) => i.id === activeItem.id);
  const handlePrev = () => {
    if (items.length === 0) return;
    const prevIdx = (idx - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
  };
  const handleNext = () => {
    if (items.length === 0) return;
    const nextIdx = (idx + 1) % items.length;
    onSelect(items[nextIdx]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
        <div className="relative bg-slate-900 aspect-[16/10]">
          {isSafeAssetUrl(activeItem.imageUrl) && (
            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau foto"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Foto sebelumnya"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-slate-900 hover:bg-white flex items-center justify-center shadow"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Foto berikutnya"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-slate-900 hover:bg-white flex items-center justify-center shadow"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">{activeItem.category}</p>
            <h3 id="lightbox-title" className="text-lg font-bold text-[#0D3B36]">
              {activeItem.title}
            </h3>
            <p className="text-sm text-slate-600 mt-1">{activeItem.description}</p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
            {idx + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}

interface PpdbModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  onClose: () => void;
}

export function PpdbModal({ isOpen, cmsData, onClose }: PpdbModalProps) {
  const [childName, setChildName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [parentName, setParentName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [programChoice, setProgramChoice] = useState(
    cmsData.programs[0]?.title || 'Kelas Iqra & Dasar Tajwid'
  );
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!childName.trim() || !parentName.trim() || !whatsapp.trim()) {
      setError('Nama calon santri, nama orang tua/wali, dan nomor WhatsApp wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        childName: childName.trim(),
        birthDate,
        gender,
        parentName: parentName.trim(),
        whatsapp: whatsapp.trim(),
        programChoice,
        address: address.trim(),
        notes: notes.trim(),
      };
      const created = await submitPpdbRegistration(payload);
      const waUrl = buildPpdbWhatsAppUrl(
        cmsData.siteConfig.whatsapp || cmsData.siteConfig.phone,
        payload,
        cmsData.siteConfig.siteName,
        created.id
      );
      setSubmittedWaUrl(waUrl);
      setSubmittedId(created.id);

      // Buka WhatsApp di tab baru tanpa menggunakan window.open
      const anchor = document.createElement('a');
      anchor.href = waUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmittedId(null);
    setSubmittedWaUrl('');
    setChildName('');
    setBirthDate('');
    setParentName('');
    setWhatsapp('');
    setAddress('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ppdb-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="bg-gradient-to-r from-[#0E5A52] to-[#1D8A4E] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 id="ppdb-modal-title" className="text-lg font-bold">
                Formulir PPDB Online {cmsData.siteConfig.siteName}
              </h2>
              <p className="text-xs text-emerald-100">
                Tahun Ajaran {cmsData.ppdb.academicYear}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup formulir PPDB"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedId ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#15803D] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-bold text-[#0D3B36]">Pendaftaran Berhasil Tersimpan!</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Terima kasih, data pendaftaran ananda <strong>{childName}</strong> telah kami catat
              dengan kode pendaftaran <span className="font-mono font-semibold">{submittedId}</span>.
              Silakan lanjutkan konfirmasi pendaftaran melalui WhatsApp Admin di bawah ini.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {submittedWaUrl && (
                <a
                  href={submittedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim via WhatsApp</span>
                </a>
              )}
              <button
                type="button"
                onClick={resetAndClose}
                className="px-6 py-2.5 rounded-full border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="ppdb-child-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Calon Santri *
                </label>
                <input
                  id="ppdb-child-name"
                  type="text"
                  required
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Contoh: Muhammad Fatih"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>

              <div>
                <label htmlFor="ppdb-birth-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal Lahir
                </label>
                <input
                  id="ppdb-birth-date"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>

              <div>
                <label htmlFor="ppdb-gender" className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  id="ppdb-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'Laki-laki' | 'Perempuan')}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30 bg-white"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              <div>
                <label htmlFor="ppdb-parent-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Orang Tua / Wali *
                </label>
                <input
                  id="ppdb-parent-name"
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Nama Ayah / Ibu"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>

              <div>
                <label htmlFor="ppdb-whatsapp" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  id="ppdb-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ppdb-program" className="block text-xs font-semibold text-slate-700 mb-1">
                  Program TPQ yang Dipilih
                </label>
                <select
                  id="ppdb-program"
                  value={programChoice}
                  onChange={(e) => setProgramChoice(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30 bg-white"
                >
                  {cmsData.programs.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title} ({p.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ppdb-address" className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Tempat Tinggal
                </label>
                <input
                  id="ppdb-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Alamat lengkap rumah"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ppdb-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Kemampuan Awal (Opsional)
                </label>
                <textarea
                  id="ppdb-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Misalnya: Sudah Iqra jilid 3, atau hafal beberapa surat pendek"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-[#15803D] hover:bg-[#166534] transition-colors disabled:opacity-60 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{submitting ? 'Memproses...' : 'Kirim Pendaftaran via WhatsApp'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function renderStatIcon(key: FeatureIconKey, className = 'w-5 h-5') {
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

interface VisiMisiModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  onClose: () => void;
  onOpenPpdb: () => void;
}

export function VisiMisiModal({
  isOpen,
  cmsData,
  onClose,
  onOpenPpdb,
}: VisiMisiModalProps) {
  const [previewPlaying, setPreviewPlaying] = useState(false);

  if (!isOpen) return null;

  const embedUrl = resolveYouTubeEmbedUrl(cmsData.about.videoUrl, false);
  const ytThumb = resolveYouTubeThumbnailUrl(cmsData.about.videoUrl);
  const previewThumb = ytThumb || cmsData.about.imageUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visimisi-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">Profil Lembaga</p>
            <h2 id="visimisi-modal-title" className="text-xl font-bold text-[#0D3B36]">
              Visi, Misi & Video Profil {cmsData.siteConfig.siteName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup visi misi"
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Visi & Misi TPQ Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-4 space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-[#0D3B36] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#15803D]" />
                <span>Visi TPQ</span>
              </h3>
              <p className="text-sm font-semibold text-[#0D3B36] leading-relaxed">
                “{cmsData.about.vision}”
              </p>
            </div>

            <div className="md:col-span-7 rounded-xl bg-[#F8FBFA] border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm sm:text-base font-bold text-[#0D3B36] flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#15803D]" />
                <span>Misi TPQ</span>
              </h3>
              <ol className="space-y-1.5">
                {cmsData.about.mission.map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <span className="w-5 h-5 rounded-md bg-[#15803D] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {index + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Video Profil TPQ */}
          <div className="space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-[#0D3B36] flex items-center gap-2">
              <Video className="w-4 h-4 text-[#15803D]" />
              <span>Video Profil {cmsData.siteConfig.siteName}</span>
            </h3>

            {embedUrl ? (
              <div className="aspect-video max-h-64 w-full rounded-xl overflow-hidden bg-black border border-slate-200">
                <iframe
                  src={embedUrl}
                  title={`Video Profil ${cmsData.siteConfig.siteName}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative h-48 sm:h-52 rounded-xl overflow-hidden bg-emerald-950 border border-emerald-900/20">
                {isSafeAssetUrl(previewThumb) && (
                  <img
                    src={previewThumb}
                    alt={`Video Profil ${cmsData.siteConfig.siteName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 flex flex-col justify-between p-4 sm:p-5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Video Profil Lembaga
                    </span>
                    <span className="text-xs text-white/80 font-medium">
                      {cmsData.siteConfig.tagline}
                    </span>
                  </div>

                  {!previewPlaying ? (
                    <div className="flex flex-col items-center justify-center my-auto text-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewPlaying(true)}
                        aria-label="Putar pratinjau profil TPQ"
                        className="w-14 h-14 rounded-full bg-white/95 text-[#0D3B36] hover:scale-105 transition-transform flex items-center justify-center shadow-xl"
                      >
                        <Play className="w-6 h-6 fill-current ml-1" />
                      </button>
                      <div>
                        <p className="text-sm sm:text-base font-bold">{cmsData.siteConfig.siteName}</p>
                        <p className="text-xs text-white/85">
                          Klik untuk melihat ringkasan profil video lembaga
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto bg-black/65 backdrop-blur-xs border border-white/15 rounded-xl p-3.5 sm:p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-amber-300">
                          Cuplikan Profil {cmsData.siteConfig.siteName}
                        </p>
                        <button
                          type="button"
                          onClick={() => setPreviewPlaying(false)}
                          className="text-xs font-semibold text-white/80 hover:text-white underline"
                        >
                          Tutup pratinjau
                        </button>
                      </div>
                      <p className="text-xs text-white/90 leading-relaxed">
                        {cmsData.about.description}
                      </p>
                      <p className="text-[11px] text-emerald-200/90">
                        Tautan video YouTube dapat ditambahkan melalui Admin Dashboard → Konten Beranda.
                      </p>
                    </div>
                  )}

                  <div className="text-[11px] text-white/80 flex items-center justify-between">
                    <span>{cmsData.siteConfig.shortAddress}</span>
                    <span>{cmsData.siteConfig.phone}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        <div className="px-6 py-4 flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPpdb();
            }}
            className="px-5 py-2 rounded-xl text-sm font-bold bg-[#1B7A43] text-white hover:bg-[#146134]"
          >
            Daftar Santri Baru
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProgramsModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  onClose: () => void;
  onOpenPpdb: () => void;
}

export function ProgramsModal({
  isOpen,
  cmsData,
  onClose,
  onOpenPpdb,
}: ProgramsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="programs-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">Akademik & Kurikulum</p>
            <h2 id="programs-modal-title" className="text-xl font-bold text-[#0D3B36]">
              Program Pembelajaran {cmsData.siteConfig.siteName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup program pembelajaran"
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            Program belajar dan pembinaan santri di {cmsData.siteConfig.siteName} dirancang berjenjang sesuai usia dan kemampuan membaca Al-Qur’an.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {cmsData.programs.map((prog: ProgramItem) => (
              <div
                key={prog.id}
                className="border border-slate-200 rounded-xl p-4 bg-[#F8FBFA] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#0D3B36] flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>{prog.title}</span>
                  </h3>
                  <span className="text-xs font-semibold text-[#15803D] shrink-0">
                    {prog.level}
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{prog.schedule}</span>
                </p>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">{prog.description}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPpdb();
              }}
              className="px-5 py-2 rounded-xl text-sm font-bold bg-[#1B7A43] text-white hover:bg-[#146134]"
            >
              Daftar Santri Baru
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AboutDetailModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  onClose: () => void;
  onOpenPpdb: () => void;
  onOpenVisiMisi: () => void;
}

export function AboutDetailModal({
  isOpen,
  cmsData,
  onClose,
  onOpenPpdb,
  onOpenVisiMisi,
}: AboutDetailModalProps) {
  if (!isOpen) return null;

  const { about, siteConfig } = cmsData;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#15803D]">{about.badge}</p>
              <h2 id="about-modal-title" className="text-xl font-bold text-[#0D3B36]">
                {about.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tentang kami"
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {isSafeAssetUrl(about.imageUrl) && (
            <div className="relative h-56 sm:h-64 rounded-xl overflow-hidden bg-emerald-950">
              <img
                src={about.imageUrl}
                alt={`Gedung ${about.title}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5 text-white">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  {siteConfig.tagline}
                </span>
                <p className="text-base sm:text-lg font-bold mt-0.5">{about.title}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-sm sm:text-base font-semibold text-[#0D3B36] leading-relaxed">
              {about.description}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {about.fullStory}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {about.stats.map((stat) => (
              <div
                key={stat.id}
                className="rounded-xl border border-emerald-950/10 bg-[#F8FBFA] p-3.5 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
                  {renderStatIcon(stat.icon, 'w-5 h-5')}
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-extrabold text-[#0D3B36] tabular-nums leading-tight">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap justify-between items-center gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVisiMisi();
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0E5A52] bg-emerald-50 hover:bg-emerald-100 transition-colors"
            >
              Lihat Visi, Misi & Video Profil
            </button>
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPpdb();
                }}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-[#1B7A43] text-white hover:bg-[#146134]"
              >
                Daftar Santri Baru
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface YouTubeVideoModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  videoUrl?: string;
  onClose: () => void;
}

export function YouTubeVideoModal({ isOpen, cmsData, videoUrl, onClose }: YouTubeVideoModalProps) {
  if (!isOpen) return null;

  const targetVideoUrl = (
    videoUrl ||
    cmsData.hero.videoUrl ||
    cmsData.about.videoUrl ||
    ''
  ).trim();
  const embedUrl = resolveYouTubeEmbedUrl(targetVideoUrl, true);
  const ytThumb = resolveYouTubeThumbnailUrl(targetVideoUrl);
  const fallbackImg = ytThumb || cmsData.about.imageUrl;
  const directYoutubeLink =
    targetVideoUrl && isSafeAssetUrl(targetVideoUrl) && /^https?:\/\//i.test(targetVideoUrl)
      ? targetVideoUrl
      : isSafeAssetUrl(cmsData.siteConfig.socialLinks.youtube) &&
          /^https?:\/\//i.test(cmsData.siteConfig.socialLinks.youtube)
        ? cmsData.siteConfig.socialLinks.youtube
        : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="youtube-modal-title"
    >
      <div className="bg-slate-950 text-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-white/10">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </span>
            <div className="min-w-0">
              <h2 id="youtube-modal-title" className="text-sm sm:text-base font-bold truncate">
                Video Profil {cmsData.siteConfig.siteName}
              </h2>
              <p className="text-xs text-slate-400 truncate">{cmsData.about.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {directYoutubeLink && (
              <a
                href={directYoutubeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka di YouTube</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pemutar video"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="aspect-video w-full bg-black relative">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`Video YouTube ${cmsData.siteConfig.siteName}`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              {isSafeAssetUrl(fallbackImg) && (
                <img
                  src={fallbackImg}
                  alt={cmsData.siteConfig.siteName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-35"
                />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                  <Video className="w-7 h-7 text-amber-300" />
                </div>
                <h3 className="text-lg font-bold">Video YouTube Belum Diatur</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                  Silakan masukkan link YouTube resmi TPQ melalui halaman{' '}
                  <strong className="text-white">Admin → Konten Beranda</strong> agar video dan thumbnail tampil otomatis di sini.
                </p>
                {directYoutubeLink && (
                  <a
                    href={directYoutubeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Kunjungi Channel YouTube TPQ</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {directYoutubeLink && (
          <div className="px-5 py-2.5 bg-slate-900/90 border-t border-white/10 flex items-center justify-between gap-3 text-xs text-slate-300">
            <span className="truncate">
              Link YouTube: <span className="text-white font-mono">{directYoutubeLink}</span>
            </span>
            <a
              href={directYoutubeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:text-amber-200 font-semibold whitespace-nowrap shrink-0"
            >
              Tonton di YouTube →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

interface SearchModalProps {
  isOpen: boolean;
  cmsData: FullCmsData;
  onClose: () => void;
  onSelectArticle: (article: ArticleItem) => void;
  onSelectGallery: (item: GalleryItem) => void;
}

export function SearchModal({
  isOpen,
  cmsData,
  onClose,
  onSelectArticle,
  onSelectGallery,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedArticles = filterArticles(cmsData.articles, { query });
  const matchedGallery = q
    ? cmsData.gallery.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      )
    : cmsData.gallery.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs p-4 pt-16"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#0E5A52] shrink-0" />
          <input
            id="search-modal-title"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita, kegiatan TPQ, atau program..."
            aria-label="Cari di website TPQ Nurul Hikmah"
            className="w-full text-sm sm:text-base focus:outline-none text-slate-900"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Berita & Artikel ({matchedArticles.length})
            </h3>
            <div className="space-y-2">
              {matchedArticles.slice(0, 4).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectArticle(a);
                  }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-emerald-50/70 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0D3B36] truncate">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.date} · {a.category}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
              {matchedArticles.length === 0 && (
                <p className="text-xs text-slate-400">Tidak ada berita ditemukan.</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Galeri Kegiatan ({matchedGallery.length})
            </h3>
            <div className="space-y-2">
              {matchedGallery.slice(0, 4).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectGallery(g);
                  }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-emerald-50/70 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0D3B36] truncate">{g.title}</p>
                    <p className="text-xs text-slate-500">{g.category}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
