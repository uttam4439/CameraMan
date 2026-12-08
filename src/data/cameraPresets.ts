import type {
  CameraBodyPreset,
  ExposureSettings,
  LensPreset,
  LightingPresetId,
  NdFilterId,
  QuickCameraPreset,
  SensorId,
  SensorSpec,
} from '../types/photography';

export const SENSORS: Record<SensorId, SensorSpec> = {
  webcam: {
    id: 'webcam',
    name: '1/3" Webcam',
    shortName: 'Webcam',
    widthMm: 4.8,
    heightMm: 3.6,
    cropFactor: 7.2,
    circleOfConfusionMm: 0.004,
    description: '4.8 × 3.6 mm sensor — extreme crop factor and deep focus.',
  },
  smartphone: {
    id: 'smartphone',
    name: '1/1.3" Smartphone',
    shortName: 'Smartphone',
    widthMm: 9.8,
    heightMm: 7.3,
    cropFactor: 3.7,
    circleOfConfusionMm: 0.008,
    description: '9.8 × 7.3 mm mobile sensor — deep natural depth of field.',
  },
  mft: {
    id: 'mft',
    name: 'Micro Four Thirds (2×)',
    shortName: 'MFT',
    widthMm: 17.3,
    heightMm: 13,
    cropFactor: 2.0,
    circleOfConfusionMm: 0.015,
    description: '17.3 × 13.0 mm sensor — 0.015 mm circle of confusion.',
  },
  'aps-c': {
    id: 'aps-c',
    name: 'APS-C (1.5×)',
    shortName: 'APS-C',
    widthMm: 23.5,
    heightMm: 15.6,
    cropFactor: 1.5,
    circleOfConfusionMm: 0.02,
    description: '23.5 × 15.6 mm sensor — 0.020 mm circle of confusion.',
  },
  'full-frame': {
    id: 'full-frame',
    name: '35mm Full Frame',
    shortName: 'Full Frame',
    widthMm: 36,
    heightMm: 24,
    cropFactor: 1.0,
    circleOfConfusionMm: 0.03,
    description: '36 × 24 mm sensor — classic 35mm optical reference.',
  },
  'medium-6x6': {
    id: 'medium-6x6',
    name: 'Medium Format 6×6',
    shortName: '6×6 MF',
    widthMm: 56,
    heightMm: 56,
    cropFactor: 0.55,
    circleOfConfusionMm: 0.052,
    description: '56 × 56 mm square medium format — signature gradual focus roll-off.',
  },
  'medium-6x7': {
    id: 'medium-6x7',
    name: 'Medium Format 6×7',
    shortName: '6×7 MF',
    widthMm: 70,
    heightMm: 56,
    cropFactor: 0.5,
    circleOfConfusionMm: 0.059,
    description: '70 × 56 mm studio film format — sweeping medium-format depth.',
  },
};

export const PRIMARY_SENSOR_LIST: SensorSpec[] = [
  SENSORS['full-frame'],
  SENSORS['aps-c'],
  SENSORS.mft,
  SENSORS['medium-6x6'],
];

export const ALL_SENSORS_LIST: SensorSpec[] = [
  SENSORS.webcam,
  SENSORS.smartphone,
  SENSORS.mft,
  SENSORS['aps-c'],
  SENSORS['full-frame'],
  SENSORS['medium-6x6'],
  SENSORS['medium-6x7'],
];

export const APERTURE_STOPS: number[] = [
  1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22,
];

export const FOCAL_LENGTH_PRESETS: number[] = [
  18, 24, 35, 50, 85, 135, 200,
];

export const CAMERA_BODY_PRESETS: CameraBodyPreset[] = [
  { id: 'manual', name: '— Manual Selection —', sensorId: 'full-frame' },
  { id: 'rangefinder-ff', name: '35mm Rangefinder (Full Frame)', sensorId: 'full-frame' },
  { id: 'mirrorless-apsc', name: 'Classic APS-C Mirrorless', sensorId: 'aps-c' },
  { id: 'compact-mft', name: 'Micro Four Thirds Field Body', sensorId: 'mft' },
  { id: 'mf-6x6', name: 'Medium Format 6×6 Studio', sensorId: 'medium-6x6' },
  { id: 'mf-6x7', name: 'Medium Format 6×7 Editorial', sensorId: 'medium-6x7' },
  { id: 'smartphone', name: 'Modern Smartphone Camera', sensorId: 'smartphone' },
];

export const LENS_PRESETS: LensPreset[] = [
  { id: 'manual', name: '— Manual Selection —', focalLengthMm: 50, minAperture: 1.8 },
  { id: '24-f14', name: '24mm f/1.4 Wide Architectural', focalLengthMm: 24, minAperture: 1.4 },
  { id: '35-f14', name: '35mm f/1.4 Reportage Prime', focalLengthMm: 35, minAperture: 1.4 },
  { id: '50-f14', name: '50mm f/1.4 Standard Reference', focalLengthMm: 50, minAperture: 1.4 },
  { id: '85-f14', name: '85mm f/1.4 Portrait Telephoto', focalLengthMm: 85, minAperture: 1.4 },
  { id: '135-f2', name: '135mm f/2.0 Compression Prime', focalLengthMm: 135, minAperture: 2.0 },
  { id: '80-f28', name: '80mm f/2.8 Medium Format Normal', focalLengthMm: 80, minAperture: 2.8 },
];

export const QUICK_CAMERA_PRESETS: QuickCameraPreset[] = [
  { id: 'ff-35', label: 'FF · 35mm f/1.4', sensorId: 'full-frame', focalLengthMm: 35, aperture: 1.4, subjectDistanceM: 2.2 },
  { id: 'ff-50', label: 'FF · 50mm f/1.8', sensorId: 'full-frame', focalLengthMm: 50, aperture: 1.8, subjectDistanceM: 2.0 },
  { id: 'ff-85', label: 'FF · 85mm f/1.4', sensorId: 'full-frame', focalLengthMm: 85, aperture: 1.4, subjectDistanceM: 2.5 },
  { id: 'apsc-35', label: 'APS-C · 35mm', sensorId: 'aps-c', focalLengthMm: 35, aperture: 1.8, subjectDistanceM: 2.2 },
  { id: 'mft-25', label: 'MFT · 25mm', sensorId: 'mft', focalLengthMm: 25, aperture: 2.0, subjectDistanceM: 2.5 },
  { id: '6x6-80', label: '6×6 · 80mm', sensorId: 'medium-6x6', focalLengthMm: 80, aperture: 2.8, subjectDistanceM: 2.5 },
  { id: 'smartphone', label: 'Smartphone', sensorId: 'smartphone', focalLengthMm: 7, aperture: 1.8, subjectDistanceM: 1.5 },
];

export const LIGHTING_PRESETS: Record<
  LightingPresetId,
  { label: string; baseEv100: number; defaultColorK: number; skyTop: string; skyBottom: string }
> = {
  'golden-hour': {
    label: 'Golden hour',
    baseEv100: 11.5,
    defaultColorK: 3500,
    skyTop: '#243045',
    skyBottom: '#8c532d',
  },
  daylight: {
    label: 'Natural daylight',
    baseEv100: 14.5,
    defaultColorK: 5600,
    skyTop: '#27486b',
    skyBottom: '#6a8aa8',
  },
  overcast: {
    label: 'Diffused overcast',
    baseEv100: 12.0,
    defaultColorK: 6500,
    skyTop: '#2b323d',
    skyBottom: '#515863',
  },
  'blue-hour': {
    label: 'Blue hour twilight',
    baseEv100: 8.5,
    defaultColorK: 7500,
    skyTop: '#0d1629',
    skyBottom: '#2d3f61',
  },
  'studio-tungsten': {
    label: 'Studio tungsten',
    baseEv100: 9.5,
    defaultColorK: 3200,
    skyTop: '#141318',
    skyBottom: '#241b16',
  },
  night: {
    label: 'Night ambient',
    baseEv100: 6.0,
    defaultColorK: 3000,
    skyTop: '#090b12',
    skyBottom: '#18141c',
  },
};

export const ND_FILTERS: { id: NdFilterId; label: string; stops: number }[] = [
  { id: 'none', label: 'None', stops: 0 },
  { id: 'nd2', label: 'ND2 (1 stop)', stops: 1 },
  { id: 'nd4', label: 'ND4 (2 stops)', stops: 2 },
  { id: 'nd8', label: 'ND8 (3 stops)', stops: 3 },
  { id: 'nd16', label: 'ND16 (4 stops)', stops: 4 },
  { id: 'nd64', label: 'ND64 (6 stops)', stops: 6 },
  { id: 'nd1000', label: 'ND1000 (10 stops)', stops: 10 },
];

export const SHUTTER_DENOMINATORS: number[] = [
  4, 8, 15, 30, 50, 60, 100, 120, 125, 200, 250, 500, 1000, 2000, 4000, 8000,
];

export const ISO_VALUES: number[] = [
  100, 200, 400, 800, 1600, 3200, 6400, 12800,
];

export const PAL_FRAME_RATES = [25, 50, 100];
export const NTSC_FRAME_RATES = [24, 30, 60, 120];

export const DEFAULT_EXPOSURE_SETTINGS: ExposureSettings = {
  lightingPreset: 'daylight',
  lightIntensityEv: 0,
  lightColorK: 5500,
  cameraMode: 'photo',
  videoStandard: 'pal',
  frameRate: 50,
  shutterDenominator: 250,
  isoMode: 'auto',
  manualIso: 100,
  pictureProfile: 'standard',
  whiteBalance: 'auto',
  ndFilter: 'none',
  cplFilter: false,
  uvFilter: false,
};
