import React, { useEffect, useState } from 'react';
import { Copy, Check, Download, FileSpreadsheet, KeyRound, ShieldCheck } from 'lucide-react';
import { IS_PREVIEW, APPS_SCRIPT_URL } from '../../config/appConfig';
import { fetchCodeGsSource, updateAdminCredentials } from '../../services/cmsService';

interface SpreadsheetAndAuthPanelProps {
  token: string;
  currentUsername: string;
  onCredentialsUpdated: (newToken: string, newUsername: string) => void;
}

export function SpreadsheetAndAuthPanel({
  token,
  currentUsername,
  onCredentialsUpdated,
}: SpreadsheetAndAuthPanelProps) {
  const [codeGs, setCodeGs] = useState('');
  const [copied, setCopied] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(currentUsername);
  const [newPassword, setNewPassword] = useState('');
  const [authSaving, setAuthSaving] = useState(false);
  const [authMsg, setAuthMsg] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    fetchCodeGsSource()
      .then(setCodeGs)
      .catch(() => setCodeGs('// Lihat file google-apps-script/code.gs pada project.'));
  }, []);

  const handleCopyCode = async () => {
    if (!codeGs) return;
    await navigator.clipboard.writeText(codeGs);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    if (!codeGs) return;
    const blob = new Blob([codeGs], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'code.gs';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg('');
    setAuthError('');
    if (newUsername.trim().length < 3 || newPassword.length < 6) {
      setAuthError('Username minimal 3 karakter dan password baru minimal 6 karakter.');
      return;
    }
    setAuthSaving(true);
    try {
      const res = await updateAdminCredentials(
        token,
        currentPassword,
        newUsername.trim(),
        newPassword
      );
      onCredentialsUpdated(res.token, res.username);
      setCurrentPassword('');
      setNewPassword('');
      setAuthMsg('Username dan password admin berhasil diperbarui dengan enkripsi baru.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal memperbarui kredensial.');
    } finally {
      setAuthSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* STATUS MODE & PANDUAN SPREADSHEET */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#15803D]" />
            <div>
              <h2 className="text-base font-bold text-[#0D3B36]">
                Koneksi Database Google Spreadsheet (code.gs)
              </h2>
              <p className="text-xs text-slate-500">
                Status saat ini:{' '}
                <strong className="text-[#0E5A52]">
                  {IS_PREVIEW
                    ? 'IS_PREVIEW = true (Menggunakan Data Dummy / Store Lokal)'
                    : 'IS_PREVIEW = false (Terhubung Langsung ke Google Spreadsheet)'}
                </strong>
              </p>
            </div>
          </div>
        </div>

        <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed bg-[#F8FBFA] p-4 rounded-xl border border-slate-200">
          <li>
            Buat Google Spreadsheet baru, buka menu <strong>Extensions → Apps Script</strong>.
          </li>
          <li>
            Salin atau unduh kode <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border">code.gs</code> di bawah ini, lalu tempel ke editor Apps Script.
          </li>
          <li>
            Klik <strong>Deploy → New deployment → Web app</strong>, pilih{' '}
            <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>.
          </li>
          <li>
            Salin URL Web App hasil deploy ke variabel{' '}
            <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border">APPS_SCRIPT_URL</code>{' '}
            dan ubah <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border">IS_PREVIEW = false</code>{' '}
            di file <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border">src/config/appConfig.ts</code>.
          </li>
        </ol>

        <div className="text-xs text-slate-600">
          URL Target Spreadsheet saat ini:{' '}
          <span className="font-mono text-slate-800 break-all">{APPS_SCRIPT_URL}</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Kode Backend: google-apps-script/code.gs
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin code.gs'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E5A52] text-white text-xs font-semibold hover:bg-[#0B4B44]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh code.gs</span>
              </button>
            </div>
          </div>
          <pre className="bg-slate-900 text-emerald-100 rounded-xl p-4 text-[11px] font-mono max-h-64 overflow-auto leading-relaxed">
            {codeGs}
          </pre>
        </div>
      </div>

      {/* KEAMANAN AKUN ADMIN */}
      <form
        onSubmit={handleUpdateCredentials}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <KeyRound className="w-5 h-5 text-[#15803D]" />
          <div>
            <h2 className="text-base font-bold text-[#0D3B36]">Keamanan & Kredensial Admin</h2>
            <p className="text-xs text-slate-500">
              Password di-hash menggunakan salt acak dan algoritma kriptografi aman (scrypt / SHA-256 key stretching).
            </p>
          </div>
        </div>

        {authMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#15803D] font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{authMsg}</span>
          </div>
        )}
        {authError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {authError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password Saat Ini</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username Baru</label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password Baru</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={authSaving}
            className="px-5 py-2 rounded-xl bg-[#0E5A52] hover:bg-[#0B4B44] text-white text-xs font-bold disabled:opacity-60"
          >
            {authSaving ? 'Menyimpan...' : 'Perbarui Username & Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
