import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { resolveModuleImage } from '../data/curriculum';
import { LearningModule, ModuleId, StudentProgressState } from '../types';
import { CelebrationBurst } from './CelebrationBurst';
import { ModuleSectionDiagram } from './ModuleDiagrams';
import {
  InternetHistorySimulator,
  IpPacketSimulator,
  NetClassifySimulator,
  TopologySimulator,
  TransmissionMediaSimulator,
  TroubleshootSimulator,
} from './InteractiveSimulators';

interface ModulesViewProps {
  modules: LearningModule[];
  selectedModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  progress: StudentProgressState;
  onCompleteModule: (moduleId: ModuleId) => Promise<void>;
  onSubmitQuiz: (
    moduleId: ModuleId,
    score: number,
    correctCount: number,
    totalQuestions: number,
    answers: number[]
  ) => Promise<void>;
  onStartPostTest: () => void;
}

export const ModulesView: React.FC<ModulesViewProps> = ({
  modules,
  selectedModuleId,
  onSelectModule,
  progress,
  onCompleteModule,
  onSubmitQuiz,
  onStartPostTest,
}) => {
  const currentIndex = modules.findIndex((m) => m.id === selectedModuleId);
  const currentModule: LearningModule = modules[currentIndex >= 0 ? currentIndex : 0];
  const isCompleted = progress.completedModules.includes(currentModule.id);
  const bestQuiz = progress.quizBestScores[currentModule.id];
  const completedCount = progress.completedModules.length;
  const totalModules = modules.length;
  const completionPct =
    totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const [activeTab, setActiveTab] = useState<'materi' | 'kuis'>('materi');
  const [chapterListOpen, setChapterListOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    correct: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [readPct, setReadPct] = useState(0);
  const [understoodMap, setUnderstoodMap] = useState<Record<string, number[]>>(() => {
    try {
      const raw = localStorage.getItem('algoloka_section_checks');
      return raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
    } catch {
      return {};
    }
  });

  const understoodSections = understoodMap[currentModule.id] || [];
  const toggleUnderstood = (idx: number) => {
    setUnderstoodMap((prev) => {
      const list = prev[currentModule.id] || [];
      const exists = list.includes(idx);
      const nextList = exists ? list.filter((i) => i !== idx) : [...list, idx];
      const next = { ...prev, [currentModule.id]: nextList };
      try {
        localStorage.setItem('algoloka_section_checks', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      if (!exists && nextList.length === currentModule.sections.length && currentModule.sections.length > 0) {
        setBurstTrigger((b) => b + 1);
      }
      return next;
    });
  };

  useEffect(() => {
    setActiveTab('materi');
    setImgError(false);
    setAnswers({});
    setSubmittedResult(null);
    setReadPct(0);
  }, [currentModule.id]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadPct(0);
        return;
      }
      setReadPct(Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTab, currentModule.id]);

  const handleQuizSubmit = async () => {
    if (Object.keys(answers).length < currentModule.quiz.length || currentModule.quiz.length === 0) {
      return;
    }
    setSubmitting(true);
    let correct = 0;
    const orderedAnswers: number[] = [];
    currentModule.quiz.forEach((q, idx) => {
      const picked = answers[idx];
      orderedAnswers.push(picked);
      if (picked === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / currentModule.quiz.length) * 100);
    setSubmittedResult({ score, correct });
    try {
      await onSubmitQuiz(
        currentModule.id,
        score,
        correct,
        currentModule.quiz.length,
        orderedAnswers
      );
      if (score >= 60) {
        setBurstTrigger((b) => b + 1);
      }
      if (score >= 60 && !isCompleted) {
        await onCompleteModule(currentModule.id);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderSimulator = () => {
    switch (currentModule.simulatorType) {
      case 'net-classify':
        return <NetClassifySimulator />;
      case 'internet-history':
        return <InternetHistorySimulator />;
      case 'ip-packet':
        return <IpPacketSimulator />;
      case 'transmission-media':
        return <TransmissionMediaSimulator />;
      case 'topology':
        return <TopologySimulator />;
      case 'troubleshoot':
        return <TroubleshootSimulator />;
      default:
        return null;
    }
  };

  const prevMod = currentIndex > 0 ? modules[currentIndex - 1] : null;
  const nextMod = currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null;
  const isQuizLocked =
    activeTab === 'kuis' && currentModule.quiz.length > 0 && submittedResult === null;

  const resolvedModuleImage = resolveModuleImage(currentModule.image, currentModule.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 animate-fade-up">
      <CelebrationBurst trigger={burstTrigger} />

      {/* Thin Sticky Reading Progress Indicator */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 h-0.5 z-20 pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#0284C7] dark:bg-sky-400 transition-[width] duration-150 ease-out"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Sticky Sidebar: Chapter List & Progress */}
      <aside className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start space-y-4">
        <div className="card-surface rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Progres Belajarmu</span>
            <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {completedCount}/{totalModules} ({completionPct}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all duration-500 ease-out"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setChapterListOpen((v) => !v)}
            aria-expanded={chapterListOpen}
            className="lg:hidden w-full card-surface rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <span className="truncate">
              Bab {currentModule.chapterNumber}: {currentModule.shortTitle}
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${
                chapterListOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <p className="hidden lg:block text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
            Daftar Bab ({modules.length} Modul)
          </p>
          <div className={`space-y-1.5 ${chapterListOpen ? 'block' : 'hidden lg:block'}`}>
            {modules.map((mod) => {
              const active = mod.id === currentModule.id;
              const done = progress.completedModules.includes(mod.id);
              const score = progress.quizBestScores[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    onSelectModule(mod.id);
                    setChapterListOpen(false);
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-sky-50/90 dark:bg-sky-950/50 border-[#0284C7] dark:border-[#38BDF8] text-[#0F172A] dark:text-slate-100 shadow-xs'
                      : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span
                      className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Bab {mod.chapterNumber}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Selesai
                      </span>
                    ) : score !== undefined ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold text-[11px]">
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        Perlu Ulang
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm font-semibold leading-snug">{mod.shortTitle}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {score !== undefined ? `Nilai kuis: ${score}` : `± ${mod.durationMinutes} menit`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Learning Content */}
      <div className="lg:col-span-9 space-y-8">
        {/* Chapter Header Card */}
        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                Bab {currentModule.chapterNumber}
              </span>
              <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              Estimasi {currentModule.durationMinutes} menit
              {bestQuiz !== undefined && (
                <>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                  <span className="tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                    Nilai kuis: {bestQuiz}
                  </span>
                </>
              )}
            </p>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              <button
                type="button"
                disabled={isQuizLocked}
                title={
                  isQuizLocked
                    ? 'Kumpulkan jawaban kuis terlebih dahulu untuk membuka kembali materi'
                    : undefined
                }
                onClick={() => {
                  if (!isQuizLocked) setActiveTab('materi');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isQuizLocked
                    ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    : activeTab === 'materi'
                    ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-slate-100 shadow-xs cursor-pointer'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 cursor-pointer'
                }`}
              >
                {isQuizLocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                Baca Materi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('kuis')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'kuis'
                    ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100'
                }`}
              >
                Kuis ({currentModule.quiz.length} soal)
              </button>
            </div>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-slate-100 text-balance leading-tight">
              {currentModule.title}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed max-w-3xl">
              {currentModule.subtitle}
            </p>
          </div>

          {resolvedModuleImage && (
            <div className="illustration-plate rounded-2xl aspect-[16/8] max-h-[360px] w-full p-2 sm:p-3 flex items-center justify-center">
              {!imgError ? (
                <img
                  src={resolvedModuleImage}
                  alt={currentModule.imageAlt || currentModule.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="illustration-img w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-600 dark:text-slate-300 p-6">
                  <Code2 className="w-10 h-10 text-[#0284C7] dark:text-sky-400 mb-2" />
                  <p className="text-sm font-medium">{currentModule.shortTitle}</p>
                </div>
              )}
            </div>
          )}

          {/* Objectives */}
          {currentModule.objectives.length > 0 && (
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                Yang Akan Kamu Pelajari
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {currentModule.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {activeTab === 'materi' ? (
          <div key="tab-materi" className="space-y-6 animate-fade-up">
            {currentModule.sections.map((section, idx) => (
              <section
                key={idx}
                className="card-surface rounded-2xl p-6 sm:p-7 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                  {section.title}
                </h2>
                <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-[70ch]">
                  {section.body}
                </p>

                <ModuleSectionDiagram moduleId={currentModule.id} sectionIndex={idx} />

                {section.codeExample && (
                  <pre className="rounded-xl bg-[#0F172A] dark:bg-[#070D19] text-slate-100 p-4 sm:p-5 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed border border-slate-800">
                    {section.codeExample}
                  </pre>
                )}

                {section.keyPoints && section.keyPoints.length > 0 && (
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 pt-1">
                    {section.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] dark:bg-[#38BDF8] mt-2 shrink-0" />
                        <span className="leading-relaxed max-w-[68ch]">{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.tip && (
                  <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    <strong className="text-[#0284C7] dark:text-[#38BDF8]">Tips Mudah:</strong> {section.tip}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Bagian {idx + 1} dari {currentModule.sections.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleUnderstood(idx)}
                    className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      understoodSections.includes(idx)
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-500'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {understoodSections.includes(idx) ? 'Sudah Paham' : 'Tandai Paham'}
                  </button>
                </div>
              </section>
            ))}

            {renderSimulator()}

            <div className="card-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  if (!isCompleted) setBurstTrigger((b) => b + 1);
                  void onCompleteModule(currentModule.id);
                }}
                className={`btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Sudah Selesai' : 'Tandai Bab Selesai'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('kuis');
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
              >
                Kerjakan Kuis Bab {currentModule.chapterNumber}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div key="tab-kuis" className="card-surface rounded-2xl p-6 sm:p-8 space-y-6 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
                  Kuis Bab {currentModule.chapterNumber}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {submittedResult
                    ? 'Kuis selesai. Baca pembahasan di bawah atau kembali ke materi.'
                    : `Jawab semua ${currentModule.quiz.length} soal dan kumpulkan untuk membuka kembali materi. Nilai 60 ke atas menandai bab selesai.`}
                </p>
              </div>
              {submittedResult && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmittedResult(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Kuis
                </button>
              )}
            </div>

            {currentModule.quiz.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Belum ada soal kuis untuk bab ini. Guru dapat menambahkannya di Portal Admin.
              </div>
            ) : (
              <>
                {submittedResult && (
                  <div
                    className={`animate-spring-pop rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
                      submittedResult.score >= 60
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/80'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/80'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        Nilai Kuis Kamu: {submittedResult.score} / 100
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
                        Benar {submittedResult.correct} dari {currentModule.quiz.length} soal.
                        {submittedResult.score >= 60
                          ? ' Bagus sekali! Kamu siap lanjut ke bab berikutnya.'
                          : ' Baca pembahasan di bawah lalu coba ulangi ya.'}
                      </p>
                    </div>
                    {nextMod ? (
                      <button
                        type="button"
                        onClick={() => onSelectModule(nextMod.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                      >
                        Lanjut Bab {nextMod.chapterNumber}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onStartPostTest}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                      >
                        Kerjakan Tes Akhir
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {/* Quick clickable question progress pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                    Lompat ke soal:
                  </span>
                  {currentModule.quiz.map((q, qIdx) => {
                    const hasAns = answers[qIdx] !== undefined;
                    const isRight = submittedResult && answers[qIdx] === q.correctIndex;
                    const isWrong = submittedResult && hasAns && answers[qIdx] !== q.correctIndex;
                    let pillCls =
                      'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                    if (isRight) {
                      pillCls =
                        'bg-emerald-600 text-white border-emerald-600';
                    } else if (isWrong) {
                      pillCls =
                        'bg-red-500 text-white border-red-500';
                    } else if (hasAns) {
                      pillCls =
                        'bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0284C7] dark:border-sky-500';
                    }
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          document
                            .getElementById(`mod-q-${qIdx}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className={`btn-press w-8 h-8 rounded-lg border font-mono text-xs font-bold tabular-nums cursor-pointer ${pillCls}`}
                      >
                        {qIdx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-6">
                  {currentModule.quiz.map((q, qIdx) => {
                    const picked = answers[qIdx];
                    const isCorrect = picked === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        id={`mod-q-${qIdx}`}
                        className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800 last:border-b-0 scroll-mt-24"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Soal {qIdx + 1} · {q.indicator}
                        </p>
                        <p className="text-sm sm:text-[15px] font-medium text-slate-900 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                          {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {q.options.map((opt, optIdx) => {
                            const chosen = picked === optIdx;
                            let style =
                              'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-300 dark:hover:border-[#38BDF8]';
                            let badgeStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
                            if (submittedResult) {
                              if (optIdx === q.correctIndex) {
                                style = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-medium';
                                badgeStyle = 'bg-emerald-600 text-white';
                              } else if (chosen && optIdx !== q.correctIndex) {
                                style = 'bg-red-50 dark:bg-red-950/50 border-red-400 text-red-950 dark:text-red-200';
                                badgeStyle = 'bg-red-600 text-white';
                              } else {
                                style = 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-500';
                              }
                            } else if (chosen) {
                              style = 'bg-sky-50 dark:bg-sky-950/60 border-[#0284C7] dark:border-[#38BDF8] text-[#0F172A] dark:text-slate-100 font-medium';
                              badgeStyle = 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={Boolean(submittedResult)}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                                className={`btn-press text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                              >
                                <span
                                  className={`font-mono text-[11px] font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="leading-relaxed">{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {submittedResult && (
                          <div
                            className={`rounded-xl px-4 py-3 text-xs leading-relaxed flex items-start gap-2 ${
                              isCorrect
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 border border-emerald-100 dark:border-emerald-800/60'
                                : 'bg-red-50/80 dark:bg-red-950/40 text-red-950 dark:text-red-200 border border-red-100 dark:border-red-800/60'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700 dark:text-red-400" />
                            )}
                            <span>
                              <strong>{isCorrect ? 'Benar!' : 'Kurang tepat.'}</strong>{' '}
                              {q.explanation}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!submittedResult && (
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Sudah dijawab: <strong className="text-slate-800 dark:text-slate-100">{Object.keys(answers).length}</strong> dari {currentModule.quiz.length} soal
                    </p>
                    <button
                      type="button"
                      disabled={
                        Object.keys(answers).length < currentModule.quiz.length || submitting
                      }
                      onClick={handleQuizSubmit}
                      className="px-6 py-2.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Memeriksa...' : 'Kumpulkan Jawaban'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Prev / Next Chapter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          {prevMod ? (
            <button
              type="button"
              onClick={() => onSelectModule(prevMod.id)}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer text-left"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Bab {prevMod.chapterNumber}: {prevMod.shortTitle}</span>
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}
          {nextMod && (
            <button
              type="button"
              onClick={() => onSelectModule(nextMod.id)}
              className="inline-flex items-center justify-end sm:justify-start gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer text-right sm:text-left"
            >
              <span>Bab {nextMod.chapterNumber}: {nextMod.shortTitle}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
