export function metersToMillimeters(meters: number): number {
  if (!Number.isFinite(meters)) {
    return meters;
  }
  return meters * 1000;
}

export function millimetersToMeters(millimeters: number): number {
  if (!Number.isFinite(millimeters)) {
    return millimeters;
  }
  return millimeters / 1000;
}

export function metersToFeet(meters: number): number {
  if (!Number.isFinite(meters)) {
    return meters;
  }
  return meters * 3.280839895;
}

export function formatDistance(meters: number, unit: 'm' | 'ft' = 'm'): string {
  if (!Number.isFinite(meters)) {
    return '∞';
  }
  if (meters < 0) {
    return '—';
  }

  if (unit === 'ft') {
    const feet = metersToFeet(meters);
    if (feet >= 1000) {
      return `${Math.round(feet).toLocaleString()} ft`;
    }
    if (feet >= 10) {
      return `${feet.toFixed(1)} ft`;
    }
    return `${feet.toFixed(2)} ft`;
  }

  if (meters < 1) {
    const cm = meters * 100;
    return `${cm.toFixed(1)} cm`;
  }
  if (meters >= 1000) {
    return `${Math.round(meters).toLocaleString()} m`;
  }
  if (meters >= 100) {
    return `${meters.toFixed(0)} m`;
  }
  if (meters >= 10) {
    return `${meters.toFixed(1)} m`;
  }
  return `${meters.toFixed(2)} m`;
}

export function formatAperture(aperture: number): string {
  if (!Number.isFinite(aperture) || aperture <= 0) {
    return 'f/—';
  }
  const rounded = Math.round(aperture * 10) / 10;
  return Number.isInteger(rounded) ? `f/${rounded}` : `f/${rounded.toFixed(1)}`;
}
