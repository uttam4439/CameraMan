import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Infinity as InfinityIcon, Link2, RotateCcw } from 'lucide-react';
import type {
  CameraSettings,
  DepthOfFieldResult,
  ExposureSettings,
  LightingPresetId,
  NdFilterId,
  SensorId,
  SubjectType,
} from '../../types/photography';
import {
  ALL_SENSORS_LIST,
  APERTURE_STOPS,
  FOCAL_LENGTH_PRESETS,
  LIGHTING_PRESETS,
  ND_FILTERS,
  PRIMARY_SENSOR_LIST,
  SHUTTER_DENOMINATORS,
} from '../../data/cameraPresets';
import { SUBJECT_LIST } from '../../data/subjects';
import { formatAperture, formatDistance } from '../../engine/units';
import { calculateExposureSummary, solveCorrectExposure } from '../../engine/exposure';

interface CameraControlsProps {
  settings: CameraSettings;
  result: DepthOfFieldResult;
  syncFocusToSubject: boolean;
  onToggleSyncFocus: () => void;
  onChange: (patch: Partial<CameraSettings>) => void;
  onChangeExposure: (patch: Partial<ExposureSettings>) => void;
  onReset: () => void;
  unit: 'm' | 'ft';
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  settings,
  result,
  syncFocusToSubject,
  onToggleSyncFocus,
  onChange,
  onChangeExposure,
  onReset,
  unit,
}) => {
  const [showStudioExposure, setShowStudioExposure] = useState(false);
  const exposure = calculateExposureSummary(settings.aperture, settings.exposure);

  const handleSubjectDistChange = (val: number) => {
    if (syncFocusToSubject) {
      onChange({ subjectDistanceM: val, focusDistanceM: val });
    } else {
      onChange({ subjectDistanceM: val });
    }
  };

  const focusSliderValue = Number.isFinite(settings.focusDistanceM)
    ? Math.min(35, settings.focusDistanceM)
    : 35;

  return (
    <aside
      aria-label="Camera Controls"
      className="flex flex-col gap-5 border border-white/15 bg-[#1f1e1b] p-5 text-[#f4f0e8]"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
        <div>
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#df8654]">
            Optical Controls
          </p>
          <h3 className="mt-0.5 font-editorial text-xl">Camera &amp; Lens</h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#a8a399] transition hover:border-white/35 hover:text-[#f4f0e8]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Subject Selection */}
      <div className="space-y-2">
        <label
          htmlFor="studio-subject"
          className="block text-[11px] uppercase tracking-[0.14em] text-[#a8a399]"
        >
          Photographic Subject
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {SUBJECT_LIST.map((sub) => {
            const active = settings.subjectType === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onChange({ subjectType: sub.id as SubjectType })}
                className={`border px-2.5 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#b85a28] bg-[#b85a28]/15 text-[#f4f0e8]'
                    : 'border-white/10 bg-[#171715] text-[#a8a399] hover:text-[#f4f0e8]'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Aperture */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="studio-aperture"
            className="text-xs uppercase tracking-[0.14em] text-[#a8a399]"
          >
            Aperture
          </label>
          <span className="font-mono-tech text-sm font-semibold text-[#df8654]">
            {formatAperture(settings.aperture)}
          </span>
        </div>

        <input
          id="studio-aperture"
          type="range"
          min={1.4}
          max={22}
          step={0.1}
          value={settings.aperture}
          onChange={(e) => onChange({ aperture: parseFloat(e.target.value) })}
          className="darkroom-range"
        />

        <div className="flex flex-wrap gap-1">
          {APERTURE_STOPS.map((stop) => {
            const active = Math.abs(settings.aperture - stop) < 0.08;
            return (
              <button
                key={stop}
                type="button"
                onClick={() => onChange({ aperture: stop })}
                className={`px-1.5 py-1 font-mono-tech text-[11px] transition ${
                  active
                    ? 'bg-[#b85a28] font-semibold text-[#f4f0e8]'
                    : 'bg-[#171715] text-[#a8a399] hover:text-[#f4f0e8]'
                }`}
              >
                {stop}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Focal Length */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="studio-focal"
            className="text-xs uppercase tracking-[0.14em] text-[#a8a399]"
          >
            Focal Length
          </label>
          <span className="font-mono-tech text-sm text-[#f4f0e8]">
            {settings.focalLengthMm} mm
            {result.isValid &&
              Math.round(result.equivalentFocalLengthMm) !== settings.focalLengthMm && (
                <span className="ml-1.5 text-xs text-[#a8a399]">
                  ({Math.round(result.equivalentFocalLengthMm)}mm eq.)
                </span>
              )}
          </span>
        </div>

        <input
          id="studio-focal"
          type="range"
          min={14}
          max={200}
          step={1}
          value={settings.focalLengthMm}
          onChange={(e) => onChange({ focalLengthMm: parseInt(e.target.value, 10) })}
          className="darkroom-range"
        />

        <div className="flex flex-wrap gap-1">
          {FOCAL_LENGTH_PRESETS.map((mm) => (
            <button
              key={mm}
              type="button"
              onClick={() => onChange({ focalLengthMm: mm })}
              className={`px-2 py-1 font-mono-tech text-[11px] transition ${
                settings.focalLengthMm === mm
                  ? 'bg-[#f4f0e8] font-semibold text-[#171715]'
                  : 'bg-[#171715] text-[#a8a399] hover:text-[#f4f0e8]'
              }`}
            >
              {mm}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Subject Distance */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="studio-subject-dist"
            className="text-xs uppercase tracking-[0.14em] text-[#a8a399]"
          >
            Subject Distance
          </label>
          <span className="font-mono-tech text-sm text-[#f4f0e8]">
            {formatDistance(settings.subjectDistanceM, unit)}
          </span>
        </div>

        <input
          id="studio-subject-dist"
          type="range"
          min={0.5}
          max={20}
          step={0.1}
          value={settings.subjectDistanceM}
          onChange={(e) => handleSubjectDistChange(parseFloat(e.target.value))}
          className="darkroom-range"
        />
      </div>

      {/* 4. Focus Distance */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="studio-focus-dist"
            className="text-xs uppercase tracking-[0.14em] text-[#a8a399]"
          >
            Focus Distance
          </label>
          <span className="font-mono-tech text-sm font-semibold text-[#df8654]">
            {formatDistance(settings.focusDistanceM, unit)}
          </span>
        </div>

        <input
          id="studio-focus-dist"
          type="range"
          min={0.5}
          max={35}
          step={0.1}
          value={focusSliderValue}
          onChange={(e) => {
            if (syncFocusToSubject) onToggleSyncFocus();
            onChange({ focusDistanceM: parseFloat(e.target.value) });
          }}
          className="darkroom-range"
        />

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onToggleSyncFocus}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider transition ${
              syncFocusToSubject
                ? 'border-[#b85a28] bg-[#b85a28]/20 text-[#f4f0e8]'
                : 'border-white/15 text-[#a8a399] hover:text-[#f4f0e8]'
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
              className="border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#a8a399] transition hover:text-[#f4f0e8]"
            >
              Hyperfocal ({formatDistance(result.hyperfocalDistanceM, unit)})
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (syncFocusToSubject) onToggleSyncFocus();
              onChange({ focusDistanceM: Infinity });
            }}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider transition ${
              settings.focusDistanceM === Infinity
                ? 'border-[#b85a28] bg-[#b85a28]/20 text-[#f4f0e8]'
                : 'border-white/15 text-[#a8a399] hover:text-[#f4f0e8]'
            }`}
          >
            <InfinityIcon className="h-3 w-3" />
            Infinity
          </button>
        </div>
      </div>

      {/* 5. Sensor Selection */}
      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-[0.14em] text-[#a8a399]">
            Sensor Format
          </span>
          <span className="font-mono-tech text-[10px] text-[#77746e]">
            CoC {ALL_SENSORS_LIST.find((s) => s.id === settings.sensorId)?.circleOfConfusionMm.toFixed(3)} mm
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {PRIMARY_SENSOR_LIST.map((sensor) => {
            const active = settings.sensorId === sensor.id;
            return (
              <button
                key={sensor.id}
                type="button"
                onClick={() => onChange({ sensorId: sensor.id as SensorId })}
                className={`border px-2.5 py-1.5 text-left transition ${
                  active
                    ? 'border-[#b85a28] bg-[#b85a28]/15 text-[#f4f0e8]'
                    : 'border-white/10 bg-[#171715] text-[#a8a399] hover:text-[#f4f0e8]'
                }`}
              >
                <div className="text-xs font-medium">{sensor.shortName}</div>
                <div className="font-mono-tech text-[10px] opacity-75">
                  {sensor.cropFactor.toFixed(1)}× · {sensor.widthMm}mm
                </div>
              </button>
            );
          })}
        </div>

        <select
          aria-label="All sensor formats"
          value={settings.sensorId}
          onChange={(e) => onChange({ sensorId: e.target.value as SensorId })}
          className="w-full border border-white/15 bg-[#171715] px-2.5 py-1.5 text-xs text-[#f4f0e8] focus:border-[#b85a28] focus:outline-none"
        >
          {ALL_SENSORS_LIST.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.widthMm}×{s.heightMm}mm)
            </option>
          ))}
        </select>
      </div>

      {/* Collapsible Exposure, Light & Filter Controls */}
      <div className="border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => setShowStudioExposure((s) => !s)}
          className="flex w-full items-center justify-between py-1 text-left text-xs uppercase tracking-[0.14em] text-[#a8a399] hover:text-[#f4f0e8]"
        >
          <span>Light, Shutter &amp; ND Filters</span>
          {showStudioExposure ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showStudioExposure && (
          <div className="mt-3 space-y-3 border-t border-white/10 pt-3 text-xs">
            <div>
              <label htmlFor="exp-lighting" className="mb-1 block text-[11px] text-[#a8a399]">
                Ambient Lighting
              </label>
              <select
                id="exp-lighting"
                value={settings.exposure.lightingPreset}
                onChange={(e) => {
                  const id = e.target.value as LightingPresetId;
                  onChangeExposure({
                    lightingPreset: id,
                    lightColorK: LIGHTING_PRESETS[id].defaultColorK,
                  });
                }}
                className="w-full border border-white/15 bg-[#171715] px-2.5 py-1.5 text-xs text-[#f4f0e8]"
              >
                {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((k) => (
                  <option key={k} value={k}>
                    {LIGHTING_PRESETS[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="exp-shutter" className="mb-1 block text-[11px] text-[#a8a399]">
                  Shutter
                </label>
                <select
                  id="exp-shutter"
                  value={settings.exposure.shutterDenominator}
                  onChange={(e) =>
                    onChangeExposure({
                      shutterDenominator: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full border border-white/15 bg-[#171715] px-2 py-1.5 font-mono-tech text-xs text-[#f4f0e8]"
                >
                  {SHUTTER_DENOMINATORS.map((d) => (
                    <option key={d} value={d}>
                      1/{d} s
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="exp-nd" className="mb-1 block text-[11px] text-[#a8a399]">
                  ND Filter
                </label>
                <select
                  id="exp-nd"
                  value={settings.exposure.ndFilter}
                  onChange={(e) =>
                    onChangeExposure({ ndFilter: e.target.value as NdFilterId })
                  }
                  className="w-full border border-white/15 bg-[#171715] px-2 py-1.5 text-xs text-[#f4f0e8]"
                >
                  {ND_FILTERS.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#a8a399]">
              <span>ISO {exposure.effectiveIso}</span>
              <span>
                {exposure.exposureDeltaEv >= 0 ? '+' : ''}
                {exposure.exposureDeltaEv.toFixed(1)} EV
              </span>
            </div>

            <button
              type="button"
              onClick={() => onChangeExposure(solveCorrectExposure(settings))}
              className="w-full border border-[#4b5642] bg-[#4b5642]/20 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#d9e5cf] transition hover:bg-[#4b5642]/35"
            >
              Balance Exposure
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
