import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Cloud, Save, X } from 'lucide-react';
import { LIMITS } from '../types';
import { KELAS_GROUPS, normalizeKelas, SCHOOL_NAME } from '../utils/kelasUtils';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  displayName: string;
  classNameValue: string;
  userEmail: string | null;
  onSaveIdentity: (name: string, className: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  displayName,
  classNameValue,
  userEmail,
  onSaveIdentity,
  onGoogleLogin,
}) => {
  const [nameInput, setNameInput] = useState(displayName);
  const [classInput, setClassInput] = useState(classNameValue);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNameInput(displayName === 'Siswa' ? '' : displayName);
      setClassInput(classNameValue);
      setErrorMsg('');
    }
  }, [isOpen, displayName, classNameValue]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedClass = normalizeKelas(classInput);
    if (!trimmedName) {
      setErrorMsg('Nama lengkap wajib diisi agar hasil belajar tercatat rapi.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      await onSaveIdentity(trimmedName, trimmedClass);
      onClose();
    } catch {
      setErrorMsg('Gagal menyimpan profil. Silakan coba beberapa saat lagi.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="identity-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-pop"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2
              id="identity-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {userEmail ? 'Profil Siswa & Kelas' : 'Isi Nama & Kelasmu'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{SCHOOL_NAME}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {!userEmail && (
            <div className="bg-sky-50/80 dark:bg-sky-900/25 border border-sky-200 dark:border-sky-800/70 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Cloud className="w-5 h-5 text-[#0284C7] dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Simpan Nilai Secara Online
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Masuk dengan Google supaya nilaimu tersimpan aman dan masuk ke Peringkat Kelas.
                  </p>
                  <button
                    type="button"
                    onClick={onGoogleLogin}
                    className="mt-3 px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
                  >
                    Masuk dengan Google
                  </button>
                </div>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="student-name-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="student-name-input"
              type="text"
              maxLength={LIMITS.DISPLAY_NAME_MAX}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Contoh: Nadia Putri Rahmawati"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0284C7] outline-none"
            />
          </div>

          <div className="space-y-3">
            <label
              htmlFor="student-class-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Pilih Kelas
            </label>
            <input
              id="student-class-input"
              type="text"
              maxLength={LIMITS.CLASS_NAME_MAX}
              value={classInput}
              onChange={(e) => setClassInput(e.target.value)}
              placeholder="Klik tombol kelas di bawah atau ketik"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0284C7] outline-none"
            />
            <div className="space-y-2.5 pt-1">
              {KELAS_GROUPS.map((group) => (
                <div key={group.grade} className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.classes.map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setClassInput(cls)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer border ${
                          normalizeKelas(classInput) === cls
                            ? 'bg-[#0284C7] text-white border-[#0284C7]'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
