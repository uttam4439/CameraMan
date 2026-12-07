import React from 'react';
import { ArrowLeftRight, BookmarkPlus, RotateCcw } from 'lucide-react';
import type {
  CameraSettings,
  DepthOfFieldResult,
  ExperimentSnapshot,
} from '../../types/photography';
import type { ComparisonSlots } from '../../hooks/useLearningProgress';
import { OpticalSceneCanvas } from '../simulator/OpticalSceneCanvas';
import { formatAperture, formatDistance } from '../../engine/unitConversion';
import { SENSORS } from '../../data/sensors';

interface CompareExperimentsProps {
  currentSettings: CameraSettings;
  currentResult: DepthOfFieldResult;
  comparison: ComparisonSlots;
  unit: 'm' | 'ft';
  onSaveSlot: (slot: 'slotA' | 'slotB', snapshot: ExperimentSnapshot) => void;
  onLoadSettings: (settings: CameraSettings) => void;
  onReset: () => void;
}

function buildSnapshot(
  label: string,
  settings: CameraSettings,
  result: DepthOfFieldResult
): ExperimentSnapshot {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    savedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    settings: { ...settings },
    result: { ...result },
  };
}

export const CompareExperiments: React.FC<CompareExperimentsProps> = ({
  currentSettings,
  currentResult,
  comparison,
  unit,
  onSaveSlot,
  onLoadSettings,
  onReset,
}) => {
  const { slotA, slotB } = comparison;

  const renderSlotCard = (
    slotKey: 'slotA' | 'slotB',
    title: string,
    snapshot: ExperimentSnapshot | null
  ) => (
    <div className="min-w-0 flex flex-col rounded-2xl border border-white/10 bg-[#141418] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e58a33]">
            {title}
          </span>
          {snapshot && (
            <span className="ml-2 text-[11px] text-[#78746d]">
              Saved {snapshot.savedAt}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {snapshot && (
            <button
              type="button"
              onClick={() => onLoadSettings(snapshot.settings)}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[#d9d5cc] transition hover:border-white/25 hover:text-white"
            >
              Load into Simulator
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onSaveSlot(
                slotKey,
                buildSnapshot(title, currentSettings, currentResult)
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#e58a33] px-3 py-1 text-[11px] font-semibold text-[#0c0c0e] transition hover:bg-[#ef9b47]"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save Current Here
          </button>
        </div>
      </div>

      {snapshot ? (
        <div className="space-y-3">
          <OpticalSceneCanvas
            settings={snapshot.settings}
            result={snapshot.result}
            compact
            showSceneSelector={false}
          />

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#0e0e11] p-2.5">
              <div className="text-[10px] text-[#8f8b84]">Aperture</div>
              <div className="mt-0.5 font-mono-tabular font-semibold text-[#e58a33]">
                {formatAperture(snapshot.settings.aperture)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0e0e11] p-2.5">
              <div className="text-[10px] text-[#8f8b84]">Focal Length</div>
              <div className="mt-0.5 font-mono-tabular font-semibold text-[#f6f3ec]">
                {snapshot.settings.focalLengthMm} mm
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0e0e11] p-2.5">
              <div className="text-[10px] text-[#8f8b84]">Focus Distance</div>
              <div className="mt-0.5 font-mono-tabular font-semibold text-[#f6f3ec]">
                {formatDistance(snapshot.settings.focusDistanceM, unit)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0e0e11] p-2.5">
              <div className="text-[10px] text-[#8f8b84]">Total DoF</div>
              <div className="mt-0.5 font-mono-tabular font-semibold text-[#f6f3ec]">
                {formatDistance(snapshot.result.totalDepthOfFieldM, unit)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#0e0e11] px-3 py-2 text-[11px] text-[#a6a39d]">
            <span>
              Sensor: <strong className="text-[#f6f3ec]">{SENSORS[snapshot.settings.sensorId].shortName}</strong>
            </span>
            <span>
              Near: <strong className="font-mono-tabular text-[#f6f3ec]">{formatDistance(snapshot.result.nearFocusDistanceM, unit)}</strong>
            </span>
            <span>
              Far: <strong className="font-mono-tabular text-[#f6f3ec]">{formatDistance(snapshot.result.farFocusDistanceM, unit)}</strong>
            </span>
            <span>
              Hyperfocal: <strong className="font-mono-tabular text-[#f6f3ec]">{formatDistance(snapshot.result.hyperfocalDistanceM, unit)}</strong>
            </span>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#0e0e11] px-6 py-10 text-center">
          <ArrowLeftRight className="mb-2.5 h-6 w-6 text-[#78746d]" />
          <p className="text-sm font-medium text-[#d9d5cc]">
            {title} is empty
          </p>
          <p className="mt-1 max-w-xs text-xs text-[#78746d]">
            Dial in camera settings in the simulator above and click “Save Current Here”
            to lock this experiment for side-by-side optical comparison.
          </p>
        </div>
      )}
    </div>
  );

  // Side-by-side comparison summary when both slots are populated
  const comparisonInsights = (() => {
    if (!slotA || !slotB) return null;
    const dofFiniteA = slotA.result.totalDepthOfFieldM;
    const dofFiniteB = slotB.result.totalDepthOfFieldM;

    let dofDeltaText = 'Both setups reach infinite depth of field.';
    if (Number.isFinite(dofFiniteA) && Number.isFinite(dofFiniteB)) {
      const diff = dofFiniteB - dofFiniteA;
      const ratio = dofFiniteA > 0 ? dofFiniteB / dofFiniteA : 1;
      dofDeltaText =
        Math.abs(diff) < 0.01
          ? 'Both configurations produce nearly identical depth of field.'
          : diff > 0
            ? `Configuration B gives ${formatDistance(diff, unit)} deeper sharpness (${ratio.toFixed(1)}× wider DoF).`
            : `Configuration A gives ${formatDistance(Math.abs(diff), unit)} deeper sharpness (${(1 / Math.max(0.01, ratio)).toFixed(1)}× wider DoF).`;
    } else if (Number.isFinite(dofFiniteA) !== Number.isFinite(dofFiniteB)) {
      dofDeltaText = Number.isFinite(dofFiniteB)
        ? 'Configuration A stretches to ∞, while B stays bounded.'
        : 'Configuration B stretches to ∞, while A stays bounded.';
    }

    const bgRatio =
      slotA.result.backgroundBlurMm > 0
        ? slotB.result.backgroundBlurMm / slotA.result.backgroundBlurMm
        : 1;

    return {
      dofDeltaText,
      blurDeltaText:
        Math.abs(bgRatio - 1) < 0.08
          ? 'Background bokeh size is comparable between A and B.'
          : bgRatio > 1
            ? `Configuration B produces ~${bgRatio.toFixed(1)}× larger background blur circles.`
            : `Configuration A produces ~${(1 / Math.max(0.05, bgRatio)).toFixed(1)}× larger background blur circles.`,
    };
  })();

  return (
    <section
      aria-label="Compare Experiments"
      className="space-y-4 rounded-2xl border border-white/10 bg-[#111115] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e58a33]">
            Experiment Comparison Lab
          </p>
          <h2 className="mt-0.5 text-lg font-medium text-[#f6f3ec] sm:text-xl">
            Compare Two Camera Configurations Side by Side
          </h2>
        </div>

        {(slotA || slotB) && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#d9d5cc] transition hover:border-white/25 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Comparison
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {renderSlotCard('slotA', 'Configuration A', slotA)}
        {renderSlotCard('slotB', 'Configuration B', slotB)}
      </div>

      {comparisonInsights && (
        <div className="rounded-xl border border-[#e58a33]/30 bg-[#e58a33]/10 px-4 py-3 text-xs leading-relaxed text-[#f6f3ec]">
          <span className="font-semibold text-[#f7b26b]">Optical Delta: </span>
          {comparisonInsights.dofDeltaText} {comparisonInsights.blurDeltaText}
        </div>
      )}
    </section>
  );
};
