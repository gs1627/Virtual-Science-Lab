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
