import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Edit3,
  RotateCcw,
} from 'lucide-react';
import { HERO_IMAGE, resolveModuleImage } from '../data/curriculum';
import { useCountUp } from '../hooks/useCountUp';
import { ActiveView, LearningModule, ModuleId, StudentProgressState } from '../types';
import { SCHOOL_NAME } from '../utils/kelasUtils';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { QuickFlashcardWidget } from './QuickFlashcardWidget';

interface HomeViewProps {
  modules: LearningModule[];
  progress: StudentProgressState;
  userEmail: string | null;
  onNavigate: (view: ActiveView) => void;
  onOpenModule: (moduleId: ModuleId) => void;
  onStartPreTest: () => void;
  onStartPostTest: () => void;
  onOpenAccountModal: () => void;
}

const ModuleThumb: React.FC<{ mod: LearningModule }> = ({ mod }) => {
  const [failed, setFailed] = useState(false);

  const resolvedImg = resolveModuleImage(mod.image, mod.id);

  if (!resolvedImg || failed) {
    return (
      <div className="aspect-[16/9] w-full bg-gradient-to-br from-sky-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 p-4">
        <Code2 className="w-8 h-8 text-[#0284C7] dark:text-sky-400 mb-1.5" />
        <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          Bab {mod.chapterNumber}
        </span>
      </div>
    );
  }

  return (
    <div className="illustration-plate aspect-[16/9] w-full overflow-hidden border-b border-slate-100/80 dark:border-slate-800/80 p-3 flex items-center justify-center">
      <img
        src={resolvedImg}
        alt={mod.imageAlt || mod.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="illustration-img w-full h-full object-contain group-hover:scale-[1.06]"
      />
    </div>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  modules,
  progress,
  userEmail,
  onNavigate,
  onOpenModule,
  onStartPreTest,
  onStartPostTest,
  onOpenAccountModal,
}) => {
  const [heroError, setHeroError] = useState(false);

  const completedCount = progress.completedModules.length;
  const totalModules = modules.length;
  const completionPct =
    totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;
  const animatedPct = useCountUp(completionPct, 650);

  const nextModule =
    modules.find((m) => !progress.completedModules.includes(m.id)) || modules[0];

  const preDone = progress.preTestScore !== null;
  const allModDone = totalModules > 0 && completedCount >= totalModules;
  const postDone = progress.postTestScore !== null;

  const primaryCta = () => {
    if (!preDone) {
      return {
        label: 'Mulai Tes Awal (Pre-Test)',
        hint: 'Langkah 1 dari 4 · Cek kemampuan awalmu dulu',
        action: onStartPreTest,
      };
    }
    if (nextModule && !allModDone) {
      return {
        label: `Lanjut Bab ${nextModule.chapterNumber}: ${nextModule.shortTitle}`,
        hint: `Langkah 2 dari 4 · ${completedCount} dari ${totalModules} bab selesai`,
        action: () => onOpenModule(nextModule.id),
      };
    }
    if (!postDone) {
      return {
        label: 'Kerjakan Tes Akhir (Post-Test)',
        hint: 'Langkah 3 dari 4 · Semua materi sudah selesai!',
        action: onStartPostTest,
      };
    }
    return {
      label: 'Lihat Hasil & Nilai',
      hint: 'Hebat! Semua langkah belajar sudah tuntas',
      action: () => onNavigate('evaluation'),
    };
  };

  const cta = primaryCta();

  const steps = [
    {
      num: 1,
      title: 'Tes Awal',
      desc: 'Cek pemahaman awalmu',
      done: preDone,
      current: !preDone,
      action: onStartPreTest,
      actionText: preDone ? `Skor: ${progress.preTestScore}` : 'Mulai',
    },
    {
      num: 2,
      title: `Belajar ${totalModules} Bab`,
      desc: 'Baca, simulasi & kuis',
      done: allModDone,
      current: preDone && !allModDone,
      action: () => onNavigate('modules'),
      actionText: `${completedCount}/${totalModules} selesai`,
    },
    {
      num: 3,
      title: 'Tes Akhir',
      desc: 'Uji hasil belajarmu',
      done: postDone,
      current: preDone && allModDone && !postDone,
      action: onStartPostTest,
      actionText: postDone ? `Skor: ${progress.postTestScore}` : 'Mulai',
    },
    {
      num: 4,
      title: 'Peringkat & Nilai',
      desc: 'Lihat peningkatanmu',
      done: postDone && preDone,
      current: preDone && allModDone && postDone,
      action: () => onNavigate('evaluation'),
      actionText: progress.nGain !== null ? `N-Gain ${progress.nGain.toFixed(2)}` : 'Lihat',
    },
  ];

  const greetingName =
    progress.displayName && progress.displayName !== 'Siswa'
      ? progress.displayName.split(' ')[0]
      : '';

  return (
    <div className="space-y-10 sm:space-y-14 pb-16 animate-fade-up">
      {/* Friendly Hero with Single Clear Next Action */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-semibold text-[#0284C7] dark:text-sky-400">
            Halo{greetingName ? `, ${greetingName}` : ''}! · {SCHOOL_NAME}
          </p>
          <h1 className="font-display text-3xl sm:text-[2.6rem] font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.12] text-balance">
            Belajar Jaringan Komputer Jadi Mudah &amp; Seru
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
            Pelajari cara kerja internet lewat {totalModules} bab bergambar, simulasi interaktif, dan kuis singkat berurutan.
          </p>

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={cta.action}
                className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-sky-700 shadow-xs text-center sm:whitespace-nowrap cursor-pointer"
              >
                <span>{cta.label}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('modules')}
                className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 sm:whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                Semua Modul
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{cta.hint}</p>
          </div>

          {/* Identity + Progress bar */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">
                  {progress.displayName || 'Siswa'}
                </strong>
                {progress.className ? ` · Kelas ${progress.className}` : ''}
                <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                <span className="text-xs">
                  {userEmail ? 'Tersimpan online' : 'Tersimpan di browser'}
                </span>
              </span>
              <button
                type="button"
                onClick={onOpenAccountModal}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Ubah Nama / Kelas
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Kemajuan belajarmu</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {completedCount}/{totalModules} bab ({animatedPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-500 ease-out ${
                    completionPct > 0 && completionPct < 100 ? 'progress-track-animated' : ''
                  }`}
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <InteractiveTiltCard maxTilt={4}>
            <div className="illustration-plate rounded-3xl aspect-[16/9] p-1 sm:p-2 flex items-center justify-center">
              {!heroError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Ilustrasi guru dan siswa SMP Indonesia belajar jaringan komputer dengan buku digital dan perangkat Wi-Fi"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="illustration-img w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Code2 className="w-12 h-12 text-[#0284C7] mb-3" />
                  <p className="font-display text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Jaringan Komputer &amp; Internet
                  </p>
                </div>
              )}
            </div>
          </InteractiveTiltCard>
        </div>
      </section>

      {/* Guided Step Checklist + Interactive Warmup (Asymmetric 5/7 Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-label="Langkah belajarmu"
          className="lg:col-span-5 card-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                Langkah Belajarmu
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ikuti urutan 1 sampai 4
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">
              {steps.filter((s) => s.done).length}/4
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            {steps.map((step) => (
              <button
                key={step.num}
                type="button"
                onClick={step.action}
                className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer flex items-center gap-3 ${
                  step.current
                    ? 'bg-sky-50/80 dark:bg-sky-950/35 hover:bg-sky-50 dark:hover:bg-sky-950/50'
                    : 'bg-white dark:bg-[#111A2E] hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                    step.done
                      ? 'bg-emerald-600 text-white'
                      : step.current
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {step.done ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step.num}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-white leading-tight truncate">
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {step.desc}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 tabular-nums px-2 py-1 rounded-md ${
                    step.current
                      ? 'bg-[#0284C7] text-white'
                      : step.done
                      ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  {step.actionText}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Interactive 3D Flashcards & Quick Concept Quiz */}
        <div className="lg:col-span-7">
          <QuickFlashcardWidget />
        </div>
      </div>

      {/* Curriculum Modules Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              Pilih Modul untuk Dipelajari
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Klik salah satu bab di bawah untuk membaca materi, mencoba simulasi, dan mengerjakan kuis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod, idx) => {
            const isCompleted = progress.completedModules.includes(mod.id);
            const bestQuiz = progress.quizBestScores[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                style={{ animationDelay: `${Math.min(idx * 55, 280)}ms` }}
                className="group animate-fade-up text-left w-full card-interactive rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <ModuleThumb mod={mod} />

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">
                        <span className="font-mono font-semibold text-[#0284C7] dark:text-sky-400">
                          Bab {mod.chapterNumber}
                        </span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                        {mod.durationMinutes} menit
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Selesai
                        </span>
                      ) : bestQuiz !== undefined ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          Perlu Ulang
                        </span>
                      ) : (
                        <span>{mod.quiz.length} soal</span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-400 transition-colors leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {mod.subtitle}
                    </p>
                  </div>
                </div>

                <div className="w-full px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300 tabular-nums font-medium">
                    {bestQuiz !== undefined ? `Nilai kuis: ${bestQuiz}` : 'Belum dikerjakan'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7] dark:text-sky-400">
                    {isCompleted ? 'Ulangi Bab' : 'Belajar'}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
