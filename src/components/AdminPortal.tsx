import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Download,
  ExternalLink,
  FileEdit,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  adminDeleteProgress,
  adminResetStudentTests,
  exportRecapToCsv,
  fetchAllProgressForAdmin,
} from '../lib/storage';
import {
  AdminSection,
  LearningModule,
  LIMITS,
  QuizQuestion,
  StudentProgressState,
  ThesisProfileSettings,
} from '../types';
import { AdminChatPanel } from './AdminChatPanel';
import { AdminCmsModules } from './AdminCmsModules';
import { AdminCmsQuestions } from './AdminCmsQuestions';
import { ThemeToggle } from './ThemeToggle';

interface AdminPortalProps {
  isAdmin: boolean;
  userUid: string | null;
  userEmail: string | null;
  displayName: string;
  modules: LearningModule[];
  preTestQuestions: QuizQuestion[];
  postTestQuestions: QuizQuestion[];
  thesisProfile: ThesisProfileSettings;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefreshCurriculum: () => Promise<void>;
  onSaveProfile: (next: ThesisProfileSettings) => Promise<void>;
  onLogin: () => void;
  onLogout: () => void;
  onSwitchToStudent: () => void;
  onBackToSelector: () => void;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  isAdmin,
  userUid,
  userEmail,
  displayName,
  modules,
  preTestQuestions,
  postTestQuestions,
  thesisProfile,
  isDark,
  onToggleTheme,
  onRefreshCurriculum,
  onSaveProfile,
  onLogin,
  onLogout,
  onSwitchToStudent,
  onBackToSelector,
  onNotify,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rows, setRows] = useState<StudentProgressState[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'reset-pre' | 'reset-post' | 'delete';
    row: StudentProgressState;
  } | null>(null);

  const [draft, setDraft] = useState<ThesisProfileSettings>(thesisProfile);
  const [outcomesText, setOutcomesText] = useState(thesisProfile.learningOutcomes.join('\n'));
  const [referencesText, setReferencesText] = useState(thesisProfile.references.join('\n'));
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setDraft(thesisProfile);
    setOutcomesText(thesisProfile.learningOutcomes.join('\n'));
    setReferencesText(thesisProfile.references.join('\n'));
  }, [thesisProfile]);

  useEffect(() => {
    if (!sidebarOpen && !confirmAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmAction) setConfirmAction(null);
        else if (sidebarOpen) setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, confirmAction]);

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await fetchAllProgressForAdmin();
      setRows(data.sort((a, b) => a.displayName.localeCompare(b.displayName, 'id')));
    } catch {
      onNotify('error', 'Gagal memuat rekap nilai dari database.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const classOptions = useMemo(() => {
    const unique = new Set<string>();
    rows.forEach((r) => {
      if (r.className) unique.add(r.className);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'));
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesClass = classFilter === 'ALL' || r.className === classFilter;
      const matchesName =
        !q ||
        r.displayName.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q);
      return matchesClass && matchesName;
    });
  }, [rows, searchQuery, classFilter]);

  const totalModules = Math.max(1, modules.length);

  const stats = useMemo(() => {
    const preList = filteredRows
      .map((r) => r.preTestScore)
      .filter((v): v is number => typeof v === 'number');
    const postList = filteredRows
      .map((r) => r.postTestScore)
      .filter((v): v is number => typeof v === 'number');
    const nGainList = filteredRows
      .map((r) => r.nGain)
      .filter((v): v is number => typeof v === 'number');
    const completedAll = filteredRows.filter(
      (r) => r.completedModules.length >= modules.length
    ).length;

    const avg = (arr: number[]) =>
      arr.length ? arr.reduce((sum, n) => sum + n, 0) / arr.length : null;
    const avgNGain = avg(nGainList);
    let nGainCat = '—';
    if (avgNGain !== null) {
      nGainCat = avgNGain >= 0.7 ? 'Tinggi' : avgNGain >= 0.3 ? 'Sedang' : 'Rendah';
    }

    return {
      total: filteredRows.length,
      completedAll,
      avgPre: avg(preList),
      avgPost: avg(postList),
      avgNGain,
      nGainCat,
      preCount: preList.length,
      postCount: postList.length,
    };
  }, [filteredRows, modules.length]);

  const chartData = useMemo(() => {
    return filteredRows.slice(0, 12).map((r) => ({
      name: r.displayName.split(' ')[0].slice(0, 10),
      pre: r.preTestScore ?? 0,
      post: r.postTestScore ?? 0,
    }));
  }, [filteredRows]);

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, row } = confirmAction;
    try {
      if (type === 'reset-pre') {
        await adminResetStudentTests(row.uid, 'pretest');
        onNotify('success', `Pre-Test milik ${row.displayName} berhasil direset.`);
      } else if (type === 'reset-post') {
        await adminResetStudentTests(row.uid, 'posttest');
        onNotify('success', `Post-Test milik ${row.displayName} berhasil direset.`);
      } else {
        await adminDeleteProgress(row.uid);
        onNotify('success', `Data progres milik ${row.displayName} telah dihapus.`);
      }
      setConfirmAction(null);
      await loadData();
    } catch {
      onNotify('error', 'Operasi gagal dijalankan.');
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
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
    } finally {
      setSavingProfile(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-white flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 shadow-2xl animate-pop">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
              AlgoLoka Admin
            </span>
            <div className="flex items-center gap-2">
              <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
              <button
                type="button"
                onClick={onBackToSelector}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Pilih Portal
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-[#38BDF8] flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              Masuk Panel Guru &amp; Peneliti
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Portal ini terpisah dari web siswa untuk menjaga privasi nilai, materi, soal, pesan siswa, serta profil skripsi.
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Akses terbatas untuk akun Google guru/peneliti yang terdaftar.
            </p>
            {userEmail && !isAdmin && (
              <p className="text-red-700 dark:text-red-400 pt-1">
                Akun aktif saat ini (<strong>{userEmail}</strong>) tidak memiliki hak akses admin.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onLogin}
              className="w-full px-5 py-3 rounded-lg bg-[#0F172A] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
            >
              {userEmail ? 'Ganti ke Akun Peneliti (Google)' : 'Masuk dengan Google'}
            </button>
            <button
              type="button"
              onClick={onSwitchToStudent}
              className="w-full px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Buka Portal Siswa
            </button>
          </div>
        </div>
      </div>
    );
  }

  const NAV_ITEMS: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'recap', label: 'Rekap Nilai', icon: ClipboardList },
    { id: 'materi', label: 'Kelola Materi', icon: FileEdit },
    { id: 'questions', label: 'Kelola Soal', icon: BookOpen },
    { id: 'chat', label: 'Pesan & Diskusi', icon: MessageSquare },
    { id: 'profile', label: 'Profil & Pustaka', icon: Settings },
  ];

  const sectionTitle: Record<AdminSection, string> = {
    overview: 'Ringkasan Penelitian',
    recap: 'Rekap Nilai Siswa',
    materi: 'Kelola Materi Modul',
    questions: 'Kelola Soal & Kunci Jawaban',
    chat: 'Pesan & Diskusi Kelas',
    profile: 'Profil Skripsi & Daftar Pustaka',
  };

  return (
    <div className="min-h-screen overflow-x-clip flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen w-64 shrink-0 bg-[#0F172A] dark:bg-[#070D19] text-slate-100 border-r border-slate-800">
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
          <span className="font-display text-lg font-bold tracking-tight text-white">
            AlgoLoka Admin
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="px-3 py-2 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 font-display text-xs font-bold flex items-center justify-center shrink-0">
              {(displayName || userEmail || 'G').trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
              <p className="text-[11px] text-slate-400 truncate">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToStudent}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Lihat Portal Siswa
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-300 hover:bg-red-950/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-[#0F172A] text-slate-100 flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-lg font-bold text-white">AlgoLoka Admin</span>
              <button
                type="button"
                aria-label="Tutup menu admin"
                onClick={() => setSidebarOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active ? 'bg-[#0284C7] text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={onSwitchToStudent}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Portal Siswa
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-950/50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Akun
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
              <span>Portal Admin</span>
              <span className="mx-2 text-slate-300 dark:text-slate-600">/</span>
              <span className="font-semibold text-[#0F172A] dark:text-slate-100">{sectionTitle[section]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            {(section === 'overview' || section === 'recap') && (
              <>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Segarkan</span>
                </button>
                <button
                  type="button"
                  disabled={filteredRows.length === 0}
                  onClick={() => exportRecapToCsv(filteredRows, modules)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] dark:bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh CSV</span>
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up">
                <div className="card-surface rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Responden</p>
                    <Users className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {stats.total}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {stats.completedAll} siswa tuntas {modules.length} bab
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Rata-Rata Tes Awal</p>
                    <ClipboardList className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {stats.avgPre !== null ? stats.avgPre.toFixed(1) : '-'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Dari {stats.preCount} responden
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Rata-Rata Tes Akhir</p>
                    <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                    {stats.avgPost !== null ? stats.avgPost.toFixed(1) : '-'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Dari {stats.postCount} responden
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Rata-Rata N-Gain</p>
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="font-display text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {stats.avgNGain !== null ? stats.avgNGain.toFixed(2) : '-'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Kategori: {stats.nGainCat}</p>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-6 animate-fade-up">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
                      Distribusi Nilai Pre-Test vs Post-Test
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Format ekspor CSV memakai pemisah titik koma (sep=;) agar rapi di Excel Indonesia
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('recap')}
                    className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:text-sky-800 dark:hover:text-sky-300 cursor-pointer"
                  >
                    Buka Tabel Lengkap
                  </button>
                </div>

                {chartData.length > 0 ? (
                  <div className="h-[290px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={isDark ? '#1E293B' : '#E2E8F0'}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 12 }}
                          tickLine={false}
                          axisLine={{ stroke: isDark ? '#334155' : '#CBD5E1' }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: isDark ? 'rgba(51, 65, 85, 0.35)' : '#F1F5F9' }}
                          contentStyle={{
                            borderRadius: '12px',
                            border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                            backgroundColor: isDark ? '#111A2E' : '#FFFFFF',
                            color: isDark ? '#F1F5F9' : '#0F172A',
                            boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.25)',
                            fontSize: '13px',
                          }}
                          labelStyle={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 600 }}
                        />
                        <Legend
                          wrapperStyle={{
                            fontSize: '12px',
                            paddingTop: '8px',
                            color: isDark ? '#CBD5E1' : '#334155',
                          }}
                        />
                        <Bar dataKey="pre" name="Pre-Test" fill={isDark ? '#64748B' : '#94A3B8'} radius={[6, 6, 0, 0]} />
                        <Bar dataKey="post" name="Post-Test" fill={isDark ? '#38BDF8' : '#0284C7'} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Belum ada data responden masuk. Bagikan tautan{' '}
                      <span className="font-mono text-xs text-[#0284C7] dark:text-[#38BDF8]">?portal=siswa</span> kepada siswa untuk mulai pengambilan data.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* RECAP TABLE */}
          {section === 'recap' && (
            <div className="card-surface rounded-2xl overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama siswa atau kelas..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="admin-class-filter" className="text-xs text-slate-500 dark:text-slate-400">
                    Kelas:
                  </label>
                  <select
                    id="admin-class-filter"
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  >
                    <option value="ALL">Semua Kelas</option>
                    {classOptions.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold">Nama Siswa</th>
                      <th className="text-left px-3 py-3 font-semibold">Kelas</th>
                      <th className="text-center px-3 py-3 font-semibold">Modul</th>
                      <th className="text-right px-3 py-3 font-semibold">Pre-Test</th>
                      <th className="text-right px-3 py-3 font-semibold">Post-Test</th>
                      <th className="text-right px-3 py-3 font-semibold">N-Gain</th>
                      <th className="text-left px-3 py-3 font-semibold">Kategori</th>
                      <th className="text-right px-4 py-3 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {loading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={`recap-skeleton-${i}`} className="animate-pulse">
                          <td className="px-4 py-3.5"><div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-12 bg-slate-200 dark:bg-slate-800 rounded" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-10 bg-slate-200 dark:bg-slate-800 rounded mx-auto" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-8 bg-slate-200 dark:bg-slate-800 rounded ml-auto" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-8 bg-slate-200 dark:bg-slate-800 rounded ml-auto" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-10 bg-slate-200 dark:bg-slate-800 rounded ml-auto" /></td>
                          <td className="px-3 py-3.5"><div className="h-4 w-16 bg-slate-200 dark:bg-slate-800 rounded" /></td>
                          <td className="px-4 py-3.5"><div className="h-4 w-14 bg-slate-200 dark:bg-slate-800 rounded ml-auto" /></td>
                        </tr>
                      ))
                    ) : filteredRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                          Belum ada data siswa yang sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row) => (
                        <tr key={row.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{row.displayName}</td>
                          <td className="px-3 py-3 text-slate-600 dark:text-slate-400">{row.className || '-'}</td>
                          <td className="px-3 py-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                            {row.completedModules.length}/{totalModules}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                            {row.preTestScore !== null ? row.preTestScore : '-'}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                            {row.postTestScore !== null ? row.postTestScore : '-'}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                            {row.nGain !== null ? row.nGain.toFixed(2) : '-'}
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-700 dark:text-slate-300">{row.nGainCategory}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {row.preTestScore !== null && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmAction({ type: 'reset-pre', row })}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  Pre
                                </button>
                              )}
                              {row.postTestScore !== null && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmAction({ type: 'reset-post', row })}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  Post
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setConfirmAction({ type: 'delete', row })}
                                aria-label={`Hapus data ${row.displayName}`}
                                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CMS MODULES */}
          {section === 'materi' && (
            <AdminCmsModules
              modules={modules}
              onRefresh={onRefreshCurriculum}
              onNotify={onNotify}
            />
          )}

          {/* CMS QUESTIONS */}
          {section === 'questions' && (
            <AdminCmsQuestions
              modules={modules}
              preTestQuestions={preTestQuestions}
              postTestQuestions={postTestQuestions}
              onRefresh={onRefreshCurriculum}
              onNotify={onNotify}
            />
          )}

          {/* ADMIN CHAT */}
          {section === 'chat' && userUid && (
            <AdminChatPanel
              adminUid={userUid}
              adminName={displayName}
              onNotify={onNotify}
            />
          )}

          {/* THESIS PROFILE & BIBLIOGRAPHY */}
          {section === 'profile' && (
            <form
              onSubmit={handleSaveSettingsSubmit}
              className="card-surface rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
                  Edit Profil Peneliti &amp; Daftar Pustaka
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Perubahan di sini langsung diperbarui pada halaman Panduan di Portal Siswa.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Judul Skripsi</label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.THESIS_TITLE_MAX}
                  value={draft.thesisTitle}
                  onChange={(e) => setDraft({ ...draft, thesisTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">NIM / NPM</label>
                  <input
                    type="text"
                    maxLength={LIMITS.STUDENT_ID_MAX}
                    value={draft.studentId}
                    onChange={(e) => setDraft({ ...draft, studentId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Program Studi</label>
                  <input
                    type="text"
                    maxLength={LIMITS.STUDY_PROGRAM_MAX}
                    value={draft.studyProgram}
                    onChange={(e) => setDraft({ ...draft, studyProgram: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Fakultas</label>
                  <input
                    type="text"
                    maxLength={LIMITS.FACULTY_MAX}
                    value={draft.faculty}
                    onChange={(e) => setDraft({ ...draft, faculty: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Lokasi / Institusi</label>
                  <input
                    type="text"
                    maxLength={LIMITS.INSTITUTION_MAX}
                    value={draft.institution}
                    onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Tahun Penelitian</label>
                  <input
                    type="text"
                    maxLength={LIMITS.YEAR_MAX}
                    value={draft.researchYear}
                    onChange={(e) => setDraft({ ...draft, researchYear: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Dosen Pembimbing I</label>
                  <input
                    type="text"
                    maxLength={LIMITS.ADVISOR_MAX}
                    value={draft.advisorOne}
                    onChange={(e) => setDraft({ ...draft, advisorOne: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Dosen Pembimbing II</label>
                  <input
                    type="text"
                    maxLength={LIMITS.ADVISOR_MAX}
                    value={draft.advisorTwo}
                    onChange={(e) => setDraft({ ...draft, advisorTwo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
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
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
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
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {savingProfile ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmAction &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 animate-fade-in"
            role="dialog"
            aria-modal="true"
            onClick={() => setConfirmAction(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-pop"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {confirmAction.type === 'delete'
                  ? 'Hapus Rekap Siswa?'
                  : confirmAction.type === 'reset-pre'
                  ? 'Reset Nilai Pre-Test?'
                  : 'Reset Nilai Post-Test?'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Tindakan ini akan{' '}
                {confirmAction.type === 'delete'
                  ? `menghapus catatan progres milik ${confirmAction.row.displayName}.`
                  : `mengosongkan nilai ${confirmAction.type === 'reset-pre' ? 'Pre-Test' : 'Post-Test'} milik ${confirmAction.row.displayName} agar dapat dikerjakan ulang.`}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmAction()}
                  className="px-5 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  Lanjutkan
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
