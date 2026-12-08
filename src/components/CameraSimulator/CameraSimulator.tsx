import React, { useMemo } from 'react';
import type {
  CameraSettings,
  ExposureSettings,
} from '../../types/photography';
import { QUICK_CAMERA_PRESETS } from '../../data/cameraPresets';
import { calculateDepthOfFieldFromSettings } from '../../engine/depthOfField';
import { PhotographyScene } from '../PhotographyScene/PhotographyScene';
import { FocusMetrics } from '../FocusMetrics/FocusMetrics';
import { CameraControls } from '../CameraControls/CameraControls';

interface CameraSimulatorProps {
  settings: CameraSettings;
  syncFocusToSubject: boolean;
  unit: 'm' | 'ft';
  onToggleUnit: () => void;
  onToggleSyncFocus: () => void;
  onChange: (patch: Partial<CameraSettings>) => void;
  onChangeExposure: (patch: Partial<ExposureSettings>) => void;
  onApplyPreset: (settings: CameraSettings) => void;
  onReset: () => void;
}

export const CameraSimulator: React.FC<CameraSimulatorProps> = ({
  settings,
  syncFocusToSubject,
  unit,
  onToggleUnit,
  onToggleSyncFocus,
  onChange,
  onChangeExposure,
  onApplyPreset,
  onReset,
}) => {
  const result = useMemo(
    () => calculateDepthOfFieldFromSettings(settings),
    [settings]
  );

  return (
    <section
      id="studio"
      className="border-b border-[#dad3c5] bg-[#171715] px-4 py-16 text-[#f4f0e8] sm:px-6 lg:px-10 lg:py-24"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Studio Header + Quick Presets */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#df8654]">
              Interactive Camera Studio
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">
              Experiment with Light, Distance &amp; Optics.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a8a399]">
              Adjust aperture, focal length, focus distance, and sensor size below. Every
              change recomputes the thin-lens depth-of-field boundaries and renders live
              optical separation across the scene.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onApplyPreset({
                    ...settings,
                    sensorId: preset.sensorId,
                    focalLengthMm: preset.focalLengthMm,
                    aperture: preset.aperture,
                    subjectDistanceM: preset.subjectDistanceM,
                    focusDistanceM: preset.subjectDistanceM,
                  })
                }
                className="border border-white/15 bg-[#1f1e1b] px-2.5 py-1.5 font-mono-tech text-[11px] text-[#f4f0e8] transition hover:border-[#b85a28]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Side-by-Side Darkroom Workspace */}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <PhotographyScene settings={settings} result={result} />
            <FocusMetrics
              settings={settings}
              result={result}
              unit={unit}
              onToggleUnit={onToggleUnit}
            />
          </div>

          <div className="lg:sticky lg:top-20">
            <CameraControls
              settings={settings}
              result={result}
              syncFocusToSubject={syncFocusToSubject}
              onToggleSyncFocus={onToggleSyncFocus}
              onChange={onChange}
              onChangeExposure={onChangeExposure}
              onReset={onReset}
              unit={unit}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
