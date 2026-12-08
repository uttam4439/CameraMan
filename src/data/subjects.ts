import type { SubjectDefinition, SubjectType } from '../types/photography';

export const SUBJECTS: Record<SubjectType, SubjectDefinition> = {
  'macro-flower': {
    id: 'macro-flower',
    label: 'Macro Flower',
    caption: 'Wild amber poppy over mossy foliage — sensitive to millimeter focus shifts.',
    defaultDistanceM: 1.2,
    focalAnchorX: 0.68,
    focalAnchorY: 0.41,
    focalRadius: 0.25,
  },
  'studio-camera': {
    id: 'studio-camera',
    label: 'Studio Rangefinder',
    caption: 'Mechanical rangefinder on walnut table with warm studio background.',
    defaultDistanceM: 1.8,
    focalAnchorX: 0.50,
    focalAnchorY: 0.54,
    focalRadius: 0.27,
  },
  portrait: {
    id: 'portrait',
    label: 'Portrait Photography',
    caption: 'Window-lit portrait subject separated against warm architectural depth.',
    defaultDistanceM: 2.4,
    focalAnchorX: 0.50,
    focalAnchorY: 0.45,
    focalRadius: 0.24,
  },
  forest: {
    id: 'forest',
    label: 'Forest & Landscape',
    caption: 'Mossy foreground trail receding into misty woodland ridges.',
    defaultDistanceM: 3.5,
    focalAnchorX: 0.50,
    focalAnchorY: 0.58,
    focalRadius: 0.28,
  },
};

export const SUBJECT_LIST: SubjectDefinition[] = [
  SUBJECTS['macro-flower'],
  SUBJECTS['studio-camera'],
  SUBJECTS.portrait,
  SUBJECTS.forest,
];
