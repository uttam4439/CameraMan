import { SENSORS } from '../data/cameraPresets';
import type {
  CameraSettings,
  DepthOfFieldResult,
  OpticalBlurProfile,
} from '../types/photography';
import { metersToMillimeters } from './units';

/**
 * Calculates optical Circle of Confusion diameter (in mm on the sensor)
 * for an object plane at distance zMm when focused at focusDistanceMm.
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
    if (objectDistanceMm === Infinity) return 0;
    return (focalLengthMm * focalLengthMm) / (aperture * objectDistanceMm);
  }

  if (focusDistanceMm <= focalLengthMm) return 0;

  if (objectDistanceMm === Infinity) {
    return (
      (focalLengthMm * focalLengthMm) /
      (aperture * (focusDistanceMm - focalLengthMm))
    );
  }

  const numerator =
    Math.abs(objectDistanceMm - focusDistanceMm) *
    focalLengthMm *
    focalLengthMm;
  const denominator =
    objectDistanceMm * aperture * (focusDistanceMm - focalLengthMm);

  return denominator > 0 ? numerator / denominator : 0;
}

export function calculateFovDegrees(
  sensorDimensionMm: number,
  focalLengthMm: number
): number {
  if (sensorDimensionMm <= 0 || focalLengthMm <= 0) return 0;
  return 2 * Math.atan(sensorDimensionMm / (2 * focalLengthMm)) * (180 / Math.PI);
}

/**
 * Derives smooth perceptual blur radii (px) across foreground, subject,
 * midground, and background planes directly from physical Circle of Confusion.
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

  const cocToPx = (blurMm: number, maxPx: number): number => {
    const ratio = blurMm / sensor.circleOfConfusionMm;
    if (ratio <= 1.0) {
      return Math.max(0, (ratio - 0.5) * 0.35);
    }
    return Math.min(maxPx, Math.pow(ratio - 1.0, 0.72) * 2.15);
  };

  const foregroundBlurPx = cocToPx(fgCoc, 22);
  const subjectBlurPx = cocToPx(subjCoc, 18);
  const midgroundBlurPx = cocToPx(midCoc, 24);
  const backgroundBlurPx = cocToPx(bgCoc, 32);
  const bokehDiameterPx = Math.max(4, Math.min(42, 4 + backgroundBlurPx * 1.2));

  let focusZoneLabel = 'Subject Sharp';
  if (!result.isValid) {
    focusZoneLabel = 'Invalid Focus Distance';
  } else if (!result.isSubjectInFocus) {
    focusZoneLabel =
      settings.focusDistanceM < settings.subjectDistanceM
        ? 'Front-Focused (Subject Soft)'
        : 'Back-Focused (Subject Soft)';
  } else if (result.isFarLimitInfinity) {
    focusZoneLabel = 'Deep Focus (to ∞)';
  } else if (result.totalDepthOfFieldM < 0.35) {
    focusZoneLabel = 'Shallow Focus Slice';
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
