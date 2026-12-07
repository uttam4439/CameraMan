import type { ExposureSummary } from '../types/photography';

/**
 * Computes relative exposure behavior for an aperture value, normalized
 * around f/2.8 so photographers can see how stopping down trades light for DoF.
 */
export function calculateExposureSummary(aperture: number): ExposureSummary {
  if (!Number.isFinite(aperture) || aperture <= 0) {
    return {
      evRelativeToBase: 0,
      stopsFromF28: 0,
      lightGatheringLabel: '—',
      diffractionWarning: false,
      shutterHint: '—',
    };
  }

  // Each doubling of f-number reduces light by 2 stops (-2 EV)
  const stopsFromF28 = -2 * Math.log2(aperture / 2.8);
  const roundedStops = Math.round(stopsFromF28 * 10) / 10;

  let lightGatheringLabel = 'Balanced Light';
  if (aperture <= 2.0) {
    lightGatheringLabel = 'Ultra-Bright Aperture';
  } else if (aperture <= 4.0) {
    lightGatheringLabel = 'Wide Light Gathering';
  } else if (aperture <= 8.0) {
    lightGatheringLabel = 'Sweet-Spot Sharpness';
  } else if (aperture <= 11) {
    lightGatheringLabel = 'Moderate Light Loss';
  } else {
    lightGatheringLabel = 'Low Light / Diffraction Risk';
  }

  // Approximate shutter speed relative to 1/500s at f/2.8 (constant ISO & scene EV)
  const baseShutter = 1 / 500;
  const shutterSeconds = baseShutter * Math.pow(aperture / 2.8, 2);
  let shutterHint: string;
  if (shutterSeconds < 1) {
    const denom = Math.max(1, Math.round(1 / shutterSeconds));
    shutterHint = `~1/${denom}s (at constant ISO)`;
  } else {
    shutterHint = `~${shutterSeconds.toFixed(1)}s (tripod recommended)`;
  }

  return {
    evRelativeToBase: roundedStops,
    stopsFromF28: roundedStops,
    lightGatheringLabel,
    diffractionWarning: aperture >= 16,
    shutterHint,
  };
}
