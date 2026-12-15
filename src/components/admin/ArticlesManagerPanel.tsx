import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, X, CheckCircle2 } from 'lucide-react';
import type { ArticleItem } from '../../types/cms';
import { readAndOptimizeImageFile } from '../../services/cmsService';
import { createId, filterArticles, isSafeAssetUrl } from '../../utils/cmsLogic';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface ArticlesManagerPanelProps {
  articles: ArticleItem[];
  onSaveArticle: (article: Partial<ArticleItem>) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
}

const EMPTY_ARTICLE: Partial<ArticleItem> = {
  title: '',
  category: 'Kegiatan',
  date: new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }),
  author: 'Admin TPQ Nurul Hikmah',
  summary: '',
  content: '',
  imageUrl: '/src/assets/images/tpq_ujian_iqra_1797307919590.jpg',
  status: 'published',
};

export function ArticlesManagerPanel({
  articles,
  onSaveArticle,
  onDeleteArticle,
}: ArticlesManagerPanelProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [editing, setEditing] = useState<Partial<ArticleItem> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ArticleItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const filtered = filterArticles(articles, {
    query,
    category: categoryFilter,
    includeDrafts: true,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const dataUrl = await readAndOptimizeImageFile(file, 720, false);
    setEditing({ ...editing, imageUrl: dataUrl });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    if (!editing.title?.trim() || !editing.summary?.trim()) {
      setError('Judul dan ringkasan artikel wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      await onSaveArticle({
        ...editing,
        id: editing.id || createId('art'),
      });
      setNotice('Artikel berhasil disimpan.');
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    try {
      await onDeleteArticle(pendingDelete.id);
      setNotice(`Artikel "${pendingDelete.title}" berhasil dihapus.`);
      setPendingDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus artikel.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#15803D] font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0D3B36]">Manajemen Artikel & Berita Blog</h2>
            <p className="text-xs text-slate-500">
              Tambah, sunting, atau arsipkan berita kegiatan, prestasi, dan pengumuman TPQ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice('');
              setError('');
              setEditing({ ...EMPTY_ARTICLE });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A52] hover:bg-[#0B4B44] text-white text-xs font-bold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tulis Artikel Baru</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between pt-2 border-t border-slate-100">
          <div className="flex flex-wrap gap-1.5">
            {['Semua', 'Prestasi', 'Kegiatan', 'Akademik', 'Pengumuman'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#0E5A52] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
              placeholder="Cari artikel..."
              aria-label="Cari artikel"
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Belum ada artikel yang cocok. Klik &ldquo;Tulis Artikel Baru&rdquo; untuk membuat.
            </div>
          ) : (
            filtered.map((art) => (
              <div
                key={art.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    {isSafeAssetUrl(art.imageUrl) && (
                      <img
                        src={art.imageUrl}
                        alt={art.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#15803D]">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.date}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          art.status === 'published'
                            ? 'text-emerald-700 font-semibold'
                            : 'text-amber-700 font-semibold'
                        }
                      >
                        {art.status === 'published' ? 'Terbit' : 'Draft'}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-[#0D3B36] truncate">{art.title}</h3>
                    <p className="text-xs text-slate-500 truncate">{art.summary}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setNotice('');
                      setError('');
                      setEditing({ ...art });
                    }}
                    aria-label={`Edit artikel ${art.title}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotice('');
                      setError('');
                      setPendingDelete(art);
                    }}
                    aria-label={`Hapus artikel ${art.title}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Article Editor Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-article-title"
        >
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 id="editor-article-title" className="text-lg font-bold text-[#0D3B36]">
                {editing.id ? 'Edit Artikel' : 'Tambah Artikel Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Tutup editor artikel"
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Artikel *</label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Contoh: Wisuda Santri TPQ Nurul Hikmah Angkatan V"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <select
                  value={editing.category || 'Kegiatan'}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Prestasi">Prestasi</option>
                  <option value="Kegiatan">Kegiatan</option>
                  <option value="Akademik">Akademik</option>
                  <option value="Pengumuman">Pengumuman</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Publikasi</label>
                <select
                  value={editing.status || 'published'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="published">Terbit (Tampil di Website)</option>
                  <option value="draft">Draft (Disimpan Saja)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                <input
                  type="text"
                  value={editing.date || ''}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Penulis</label>
                <input
                  type="text"
                  value={editing.author || ''}
                  onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Foto Sampul (URL atau Upload File)
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={
                      editing.imageUrl?.startsWith('data:')
                        ? '[Gambar Terupload]'
                        : editing.imageUrl || ''
                    }
                    onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                  <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                {editing.imageUrl && isSafeAssetUrl(editing.imageUrl) && (
                  <img
                    src={editing.imageUrl}
                    alt="Preview sampul"
                    className="mt-2 h-28 w-48 object-cover rounded-xl border border-slate-200"
                  />
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Ringkasan *</label>
                <textarea
                  rows={2}
                  required
                  value={editing.summary || ''}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Isi Artikel Lengkap</label>
                <textarea
                  rows={5}
                  value={editing.content || ''}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0E5A52] text-white hover:bg-[#0B4B44] disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Artikel'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(pendingDelete)}
        title="Hapus Artikel"
        itemName={pendingDelete?.title}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
