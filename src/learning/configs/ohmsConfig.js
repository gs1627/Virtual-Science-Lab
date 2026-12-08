import {
  OHMS_TERMS,
  REAL_WORLD_APPS,
  OHMS_CHALLENGES,
} from '../../components/experiments/physics/ohmsData';
import { createExperimentConfig } from '../schema';

export const ohmsConfig = createExperimentConfig({
  id: 'ohms-law',
  subject: 'Physics',
  title: "Ohm's Law Electrical Circuit",
  subtitle: 'Electrical Circuit',
  categoryLabel: 'Virtual Science Lab • Electromagnetism Curriculum',
  steps: OHMS_CHALLENGES,
  terms: OHMS_TERMS,
  applications: REAL_WORLD_APPS,
  laws: [
    {
      title: "Ohm's Law",
      badge: 'V = I × R',
      statement:
        'Current through a conductor between two points is directly proportional to voltage and inversely proportional to resistance.',
      detail: 'Doubling voltage doubles current when R is fixed; doubling resistance halves current when V is fixed.',
    },
    {
      title: 'Joule Heating Power',
      badge: 'P = V × I = I²R',
      statement: 'Electrical energy converts to heat across resistive elements proportional to I²R.',
      detail: 'Higher current or higher resistance increases power dissipation across the resistor.',
    },
  ],
  introBeats: [
    { at: 0, duration: 700, action: 'camera:overview', caption: 'Setting up the 3D DC circuit bench…' },
    { at: 700, duration: 900, action: 'parts:assemble', caption: 'Battery → Resistor → Ammeter → Voltmeter → Bulb.' },
    { at: 1600, duration: 900, action: 'wires:energize', caption: 'Switch closed: charge beads begin flowing through the loop.' },
    { at: 2500, duration: 1000, action: 'meters:pulse', caption: 'Voltmeter measures potential push (V); Ammeter counts flow (I).' },
    { at: 3500, duration: 800, action: 'camera:overview', caption: 'Ready! Adjust Voltage or Resistance to verify V = I × R.' },
  ],
  comparisonType: 'ohms',
  cameraPresets: {
    overview: { position: [0, 4.4, 6.8], target: [0, 0.3, 0], label: 'Overview' },
    meters: { position: [2.2, 2.2, 3.6], target: [1.4, 0.5, 0.2], label: 'Meter Close-Up' },
    topdown: { position: [0, 8.2, 0.01], target: [0, 0, 0], label: 'Top Schematic' },
  },
  reportBuilder: ({ challengeScore, measurementsCount }) => ({
    experimentTitle: "Ohm's Law Mastery Certificate",
    principles: [
      'Ohm’s Law: Current is directly proportional to voltage and inversely proportional to resistance (I = V / R).',
      'Series Metering: Ammeters measure 100% of branch current with near-zero internal resistance.',
      'Parallel Metering: Voltmeters sample the potential drop across components with near-infinite resistance.',
      'Thermal Dissipation: Resistors convert electrical energy into Joule heat according to P = I²R = VI.',
    ],
    formulas: ['V = I × R', 'I = V / R', 'R = V / I', 'P = V × I = I²R'],
    measurementsCount,
    score: challengeScore,
    realWorldApp:
      'Regulated smartphone chargers and microprocessors dynamically adjust resistance and voltage rails to balance battery charging speed against heat dissipation.',
  }),
});
