import React, { useCallback, useEffect, useState } from 'react';
import { Award, Cloud, Medal, RefreshCw, Trophy, Users } from 'lucide-react';
import { fetchLeaderboard } from '../lib/storage';
import { LeaderboardEntry, StudentProgressState } from '../types';
import { SCHOOL_NAME } from '../utils/kelasUtils';

interface LeaderboardViewProps {
  progress: StudentProgressState;
  totalModules: number;
  isSignedIn: boolean;
  onLogin: () => void;
  onOpenAccountModal: () => void;
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  progress,
  totalModules,
  isSignedIn,
  onLogin,
  onOpenAccountModal,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadRanking = useCallback(async () => {
    if (!isSignedIn || !progress.className) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchLeaderboard(progress.className, false);
      setEntries(data);
    } catch {
      setErrorMsg('Peringkat kelas belum dapat dimuat saat ini. Coba beberapa saat lagi.');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, progress.className]);

  useEffect(() => {
    void loadRanking();
  }, [loadRanking]);

  const myRankIndex = entries.findIndex((e) => e.uid === progress.uid);
  const topThree = entries.slice(0, 3);

  return (
    <div className="space-y-8 pb-16 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
            Peringkat Kelas
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
            Lihat posisimu dibandingkan teman satu kelas di {SCHOOL_NAME}.
          </p>
        </div>

        {isSignedIn && progress.className && (
          <button
            type="button"
            onClick={() => void loadRanking()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Segarkan
          </button>
        )}
      </div>

      {!isSignedIn ? (
        <div className="card-surface rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-sky-400 flex items-center justify-center mx-auto">
            <Cloud className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
            Masuk untuk Melihat Peringkat
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Peringkat disinkronkan secara online agar bisa dibandingkan dengan teman sekelasmu.
          </p>
          <button
            type="button"
            onClick={onLogin}
            className="px-6 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
          >
            Masuk dengan Google
          </button>
        </div>
      ) : !progress.className ? (
        <div className="card-surface rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
            Pilih Kelasmu Terlebih Dahulu
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Pilih kelas (misalnya VII.1, VIII.2, atau IX.1) agar peringkat hanya menampilkan teman satu kelasmu.
          </p>
          <button
            type="button"
            onClick={onOpenAccountModal}
            className="px-6 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
          >
            Pilih Nama &amp; Kelas
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-surface rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Kelas Aktif
              </p>
              <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                Kelas {progress.className}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {entries.length} peserta tercatat
              </p>
            </div>
            <div className="card-surface rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Posisi Kamu
              </p>
              <p className="font-display text-2xl font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
                {myRankIndex >= 0 ? `#${myRankIndex + 1}` : '-'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {myRankIndex >= 0 ? `Dari ${entries.length} siswa sekelas` : 'Kerjakan kuis untuk tampil'}
              </p>
            </div>
            <div className="card-surface rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Bab Selesai
              </p>
              <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {progress.completedModules.length}/{totalModules}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Tiap bab selesai bernilai +20 poin
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {topThree.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
              {topThree.map((entry, idx) => {
                const isMe = entry.uid === progress.uid;
                const Icon = idx === 0 ? Trophy : idx === 1 ? Medal : Award;
                const cardTheme =
                  idx === 0
                    ? 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/70 text-amber-950 dark:text-amber-100 md:pb-8'
                    : idx === 1
                    ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                    : 'bg-orange-50/60 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800/70 text-orange-950 dark:text-orange-100';
                const avatarTheme =
                  idx === 0
                    ? 'bg-amber-100 dark:bg-amber-800/60 text-amber-800 dark:text-amber-100 border-amber-300 dark:border-amber-600'
                    : idx === 1
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-100 border-slate-300 dark:border-slate-500'
                    : 'bg-orange-100 dark:bg-orange-800/50 text-orange-800 dark:text-orange-100 border-orange-200 dark:border-orange-700';
                const delayMs = idx === 0 ? 180 : idx === 1 ? 90 : 0;
                return (
                  <div
                    key={entry.uid}
                    style={{ animationDelay: `${delayMs}ms` }}
                    className={`animate-spring-pop rounded-2xl border p-6 space-y-4 shadow-xs ${cardTheme} ${
                      isMe ? 'ring-2 ring-[#0284C7] dark:ring-sky-400' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tabular-nums">
                        Juara #{idx + 1}
                      </span>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-full border font-display text-sm font-bold flex items-center justify-center shrink-0 ${avatarTheme}`}
                      >
                        {getInitials(entry.displayName)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-base sm:text-lg font-bold truncate">
                          {entry.displayName}{' '}
                          {isMe && (
                            <span className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
                              (Kamu)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">Kelas {entry.className}</p>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs font-semibold tabular-nums">
                      <span className="font-mono text-sm">{entry.totalPoints} poin</span>
                      <span className="text-slate-700 dark:text-slate-200">
                        {entry.completedCount}/{totalModules} bab
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="card-surface rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="text-center px-4 py-3 font-semibold w-16">Rank</th>
                    <th className="text-left px-4 py-3 font-semibold">Nama Siswa</th>
                    <th className="text-center px-3 py-3 font-semibold">Bab</th>
                    <th className="text-right px-3 py-3 font-semibold">Rata Kuis</th>
                    <th className="text-right px-3 py-3 font-semibold">Tes Akhir</th>
                    <th className="text-right px-4 py-3 font-semibold">Total Poin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={`skeleton-${i}`} className="animate-pulse">
                        <td className="px-4 py-3.5 text-center">
                          <div className="h-4 w-6 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
                            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="h-4 w-8 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="h-4 w-8 bg-slate-200 dark:bg-slate-800 rounded ml-auto" />
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="h-4 w-8 bg-slate-200 dark:bg-slate-800 rounded ml-auto" />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="h-4 w-10 bg-slate-200 dark:bg-slate-800 rounded ml-auto" />
                        </td>
                      </tr>
                    ))
                  ) : entries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                        Belum ada data di kelas {progress.className}. Selesaikan bab atau kuis pertama untuk tampil di sini!
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry, idx) => {
                      const isMe = entry.uid === progress.uid;
                      return (
                        <tr
                          key={entry.uid}
                          className={`transition-colors ${
                            isMe
                              ? 'bg-sky-50/80 dark:bg-sky-900/25'
                              : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-4 py-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                            #{idx + 1}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`w-7 h-7 rounded-full text-[11px] font-display font-bold flex items-center justify-center shrink-0 ${
                                  isMe
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {getInitials(entry.displayName)}
                              </span>
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {entry.displayName}{' '}
                                {isMe && (
                                  <span className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
                                    (Kamu)
                                  </span>
                                )}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                            {entry.completedCount}/{totalModules}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {entry.avgQuizScore}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {entry.postTestScore !== null ? entry.postTestScore : '-'}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
                            {entry.totalPoints}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cara hitung poin: Total nilai kuis terbaik + (Bab selesai × 20) + Tes Akhir + (50% Tes Awal). Email pribadi tidak ditampilkan.
          </p>
        </>
      )}
    </div>
  );
};
