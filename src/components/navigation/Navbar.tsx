import React, { useEffect, useState } from 'react';
import { Aperture, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onJumpTo: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'discover', label: 'Discover' },
  { id: 'science', label: 'The Science' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'about', label: 'About' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onJumpTo }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLink = (id: string) => {
    onJumpTo(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#dad3c5] bg-[#f4f0e8]/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-[#242320] focus:px-3 focus:py-1.5 focus:text-xs focus:text-[#f4f0e8]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => handleLink('discover')}
          className="group inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b85a28]"
        >
          <Aperture className="h-5 w-5 text-[#b85a28] transition-transform duration-500 group-hover:rotate-45" />
          <span className="font-editorial text-xl tracking-[0.18em] text-[#242320]">
            FOCUS
          </span>
        </button>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link.id)}
                className={`whitespace-nowrap text-xs uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b85a28] ${
                  active
                    ? 'font-semibold text-[#b85a28]'
                    : 'text-[#77746e] hover:text-[#242320]'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleLink('studio')}
            className="whitespace-nowrap border border-[#242320] bg-[#242320] px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-[#f4f0e8] transition-colors hover:border-[#b85a28] hover:bg-[#b85a28]"
          >
            Start Exploring
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#dad3c5] text-[#242320] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#dad3c5] bg-[#f4f0e8] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link.id)}
                className={`px-3 py-3 text-left text-xs uppercase tracking-[0.16em] transition ${
                  activeSection === link.id
                    ? 'font-semibold text-[#b85a28]'
                    : 'text-[#242320]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink('studio')}
              className="mt-2 border border-[#242320] bg-[#242320] px-4 py-3 text-center text-xs font-medium uppercase tracking-[0.16em] text-[#f4f0e8]"
            >
              Start Exploring
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
