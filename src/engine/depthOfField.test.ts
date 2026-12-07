import { describe, expect, it } from 'vitest';
import {
  calculateBlurCircleMm,
  calculateDepthOfField,
  calculateDepthOfFieldFromSettings,
  deriveOpticalBlurProfile,
} from './depthOfField';
import { formatDistance, metersToFeet, metersToMillimeters } from './unitConversion';
import { calculateExposureSummary } from './exposure';

describe('calculateDepthOfField', () => {
  it('computes classic 50mm f/1.8 full-frame at 2m accurately', () => {
    // H = 50^2 / (1.8 * 0.03) + 50 = 2500 / 0.054 + 50 = 46296.296 + 50 = 46346.296 mm = 46.346 m
    const res = calculateDepthOfField({
      focalLengthMm: 50,
      aperture: 1.8,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 2000,
    });

    expect(res.isValid).toBe(true);
    expect(res.isFarLimitInfinity).toBe(false);
    expect(res.hyperfocalDistanceM).toBeCloseTo(46.346, 2);

    // Dn = (46346.296 * 2000) / (46346.296 + 2000 - 50) = 1.919 m
    expect(res.nearFocusDistanceM).toBeCloseTo(1.919, 2);
    // Df = (46346.296 * 2000) / (46346.296 - 2000 + 50) = 2.088 m
    expect(res.farFocusDistanceM).toBeCloseTo(2.088, 2);
    expect(res.totalDepthOfFieldM).toBeCloseTo(0.169, 2);
    expect(res.isSubjectInFocus).toBe(true);
  });

  it('produces wider depth of field on smaller sensors (APS-C / MFT) at equivalent focal length framing', () => {
    const fullFrame = calculateDepthOfFieldFromSettings({
      aperture: 2.8,
      focalLengthMm: 50,
      subjectDistanceM: 3,
      focusDistanceM: 3,
      sensorId: 'full-frame',
      sceneId: 'studio-portrait',
    });

    // Equivalent framing on MFT uses ~25mm focal length at same distance & aperture
    const mft = calculateDepthOfFieldFromSettings({
      aperture: 2.8,
      focalLengthMm: 25,
      subjectDistanceM: 3,
      focusDistanceM: 3,
      sensorId: 'mft',
      sceneId: 'studio-portrait',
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
    // H = 24^2 / (8 * 0.03) + 24 = 576 / 0.24 + 24 = 2424 mm = 2.424 m
    expect(res.hyperfocalDistanceM).toBeCloseTo(2.424, 3);
    // Subject at 5m is >= 2.424m, so it is in focus!
    expect(res.isSubjectInFocus).toBe(true);
  });

  it('handles far limit reaching infinity when focused beyond H + f', () => {
    // 18mm f/11 FF: H = 324 / 0.33 + 18 = 999.8 mm (~1.00 m)
    const res = calculateDepthOfField({
      focalLengthMm: 18,
      aperture: 11,
      circleOfConfusionMm: 0.03,
      focusDistanceMm: 2000, // 2m > H + f
    });

    expect(res.isValid).toBe(true);
    expect(res.isFarLimitInfinity).toBe(true);
    expect(res.farFocusDistanceM).toBe(Infinity);
    expect(res.totalDepthOfFieldM).toBe(Infinity);
    expect(res.nearFocusDistanceM).toBeLessThan(1.0);
  });

  it('detects out-of-focus subjects when focus plane moves away from subject', () => {
    const res = calculateDepthOfFieldFromSettings({
      aperture: 1.4,
      focalLengthMm: 85,
      subjectDistanceM: 3.0,
      focusDistanceM: 6.0,
      sensorId: 'full-frame',
      sceneId: 'studio-portrait',
    });

    expect(res.isValid).toBe(true);
    expect(res.isSubjectInFocus).toBe(false);
    expect(res.subjectBlurRatio).toBeGreaterThan(1);

    const blur = deriveOpticalBlurProfile(
      {
        aperture: 1.4,
        focalLengthMm: 85,
        subjectDistanceM: 3.0,
        focusDistanceM: 6.0,
        sensorId: 'full-frame',
        sceneId: 'studio-portrait',
      },
      res
    );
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
        focalLengthMm: 50,
        aperture: -1.4,
        circleOfConfusionMm: 0.03,
        focusDistanceMm: 2000,
      }).isValid
    ).toBe(false);

    expect(
      calculateDepthOfField({
        focalLengthMm: 200,
        aperture: 2.8,
        circleOfConfusionMm: 0.03,
        focusDistanceMm: 150, // <= focalLengthMm
      }).isValid
    ).toBe(false);
  });
});

describe('calculateBlurCircleMm & helpers', () => {
  it('returns 0 blur at the exact plane of focus', () => {
    expect(calculateBlurCircleMm(85, 1.4, 3000, 3000)).toBe(0);
  });

  it('increases blur as aperture widens or focal length increases', () => {
    const f14 = calculateBlurCircleMm(85, 1.4, 3000, 20000);
    const f11 = calculateBlurCircleMm(85, 11, 3000, 20000);
    const wide = calculateBlurCircleMm(24, 1.4, 3000, 20000);

    expect(f14).toBeGreaterThan(f11);
    expect(f14).toBeGreaterThan(wide);
  });

  it('formats distances and computes exposure stops cleanly', () => {
    expect(formatDistance(Infinity)).toBe('∞');
    expect(formatDistance(0.5)).toBe('50.0 cm');
    expect(formatDistance(2.345)).toBe('2.35 m');
    expect(metersToMillimeters(2.5)).toBe(2500);
    expect(metersToFeet(1)).toBeCloseTo(3.2808, 3);

    const exp = calculateExposureSummary(5.6);
    expect(exp.stopsFromF28).toBeCloseTo(-2, 1);
    expect(exp.diffractionWarning).toBe(false);
    expect(calculateExposureSummary(22).diffractionWarning).toBe(true);
  });
});
