import type { ExperimentDefinition } from '../types/photography';
import { DEFAULT_EXPOSURE_SETTINGS } from './cameraPresets';

export const EXPERIMENTS: ExperimentDefinition[] = [
  {
    id: 'isolate-subject',
    number: '01',
    title: 'Isolate the Subject',
    subtitle: 'Create a blurred background',
    objective:
      'Separate your focal subject from a busy environment using wide aperture and intentional focus.',
    hint: 'Open the aperture (f/1.4–f/2.8), lengthen the focal length, or move closer while keeping Focus Distance locked on your subject.',
    targetSummary: 'Subject sharp · Total DoF ≤ 0.45 m · Strong background blur',
    explanation:
      'Wide apertures widen the light cone entering the lens, causing background light rays to spread into large, soft bokeh circles while keeping the focal plane crisp.',
    initialSettings: {
      aperture: 11,
      focalLengthMm: 35,
      subjectDistanceM: 4.5,
      focusDistanceM: 4.5,
      sensorId: 'full-frame',
      subjectType: 'portrait',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: { ...DEFAULT_EXPOSURE_SETTINGS },
    },
    criteria: [
      {
        id: 'sharp',
        label: 'Keep the subject within the sharp focus zone',
        check: (_s, r) => r.isValid && r.isSubjectInFocus,
      },
      {
        id: 'shallow',
        label: 'Compress total depth of field to ≤ 0.45 m',
        check: (_s, r) =>
          r.isValid && !r.isFarLimitInfinity && r.totalDepthOfFieldM <= 0.45,
      },
      {
        id: 'blur',
        label: 'Achieve noticeable background separation (CoC ≥ 0.14 mm)',
        check: (_s, r) => r.isValid && r.backgroundBlurMm >= 0.14,
      },
    ],
  },
  {
    id: 'everything-in-focus',
    number: '02',
    title: 'Everything in Focus',
    subtitle: 'Explore deep depth of field',
    objective:
      'Render both foreground woodland texture (at 2.0 m) and the distant horizon acceptably sharp in a single exposure.',
    hint: 'Choose a wide focal length (18–28 mm), stop down to f/8–f/16, and set Focus Distance near the hyperfocal mark.',
    targetSummary: 'Near limit ≤ 2.0 m · Far limit ≥ 150 m or ∞ · Subject sharp',
    explanation:
      'Narrowing the aperture diaphragm reduces ray divergence across all distances, while shorter focal lengths keep out-of-focus blur discs tiny across the frame.',
    initialSettings: {
      aperture: 1.8,
      focalLengthMm: 85,
      subjectDistanceM: 3.0,
      focusDistanceM: 3.0,
      sensorId: 'full-frame',
      subjectType: 'forest',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: { ...DEFAULT_EXPOSURE_SETTINGS },
    },
    criteria: [
      {
        id: 'fg-sharp',
        label: 'Keep the 3.0 m foreground reference sharp',
        check: (_s, r) => r.isValid && r.isSubjectInFocus,
      },
      {
        id: 'near',
        label: 'Pull near focus limit to 2.0 m or closer',
        check: (_s, r) => r.isValid && r.nearFocusDistanceM <= 2.0,
      },
      {
        id: 'infinity',
        label: 'Extend far limit to ≥ 150 m or Infinity (∞)',
        check: (_s, r) =>
          r.isValid && (r.isFarLimitInfinity || r.farFocusDistanceM >= 150),
      },
    ],
  },
  {
    id: 'power-of-distance',
    number: '03',
    title: 'The Power of Distance',
    subtitle: 'How subject distance transforms focus',
    objective:
      'See how stepping closer dramatically shrinks depth of field—and correct a front-focused shot on a close botanical subject.',
    hint: 'Move closer (Subject Distance ≤ 1.8 m) and align Focus Distance directly onto your subject so Total DoF stays under 0.12 m.',
    targetSummary: 'Subject ≤ 1.8 m · Total DoF ≤ 0.12 m · Subject sharp',
    explanation:
      'Depth of field scales approximately with the square of subject distance. Moving half as close cuts depth of field by roughly four times—even without touching aperture.',
    initialSettings: {
      aperture: 2.8,
      focalLengthMm: 85,
      subjectDistanceM: 4.5,
      focusDistanceM: 2.0,
      sensorId: 'full-frame',
      subjectType: 'macro-flower',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: { ...DEFAULT_EXPOSURE_SETTINGS },
    },
    criteria: [
      {
        id: 'close-up',
        label: 'Position subject at 1.8 m or closer',
        check: (s, r) => r.isValid && s.subjectDistanceM <= 1.8,
      },
      {
        id: 'tight-dof',
        label: 'Shrink depth of field to ≤ 0.12 m',
        check: (_s, r) =>
          r.isValid && !r.isFarLimitInfinity && r.totalDepthOfFieldM <= 0.12,
      },
      {
        id: 'focus-locked',
        label: 'Nail focus directly on the subject',
        check: (s, r) =>
          r.isValid &&
          r.isSubjectInFocus &&
          Math.abs(s.focusDistanceM - s.subjectDistanceM) <= 0.05,
      },
    ],
  },
  {
    id: 'lens-perspective',
    number: '04',
    title: 'Lens Perspective',
    subtitle: 'Focal length, framing & background magnification',
    objective:
      'Use telephoto compression (≥ 105 mm) from a moderate working distance (≥ 4.0 m) while keeping background blur strong and the subject crisp.',
    hint: 'Increase Focal Length to 105–200 mm, step back to ≥ 4.0 m, open the aperture wide (f/1.4–f/2.8), and keep Focus Distance matched to your subject.',
    targetSummary: 'Focal length ≥ 105 mm · Subject ≥ 4.0 m · Subject sharp · BG blur ≥ 0.18 mm',
    explanation:
      'Longer focal lengths narrow the angle of view, enlarging distant background elements relative to the frame so even moderate distances yield sculptural background compression.',
    initialSettings: {
      aperture: 5.6,
      focalLengthMm: 28,
      subjectDistanceM: 4.5,
      focusDistanceM: 4.5,
      sensorId: 'full-frame',
      subjectType: 'studio-camera',
      cameraPresetId: 'manual',
      lensPresetId: 'manual',
      exposure: { ...DEFAULT_EXPOSURE_SETTINGS },
    },
    criteria: [
      {
        id: 'tele-focal',
        label: 'Use a telephoto focal length of 105 mm or longer',
        check: (s, r) => r.isValid && s.focalLengthMm >= 105,
      },
      {
        id: 'working-dist',
        label: 'Keep subject at 4.0 m or farther',
        check: (s, r) => r.isValid && s.subjectDistanceM >= 4.0,
      },
      {
        id: 'compressed-blur',
        label: 'Keep subject sharp with strong background blur (≥ 0.18 mm)',
        check: (_s, r) =>
          r.isValid && r.isSubjectInFocus && r.backgroundBlurMm >= 0.18,
      },
    ],
  },
];
