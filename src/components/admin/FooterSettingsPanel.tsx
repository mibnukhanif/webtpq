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
  PanelBottom,
  Loader2,
} from 'lucide-react';
import type { SiteConfig } from '../../types/cms';
import { resolveShortGoogleMapsUrl } from '../../services/cmsService';
import {
  extractGoogleMapsIframeSrc,
  isSafeAssetUrl,
  isShortGoogleMapsUrl,
  isValidGoogleMapsHost,
  resolveGoogleMapsEmbedUrl,
  resolveGoogleMapsUrl,
} from '../../utils/cmsLogic';
import { GoogleMapsPreview } from '../GoogleMapsPreview';
import { SiteLogo } from '../SiteLogo';

interface FooterSettingsPanelProps {
  siteConfig: SiteConfig;
  onSaveSiteConfig: (updated: SiteConfig) => Promise<void>;
}

export function FooterSettingsPanel({ siteConfig, onSaveSiteConfig }: FooterSettingsPanelProps) {
  const [form, setForm] = useState<SiteConfig>(siteConfig);
  const [saving, setSaving] = useState(false);
  const [resolvingMap, setResolvingMap] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(siteConfig);
  }, [siteConfig]);

  const cleanedMapInput = extractGoogleMapsIframeSrc(form.mapUrl);
  const resolvedMapHref = resolveGoogleMapsUrl(cleanedMapInput, form.mapLabel, form.address);
  const mapEmbedCheck = resolveGoogleMapsEmbedUrl(cleanedMapInput, form.mapEmbedUrl);

  useEffect(() => {
    if (!cleanedMapInput || !isShortGoogleMapsUrl(cleanedMapInput) || form.mapEmbedUrl) {
      return;
    }
    let active = true;
    setResolvingMap(true);
    const timer = window.setTimeout(() => {
      resolveShortGoogleMapsUrl(cleanedMapInput)
        .then((res) => {
          if (!active) return;
          if (res.embedUrl) {
            setForm((prev) =>
              extractGoogleMapsIframeSrc(prev.mapUrl) === cleanedMapInput
                ? { ...prev, mapEmbedUrl: res.embedUrl || '' }
                : prev
            );
          }
        })
        .finally(() => {
          if (active) setResolvingMap(false);
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [cleanedMapInput, form.mapEmbedUrl]);

  const handleMapUrlChange = (rawValue: string) => {
    const normalized = extractGoogleMapsIframeSrc(rawValue);
    const direct = resolveGoogleMapsEmbedUrl(normalized);
    setForm((prev) => ({
      ...prev,
      mapUrl: normalized,
      mapEmbedUrl: direct.embedUrl || '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const rawMapUrl = extractGoogleMapsIframeSrc(form.mapUrl);
    if (rawMapUrl) {
      let parsedMap: URL | null = null;
      try {
        parsedMap = new URL(rawMapUrl);
      } catch {
        parsedMap = null;
      }
      if (
        !parsedMap ||
        !(isSafeAssetUrl(rawMapUrl) && /^https?:\/\//i.test(rawMapUrl)) ||
        !isValidGoogleMapsHost(parsedMap)
      ) {
        setError(
          'Link Google Maps tidak valid. Gunakan link resmi Google Maps (google.com/maps, maps.app.goo.gl, atau goo.gl/maps).'
        );
        return;
      }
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
      let nextEmbedUrl = rawMapUrl
        ? resolveGoogleMapsEmbedUrl(rawMapUrl, form.mapEmbedUrl).embedUrl || ''
        : '';

      if (rawMapUrl && !nextEmbedUrl && isShortGoogleMapsUrl(rawMapUrl)) {
        const expanded = await resolveShortGoogleMapsUrl(rawMapUrl);
        if (expanded.embedUrl) {
          nextEmbedUrl = expanded.embedUrl;
        }
      }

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
        mapEmbedUrl: nextEmbedUrl,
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
                Link Google Maps (Link Bagikan, Link Pendek, atau Embed URL)
              </label>
              <input
                id="ftr-map-url"
                type="text"
                value={form.mapUrl}
                onChange={(e) => handleMapUrlChange(e.target.value)}
                placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps/place/..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                {resolvingMap ? (
                  <span className="inline-flex items-center gap-1 text-[#0E5A52] font-medium">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Mengonversi link pendek Google Maps ke preview embed...
                  </span>
                ) : cleanedMapInput && mapEmbedCheck.embedUrl ? (
                  <span className="text-[#15803D] font-medium">
                    Link Google Maps valid dan siap ditampilkan di preview peta footer.
                  </span>
                ) : cleanedMapInput && !mapEmbedCheck.isValidInput ? (
                  <span className="text-red-600 font-medium">
                    Link tidak dikenali sebagai tautan resmi Google Maps.
                  </span>
                ) : (
                  <span className="text-slate-500">
                    Mendukung link Bagikan (Share), link pendek maps.app.goo.gl, URL koordinat, maupun kode embed Google Maps.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Live Google Maps Embed Preview */}
          <div className="lg:col-span-5 bg-[#0B4B44] rounded-2xl p-4 text-white space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Preview Google Maps Asli (Footer)</span>
              <span className="text-[11px] text-emerald-200/80">Geser & zoom aktif</span>
            </div>
            <GoogleMapsPreview
              mapUrl={form.mapUrl}
              mapEmbedUrl={form.mapEmbedUrl}
              mapLabel={form.mapLabel}
              address={form.address}
              siteName={form.siteName}
              heightClass="h-36"
            />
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
