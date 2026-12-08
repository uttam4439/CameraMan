import React from 'react';
import { ArrowLeftRight, BookmarkPlus, RotateCcw } from 'lucide-react';
import type {
  CameraSettings,
  DepthOfFieldResult,
  ExperimentSnapshot,
} from '../../types/photography';
import { PhotographyScene } from '../PhotographyScene/PhotographyScene';
import { formatAperture, formatDistance } from '../../engine/units';
import { SENSORS } from '../../data/cameraPresets';

interface CompareSettingsProps {
  currentSettings: CameraSettings;
  currentResult: DepthOfFieldResult;
  slotA: ExperimentSnapshot | null;
  slotB: ExperimentSnapshot | null;
  unit: 'm' | 'ft';
  onSaveSlot: (slot: 'slotA' | 'slotB', snapshot: ExperimentSnapshot) => void;
  onLoadSettings: (settings: CameraSettings) => void;
  onReset: () => void;
}

function makeSnapshot(
  label: string,
  settings: CameraSettings,
  result: DepthOfFieldResult
): ExperimentSnapshot {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    settings: { ...settings },
    result: { ...result },
  };
}

export const CompareSettings: React.FC<CompareSettingsProps> = ({
  currentSettings,
  currentResult,
  slotA,
  slotB,
  unit,
  onSaveSlot,
  onLoadSettings,
  onReset,
}) => {
  const renderSlot = (
    key: 'slotA' | 'slotB',
    title: string,
    snapshot: ExperimentSnapshot | null
  ) => (
    <div className="min-w-0 flex flex-col border border-[#dad3c5] bg-[#faf7f2] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b85a28]">
            {title}
          </span>
          {snapshot && (
            <span className="ml-2 font-mono-tech text-[10px] text-[#77746e]">
              {snapshot.savedAt}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {snapshot && (
            <button
              type="button"
              onClick={() => onLoadSettings(snapshot.settings)}
              className="border border-[#c2b9a7] px-2.5 py-1 text-[11px] text-[#242320] transition hover:border-[#242320]"
            >
              Load into Studio
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onSaveSlot(key, makeSnapshot(title, currentSettings, currentResult))
            }
            className="inline-flex items-center gap-1.5 border border-[#242320] bg-[#242320] px-3 py-1 text-[11px] font-medium text-[#f4f0e8] transition hover:border-[#b85a28] hover:bg-[#b85a28]"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save Studio Here
          </button>
        </div>
      </div>

      {snapshot ? (
        <div className="space-y-3">
          <PhotographyScene settings={snapshot.settings} result={snapshot.result} compact />

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="border border-[#dad3c5] bg-[#f4f0e8] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-[#77746e]">Aperture</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-[#b85a28]">
                {formatAperture(snapshot.settings.aperture)}
              </div>
            </div>
            <div className="border border-[#dad3c5] bg-[#f4f0e8] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-[#77746e]">Focal Length</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-[#242320]">
                {snapshot.settings.focalLengthMm} mm
              </div>
            </div>
            <div className="border border-[#dad3c5] bg-[#f4f0e8] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-[#77746e]">Focus Distance</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-[#242320]">
                {formatDistance(snapshot.settings.focusDistanceM, unit)}
              </div>
            </div>
            <div className="border border-[#dad3c5] bg-[#f4f0e8] p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-[#77746e]">Depth of Field</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-[#242320]">
                {formatDistance(snapshot.result.totalDepthOfFieldM, unit)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2 border-t border-[#dad3c5] pt-2 font-mono-tech text-[11px] text-[#77746e]">
            <span>{SENSORS[snapshot.settings.sensorId].shortName}</span>
            <span>Near {formatDistance(snapshot.result.nearFocusDistanceM, unit)}</span>
            <span>Far {formatDistance(snapshot.result.farFocusDistanceM, unit)}</span>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[240px] flex-col items-center justify-center border border-dashed border-[#c2b9a7] bg-[#f4f0e8] px-6 py-10 text-center">
          <ArrowLeftRight className="mb-2 h-5 w-5 text-[#77746e]" />
          <p className="font-editorial text-lg text-[#242320]">{title} is empty</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#77746e]">
            Configure your camera in the Studio above and click “Save Studio Here” to compare two optical setups side by side.
          </p>
        </div>
      )}
    </div>
  );

  const comparisonSummary = (() => {
    if (!slotA || !slotB) return null;
    const dofA = slotA.result.totalDepthOfFieldM;
    const dofB = slotB.result.totalDepthOfFieldM;

    let dofDiffText = 'Both setups render an infinite depth of field.';
    if (Number.isFinite(dofA) && Number.isFinite(dofB)) {
      const diff = dofB - dofA;
      const ratio = dofA > 0 ? dofB / dofA : 1;
      dofDiffText =
        Math.abs(diff) < 0.01
          ? 'Both configurations deliver nearly identical depth of field.'
          : diff > 0
            ? `Configuration B keeps ${formatDistance(diff, unit)} more depth sharp (${ratio.toFixed(1)}× deeper DoF).`
            : `Configuration A keeps ${formatDistance(Math.abs(diff), unit)} more depth sharp (${(1 / Math.max(0.01, ratio)).toFixed(1)}× deeper DoF).`;
    } else if (Number.isFinite(dofA) !== Number.isFinite(dofB)) {
      dofDiffText = Number.isFinite(dofB)
        ? 'Configuration A stretches to infinity (∞), whereas Configuration B isolates a finite slice.'
        : 'Configuration B stretches to infinity (∞), whereas Configuration A isolates a finite slice.';
    }

    const bgRatio =
      slotA.result.backgroundBlurMm > 0
        ? slotB.result.backgroundBlurMm / slotA.result.backgroundBlurMm
        : 1;

    const blurText =
      Math.abs(bgRatio - 1) < 0.08
        ? 'Background blur discs are comparable in size.'
        : bgRatio > 1
          ? `Configuration B produces ~${bgRatio.toFixed(1)}× larger background blur discs.`
          : `Configuration A produces ~${(1 / Math.max(0.05, bgRatio)).toFixed(1)}× larger background blur discs.`;

    return `${dofDiffText} ${blurText}`;
  })();

  return (
    <section
      id="compare"
      className="bg-[#f4f0e8] px-4 py-20 text-[#242320] sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dad3c5] pb-6">
          <div>
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b85a28]">
              Compare Your Settings
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">
              Side-by-Side Optical Comparison.
            </h2>
          </div>

          {(slotA || slotB) && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 border border-[#c2b9a7] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#242320] transition hover:border-[#242320]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Comparison
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {renderSlot('slotA', 'Configuration A', slotA)}
          {renderSlot('slotB', 'Configuration B', slotB)}
        </div>

        {comparisonSummary && (
          <div className="border-l-2 border-[#b85a28] bg-[#faf7f2] px-5 py-4 text-sm leading-relaxed text-[#242320]">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#b85a28]">
              Comparison Observation:{' '}
            </span>
            {comparisonSummary}
          </div>
        )}
      </div>
    </section>
  );
};
