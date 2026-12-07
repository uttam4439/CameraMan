import { SENSORS } from '../data/sensors';
import type {
  CameraSettings,
  DepthOfFieldResult,
  OpticalBlurProfile,
  SensorSpec,
} from '../types/photography';
import { metersToMillimeters, millimetersToMeters } from './unitConversion';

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
 * Calculates circle of confusion diameter (in mm on the sensor) for an object plane
 * at distance zMm when the lens is focused at focusDistanceMm.
 */
export function calculateBlurCircleMm(
  focalLengthMm: number,
  aperture: number,
  focusDistanceMm: number,
  objectDistanceMm: number
): number {
  if (
    !Number.isFinite(focalLengthMm) ||
    !Number.isFinite(aperture) ||
    focalLengthMm <= 0 ||
    aperture <= 0 ||
    objectDistanceMm <= 0
  ) {
    return 0;
  }

  if (focusDistanceMm === Infinity) {
    if (objectDistanceMm === Infinity) {
      return 0;
    }
    return (focalLengthMm * focalLengthMm) / (aperture * objectDistanceMm);
  }

  if (focusDistanceMm <= focalLengthMm) {
    return 0;
  }

  if (objectDistanceMm === Infinity) {
    return (focalLengthMm * focalLengthMm) / (aperture * (focusDistanceMm - focalLengthMm));
  }

  const numerator =
    Math.abs(objectDistanceMm - focusDistanceMm) *
    focalLengthMm *
    focalLengthMm;
  const denominator =
    objectDistanceMm * aperture * (focusDistanceMm - focalLengthMm);

  return denominator > 0 ? numerator / denominator : 0;
}

/**
 * Core, React-independent depth-of-field calculation engine.
 *
 * Implements:
 *   H  = f^2 / (N * CoC) + f
 *   Dn = (H * s) / (H + s - f)
 *   Df = (H * s) / (H - s + f)
 *
 * All internal linear calculations use millimeters (mm).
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
    return invalidResult(
      'Focus distance must be greater than the focal length.'
    );
  }
  if (Number.isNaN(subjectDistanceMm) || subjectDistanceMm <= 0) {
    return invalidResult('Subject distance must be greater than zero.');
  }

  // Hyperfocal distance in mm: H = f^2 / (N * CoC) + f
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

  const horizontalFovDeg =
    2 * Math.atan(sensorWidthMm / (2 * f)) * (180 / Math.PI);
  const verticalFovDeg =
    2 * Math.atan(sensorHeightMm / (2 * f)) * (180 / Math.PI);
  const equivalentFocalLengthMm = Math.round(f * cropFactor * 10) / 10;

  const magnificationRatio =
    s === Infinity ? 0 : f / Math.max(1, s - f);

  const subjectBlurMm = calculateBlurCircleMm(f, N, s, subjectDistanceMm);
  const subjectBlurRatio = subjectBlurMm / coc;

  // Subject is acceptably sharp if its distance falls within [Dn, Df]
  // (or equivalently its blur circle is <= CoC when near focus plane).
  const isSubjectInFocus =
    Number.isFinite(subjectDistanceMm) &&
    subjectDistanceMm >= nearMm &&
    (isFarLimitInfinity || subjectDistanceMm <= farMm);

  // Sample planes for foreground (45% of subject distance) and background (45m)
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

/**
 * Converts physical CoC values across scene depth planes into smooth, perceptually
 * calibrated blur radii (in CSS/canvas pixels) for illustrative real-time rendering.
 */
export function deriveOpticalBlurProfile(
  settings: CameraSettings,
  result: DepthOfFieldResult
): OpticalBlurProfile {
  const sensor = SENSORS[settings.sensorId];
  const f = settings.focalLengthMm;
  const N = settings.aperture;
  const sMm = metersToMillimeters(settings.focusDistanceM);
  const subjMm = metersToMillimeters(settings.subjectDistanceM);

  const fgPlaneMm = Math.max(f + 80, subjMm * 0.42);
  const midPlaneMm = subjMm * 1.9 + 2500;
  const bgPlaneMm = subjMm * 4.5 + 28000;

  const fgCoc = calculateBlurCircleMm(f, N, sMm, fgPlaneMm);
  const subjCoc = calculateBlurCircleMm(f, N, sMm, subjMm);
  const midCoc = calculateBlurCircleMm(f, N, sMm, midPlaneMm);
  const bgCoc = calculateBlurCircleMm(f, N, sMm, bgPlaneMm);

  // Map CoC ratio relative to sensor CoC into perceptual blur pixels.
  // Within the CoC threshold (ratio <= 1), blur remains crisp (0 to 0.35 px).
  const cocToPx = (blurMm: number, maxPx: number): number => {
    const ratio = blurMm / sensor.circleOfConfusionMm;
    if (ratio <= 1.0) {
      return Math.max(0, (ratio - 0.5) * 0.4);
    }
    const excess = ratio - 1.0;
    return Math.min(maxPx, Math.pow(excess, 0.72) * 2.1);
  };

  const foregroundBlurPx = cocToPx(fgCoc, 22);
  const subjectBlurPx = cocToPx(subjCoc, 18);
  const midgroundBlurPx = cocToPx(midCoc, 24);
  const backgroundBlurPx = cocToPx(bgCoc, 34);
  const bokehDiameterPx = Math.max(4, Math.min(44, 4 + backgroundBlurPx * 1.25));

  let focusZoneLabel = 'Subject Sharp';
  if (!result.isValid) {
    focusZoneLabel = 'Invalid Optics';
  } else if (!result.isSubjectInFocus) {
    focusZoneLabel =
      settings.focusDistanceM < settings.subjectDistanceM
        ? 'Front-Focused (Subject Soft)'
        : 'Back-Focused (Subject Soft)';
  } else if (result.isFarLimitInfinity) {
    focusZoneLabel = 'Deep Focus (Hyperfocal / ∞)';
  } else if (result.totalDepthOfFieldM < 0.35) {
    focusZoneLabel = 'Razor-Thin Focus Slice';
  }

  return {
    foregroundBlurPx,
    subjectBlurPx,
    midgroundBlurPx,
    backgroundBlurPx,
    bokehDiameterPx,
    isSubjectSharp: result.isSubjectInFocus,
    focusZoneLabel,
  };
}
