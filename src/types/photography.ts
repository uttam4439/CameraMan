export type SensorId = 'full-frame' | 'aps-c' | 'mft';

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

export type SceneId = 'studio-portrait' | 'autumn-avenue' | 'alpine-overlook';

export interface CameraSettings {
  aperture: number;         // f-number, e.g. 1.4 to 22
  focalLengthMm: number;    // 18 to 200
  subjectDistanceM: number; // 0.5 to 20
  focusDistanceM: number;   // 0.5 to Infinity (represented as finite meters or Infinity)
  sensorId: SensorId;
  sceneId: SceneId;
}

export interface DepthOfFieldResult {
  isValid: boolean;
  errorReason?: string;
  isFocusAtInfinity: boolean;
  isFarLimitInfinity: boolean;
  hyperfocalDistanceM: number;
  nearFocusDistanceM: number;
  farFocusDistanceM: number; // Infinity when far limit >= infinity
  totalDepthOfFieldM: number; // Infinity when far limit is Infinity
  inFrontOfSubjectM: number;
  behindSubjectM: number;
  frontSharePercent: number;
  backSharePercent: number;
  equivalentFocalLengthMm: number;
  horizontalFovDeg: number;
  verticalFovDeg: number;
  magnificationRatio: number;
  isSubjectInFocus: boolean;
  subjectBlurRatio: number; // 0 when sharp within CoC, >0 when outside DoF
  foregroundBlurMm: number; // Circle of confusion at foreground plane (relative)
  backgroundBlurMm: number; // Circle of confusion at background plane (relative)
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
}

export interface MissionCriterion {
  id: string;
  label: string;
  check: (settings: CameraSettings, result: DepthOfFieldResult) => boolean;
}

export interface MissionDefinition {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  objective: string;
  hint: string;
  explanation: string;
  scienceTakeaway: string;
  initialSettings: CameraSettings;
  targetSummary: string;
  criteria: MissionCriterion[];
}

export interface LessonDefinition {
  id: string;
  slug: string;
  number: string;
  question: string;
  summary: string;
  keyFormula?: string;
  visualType: 'aperture' | 'dof' | 'focal-length' | 'hyperfocal' | 'distance';
  takeaways: string[];
}

export interface ExperimentSnapshot {
  id: string;
  label: string;
  savedAt: string;
  settings: CameraSettings;
  result: DepthOfFieldResult;
}

export interface LearningProgress {
  completedMissions: string[];
  conceptsDiscovered: string[];
  experimentsPerformed: number;
  lastVisitedRoute: AppRoute;
}

export type AppRoute = 'home' | 'simulator' | 'missions' | 'learn' | 'about';
