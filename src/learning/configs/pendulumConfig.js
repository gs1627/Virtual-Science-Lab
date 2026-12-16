import {
  PENDULUM_TERMS,
  PENDULUM_TASKS,
} from '../../components/experiments/physics/pendulumData';
import { createExperimentConfig } from '../schema';

export const pendulumConfig = createExperimentConfig({
  id: 'simple-pendulum',
  subject: 'Physics',
  title: 'Simple Pendulum Harmonic Oscillator',
  subtitle: 'Harmonic Mechanics',
  categoryLabel: 'Virtual Science Lab • Classical Mechanics',
  aim: 'To find out how string length, release angle, and planet gravity affect the time a pendulum takes for one full swing.',
  requirements: {
    apparatus: [
      { name: 'Gantry Stand & Pivot', role: 'Sturdy frame holding the top pivot point so the string swings freely.' },
      { name: 'Suspension String', role: 'Light cord whose length (10–100 cm) sets the size of the swing arc.' },
      { name: 'Metallic Bob', role: 'Heavy sphere at the end of the string that swings back and forth.' },
      { name: 'Velocity & Acceleration Arrows', role: 'Color arrows showing speed direction and the pull back toward center.' },
      { name: '10-Oscillation Lab Stopwatch', role: 'Timer that counts 10 full swings to measure average period accurately.' },
    ],
    variables: {
      change: ['String Length (cm)', 'Release Angle (θ₀)', 'Gravity Environment'],
      measure: ['Time Period (T) for 1 swing', '10-swing time (t₁₀)'],
      keepSame: ['Keep Gravity and Angle steady when testing Length'],
    },
    priorKnowledge: [
      'One full swing (oscillation) goes from one side, across to the other, and back to the start.',
      'Gravity pulls the bob down toward the middle.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Watch Energy Swap During a Swing',
      doThis: 'Click "1. Front View" and watch the Kinetic Energy (Eₖ) and Potential Energy (Eₚ) bars as the bob swings.',
      observe: 'Notice where the bob moves fastest and where it stops for a split second.',
      expect: 'Speed and Kinetic Energy peak at the bottom; Potential Energy peaks at the highest ends.',
      controlHint: '1. Front View',
    },
    {
      id: 2,
      title: 'Time 10 Swings at 50 cm',
      doThis: 'Keep "String Length (cm)" at 50 cm on Earth and click "Start 10 Cycles".',
      observe: 'Wait for 10 swings to finish and check T_avg.',
      expect: 'Ten swings take about 14.2 s, so one swing (T) takes about 1.42 s.',
      recordThis: 'Click "Log T_avg" to save it to Notebook.',
      controlHint: 'Start 10 Cycles',
    },
    {
      id: 3,
      title: 'Double the String Length',
      doThis: 'Drag the "String Length (cm)" slider to 100 cm and check Period (T).',
      observe: 'See how much slower the longer pendulum swings and check the Period vs Length graph.',
      expect: 'Doubling length from 50 cm to 100 cm raises T from 1.42 s to 2.01 s (about 1.41×, not 2×).',
      recordThis: 'Log the 100 cm swing time.',
      controlHint: 'String Length (cm)',
    },
    {
      id: 4,
      title: 'Test Release Angle',
      doThis: 'Keep length at 50 cm and slide "Release Angle (θ₀)" from 10° to 15°, then up to 40°.',
      observe: 'Compare Period (T) at small angles (under 15°) vs large angles.',
      expect: 'For small angles, T barely changes; only very wide swings take slightly longer.',
      controlHint: 'Release Angle (θ₀)',
    },
    {
      id: 5,
      title: 'Switch Planet Gravity',
      doThis: 'Under "Gravity Environment:", click "Moon (1.62)" and then "Jupiter (24.79)".',
      observe: 'Watch how slowly the bob swings on the Moon and how fast on Jupiter.',
      expect: 'Stronger gravity pulls harder and makes the period shorter.',
      controlHint: 'Moon (1.62)',
    },
    {
      id: 6,
      title: 'Complete Guided Tasks',
      doThis: 'Solve Guided Tasks 1–5 using "Apply Preset" and "Check Answer", then open "Report".',
      observe: 'Match your measurements with T = 2π√(L / g).',
      expect: 'Longer strings increase period; stronger gravity decreases period.',
      controlHint: 'Check Answer',
    },
  ],
  takeaway: 'What you just proved: A pendulum’s swing time grows with the square root of its length and shrinks when gravity is stronger.',
  steps: PENDULUM_TASKS,
  terms: PENDULUM_TERMS,
  applications: [
    {
      title: 'Pendulum Clocks (Escapement Timekeeping)',
      description: '1-meter seconds pendulums maintain ~2.0s full cycle periods for precision mechanical clocks.',
    },
    {
      title: 'Seismographs & Gravimeters',
      description: 'Inertial pendulums detect subtle Earth tremors and measure local variations in gravitational acceleration g.',
    },
  ],
  laws: [
    {
      title: 'Period Formula',
      badge: 'T = 2π√(L / g)',
      statement: 'Time period scales with √L and 1/√g, independent of bob mass.',
      detail: 'For small amplitudes (< 15°), period is nearly independent of release angle (isochronism). At larger angles, exact ODE integration yields slightly longer periods.',
    },
  ],
  introBeats: [
    { at: 0, duration: 700, action: 'camera:front', caption: 'Mounting the pendulum stand on the stage…' },
    { at: 700, duration: 1000, action: 'bob:draw', caption: 'Calibrating string length L and release angle θ₀.' },
    { at: 1700, duration: 1200, action: 'bob:release', caption: 'Restoring gravity pulls the bob through equilibrium.' },
    { at: 2900, duration: 800, action: 'camera:front', caption: 'Ready! Compare Length, Angle, and Planetary Gravity.' },
  ],
  comparisonType: 'pendulum',
  cameraPresets: {
    front: { position: [0, 2.2, 6.2], target: [0, 1.5, 0], label: 'Front View' },
    side: { position: [5.5, 2.0, 2.2], target: [0, 1.5, 0], label: 'Side Angle' },
    top: { position: [0, 6.5, 2.2], target: [0, 0.8, 0], label: 'Arc Overview' },
  },
  reportBuilder: ({ taskScore, measurementsCount }) => ({
    experimentTitle: 'Simple Pendulum Mastery Certificate',
    principles: [
      'Length Dependency: Time period is directly proportional to the square root of string length (T ∝ √L).',
      'Gravity Dependency: Time period is inversely proportional to the square root of gravity (T ∝ 1/√g).',
      'Mass Independence: The mass of the bob cancels out completely and does not alter the oscillation period.',
      'Isochronism & Small Angles: For amplitudes under 15°, period is independent of release angle.',
    ],
    formulas: ['T = 2π√(L / g)', 'f = 1 / T', 'ω = √(g / L)', 'T_exact ≈ T_0(1 + θ₀²/16)'],
    measurementsCount,
    score: taskScore,
    realWorldApp:
      "Historically governed precision pendulum clocks (grandfather clocks) calibrated to the 1-meter 'seconds pendulum' (T ≈ 2.0s), and modern seismographs detecting earthquake tremors.",
  }),
});
