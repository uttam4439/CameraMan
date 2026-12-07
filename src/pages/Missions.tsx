import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Lightbulb, RotateCcw, Trophy } from 'lucide-react';
import { MISSIONS } from '../data/missions';
import type { CameraSettings, LearningProgress } from '../types/photography';
import { calculateDepthOfFieldFromSettings } from '../engine/depthOfField';
import { OpticalSceneCanvas } from '../components/simulator/OpticalSceneCanvas';
import { CameraControlPanel } from '../components/simulator/CameraControlPanel';
import { FocusVisualizer } from '../components/visualizer/FocusVisualizer';
import { TelemetryBar } from '../components/simulator/TelemetryBar';

interface MissionsProps {
  progress: LearningProgress;
  onMissionCompleted: (missionId: string) => void;
}

export const Missions: React.FC<MissionsProps> = ({
  progress,
  onMissionCompleted,
}) => {
  const [activeMissionId, setActiveMissionId] = useState(MISSIONS[0].id);
  const activeMission = useMemo(
    () => MISSIONS.find((m) => m.id === activeMissionId) ?? MISSIONS[0],
    [activeMissionId]
  );

  const [missionSettings, setMissionSettings] = useState<CameraSettings>(
    activeMission.initialSettings
  );
  const [syncFocus, setSyncFocus] = useState(
    activeMission.initialSettings.focusDistanceM ===
      activeMission.initialSettings.subjectDistanceM
  );
  const [showHint, setShowHint] = useState(false);
  const [unit, setUnit] = useState<'m' | 'ft'>('m');

  // Reset workspace when switching missions
  const selectMission = (missionId: string) => {
    const next = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    setActiveMissionId(next.id);
    setMissionSettings(next.initialSettings);
    setSyncFocus(
      next.initialSettings.focusDistanceM === next.initialSettings.subjectDistanceM
    );
    setShowHint(false);
  };

  const result = useMemo(
    () => calculateDepthOfFieldFromSettings(missionSettings),
    [missionSettings]
  );

  const criteriaEvaluation = useMemo(
    () =>
      activeMission.criteria.map((criterion) => ({
        ...criterion,
        passed: criterion.check(missionSettings, result),
      })),
    [activeMission, missionSettings, result]
  );

  const allPassed = criteriaEvaluation.every((c) => c.passed);

  useEffect(() => {
    if (allPassed) {
      onMissionCompleted(activeMission.id);
    }
  }, [allPassed, activeMission.id, onMissionCompleted]);

  return (
    <div className="min-h-screen bg-[#0c0c0e] px-4 py-8 text-[#f6f3ec] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header & Progress */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e58a33]">
              Applied Photography Challenges
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Photography Missions
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#a6a39d]">
              Master real optical trade-offs by solving hands-on camera scenarios. Objectives
              evaluate live calculations from the depth-of-field engine.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#141418] px-4 py-2.5 text-xs">
            <Trophy className="h-4 w-4 text-[#e58a33]" />
            <span>
              Completed{' '}
              <strong className="font-mono-tabular text-[#f6f3ec]">
                {progress.completedMissions.length} / {MISSIONS.length}
              </strong>{' '}
              missions
            </span>
          </div>
        </div>

        {/* Mission Selector Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MISSIONS.map((mission) => {
            const isActive = mission.id === activeMission.id;
            const isDone = progress.completedMissions.includes(mission.id);
            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => selectMission(mission.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  isActive
                    ? 'border-[#e58a33] bg-[#191614]'
                    : 'border-white/10 bg-[#141418] hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-tabular font-semibold tracking-wider text-[#e58a33]">
                      MISSION {mission.number}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Solved
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#78746d]">Active</span>
                    )}
                  </div>
                  <h2 className="mt-2 text-sm font-semibold text-[#f6f3ec]">
                    {mission.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#8f8b84]">
                    {mission.subtitle}
                  </p>
                </div>
                <div className="mt-3 border-t border-white/5 pt-2 text-[10px] font-mono-tabular text-[#a6a39d]">
                  {mission.targetSummary}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mission Brief & Live Checklist */}
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {/* Mission Banner */}
            <div className="rounded-2xl border border-white/10 bg-[#141418] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[#e58a33]">
                    Mission {activeMission.number} · Objective
                  </span>
                  <h2 className="mt-1 text-xl font-semibold text-[#f6f3ec]">
                    {activeMission.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#c7c3ba]">
                    {activeMission.objective}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#d9d5cc] transition hover:border-white/25 hover:text-white"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-[#e58a33]" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectMission(activeMission.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#d9d5cc] transition hover:border-white/25 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {showHint && (
                <div className="mt-4 rounded-xl border border-[#e58a33]/30 bg-[#e58a33]/10 px-4 py-3 text-xs leading-relaxed text-[#f7d8b5]">
                  <strong>Optical Hint:</strong> {activeMission.hint}
                </div>
              )}

              {/* Live Criteria Checklist */}
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {criteriaEvaluation.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs transition ${
                      c.passed
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-white/10 bg-[#0e0e11] text-[#a6a39d]'
                    }`}
                  >
                    {c.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#5b5852]" />
                    )}
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>

              {/* Completion Explanation */}
              {allPassed && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                    <Trophy className="h-4 w-4" />
                    Mission Complete — Optical Principle Unlocked
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">
                    {activeMission.explanation}
                  </p>
                  <p className="mt-2 font-mono-tabular text-[11px] text-emerald-300/90">
                    Key Takeaway: {activeMission.scienceTakeaway}
                  </p>
                </motion.div>
              )}
            </div>

            <OpticalSceneCanvas
              settings={missionSettings}
              result={result}
              showSceneSelector={false}
            />

            <TelemetryBar
              result={result}
              unit={unit}
              onToggleUnit={() => setUnit((u) => (u === 'm' ? 'ft' : 'm'))}
            />

            <FocusVisualizer
              settings={missionSettings}
              result={result}
              unit={unit}
            />
          </div>

          <div className="lg:sticky lg:top-20">
            <CameraControlPanel
              settings={missionSettings}
              result={result}
              syncFocusToSubject={syncFocus}
              onToggleSyncFocus={() => {
                const next = !syncFocus;
                setSyncFocus(next);
                if (next) {
                  setMissionSettings((prev) => ({
                    ...prev,
                    focusDistanceM: prev.subjectDistanceM,
                  }));
                }
              }}
              onChange={(patch) =>
                setMissionSettings((prev) => ({ ...prev, ...patch }))
              }
              onReset={() => selectMission(activeMission.id)}
              unit={unit}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
