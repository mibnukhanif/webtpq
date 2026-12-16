import React, { useState } from 'react';
import {
  LayoutDashboard,
  Image as ImageIcon,
  FileText,
  Images,
  GraduationCap,
  FileSpreadsheet,
  Sliders,
  ExternalLink,
  LogOut,
  Download,
  Menu,
  X,
  MapPin,
  Trash2,
  MessageCircle,
} from 'lucide-react';
import type {
  ArticleItem,
  FullCmsData,
  GalleryItem,
  PpdbRegistration,
  SiteConfig,
} from '../types/cms';
import { IS_PREVIEW } from '../config/appConfig';
import {
  buildContactParentWhatsAppUrl,
  exportRegistrationsToCsv,
} from '../utils/cmsLogic';
import { SiteLogo } from './SiteLogo';
import { LogoSettingsPanel } from './admin/LogoSettingsPanel';
import { FooterSettingsPanel } from './admin/FooterSettingsPanel';
import { ContentSectionsPanel } from './admin/ContentSectionsPanel';
import { ArticlesManagerPanel } from './admin/ArticlesManagerPanel';
import { GalleryManagerPanel } from './admin/GalleryManagerPanel';
import { SpreadsheetAndAuthPanel } from './admin/SpreadsheetAndAuthPanel';
import { ConfirmDeleteModal } from './admin/ConfirmDeleteModal';

type AdminTab =
  | 'overview'
  | 'logo'
  | 'footer'
  | 'content'
  | 'articles'
  | 'gallery'
  | 'ppdb'
  | 'spreadsheet';

interface AdminDashboardProps {
  cmsData: FullCmsData;
  token: string;
  username: string;
  onUpdateData: (nextData: FullCmsData) => void;
  onSaveSettings: (
    payload: Partial<
      Pick<
        FullCmsData,
        'siteConfig' | 'hero' | 'features' | 'about' | 'ppdb' | 'programs' | 'facilities'
      >
    >
  ) => Promise<void>;
  onSaveArticle: (article: Partial<ArticleItem>) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onSaveGalleryItem: (item: Partial<GalleryItem>) => Promise<void>;
  onDeleteGalleryItem: (id: string) => Promise<void>;
  onUpdatePpdbStatus: (id: string, status: PpdbRegistration['status']) => Promise<void>;
  onDeletePpdbRegistration: (id: string) => Promise<void>;
  onCredentialsUpdated: (newToken: string, newUsername: string) => void;
  onViewPublicSite: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Ringkasan', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'ppdb', label: 'Daftar PPDB', icon: <GraduationCap className="w-4 h-4" /> },
  { id: 'content', label: 'Konten Beranda', icon: <Sliders className="w-4 h-4" /> },
  { id: 'logo', label: 'Logo & Identitas', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'articles', label: 'Artikel & Blog', icon: <FileText className="w-4 h-4" /> },
  { id: 'gallery', label: 'Galeri Foto', icon: <Images className="w-4 h-4" /> },
  { id: 'footer', label: 'Footer & Lokasi', icon: <MapPin className="w-4 h-4" /> },
  { id: 'spreadsheet', label: 'Spreadsheet & Akun', icon: <FileSpreadsheet className="w-4 h-4" /> },
];

export function AdminDashboard({
  cmsData,
  token,
  username,
  onSaveSettings,
  onSaveArticle,
  onDeleteArticle,
  onSaveGalleryItem,
  onDeleteGalleryItem,
  onUpdatePpdbStatus,
  onDeletePpdbRegistration,
  onCredentialsUpdated,
  onViewPublicSite,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingDeleteReg, setPendingDeleteReg] = useState<PpdbRegistration | null>(null);
  const [deletingReg, setDeletingReg] = useState(false);

  const handleExportCsv = () => {
    const csv = exportRegistrationsToCsv(cmsData.registrations);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pendaftar-ppdb-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeNav = NAV_ITEMS.find((i) => i.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup latar menu admin"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
        />
      )}

      {/* Sidebar Desktop (Fixed) + Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 h-screen bg-[#07342F] text-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <SiteLogo
              logoUrl={cmsData.siteConfig.logoUrl}
              alt={`Logo ${cmsData.siteConfig.siteName}`}
              className="w-10 h-10 bg-white p-0.5"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">{cmsData.siteConfig.siteName}</div>
              <div className="text-[11px] text-emerald-200/80">Panel Admin CMS</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu admin"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Menu Admin CMS">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-[#1B7A43] text-white shadow-xs'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs shrink-0">
          <div className="px-2 py-1.5 rounded-lg bg-white/10 text-emerald-100">
            Login sebagai: <strong className="text-white">{username}</strong>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-white font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 font-medium hidden sm:inline">Admin CMS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-extrabold text-[#0D3B36] truncate">{activeNav?.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewPublicSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-xs font-bold text-[#0D3B36] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Lihat Website</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Total Artikel</div>
                  <div className="text-3xl font-extrabold text-[#0D3B36] mt-1 tabular-nums">
                    {cmsData.articles.length}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Foto Galeri</div>
                  <div className="text-3xl font-extrabold text-[#0D3B36] mt-1 tabular-nums">
                    {cmsData.gallery.length}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Daftar PPDB</div>
                  <div className="text-3xl font-extrabold text-[#15803D] mt-1 tabular-nums">
                    {cmsData.registrations.length}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Mode Database</div>
                  <div className="text-sm font-extrabold text-[#0E5A52] mt-2">
                    {IS_PREVIEW ? 'Preview (Lokal)' : 'Google Spreadsheet'}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0D3B36]">Aksi Cepat Pengelolaan Website</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('logo')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <ImageIcon className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Ubah Logo & Favicon</div>
                    <p className="text-xs text-slate-500">Upload file atau link dengan preview real-time.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('footer')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <MapPin className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Footer & Lokasi Maps</div>
                    <p className="text-xs text-slate-500">Atur alamat, kontak, sosmed, dan pin Google Maps.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <Sliders className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Konten Beranda</div>
                    <p className="text-xs text-slate-500">Edit Hero, Visi Misi, Program & Fasilitas TPQ.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('articles')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <FileText className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Kelola Artikel Blog</div>
                    <p className="text-xs text-slate-500">Terbitkan berita kegiatan dan prestasi santri.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <Images className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Kelola Galeri Foto</div>
                    <p className="text-xs text-slate-500">Perbarui dokumentasi foto kegiatan TPQ.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('spreadsheet')}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E5A52] text-left space-y-1 transition-colors"
                  >
                    <FileSpreadsheet className="w-5 h-5 text-[#15803D]" />
                    <div className="text-sm font-bold text-[#0D3B36]">Setup code.gs</div>
                    <p className="text-xs text-slate-500">Hubungkan ke Google Sheets & kelola akun.</p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logo' && (
            <LogoSettingsPanel
              siteConfig={cmsData.siteConfig}
              onSaveSiteConfig={async (siteConfig: SiteConfig) => {
                await onSaveSettings({ siteConfig });
              }}
            />
          )}

          {activeTab === 'footer' && (
            <FooterSettingsPanel
              siteConfig={cmsData.siteConfig}
              onSaveSiteConfig={async (siteConfig: SiteConfig) => {
                await onSaveSettings({ siteConfig });
              }}
            />
          )}

          {activeTab === 'content' && (
            <ContentSectionsPanel
              hero={cmsData.hero}
              features={cmsData.features}
              about={cmsData.about}
              ppdb={cmsData.ppdb}
              programs={cmsData.programs}
              facilities={cmsData.facilities}
              onSaveSections={async (sections) => {
                await onSaveSettings(sections);
              }}
            />
          )}

          {activeTab === 'articles' && (
            <ArticlesManagerPanel
              articles={cmsData.articles}
              onSaveArticle={onSaveArticle}
              onDeleteArticle={onDeleteArticle}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryManagerPanel
              gallery={cmsData.gallery}
              onSaveGalleryItem={onSaveGalleryItem}
              onDeleteGalleryItem={onDeleteGalleryItem}
            />
          )}

          {activeTab === 'ppdb' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0D3B36]">Daftar PPDB — Calon Santri Baru</h2>
                  <p className="text-xs text-slate-500">
                    Total {cmsData.registrations.length} calon santri tercatat. Hubungi wali santri langsung via WhatsApp atau ubah status seleksi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#0D3B36] self-start"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh CSV</span>
                </button>
              </div>

              {cmsData.registrations.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Belum ada pendaftar masuk.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 pr-4 font-semibold">Calon Santri</th>
                        <th className="py-2.5 pr-4 font-semibold">Orang Tua / WA</th>
                        <th className="py-2.5 pr-4 font-semibold">Program</th>
                        <th className="py-2.5 pr-4 font-semibold">Status</th>
                        <th className="py-2.5 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cmsData.registrations.map((reg) => {
                        const waHref = buildContactParentWhatsAppUrl(
                          reg,
                          cmsData.siteConfig.siteName
                        );
                        return (
                          <tr key={reg.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-4">
                              <div className="font-bold text-[#0D3B36]">{reg.childName}</div>
                              <div className="text-xs text-slate-500">
                                {reg.gender} · {reg.birthDate || '-'}
                              </div>
                              {reg.address && (
                                <div className="text-[11px] text-slate-400 truncate max-w-[220px]">
                                  {reg.address}
                                </div>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              <div className="font-medium text-slate-800">{reg.parentName}</div>
                              <div className="text-xs font-mono text-slate-500 tabular-nums">
                                {reg.whatsapp}
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="text-xs font-medium text-slate-700">
                                {reg.programChoice}
                              </div>
                              {reg.notes && (
                                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                  {reg.notes}
                                </div>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              <select
                                aria-label={`Ubah status ${reg.childName}`}
                                value={reg.status}
                                onChange={(e) =>
                                  onUpdatePpdbStatus(
                                    reg.id,
                                    e.target.value as PpdbRegistration['status']
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
                              >
                                <option value="Menunggu">Menunggu</option>
                                <option value="Diterima">Diterima</option>
                                <option value="Cadangan">Cadangan</option>
                              </select>
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Hubungi WhatsApp ${reg.parentName}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#15803D] hover:bg-emerald-100 whitespace-nowrap"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Hubungi WA</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteReg(reg)}
                                  aria-label={`Hapus pendaftar ${reg.childName}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <ConfirmDeleteModal
                isOpen={Boolean(pendingDeleteReg)}
                title="Hapus Data Pendaftar PPDB"
                itemName={pendingDeleteReg?.childName}
                loading={deletingReg}
                onCancel={() => setPendingDeleteReg(null)}
                onConfirm={async () => {
                  if (!pendingDeleteReg) return;
                  setDeletingReg(true);
                  try {
                    await onDeletePpdbRegistration(pendingDeleteReg.id);
                    setPendingDeleteReg(null);
                  } finally {
                    setDeletingReg(false);
                  }
                }}
              />
            </div>
          )}

          {activeTab === 'spreadsheet' && (
            <SpreadsheetAndAuthPanel
              token={token}
              currentUsername={username}
              onCredentialsUpdated={onCredentialsUpdated}
            />
          )}
        </main>
      </div>
    </div>
  );
}
