import {
  LIGHTING_PRESETS,
  ND_FILTERS,
  SHUTTER_DENOMINATORS,
} from '../data/cameraPresets';
import type {
  CameraSettings,
  ExposureSettings,
  ExposureSummary,
} from '../types/photography';

export function calculateExposureSummary(
  aperture: number,
  exposureSettings?: ExposureSettings
): ExposureSummary {
  if (!Number.isFinite(aperture) || aperture <= 0) {
    return {
      evRelativeToBase: 0,
      stopsFromF28: 0,
      lightGatheringLabel: '—',
      diffractionWarning: false,
      shutterHint: '—',
      sceneEv100: 12,
      filterLossStops: 0,
      effectiveIso: 100,
      exposureDeltaEv: 0,
      isoLimitWarning: null,
      idealVideoShutterDenom: 100,
      follows180Rule: true,
    };
  }

  const stopsFromF28 = -2 * Math.log2(aperture / 2.8);
  const roundedStops = Math.round(stopsFromF28 * 10) / 10;

  let lightGatheringLabel = 'Balanced Light';
  if (aperture <= 2.0) {
    lightGatheringLabel = 'Wide Light Gathering';
  } else if (aperture <= 4.0) {
    lightGatheringLabel = 'Fast Studio Aperture';
  } else if (aperture <= 8.0) {
    lightGatheringLabel = 'Optimal Lens Acuity';
  } else if (aperture <= 11) {
    lightGatheringLabel = 'Deep Focus Stop';
  } else {
    lightGatheringLabel = 'Small Aperture / Diffraction';
  }

  const baseShutter = 1 / 500;
  const shutterSeconds = baseShutter * Math.pow(aperture / 2.8, 2);
  const shutterHint =
    shutterSeconds < 1
      ? `~1/${Math.max(1, Math.round(1 / shutterSeconds))}s at constant ISO`
      : `~${shutterSeconds.toFixed(1)}s (tripod)`;

  if (!exposureSettings) {
    return {
      evRelativeToBase: roundedStops,
      stopsFromF28: roundedStops,
      lightGatheringLabel,
      diffractionWarning: aperture >= 16,
      shutterHint,
      sceneEv100: 12,
      filterLossStops: 0,
      effectiveIso: 100,
      exposureDeltaEv: 0,
      isoLimitWarning: null,
      idealVideoShutterDenom: 100,
      follows180Rule: true,
    };
  }

  const preset = LIGHTING_PRESETS[exposureSettings.lightingPreset];
  const sceneEv100 = preset.baseEv100 + exposureSettings.lightIntensityEv;

  const ndObj = ND_FILTERS.find((n) => n.id === exposureSettings.ndFilter);
  const filterLossStops = (ndObj ? ndObj.stops : 0) + (exposureSettings.cplFilter ? 1.5 : 0);

  const shutterDenom = Math.max(1, exposureSettings.shutterDenominator);
  const cameraEv100 = Math.log2(aperture * aperture * shutterDenom);
  const effectiveSceneEv100 = sceneEv100 - filterLossStops;
  const stopsAboveIso100 = cameraEv100 - effectiveSceneEv100;

  let effectiveIso = exposureSettings.manualIso;
  let isoLimitWarning: string | null = null;
  let exposureDeltaEv = 0;

  if (exposureSettings.isoMode === 'auto') {
    const rawIso = 100 * Math.pow(2, stopsAboveIso100);
    if (rawIso < 100) {
      effectiveIso = 100;
      exposureDeltaEv = Math.round(Math.log2(100 / rawIso) * 10) / 10;
      if (exposureDeltaEv > 0.25) {
        isoLimitWarning = `Auto ISO at base limit (100) · +${exposureDeltaEv.toFixed(1)} EV`;
      }
    } else if (rawIso > 12800) {
      effectiveIso = 12800;
      exposureDeltaEv = Math.round(Math.log2(12800 / rawIso) * 10) / 10;
      if (exposureDeltaEv < -0.25) {
        isoLimitWarning = `Auto ISO maxed (12800) · ${exposureDeltaEv.toFixed(1)} EV`;
      }
    } else {
      effectiveIso = Math.round(rawIso / 10) * 10;
      exposureDeltaEv = 0;
    }
  } else {
    const isoGainStops = Math.log2(Math.max(100, exposureSettings.manualIso) / 100);
    exposureDeltaEv =
      Math.round((effectiveSceneEv100 + isoGainStops - cameraEv100) * 10) / 10;
  }

  const idealVideoShutterDenom = exposureSettings.frameRate * 2;
  const follows180Rule =
    Math.abs(shutterDenom - idealVideoShutterDenom) / idealVideoShutterDenom <= 0.12;

  return {
    evRelativeToBase: roundedStops,
    stopsFromF28: roundedStops,
    lightGatheringLabel,
    diffractionWarning: aperture >= 16,
    shutterHint,
    sceneEv100,
    filterLossStops,
    effectiveIso,
    exposureDeltaEv,
    isoLimitWarning,
    idealVideoShutterDenom,
    follows180Rule,
  };
}

export function solveCorrectExposure(settings: CameraSettings): ExposureSettings {
  const { exposure, aperture } = settings;
  const preset = LIGHTING_PRESETS[exposure.lightingPreset];
  const ndObj = ND_FILTERS.find((n) => n.id === exposure.ndFilter);
  const filterLossStops = (ndObj ? ndObj.stops : 0) + (exposure.cplFilter ? 1.5 : 0);
  const effectiveSceneEv100 =
    preset.baseEv100 + exposure.lightIntensityEv - filterLossStops;

  if (exposure.cameraMode === 'video') {
    const idealShutter = exposure.frameRate * 2;
    const cameraEv100 = Math.log2(aperture * aperture * idealShutter);
    const neededIso = Math.max(
      100,
      Math.min(12800, Math.round(100 * Math.pow(2, cameraEv100 - effectiveSceneEv100)))
    );
    return {
      ...exposure,
      shutterDenominator: idealShutter,
      isoMode: 'auto',
      manualIso: neededIso,
    };
  }

  const targetShutterDenom = Math.pow(2, effectiveSceneEv100) / (aperture * aperture);
  let bestDenom = SHUTTER_DENOMINATORS[0];
  let bestDiff = Infinity;
  for (const d of SHUTTER_DENOMINATORS) {
    const diff = Math.abs(Math.log2(d / Math.max(0.5, targetShutterDenom)));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestDenom = d;
    }
  }

  return {
    ...exposure,
    shutterDenominator: bestDenom,
    isoMode: 'auto',
  };
}
