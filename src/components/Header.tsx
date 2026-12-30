import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  ClipboardCheck,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { ActiveView } from '../types';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  userEmail: string | null;
  displayName: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
  onSwitchPortal: () => void;
  isAdmin?: boolean;
  onLogin: () => void;
  onLogout: () => void;
}

const STUDENT_NAV_ITEMS: {
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'modules', label: 'Modul', icon: BookOpen },
  { id: 'evaluation', label: 'Evaluasi', icon: ClipboardCheck },
  { id: 'leaderboard', label: 'Peringkat', icon: Trophy },
  { id: 'guide', label: 'Panduan', icon: HelpCircle },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  userEmail,
  displayName,
  isDark,
  onToggleTheme,
  onOpenAccountModal,
  onSwitchPortal,
  isAdmin = false,
  onLogin,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleNavClick = (view: ActiveView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shortName = displayName ? displayName.split(' ')[0].slice(0, 14) : 'Akun';
  const initial = (displayName || userEmail || 'S').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors"
        >
          AlgoLoka
        </button>

        {/* Zone 2: Icon + label navigation for effortless scanning */}
        <nav
          aria-label="Navigasi portal siswa"
          className="hidden md:flex items-center h-full gap-5 lg:gap-6 text-sm font-medium"
        >
          {STUDENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#0284C7] dark:text-sky-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0284C7] dark:bg-sky-400 rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + account button */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />

          {userEmail ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-label="Menu akun"
                className="inline-flex items-center justify-center gap-2 p-1.5 sm:pl-2 sm:pr-3 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-500/25 text-[#0284C7] dark:text-sky-200 font-display text-xs font-bold flex items-center justify-center shrink-0">
                  {initial}
                </span>
                <span className="hidden sm:inline max-w-[100px] truncate">{shortName}</span>
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-xl shadow-[0_16px_40px_-12px_rgba(15,23,42,0.22)] p-1.5 z-20 animate-pop">
                    <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {displayName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenAccountModal();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      Ubah Nama &amp; Kelas
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onSwitchPortal();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        <ArrowLeftRight className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        Kembali ke Portal Guru
                      </button>
                    )}
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar Akun
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Masuk
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] px-4 py-3 space-y-1 animate-fade-in">
          {STUDENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-2.5 ${
                  isActive
                    ? 'bg-sky-50 dark:bg-sky-900/30 text-[#0284C7] dark:text-sky-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <div className="pt-1.5 mt-1.5 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSwitchPortal();
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-2.5"
              >
                <ArrowLeftRight className="w-4 h-4 text-slate-400" />
                Kembali ke Portal Guru
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
