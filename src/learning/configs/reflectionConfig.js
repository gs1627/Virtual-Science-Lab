import {
  SCIENTIFIC_TERMS,
  REAL_WORLD_APPLICATIONS,
  REFLECTION_STEPS,
  PROGRESSIVE_HINTS,
} from '../../components/experiments/reflection/reflectionData';
import { createExperimentConfig } from '../schema';

export const reflectionConfig = createExperimentConfig({
  id: 'reflection-of-light',
  subject: 'Physics',
  title: 'Reflection of Light (3D)',
  subtitle: 'Fundamental Optics Concept',
  categoryLabel: 'Virtual Science Lab • Optics Curriculum',
  aim: 'To verify that light bounces off a flat mirror at the exact same angle it arrives (∠i = ∠r) and stays in one flat plane.',
  requirements: {
    apparatus: [
      { name: 'Plane Mirror', role: 'Flat silvered mirror on a brass base that reflects incoming light cleanly.' },
      { name: 'Laser Emitter', role: 'Movable green laser pointer that shoots a narrow light beam toward the mirror.' },
      { name: '90° Normal Line', role: 'Dashed guide line standing straight up (90°) from the mirror where the beam hits.' },
      { name: 'Protractor Arc', role: 'Degree scale along the mirror bench used to read incoming and outgoing angles.' },
      { name: '55° Target Sensor', role: 'Light detector placed at 55° that lights up green when the reflected beam hits it.' },
    ],
    variables: {
      change: ['Angle of Incidence (∠i)', 'Laser power (ON / OFF)'],
      measure: ['Angle of Reflection (∠r)', 'Deviation angle (δ)'],
      keepSame: ['Flat plane mirror position', '90° Normal reference line'],
    },
    priorKnowledge: [
      'A right angle is 90°.',
      'Angles in this lab are measured from the vertical Normal line, not from the mirror surface.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Inspect the Optics Bench',
      doThis: 'Drag the 3D scene or click "1. Student View" and "2. Top-Down (Measure)" to inspect the mirror.',
      observe: 'Notice the flat mirror, the vertical 90° Normal line, and the 55° Target Sensor.',
      expect: 'The incoming beam and reflected beam meet at the bright spot on the mirror.',
      controlHint: 'Student View',
    },
    {
      id: 2,
      title: 'Predict What Happens',
      doThis: 'Answer the Pre-Concept Check question in the Lab Assistant panel before moving the laser.',
      observe: 'Read the feedback after picking your answer.',
      expect: 'A shiny mirror reflects almost all incoming light back into the air.',
      controlHint: 'Pre-Concept Check',
    },
    {
      id: 3,
      title: 'Check the Normal Line',
      doThis: 'Click "Normal Off" and then "Normal On" to see where angles are measured from.',
      observe: 'Look at the dashed 90° line standing straight up from the mirror.',
      expect: 'Both ∠i and ∠r are measured away from this 90° Normal line.',
      controlHint: 'Normal On',
    },
    {
      id: 4,
      title: 'Test Different Angles',
      doThis: 'Drag the "Angle of Incidence (degrees from Normal)" slider from 30° to 60° (or click "30°" and "60°").',
      observe: 'Watch the Reflected (∠r) readout as you move the slider.',
      expect: 'Whenever ∠i goes up, ∠r goes up by the exact same number of degrees.',
      recordThis: 'Log at least two angles in Notebook.',
      controlHint: 'Angle of Incidence (degrees from Normal)',
    },
    {
      id: 5,
      title: 'Hit the 55° Target Sensor',
      doThis: 'Set the "Angle of Incidence (degrees from Normal)" slider or click "55°" to aim at the sensor.',
      observe: 'Watch the Target Sensor (55°) sphere on the right side of the mirror.',
      expect: 'At ∠i = 55°, ∠r = 55° and the sensor turns bright green.',
      recordThis: 'Check Target Sensor status in Notebook.',
      controlHint: '55°',
    },
    {
      id: 6,
      title: 'Test Straight-Down Light (0°)',
      doThis: 'Click "0°" and watch what happens when the beam aims straight down along the Normal.',
      observe: 'Notice where the reflected beam goes at 0°.',
      expect: 'The beam bounces straight back up along the Normal line (∠r = 0°).',
      controlHint: '0°',
    },
    {
      id: 7,
      title: 'Check Flat Plane Rule (2nd Law)',
      doThis: 'Click "Coplanar" and rotate the camera sideways to view the beam edge-on.',
      observe: 'See how the incoming ray, Normal line, and reflected ray sit inside one flat sheet.',
      expect: 'Light never twists sideways out of that flat plane.',
      controlHint: 'Coplanar',
    },
    {
      id: 8,
      title: 'Complete Quiz & Report',
      doThis: 'Answer the 3 Mastery Quiz questions in the Lab Assistant panel, then open "Report".',
      observe: 'Review your score and the two Laws of Reflection.',
      expect: 'You can verify ∠i = ∠r and explain why both rays lie in the same plane.',
      controlHint: 'Report',
    },
  ],
  takeaway: 'What you just proved: Light reflects off a flat mirror at the exact same angle it arrives (∠i = ∠r) within a single flat plane.',
  safetyNote: 'In a real lab, never shine a laser beam directly into anyone’s eyes or at eye level.',
  steps: REFLECTION_STEPS,
  hints: PROGRESSIVE_HINTS,
  terms: SCIENTIFIC_TERMS,
  applications: REAL_WORLD_APPLICATIONS,
  laws: [
    {
      title: 'First Law of Reflection',
      badge: '∠i = ∠r',
      statement: 'The angle of incidence is always equal to the angle of reflection.',
      detail:
        'Both angles are strictly measured with respect to the normal line perpendicular to the mirror at the point of incidence. If light arrives at 40° to the normal, it departs at exactly 40°.',
    },
    {
      title: 'Second Law of Reflection (Coplanarity)',
      badge: 'Single 2D Plane',
      statement:
        'The incident ray, the reflected ray, and the normal to the mirror at the point of incidence all lie in the same geometric plane.',
      detail:
        'Light never deflects out of the plane defined by the incoming ray and the normal. Toggle the Coplanar Plane visualizer and view from the side to verify.',
    },
  ],
  introBeats: [
    { at: 0, duration: 900, action: 'camera:cinematic', caption: 'Stepping onto the 3D Optics Bench…' },
    { at: 900, duration: 900, action: 'laser:on', caption: '532nm coherent laser powers on toward the mirror.' },
    { at: 1800, duration: 1200, action: 'normal:highlight', caption: 'Angles are always measured from the 90° Normal line.' },
    { at: 3000, duration: 1000, action: 'camera:student', caption: 'Ready! Adjust the angle to strike the 55° sensor.' },
  ],
  comparisonType: 'reflection',
  cameraPresets: {
    student: { position: [0, 4.2, 8.6], target: [0, 1.3, 0], label: 'Student View' },
    topdown: { position: [0, 10.5, 0.01], target: [0, 0.2, 0], label: 'Top-Down (Measure)' },
    cinematic: { position: [6.8, 3.2, 6.2], target: [0, 1.2, 0], label: 'Cinematic' },
  },
  story: {
    title: 'The Mystery of the Mirror',
    quote:
      '"A student is trying to direct a beam of light onto a target sensor using a plane mirror. Help them understand how light reflects and find the correct angle to direct the beam."',
    mission:
      'Use OrbitControls or camera presets to inspect the 3D scene, calibrate the angle of incidence, verify ray coplanarity, and hit the 55° target!',
  },
  getObservation({ laserPower = true, targetHit = false, angle = 45 } = {}) {
    if (!laserPower) {
      return {
        type: 'warning',
        title: 'Laser Emitter Standby',
        text: 'The laser beam is currently turned OFF. Toggle "Laser ON" to resume ray tracing.',
      };
    }
    if (targetHit) {
      return {
        type: 'success',
        title: 'Target Sensor Hit! 🎯',
        text: 'Optical sensor reached! At ∠i = 55°, the reflected beam strikes the target with 100% precision.',
      };
    }
    if (angle === 0) {
      return {
        type: 'info',
        title: 'Normal Incidence (0°)',
        text: 'The beam enters directly along the normal line and reflects straight back on itself (∠r = 0°).',
      };
    }
    if (angle === 45) {
      return {
        type: 'info',
        title: 'Right-Angle Reflection (45°)',
        text: 'At 45° incidence, incident and reflected beams form a perpendicular 90° angle (∠i + ∠r = 90°).',
      };
    }
    if (angle >= 70) {
      return {
        type: 'info',
        title: 'Grazing Incidence',
        text: `At ∠i = ${angle}°, the beam skims nearly parallel across the mirror surface.`,
      };
    }
    return {
      type: 'info',
      title: 'Active Ray Tracing',
      text: `Beam aligned at ∠i = ${angle}°. Reflected angle automatically equals ∠r = ${angle}° (1st Law).`,
    };
  },
  reportBuilder: ({ quizScore, measurementsCount }) => ({
    experimentTitle: 'Optics & Light Reflection Mastery',
    principles: [
      'First Law of Reflection: The angle of incidence equals the angle of reflection (∠i = ∠r).',
      'Second Law of Reflection: The incident ray, reflected ray, and normal at the point of incidence all lie in the same geometric plane.',
      'Normal Reference: All reflection angles are measured relative to the perpendicular normal line (90° to the surface), never from the mirror face.',
      'Reversibility of Light: If the direction of a reflected ray is reversed, it retraces the exact path of the incident ray.',
    ],
    formulas: ['∠i = ∠r', 'θ_normal = 90° - θ_glance', 'θ_deviation = 180° - 2(∠i)', 'v_incident = v_reflected = c'],
    measurementsCount,
    score: quizScore,
    realWorldApp:
      'Fiber optic telecommunications rely on successive reflections along high-purity glass cores to guide multi-gigabit laser signals across oceans with virtually zero light leakage.',
  }),
});
