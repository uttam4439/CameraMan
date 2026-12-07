import React from 'react';
import { Aperture } from 'lucide-react';
import type { AppRoute } from '../../types/photography';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-white/10 bg-[#0a0a0c] px-4 py-12 text-[#a6a39d] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-[#f6f3ec]">
            <Aperture className="h-4 w-4 text-[#e58a33]" />
            <span className="text-xs font-semibold tracking-[0.22em]">
              FOCUS — BEYOND WHAT YOU SEE
            </span>
          </div>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#78746d]">
            Understand the science behind every beautiful photograph. Interactive optics,
            thin-lens depth-of-field equations, and studio experimentation — offline-ready.
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-xs">
          {(['home', 'simulator', 'missions', 'learn', 'about'] as AppRoute[]).map(
            (route) => (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                className="capitalize text-[#a6a39d] transition hover:text-[#f6f3ec]"
              >
                {route}
              </button>
            )
          )}
        </div>
      </div>
    </footer>
  );
};
