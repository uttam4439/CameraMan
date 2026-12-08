export type SensorId =
  | 'webcam'
  | 'smartphone'
  | 'mft'
  | 'aps-c'
  | 'full-frame'
  | 'medium-6x6'
  | 'medium-6x7';

export interface SensorSpec {
  id: SensorId;
  name: string;
  shortName: string;
  widthMm: number;
  heightMm: number;
  cropFactor: number;
  circleOfConfusionMm: number;
  description: string;
}

export type SubjectType = 'portrait' | 'macro-flower' | 'forest' | 'studio-camera';

export type LightingPresetId =
  | 'golden-hour'
  | 'daylight'
  | 'overcast'
  | 'blue-hour'
  | 'studio-tungsten'
  | 'night';

export type CameraMode = 'photo' | 'video';
export type VideoStandard = 'pal' | 'ntsc';
export type PictureProfile = 'standard' | 'log' | 'cinema';
export type WhiteBalanceMode = 'auto' | 'daylight' | 'cloudy' | 'tungsten';
export type NdFilterId = 'none' | 'nd2' | 'nd4' | 'nd8' | 'nd16' | 'nd64' | 'nd1000';

export interface ExposureSettings {
  lightingPreset: LightingPresetId;
  lightIntensityEv: number;
  lightColorK: number;
  cameraMode: CameraMode;
  videoStandard: VideoStandard;
  frameRate: number;
  shutterDenominator: number;
  isoMode: 'auto' | 'manual';
  manualIso: number;
  pictureProfile: PictureProfile;
  whiteBalance: WhiteBalanceMode;
  ndFilter: NdFilterId;
  cplFilter: boolean;
  uvFilter: boolean;
}

export interface CameraSettings {
  aperture: number;
  focalLengthMm: number;
  subjectDistanceM: number;
  focusDistanceM: number;
  sensorId: SensorId;
  subjectType: SubjectType;
  cameraPresetId: string;
  lensPresetId: string;
  exposure: ExposureSettings;
}

export interface CameraBodyPreset {
  id: string;
  name: string;
  sensorId: SensorId;
}

export interface LensPreset {
  id: string;
  name: string;
  focalLengthMm: number;
  minAperture: number;
}

export interface QuickCameraPreset {
  id: string;
  label: string;
  sensorId: SensorId;
  focalLengthMm: number;
  aperture: number;
  subjectDistanceM: number;
}

export interface SubjectDefinition {
  id: SubjectType;
  label: string;
  caption: string;
  defaultDistanceM: number;
  focalAnchorX: number;
  focalAnchorY: number;
  focalRadius: number;
}

export interface DepthOfFieldResult {
  isValid: boolean;
  errorReason?: string;
  isFocusAtInfinity: boolean;
  isFarLimitInfinity: boolean;
  hyperfocalDistanceM: number;
  nearFocusDistanceM: number;
  farFocusDistanceM: number;
  totalDepthOfFieldM: number;
  inFrontOfSubjectM: number;
  behindSubjectM: number;
  frontSharePercent: number;
  backSharePercent: number;
  equivalentFocalLengthMm: number;
  horizontalFovDeg: number;
  verticalFovDeg: number;
  magnificationRatio: number;
  isSubjectInFocus: boolean;
  subjectBlurRatio: number;
  foregroundBlurMm: number;
  backgroundBlurMm: number;
}

export interface OpticalBlurProfile {
  foregroundBlurPx: number;
  subjectBlurPx: number;
  midgroundBlurPx: number;
  backgroundBlurPx: number;
  bokehDiameterPx: number;
  isSubjectSharp: boolean;
  focusZoneLabel: string;
}

export interface ExposureSummary {
  evRelativeToBase: number;
  stopsFromF28: number;
  lightGatheringLabel: string;
  diffractionWarning: boolean;
  shutterHint: string;
  sceneEv100: number;
  filterLossStops: number;
  effectiveIso: number;
  exposureDeltaEv: number;
  isoLimitWarning: string | null;
  idealVideoShutterDenom: number;
  follows180Rule: boolean;
}

export interface ExperimentCriterion {
  id: string;
  label: string;
  check: (settings: CameraSettings, result: DepthOfFieldResult) => boolean;
}

export interface ExperimentDefinition {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  objective: string;
  hint: string;
  explanation: string;
  initialSettings: CameraSettings;
  targetSummary: string;
  criteria: ExperimentCriterion[];
}

export interface ScienceTopic {
  id: string;
  number: string;
  question: string;
  summary: string;
  formula: string;
  example: string;
  visualType: 'aperture' | 'dof' | 'focal-length' | 'coc' | 'hyperfocal';
}

export interface ExperimentSnapshot {
  id: string;
  label: string;
  savedAt: string;
  settings: CameraSettings;
  result: DepthOfFieldResult;
}

export interface LearningProgress {
  completedExperiments: string[];
  conceptsExplored: string[];
  experimentsRun: number;
}
