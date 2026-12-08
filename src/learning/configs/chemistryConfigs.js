import { createExperimentConfig } from '../schema';

export const acidsBasesConfig = createExperimentConfig({
  id: 'acids-and-bases',
  subject: 'Chemistry',
  title: 'Acids, Bases & Indicators',
  subtitle: 'Analytical Chemistry',
  terms: {
    ph: {
      name: 'pH Scale',
      symbol: 'pH = -log₁₀[H⁺]',
      definition: 'A logarithmic scale (0–14) measuring hydrogen ion concentration in aqueous solution.',
      explanation: 'pH < 7 indicates acidic solutions (excess H⁺); pH = 7 is neutral; pH > 7 is basic/alkaline (excess OH⁻).',
      formula: 'pH + pOH = 14 (at 25°C)',
    },
    'universal-indicator': {
      name: 'Universal Indicator',
      symbol: 'pH 0–14 Dye',
      definition: 'A blend of pH-sensitive dyes exhibiting smooth color transitions from crimson red to deep violet.',
      explanation: 'Red/orange = strong/weak acid; emerald green = neutral; blue/purple = weak/strong base.',
      formula: 'Color maps directly to [H⁺]',
    },
    litmus: {
      name: 'Litmus Paper',
      symbol: 'Red / Blue Strip',
      definition: 'Natural lichen indicator paper that distinguishes acids from bases.',
      explanation: 'Acids turn blue litmus red; bases turn red litmus blue; neutral solutions leave both unchanged.',
      formula: 'Acid: Blue → Red | Base: Red → Blue',
    },
  },
  applications: [
    { title: 'Soil pH Testing in Agriculture', description: 'Farmers test soil pH to optimize crop nutrient absorption and lime application.' },
    { title: 'Drinking Water Quality', description: 'Municipal plants maintain pH 6.5–8.5 to prevent pipe corrosion and ensure safe water.' },
  ],
  comparisonSchema: {
    id: 'acids-bases',
    lawTitle: 'pH & Ion Concentration Comparison',
    analyze(a, b) {
      const phA = Number(a.ph ?? 7);
      const phB = Number(b.ph ?? 7);
      const diff = phB - phA;
      const ratio = Math.pow(10, Math.abs(diff)).toFixed(1);
      return {
        trialALines: [a.name || 'Sample A', `pH ${phA.toFixed(1)}`],
        trialBLines: [b.name || 'Sample B', `pH ${phB.toFixed(1)}`],
        deltaLines: [`ΔpH: ${diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)}`, `${ratio}× [H⁺] shift`],
        explanation: `Because pH is logarithmic, a difference of ${Math.abs(diff).toFixed(1)} pH units corresponds to a ${ratio}× change in hydrogen ion [H⁺] concentration.`,
      };
    },
  },
  reportBuilder: ({ classifiedCount = 0, total = 7, measurementsCount = 0 }) => ({
    experimentTitle: 'Acids, Bases & Indicators Mastery',
    principles: [
      'Acids donate H⁺ ions (pH < 7) and turn blue litmus paper red.',
      'Bases/alkalis produce excess OH⁻ ions (pH > 7) and turn red litmus paper blue.',
      'Neutral solutions (pH 7.0) balance [H⁺] = [OH⁻] = 10⁻⁷ M.',
    ],
    formulas: ['pH = -log₁₀[H⁺]', 'pH + pOH = 14'],
    measurementsCount,
    score: { correct: classifiedCount, total },
    realWorldApp: 'Soil testing, blood buffering (pH ~7.4), and safe water treatment all rely on rapid pH indicator calibration.',
  }),
});

export const reactionRateConfig = createExperimentConfig({
  id: 'reaction-rate',
  subject: 'Chemistry',
  title: 'Reaction Rate & Collision Theory',
  subtitle: 'Chemical Kinetics',
  terms: {
    'collision-theory': {
      name: 'Collision Theory',
      symbol: 'k ∝ f · e^(-Ea/RT)',
      definition: 'Reactions occur when reactant particles collide with sufficient kinetic energy (≥ Ea) and proper orientation.',
      explanation: 'Increasing temperature, concentration, or surface area raises effective collision frequency.',
      formula: 'Rate ∝ Collision Frequency × Success Fraction',
    },
    catalyst: {
      name: 'Catalyst',
      symbol: 'Lowers Ea',
      definition: 'A substance that speeds up a chemical reaction by providing an alternative pathway with lower activation energy without being consumed.',
      explanation: 'More particles exceed the lowered activation energy threshold per second.',
      formula: 'Ea(catalyzed) < Ea(uncatalyzed)',
    },
  },
  applications: [
    { title: 'Catalytic Converters', description: 'Platinum/rhodium catalysts rapidly neutralize toxic car exhaust gases at lower temperatures.' },
    { title: 'Food Refrigeration', description: 'Lowering temperature slows bacterial metabolic reaction rates, preserving food.' },
  ],
  comparisonSchema: {
    id: 'reaction-rate',
    lawTitle: 'Chemical Kinetics Comparison',
    analyze(a, b) {
      return {
        trialALines: [a['Flask A Conditions'] || 'Flask A', a['Flask A Gas Volume'] || '—'],
        trialBLines: [b['Flask B Conditions'] || 'Flask B', b['Flask B Gas Volume'] || '—'],
        deltaLines: ['Compare T, [HCl], Area', b['Rate Multiplier Ratio'] || '—'],
        explanation:
          'Higher temperature (~2× per 10°C), higher acid concentration, powdered solid surface area, or adding a catalyst all accelerate CO₂ gas evolution.',
      };
    },
  },
  reportBuilder: ({ measurementsCount = 0 }) => ({
    experimentTitle: 'Reaction Kinetics Mastery',
    principles: [
      'Higher temperature increases particle kinetic energy and the fraction exceeding activation energy Ea.',
      'Higher reactant concentration increases particle crowding and collision frequency.',
      'Crushing solids into powder increases exposed surface area for heterogeneous collisions.',
      'Catalysts lower Ea without being consumed.',
    ],
    formulas: ['CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑', 'k = A·e^(-Ea/RT)'],
    measurementsCount,
    score: { correct: 1, total: 1 },
    realWorldApp: 'Industrial ammonia synthesis (Haber process) and catalytic converters optimize temperature, pressure, and catalysts for rapid, safe yields.',
  }),
});
