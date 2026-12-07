import type { LessonDefinition } from '../types/photography';

export const LESSONS: LessonDefinition[] = [
  {
    id: 'aperture',
    slug: 'what-is-aperture',
    number: '01',
    question: 'What is aperture?',
    summary:
      'Aperture is the adjustable iris inside your lens that controls the cone angle of light rays reaching the sensor. A wider opening (small f-number like f/1.4) gathers more light and steepens the ray angles, shrinking the sharp zone.',
    keyFormula: 'f-number (N) = Focal Length / Entrance Pupil Diameter',
    visualType: 'aperture',
    takeaways: [
      'Lower f-number (f/1.4, f/2.0) = larger physical opening, shallower depth of field, brighter exposure.',
      'Higher f-number (f/11, f/16) = smaller pinhole-like opening, deeper depth of field, dimmer exposure.',
      'Each full f-stop halves or doubles the light hitting the sensor.',
    ],
  },
  {
    id: 'depth-of-field',
    slug: 'what-is-depth-of-field',
    number: '02',
    question: 'What is depth of field?',
    summary:
      'A lens focuses light rays to an infinitely thin mathematical plane. Depth of field is the band in front of and behind that plane where out-of-focus blur circles remain smaller than your sensor’s Circle of Confusion threshold—appearing sharp to the human eye.',
    keyFormula: 'DoF = Far Limit (Df) − Near Limit (Dn)',
    visualType: 'dof',
    takeaways: [
      'Sharpness transitions gradually, not abruptly—there is no hard wall where blur starts.',
      'The Circle of Confusion (CoC) defines the largest blur disc that still reads as a crisp point.',
      'Roughly one-third of DoF falls in front of the focus plane at moderate distances, shifting toward 50/50 up close.',
    ],
  },
  {
    id: 'focal-length',
    slug: 'what-is-focal-length',
    number: '03',
    question: 'What is focal length?',
    summary:
      'Focal length (measured in millimeters) describes the optical magnifying power and angle of view of a lens. Wide lenses (18–28 mm) capture expansive scenes; telephoto lenses (85–200 mm) narrow the field of view and magnify background blur.',
    keyFormula: 'Horizontal FOV = 2 · arctan(Sensor Width / 2f)',
    visualType: 'focal-length',
    takeaways: [
      'Longer focal lengths compress perceived space by enlarging distant background elements.',
      'Even at the same f-number, a 135 mm lens renders dramatically creamier background blur than a 24 mm lens.',
      'Crop sensors narrow the angle of view, giving a longer 35mm-equivalent framing.',
    ],
  },
  {
    id: 'hyperfocal',
    slug: 'what-is-hyperfocal-distance',
    number: '04',
    question: 'What is hyperfocal distance?',
    summary:
      'Hyperfocal distance is the closest focus distance at which objects at infinity remain acceptably sharp. Focusing right at this distance maximizes depth of field for landscapes—keeping everything from roughly half that distance to the horizon crisp.',
    keyFormula: 'H = f² / (N · CoC) + f',
    visualType: 'hyperfocal',
    takeaways: [
      'Focusing beyond H wastes potential foreground sharpness without making the horizon sharper.',
      'Wide-angle lenses stopped down to f/8–f/11 have very short hyperfocal distances (often under 2 meters).',
      'Essential technique for street, architectural, and landscape photography.',
    ],
  },
  {
    id: 'subject-distance',
    slug: 'how-subject-distance-affects-blur',
    number: '05',
    question: 'How does subject distance affect background blur?',
    summary:
      'Stepping closer to your subject forces the lens to bend rays more steeply, compressing depth of field and exaggerating the angular separation between subject and background. Distance is often more powerful than buying a faster lens.',
    keyFormula: 'Blur ∝ f² / [ N · (s − f) ]',
    visualType: 'distance',
    takeaways: [
      'Halving your distance to the subject reduces depth of field by roughly four times.',
      'Maximizing the gap between your subject and the background amplifies bokeh size.',
      'You can create creamy background separation even at f/4 or f/5.6 simply by shooting close.',
    ],
  },
];
