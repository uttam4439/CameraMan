import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_EXPOSURE_SETTINGS } from '../data/cameraPresets';
import type {
  CameraSettings,
  ExperimentSnapshot,
  LearningProgress,
} from '../types/photography';

const PROGRESS_KEY = 'focus_editorial_progress_v2';
const COMPARISON_KEY = 'focus_editorial_comparison_v2';
const SETTINGS_KEY = 'focus_editorial_studio_v2';

export const INITIAL_STUDIO_SETTINGS: CameraSettings = {
  aperture: 2.0,
  focalLengthMm: 50,
  subjectDistanceM: 1.8,
  focusDistanceM: 1.8,
  sensorId: 'full-frame',
  subjectType: 'macro-flower',
  cameraPresetId: 'manual',
  lensPresetId: '50-f14',
  exposure: DEFAULT_EXPOSURE_SETTINGS,
};

const DEFAULT_PROGRESS: LearningProgress = {
  completedExperiments: [],
  conceptsExplored: [],
  experimentsRun: 0,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStudioStorage() {
  const [settings, setSettings] = useState<CameraSettings>(() => ({
    ...INITIAL_STUDIO_SETTINGS,
    ...readJson<Partial<CameraSettings>>(SETTINGS_KEY, {}),
    exposure: {
      ...DEFAULT_EXPOSURE_SETTINGS,
      ...(readJson<Partial<CameraSettings>>(SETTINGS_KEY, {}).exposure ?? {}),
    },
  }));

  const [progress, setProgress] = useState<LearningProgress>(() => ({
    ...DEFAULT_PROGRESS,
    ...readJson<Partial<LearningProgress>>(PROGRESS_KEY, {}),
  }));

  const [comparison, setComparison] = useState<{
    slotA: ExperimentSnapshot | null;
    slotB: ExperimentSnapshot | null;
  }>(() => readJson(COMPARISON_KEY, { slotA: null, slotB: null }));

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARISON_KEY, JSON.stringify(comparison));
    } catch {
      // Ignore
    }
  }, [comparison]);

  const recordRun = useCallback(() => {
    setProgress((p) => ({ ...p, experimentsRun: p.experimentsRun + 1 }));
  }, []);

  const markExperimentCompleted = useCallback((id: string) => {
    setProgress((p) =>
      p.completedExperiments.includes(id)
        ? p
        : { ...p, completedExperiments: [...p.completedExperiments, id] }
    );
  }, []);

  const markConceptExplored = useCallback((id: string) => {
    setProgress((p) =>
      p.conceptsExplored.includes(id)
        ? p
        : { ...p, conceptsExplored: [...p.conceptsExplored, id] }
    );
  }, []);

  const saveComparisonSlot = useCallback(
    (slot: 'slotA' | 'slotB', snapshot: ExperimentSnapshot) => {
      setComparison((prev) => ({ ...prev, [slot]: snapshot }));
      setProgress((p) => ({ ...p, experimentsRun: p.experimentsRun + 1 }));
    },
    []
  );

  const resetComparison = useCallback(() => {
    setComparison({ slotA: null, slotB: null });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    setComparison({ slotA: null, slotB: null });
  }, []);

  return {
    settings,
    setSettings,
    progress,
    comparison,
    recordRun,
    markExperimentCompleted,
    markConceptExplored,
    saveComparisonSlot,
    resetComparison,
    resetProgress,
  };
}
