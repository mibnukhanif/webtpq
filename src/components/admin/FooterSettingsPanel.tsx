import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Share2,
  Save,
  CheckCircle2,
  ExternalLink,
  Maximize2,
  PanelBottom,
} from 'lucide-react';
import type { SiteConfig } from '../../types/cms';
import { isSafeAssetUrl, resolveGoogleMapsUrl } from '../../utils/cmsLogic';
import { SiteLogo } from '../SiteLogo';

interface FooterSettingsPanelProps {
  siteConfig: SiteConfig;
  onSaveSiteConfig: (updated: SiteConfig) => Promise<void>;
}

export function FooterSettingsPanel({ siteConfig, onSaveSiteConfig }: FooterSettingsPanelProps) {
  const [form, setForm] = useState<SiteConfig>(siteConfig);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(siteConfig);
  }, [siteConfig]);

  const resolvedMapHref = resolveGoogleMapsUrl(form.mapUrl, form.mapLabel, form.address);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const rawMapUrl = (form.mapUrl || '').trim();
    if (rawMapUrl && !(isSafeAssetUrl(rawMapUrl) && /^https?:\/\//i.test(rawMapUrl))) {
      setError('Link Google Maps harus berupa URL valid (diawali https:// atau http://).');
      return;
    }

    const socialEntries = Object.entries(form.socialLinks) as [
      keyof SiteConfig['socialLinks'],
      string,
    ][];
    for (const [key, val] of socialEntries) {
      const trimmed = val.trim();
      if (trimmed && !isSafeAssetUrl(trimmed)) {
        setError(`Tautan media sosial ${key} tidak valid. Gunakan URL diawali https://.`);
        return;
      }
    }

    setSaving(true);
    try {
      const updatedConfig: SiteConfig = {
        ...siteConfig,
        shortAddress: form.shortAddress.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        website: form.website.trim(),
        mapLabel: form.mapLabel.trim(),
        mapUrl: rawMapUrl,
        copyrightText: form.copyrightText.trim(),
        socialLinks: {
          facebook: form.socialLinks.facebook.trim(),
          instagram: form.socialLinks.instagram.trim(),
          youtube: form.socialLinks.youtube.trim(),
          tiktok: form.socialLinks.tiktok.trim(),
        },
      };
      await onSaveSiteConfig(updatedConfig);
      setNotice('Pengaturan footer, kontak, media sosial, dan lokasi Google Maps berhasil disimpan!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan footer.');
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

      {/* 1. PENGATURAN LOKASI & GOOGLE MAPS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0D3B36] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#15803D]" />
              <span>1. Pengaturan Lokasi TPQ & Google Maps</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur label pin lokasi serta link Google Maps tujuan saat ikon perbesar pada peta footer diklik.
            </p>
          </div>
          <a
            href={resolvedMapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0E5A52] text-xs font-bold text-[#0D3B36] self-start shrink-0 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Uji Buka Google Maps</span>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label htmlFor="ftr-map-label" className="block text-xs font-bold text-slate-700 mb-1">
                Label Pin Peta Lokasi TPQ
              </label>
              <input
                id="ftr-map-label"
                type="text"
                value={form.mapLabel}
                onChange={(e) => setForm({ ...form, mapLabel: e.target.value })}
                placeholder="Contoh: TPQ Nurul Hikmah"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="ftr-map-url" className="block text-xs font-bold text-slate-700 mb-1">
                Link Google Maps (Dibuka saat ikon perbesar diklik)
              </label>
              <input
                id="ftr-map-url"
                type="url"
                value={form.mapUrl}
                onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps/..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Jika dikosongkan, sistem otomatis mengarahkan pencarian Google Maps berdasarkan label dan alamat TPQ.
              </p>
            </div>
          </div>

          {/* Live Mini-Map Preview */}
          <div className="lg:col-span-5 bg-[#0B4B44] rounded-2xl p-4 text-white space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Preview Widget Lokasi TPQ (Footer)</span>
              <span className="text-[11px] text-emerald-200/80">Klik ikon perbesar</span>
            </div>
            <div className="relative rounded-xl overflow-hidden bg-[#D9ECE7] h-28 border border-white/20 p-2.5 flex items-center justify-center">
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
                <span className="truncate max-w-[150px]">{form.mapLabel || form.siteName}</span>
              </div>
              <a
                href={resolvedMapHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Preview buka lokasi TPQ di Google Maps"
                title="Buka di Google Maps"
                className="absolute top-2 right-2 z-10 w-7 h-7 rounded bg-white/95 text-slate-700 flex items-center justify-center hover:bg-white shadow-xs transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ALAMAT, KONTAK & COPYRIGHT FOOTER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0D3B36] border-b border-slate-100 pb-3 flex items-center gap-2">
          <PanelBottom className="w-4 h-4 text-[#15803D]" />
          <span>2. Informasi Alamat, Kontak & Copyright Footer</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ftr-full-addr" className="block text-xs font-bold text-slate-700 mb-1">
              Alamat Lengkap (Kolom Alamat Footer)
            </label>
            <input
              id="ftr-full-addr"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-short-addr" className="block text-xs font-bold text-slate-700 mb-1">
              Alamat Singkat (Top Bar Atas)
            </label>
            <input
              id="ftr-short-addr"
              type="text"
              value={form.shortAddress}
              onChange={(e) => setForm({ ...form, shortAddress: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-phone" className="block text-xs font-bold text-slate-700 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Nomor Telepon (Tampil di Header & Footer)</span>
              </span>
            </label>
            <input
              id="ftr-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-whatsapp" className="block text-xs font-bold text-slate-700 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Nomor WhatsApp Admin (Tujuan Formulir PPDB)</span>
              </span>
            </label>
            <input
              id="ftr-whatsapp"
              type="tel"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="081234567890"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-email" className="block text-xs font-bold text-slate-700 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Email Resmi</span>
              </span>
            </label>
            <input
              id="ftr-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-website" className="block text-xs font-bold text-slate-700 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Domain Website</span>
              </span>
            </label>
            <input
              id="ftr-website"
              type="text"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-copyright" className="block text-xs font-bold text-slate-700 mb-1">
              Teks Copyright Footer
            </label>
            <input
              id="ftr-copyright"
              type="text"
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* 3. MEDIA SOSIAL */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0D3B36] border-b border-slate-100 pb-3 flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[#15803D]" />
          <span>3. Tautan Media Sosial (Top Bar & Footer)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ftr-soc-fb" className="block text-xs font-bold text-slate-700 mb-1">
              Link Facebook
            </label>
            <input
              id="ftr-soc-fb"
              type="url"
              value={form.socialLinks.facebook}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, facebook: e.target.value } })
              }
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-soc-ig" className="block text-xs font-bold text-slate-700 mb-1">
              Link Instagram
            </label>
            <input
              id="ftr-soc-ig"
              type="url"
              value={form.socialLinks.instagram}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })
              }
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-soc-yt" className="block text-xs font-bold text-slate-700 mb-1">
              Link YouTube
            </label>
            <input
              id="ftr-soc-yt"
              type="url"
              value={form.socialLinks.youtube}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, youtube: e.target.value } })
              }
              placeholder="https://youtube.com/..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="ftr-soc-tt" className="block text-xs font-bold text-slate-700 mb-1">
              Link TikTok
            </label>
            <input
              id="ftr-soc-tt"
              type="url"
              value={form.socialLinks.tiktok}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, tiktok: e.target.value } })
              }
              placeholder="https://tiktok.com/@..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Preview Footer Brand Card */}
      <div className="bg-[#0B4B44] rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <SiteLogo
            logoUrl={form.logoUrl}
            alt={`Logo ${form.siteName}`}
            className="w-11 h-11 bg-white/10 p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-extrabold truncate">{form.siteName}</div>
            <div className="text-xs text-emerald-100/80 truncate">{form.address}</div>
            <div className="text-[11px] text-emerald-200/75 truncate">{form.copyrightText}</div>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0D3B36] font-extrabold text-sm shadow-sm transition-colors disabled:opacity-60 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Footer'}</span>
        </button>
      </div>
    </form>
  );
}
