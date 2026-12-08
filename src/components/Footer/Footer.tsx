import React from 'react';
import { Aperture, ArrowUpRight, RotateCcw } from 'lucide-react';
import type { LearningProgress } from '../../types/photography';
import { EXPERIMENTS } from '../../data/experiments';
import { SCIENCE_TOPICS } from '../../data/science';

interface FooterProps {
  progress: LearningProgress;
  onBeginExperiment: () => void;
  onResetProgress: () => void;
  onJumpTo: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  progress,
  onBeginExperiment,
  onResetProgress,
  onJumpTo,
}) => {
  return (
    <>
      {/* Editorial Closing Statement */}
      <section
        id="about"
        className="border-t border-[#dad3c5] bg-[#171715] px-4 py-20 text-[#f4f0e8] sm:px-6 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-5xl space-y-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#b85a28]">
            Closing Monograph
          </p>

          <h2 className="font-editorial text-3xl leading-[1.15] sm:text-4xl lg:text-5xl">
            PHOTOGRAPHY IS NOT JUST ABOUT WHAT YOU SEE.
            <br />
            IT IS ABOUT HOW YOU CHOOSE TO SEE IT.
          </h2>

          <div className="pt-2">
            <button
              type="button"
              onClick={onBeginExperiment}
              className="inline-flex items-center gap-2 border border-[#f4f0e8] bg-[#f4f0e8] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#171715] transition-colors hover:border-[#b85a28] hover:bg-[#b85a28] hover:text-[#f4f0e8]"
            >
              Begin Your Experiment
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          {/* Subtle Local Exhibition Ledger */}
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/10 pt-8 text-left text-xs">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#a8a399]">
                Guided Experiments
              </div>
              <div className="mt-1 font-mono-tech text-base text-[#f4f0e8]">
                {progress.completedExperiments.length} / {EXPERIMENTS.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#a8a399]">
                Concepts Explored
              </div>
              <div className="mt-1 font-mono-tech text-base text-[#f4f0e8]">
                {progress.conceptsExplored.length} / {SCIENCE_TOPICS.length}
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-[#a8a399]">
                  Studio Runs
                </div>
                <div className="mt-1 font-mono-tech text-base text-[#f4f0e8]">
                  {progress.experimentsRun}
                </div>
              </div>
              <button
                type="button"
                onClick={onResetProgress}
                title="Reset local progress"
                className="inline-flex items-center gap-1 text-[11px] text-[#a8a399] transition hover:text-[#f4f0e8]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#121210] px-4 py-10 text-xs text-[#a8a399] sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#f4f0e8]">
              <Aperture className="h-4 w-4 text-[#b85a28]" />
              <span className="font-editorial tracking-[0.18em]">
                FOCUS — BEYOND WHAT YOU SEE
              </span>
            </div>
            <p className="max-w-lg text-[11px] leading-relaxed text-[#77746e]">
              An interactive optical exhibition powered by thin-lens depth-of-field physics
              and multi-plane photographic rendering. All calculations run locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.16em]">
            {[
              { id: 'discover', label: 'Discover' },
              { id: 'studio', label: 'Studio' },
              { id: 'science', label: 'The Science' },
              { id: 'experiments', label: 'Experiments' },
              { id: 'compare', label: 'Compare' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpTo(item.id)}
                className="transition hover:text-[#f4f0e8]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
};
