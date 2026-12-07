import React, { useEffect, useState } from 'react';
import { Aperture, Award, BookOpen, Menu, X } from 'lucide-react';
import type { AppRoute, LearningProgress } from '../../types/photography';
import { MISSIONS } from '../../data/missions';
import { LESSONS } from '../../data/lessons';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  progress: LearningProgress;
}

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'simulator', label: 'Simulator' },
  { route: 'missions', label: 'Missions' },
  { route: 'learn', label: 'Learn' },
  { route: 'about', label: 'About' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  progress,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c0c0e]/88 backdrop-blur-xl">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#e58a33] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#0c0c0e]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a33] rounded-lg px-1 py-0.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#141418] text-[#e58a33] transition group-hover:border-[#e58a33]/50">
            <Aperture className="h-4.5 w-4.5" />
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-[0.22em] text-[#f6f3ec]">
              FOCUS
            </span>
            <span className="hidden sm:block text-[10px] tracking-[0.12em] text-[#8f8b84]">
              BEYOND WHAT YOU SEE
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-lg px-3.5 py-2 text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a33] ${
                  active
                    ? 'bg-white/10 text-[#f6f3ec]'
                    : 'text-[#a6a39d] hover:bg-white/[0.04] hover:text-[#f6f3ec]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-1 left-3.5 right-3.5 h-0.5 rounded-full bg-[#e58a33]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Progress Pill & Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSelect('missions')}
            title="View Missions & Learning Progress"
            className="hidden sm:inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#141418] px-3 py-1.5 text-[11px] text-[#d9d5cc] transition hover:border-white/25"
          >
            <span className="inline-flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-[#e58a33]" />
              <span className="font-mono-tabular">
                {progress.completedMissions.length}/{MISSIONS.length}
              </span>
              <span className="hidden lg:inline text-[#8f8b84]">Missions</span>
            </span>
            <span className="h-3 w-px bg-white/15" />
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-[#e58a33]" />
              <span className="font-mono-tabular">
                {progress.conceptsDiscovered.length}/{LESSONS.length}
              </span>
              <span className="hidden lg:inline text-[#8f8b84]">Concepts</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-[#f6f3ec] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-white/10 bg-[#0e0e11] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? 'bg-[#e58a33]/15 text-[#f7b26b] border border-[#e58a33]/35'
                      : 'text-[#d9d5cc] hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#e58a33]" />}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#141418] px-4 py-3 text-xs text-[#a6a39d]">
            <span>
              Missions:{' '}
              <strong className="font-mono-tabular text-[#f6f3ec]">
                {progress.completedMissions.length}/{MISSIONS.length}
              </strong>
            </span>
            <span>
              Concepts:{' '}
              <strong className="font-mono-tabular text-[#f6f3ec]">
                {progress.conceptsDiscovered.length}/{LESSONS.length}
              </strong>
            </span>
            <span>
              Runs:{' '}
              <strong className="font-mono-tabular text-[#f6f3ec]">
                {progress.experimentsPerformed}
              </strong>
            </span>
          </div>
        </nav>
      )}
    </header>
  );
};
