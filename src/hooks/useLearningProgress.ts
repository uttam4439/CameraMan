import { useCallback, useEffect, useState } from 'react';
import type {
  AppRoute,
  ExperimentSnapshot,
  LearningProgress,
} from '../types/photography';

const PROGRESS_STORAGE_KEY = 'focus_learning_progress_v1';
const COMPARISON_STORAGE_KEY = 'focus_comparison_slots_v1';

const DEFAULT_PROGRESS: LearningProgress = {
  completedMissions: [],
  conceptsDiscovered: [],
  experimentsPerformed: 0,
  lastVisitedRoute: 'home',
};

function readStoredProgress(): LearningProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions
        : [],
      conceptsDiscovered: Array.isArray(parsed.conceptsDiscovered)
        ? parsed.conceptsDiscovered
        : [],
      experimentsPerformed:
        typeof parsed.experimentsPerformed === 'number'
          ? parsed.experimentsPerformed
          : 0,
      lastVisitedRoute: parsed.lastVisitedRoute ?? 'home',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export interface ComparisonSlots {
  slotA: ExperimentSnapshot | null;
  slotB: ExperimentSnapshot | null;
}

function readStoredComparison(): ComparisonSlots {
  try {
    const raw = window.localStorage.getItem(COMPARISON_STORAGE_KEY);
    if (!raw) return { slotA: null, slotB: null };
    const parsed = JSON.parse(raw) as Partial<ComparisonSlots>;
    return {
      slotA: parsed.slotA ?? null,
      slotB: parsed.slotB ?? null,
    };
  } catch {
    return { slotA: null, slotB: null };
  }
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(() =>
    readStoredProgress()
  );
  const [comparison, setComparison] = useState<ComparisonSlots>(() =>
    readStoredComparison()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(progress)
      );
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMPARISON_STORAGE_KEY,
        JSON.stringify(comparison)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [comparison]);

  const markMissionCompleted = useCallback((missionId: string) => {
    setProgress((prev) => {
      if (prev.completedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        completedMissions: [...prev.completedMissions, missionId],
      };
    });
  }, []);

  const markConceptDiscovered = useCallback((conceptId: string) => {
    setProgress((prev) => {
      if (prev.conceptsDiscovered.includes(conceptId)) return prev;
      return {
        ...prev,
        conceptsDiscovered: [...prev.conceptsDiscovered, conceptId],
      };
    });
  }, []);

  const recordExperiment = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      experimentsPerformed: prev.experimentsPerformed + 1,
    }));
  }, []);

  const setLastRoute = useCallback((route: AppRoute) => {
    setProgress((prev) =>
      prev.lastVisitedRoute === route
        ? prev
        : { ...prev, lastVisitedRoute: route }
    );
  }, []);

  const saveComparisonSlot = useCallback(
    (slot: 'slotA' | 'slotB', snapshot: ExperimentSnapshot) => {
      setComparison((prev) => ({
        ...prev,
        [slot]: snapshot,
      }));
      setProgress((prev) => ({
        ...prev,
        experimentsPerformed: prev.experimentsPerformed + 1,
      }));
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
    progress,
    comparison,
    markMissionCompleted,
    markConceptDiscovered,
    recordExperiment,
    setLastRoute,
    saveComparisonSlot,
    resetComparison,
    resetProgress,
  };
}
