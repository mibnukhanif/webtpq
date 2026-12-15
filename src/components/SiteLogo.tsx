import { useState, useEffect } from 'react';
import { DEFAULT_LOGO_SVG_DATA_URI } from '../constants/dummyData';
import { isSafeAssetUrl } from '../utils/cmsLogic';

interface SiteLogoProps {
  logoUrl: string;
  alt: string;
  className?: string;
}

export function SiteLogo({ logoUrl, alt, className = 'w-11 h-11' }: SiteLogoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  const effectiveSrc =
    !failed && isSafeAssetUrl(logoUrl) ? logoUrl.trim() : DEFAULT_LOGO_SVG_DATA_URI;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain shrink-0 rounded-lg ${className}`}
    />
  );
}
