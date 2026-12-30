import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  History,
  Lock,
  RotateCcw,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  clearLocalDraft,
  loadLocalDraft,
  saveLocalDraft,
} from '../lib/storage';
import { useCountUp } from '../hooks/useCountUp';
import { CelebrationBurst } from './CelebrationBurst';
import { LearningModule, ModuleId, QuizQuestion, StudentProgressState } from '../types';

export type EvalMode = 'overview' | 'pretest' | 'posttest';

interface EvaluationViewProps {
  mode: EvalMode;
  onModeChange: (mode: EvalMode) => void;
  modules: LearningModule[];
  preTestQuestions: QuizQuestion[];
  postTestQuestions: QuizQuestion[];
  progress: StudentProgressState;
  onSubmitAssessment: (
    type: 'pretest' | 'posttest',
    score: number,
    correctCount: number,
    totalQuestions: number,
    answers: number[]
  ) => Promise<void>;
  onOpenModule: (moduleId: ModuleId) => void;
  isDark?: boolean;
}

const PRE_DRAFT_KEY = 'algoloka_network_pretest_draft_v3';
const POST_DRAFT_KEY = 'algoloka_network_posttest_draft_v3';

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  mode,
  onModeChange,
  modules,
  preTestQuestions,
  postTestQuestions,
  progress,
  onSubmitAssessment,
  onOpenModule,
  isDark = false,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPostReview, setShowPostReview] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);

  const isPre = mode === 'pretest';
  const activeQuestions: QuizQuestion[] = isPre ? preTestQuestions : postTestQuestions;
  const draftKey = isPre ? PRE_DRAFT_KEY : POST_DRAFT_KEY;
  const isLocked = isPre ? progress.preTestScore !== null : progress.postTestScore !== null;

  useEffect(() => {
    if (mode === 'pretest' || mode === 'posttest') {
      setQuestionIndex(0);
      setConfirmOpen(false);
      setAnswers(loadLocalDraft(draftKey));
    }
  }, [mode, draftKey]);

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    const next = { ...answers, [qIdx]: optIdx };
    setAnswers(next);
    saveLocalDraft(draftKey, next);
  };

  useEffect(() => {
    if (!confirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmOpen]);

  const handleConfirmSubmit = async () => {
    if (mode !== 'pretest' && mode !== 'posttest') return;
    if (activeQuestions.length === 0) return;
    setSubmitting(true);
    let correct = 0;
    const ordered: number[] = [];
    activeQuestions.forEach((q, idx) => {
      const picked = answers[idx] ?? -1;
      ordered.push(picked);
      if (picked === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / activeQuestions.length) * 100);
    try {
      await onSubmitAssessment(mode, score, correct, activeQuestions.length, ordered);
      clearLocalDraft(draftKey);
      setConfirmOpen(false);
      setBurstTrigger((b) => b + 1);
      if (mode === 'posttest') setShowPostReview(true);
      onModeChange('overview');
    } finally {
      setSubmitting(false);
    }
  };

  const chartData = [
    { name: 'Pre-Test', nilai: progress.preTestScore ?? 0 },
    { name: 'Post-Test', nilai: progress.postTestScore ?? 0 },
  ];

  const diff =
    progress.preTestScore !== null && progress.postTestScore !== null
      ? progress.postTestScore - progress.preTestScore
      : null;

  const quizScoresList = modules
    .map((m) => progress.quizBestScores[m.id])
    .filter((v): v is number => typeof v === 'number');
  const quizAvg =
    quizScoresList.length > 0
      ? (quizScoresList.reduce((s, n) => s + n, 0) / quizScoresList.length).toFixed(1)
      : 'Belum';

  const nGainPct =
    progress.nGain !== null ? Math.max(0, Math.min(100, Math.round(progress.nGain * 100))) : 0;
  const animatedDiff = useCountUp(diff ?? 0, 600);
  const animatedNGainRaw = useCountUp(Math.round((progress.nGain ?? 0) * 100), 650);
  const animatedNGainPct = useCountUp(nGainPct, 650);

  if (mode === 'pretest' || mode === 'posttest') {
    if (isLocked) {
      return (
        <div className="max-w-2xl mx-auto py-12 animate-fade-up">
          <div className="card-surface rounded-2xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100">
              {isPre ? 'Tes Awal Sudah Selesai' : 'Tes Akhir Sudah Selesai'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Demi keabsahan data, nilai{' '}
              <strong>{isPre ? 'Tes Awal (Pre-Test)' : 'Tes Akhir (Post-Test)'}</strong> dikunci setelah dikumpulkan. Nilaimu:{' '}
              <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                {isPre ? progress.preTestScore : progress.postTestScore} / 100
              </strong>
              .
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kalau perlu mengulang, guru dapat mereset tes ini melalui halaman Rekap.
            </p>
            <button
              type="button"
              onClick={() => onModeChange('overview')}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
            >
              Kembali ke Ringkasan Nilai
            </button>
          </div>
        </div>
      );
    }

    const currentQ = activeQuestions[questionIndex];
    const answeredCount = Object.keys(answers).length;
    const allAnswered = answeredCount === activeQuestions.length;
    const answeredPct =
      activeQuestions.length > 0 ? Math.round((answeredCount / activeQuestions.length) * 100) : 0;

    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-16 animate-fade-up">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => onModeChange('overview')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] mb-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Evaluasi
              </button>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100">
                {isPre ? 'Tes Awal (Pre-Test)' : 'Tes Akhir (Post-Test)'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {activeQuestions.length} soal pilihan ganda · Jawabanmu tersimpan sementara secara otomatis.
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Progres Pengerjaan</p>
              <p className="font-mono text-lg font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {answeredCount} / {activeQuestions.length} ({answeredPct}%)
              </p>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all duration-300 ease-out"
              style={{ width: `${answeredPct}%` }}
            />
          </div>
        </div>

        {/* Question Navigator Strip */}
        <div className="card-surface rounded-2xl p-4 flex flex-wrap gap-2">
          {activeQuestions.map((q, idx) => {
            const answered = answers[idx] !== undefined;
            const current = idx === questionIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setQuestionIndex(idx)}
                className={`w-9 h-9 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer tabular-nums ${
                  current
                    ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950 border-[#0284C7] dark:border-[#38BDF8]'
                    : answered
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentQ && (
          <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Soal {questionIndex + 1} dari {activeQuestions.length}
              </span>
              <span>{currentQ.indicator}</span>
            </div>

            <p className="text-base sm:text-lg font-medium text-[#0F172A] dark:text-slate-100 leading-relaxed whitespace-pre-line">
              {currentQ.question}
            </p>

            <div className="space-y-3">
              {currentQ.options.map((opt, optIdx) => {
                const selected = answers[questionIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(questionIndex, optIdx)}
                    className={`btn-press w-full text-left px-5 py-3.5 rounded-xl border text-sm sm:text-[15px] transition-all flex items-start gap-3 cursor-pointer ${
                      selected
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-[#0284C7] dark:border-[#38BDF8] text-[#0F172A] dark:text-slate-100 font-medium'
                        : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-[#38BDF8]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={questionIndex === 0}
                onClick={() => setQuestionIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <div className="flex items-center gap-2">
                {questionIndex < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setQuestionIndex((i) => Math.min(activeQuestions.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                  >
                    Berikutnya
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!allAnswered}
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Kumpulkan Jawaban
                  </button>
                )}
              </div>
            </div>

            {!allAnswered && questionIndex === activeQuestions.length - 1 && (
              <p className="animate-shake text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl px-4 py-2.5">
                Masih ada {activeQuestions.length - answeredCount} soal yang belum dijawab. Ketuk nomor soal di atas untuk melengkapi.
              </p>
            )}
          </div>
        )}

        {confirmOpen &&
          createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 animate-fade-in"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-submit-title"
              onClick={() => setConfirmOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-pop"
              >
                <h2
                  id="confirm-submit-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  Kumpulkan {isPre ? 'Tes Awal' : 'Tes Akhir'}?
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Semua {activeQuestions.length} soal sudah terisi. Setelah dikumpulkan, nilaimu langsung disimpan dan tidak bisa diubah lagi.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cek Lagi
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmSubmit}
                    className="px-5 py-2 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Menyimpan...' : 'Ya, Kumpulkan'}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 animate-fade-up">
      <CelebrationBurst trigger={burstTrigger} />
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="font-display text-3xl font-bold text-[#0F172A] dark:text-slate-100">
          Tes &amp; Nilai Belajarmu
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-3xl leading-relaxed">
          Kerjakan Tes Awal sebelum membaca materi, lalu selesaikan Tes Akhir setelah menuntaskan {modules.length} bab untuk melihat peningkatan belajarmu.
        </p>
      </div>

      {/* Assessment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <p className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mb-2">
              Langkah 01 · {preTestQuestions.length} soal pilihan ganda
            </p>
            <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
              Tes Awal (Pre-Test)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Mengukur pemahaman awalmu tentang jaringan komputer, internet, media kabel/Wi-Fi, topologi, dan keamanan digital.
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Nilaimu</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                {progress.preTestScore !== null ? `${progress.preTestScore} / 100` : 'Belum'}
              </p>
            </div>
            {progress.preTestScore === null ? (
              <button
                type="button"
                onClick={() => onModeChange('pretest')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
              >
                Mulai Tes Awal
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Selesai
              </span>
            )}
          </div>
        </div>

        <div className="card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <p className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mb-2">
              Langkah 02 · {postTestQuestions.length} soal setara
            </p>
            <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
              Tes Akhir (Post-Test)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Mengukur pemahaman akhir setelah belajar {modules.length} modul dan simulasi. Hasilnya langsung dibandingkan dengan Tes Awal.
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Nilaimu</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                {progress.postTestScore !== null ? `${progress.postTestScore} / 100` : 'Belum'}
              </p>
            </div>
            {progress.postTestScore === null ? (
              <button
                type="button"
                onClick={() => onModeChange('posttest')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
              >
                Mulai Tes Akhir
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowPostReview((v) => !v)}
                className="text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:text-sky-800 dark:hover:text-sky-300 cursor-pointer"
              >
                {showPostReview ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* N-Gain & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 card-surface rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <TrendingUp className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              Peningkatan Belajar (N-Gain)
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200">
              g = (Tes Akhir − Tes Awal) / (100 − Tes Awal)
            </div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Kenaikan Poin</p>
                <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                  {diff !== null ? `${diff >= 0 ? '+' : ''}${animatedDiff}` : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Skor N-Gain</p>
                <p className="font-display text-2xl font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                  {progress.nGain !== null ? (animatedNGainRaw / 100).toFixed(2) : '-'}
                </p>
              </div>
            </div>

            {/* Visual N-Gain Benchmark Scale */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <span>0.00</span>
                <span>0.30</span>
                <span>0.70</span>
                <span>1.00</span>
              </div>
              <div className="relative h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                <div className="w-[30%] bg-amber-300/80 dark:bg-amber-500/50" title="Rendah (< 0.30)" />
                <div className="w-[40%] bg-sky-300/80 dark:bg-sky-500/50" title="Sedang (0.30 - 0.69)" />
                <div className="w-[30%] bg-emerald-300/90 dark:bg-emerald-500/60" title="Tinggi (>= 0.70)" />
                {progress.nGain !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-[#0F172A] dark:bg-white rounded-full shadow-xs transition-all duration-500"
                    style={{ left: `calc(${animatedNGainPct}% - 3px)` }}
                  />
                )}
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                <span>Rendah</span>
                <span>Sedang</span>
                <span>Tinggi</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Kategori:{' '}
              <span className="text-[#0284C7] dark:text-[#38BDF8]">{progress.nGainCategory}</span>
            </p>
            <p>Tinggi (≥ 0,70) · Sedang (0,30–0,69) · Rendah (&lt; 0,30).</p>
          </div>
        </div>

        <div className="lg:col-span-7 card-surface rounded-2xl p-6 flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
              Perbandingan Tes Awal &amp; Tes Akhir
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Skala nilai 0 sampai 100</p>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 13, fontWeight: 500 }}
                  axisLine={{ stroke: isDark ? '#334155' : '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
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
                <Bar
                  dataKey="nilai"
                  name="Skor"
                  fill={isDark ? '#38BDF8' : '#0284C7'}
                  radius={[8, 8, 0, 0]}
                  maxBarSize={76}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Riwayat Nilai Saya */}
      <div className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
              Riwayat Nilai Kuis Bab ({modules.length} Modul)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span>
              Sudah kuis:{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {quizScoresList.length}/{modules.length}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <span>
              Belum kuis:{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {Math.max(0, modules.length - quizScoresList.length)}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <span>
              Rata-rata kuis:{' '}
              <strong className="text-slate-900 dark:text-slate-100">{quizAvg}</strong>
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="text-left px-6 py-3 font-semibold">Modul Pembelajaran</th>
                <th className="text-center px-4 py-3 font-semibold">Status</th>
                <th className="text-right px-4 py-3 font-semibold">Nilai Terbaik</th>
                <th className="text-right px-6 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {modules.map((mod) => {
                const done = progress.completedModules.includes(mod.id);
                const score = progress.quizBestScores[mod.id];
                return (
                  <tr key={mod.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mr-2">
                        Bab {mod.chapterNumber}
                      </span>
                      {mod.shortTitle}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Selesai
                        </span>
                      ) : score !== undefined ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          Perlu Ulang
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">Belum</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {score !== undefined ? (
                        <div className="inline-flex items-center gap-2.5">
                          <div className="hidden sm:block w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                score >= 80
                                  ? 'bg-emerald-500'
                                  : score >= 60
                                  ? 'bg-[#0284C7] dark:bg-[#38BDF8]'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                            />
                          </div>
                          <span className="font-mono font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                            {score} / 100
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          Belum kuis
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id)}
                        className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:text-sky-800 dark:hover:text-sky-300 cursor-pointer"
                      >
                        {score !== undefined ? 'Buka' : 'Mulai'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review section after Post-Test */}
      {showPostReview && progress.postTestScore !== null && (
        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-5 animate-fade-in">
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-slate-100">
            Pembahasan Tes Akhir
          </h2>
          <div className="space-y-5">
            {postTestQuestions.map((q, idx) => {
              const userChoice = progress.postTestAnswers[idx];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div key={q.id} className="pb-4 border-b border-slate-100 dark:border-slate-800 last:border-b-0 space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Soal {idx + 1} · {q.indicator}
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-pre-line">
                    {q.question}
                  </p>
                  <p
                    className={`text-xs flex items-start gap-1.5 ${
                      isCorrect
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-red-800 dark:text-red-300'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>
                      Jawaban benar: <strong>{q.options[q.correctIndex]}</strong>. {q.explanation}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {progress.preTestScore !== null && progress.completedModules.length < modules.length && (
        <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed max-w-2xl">
            Tes Awal sudah selesai. Sebelum mengerjakan Tes Akhir, yuk selesaikan semua {modules.length} bab ({progress.completedModules.length}/{modules.length} selesai).
          </p>
          <button
            type="button"
            onClick={() => onOpenModule(modules[0]?.id || 'modul-1')}
            className="px-4 py-2.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer shrink-0"
          >
            Lanjut Belajar
          </button>
        </div>
      )}
    </div>
  );
};
