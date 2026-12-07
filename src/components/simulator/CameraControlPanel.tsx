import React from 'react';
import { HelpCircle, Infinity as InfinityIcon, Link2, RotateCcw } from 'lucide-react';
import type { CameraSettings, DepthOfFieldResult, SensorId } from '../../types/photography';
import { APERTURE_STOPS, FOCAL_LENGTH_PRESETS, SENSOR_LIST } from '../../data/sensors';
import { formatAperture, formatDistance } from '../../engine/unitConversion';
import { calculateExposureSummary } from '../../engine/exposure';

interface CameraControlPanelProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  syncFocusToSubject: boolean;
  onToggleSyncFocus: () => void;
  onChange: (patch: Partial<CameraSettings>) => void;
  onReset?: () => void;
  unit: 'm' | 'ft';
}

interface ControlTooltipProps {
  text: string;
}

const ControlTooltip: React.FC<ControlTooltipProps> = ({ text }) => (
  <span className="group relative inline-flex items-center">
    <button
      type="button"
      aria-label={text}
      className="text-[#78746d] hover:text-[#f6f3ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a33] rounded-full"
    >
      <HelpCircle className="h-3.5 w-3.5" />
    </button>
    <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-52 -translate-x-1/2 rounded-lg border border-white/15 bg-[#19191f] px-3 py-2 text-[11px] leading-relaxed text-[#e5e2dc] opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
      {text}
    </span>
  </span>
);

export const CameraControlPanel: React.FC<CameraControlPanelProps> = ({
  settings,
  result,
  syncFocusToSubject,
  onToggleSyncFocus,
  onChange,
  onReset,
  unit,
}) => {
  const exposure = calculateExposureSummary(settings.aperture);

  const handleSubjectDistanceChange = (nextSubjectM: number) => {
    if (syncFocusToSubject) {
      onChange({
        subjectDistanceM: nextSubjectM,
        focusDistanceM: nextSubjectM,
      });
    } else {
      onChange({ subjectDistanceM: nextSubjectM });
    }
  };

  const focusSliderValue = Number.isFinite(settings.focusDistanceM)
    ? Math.min(35, settings.focusDistanceM)
    : 35;

  return (
    <aside
      aria-label="Camera Controls"
      className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#141418] p-5 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e58a33]">
            Camera Body &amp; Lens
          </p>
          <h2 className="mt-0.5 text-base font-medium text-[#f6f3ec]">
            Optical Controls
          </h2>
        </div>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#c7c3ba] transition hover:border-white/20 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* 1. Aperture */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ctrl-aperture"
            className="flex items-center gap-1.5 text-xs font-medium text-[#d9d5cc]"
          >
            Aperture
            <ControlTooltip text="Controls the lens opening diameter. Lower f-numbers let in more light and produce shallower depth of field." />
          </label>
          <span className="font-mono-tabular text-sm font-semibold text-[#e58a33]">
            {formatAperture(settings.aperture)}
          </span>
        </div>

        <input
          id="ctrl-aperture"
          type="range"
          min={1.4}
          max={22}
          step={0.1}
          value={settings.aperture}
          onChange={(e) => onChange({ aperture: parseFloat(e.target.value) })}
          className="optical-slider"
        />

        <div className="flex flex-wrap gap-1">
          {APERTURE_STOPS.map((stop) => {
            const active = Math.abs(settings.aperture - stop) < 0.08;
            return (
              <button
                key={stop}
                type="button"
                onClick={() => onChange({ aperture: stop })}
                className={`rounded-md px-1.5 py-1 text-[11px] font-mono-tabular transition ${
                  active
                    ? 'bg-[#e58a33] font-semibold text-[#0c0c0e]'
                    : 'bg-white/[0.04] text-[#a6a39d] hover:bg-white/10 hover:text-white'
                }`}
              >
                {stop}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#8f8b84]">
          <span>{exposure.lightGatheringLabel}</span>
          <span className="font-mono-tabular">{exposure.shutterHint}</span>
        </div>
      </div>

      {/* 2. Focal Length */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ctrl-focal"
            className="flex items-center gap-1.5 text-xs font-medium text-[#d9d5cc]"
          >
            Focal Length
            <ControlTooltip text="Magnifies the scene and narrows field of view. Longer focal lengths dramatically compress backgrounds and reduce depth of field." />
          </label>
          <span className="font-mono-tabular text-sm font-semibold text-[#f6f3ec]">
            {settings.focalLengthMm} mm
            {result.isValid && result.equivalentFocalLengthMm !== settings.focalLengthMm && (
              <span className="ml-1.5 text-xs font-normal text-[#a6a39d]">
                ({Math.round(result.equivalentFocalLengthMm)}mm eq.)
              </span>
            )}
          </span>
        </div>

        <input
          id="ctrl-focal"
          type="range"
          min={18}
          max={200}
          step={1}
          value={settings.focalLengthMm}
          onChange={(e) =>
            onChange({ focalLengthMm: parseInt(e.target.value, 10) })
          }
          className="optical-slider"
        />

        <div className="flex flex-wrap gap-1">
          {FOCAL_LENGTH_PRESETS.map((mm) => {
            const active = settings.focalLengthMm === mm;
            return (
              <button
                key={mm}
                type="button"
                onClick={() => onChange({ focalLengthMm: mm })}
                className={`rounded-md px-2 py-1 text-[11px] font-mono-tabular transition ${
                  active
                    ? 'bg-[#f6f3ec] font-semibold text-[#0c0c0e]'
                    : 'bg-white/[0.04] text-[#a6a39d] hover:bg-white/10 hover:text-white'
                }`}
              >
                {mm}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Subject Distance */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ctrl-subject-distance"
            className="flex items-center gap-1.5 text-xs font-medium text-[#d9d5cc]"
          >
            Subject Distance
            <ControlTooltip text="Physical distance between the camera sensor and your hero subject (0.5 m to 20 m)." />
          </label>
          <span className="font-mono-tabular text-sm font-semibold text-[#f6f3ec]">
            {formatDistance(settings.subjectDistanceM, unit)}
          </span>
        </div>

        <input
          id="ctrl-subject-distance"
          type="range"
          min={0.5}
          max={20}
          step={0.1}
          value={settings.subjectDistanceM}
          onChange={(e) =>
            handleSubjectDistanceChange(parseFloat(e.target.value))
          }
          className="optical-slider"
        />
      </div>

      {/* 4. Focus Distance */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ctrl-focus-distance"
            className="flex items-center gap-1.5 text-xs font-medium text-[#d9d5cc]"
          >
            Focus Distance
            <ControlTooltip text="Where the lens plane of sharpest focus is placed. Unlock from Subject Distance to experiment with front-focus, back-focus, or hyperfocal focus." />
          </label>
          <span className="font-mono-tabular text-sm font-semibold text-[#e58a33]">
            {formatDistance(settings.focusDistanceM, unit)}
          </span>
        </div>

        <input
          id="ctrl-focus-distance"
          type="range"
          min={0.5}
          max={35}
          step={0.1}
          value={focusSliderValue}
          onChange={(e) => {
            if (syncFocusToSubject) onToggleSyncFocus();
            onChange({ focusDistanceM: parseFloat(e.target.value) });
          }}
          className="optical-slider"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleSyncFocus}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              syncFocusToSubject
                ? 'border-[#e58a33]/50 bg-[#e58a33]/15 text-[#f7b26b]'
                : 'border-white/10 bg-white/5 text-[#a6a39d] hover:text-white'
            }`}
          >
            <Link2 className="h-3 w-3" />
            Lock to Subject
          </button>

          {result.isValid && result.hyperfocalDistanceM <= 40 && (
            <button
              type="button"
              onClick={() => {
                if (syncFocusToSubject) onToggleSyncFocus();
                onChange({
                  focusDistanceM: Number(result.hyperfocalDistanceM.toFixed(2)),
                });
              }}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#c7c3ba] transition hover:border-white/20 hover:text-white"
            >
              Set Hyperfocal ({formatDistance(result.hyperfocalDistanceM, unit)})
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (syncFocusToSubject) onToggleSyncFocus();
              onChange({ focusDistanceM: Infinity });
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              settings.focusDistanceM === Infinity
                ? 'border-[#e58a33]/50 bg-[#e58a33]/15 text-[#f7b26b]'
                : 'border-white/10 bg-white/5 text-[#a6a39d] hover:text-white'
            }`}
          >
            <InfinityIcon className="h-3.5 w-3.5" />
            Infinity
          </button>
        </div>
      </div>

      {/* 5. Sensor Format */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#d9d5cc]">
            Sensor Format
            <ControlTooltip text="Sensor dimensions determine Circle of Confusion (CoC) and crop factor, shifting both field of view and depth of field." />
          </span>
          <span className="font-mono-tabular text-[11px] text-[#8f8b84]">
            CoC {SENSOR_LIST.find((s) => s.id === settings.sensorId)?.circleOfConfusionMm.toFixed(3)} mm
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {SENSOR_LIST.map((sensor) => {
            const active = settings.sensorId === sensor.id;
            return (
              <button
                key={sensor.id}
                type="button"
                onClick={() => onChange({ sensorId: sensor.id as SensorId })}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-[#e58a33] bg-[#e58a33]/15 text-[#f6f3ec]'
                    : 'border-white/10 bg-white/[0.03] text-[#a6a39d] hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="text-xs font-semibold">{sensor.shortName}</div>
                <div className="mt-0.5 font-mono-tabular text-[10px] opacity-75">
                  {sensor.cropFactor.toFixed(1)}× · {sensor.widthMm}mm
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
