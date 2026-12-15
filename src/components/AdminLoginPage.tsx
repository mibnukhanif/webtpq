import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import type { AuthStatusResponse, SiteConfig } from '../types/cms';
import { loginAdmin, setupAdminAccount } from '../services/cmsService';
import { SiteLogo } from './SiteLogo';

interface AdminLoginPageProps {
  siteConfig: SiteConfig;
  authStatus: AuthStatusResponse;
  onSuccess: (token: string, username: string) => void;
  onBackToSite: () => void;
}

export function AdminLoginPage({
  siteConfig,
  authStatus,
  onSuccess,
  onBackToSite,
}: AdminLoginPageProps) {
  const isSetupMode = !authStatus.hasAdmin;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    if (isSetupMode) {
      if (username.trim().length < 3) {
        setError('Username minimal 3 karakter.');
        return;
      }
      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak sama.');
        return;
      }
    }

    setLoading(true);
    try {
      const result = isSetupMode
        ? await setupAdminAccount(username.trim(), password)
        : await loginAdmin(username.trim(), password);
      onSuccess(result.token, result.username);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#07342F] via-[#0B4B44] to-[#15803D] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <div className="px-8 pt-8 pb-6 bg-[#F4F8F7] border-b border-slate-200/70 text-center space-y-3">
          <div className="flex justify-center">
            <SiteLogo
              logoUrl={siteConfig.logoUrl}
              alt={`Logo ${siteConfig.siteName}`}
              className="w-16 h-16 rounded-2xl shadow-md bg-white p-1.5"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0D3B36]">{siteConfig.siteName}</h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              {isSetupMode
                ? 'Aktivasi Akun Admin CMS Pertama'
                : 'Portal Manajemen Konten Admin'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          {isSetupMode && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0E5A52] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span>
                Belum ada akun admin terdaftar. Buat username dan password admin Anda sekarang.
                Kredensial dienkripsi dengan algoritma <strong>scrypt</strong> + salt acak.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-username" className="block text-xs font-bold text-slate-700 mb-1.5">
              Username Admin
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: admin_tpq"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? 'Minimal 6 karakter' : 'Masukkan password'}
                className="w-full pl-4 pr-11 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isSetupMode && (
            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Konfirmasi Password
              </label>
              <input
                id="admin-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E5A52]/30"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0E5A52] to-[#15803D] text-white font-bold text-sm shadow-md hover:brightness-105 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSetupMode ? <UserCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {loading
                ? 'Memproses...'
                : isSetupMode
                  ? 'Aktifkan Akun & Masuk'
                  : 'Masuk ke Dashboard'}
            </span>
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0E5A52] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Website Utama</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
