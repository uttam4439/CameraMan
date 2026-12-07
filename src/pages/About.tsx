import React from 'react';
import { ArrowRight, BookOpen, Cpu, HardDrive, RotateCcw } from 'lucide-react';
import type { AppRoute, LearningProgress } from '../types/photography';
import { MISSIONS } from '../data/missions';
import { LESSONS } from '../data/lessons';

interface AboutProps {
  progress: LearningProgress;
  onResetProgress: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const About: React.FC<AboutProps> = ({
  progress,
  onResetProgress,
  onNavigate,
}) => {
  return (
    <div className="min-h-screen bg-[#f6f3ec] editorial-grid-bg px-4 py-12 text-[#141418] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="border-b border-[#141418]/10 pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c46a18]">
            About FOCUS
          </p>
          <h1 className="mt-2 font-editorial text-4xl leading-tight sm:text-5xl">
            Photography science made tangible, visual, and intuitive.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#46433e]">
            FOCUS — Beyond What You See was created as an interactive optical atelier. Instead
            of memorizing tables or guessing why portraits blur while landscapes stay crisp,
            photographers can directly observe how aperture, focal length, distance, and sensor
            geometry shape light.
          </p>
        </div>

        {/* Optical Model Transparency */}
        <section className="rounded-2xl border border-[#141418]/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#c46a18]">
            <Cpu className="h-4 w-4" />
            Calculation Engine &amp; Rendering Transparency
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5b5852]">
                Hyperfocal Distance
              </div>
              <div className="mt-2 font-mono-tabular text-xs font-semibold text-[#141418]">
                H = f² / (N × CoC) + f
              </div>
            </div>
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5b5852]">
                Near Focus Limit
              </div>
              <div className="mt-2 font-mono-tabular text-xs font-semibold text-[#141418]">
                Dn = (H × s) / (H + s − f)
              </div>
            </div>
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5b5852]">
                Far Focus Limit
              </div>
              <div className="mt-2 font-mono-tabular text-xs font-semibold text-[#141418]">
                Df = (H × s) / (H − s + f)
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#5b5852]">
            All numerical telemetry (hyperfocal, near/far boundaries, total depth of field,
            horizontal field of view, and Circle of Confusion ratios) is calculated in
            millimeters using thin-lens geometric optics with sensor-specific CoC benchmarks
            (Full Frame 0.030 mm, APS-C 0.020 mm, Micro Four Thirds 0.015 mm).
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#5b5852]">
            The interactive canvas uses multi-plane optical blur derived directly from each
            plane’s calculated Circle of Confusion to provide responsive, illustrative feedback.
            Real-world lenses also exhibit optical vignetting, cat’s-eye bokeh, and focus
            breathing that vary by optical formula.
          </p>
        </section>

        {/* Local Learning Progress & Offline Readiness */}
        <section className="rounded-2xl border border-[#141418]/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#c46a18]">
              <HardDrive className="h-4 w-4" />
              Local Learning Progress &amp; Offline Storage
            </div>

            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#141418]/15 px-3 py-1.5 text-xs font-medium text-[#5b5852] transition hover:border-red-500/40 hover:text-red-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Local Progress
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-xs text-[#5b5852]">Missions Completed</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#141418]">
                {progress.completedMissions.length} / {MISSIONS.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-xs text-[#5b5852]">Concepts Discovered</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#141418]">
                {progress.conceptsDiscovered.length} / {LESSONS.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#141418]/10 bg-[#faf7f2] p-4">
              <div className="text-xs text-[#5b5852]">Experiments Performed</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#141418]">
                {progress.experimentsPerformed}
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#5b5852]">
            Progress and saved A/B experiment comparisons persist locally in your browser’s
            storage with zero account required. Once loaded, FOCUS caches core assets locally so
            you can keep experimenting offline.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-2 rounded-full bg-[#141418] px-5 py-2.5 text-xs font-semibold text-[#f6f3ec] transition hover:bg-[#2a2a32]"
            >
              Open Simulator
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex items-center gap-2 rounded-full border border-[#141418]/20 px-5 py-2.5 text-xs font-semibold text-[#141418] transition hover:border-[#141418]/40"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Browse Lessons
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
