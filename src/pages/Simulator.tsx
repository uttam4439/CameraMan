import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { CameraSettings, ExperimentSnapshot } from '../types/photography';
import type { ComparisonSlots } from '../hooks/useLearningProgress';
import { calculateDepthOfFieldFromSettings } from '../engine/depthOfField';
import { OpticalSceneCanvas } from '../components/simulator/OpticalSceneCanvas';
import { CameraControlPanel } from '../components/simulator/CameraControlPanel';
import { TelemetryBar } from '../components/simulator/TelemetryBar';
import { FocusVisualizer } from '../components/visualizer/FocusVisualizer';
import { CompareExperiments } from '../components/comparison/CompareExperiments';

interface SimulatorProps {
  settings: CameraSettings;
  onUpdateSettings: (next: CameraSettings) => void;
  onResetSettings: () => void;
  comparison: ComparisonSlots;
  onSaveComparisonSlot: (slot: 'slotA' | 'slotB', snapshot: ExperimentSnapshot) => void;
  onResetComparison: () => void;
  onRecordExperiment: () => void;
}

const QUICK_PRESETS: { label: string; settings: CameraSettings }[] = [
  {
    label: '85mm f/1.4 Portrait Bokeh',
    settings: {
      aperture: 1.4,
      focalLengthMm: 85,
      subjectDistanceM: 2.2,
      focusDistanceM: 2.2,
      sensorId: 'full-frame',
      sceneId: 'studio-portrait',
    },
  },
  {
    label: '24mm f/11 Hyperfocal Landscape',
    settings: {
      aperture: 11,
      focalLengthMm: 24,
      subjectDistanceM: 3.0,
      focusDistanceM: 1.8,
      sensorId: 'full-frame',
      sceneId: 'alpine-overlook',
    },
  },
  {
    label: '50mm f/2.0 Boulevard',
    settings: {
      aperture: 2.0,
      focalLengthMm: 50,
      subjectDistanceM: 3.2,
      focusDistanceM: 3.2,
      sensorId: 'full-frame',
      sceneId: 'autumn-avenue',
    },
  },
  {
    label: '135mm f/2.8 Telephoto Isolate',
    settings: {
      aperture: 2.8,
      focalLengthMm: 135,
      subjectDistanceM: 4.5,
      focusDistanceM: 4.5,
      sensorId: 'aps-c',
      sceneId: 'autumn-avenue',
    },
  },
];

export const Simulator: React.FC<SimulatorProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  comparison,
  onSaveComparisonSlot,
  onResetComparison,
  onRecordExperiment,
}) => {
  const [syncFocusToSubject, setSyncFocusToSubject] = useState(true);
  const [unit, setUnit] = useState<'m' | 'ft'>('m');

  const result = useMemo(
    () => calculateDepthOfFieldFromSettings(settings),
    [settings]
  );

  const handlePatch = (patch: Partial<CameraSettings>) => {
    onUpdateSettings({ ...settings, ...patch });
    onRecordExperiment();
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] px-4 py-8 text-[#f6f3ec] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header + Presets */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e58a33]">
              Virtual Optics Studio
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Interactive Depth of Field Simulator
            </h1>
            <p className="mt-1 text-sm text-[#a6a39d]">
              Experiment with aperture, focal length, subject distance, focus plane, and sensor
              size to see both optical framing and physical depth boundaries update immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#8f8b84]">
              <Sparkles className="h-3 w-3 text-[#e58a33]" />
              Presets:
            </span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setSyncFocusToSubject(
                    preset.settings.focusDistanceM === preset.settings.subjectDistanceM
                  );
                  onUpdateSettings(preset.settings);
                  onRecordExperiment();
                }}
                className="rounded-lg border border-white/10 bg-[#141418] px-2.5 py-1.5 text-[11px] font-medium text-[#d9d5cc] transition hover:border-[#e58a33]/50 hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Main Workspace: Scene + Controls */}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <OpticalSceneCanvas
              settings={settings}
              result={result}
              onSceneChange={(sceneId) => handlePatch({ sceneId })}
            />

            <TelemetryBar
              result={result}
              unit={unit}
              onToggleUnit={() => setUnit((u) => (u === 'm' ? 'ft' : 'm'))}
            />

            <FocusVisualizer settings={settings} result={result} unit={unit} />
          </div>

          <div className="lg:sticky lg:top-20">
            <CameraControlPanel
              settings={settings}
              result={result}
              syncFocusToSubject={syncFocusToSubject}
              onToggleSyncFocus={() => {
                const next = !syncFocusToSubject;
                setSyncFocusToSubject(next);
                if (next) {
                  onUpdateSettings({
                    ...settings,
                    focusDistanceM: settings.subjectDistanceM,
                  });
                }
              }}
              onChange={handlePatch}
              onReset={() => {
                setSyncFocusToSubject(true);
                onResetSettings();
              }}
              unit={unit}
            />
          </div>
        </div>

        {/* Experiment Comparison Section */}
        <CompareExperiments
          currentSettings={settings}
          currentResult={result}
          comparison={comparison}
          unit={unit}
          onSaveSlot={onSaveComparisonSlot}
          onLoadSettings={(loaded) => {
            setSyncFocusToSubject(loaded.focusDistanceM === loaded.subjectDistanceM);
            onUpdateSettings(loaded);
          }}
          onReset={onResetComparison}
        />
      </div>
    </div>
  );
};
