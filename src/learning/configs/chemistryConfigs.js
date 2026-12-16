import { createExperimentConfig } from '../schema';

export const acidsBasesConfig = createExperimentConfig({
  id: 'acids-and-bases',
  subject: 'Chemistry',
  title: 'Acids, Bases & Indicators',
  subtitle: 'Analytical Chemistry',
  aim: 'To test everyday and lab liquids using litmus strips and universal indicator so we can group them as acidic, neutral, or basic.',
  safetyNote: 'Strong acids (HCl) and strong bases (NaOH) can burn skin and eyes. Always wear safety goggles and rinse spills with plenty of water.',
  requirements: {
    apparatus: [
      { name: 'Reagent Shelf & 7 Solution Bottles', role: 'Holds Lemon Juice, Vinegar, Pure Water, Baking Soda, Soap, HCl, and NaOH.' },
      { name: 'Test Tube & Stand', role: 'Glass tube where you pour each sample before testing.' },
      { name: 'Universal Indicator Dropper', role: 'Adds a dye that changes color across the whole 0–14 pH scale.' },
      { name: 'Red & Blue Litmus Strips', role: 'Paper strips that quickly show if a liquid is an acid or a base.' },
      { name: '0–14 pH Scale Bar', role: 'Color guide at the front of the bench showing pH from strong acid (0) to strong base (14).' },
    ],
    variables: {
      change: ['Selected solution', 'Indicator used (Universal Indicator, Red Litmus, Blue Litmus)'],
      measure: ['Indicator color', 'Litmus strip color', 'pH value (0–14)'],
      keepSame: ['Same clean test tube (rinse between tests)'],
    },
    priorKnowledge: [
      'Acids taste sour in foods (like lemon); bases feel slippery (like soap).',
      'Never taste lab chemicals—use indicators instead.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Pour an Acidic Sample',
      doThis: 'Click "Lemon Juice" under Select Solution to Pour or Classify.',
      observe: 'Look at the test tube filling on the bench.',
      expect: 'Lemon Juice is ready in the test tube.',
      controlHint: 'Lemon Juice',
    },
    {
      id: 2,
      title: 'Test with Litmus Paper',
      doThis: 'Click "Dip Blue Litmus" and then "Dip Red Litmus".',
      observe: 'Watch the color of the bottom half of each paper strip inside the tube.',
      expect: 'Acids turn Blue Litmus red, while Red Litmus stays red.',
      controlHint: 'Dip Blue Litmus',
    },
    {
      id: 3,
      title: 'Measure Exact pH Color',
      doThis: 'Click "+ Universal Indicator" and check the glowing block on the 0–14 pH scale.',
      observe: 'Match the liquid color against the pH scale bar.',
      expect: 'Lemon Juice turns bright red (pH 2.2), showing it is acidic (pH < 7).',
      recordThis: 'Note the pH color in Notebook.',
      controlHint: '+ Universal Indicator',
    },
    {
      id: 4,
      title: 'Rinse and Test a Base',
      doThis: 'Click "Rinse Tube", pick "Baking Soda Solution" or "Soap Solution", then click "Dip Red Litmus" and "+ Universal Indicator".',
      observe: 'Watch how Red Litmus and Universal Indicator react to a base.',
      expect: 'Bases turn Red Litmus blue and turn Universal Indicator blue/indigo (pH > 7).',
      controlHint: 'Rinse Tube',
    },
    {
      id: 5,
      title: 'Check Pure Water (Neutral)',
      doThis: 'Select "Pure Water" and click "+ Universal Indicator".',
      observe: 'See what color appears right in the middle of the pH scale.',
      expect: 'Pure Water turns emerald green at pH 7.0 (neither acidic nor basic).',
      controlHint: 'Pure Water',
    },
    {
      id: 6,
      title: 'Sort All 7 Solutions',
      doThis: 'Select each liquid and click the matching Acidic, Neutral, or Basic bucket below, then open "Report".',
      observe: 'Sort all 7 liquids to verify your pH classification.',
      expect: 'pH < 7 is Acidic, pH = 7 is Neutral, and pH > 7 is Basic.',
      controlHint: 'Report',
    },
  ],
  takeaway: 'What you just proved: Acids have pH below 7 (turn blue litmus red), bases have pH above 7 (turn red litmus blue), and neutral water sits at pH 7.',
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
  aim: 'To test how temperature, acid strength, crushing solids into powder, and adding a catalyst change how fast carbon dioxide gas forms.',
  safetyNote: 'Hydrochloric acid (HCl) is corrosive and hot plates can burn. Wear safety goggles and never touch heated flasks with bare hands.',
  requirements: {
    apparatus: [
      { name: 'Flask A & Flask B on Hot Plates', role: 'Two side-by-side flasks reacting marble chips (CaCO₃) with acid (HCl) at chosen temperatures.' },
      { name: 'Gas Syringes', role: 'Tubes above each flask that rise as CO₂ gas builds up (0–100 mL).' },
      { name: 'Particle Chamber', role: 'Magnified box showing how fast particles move and collide.' },
    ],
    variables: {
      change: ['Temperature', '[HCl] Concentration', 'Solid: Lumps / Powder', '+ Catalyst'],
      measure: ['CO₂ gas volume (mL)', 'Reaction speed curve on graph'],
      keepSame: ['Change only one setting between Flask A and Flask B in each preset'],
    },
    priorKnowledge: [
      'Reactions happen when particles bump into each other with enough energy.',
      'Faster bubbling means a faster chemical reaction.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Test Temperature',
      doThis: 'Click "Effect of Temperature" under Investigation Presets, then click "Start Both Vessels".',
      observe: 'Watch the bubbles, the gas syringes rising, and the Flask A vs Flask B curve.',
      expect: 'Heated Flask B (50°C) produces gas much faster than cool Flask A (20°C).',
      controlHint: 'Effect of Temperature',
    },
    {
      id: 2,
      title: 'Inspect Particle Motion',
      doThis: 'Click "2. Particle Chamber" and switch "Inspect:" between "Flask A" and "Flask B".',
      observe: 'Compare how fast the particles bounce around inside the chamber.',
      expect: 'Hotter particles move faster and hit harder more often.',
      controlHint: '2. Particle Chamber',
    },
    {
      id: 3,
      title: 'Test Acid Strength (Concentration)',
      doThis: 'Click "Effect of Concentration", then click "Start Both Vessels".',
      observe: 'Compare 0.5 M (weak) acid in Flask A with 2.5 M (strong) acid in Flask B.',
      expect: 'More crowded acid particles in Flask B cause more collisions per second.',
      controlHint: 'Effect of Concentration',
    },
    {
      id: 4,
      title: 'Test Surface Area (Lumps vs Powder)',
      doThis: 'Click "Effect of Surface Area" (or toggle "Solid: Lumps" in Flask B), then click "Start Both Vessels".',
      observe: 'Watch how quickly crushed powder reacts compared to big marble lumps.',
      expect: 'Powder exposes more surface to the acid, speeding up the reaction ~2.6×.',
      controlHint: 'Effect of Surface Area',
    },
    {
      id: 5,
      title: 'Test a Catalyst',
      doThis: 'Click "Effect of Catalyst" (or "+ Catalyst" on Flask B), then click "Start Both Vessels".',
      observe: 'Check the gas curve when a catalyst is added without heating.',
      expect: 'A catalyst speeds up the reaction by making collisions succeed more easily.',
      recordThis: 'Open "Report" after comparing all 4 tests.',
      controlHint: 'Effect of Catalyst',
    },
  ],
  takeaway: 'What you just proved: Raising temperature, acid strength, surface area, or adding a catalyst speeds up particle collisions and reaction rate.',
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
  aim: 'To separate a solid mixture of sand and salt step by step using dissolving, filtering, and evaporation.',
  safetyNote: 'The Bunsen burner and hot evaporating dish get very hot. Wear goggles and let the dish cool before touching recovered salt.',
  requirements: {
    apparatus: [
      { name: 'Dissolving Beaker & Stirring Rod', role: 'Holds the sand + salt mixture so water can dissolve the salt while sand sinks.' },
      { name: 'Retort Stand, Filter Funnel & Conical Flask', role: 'Paper cone traps sand grains and lets clear saltwater drip into the flask.' },
      { name: 'Bunsen Burner, Tripod & Evaporating Dish', role: 'Gently boils away water as steam so pure white salt crystals remain.' },
    ],
    variables: {
      change: ['Separation stage (Dissolve → Filter → Evaporate)'],
      measure: ['What stays in the beaker, filter paper, flask, and dish'],
      keepSame: ['Starting mixture of insoluble sand + soluble salt'],
    },
    priorKnowledge: [
      'Salt dissolves in water; sand does not dissolve.',
      'Water boils into steam at 100°C, while salt stays solid.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Inspect the Mixture & Predict',
      doThis: 'View the starting beaker on the bench and answer the Predict-First question on the right.',
      observe: 'Notice dry yellow sand mixed with white salt crystals in the left beaker.',
      expect: 'We must filter out the sand before boiling away the water, or sand and salt will stay mixed.',
      controlHint: 'bench',
    },
    {
      id: 2,
      title: 'Step 1: Add Water & Stir',
      doThis: 'Click "Step 1: Add Water & Stir" in the procedure panel.',
      observe: 'Watch the stirring rod mix water into the beaker until the salt dissolves.',
      expect: 'Salt dissolves invisibly into the water while sand settles at the bottom.',
      recordThis: 'Stage 1 logs automatically to Notebook.',
      controlHint: 'Step 1: Add Water & Stir',
    },
    {
      id: 3,
      title: 'Step 2: Filter Out Sand',
      doThis: 'Click "Step 2: Gravity Filtration" to pour the mixture through the filter cone.',
      observe: 'Watch clear saltwater drip into the conical flask while sand stays trapped on the paper.',
      expect: 'Sand stays behind as residue; clear saltwater collects as filtrate.',
      recordThis: 'Stage 2 logs automatically to Notebook.',
      controlHint: 'Step 2: Gravity Filtration',
    },
    {
      id: 4,
      title: 'Step 3: Boil Off Water',
      doThis: 'Click "Step 3: Heat & Evaporate" to heat the saltwater in the evaporating dish.',
      observe: 'Watch steam rise from the dish and white salt crystals grow as water boils away.',
      expect: 'Water turns to steam and leaves pure dry salt crystals behind.',
      recordThis: 'Stage 3 logs automatically to Notebook.',
      controlHint: 'Step 3: Heat & Evaporate',
    },
    {
      id: 5,
      title: 'Review Your Report',
      doThis: 'Open "Notebook" or "Report" to review all three physical separation steps.',
      observe: 'Check how solubility and boiling point separated the mixture without any chemical reaction.',
      expect: 'Both sand and salt are recovered separately and unchanged.',
      controlHint: 'Report',
    },
  ],
  takeaway: 'What you just proved: A mixture of sand and salt separates cleanly by dissolving salt in water, filtering out sand, and evaporating the water.',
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
  aim: 'To test four everyday changes and decide which are physical changes (same substance) and which are chemical changes (new substance formed).',
  safetyNote: 'Burning paper creates an open flame and hot ash. Wear safety goggles and keep flammable items clear of the ceramic dish.',
  requirements: {
    apparatus: [
      { name: 'Melting Ice Station (Watch Glass)', role: 'Shows solid ice melting into a liquid water puddle.' },
      { name: 'Dissolving Sugar Station (Beaker)', role: 'Shows white sugar crystals mixing into clear water.' },
      { name: 'Rusting Iron Nail Station (Petri Dish)', role: 'Shows shiny grey iron turning into flaky brown rust.' },
      { name: 'Burning Paper Station (Ceramic Dish)', role: 'Shows paper burning with a flame into black ash and smoke.' },
    ],
    variables: {
      change: ['Active Station', 'Scrub Transformation slider (0–100%)'],
      measure: ['Signs of change (phase, color, flame, ash, reversibility)'],
      keepSame: ['Observe each transformation from 0% to 100% before classifying'],
    },
    priorKnowledge: [
      'In a physical change, no new substance is made.',
      'In a chemical change, atoms rearrange to make a brand-new substance.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Run Station 1: Melting Ice Cube',
      doThis: 'Select "Melting Ice Cube" and click "Run Transformation: Melting Ice Cube", then click "Physical Change" or "Chemical Change".',
      observe: 'Watch the ice cube shrink into liquid water.',
      expect: 'Melting is a Physical Change—liquid water is still H₂O and can freeze back into ice.',
      controlHint: 'Melting Ice Cube',
    },
    {
      id: 2,
      title: 'Run Station 2: Dissolving Sugar',
      doThis: 'Click "Dissolving Sugar", click "Run Transformation: Dissolving Sugar", then classify it.',
      observe: 'Watch sugar crystals disappear into clear water.',
      expect: 'Dissolving is a Physical Change—boiling off the water brings the sugar back.',
      controlHint: 'Dissolving Sugar',
    },
    {
      id: 3,
      title: 'Run Station 3: Rusting Iron Nail',
      doThis: 'Click "Rusting Iron Nail", click "Run Transformation: Rusting Iron Nail" (or drag "Scrub Transformation"), then classify it.',
      observe: 'Watch shiny grey metal turn flaky orange-brown.',
      expect: 'Rusting is a Chemical Change—iron reacted with oxygen and water to make rust.',
      controlHint: 'Rusting Iron Nail',
    },
    {
      id: 4,
      title: 'Run Station 4: Burning Paper Strip',
      doThis: 'Click "Burning Paper Strip", click "Run Transformation: Burning Paper Strip", then classify it.',
      observe: 'Look for light, heat flame, smoke, and black carbon ash.',
      expect: 'Burning is a Chemical Change—ash and smoke cannot turn back into paper.',
      controlHint: 'Burning Paper Strip',
    },
    {
      id: 5,
      title: 'Check Prediction & Open Report',
      doThis: 'Answer the Predict-First question about sugar in water, then click "Report".',
      observe: 'Review your 4/4 classification score in the report.',
      expect: 'You can spot new substances, flames, and irreversible color changes as chemical clues.',
      controlHint: 'Report',
    },
  ],
  takeaway: 'What you just proved: Physical changes only alter form or state, whereas chemical changes create new substances that cannot easily be reversed.',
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
