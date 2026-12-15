import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, CheckCircle2 } from 'lucide-react';
import type { GalleryItem } from '../../types/cms';
import { readAndOptimizeImageFile } from '../../services/cmsService';
import { createId, isSafeAssetUrl } from '../../utils/cmsLogic';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface GalleryManagerPanelProps {
  gallery: GalleryItem[];
  onSaveGalleryItem: (item: Partial<GalleryItem>) => Promise<void>;
  onDeleteGalleryItem: (id: string) => Promise<void>;
}

const EMPTY_GALLERY: Partial<GalleryItem> = {
  title: '',
  category: 'Kegiatan',
  description: '',
  imageUrl: '/src/assets/images/tpq_galeri_tahfidz_1797307921013.jpg',
  iconKey: 'book',
};

export function GalleryManagerPanel({
  gallery,
  onSaveGalleryItem,
  onDeleteGalleryItem,
}: GalleryManagerPanelProps) {
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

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
    if (!editing.title?.trim()) {
      setError('Judul foto galeri wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      await onSaveGalleryItem({
        ...editing,
        id: editing.id || createId('gal'),
      });
      setNotice('Foto galeri berhasil disimpan.');
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan galeri.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    try {
      await onDeleteGalleryItem(pendingDelete.id);
      setNotice(`Foto "${pendingDelete.title}" berhasil dihapus.`);
      setPendingDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus foto galeri.');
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

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0D3B36]">Manajemen Galeri Foto Kegiatan</h2>
            <p className="text-xs text-slate-500">
              Kelola foto kegiatan santri yang ditampilkan pada galeri karusel halaman utama.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice('');
              setError('');
              setEditing({ ...EMPTY_GALLERY });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A52] hover:bg-[#0B4B44] text-white text-xs font-bold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Foto Galeri</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-100 relative">
                {isSafeAssetUrl(item.imageUrl) && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-semibold">
                  {item.category}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-[#0D3B36]">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setNotice('');
                      setError('');
                      setEditing({ ...item });
                    }}
                    aria-label={`Edit foto ${item.title}`}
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
                      setPendingDelete(item);
                    }}
                    aria-label={`Hapus foto ${item.title}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gallery Editor Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-gallery-title"
        >
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 id="editor-gallery-title" className="text-lg font-bold text-[#0D3B36]">
                {editing.id ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Tutup editor galeri"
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

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Kegiatan *</label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Contoh: Wisuda Tahfidz Juz 30"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={editing.category || ''}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ikon Label</label>
                  <select
                    value={editing.iconKey || 'book'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        iconKey: e.target.value as GalleryItem['iconKey'],
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="book">Al-Qur'an / Buku</option>
                    <option value="music">Hadrah / Seni</option>
                    <option value="compass">Pembelajaran</option>
                    <option value="users">Kebersamaan</option>
                    <option value="award">Prestasi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Foto Kegiatan (URL atau Upload File)
                </label>
                <div className="flex gap-2">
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
                    alt="Preview galeri"
                    className="mt-2 h-28 w-44 object-cover rounded-xl border border-slate-200"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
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
                {saving ? 'Menyimpan...' : 'Simpan Foto'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(pendingDelete)}
        title="Hapus Foto Galeri"
        itemName={pendingDelete?.title}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
