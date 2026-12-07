import type { MissionDefinition } from '../types/photography';

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'isolate-subject',
    number: '01',
    title: 'Isolate the Subject',
    subtitle: 'Shallow Depth of Field & Subject Separation',
    objective:
      'Make the subject razor-sharp while melting the background into soft, expressive bokeh.',
    hint: 'Open the aperture (lower f-number), step closer to your subject, or use a longer focal length — while keeping focus locked on the subject.',
    targetSummary: 'Subject in focus · Total DoF ≤ 0.45 m · Strong background blur',
    explanation:
      'Wide apertures (like f/1.4–f/2.8), longer focal lengths, and shorter subject distances all narrow the acceptable focus zone and enlarge the blur circle for distant objects.',
    scienceTakeaway:
      'Background blur grows quadratically with focal length (f²) and inversely with f-number (N) and focus distance (s − f).',
    initialSettings: {
      aperture: 11,
      focalLengthMm: 35,
      subjectDistanceM: 4.5,
      focusDistanceM: 4.5,
      sensorId: 'full-frame',
      sceneId: 'studio-portrait',
    },
    criteria: [
      {
        id: 'subject-sharp',
        label: 'Keep the subject inside the sharp focus zone',
        check: (_s, r) => r.isValid && r.isSubjectInFocus,
      },
      {
        id: 'shallow-dof',
        label: 'Narrow total depth of field to 0.45 m or less',
        check: (_s, r) =>
          r.isValid && !r.isFarLimitInfinity && r.totalDepthOfFieldM <= 0.45,
      },
      {
        id: 'background-separation',
        label: 'Produce strong background blur (CoC ≥ 0.14 mm)',
        check: (_s, r) => r.isValid && r.backgroundBlurMm >= 0.14,
      },
    ],
  },
  {
    id: 'capture-landscape',
    number: '02',
    title: 'Capture the Landscape',
    subtitle: 'Deep Focus & Hyperfocal Geometry',
    objective:
      'Stretch depth of field across the scene so foreground elements at 2.0 m and the distant horizon both stay acceptably sharp.',
    hint: 'Switch to a wider focal length (18–28 mm), stop down to f/8–f/16, and position focus near the hyperfocal distance so the far limit reaches infinity.',
    targetSummary: 'Near limit ≤ 2.0 m · Far limit ≥ 150 m (or ∞) · Subject sharp',
    explanation:
      'Stopping down shrinks the aperture cone angle, while shorter focal lengths reduce magnification of out-of-focus rays. Focusing at or beyond the hyperfocal distance extends acceptable sharpness all the way to infinity.',
    scienceTakeaway:
      'At the hyperfocal distance H = f² / (N × CoC) + f, focusing at H yields crisp focus from roughly H/2 out to ∞.',
    initialSettings: {
      aperture: 1.8,
      focalLengthMm: 85,
      subjectDistanceM: 3.0,
      focusDistanceM: 3.0,
      sensorId: 'full-frame',
      sceneId: 'alpine-overlook',
    },
    criteria: [
      {
        id: 'subject-sharp-landscape',
        label: 'Keep the 3.0 m foreground subject sharp',
        check: (_s, r) => r.isValid && r.isSubjectInFocus,
      },
      {
        id: 'near-coverage',
        label: 'Bring the near focus limit to 2.0 m or closer',
        check: (_s, r) => r.isValid && r.nearFocusDistanceM <= 2.0,
      },
      {
        id: 'far-horizon',
        label: 'Extend far focus limit to ≥ 150 m or Infinity (∞)',
        check: (_s, r) =>
          r.isValid && (r.isFarLimitInfinity || r.farFocusDistanceM >= 150),
      },
    ],
  },
  {
    id: 'master-focus',
    number: '03',
    title: 'Master the Focus',
    subtitle: 'Precision Focus Placement on a Thin Focal Plane',
    objective:
      'Notice the subject is severely out of focus due to front-focusing. Dial in exact focus on a close telephoto subject (≤ 2.5 m, ≥ 85 mm) where total DoF is 0.20 m or thinner.',
    hint: 'The camera is focused too close (1.1 m) while the subject stands at 2.0 m. Adjust Focus Distance to match the Subject Distance, and keep aperture wide enough for a razor-thin ≤ 0.20 m slice.',
    targetSummary: 'Focal length ≥ 85 mm · Subject ≤ 2.5 m · Total DoF ≤ 0.20 m · Nailed focus',
    explanation:
      'When shooting close with a telephoto lens and wide aperture, the sharp zone shrinks to mere centimeters. Even a 10 cm focus error leaves the subject noticeably soft—yet nailing focus reveals asymmetric front/back sharpness.',
    scienceTakeaway:
      'At close distances, depth of field splits nearly 50% in front and 50% behind the focus plane; as focus approaches hyperfocal distance, the rear zone expands disproportionately.',
    initialSettings: {
      aperture: 2.0,
      focalLengthMm: 105,
      subjectDistanceM: 2.0,
      focusDistanceM: 1.1,
      sensorId: 'full-frame',
      sceneId: 'autumn-avenue',
    },
    criteria: [
      {
        id: 'telephoto-close',
        label: 'Use focal length ≥ 85 mm with subject at ≤ 2.5 m',
        check: (s, r) =>
          r.isValid && s.focalLengthMm >= 85 && s.subjectDistanceM <= 2.5,
      },
      {
        id: 'razor-thin-slice',
        label: 'Maintain a thin focal slice (Total DoF ≤ 0.20 m)',
        check: (_s, r) =>
          r.isValid && !r.isFarLimitInfinity && r.totalDepthOfFieldM <= 0.20,
      },
      {
        id: 'exact-focus-lock',
        label: 'Align focus plane within 6 cm of the subject',
        check: (s, r) =>
          r.isValid &&
          r.isSubjectInFocus &&
          Math.abs(s.focusDistanceM - s.subjectDistanceM) <= 0.06,
      },
    ],
  },
  {
    id: 'sensor-physics',
    number: '04',
    title: 'Sensor Crop & Equivalence',
    subtitle: 'How Sensor Size Reshapes Framing & Depth',
    objective:
      'Switch to Micro Four Thirds (2× crop) while achieving a classic 50 mm Full-Frame equivalent field of view and keeping total depth of field above 1.20 m.',
    hint: 'Select Micro Four Thirds, set the physical focal length to 25 mm (which gives a 50 mm equivalent view), and adjust aperture/distance until DoF exceeds 1.20 m with the subject sharp.',
    targetSummary: 'MFT Sensor · 50 mm equiv. framing · Subject sharp · DoF ≥ 1.20 m',
    explanation:
      'Smaller sensors require shorter physical focal lengths to match the same field of view as Full Frame. Shorter focal lengths naturally increase depth of field, even at the exact same f-number.',
    scienceTakeaway:
      'A 25 mm lens at f/2.8 on Micro Four Thirds frames identically to 50 mm on Full Frame, but behaves optically closer to f/5.6 in depth of field.',
    initialSettings: {
      aperture: 2.0,
      focalLengthMm: 50,
      subjectDistanceM: 3.0,
      focusDistanceM: 3.0,
      sensorId: 'full-frame',
      sceneId: 'autumn-avenue',
    },
    criteria: [
      {
        id: 'mft-sensor',
        label: 'Select the Micro Four Thirds (MFT) sensor',
        check: (s) => s.sensorId === 'mft',
      },
      {
        id: 'equiv-50mm',
        label: 'Match 50 mm equivalent framing (46–54 mm equiv.)',
        check: (_s, r) =>
          r.isValid &&
          r.equivalentFocalLengthMm >= 46 &&
          r.equivalentFocalLengthMm <= 54,
      },
      {
        id: 'deep-enough-mft',
        label: 'Keep subject sharp with total DoF ≥ 1.20 m',
        check: (_s, r) =>
          r.isValid && r.isSubjectInFocus && r.totalDepthOfFieldM >= 1.2,
      },
    ],
  },
];
