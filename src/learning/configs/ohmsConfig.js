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
  aim: 'To discover how battery voltage and circuit resistance control electric current (I = V / R).',
  requirements: {
    apparatus: [
      { name: 'Battery Pack', role: 'Pushes electric charges around the loop with adjustable voltage (0–20 V).' },
      { name: 'Resistor', role: 'Slows down charge flow and converts electrical energy into heat (1–100 Ω).' },
      { name: 'Ammeter', role: 'Connected in series in the loop to measure electric current in amperes (A).' },
      { name: 'Voltmeter', role: 'Connected across the circuit to measure voltage push in volts (V).' },
      { name: 'Load Bulb', role: 'Glows brighter when more electrical power (P = V × I) flows through it.' },
      { name: 'Knife Switch', role: 'Opens or closes the circuit path so current stops or flows.' },
    ],
    variables: {
      change: ['Voltage (V)', 'Resistance (Ω)', 'Switch state (CLOSED / OPEN)'],
      measure: ['Current (I) in amperes', 'Power (P) in watts', 'Bulb brightness'],
      keepSame: ['Keep Resistance steady while testing Voltage, and Voltage steady while testing Resistance'],
    },
    priorKnowledge: [
      'Electric current only flows in a complete closed loop.',
      'Higher voltage gives a stronger electrical push.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Inspect the Closed Circuit',
      doThis: 'Click "1. Overview" and "2. Meter Close-Up" to see the Battery, Resistor, Ammeter, Voltmeter, and Bulb.',
      observe: 'Watch the glowing charge beads moving along the wire loop.',
      expect: 'At 10 V and 10 Ω, the Ammeter reads 1.00 A and the bulb glows.',
      controlHint: 'Meter Close-Up',
    },
    {
      id: 2,
      title: 'Open and Close the Switch',
      doThis: 'Click "Switch CLOSED" to open the circuit, then click "Switch OPEN" to close it again.',
      observe: 'Watch the charge beads, Ammeter needle, and Bulb when the switch opens.',
      expect: 'Opening the loop breaks the path, so current immediately drops to 0.00 A.',
      controlHint: 'Switch CLOSED',
    },
    {
      id: 3,
      title: 'Increase Voltage with Fixed Resistance',
      doThis: 'Keep Resistance (Ω) at 10 Ω and drag the "Voltage (V)" slider from 10 V to 20 V.',
      observe: 'Check Current (I), charge bead speed, and the straight line on the V–I graph.',
      expect: 'Doubling Voltage from 10 V to 20 V doubles Current from 1.00 A to 2.00 A.',
      recordThis: 'Capture 10 V and 20 V in Notebook Compare Trials.',
      controlHint: 'Voltage (V)',
    },
    {
      id: 4,
      title: 'Increase Resistance with Fixed Voltage',
      doThis: 'Set "Voltage (V)" back to 10 V and drag the "Resistance (Ω)" slider from 10 Ω to 20 Ω.',
      observe: 'Watch how fast the charge beads move and check the Current (I) readout.',
      expect: 'Doubling Resistance cuts Current in half (from 1.00 A down to 0.50 A).',
      recordThis: 'Note the inverse drop in Notebook.',
      controlHint: 'Resistance (Ω)',
    },
    {
      id: 5,
      title: 'Look Inside the Resistor',
      doThis: 'Open "What\'s happening inside?" and watch the electron drift while changing Voltage (V).',
      observe: 'See tiny electrons moving past vibrating resistor atoms.',
      expect: 'Higher current makes electrons drift faster and warms the resistor.',
      controlHint: "What's happening inside?",
    },
    {
      id: 6,
      title: 'Solve the Guided Challenges',
      doThis: 'Answer Challenges 1–4 using "Apply Preset" and "Check Answer", then view "Report".',
      observe: 'Check your V = I × R calculations against the live meters.',
      expect: 'In every case, Voltage divided by Resistance equals Current.',
      controlHint: 'Check Answer',
    },
  ],
  takeaway: 'What you just proved: Electric current grows directly with voltage and shrinks when resistance increases (I = V / R).',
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
    topdown: { position: [0, 8.2, 0.01], target: [0, 0, 0], label: 'Top Circuit View' },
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
