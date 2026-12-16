import { useEffect, useState } from 'react';
import { Loader2, MapPin, Maximize2 } from 'lucide-react';
import { resolveShortGoogleMapsUrl } from '../services/cmsService';
import {
  extractGoogleMapsIframeSrc,
  resolveGoogleMapsEmbedUrl,
  resolveGoogleMapsUrl,
} from '../utils/cmsLogic';

interface GoogleMapsPreviewProps {
  mapUrl?: string;
  mapEmbedUrl?: string;
  mapLabel: string;
  address: string;
  siteName: string;
  heightClass?: string;
}

const shortLinkEmbedCache = new Map<string, string | null>();

export function GoogleMapsPreview({
  mapUrl,
  mapEmbedUrl,
  mapLabel,
  address,
  siteName,
  heightClass = 'h-28',
}: GoogleMapsPreviewProps) {
  const cleanedMapUrl = extractGoogleMapsIframeSrc(mapUrl);
  const directResolution = resolveGoogleMapsEmbedUrl(cleanedMapUrl, mapEmbedUrl);
  const openMapsHref = resolveGoogleMapsUrl(cleanedMapUrl, mapLabel, address);

  const [resolvedShortState, setResolvedShortState] = useState<{
    sourceUrl: string;
    embedUrl: string | null;
    resolving: boolean;
  }>({
    sourceUrl: '',
    embedUrl: null,
    resolving: false,
  });

  const [iframeState, setIframeState] = useState<{
    url: string;
    loaded: boolean;
    errored: boolean;
  }>({
    url: '',
    loaded: false,
    errored: false,
  });

  useEffect(() => {
    if (!directResolution.isShortLink || directResolution.embedUrl || !cleanedMapUrl) {
      return;
    }

    if (shortLinkEmbedCache.has(cleanedMapUrl)) {
      setResolvedShortState({
        sourceUrl: cleanedMapUrl,
        embedUrl: shortLinkEmbedCache.get(cleanedMapUrl) || null,
        resolving: false,
      });
      return;
    }

    let active = true;
    setResolvedShortState({
      sourceUrl: cleanedMapUrl,
      embedUrl: null,
      resolving: true,
    });

    resolveShortGoogleMapsUrl(cleanedMapUrl)
      .then((res) => {
        if (!active) return;
        const verified = res.embedUrl
          ? resolveGoogleMapsEmbedUrl(res.resolvedUrl || cleanedMapUrl, res.embedUrl).embedUrl
          : resolveGoogleMapsEmbedUrl(res.resolvedUrl).embedUrl;
        shortLinkEmbedCache.set(cleanedMapUrl, verified);
        setResolvedShortState({
          sourceUrl: cleanedMapUrl,
          embedUrl: verified,
          resolving: false,
        });
      })
      .catch(() => {
        if (!active) return;
        shortLinkEmbedCache.set(cleanedMapUrl, null);
        setResolvedShortState({
          sourceUrl: cleanedMapUrl,
          embedUrl: null,
          resolving: false,
        });
      });

    return () => {
      active = false;
    };
  }, [cleanedMapUrl, directResolution.embedUrl, directResolution.isShortLink]);

  const activeShortEmbed =
    resolvedShortState.sourceUrl === cleanedMapUrl ? resolvedShortState.embedUrl : null;
  const isResolvingShort =
    directResolution.isShortLink &&
    !directResolution.embedUrl &&
    (resolvedShortState.sourceUrl !== cleanedMapUrl || resolvedShortState.resolving);

  const effectiveEmbedUrl = directResolution.embedUrl || activeShortEmbed;
  const isCurrentLoaded =
    Boolean(effectiveEmbedUrl) &&
    iframeState.url === effectiveEmbedUrl &&
    iframeState.loaded;
  const isCurrentErrored =
    Boolean(effectiveEmbedUrl) &&
    iframeState.url === effectiveEmbedUrl &&
    iframeState.errored;

  const displayLabel = (mapLabel || siteName || 'Lokasi TPQ').trim();

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-white/20 bg-[#083B35]/90`}
    >
      {effectiveEmbedUrl && !isCurrentErrored ? (
        <>
          <iframe
            key={effectiveEmbedUrl}
            src={effectiveEmbedUrl}
            title={`Peta Lokasi ${displayLabel}`}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            onLoad={() =>
              setIframeState({ url: effectiveEmbedUrl, loaded: true, errored: false })
            }
            onError={() =>
              setIframeState({ url: effectiveEmbedUrl, loaded: false, errored: true })
            }
            className="w-full h-full border-0 block bg-[#E5EFEA]"
          />
          {!isCurrentLoaded && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#083B35]/65 text-emerald-100 text-[11px] font-medium gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>Memuat peta...</span>
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full px-3 py-2.5 flex flex-col items-center justify-center text-center gap-1.5 bg-[#083B35]/95 text-emerald-50">
          {isResolvingShort ? (
            <>
              <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
              <span className="text-[11px] font-medium text-emerald-100/90">
                Memuat lokasi Google Maps...
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-xs font-bold text-white max-w-full">
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{displayLabel}</span>
              </div>
              <p className="text-[10px] leading-snug text-emerald-100/80 max-w-[92%]">
                {isCurrentErrored
                  ? 'Preview peta gagal dimuat.'
                  : !cleanedMapUrl
                    ? 'Link Google Maps belum diatur.'
                    : directResolution.isShortLink
                      ? 'Preview link pendek belum tersedia.'
                      : 'Link Google Maps tidak valid untuk preview.'}
              </p>
              <a
                href={openMapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-[10px] font-semibold text-white transition-colors"
              >
                <span>Buka Google Maps</span>
              </a>
            </>
          )}
        </div>
      )}

      {effectiveEmbedUrl && !isCurrentErrored && (
        <a
          href={openMapsHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Buka lokasi TPQ di Google Maps"
          title="Buka di Google Maps"
          className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded bg-white/95 text-slate-700 flex items-center justify-center hover:bg-white shadow-sm border border-slate-200/80 transition-colors"
        >
          <Maximize2 className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}
