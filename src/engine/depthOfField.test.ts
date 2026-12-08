import { describe, expect, it } from 'vitest';
import {
  calculateDepthOfField,
  calculateDepthOfFieldFromSettings,
} from './depthOfField';
import {
  calculateBlurCircleMm,
  deriveOpticalBlurProfile,
} from './optics';
import { formatDistance, metersToFeet, metersToMillimeters } from './units';
import { calculateExposureSummary, solveCorrectExposure } from './exposure';
import { DEFAULT_EXPOSURE_SETTINGS } from '../data/cameraPresets';
import type { CameraSettings } from '../types/photography';

describe('calculateDepthOfField', () => {
  it('computes classic 50mm f/1.8 full-frame at 2m accurately', () => {
    const res = calculateDepthOfField({
      focalLengthMm: 50,
      aperture: 1.8,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 2000,
    });

    expect(res.isValid).toBe(true);
    expect(res.isFarLimitInfinity).toBe(false);
    expect(res.hyperfocalDistanceM).toBeCloseTo(46.346, 2);
    expect(res.nearFocusDistanceM).toBeCloseTo(1.919, 2);
    expect(res.farFocusDistanceM).toBeCloseTo(2.088, 2);
    expect(res.totalDepthOfFieldM).toBeCloseTo(0.169, 2);
    expect(res.isSubjectInFocus).toBe(true);
  });

  it('produces wider depth of field on smaller sensors at equivalent focal length framing', () => {
    const base: Omit<CameraSettings, 'focalLengthMm' | 'sensorId'> = {
      aperture: 2.8,
      subjectDistanceM: 3,
      focusDistanceM: 3,
      subjectType: 'macro-flower',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: DEFAULT_EXPOSURE_SETTINGS,
    };

    const fullFrame = calculateDepthOfFieldFromSettings({
      ...base,
      focalLengthMm: 50,
      sensorId: 'full-frame',
    });

    const mft = calculateDepthOfFieldFromSettings({
      ...base,
      focalLengthMm: 25,
      sensorId: 'mft',
    });

    expect(mft.equivalentFocalLengthMm).toBe(50);
    expect(mft.totalDepthOfFieldM).toBeGreaterThan(fullFrame.totalDepthOfFieldM);
  });

  it('handles focus at infinity properly', () => {
    const res = calculateDepthOfField({
      focalLengthMm: 24,
      aperture: 8,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: Infinity,
      subjectDistanceMm: 5000,
    });

    expect(res.isValid).toBe(true);
    expect(res.isFocusAtInfinity).toBe(true);
    expect(res.isFarLimitInfinity).toBe(true);
    expect(res.farFocusDistanceM).toBe(Infinity);
    expect(res.totalDepthOfFieldM).toBe(Infinity);
    expect(res.nearFocusDistanceM).toBeCloseTo(res.hyperfocalDistanceM, 6);
    expect(res.hyperfocalDistanceM).toBeCloseTo(2.424, 3);
    expect(res.isSubjectInFocus).toBe(true);
  });

  it('detects out-of-focus subjects when focus plane moves away from subject', () => {
    const settings: CameraSettings = {
      aperture: 1.4,
      focalLengthMm: 85,
      subjectDistanceM: 3.0,
      focusDistanceM: 6.0,
      sensorId: 'full-frame',
      subjectType: 'portrait',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: DEFAULT_EXPOSURE_SETTINGS,
    };

    const res = calculateDepthOfFieldFromSettings(settings);
    expect(res.isValid).toBe(true);
    expect(res.isSubjectInFocus).toBe(false);
    expect(res.subjectBlurRatio).toBeGreaterThan(1);

    const blur = deriveOpticalBlurProfile(settings, res);
    expect(blur.isSubjectSharp).toBe(false);
    expect(blur.subjectBlurPx).toBeGreaterThan(1);
  });

  it('rejects invalid inputs gracefully', () => {
    expect(
      calculateDepthOfField({
        focalLengthMm: 0,
        aperture: 2.8,
        circleOfConfusionMm: 0.03,
        focusDistanceMm: 2000,
      }).isValid
    ).toBe(false);

    expect(
      calculateDepthOfField({
        focalLengthMm: 200,
        aperture: 2.8,
        circleOfConfusionMm: 0.03,
        focusDistanceMm: 150,
      }).isValid
    ).toBe(false);
  });
});

describe('optics, units & exposure', () => {
  it('computes blur circle and exposure balance accurately', () => {
    expect(calculateBlurCircleMm(85, 1.4, 3000, 3000)).toBe(0);
    expect(formatDistance(Infinity)).toBe('∞');
    expect(formatDistance(0.5)).toBe('50.0 cm');
    expect(metersToMillimeters(2.5)).toBe(2500);
    expect(metersToFeet(1)).toBeCloseTo(3.2808, 3);

    const solved = solveCorrectExposure({
      aperture: 2.0,
      focalLengthMm: 50,
      subjectDistanceM: 2,
      focusDistanceM: 2,
      sensorId: 'full-frame',
      subjectType: 'portrait',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: {
        ...DEFAULT_EXPOSURE_SETTINGS,
        lightingPreset: 'golden-hour',
        shutterDenominator: 200,
      },
    });
    const afterSolve = calculateExposureSummary(2.0, solved);
    expect(Math.abs(afterSolve.exposureDeltaEv)).toBeLessThanOrEqual(0.6);
  });
});
