import { useEffect, useState } from 'react';
import { DEFAULT_CMS_DATA } from '../constants/dummyData';
import type {
  ArticleItem,
  FullCmsData,
  GalleryItem,
  PpdbRegistration,
} from '../types/cms';
import {
  deleteCmsArticle,
  deleteCmsGalleryItem,
  deletePpdbRegistration,
  fetchAdminCmsData,
  logoutAdminSession,
  restoreAdminSession,
  saveCmsArticle,
  saveCmsGalleryItem,
  saveCmsSettings,
  syncDocumentBranding,
  updatePpdbStatus,
} from '../services/cmsService';
import { AdminDashboard } from './AdminDashboard';

export function DashboardApp() {
  const [cmsData, setCmsData] = useState<FullCmsData>(DEFAULT_CMS_DATA);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const session = await restoreAdminSession();
      if (!active) return;

      if (!session.authenticated || !session.token || !session.username) {
        window.location.replace('/login.html');
        return;
      }

      try {
        const { data } = await fetchAdminCmsData(session.token);
        if (!active) return;
        setCmsData(data);
        setAdminToken(session.token);
        setAdminUsername(session.username);
        setCheckingAuth(false);
      } catch {
        if (!active) return;
        await logoutAdminSession();
        window.location.replace('/login.html');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    syncDocumentBranding(cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl);
  }, [cmsData.siteConfig.siteName, cmsData.siteConfig.logoUrl]);

  const handleLogout = async () => {
    await logoutAdminSession();
    setAdminToken(null);
    window.location.replace('/login.html');
  };

  if (checkingAuth || !adminToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#07342F] via-[#0B4B44] to-[#15803D] flex items-center justify-center p-4">
        <div className="bg-white/95 rounded-2xl px-6 py-4 shadow-xl text-sm font-bold text-[#0D3B36]">
          Memverifikasi sesi admin...
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      cmsData={cmsData}
      token={adminToken}
      username={adminUsername}
      onUpdateData={setCmsData}
      onSaveSettings={async (payload) => {
        const updated = await saveCmsSettings(adminToken, payload);
        setCmsData(updated);
      }}
      onSaveArticle={async (article: Partial<ArticleItem>) => {
        const updated = await saveCmsArticle(adminToken, article);
        setCmsData(updated);
      }}
      onDeleteArticle={async (id: string) => {
        const updated = await deleteCmsArticle(adminToken, id);
        setCmsData(updated);
      }}
      onSaveGalleryItem={async (item: Partial<GalleryItem>) => {
        const updated = await saveCmsGalleryItem(adminToken, item);
        setCmsData(updated);
      }}
      onDeleteGalleryItem={async (id: string) => {
        const updated = await deleteCmsGalleryItem(adminToken, id);
        setCmsData(updated);
      }}
      onUpdatePpdbStatus={async (id: string, status: PpdbRegistration['status']) => {
        const updated = await updatePpdbStatus(adminToken, id, status);
        setCmsData(updated);
      }}
      onDeletePpdbRegistration={async (id: string) => {
        const updated = await deletePpdbRegistration(adminToken, id);
        setCmsData(updated);
      }}
      onCredentialsUpdated={(newToken, newUsername) => {
        setAdminToken(newToken);
        setAdminUsername(newUsername);
      }}
      onViewPublicSite={() => {
        window.location.assign('/');
      }}
      onLogout={handleLogout}
    />
  );
}
