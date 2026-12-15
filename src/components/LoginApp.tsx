import { useEffect, useState } from 'react';
import { DEFAULT_CMS_DATA } from '../constants/dummyData';
import type { AuthStatusResponse, FullCmsData } from '../types/cms';
import {
  fetchAuthStatus,
  fetchPublicCmsData,
  restoreAdminSession,
  syncDocumentBranding,
} from '../services/cmsService';
import { AdminLoginPage } from './AdminLoginPage';

export function LoginApp() {
  const [cmsData, setCmsData] = useState<FullCmsData>(DEFAULT_CMS_DATA);
  const [initializing, setInitializing] = useState(true);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse>({
    hasAdmin: false,
    envOverrideActive: false,
    authenticated: false,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await restoreAdminSession();
        if (!active) return;

        if (session.authenticated && session.token) {
          window.location.replace('/dashboard.html');
          return;
        }

        const [{ data }, status] = await Promise.all([
          fetchPublicCmsData().catch(() => ({ data: DEFAULT_CMS_DATA, appsScriptUrl: '' })),
          fetchAuthStatus().catch(() => ({
            hasAdmin: false,
            envOverrideActive: false,
            authenticated: false,
          })),
        ]);

        if (!active) return;
        setCmsData(data);
        setAuthStatus(status);
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    syncDocumentBranding(cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl);
  }, [cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl]);

  const handleAuthSuccess = () => {
    window.location.replace('/dashboard.html');
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#07342F] via-[#0B4B44] to-[#15803D] flex items-center justify-center p-4">
        <div className="bg-white/95 rounded-2xl px-6 py-4 shadow-xl text-sm font-bold text-[#0D3B36]">
          Memuat Halaman Login...
        </div>
      </div>
    );
  }

  return (
    <AdminLoginPage
      siteConfig={cmsData.siteConfig}
      authStatus={authStatus}
      onSuccess={handleAuthSuccess}
      onBackToSite={() => {
        window.location.assign('/');
      }}
    />
  );
}
