import type { SensorId, SensorSpec } from '../types/photography';

export const SENSORS: Record<SensorId, SensorSpec> = {
  'full-frame': {
    id: 'full-frame',
    name: 'Full Frame (35mm)',
    shortName: 'Full Frame',
    widthMm: 36,
    heightMm: 24,
    cropFactor: 1.0,
    circleOfConfusionMm: 0.03,
    description: '36 × 24 mm sensor — classic 35mm benchmark with shallowest depth of field at a given framing.',
  },
  'aps-c': {
    id: 'aps-c',
    name: 'APS-C (1.5× Crop)',
    shortName: 'APS-C',
    widthMm: 23.5,
    heightMm: 15.6,
    cropFactor: 1.5,
    circleOfConfusionMm: 0.02,
    description: '23.5 × 15.6 mm sensor — tighter field of view and smaller circle of confusion (0.020 mm).',
  },
  mft: {
    id: 'mft',
    name: 'Micro Four Thirds (2× Crop)',
    shortName: 'MFT',
    widthMm: 17.3,
    heightMm: 13,
    cropFactor: 2.0,
    circleOfConfusionMm: 0.015,
    description: '17.3 × 13.0 mm sensor — compact system with deeper apparent depth of field for equivalent framing.',
  },
};

export const SENSOR_LIST: SensorSpec[] = [
  SENSORS['full-frame'],
  SENSORS['aps-c'],
  SENSORS.mft,
];

export const APERTURE_STOPS: number[] = [
  1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22,
];

export const FOCAL_LENGTH_PRESETS: number[] = [
  18, 24, 35, 50, 85, 135, 200,
];
