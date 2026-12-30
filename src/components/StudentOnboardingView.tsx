import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  LogOut,
  UserRound,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/curriculum';
import { LIMITS } from '../types';
import { KELAS_GROUPS, normalizeKelas, SCHOOL_NAME } from '../utils/kelasUtils';
import { ThemeToggle } from './ThemeToggle';

interface StudentOnboardingViewProps {
  displayName: string;
  classNameValue: string;
  userEmail: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onCompleteProfile: (name: string, className: string) => Promise<void>;
  onLogout: () => void;
}

export const StudentOnboardingView: React.FC<StudentOnboardingViewProps> = ({
  displayName,
  classNameValue,
  userEmail,
  isDark,
  onToggleTheme,
  onCompleteProfile,
  onLogout,
}) => {
  const initialName =
    displayName && displayName.trim().toLowerCase() !== 'siswa' ? displayName : '';
  const initialClass = normalizeKelas(classNameValue || '');

  const [nameInput, setNameInput] = useState(initialName);
  const [classInput, setClassInput] = useState(initialClass);
  const [activeGrade, setActiveGrade] = useState<string>(() => {
    const found = KELAS_GROUPS.find((g) => g.classes.includes(initialClass));
    return found ? found.grade : 'VII';
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [imgError, setImgError] = useState(false);

  const normalizedClass = useMemo(() => normalizeKelas(classInput), [classInput]);
  const selectedGroup = KELAS_GROUPS.find((g) => g.grade === activeGrade) || KELAS_GROUPS[0];
  const isReady = nameInput.trim().length >= 2 && normalizedClass.length >= 2;
  const firstName = nameInput.trim().split(' ')[0] || 'Teman';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim();
    const cleanedClass = normalizeKelas(classInput);

    if (cleanedName.length < 2) {
      setErrorMsg('Tuliskan nama lengkapmu minimal 2 huruf agar guru mudah mengenalimu.');
      return;
    }
    if (!cleanedClass) {
      setErrorMsg('Pilih atau ketik kelasmu terlebih dahulu sebelum masuk ke dashboard.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      await onCompleteProfile(cleanedName, cleanedClass);
    } catch {
      setErrorMsg('Profil belum berhasil disimpan. Coba tekan tombol lagi ya.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas-grid flex flex-col">
      {/* Minimal focused top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
              AlgoLoka
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
              {SCHOOL_NAME}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onLogout}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex items-center justify-center animate-fade-up">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Friendly Welcome & Illustration */}
          <section className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#0284C7] dark:text-sky-400">
                Pendaftaran Berhasil · Satu Langkah Lagi
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.15] text-balance">
                Selamat Datang, {firstName}!
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Lengkapi nama lengkap dan kelasmu dulu supaya hasil belajar, nilai tes, dan diskusi kelasmu tersimpan dengan rapi.
              </p>
            </div>

            {!imgError && (
              <div className="illustration-plate rounded-3xl aspect-[16/9] p-1 sm:p-2 flex items-center justify-center max-w-md lg:max-w-none">
                <img
                  src={HERO_IMAGE}
                  alt="Ilustrasi guru dan siswa SMP Indonesia menyambut di AlgoLoka"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="illustration-img w-full h-full object-contain"
                />
              </div>
            )}

            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Otomatis masuk ke ruang diskusi sesuai kelasmu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Nilai Pre-Test, kuis, dan Post-Test langsung terdata</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Kamu tetap bisa mengubah profil kapan saja dari menu akun</span>
              </li>
            </ul>
          </section>

          {/* Right: Focused Profile Completion Form */}
          <section className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="card-surface rounded-3xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/35 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                      Lengkapi Profil Siswa
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {userEmail}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Wajib diisi
                </span>
              </div>

              {/* Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="onboarding-name-input"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  Nama Lengkap
                </label>
                <input
                  id="onboarding-name-input"
                  type="text"
                  maxLength={LIMITS.DISPLAY_NAME_MAX}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Contoh: Nadia Putri Rahmawati"
                  autoComplete="name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0284C7] outline-none"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gunakan nama aslimu seperti di absensi kelas.
                </p>
              </div>

              {/* Pilih Kelas */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="onboarding-class-input"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
                  >
                    Pilih Kelasmu
                  </label>
                  {normalizedClass && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      Terpilih: {normalizedClass}
                    </span>
                  )}
                </div>

                {/* Grade segmented tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                  {KELAS_GROUPS.map((group) => (
                    <button
                      key={group.grade}
                      type="button"
                      onClick={() => setActiveGrade(group.grade)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        activeGrade === group.grade
                          ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>

                {/* Class buttons for active grade */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {selectedGroup.classes.map((cls) => {
                    const selected = normalizedClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => {
                          setClassInput(cls);
                          if (errorMsg) setErrorMsg('');
                        }}
                        className={`btn-press py-2.5 px-2 rounded-xl border font-mono text-xs font-bold cursor-pointer ${
                          selected
                            ? 'bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0284C7] dark:border-sky-500 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-500'
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>

                {/* Optional manual input for edge cases */}
                <div>
                  <input
                    id="onboarding-class-input"
                    type="text"
                    maxLength={LIMITS.CLASS_NAME_MAX}
                    value={classInput}
                    onChange={(e) => {
                      setClassInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Atau ketik kelas manual (contoh: VIII.2)"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0284C7] outline-none"
                  />
                </div>
              </div>

              {/* Live identity preview */}
              <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/60 px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Pratinjau di Dashboard &amp; Peringkat
                  </p>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white truncate mt-0.5">
                    {nameInput.trim() || 'Nama Lengkap Kamu'}
                    {normalizedClass ? ` · Kelas ${normalizedClass}` : ' · Belum pilih kelas'}
                  </p>
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={saving || !isReady}
                  className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>{saving ? 'Menyimpan...' : 'Simpan & Masuk ke Dashboard'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};
