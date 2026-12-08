import React, { useEffect, useMemo, useState } from 'react';
import { Check, Circle, Lightbulb, RotateCcw } from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import type { CameraSettings, SensorId } from '../../types/photography';
import { calculateDepthOfFieldFromSettings } from '../../engine/depthOfField';
import { formatAperture, formatDistance } from '../../engine/units';
import { PhotographyScene } from '../PhotographyScene/PhotographyScene';

interface ExperimentCardsProps {
  completedExperiments: string[];
  onCompleteExperiment: (id: string) => void;
  onOpenInStudio: (settings: CameraSettings) => void;
}

export const ExperimentCards: React.FC<ExperimentCardsProps> = ({
  completedExperiments,
  onCompleteExperiment,
  onOpenInStudio,
}) => {
  const [activeId, setActiveId] = useState(EXPERIMENTS[0].id);
  const activeExp = useMemo(
    () => EXPERIMENTS.find((e) => e.id === activeId) ?? EXPERIMENTS[0],
    [activeId]
  );

  const [expSettings, setExpSettings] = useState<CameraSettings>(
    activeExp.initialSettings
  );
  const [showHint, setShowHint] = useState(false);

  const selectExperiment = (id: string) => {
    const next = EXPERIMENTS.find((e) => e.id === id) ?? EXPERIMENTS[0];
    setActiveId(next.id);
    setExpSettings(next.initialSettings);
    setShowHint(false);
  };

  const result = useMemo(
    () => calculateDepthOfFieldFromSettings(expSettings),
    [expSettings]
  );

  const criteriaResults = useMemo(
    () =>
      activeExp.criteria.map((c) => ({
        ...c,
        passed: c.check(expSettings, result),
      })),
    [activeExp, expSettings, result]
  );

  const allPassed = criteriaResults.every((c) => c.passed);

  useEffect(() => {
    if (allPassed) {
      onCompleteExperiment(activeExp.id);
    }
  }, [allPassed, activeExp.id, onCompleteExperiment]);

  return (
    <section
      id="experiments"
      className="border-b border-[#dad3c5] bg-[#ebe5d8] px-4 py-20 text-[#242320] sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#c2b9a7] pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b85a28]">
              Guided Photography Experiments
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">
              Test Optical Hypotheses in Practice.
            </h2>
          </div>

          <div className="font-mono-tech text-xs text-[#77746e]">
            {completedExperiments.length} / {EXPERIMENTS.length} EXPERIMENTS COMPLETED
          </div>
        </div>

        {/* 4 Experiment Cards Selector */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIMENTS.map((exp) => {
            const isActive = exp.id === activeExp.id;
            const isDone = completedExperiments.includes(exp.id);
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => selectExperiment(exp.id)}
                className={`flex flex-col justify-between border p-5 text-left transition ${
                  isActive
                    ? 'border-[#242320] bg-[#faf7f2]'
                    : 'border-[#c2b9a7] bg-[#f4f0e8] hover:border-[#242320]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider">
                    <span className="text-[#b85a28]">Experiment {exp.number}</span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-[#4b5642]">
                        <Check className="h-3 w-3" />
                        Done
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-editorial text-xl text-[#242320]">
                    {exp.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#77746e]">
                    {exp.subtitle}
                  </p>
                </div>
                <div className="mt-4 border-t border-[#dad3c5] pt-2.5 font-mono-tech text-[10px] text-[#77746e]">
                  {exp.targetSummary}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Experiment Workbench */}
        <div className="grid items-start gap-6 border border-[#c2b9a7] bg-[#171715] p-5 text-[#f4f0e8] sm:p-7 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <PhotographyScene settings={expSettings} result={result} compact />

            <div className="grid grid-cols-3 gap-3 border border-white/10 bg-[#1f1e1b] p-3 font-mono-tech text-xs">
              <div>
                <div className="text-[10px] text-[#a8a399]">Near Limit</div>
                <div className="mt-0.5 text-[#f4f0e8]">
                  {result.isValid ? formatDistance(result.nearFocusDistanceM) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#a8a399]">Far Limit</div>
                <div className="mt-0.5 text-[#f4f0e8]">
                  {result.isValid ? formatDistance(result.farFocusDistanceM) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#a8a399]">Total DoF</div>
                <div className="mt-0.5 text-[#df8654]">
                  {result.isValid ? formatDistance(result.totalDepthOfFieldM) : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#df8654]">
                    Experiment {activeExp.number}
                  </span>
                  <h3 className="mt-1 font-editorial text-2xl">{activeExp.title}</h3>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    title="Show optical hint"
                    className="border border-white/15 px-2.5 py-1.5 text-xs text-[#a8a399] hover:text-[#f4f0e8]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectExperiment(activeExp.id)}
                    title="Reset experiment"
                    className="border border-white/15 px-2.5 py-1.5 text-xs text-[#a8a399] hover:text-[#f4f0e8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#a8a399]">
                {activeExp.objective}
              </p>

              {showHint && (
                <div className="border-l-2 border-[#b85a28] bg-[#1f1e1b] px-3 py-2 text-xs text-[#f4f0e8]">
                  {activeExp.hint}
                </div>
              )}

              {/* Interactive Sliders */}
              <div className="space-y-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-[#a8a399]">Aperture</span>
                    <span className="font-mono-tech text-[#df8654]">
                      {formatAperture(expSettings.aperture)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.4}
                    max={22}
                    step={0.2}
                    value={expSettings.aperture}
                    onChange={(e) =>
                      setExpSettings((p) => ({
                        ...p,
                        aperture: parseFloat(e.target.value),
                      }))
                    }
                    aria-label="Experiment aperture"
                    className="darkroom-range"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-[#a8a399]">Focal Length</span>
                    <span className="font-mono-tech">{expSettings.focalLengthMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={200}
                    step={1}
                    value={expSettings.focalLengthMm}
                    onChange={(e) =>
                      setExpSettings((p) => ({
                        ...p,
                        focalLengthMm: parseInt(e.target.value, 10),
                      }))
                    }
                    aria-label="Experiment focal length"
                    className="darkroom-range"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-[#a8a399]">Subject Distance</span>
                    <span className="font-mono-tech">
                      {formatDistance(expSettings.subjectDistanceM)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.1}
                    value={expSettings.subjectDistanceM}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setExpSettings((p) => ({
                        ...p,
                        subjectDistanceM: val,
                      }));
                    }}
                    aria-label="Experiment subject distance"
                    className="darkroom-range"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-[#a8a399]">Focus Distance</span>
                    <span className="font-mono-tech text-[#df8654]">
                      {formatDistance(expSettings.focusDistanceM)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={25}
                    step={0.1}
                    value={
                      Number.isFinite(expSettings.focusDistanceM)
                        ? expSettings.focusDistanceM
                        : 25
                    }
                    onChange={(e) =>
                      setExpSettings((p) => ({
                        ...p,
                        focusDistanceM: parseFloat(e.target.value),
                      }))
                    }
                    aria-label="Experiment focus distance"
                    className="darkroom-range"
                  />
                </div>

                <div className="flex gap-1.5 pt-1">
                  {(['full-frame', 'aps-c', 'mft'] as SensorId[]).map((sid) => (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => setExpSettings((p) => ({ ...p, sensorId: sid }))}
                      className={`border px-2.5 py-1 font-mono-tech text-[10px] uppercase ${
                        expSettings.sensorId === sid
                          ? 'border-[#b85a28] bg-[#b85a28]/20 text-[#f4f0e8]'
                          : 'border-white/10 text-[#a8a399]'
                      }`}
                    >
                      {sid}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setExpSettings((p) => ({
                        ...p,
                        focusDistanceM: p.subjectDistanceM,
                      }))
                    }
                    className="ml-auto border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] text-[#f4f0e8] hover:border-[#b85a28]"
                  >
                    Match Focus
                  </button>
                </div>
              </div>

              {/* Criteria Checklist */}
              <div className="space-y-1.5 border-t border-white/10 pt-3">
                {criteriaResults.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-start gap-2 text-xs ${
                      c.passed ? 'text-[#a3b899]' : 'text-[#a8a399]'
                    }`}
                  >
                    {c.passed ? (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a3b899]" />
                    ) : (
                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#77746e]" />
                    )}
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>

              {allPassed && (
                <div className="border border-[#4b5642] bg-[#4b5642]/20 p-3.5 text-xs leading-relaxed text-[#e6eedf]">
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#a3b899]">
                    Experiment Complete
                  </div>
                  <p className="mt-1">{activeExp.explanation}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenInStudio(expSettings)}
              className="w-full border border-white/25 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f4f0e8] transition hover:border-[#b85a28] hover:bg-[#b85a28]"
            >
              Load Setup in Full Camera Studio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
