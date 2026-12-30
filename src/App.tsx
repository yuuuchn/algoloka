import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AlertTriangle, ArrowLeft, CheckCircle2, Hand, Info, LogIn, X, XCircle } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { ChatWidget } from './components/ChatWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { EvalMode } from './components/EvaluationView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { PortalSelectorView } from './components/PortalSelectorView';
import { StudentOnboardingView } from './components/StudentOnboardingView';
import { ThemeToggle } from './components/ThemeToggle';

const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
const ModulesView = lazy(() =>
  import('./components/ModulesView').then((m) => ({ default: m.ModulesView }))
);
const EvaluationView = lazy(() =>
  import('./components/EvaluationView').then((m) => ({ default: m.EvaluationView }))
);
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView }))
);
const GuideAndProfileView = lazy(() =>
  import('./components/GuideAndProfileView').then((m) => ({ default: m.GuideAndProfileView }))
);
const HandCursor = lazy(() =>
  import('./components/HandCursor').then((m) => ({ default: m.HandCursor }))
);

function ViewFallback({ fullScreen = false, label = 'Memuat...' }: { fullScreen?: boolean; label?: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400 ${
        fullScreen ? 'min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]' : 'py-20'
      }`}
    >
      <div className="w-7 h-7 rounded-full border-2 border-[#0284C7] border-t-transparent animate-spin" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  );
}
import { useTheme } from './hooks/useTheme';
import {
  DEFAULT_THESIS_PROFILE,
  LEARNING_MODULES,
  POST_TEST_QUESTIONS,
  PRE_TEST_QUESTIONS,
} from './data/curriculum';
import {
  auth,
  consumeRedirectLogin,
  isFirestoreOfflineError,
  loginWithGoogle,
  logoutAccount,
} from './lib/firebase';
import {
  calculateNGain,
  ensureCloudUserAndProgress,
  fetchCmsModules,
  fetchCmsQuizItems,
  fetchThesisProfileSettings,
  isUserAdmin,
  loadLocalProgress,
  mergeLocalIntoCloud,
  saveLocalIdentity,
  saveLocalProgress,
  saveThesisProfileSettings,
  submitCloudAssessment,
  updateCloudIdentity,
  updateCloudModuleProgress,
} from './lib/storage';
import {
  ActiveView,
  LearningModule,
  ModuleId,
  PortalMode,
  QuizQuestion,
  StudentProgressState,
  ThesisProfileSettings,
  ToastMessage,
} from './types';
import { SCHOOL_NAME } from './utils/kelasUtils';

function readInitialPortal(): PortalMode {
  try {
    const param = new URLSearchParams(window.location.search).get('portal');
    if (param === 'siswa' || param === 'student') return 'student';
    if (param === 'admin' || param === 'guru') return 'admin';
  } catch {
    // Ignore
  }
  return 'selector';
}

function updatePortalUrl(mode: PortalMode) {
  try {
    const url = new URL(window.location.href);
    if (mode === 'student') {
      url.searchParams.set('portal', 'siswa');
    } else if (mode === 'admin') {
      url.searchParams.set('portal', 'admin');
    } else {
      url.searchParams.delete('portal');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore
  }
}

function AppShell() {
  const [portalMode, setPortalMode] = useState<PortalMode>(() => readInitialPortal());
  const portalModeRef = useRef<PortalMode>(portalMode);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedModuleId, setSelectedModuleId] = useState<ModuleId>('modul-1');
  const [evalMode, setEvalMode] = useState<EvalMode>('overview');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [progress, setProgress] = useState<StudentProgressState>(() => loadLocalProgress());
  const [thesisProfile, setThesisProfile] = useState<ThesisProfileSettings>(DEFAULT_THESIS_PROFILE);
  const [modules, setModules] = useState<LearningModule[]>(LEARNING_MODULES);
  const [preTestQuestions, setPreTestQuestions] = useState<QuizQuestion[]>(PRE_TEST_QUESTIONS);
  const [postTestQuestions, setPostTestQuestions] = useState<QuizQuestion[]>(POST_TEST_QUESTIONS);
  const [handSensorEnabled, setHandSensorEnabled] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { isDark, toggleTheme } = useTheme();

  const switchPortal = useCallback((next: PortalMode) => {
    portalModeRef.current = next;
    setPortalMode(next);
    if (next !== 'student') {
      setHandSensorEnabled(false);
    }
    updatePortalUrl(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const notify = useCallback((tone: ToastMessage['tone'], message: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Load curriculum from Firestore CMS if available; fallback gracefully to built-in 6-module curriculum
  const loadCurriculumFromCloud = useCallback(async () => {
    const [cloudMods, cloudQuiz] = await Promise.all([
      fetchCmsModules(),
      fetchCmsQuizItems(),
    ]);

    const baseModules = cloudMods && cloudMods.length > 0 ? cloudMods : LEARNING_MODULES;

    if (cloudQuiz && cloudQuiz.length > 0) {
      const pre = cloudQuiz.filter((q) => q.scope === 'pretest');
      const post = cloudQuiz.filter((q) => q.scope === 'posttest');
      if (pre.length > 0) setPreTestQuestions(pre);
      if (post.length > 0) setPostTestQuestions(post);

      const merged = baseModules.map((mod) => {
        const modQuestions = cloudQuiz.filter((q) => q.scope === mod.id);
        return {
          ...mod,
          quiz:
            modQuestions.length > 0
              ? modQuestions
              : LEARNING_MODULES.find((b) => b.id === mod.id)?.quiz || mod.quiz,
        };
      });
      setModules(merged);
    } else if (cloudMods && cloudMods.length > 0) {
      const merged = cloudMods.map((mod) => ({
        ...mod,
        quiz: LEARNING_MODULES.find((b) => b.id === mod.id)?.quiz || [],
      }));
      setModules(merged);
    } else {
      setModules(LEARNING_MODULES);
      setPreTestQuestions(PRE_TEST_QUESTIONS);
      setPostTestQuestions(POST_TEST_QUESTIONS);
    }
  }, []);

  useEffect(() => {
    void fetchThesisProfileSettings().then((settings) => {
      setThesisProfile(settings);
    });
    void loadCurriculumFromCloud();
  }, [loadCurriculumFromCloud]);

  useEffect(() => {
    void consumeRedirectLogin().catch((error) => {
      const code = (error as { code?: string })?.code;
      if (code && code !== 'auth/popup-closed-by-user') {
        console.error('Google redirect login error:', error);
        notify('error', `Login Google gagal (${code}). Coba izinkan cookie/pop-up browser.`);
      }
    });
  }, [notify]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setProgress(loadLocalProgress());
        setAuthReady(true);
        return;
      }

      const localSnapshot = loadLocalProgress();
      try {
        const { progress: cloudProgress, role } = await ensureCloudUserAndProgress(
          nextUser.uid,
          nextUser.displayName || localSnapshot.displayName || 'Siswa',
          localSnapshot.className || '',
          nextUser.email || '',
          nextUser.emailVerified
        );
        const adminFlag = role === 'admin' || isUserAdmin(nextUser.email, nextUser.emailVerified);
        setIsAdmin(adminFlag);
        if (portalModeRef.current === 'selector') {
          switchPortal(adminFlag ? 'admin' : 'student');
        }

        const hasLocalWork =
          localSnapshot.completedModules.length > 0 ||
          localSnapshot.preTestScore !== null ||
          localSnapshot.postTestScore !== null ||
          Object.keys(localSnapshot.quizBestScores).length > 0;

        if (hasLocalWork && localSnapshot.uid === 'local-student') {
          const merged = await mergeLocalIntoCloud(localSnapshot, cloudProgress);
          setProgress(merged);
          saveLocalProgress(merged);
          saveLocalIdentity(merged.displayName, merged.className);
          notify('success', 'Progres belajar lokal berhasil disinkronkan ke akun Google kamu.');
        } else {
          setProgress(cloudProgress);
          saveLocalProgress(cloudProgress);
          saveLocalIdentity(cloudProgress.displayName, cloudProgress.className);
        }
      } catch (err) {
        const offline = isFirestoreOfflineError(err);
        if (offline) {
          console.warn('Auth sync offline fallback active:', err);
        } else {
          console.error('Auth sync error:', err);
        }
        const adminFallback = isUserAdmin(nextUser.email, nextUser.emailVerified);
        setIsAdmin(adminFallback);
        if (portalModeRef.current === 'selector') {
          switchPortal(adminFallback ? 'admin' : 'student');
        }
        setProgress(localSnapshot);
        notify(
          'warning',
          offline
            ? 'Koneksi cloud sedang lambat. Aplikasi sementara memakai data lokal.'
            : 'Masuk berhasil, tetapi sinkronisasi cloud sementara memakai data lokal.'
        );
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [notify, switchPortal]);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      console.error('Google login error:', error);
      if (code === 'auth/unauthorized-domain') {
        notify(
          'error',
          `Domain "${window.location.hostname}" belum terdaftar di Authorized Domains Firebase Auth.`
        );
      } else if (code === 'auth/popup-blocked') {
        notify(
          'error',
          'Pop-up login diblokir browser. Klik ikon pop-up di kanan address bar lalu pilih Izinkan.'
        );
      } else if (code === 'auth/network-request-failed') {
        notify('error', 'Gagal terhubung ke server login. Periksa koneksi internet kamu.');
      } else {
        notify('error', `Login Google gagal${code ? ` (${code})` : ''}. Buka Console (F12) untuk detail.`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAccount();
      switchPortal('selector');
      setActiveView('home');
      notify('info', 'Kamu telah keluar dari akun Google.');
    } catch {
      notify('error', 'Gagal keluar dari akun.');
    }
  };

  const handleSaveIdentity = async (name: string, className: string) => {
    const next: StudentProgressState = {
      ...progress,
      displayName: name,
      className,
      updatedAt: new Date().toISOString(),
    };
    if (user && authReady) {
      try {
        await updateCloudIdentity(user.uid, name, className, next);
        notify('success', 'Profil nama dan kelas tersimpan ke cloud.');
      } catch (err) {
        if (isFirestoreOfflineError(err)) {
          console.warn('Identity cloud sync deferred (offline):', err);
          notify('warning', 'Profil tersimpan di perangkat. Akan disinkronkan saat koneksi stabil.');
        } else {
          throw err;
        }
      }
      setProgress(next);
      saveLocalIdentity(name, className);
      saveLocalProgress(next);
    } else {
      setProgress(next);
      saveLocalIdentity(name, className);
      saveLocalProgress(next);
      notify('success', 'Profil nama dan kelas tersimpan di browser ini.');
    }
  };

  const handleCompleteModule = async (moduleId: ModuleId) => {
    if (progress.completedModules.includes(moduleId)) return;
    const nextModules = [...progress.completedModules, moduleId];
    const next: StudentProgressState = {
      ...progress,
      completedModules: nextModules,
      updatedAt: new Date().toISOString(),
    };
    setProgress(next);
    saveLocalProgress(next);
    notify('success', 'Bab berhasil ditandai selesai.');

    if (user && authReady) {
      try {
        await updateCloudModuleProgress(user.uid, nextModules, next.quizBestScores, next);
      } catch {
        notify('warning', 'Tersimpan lokal; sinkronisasi ke cloud akan dicoba ulang nanti.');
      }
    }
  };

  const handleSubmitQuiz = async (
    moduleId: ModuleId,
    score: number,
    correctCount: number,
    totalQuestions: number,
    answers: number[]
  ) => {
    const prevBest = progress.quizBestScores[moduleId] ?? -1;
    const nextBestScores = {
      ...progress.quizBestScores,
      [moduleId]: Math.max(prevBest, score),
    };
    const next: StudentProgressState = {
      ...progress,
      quizBestScores: nextBestScores,
      updatedAt: new Date().toISOString(),
    };
    setProgress(next);
    saveLocalProgress(next);
    notify('success', `Skor kuis formatif tercatat: ${score}/100.`);

    if (user && authReady) {
      try {
        await submitCloudAssessment(
          next,
          'quiz',
          moduleId,
          score,
          correctCount,
          totalQuestions,
          answers
        );
      } catch {
        notify('warning', 'Kuis tersimpan lokal, namun gagal dikirim ke cloud.');
      }
    }
  };

  const handleSubmitAssessment = async (
    type: 'pretest' | 'posttest',
    score: number,
    correctCount: number,
    totalQuestions: number,
    answers: number[]
  ) => {
    const nowIso = new Date().toISOString();
    const nextPre = type === 'pretest' ? score : progress.preTestScore;
    const nextPost = type === 'posttest' ? score : progress.postTestScore;
    const { nGain, category } = calculateNGain(nextPre, nextPost);

    const next: StudentProgressState = {
      ...progress,
      preTestScore: nextPre,
      preTestCompletedAt: type === 'pretest' ? nowIso : progress.preTestCompletedAt,
      preTestAnswers: type === 'pretest' ? answers : progress.preTestAnswers,
      postTestScore: nextPost,
      postTestCompletedAt: type === 'posttest' ? nowIso : progress.postTestCompletedAt,
      postTestAnswers: type === 'posttest' ? answers : progress.postTestAnswers,
      nGain,
      nGainCategory: category,
      updatedAt: nowIso,
    };
    setProgress(next);
    saveLocalProgress(next);
    notify(
      'success',
      type === 'pretest'
        ? `Pre-Test selesai! Skor awal kamu: ${score}/100.`
        : `Post-Test selesai! Skor akhir kamu: ${score}/100.`
    );

    if (user && authReady) {
      try {
        await submitCloudAssessment(
          progress,
          type,
          '',
          score,
          correctCount,
          totalQuestions,
          answers
        );
      } catch {
        notify('warning', 'Hasil tes tersimpan lokal, tetapi belum tersinkron ke cloud.');
      }
    }
  };

  const handleSaveThesisProfile = async (next: ThesisProfileSettings) => {
    await saveThesisProfileSettings(next);
    setThesisProfile(next);
    notify('success', 'Informasi profil peneliti & daftar pustaka berhasil diperbarui.');
  };

  const openModule = (id: ModuleId) => {
    setSelectedModuleId(id);
    setActiveView('modules');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEvaluation = (target: EvalMode) => {
    setEvalMode(target);
    setActiveView('evaluation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toastLayer = (
    <div
      aria-live="polite"
      className="fixed top-20 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning'
            ? AlertTriangle
            : toast.tone === 'error'
            ? XCircle
            : Info;
        const colors =
          toast.tone === 'success'
            ? 'bg-white dark:bg-[#111A2E] border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
            : toast.tone === 'warning'
            ? 'bg-white dark:bg-[#111A2E] border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
            : toast.tone === 'error'
            ? 'bg-white dark:bg-[#111A2E] border-red-300 dark:border-red-700 text-red-900 dark:text-red-200'
            : 'bg-white dark:bg-[#111A2E] border-sky-300 dark:border-sky-700 text-slate-900 dark:text-slate-100';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto border rounded-xl shadow-md px-4 py-3 flex items-start gap-2.5 text-sm ${colors}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );

  if (!authReady && portalMode !== 'selector') {
    return (
      <>
        <ViewFallback fullScreen label="Memeriksa sesi akun..." />
        {toastLayer}
      </>
    );
  }

  // 1. Portal Selector / Landing Login
  if (portalMode === 'selector') {
    return (
      <>
        <PortalSelectorView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onGoogleLogin={() => void handleLogin()}
          onSelectAdmin={() => switchPortal('admin')}
        />
        {toastLayer}
      </>
    );
  }

  // 2. Separate Admin / Teacher Portal
  if (portalMode === 'admin') {
    return (
      <>
        <Suspense fallback={<ViewFallback fullScreen label="Memuat Portal Admin..." />}>
          <AdminPortal
            isAdmin={isAdmin}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            userUid={user?.uid ?? null}
            userEmail={user?.email ?? null}
            displayName={progress.displayName}
            modules={modules}
            preTestQuestions={preTestQuestions}
            postTestQuestions={postTestQuestions}
            thesisProfile={thesisProfile}
            onRefreshCurriculum={loadCurriculumFromCloud}
            onSaveProfile={handleSaveThesisProfile}
            onLogin={() => void handleLogin()}
            onLogout={() => void handleLogout()}
            onSwitchToStudent={() => switchPortal('student')}
            onBackToSelector={() => switchPortal('selector')}
            onNotify={notify}
          />
        </Suspense>
        {toastLayer}
      </>
    );
  }

  // 2a. Student Login Gate (wajib login Google sebelum masuk Portal Siswa)
  if (portalMode === 'student' && !user) {
    return (
      <>
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-200">
          <div className="max-w-md w-full bg-white dark:bg-[#111A2E] rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 shadow-xl animate-pop">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                AlgoLoka Siswa
              </span>
              <div className="flex items-center gap-2">
                <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
                <button
                  type="button"
                  onClick={() => switchPortal('selector')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Pilih Portal
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-[#0284C7] dark:text-sky-400 flex items-center justify-center mb-3">
                <LogIn className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                Masuk / Daftar Siswa
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Masuk dengan akun Google untuk mulai belajar, mengerjakan Pre-Test/Post-Test, dan menyimpan progres kelas secara otomatis.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => void handleLogin()}
                className="w-full px-5 py-3 rounded-lg bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
              >
                Masuk / Daftar dengan Google
              </button>
              <button
                type="button"
                onClick={() => switchPortal('admin')}
                className="w-full px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Masuk sebagai Guru / Admin
              </button>
            </div>
          </div>
        </div>
        {toastLayer}
      </>
    );
  }

  const needsStudentOnboarding =
    portalMode === 'student' &&
    authReady &&
    Boolean(user) &&
    !isAdmin &&
    (!progress.className.trim() ||
      !progress.displayName.trim() ||
      progress.displayName.trim().toLowerCase() === 'siswa');

  // 2b. Dedicated Onboarding Screen for newly registered students
  if (needsStudentOnboarding) {
    return (
      <>
        <StudentOnboardingView
          displayName={progress.displayName}
          classNameValue={progress.className}
          userEmail={user?.email || ''}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onCompleteProfile={async (name, cls) => {
            await handleSaveIdentity(name, cls);
            setActiveView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onLogout={() => void handleLogout()}
        />
        {toastLayer}
      </>
    );
  }

  // 3. Separate Student Portal
  return (
    <div className="min-h-screen overflow-x-clip flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'evaluation') setEvalMode('overview');
          setActiveView(view);
        }}
        userEmail={user?.email ?? null}
        displayName={progress.displayName}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenAccountModal={() => setAccountModalOpen(true)}
        onSwitchPortal={() => switchPortal('admin')}
        isAdmin={isAdmin}
        onLogin={() => void handleLogin()}
        onLogout={() => void handleLogout()}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-20 sm:pb-4">
        {activeView === 'home' && (
          <HomeView
            modules={modules}
            progress={progress}
            userEmail={user?.email ?? null}
            onNavigate={(view) => {
              if (view === 'evaluation') setEvalMode('overview');
              setActiveView(view);
            }}
            onOpenModule={openModule}
            onStartPreTest={() => startEvaluation('pretest')}
            onStartPostTest={() => startEvaluation('posttest')}
            onOpenAccountModal={() => setAccountModalOpen(true)}
          />
        )}

        <Suspense fallback={<ViewFallback label="Memuat halaman..." />}>
          {activeView === 'modules' && (
            <ModulesView
              modules={modules}
              selectedModuleId={selectedModuleId}
              onSelectModule={(id) => {
                setSelectedModuleId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              progress={progress}
              onCompleteModule={handleCompleteModule}
              onSubmitQuiz={handleSubmitQuiz}
              onStartPostTest={() => startEvaluation('posttest')}
            />
          )}

          {activeView === 'evaluation' && (
            <EvaluationView
              mode={evalMode}
              isDark={isDark}
              onModeChange={setEvalMode}
              modules={modules}
              preTestQuestions={preTestQuestions}
              postTestQuestions={postTestQuestions}
              progress={progress}
              onSubmitAssessment={handleSubmitAssessment}
              onOpenModule={openModule}
            />
          )}

          {activeView === 'leaderboard' && (
            <LeaderboardView
              progress={progress}
              totalModules={modules.length}
              isSignedIn={Boolean(user)}
              onLogin={() => void handleLogin()}
              onOpenAccountModal={() => setAccountModalOpen(true)}
            />
          )}

          {activeView === 'guide' && (
            <GuideAndProfileView
              profile={thesisProfile}
              isAdmin={false}
              totalModules={modules.length}
              handSensorEnabled={handSensorEnabled}
              onToggleHandSensor={() => setHandSensorEnabled((v) => !v)}
              onSaveProfile={handleSaveThesisProfile}
            />
          )}
        </Suspense>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            <strong className="font-display font-semibold text-slate-800 dark:text-slate-100">AlgoLoka</strong>
            <span className="mx-2" aria-hidden="true">·</span>
            {SCHOOL_NAME} · Jaringan Komputer (Fase D)
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setHandSensorEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                handSensorEnabled ? 'text-[#0284C7] dark:text-sky-400 font-semibold' : 'hover:text-[#0284C7] dark:hover:text-sky-400'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              {handSensorEnabled ? 'Sensor Tangan: Aktif' : 'Sensor Tangan'}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('guide')}
              className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              Panduan &amp; ADDIE
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => switchPortal('admin')}
                className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors cursor-pointer"
              >
                Portal Admin / Guru
              </button>
            )}
            <span>© {thesisProfile.researchYear || '2026'}</span>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        displayName={progress.displayName}
        classNameValue={progress.className}
        userEmail={user?.email ?? null}
        onSaveIdentity={handleSaveIdentity}
        onGoogleLogin={async () => {
          setAccountModalOpen(false);
          await handleLogin();
        }}
      />

      <ChatWidget
        progress={progress}
        isSignedIn={Boolean(user)}
        authUid={user?.uid ?? null}
        onLogin={() => void handleLogin()}
        onOpenAccountModal={() => setAccountModalOpen(true)}
      />

      {handSensorEnabled && (
        <Suspense fallback={null}>
          <HandCursor
            enabled={handSensorEnabled}
            onDisable={() => setHandSensorEnabled(false)}
            onStatusMessage={(msg) => notify('info', msg)}
          />
        </Suspense>
      )}

      {toastLayer}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
