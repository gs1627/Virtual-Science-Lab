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

export const separationConfig = createExperimentConfig({
  id: 'separation-of-mixtures',
  subject: 'Chemistry',
  title: 'Separation of Mixtures',
  subtitle: 'Physical Separation Techniques',
  terms: {
    filtration: {
      name: 'Gravity Filtration',
      symbol: 'Residue + Filtrate',
      definition: 'Separates an insoluble solid (sand) from a liquid solution (saltwater) using porous filter paper.',
      explanation: 'Microscopic pores in the filter paper allow dissolved Na⁺ and Cl⁻ ions and water molecules to pass while trapping large sand grains as residue.',
      formula: 'Mixture → Sand (Residue) + Saltwater (Filtrate)',
    },
    evaporation: {
      name: 'Thermal Evaporation',
      symbol: 'H₂O(l) → H₂O(g)↑',
      definition: 'Vaporizes the liquid solvent (boiling point 100 °C) to recover the dissolved crystalline solute (salt, m.p. 801 °C).',
      explanation: 'Because water has a far lower boiling point than ionic NaCl, gentle heating drives off steam and leaves pure white sodium chloride crystals behind.',
      formula: 'NaCl(aq) + heat → NaCl(s) + H₂O(g)↑',
    },
    solubility: {
      name: 'Differential Solubility',
      symbol: 'Soluble vs Insoluble',
      definition: 'Exploiting how one component dissolves in water while the other remains suspended as solid particles.',
      explanation: 'Polar water molecules hydrate Na⁺ and Cl⁻ ions into solution, whereas covalent SiO₂ sand networks cannot dissolve.',
      formula: 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)',
    },
  },
  applications: [
    { title: 'Municipal Water Purification', description: 'Sand/charcoal filtration removes suspended grit before disinfection.' },
    { title: 'Solar Sea-Salt Harvesting', description: 'Coastal evaporation pans crystallize pure sea salt using sunlight.' },
  ],
  comparisonSchema: {
    id: 'separation-of-mixtures',
    lawTitle: 'Mixture Separation Stage Comparison',
    analyze(a, b) {
      return {
        trialALines: [a.stage || 'Stage A', a.detail || '—'],
        trialBLines: [b.stage || 'Stage B', b.detail || '—'],
        deltaLines: ['Physical Separation Sequence', `${a.resultValue || 'Start'} → ${b.resultValue || 'End'}`],
        explanation:
          'Separating a sand + salt mixture requires two ordered physical properties: first solubility + particle size (dissolve & filter), then boiling-point difference (evaporate water).',
      };
    },
  },
  reportBuilder: ({ stagesCompleted = 0, totalStages = 3, measurementsCount = 0 }) => ({
    experimentTitle: 'Separation of Mixtures Mastery',
    principles: [
      'Differential solubility lets water dissolve salt (NaCl) while leaving insoluble sand (SiO₂) suspended.',
      'Gravity filtration traps insoluble sand as residue on filter paper while clear saltwater filtrate passes through.',
      'Evaporation boils away water at 100 °C to crystallize solid NaCl without altering chemical identity.',
    ],
    formulas: ['Sand (SiO₂) = Insoluble Residue', 'NaCl(aq) + Δ → NaCl(s) + H₂O(g)↑'],
    measurementsCount,
    score: { correct: stagesCompleted, total: totalStages },
    realWorldApp: 'Water treatment plants, salt pans, and pharmaceutical purification depend on sequential filtration and crystallization.',
  }),
});

export const changesConfig = createExperimentConfig({
  id: 'physical-chemical-changes',
  subject: 'Chemistry',
  title: 'Physical vs. Chemical Changes',
  subtitle: 'Matter & Reactivity',
  terms: {
    'physical-change': {
      name: 'Physical Change',
      symbol: 'Same Composition',
      definition: 'Alters the state, shape, or dispersion of matter without breaking or forming chemical bonds.',
      explanation: 'Ice melting or sugar dissolving leaves the H₂O and C₁₂H₂₂O₁₁ molecules intact and is typically reversible.',
      formula: 'H₂O(s) ⇌ H₂O(l)',
    },
    'chemical-change': {
      name: 'Chemical Change',
      symbol: 'New Substance Formed',
      definition: 'Rearranges atoms into new chemical products with different properties.',
      explanation: 'Evidence includes color change (iron rusting), gas evolution, light/heat release, or irreversible char formation (burning paper).',
      formula: '4Fe + 3O₂ → 2Fe₂O₃ (Rust)',
    },
  },
  applications: [
    { title: 'Corrosion Prevention', description: 'Galvanizing and painting steel prevents oxygen and moisture from causing chemical rusting.' },
    { title: 'Ice & Cryogenics', description: 'Reversible phase changes power refrigeration cycles without altering refrigerant molecules.' },
  ],
  comparisonSchema: {
    id: 'physical-chemical-changes',
    lawTitle: 'Matter Transformation Comparison',
    analyze(a, b) {
      return {
        trialALines: [a.station || 'Station A', a.classification || '—'],
        trialBLines: [b.station || 'Station B', b.classification || '—'],
        deltaLines: ['Reversibility & Bonds', `${a.classification || '?'} vs ${b.classification || '?'}`],
        explanation:
          'Physical changes alter appearance or state while keeping molecules identical; chemical reactions produce new substances with changed bonds and energy release/absorption.',
      };
    },
  },
  reportBuilder: ({ classifiedCount = 0, total = 4, measurementsCount = 0 }) => ({
    experimentTitle: 'Physical vs. Chemical Changes Mastery',
    principles: [
      'Melting ice and dissolving sugar change physical state or dispersion while keeping original molecules intact.',
      'Iron rusting and burning paper rearrange chemical bonds to create iron(III) oxide, CO₂, water vapor, and ash.',
      'Reversibility, gas bubbles, color shift, and heat/flame are key classroom indicators of chemical reactions.',
    ],
    formulas: ['H₂O(s) ⇌ H₂O(l) (Physical)', '4Fe + 3O₂ → 2Fe₂O₃ (Chemical)'],
    measurementsCount,
    score: { correct: classifiedCount, total },
    realWorldApp: 'Metallurgy, battery electrochemistry, food cooking, and alloy recycling distinguish reversible physical processing from irreversible chemical reactions.',
  }),
});
