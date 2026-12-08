import type { ScienceTopic } from '../types/photography';

export const SCIENCE_TOPICS: ScienceTopic[] = [
  {
    id: 'aperture',
    number: '01',
    question: 'What is aperture?',
    summary:
      'Aperture is the adjustable diaphragm inside a lens that governs the cone angle of light rays reaching the film or sensor. A wide opening (low f-number such as f/1.4) admits steep light cones that converge sharply on a single plane and diverge rapidly in front of and behind it.',
    formula: 'N = f / D   (f-number = Focal Length ÷ Entrance Pupil Diameter)',
    example:
      'Opening from f/8 to f/2.0 admits 16× more light and narrows a 50 mm portrait’s sharp zone at 2 m from 1.07 m down to just 19 cm.',
    visualType: 'aperture',
  },
  {
    id: 'depth-of-field',
    number: '02',
    question: 'What is depth of field?',
    summary:
      'Mathematically, a lens focuses light onto a single razor-thin plane. Depth of field is the spatial corridor around that plane—from the near limit Dn to the far limit Df—within which blur stays subtle enough to read as acceptably sharp.',
    formula: 'DoF = Df − Dn',
    example:
      'At moderate distances, roughly one-third of depth of field falls in front of the focus plane and two-thirds behind it; up close, the split approaches 50 / 50.',
    visualType: 'dof',
  },
  {
    id: 'focal-length',
    number: '03',
    question: 'What is focal length?',
    summary:
      'Focal length (in millimeters) measures the optical distance from a lens’s nodal point to the sensor when focused at infinity. Longer focal lengths narrow the angle of view, enlarge distant background details, and magnify background blur.',
    formula: 'FOV = 2 · arctan(Sensor Width / 2f)',
    example:
      'A 24 mm lens captures an expansive 74° architectural vista; an 85 mm lens narrows to 24°, isolating a subject against larger, softer background forms.',
    visualType: 'focal-length',
  },
  {
    id: 'circle-of-confusion',
    number: '04',
    question: 'What is circle of confusion?',
    summary:
      'When an out-of-focus point of light strikes the sensor, it projects as a small disc rather than an infinitesimal point. The Circle of Confusion (CoC) is the largest disc diameter—typically 0.030 mm on 35mm Full Frame—that still resolves as crisp to the human eye.',
    formula: 'c(z) = (|z − s| / z) · [ f² / (N · (s − f)) ]',
    example:
      'Smaller sensors require greater enlargement for the same print size, so APS-C uses ~0.020 mm and Micro Four Thirds uses ~0.015 mm as their sharpness thresholds.',
    visualType: 'coc',
  },
  {
    id: 'hyperfocal-distance',
    number: '05',
    question: 'What is hyperfocal distance?',
    summary:
      'Hyperfocal distance is the closest focus distance at which objects at infinity remain acceptably sharp. Focusing directly at H stretches the sharp zone from approximately H/2 all the way to the horizon.',
    formula: 'H = f² / (N · CoC) + f',
    example:
      'With a 24 mm lens at f/11 on Full Frame (H ≈ 1.77 m), focusing at 1.77 m keeps foreground rocks at 0.9 m and distant mountain ridges simultaneously sharp.',
    visualType: 'hyperfocal',
  },
];
