import React, { useEffect, useState } from 'react';
import { Upload, Link2, RotateCcw, Save, CheckCircle2, Globe } from 'lucide-react';
import type { SiteConfig } from '../../types/cms';
import { DEFAULT_LOGO_SVG_DATA_URI } from '../../constants/dummyData';
import { readAndOptimizeImageFile } from '../../services/cmsService';
import { isSafeAssetUrl, resolveEffectiveLogo } from '../../utils/cmsLogic';
import { SiteLogo } from '../SiteLogo';

interface LogoSettingsPanelProps {
  siteConfig: SiteConfig;
  onSaveSiteConfig: (updated: SiteConfig) => Promise<void>;
}

export function LogoSettingsPanel({ siteConfig, onSaveSiteConfig }: LogoSettingsPanelProps) {
  const [form, setForm] = useState<SiteConfig>(siteConfig);
  const [logoInputMode, setLogoInputMode] = useState<'file' | 'url'>('file');
  const [previewLogoInput, setPreviewLogoInput] = useState<string>(siteConfig.logoUrl);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(siteConfig);
    setPreviewLogoInput(siteConfig.logoUrl);
  }, [siteConfig]);

  const effectivePreviewLogo = resolveEffectiveLogo(
    previewLogoInput,
    form.logoUrl,
    DEFAULT_LOGO_SVG_DATA_URI
  );

  const hasUnsavedLogoChange = previewLogoInput.trim() !== siteConfig.logoUrl.trim();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setNotice('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await readAndOptimizeImageFile(file, 256, true);
      setPreviewLogoInput(optimized);
      setForm((prev) => ({ ...prev, logoUrl: optimized }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca file logo.');
    }
  };

  const handleUrlInputChange = (val: string) => {
    setError('');
    setNotice('');
    setPreviewLogoInput(val);
    if (isSafeAssetUrl(val)) {
      setForm((prev) => ({ ...prev, logoUrl: val.trim() }));
    }
  };

  const handleResetLogo = () => {
    setError('');
    setNotice('');
    setPreviewLogoInput(DEFAULT_LOGO_SVG_DATA_URI);
    setForm((prev) => ({ ...prev, logoUrl: DEFAULT_LOGO_SVG_DATA_URI }));
  };

  const handleCancelPreview = () => {
    setError('');
    setNotice('');
    setPreviewLogoInput(siteConfig.logoUrl);
    setForm((prev) => ({ ...prev, logoUrl: siteConfig.logoUrl }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!isSafeAssetUrl(previewLogoInput)) {
      setError('URL atau file logo tidak valid. Gunakan link https:// atau upload gambar.');
      return;
    }
    setSaving(true);
    try {
      const updatedConfig: SiteConfig = {
        ...siteConfig,
        siteName: form.siteName.trim(),
        tagline: form.tagline.trim(),
        logoUrl: previewLogoInput.trim(),
      };
      await onSaveSiteConfig(updatedConfig);
      setNotice(
        'Logo dan identitas berhasil disimpan! Logo di halaman utama, halaman login, dashboard, dan favicon browser otomatis diperbarui.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#15803D] font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* PENGATURAN LOGO + REAL-TIME PREVIEW */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0D3B36]">
              Pengaturan Logo & Sinkronisasi Otomatis
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unggah file atau masukkan link logo. Pratinjau tampil real-time sebelum disimpan ke database.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setLogoInputMode('file')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                logoInputMode === 'file'
                  ? 'bg-white text-[#0D3B36] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload File</span>
            </button>
            <button
              type="button"
              onClick={() => setLogoInputMode('url')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                logoInputMode === 'url'
                  ? 'bg-white text-[#0D3B36] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Link URL</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input Column */}
          <div className="lg:col-span-5 space-y-4">
            {logoInputMode === 'file' ? (
              <div>
                <label
                  htmlFor="logo-file-upload"
                  className="block border-2 border-dashed border-emerald-300 hover:border-[#0E5A52] rounded-2xl p-6 text-center cursor-pointer bg-emerald-50/40 transition-colors"
                >
                  <Upload className="w-8 h-8 text-[#0E5A52] mx-auto mb-2" />
                  <span className="block text-sm font-bold text-[#0D3B36]">
                    Pilih File Logo (PNG, JPG, SVG, WebP)
                  </span>
                  <span className="block text-xs text-slate-500 mt-1">
                    Otomatis dioptimalkan agar tajam di website & favicon
                  </span>
                  <input
                    id="logo-file-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            ) : (
              <div>
                <label htmlFor="logo-url-input" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Link URL Gambar Logo
                </label>
                <input
                  id="logo-url-input"
                  type="url"
                  value={previewLogoInput.startsWith('data:') ? '' : previewLogoInput}
                  onChange={(e) => handleUrlInputChange(e.target.value)}
                  placeholder={
                    previewLogoInput.startsWith('data:')
                      ? 'Logo file/ikon aktif — tempel URL baru untuk mengganti'
                      : 'https://contoh.com/logo-tpq.png'
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Ketik atau tempel URL gambar logo untuk melihat pratinjau langsung di sebelah kanan.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetLogo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Logo Default TPQ</span>
              </button>
              {hasUnsavedLogoChange && (
                <button
                  type="button"
                  onClick={handleCancelPreview}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100"
                >
                  Batalkan Pratinjau
                </button>
              )}
            </div>
          </div>

          {/* Real-time Preview Grid */}
          <div className="lg:col-span-7 bg-[#F8FBFA] border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0D3B36]">
                Preview Real-Time Sebelum Disimpan
              </span>
              {hasUnsavedLogoChange && (
                <span className="text-[11px] font-semibold text-amber-700">
                  Belum disimpan ke database
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1. Navbar Preview */}
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400">
                  1. Halaman Utama (Navbar)
                </span>
                <div className="flex items-center gap-2.5 pt-1">
                  <SiteLogo
                    logoUrl={effectivePreviewLogo}
                    alt="Preview Navbar"
                    className="w-9 h-9"
                  />
                  <div className="leading-tight min-w-0">
                    <div className="text-xs font-extrabold text-[#0D3B36] truncate">
                      {form.siteName}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{form.tagline}</div>
                  </div>
                </div>
              </div>

              {/* 2. Footer Preview */}
              <div className="bg-[#0B4B44] rounded-xl p-3 space-y-1.5 text-white">
                <span className="text-[11px] font-semibold text-emerald-200/80">
                  2. Footer Website
                </span>
                <div className="flex items-center gap-2.5 pt-1">
                  <SiteLogo
                    logoUrl={effectivePreviewLogo}
                    alt="Preview Footer"
                    className="w-9 h-9 bg-white/10 p-0.5"
                  />
                  <div className="leading-tight min-w-0">
                    <div className="text-xs font-extrabold truncate">{form.siteName}</div>
                    <div className="text-[10px] text-emerald-100/80 truncate">{form.tagline}</div>
                  </div>
                </div>
              </div>

              {/* 3. Login & Dashboard Preview */}
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400">
                  3. Halaman Login & Dashboard
                </span>
                <div className="flex items-center gap-2.5 pt-1">
                  <SiteLogo
                    logoUrl={effectivePreviewLogo}
                    alt="Preview Dashboard"
                    className="w-9 h-9 bg-slate-50 border border-slate-200 p-0.5"
                  />
                  <div className="leading-tight">
                    <div className="text-xs font-bold text-[#0D3B36]">Admin CMS</div>
                    <div className="text-[10px] text-slate-500">{form.siteName}</div>
                  </div>
                </div>
              </div>

              {/* 4. Browser Favicon Preview */}
              <div className="bg-slate-100 rounded-xl border border-slate-200 p-3 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  4. Favicon Tab Browser
                </span>
                <div className="bg-white rounded-t-lg border border-slate-200 px-2.5 py-1.5 flex items-center gap-2 max-w-[200px]">
                  <SiteLogo
                    logoUrl={effectivePreviewLogo}
                    alt="Preview Favicon"
                    className="w-4 h-4 rounded-xs"
                  />
                  <span className="text-[11px] font-medium text-slate-700 truncate">
                    {form.siteName}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* IDENTITAS LEMBAGA */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-base font-bold text-[#0D3B36] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#15803D]" />
            <span>Identitas Utama Lembaga</span>
          </h2>
          <span className="text-xs text-slate-500">
            Pengaturan alamat, kontak, sosial media & peta tersedia di menu <strong>Footer & Lokasi</strong>.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cfg-site-name" className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lembaga
            </label>
            <input
              id="cfg-site-name"
              type="text"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="cfg-tagline" className="block text-xs font-bold text-slate-700 mb-1">
              Tagline / Semboyan
            </label>
            <input
              id="cfg-tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0E5A52] hover:bg-[#0B4B44] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Logo & Identitas'}</span>
        </button>
      </div>
    </form>
  );
}
