import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import type { AppRoute, CameraSettings, LearningProgress } from '../types/photography';
import { LessonDiagram } from '../components/learning/LessonDiagram';

interface LearnProps {
  progress: LearningProgress;
  onDiscoverConcept: (conceptId: string) => void;
  onTryInSimulator: (preset: Partial<CameraSettings>) => void;
  onNavigate: (route: AppRoute) => void;
}

const LESSON_SIMULATOR_PRESETS: Record<string, Partial<CameraSettings>> = {
  aperture: { aperture: 1.4, focalLengthMm: 50, subjectDistanceM: 2.5, focusDistanceM: 2.5 },
  'depth-of-field': { aperture: 2.8, focalLengthMm: 85, subjectDistanceM: 3.0, focusDistanceM: 3.0 },
  'focal-length': { aperture: 2.8, focalLengthMm: 135, subjectDistanceM: 5.0, focusDistanceM: 5.0 },
  hyperfocal: { aperture: 11, focalLengthMm: 24, subjectDistanceM: 3.0, focusDistanceM: 1.8 },
  'subject-distance': { aperture: 2.8, focalLengthMm: 50, subjectDistanceM: 1.1, focusDistanceM: 1.1 },
};

export const Learn: React.FC<LearnProps> = ({
  progress,
  onDiscoverConcept,
  onTryInSimulator,
  onNavigate,
}) => {
  return (
    <div className="min-h-screen bg-[#f6f3ec] editorial-grid-bg px-4 py-12 text-[#141418] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#141418]/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c46a18]">
              Visual Science Curriculum
            </p>
            <h1 className="mt-2 font-editorial text-4xl leading-tight sm:text-5xl">
              Understand the science behind every beautiful photograph.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5b5852] sm:text-base">
              Interact with each visual diagram below to unlock concepts and build intuition
              for how lenses bend light.
            </p>
          </div>

          <div className="rounded-xl border border-[#141418]/10 bg-white px-4 py-3 text-xs shadow-sm">
            <span className="text-[#5b5852]">Concepts Discovered: </span>
            <strong className="font-mono-tabular text-[#141418]">
              {progress.conceptsDiscovered.length} / {LESSONS.length}
            </strong>
          </div>
        </div>

        {/* Lesson Modules */}
        <div className="space-y-6">
          {LESSONS.map((lesson) => {
            const discovered = progress.conceptsDiscovered.includes(lesson.id);
            return (
              <article
                key={lesson.id}
                onMouseEnter={() => onDiscoverConcept(lesson.id)}
                className="rounded-2xl border border-[#141418]/10 bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[#c46a18]">
                        Concept {lesson.number}
                      </span>

                      {discovered ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Discovered
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDiscoverConcept(lesson.id)}
                          className="rounded-full border border-[#141418]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#5b5852] hover:border-[#c46a18] hover:text-[#c46a18]"
                        >
                          Mark Explored
                        </button>
                      )}
                    </div>

                    <h2 className="font-editorial text-3xl text-[#141418]">
                      {lesson.question}
                    </h2>

                    <p className="text-sm leading-relaxed text-[#46433e]">
                      {lesson.summary}
                    </p>

                    {lesson.keyFormula && (
                      <div className="inline-block rounded-lg border border-[#141418]/10 bg-[#faf7f2] px-3.5 py-2 font-mono-tabular text-xs text-[#141418]">
                        {lesson.keyFormula}
                      </div>
                    )}

                    <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-[#5b5852]">
                      {lesson.takeaways.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e58a33]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDiscoverConcept(lesson.id);
                          onTryInSimulator(LESSON_SIMULATOR_PRESETS[lesson.id] ?? {});
                          onNavigate('simulator');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141418] transition hover:text-[#c46a18]"
                      >
                        Experiment with this in Simulator
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <LessonDiagram
                      visualType={lesson.visualType}
                      onInteract={() => onDiscoverConcept(lesson.id)}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
