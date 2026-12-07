import { describe, expect, it } from 'vitest';
import { MISSIONS } from './missions';
import { calculateDepthOfFieldFromSettings } from '../engine/depthOfField';
import type { CameraSettings } from '../types/photography';

describe('MISSIONS evaluation rules', () => {
  it('starts every mission in an unsolved state', () => {
    for (const mission of MISSIONS) {
      const result = calculateDepthOfFieldFromSettings(mission.initialSettings);
      const allPassed = mission.criteria.every((c) =>
        c.check(mission.initialSettings, result)
      );
      expect(allPassed).toBe(false);
    }
  });

  it('allows solving Mission 01 (Isolate the Subject)', () => {
    const mission = MISSIONS.find((m) => m.id === 'isolate-subject')!;
    const solution: CameraSettings = {
      ...mission.initialSettings,
      aperture: 1.4,
      focalLengthMm: 85,
      subjectDistanceM: 2.2,
      focusDistanceM: 2.2,
    };
    const result = calculateDepthOfFieldFromSettings(solution);
    expect(mission.criteria.every((c) => c.check(solution, result))).toBe(true);
  });

  it('allows solving Mission 02 (Capture the Landscape)', () => {
    const mission = MISSIONS.find((m) => m.id === 'capture-landscape')!;
    const solution: CameraSettings = {
      ...mission.initialSettings,
      aperture: 11,
      focalLengthMm: 24,
      subjectDistanceM: 3.0,
      focusDistanceM: 1.8,
    };
    const result = calculateDepthOfFieldFromSettings(solution);
    expect(mission.criteria.every((c) => c.check(solution, result))).toBe(true);
  });

  it('allows solving Mission 03 (Master the Focus)', () => {
    const mission = MISSIONS.find((m) => m.id === 'master-focus')!;
    const solution: CameraSettings = {
      ...mission.initialSettings,
      focusDistanceM: 2.0,
    };
    const result = calculateDepthOfFieldFromSettings(solution);
    expect(mission.criteria.every((c) => c.check(solution, result))).toBe(true);
  });

  it('allows solving Mission 04 (Sensor Crop & Equivalence)', () => {
    const mission = MISSIONS.find((m) => m.id === 'sensor-physics')!;
    const solution: CameraSettings = {
      ...mission.initialSettings,
      sensorId: 'mft',
      focalLengthMm: 25,
      aperture: 4.0,
      subjectDistanceM: 3.0,
      focusDistanceM: 3.0,
    };
    const result = calculateDepthOfFieldFromSettings(solution);
    expect(mission.criteria.every((c) => c.check(solution, result))).toBe(true);
  });
});
