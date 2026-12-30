import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  Check,
  Edit3,
  Hand,
  HelpCircle,
  Layers,
  Save,
  UserCheck,
  X,
} from 'lucide-react';
import { ADDIE_STAGES } from '../data/curriculum';
import { LIMITS, ThesisProfileSettings } from '../types';

interface GuideAndProfileViewProps {
  profile: ThesisProfileSettings;
  isAdmin: boolean;
  totalModules: number;
  handSensorEnabled: boolean;
  onToggleHandSensor: () => void;
  onSaveProfile: (next: ThesisProfileSettings) => Promise<void>;
}

type GuideTab = 'petunjuk' | 'addie' | 'profil' | 'pustaka';

export const GuideAndProfileView: React.FC<GuideAndProfileViewProps> = ({
  profile,
  isAdmin,
  totalModules,
  handSensorEnabled,
  onToggleHandSensor,
  onSaveProfile,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('petunjuk');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ThesisProfileSettings>(profile);
  const [outcomesText, setOutcomesText] = useState('');
  const [referencesText, setReferencesText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(profile);
    setOutcomesText(profile.learningOutcomes.join('\n'));
    setReferencesText(profile.references.join('\n'));
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        ...draft,
        learningOutcomes: outcomesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, LIMITS.MAX_LEARNING_OUTCOMES),
        references: referencesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, LIMITS.MAX_REFERENCES),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F172A] dark:text-slate-100">
            Panduan &amp; Info Penelitian
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
            Cara memakai aplikasi, sensor tangan opsional, tahapan ADDIE, profil peneliti, dan daftar pustaka.
          </p>
        </div>

        <div className="overflow-x-auto max-w-full">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl whitespace-nowrap">
            {(
              [
                { id: 'petunjuk', label: 'Petunjuk & Sensor' },
                { id: 'addie', label: 'Tujuan & ADDIE' },
                { id: 'profil', label: 'Profil Peneliti' },
                { id: 'pustaka', label: 'Daftar Pustaka' },
              ] as { id: GuideTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'petunjuk' && (
        <div className="space-y-6 animate-fade-in">
          {/* Opt-in Hand Tracking Sensor Card */}
          <div className="card-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                <Hand className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
                  Mode Sensor Tangan (Opsional)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Gunakan gerakan jari telunjuk untuk menggeser kursor dan cubit ibu jari–telunjuk untuk mengeklik tombol tanpa menyentuh layar. Fitur ini <strong>mati secara bawaan</strong> dan memerlukan izin kamera.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleHandSensor}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                handSensorEnabled
                  ? 'bg-red-700 text-white hover:bg-red-800'
                  : 'bg-[#0284C7] dark:bg-[#0EA5E9] text-white hover:bg-sky-700 dark:hover:bg-sky-400'
              }`}
            >
              {handSensorEnabled ? 'Matikan Sensor Tangan' : 'Aktifkan Sensor Tangan'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-surface rounded-2xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" />
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                  Petunjuk untuk Siswa
                </h2>
              </div>
              <ol className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {[
                  'Lengkapi Nama Lengkap dan Kelas (VII.1–IX.8) di Beranda, atau masuk dengan akun Google agar nilai dan peringkatmu tersimpan.',
                  'Buka menu Evaluasi lalu kerjakan Tes Awal (Pre-Test) dulu sebelum belajar materi.',
                  `Pelajari Bab 01 sampai Bab 0${totalModules} berurutan. Coba semua simulator interaktif di setiap bab.`,
                  'Kerjakan kuis di akhir tiap bab. Tekan tombol Tanya Guru di pojok kanan bawah jika ada yang bingung.',
                  'Setelah semua bab selesai, kerjakan Tes Akhir (Post-Test) untuk melihat kenaikan nilaimu dan peringkat kelas.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="card-surface rounded-2xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                  Petunjuk untuk Guru &amp; Peneliti
                </h2>
              </div>
              <ol className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {[
                  'Masuk ke Portal Admin / Guru melalui tautan ?portal=admin dengan akun Google peneliti terdaftar.',
                  'Kelola materi 6 bab di menu Kelola Materi dan ubah/tambah soal di menu Kelola Soal.',
                  'Balas pertanyaan siswa dan pantau diskusi kelas di menu Pesan & Diskusi.',
                  'Lihat rata-rata Tes Awal, Tes Akhir, dan N-Gain di menu Ringkasan dan Rekap Nilai.',
                  'Klik Unduh CSV untuk mengunduh file Excel Indonesia (pemisah titik koma sep=;) siap olah.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'addie' && (
        <div className="space-y-6 animate-fade-in">
          <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
              Tujuan &amp; Capaian Pembelajaran
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Target sasaran: {profile.targetLevel}
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 pt-2">
              {profile.learningOutcomes.map((cp, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed max-w-[72ch]">{cp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                  Model Pengembangan ADDIE
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tahapan perancangan media pembelajaran pada penelitian ini
                </p>
              </div>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-8 left-10 right-10 h-px bg-slate-200 dark:bg-slate-700"
              />
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {ADDIE_STAGES.map((stage) => (
                  <div
                    key={stage.phase}
                    className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 flex flex-col justify-between gap-3 hover:border-sky-300 dark:hover:border-[#38BDF8] transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2.5 mb-3">
                        <span className="relative z-10 w-8 h-8 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {stage.code}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">{stage.phase}</p>
                          <p className="text-[11px] text-[#0284C7] dark:text-[#38BDF8] font-semibold truncate">{stage.indoTitle}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{stage.summary}</p>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                      <strong className="text-slate-700 dark:text-slate-200">Output:</strong> {stage.deliverable}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profil' && (
        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                Identitas Produk Skripsi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {profile.targetLevel} · Tahun {profile.researchYear}
              </p>
            </div>
            {isAdmin && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Ubah Informasi Skripsi
              </button>
            )}
          </div>

          {!editing ? (
            <div className="space-y-8">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Judul Skripsi</p>
                <p className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-slate-100 leading-snug max-w-4xl">
                  {profile.thesisTitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Peneliti</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.researcherName}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-mono">{profile.studentId}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Program Studi &amp; Fakultas</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.studyProgram}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{profile.faculty}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Lokasi / Institusi</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.institution}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Tahun {profile.researchYear}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Dosen Pembimbing I</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.advisorOne}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Dosen Pembimbing II</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.advisorTwo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Jenjang Sasaran</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{profile.targetLevel}</p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Judul Skripsi</label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.THESIS_TITLE_MAX}
                  value={draft.thesisTitle}
                  onChange={(e) => setDraft({ ...draft, thesisTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Nama Peneliti</label>
                  <input
                    type="text"
                    maxLength={LIMITS.RESEARCHER_NAME_MAX}
                    value={draft.researcherName}
                    onChange={(e) => setDraft({ ...draft, researcherName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">NIM / NPM</label>
                  <input
                    type="text"
                    maxLength={LIMITS.STUDENT_ID_MAX}
                    value={draft.studentId}
                    onChange={(e) => setDraft({ ...draft, studentId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Capaian Pembelajaran (1 poin per baris)
                </label>
                <textarea
                  rows={4}
                  value={outcomesText}
                  onChange={(e) => setOutcomesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Daftar Pustaka (1 referensi per baris)
                </label>
                <textarea
                  rows={5}
                  value={referencesText}
                  onChange={(e) => setReferencesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {activeTab === 'pustaka' && (
        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <BookMarked className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" />
              <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                Daftar Pustaka
              </h2>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('profil');
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:text-sky-800 dark:hover:text-sky-300 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Referensi
              </button>
            )}
          </div>
          <ul className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-[78ch]">
            {profile.references.map((ref, idx) => (
              <li
                key={idx}
                className="pl-6 -indent-6 border-b border-slate-100 dark:border-slate-800 last:border-b-0 pb-3.5 last:pb-0"
              >
                {ref}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
