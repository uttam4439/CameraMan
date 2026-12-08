import { SENSORS } from '../data/cameraPresets';
import type {
  CameraSettings,
  DepthOfFieldResult,
  SensorSpec,
} from '../types/photography';
import { calculateBlurCircleMm, calculateFovDegrees } from './optics';
import { metersToMillimeters, millimetersToMeters } from './units';

export interface DepthOfFieldInput {
  focalLengthMm: number;
  aperture: number;
  circleOfConfusionMm: number;
  focusDistanceMm: number;
  subjectDistanceMm?: number;
  sensorWidthMm?: number;
  sensorHeightMm?: number;
  cropFactor?: number;
}

function invalidResult(reason: string): DepthOfFieldResult {
  return {
    isValid: false,
    errorReason: reason,
    isFocusAtInfinity: false,
    isFarLimitInfinity: false,
    hyperfocalDistanceM: 0,
    nearFocusDistanceM: 0,
    farFocusDistanceM: 0,
    totalDepthOfFieldM: 0,
    inFrontOfSubjectM: 0,
    behindSubjectM: 0,
    frontSharePercent: 0,
    backSharePercent: 0,
    equivalentFocalLengthMm: 0,
    horizontalFovDeg: 0,
    verticalFovDeg: 0,
    magnificationRatio: 0,
    isSubjectInFocus: false,
    subjectBlurRatio: 1,
    foregroundBlurMm: 0,
    backgroundBlurMm: 0,
  };
}

/**
 * Pure, React-independent depth-of-field engine.
 *
 * Implements thin-lens equations in millimeters:
 *   H  = f^2 / (N * CoC) + f
 *   Dn = (H * s) / (H + s - f)
 *   Df = (H * s) / (H - s + f)
 */
export function calculateDepthOfField(input: DepthOfFieldInput): DepthOfFieldResult {
  const {
    focalLengthMm: f,
    aperture: N,
    circleOfConfusionMm: coc,
    focusDistanceMm: s,
    subjectDistanceMm = s,
    sensorWidthMm = 36,
    sensorHeightMm = 24,
    cropFactor = 1,
  } = input;

  if (!Number.isFinite(f) || f <= 0) {
    return invalidResult('Focal length must be a positive finite number.');
  }
  if (!Number.isFinite(N) || N <= 0) {
    return invalidResult('Aperture f-number must be a positive finite number.');
  }
  if (!Number.isFinite(coc) || coc <= 0) {
    return invalidResult('Circle of confusion must be a positive finite number.');
  }
  if (Number.isNaN(s) || s <= 0) {
    return invalidResult('Focus distance must be greater than zero.');
  }
  if (s !== Infinity && s <= f) {
    return invalidResult('Focus distance must be greater than the focal length.');
  }
  if (Number.isNaN(subjectDistanceMm) || subjectDistanceMm <= 0) {
    return invalidResult('Subject distance must be greater than zero.');
  }

  const hyperfocalMm = (f * f) / (N * coc) + f;
  const isFocusAtInfinity = s === Infinity;

  let nearMm: number;
  let farMm: number;

  if (isFocusAtInfinity) {
    nearMm = hyperfocalMm;
    farMm = Infinity;
  } else {
    nearMm = (hyperfocalMm * s) / (hyperfocalMm + s - f);
    const farDenominator = hyperfocalMm - s + f;
    farMm = farDenominator <= 0 ? Infinity : (hyperfocalMm * s) / farDenominator;
  }

  const isFarLimitInfinity = !Number.isFinite(farMm);
  const totalDofMm = isFarLimitInfinity ? Infinity : Math.max(0, farMm - nearMm);

  const inFrontMm = isFocusAtInfinity ? Infinity : Math.max(0, s - nearMm);
  const behindMm = isFarLimitInfinity ? Infinity : Math.max(0, farMm - s);

  let frontSharePercent = 50;
  let backSharePercent = 50;
  if (isFarLimitInfinity) {
    frontSharePercent = 0;
    backSharePercent = 100;
  } else if (totalDofMm > 0) {
    frontSharePercent = Math.round((inFrontMm / totalDofMm) * 1000) / 10;
    backSharePercent = Math.round((behindMm / totalDofMm) * 1000) / 10;
  }

  const horizontalFovDeg = calculateFovDegrees(sensorWidthMm, f);
  const verticalFovDeg = calculateFovDegrees(sensorHeightMm, f);
  const equivalentFocalLengthMm = Math.round(f * cropFactor * 10) / 10;

  const magnificationRatio = s === Infinity ? 0 : f / Math.max(1, s - f);
  const subjectBlurMm = calculateBlurCircleMm(f, N, s, subjectDistanceMm);
  const subjectBlurRatio = subjectBlurMm / coc;

  const isSubjectInFocus =
    Number.isFinite(subjectDistanceMm) &&
    subjectDistanceMm >= nearMm &&
    (isFarLimitInfinity || subjectDistanceMm <= farMm);

  const foregroundPlaneMm = Math.max(f + 50, subjectDistanceMm * 0.45);
  const backgroundPlaneMm = Math.max(subjectDistanceMm * 3.2, 45000);

  const foregroundBlurMm = calculateBlurCircleMm(f, N, s, foregroundPlaneMm);
  const backgroundBlurMm = calculateBlurCircleMm(f, N, s, backgroundPlaneMm);

  return {
    isValid: true,
    isFocusAtInfinity,
    isFarLimitInfinity,
    hyperfocalDistanceM: millimetersToMeters(hyperfocalMm),
    nearFocusDistanceM: millimetersToMeters(nearMm),
    farFocusDistanceM: millimetersToMeters(farMm),
    totalDepthOfFieldM: millimetersToMeters(totalDofMm),
    inFrontOfSubjectM: millimetersToMeters(inFrontMm),
    behindSubjectM: millimetersToMeters(behindMm),
    frontSharePercent,
    backSharePercent,
    equivalentFocalLengthMm,
    horizontalFovDeg,
    verticalFovDeg,
    magnificationRatio,
    isSubjectInFocus,
    subjectBlurRatio,
    foregroundBlurMm,
    backgroundBlurMm,
  };
}

export function calculateDepthOfFieldFromSettings(
  settings: CameraSettings
): DepthOfFieldResult {
  const sensor: SensorSpec = SENSORS[settings.sensorId];
  return calculateDepthOfField({
    focalLengthMm: settings.focalLengthMm,
    aperture: settings.aperture,
    circleOfConfusionMm: sensor.circleOfConfusionMm,
    focusDistanceMm: metersToMillimeters(settings.focusDistanceM),
    subjectDistanceMm: metersToMillimeters(settings.subjectDistanceM),
    sensorWidthMm: sensor.widthMm,
    sensorHeightMm: sensor.heightMm,
    cropFactor: sensor.cropFactor,
  });
}
