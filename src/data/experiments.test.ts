import { describe, expect, it } from 'vitest';
import { EXPERIMENTS } from './experiments';
import { calculateDepthOfFieldFromSettings } from '../engine/depthOfField';
import type { CameraSettings } from '../types/photography';

describe('EXPERIMENTS completion evaluation', () => {
  it('starts every guided experiment in an unsolved state', () => {
    for (const exp of EXPERIMENTS) {
      const result = calculateDepthOfFieldFromSettings(exp.initialSettings);
      const passed = exp.criteria.every((c) => c.check(exp.initialSettings, result));
      expect(passed).toBe(false);
    }
  });

  it('solves Experiment 01 (Isolate the Subject)', () => {
    const exp = EXPERIMENTS.find((e) => e.id === 'isolate-subject')!;
    const solution: CameraSettings = {
      ...exp.initialSettings,
      aperture: 1.4,
      focalLengthMm: 85,
      subjectDistanceM: 2.2,
      focusDistanceM: 2.2,
    };
    const res = calculateDepthOfFieldFromSettings(solution);
    expect(exp.criteria.every((c) => c.check(solution, res))).toBe(true);
  });

  it('solves Experiment 02 (Everything in Focus)', () => {
    const exp = EXPERIMENTS.find((e) => e.id === 'everything-in-focus')!;
    const solution: CameraSettings = {
      ...exp.initialSettings,
      aperture: 11,
      focalLengthMm: 24,
      subjectDistanceM: 3.0,
      focusDistanceM: 1.8,
    };
    const res = calculateDepthOfFieldFromSettings(solution);
    expect(exp.criteria.every((c) => c.check(solution, res))).toBe(true);
  });

  it('solves Experiment 03 (The Power of Distance)', () => {
    const exp = EXPERIMENTS.find((e) => e.id === 'power-of-distance')!;
    const solution: CameraSettings = {
      ...exp.initialSettings,
      subjectDistanceM: 1.5,
      focusDistanceM: 1.5,
    };
    const res = calculateDepthOfFieldFromSettings(solution);
    expect(exp.criteria.every((c) => c.check(solution, res))).toBe(true);
  });

  it('solves Experiment 04 (Lens Perspective)', () => {
    const exp = EXPERIMENTS.find((e) => e.id === 'lens-perspective')!;
    const solution: CameraSettings = {
      ...exp.initialSettings,
      aperture: 2.0,
      focalLengthMm: 135,
      subjectDistanceM: 4.5,
      focusDistanceM: 4.5,
    };
    const res = calculateDepthOfFieldFromSettings(solution);
    expect(exp.criteria.every((c) => c.check(solution, res))).toBe(true);
  });
});
