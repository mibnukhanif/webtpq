import { useEffect, useState } from 'react';
import { DEFAULT_CMS_DATA } from './constants/dummyData';
import type { FullCmsData } from './types/cms';
import {
  fetchPublicCmsData,
  restoreAdminSession,
  syncDocumentBranding,
} from './services/cmsService';
import { PublicHomePage } from './components/PublicHomePage';

export default function App() {
  const [cmsData, setCmsData] = useState<FullCmsData>(DEFAULT_CMS_DATA);

  useEffect(() => {
    fetchPublicCmsData()
      .then(({ data }) => setCmsData(data))
      .catch(() => {
        // Fallback smoothly to dummy data if network unavailable
      });
  }, []);

  useEffect(() => {
    syncDocumentBranding(cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl);
  }, [cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl]);

  const handleOpenAdmin = async () => {
    const session = await restoreAdminSession();
    if (session.authenticated && session.token) {
      window.location.assign('/dashboard.html');
      return;
    }
    window.location.assign('/login.html');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleOpenAdmin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return <PublicHomePage cmsData={cmsData} onOpenAdmin={handleOpenAdmin} />;
}
