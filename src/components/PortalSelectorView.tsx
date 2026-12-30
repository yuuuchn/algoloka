import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Laptop,
  LogIn,
  MessageSquare,
  Pause,
  Play,
  Router,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { HERO_SHOWCASE } from '../data/curriculum';
import { SCHOOL_NAME } from '../utils/kelasUtils';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { ThemeToggle } from './ThemeToggle';

interface PortalSelectorViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onGoogleLogin: () => void;
  onSelectAdmin: () => void;
}

const ROTATING_TOPICS = [
  'Simulasi Nyata',
  'Topologi Interaktif',
  'Paket Data & IP',
  'Keamanan Digital',
];

export const PortalSelectorView: React.FC<PortalSelectorViewProps> = ({
  isDark,
  onToggleTheme,
  onGoogleLogin,
  onSelectAdmin,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SHOWCASE.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = HERO_SHOWCASE[slideIdx];
  const imgError = Boolean(failedIds[currentSlide.id]);

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas-grid flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
              AlgoLoka
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
              {SCHOOL_NAME} · Fase D
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onSelectAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-400 hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Portal Guru</span>
              <span className="sm:hidden">Guru</span>
            </button>
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} showLabel />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex flex-col justify-center gap-12">
        {/* Hero Intro + Interactive 3D Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-5 animate-fade-up">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.15]">
              <span className="block">Belajar Jaringan</span>
              <span className="block">Komputer dengan</span>
              {/* Fixed-slot vertical swap prevents any layout shift */}
              <span
                className="relative grid overflow-hidden text-[#0284C7] dark:text-sky-400 h-[1.24em]"
                aria-live="polite"
              >
                {ROTATING_TOPICS.map((topic, idx) => {
                  const isActive = idx === slideIdx;
                  const isPrev =
                    idx === (slideIdx - 1 + ROTATING_TOPICS.length) % ROTATING_TOPICS.length;
                  return (
                    <span
                      key={topic}
                      className={`col-start-1 row-start-1 whitespace-nowrap transition-all duration-500 ease-out ${
                        isActive
                          ? 'translate-y-0 opacity-100'
                          : isPrev
                          ? '-translate-y-full opacity-0'
                          : 'translate-y-full opacity-0'
                      }`}
                    >
                      {topic}
                    </span>
                  );
                })}
              </span>
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Masuk dengan akun Google untuk membaca 6 bab materi, mencoba simulator topologi dan IP, serta menyimpan nilai kelasmu. Akun guru otomatis diarahkan ke Dashboard Guru.
            </p>

            {/* Primary Login CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoogleLogin}
                className="group btn-press inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold shadow-[0_10px_24px_-10px_rgba(2,132,199,0.45)] hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Masuk / Daftar dengan Google
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Interactive Topic Preview Switcher + Motion Pause Control */}
            <div className="pt-2 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {HERO_SHOWCASE.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`btn-press px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      idx === slideIdx
                        ? 'bg-[#0284C7] dark:bg-sky-500 border-[#0284C7] dark:border-sky-500 text-white dark:text-slate-950 shadow-xs'
                        : 'bg-white/90 dark:bg-[#111A2E] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-500'
                    }`}
                  >
                    {slide.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Putar pratinjau otomatis' : 'Jeda pratinjau otomatis'}
                  title={paused ? 'Putar otomatis' : 'Jeda otomatis'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-[#111A2E] text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-sky-400 hover:border-sky-300 transition-colors cursor-pointer"
                >
                  {paused ? (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p key={currentSlide.id} className="text-xs text-slate-500 dark:text-slate-400 animate-fade-in">
                <strong className="text-slate-700 dark:text-slate-200">{currentSlide.title}:</strong>{' '}
                {currentSlide.desc}
              </p>
            </div>
          </div>

          <div
            className="lg:col-span-6 space-y-3 animate-fade-up"
            style={{ animationDelay: '90ms' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <InteractiveTiltCard maxTilt={4}>
              <div className="illustration-plate rounded-3xl aspect-[16/9] relative p-1 sm:p-2 flex items-center justify-center">
                {!imgError ? (
                  <img
                    key={currentSlide.id}
                    src={currentSlide.image}
                    alt={currentSlide.alt}
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [currentSlide.id]: true }))
                    }
                    className="illustration-img w-full h-full object-contain animate-pop"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm font-medium text-slate-600 dark:text-slate-300 p-6">
                    {currentSlide.title}
                  </div>
                )}
              </div>
            </InteractiveTiltCard>

            {/* Live Network Packet Flow Indicator */}
            <div className="rounded-xl bg-white/95 dark:bg-[#111A2E]/95 border border-slate-200/90 dark:border-slate-800 px-3.5 py-2.5 flex items-center gap-3">
              <div className="flex-1 min-w-0 flex items-center gap-2">
                {/* Node 1: Klien */}
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center">
                    <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Klien
                  </span>
                </div>

                {/* Track 1 */}
                <div
                  aria-hidden="true"
                  className="flex-1 min-w-[20px] h-[3px] rounded-full bg-slate-200 dark:bg-slate-700 relative overflow-hidden"
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1/4 rounded-full bg-[#0284C7] dark:bg-sky-400 packet-pulse ${
                      paused ? 'is-paused' : ''
                    }`}
                  />
                </div>

                {/* Node 2: Router */}
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <span className="w-6 h-6 rounded-md bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-sky-400 flex items-center justify-center">
                    <Router className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#0284C7] dark:text-sky-400">
                    Router
                  </span>
                </div>

                {/* Track 2 */}
                <div
                  aria-hidden="true"
                  className="flex-1 min-w-[20px] h-[3px] rounded-full bg-slate-200 dark:bg-slate-700 relative overflow-hidden hidden sm:block"
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1/4 rounded-full bg-emerald-500 dark:bg-emerald-400 packet-pulse-delay ${
                      paused ? 'is-paused' : ''
                    }`}
                  />
                </div>

                {/* Node 3: Server */}
                <div className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
                  <span className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Server className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Server
                  </span>
                </div>
              </div>

              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0 pl-3 border-l border-slate-200 dark:border-slate-700">
                {slideIdx + 1}/{HERO_SHOWCASE.length} · {currentSlide.label}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Feature Cards (synced with hero preview) */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: BookOpen,
              title: '6 Bab & Simulasi',
              desc: 'Materi bergambar dan simulator topologi, IP, serta troubleshooting.',
              targetSlide: 2,
              delay: '120ms',
            },
            {
              icon: Award,
              title: 'Evaluasi & Peringkat',
              desc: 'Pre-Test, Post-Test, kuis per bab, dan papan peringkat kelas.',
              targetSlide: 1,
              delay: '190ms',
            },
            {
              icon: MessageSquare,
              title: 'Diskusi & Tanya Guru',
              desc: 'Tanya jawab langsung dengan guru atau diskusi teman sekelas.',
              targetSlide: 3,
              delay: '260ms',
            },
          ].map((item) => {
            const Icon = item.icon;
            const highlighted = slideIdx === item.targetSlide;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setSlideIdx(item.targetSlide)}
                style={{ animationDelay: item.delay }}
                className={`group text-left animate-fade-up rounded-2xl p-5 flex items-start gap-3.5 border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                  highlighted
                    ? 'bg-white dark:bg-[#111A2E] border-[#0284C7] dark:border-sky-400 shadow-sm'
                    : 'bg-white/90 dark:bg-[#111A2E]/90 border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-500/70'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>AlgoLoka · Media Pembelajaran {SCHOOL_NAME}</span>
          <button
            type="button"
            onClick={onSelectAdmin}
            className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            Akses Khusus Guru / Admin
          </button>
        </div>
      </footer>
    </div>
  );
};
