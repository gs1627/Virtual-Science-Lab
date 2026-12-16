import { createExperimentConfig } from '../schema';

export const cellExplorerConfig = createExperimentConfig({
  id: 'cell-explorer',
  subject: 'Biology',
  title: 'Plant & Animal Cell Explorer (3D)',
  subtitle: 'Eukaryotic Cell Architecture',
  categoryLabel: 'Virtual Science Lab • Cell Biology',
  aim: 'To explore the main parts inside plant and animal cells, trace how cells make and ship proteins, and compare plant vs animal structures.',
  requirements: {
    apparatus: [
      { name: '3D Cut-away Plant Cell', role: 'Box-shaped cell with a rigid Cell Wall, green Chloroplasts, and a large Central Vacuole.' },
      { name: '3D Cut-away Animal Cell', role: 'Rounded cell with a flexible Membrane, Lysosomes, and paired Centrioles.' },
      { name: 'Organelle Explode & Layer Controls', role: 'Spreads cell parts apart and hides outer layers so you can see inside.' },
    ],
    variables: {
      change: ['Plant Cell / Animal Cell / Compare Side-by-Side', 'Explode Organelles (Leader Lines)', 'Cutaway Layers'],
      measure: ['Organelle size (µm)', 'Organelle role', 'Quiz score'],
      keepSame: ['Scale bar (10 µm) across both cell types'],
    },
    priorKnowledge: [
      'All living things are made of tiny cells.',
      'Different parts inside a cell (organelles) each have a special job.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Inspect the Plant Cell',
      doThis: 'With "Plant Cell" selected, drag "Explode Organelles (Leader Lines)" to ~40% and click "Nucleus & Nucleolus" or "Mitochondria".',
      observe: 'Read the organelle card and watch the 3D animation.',
      expect: 'Nucleus holds DNA instructions; Mitochondria turn food into cell energy (ATP).',
      controlHint: 'Explode Organelles (Leader Lines)',
    },
    {
      id: 2,
      title: 'Find Plant-Only Parts',
      doThis: 'Click "Chloroplast", "Central Vacuole", and "Cell Wall", and toggle "Cell Wall" under Cutaway Layers.',
      observe: 'See how these three parts give plant cells green food-making power and rigid boxy support.',
      expect: 'Chloroplasts make sugar from sunlight; the Central Vacuole holds water pressure.',
      controlHint: 'Cell Wall',
    },
    {
      id: 3,
      title: 'Follow Protein’s Journey',
      doThis: 'Click "Protein\'s Journey (8s)" in the toolbar and watch the 4-step guided camera tour.',
      observe: 'Follow the path from Nucleus → Rough ER → Golgi Apparatus → Cell Membrane.',
      expect: 'Cell parts work together like a factory to build, fold, and ship proteins.',
      controlHint: "Protein's Journey (8s)",
    },
    {
      id: 4,
      title: 'Compare Plant vs Animal Cells',
      doThis: 'Click "Compare Side-by-Side" (or switch to "Animal Cell") and inspect "Lysosomes" and "Centrioles".',
      observe: 'Check the Plant vs Animal comparison table below the 3D view.',
      expect: 'Animal cells have no Cell Wall or Chloroplasts, and instead have Lysosomes and Centrioles.',
      controlHint: 'Compare Side-by-Side',
    },
    {
      id: 5,
      title: 'Test Yourself in Quiz Mode',
      doThis: 'Click "Quiz Mode", find each requested organelle in the 3D cell, then open "Report".',
      observe: 'Spot each organelle by its shape, color, and position.',
      expect: 'You can identify key plant and animal organelles and explain what they do.',
      controlHint: 'Quiz Mode',
    },
  ],
  takeaway: 'What you just proved: Plant and animal cells share core parts like the nucleus and mitochondria, while plants uniquely have cell walls, chloroplasts, and a large central vacuole.',
  terms: {
    nucleus: {
      name: 'Nucleus & Nucleolus',
      symbol: 'DNA Control',
      color: '#FB7185',
      definition: 'Membrane-bound organelle housing genetic DNA and directing cell growth, metabolism, and reproduction.',
      explanation: 'Inside the nucleus sits the dense nucleolus, which assembles ribosomal RNA subunits.',
      formula: 'Eukaryotic Genetic Command Center',
    },
    mitochondria: {
      name: 'Mitochondria',
      symbol: 'ATP Powerhouse',
      color: '#F6B73C',
      definition: 'Double-membrane organelles that perform aerobic cellular respiration to generate ATP energy.',
      explanation: 'Found in both plant and animal cells; folded inner cristae maximize surface area for ATP synthesis.',
      formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP',
    },
    chloroplast: {
      name: 'Chloroplast (Plant Only)',
      symbol: 'Photosynthesis',
      color: '#86EFAC',
      definition: 'Plastid containing chlorophyll pigment that converts sunlight, CO₂, and water into glucose.',
      explanation: 'Exclusive to plant cells and algae; gives leaves their green color.',
      formula: '6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂',
    },
    vacuole: {
      name: 'Central Vacuole (Plant)',
      symbol: 'Turgor Storage',
      color: '#7DD3FC',
      definition: 'Large fluid-filled sac maintaining turgor pressure against the plant cell wall and storing water/nutrients.',
      explanation: 'Animal cells have only small temporary vacuoles; mature plant cells have one large central vacuole.',
      formula: 'Maintains Turgor Pressure',
    },
    'cell-wall': {
      name: 'Cell Wall (Plant Only)',
      symbol: 'Cellulose Frame',
      color: '#34D399',
      definition: 'Rigid outer structural layer made of cellulose fibers that supports and protects plant cells.',
      explanation: 'Animal cells lack a cell wall, relying only on a flexible plasma membrane.',
      formula: 'Rigid Cellulose Matrix',
    },
    golgi: {
      name: 'Golgi Apparatus',
      symbol: 'Package & Ship',
      color: '#FBBF24',
      definition: 'Stacked membrane sacs that modify, sort, and package proteins and lipids for transport.',
      explanation: 'Receives proteins from the Endoplasmic Reticulum and dispatches them in vesicles.',
      formula: 'ER → Golgi → Vesicles',
    },
    er: {
      name: 'Endoplasmic Reticulum (Rough & Smooth)',
      symbol: 'Protein & Lipid Network',
      color: '#C084FC',
      definition: 'Folded membrane network continuous with the nuclear envelope; Rough ER carries ribosomes while Smooth ER forms tubules.',
      explanation: 'Rough ER folds newly translated proteins; Smooth ER builds phospholipids and detoxifies chemicals.',
      formula: 'Rough (Ribosomes) + Smooth (Lipids)',
    },
    lysosome: {
      name: 'Lysosome (Animal)',
      symbol: 'Digestive Enzyme Sac',
      color: '#F97316',
      definition: 'Acidic spherical vesicle packed with hydrolytic enzymes that recycle worn organelles and digest food particles.',
      explanation: 'Common in animal cells for cellular cleanup and pathogen destruction.',
      formula: 'Acid Hydrolases (pH ~4.8)',
    },
    centriole: {
      name: 'Centrioles (Animal)',
      symbol: 'Microtubule Organizer',
      color: '#38BDF8',
      definition: 'Orthogonal pair of nine-triplet microtubule barrels inside the centrosome that organize spindle fibers during mitosis.',
      explanation: 'Animal cells rely on paired centrioles to anchor mitotic poles cleanly.',
      formula: '9×3 Microtubule Barrel Pair',
    },
    ribosomes: {
      name: 'Ribosomes',
      symbol: 'Protein Synthesis',
      color: '#EAF0FA',
      definition: 'Tiny RNA-protein complexes floating freely in cytoplasm or docked on Rough ER that translate mRNA into polypeptide chains.',
      explanation: 'Found in every living cell (prokaryotes and eukaryotes); free ribosomes make cytosolic proteins.',
      formula: 'mRNA → Amino Acid Chain',
    },
  },
  applications: [
    {
      title: 'Targeted Antibiotic & Antifungal Design',
      description: 'Drugs exploit structural differences between prokaryotic bacteria, fungal walls, and human animal cells.',
    },
    {
      title: 'Crop Drought Tolerance',
      description: 'Botanists study vacuole turgor and chloroplast resilience to breed heat- and drought-hardy crops.',
    },
  ],
  comparisonSchema: {
    id: 'cell-explorer',
    lawTitle: 'Plant vs Animal Cell Comparison',
    analyze(a, b) {
      return {
        trialALines: [a['Cell Type'] || 'Plant', `${a['Visible Organelles'] || '—'} organelles`],
        trialBLines: [b['Cell Type'] || 'Animal', `${b['Visible Organelles'] || '—'} organelles`],
        deltaLines: ['Plant-only: Wall, Chloroplast, Central Vacuole', 'Animal-only: Centrioles'],
        explanation:
          'Plant cells possess a rigid cellulose cell wall, chloroplasts for photosynthesis, and a large central vacuole; animal cells lack walls and chloroplasts and have centrioles.',
      };
    },
  },
  reportBuilder: ({ quizScore = { correct: 0, total: 4 }, measurementsCount = 0 }) => ({
    experimentTitle: 'Eukaryotic Cell Explorer Mastery',
    principles: [
      'Nucleus stores genetic DNA; mitochondria produce ATP in both plant and animal cells.',
      'Plant cells uniquely contain cellulose cell walls, chloroplasts, and a large central vacuole.',
      'Rough ER and Golgi apparatus collaborate with ribosomes to synthesize and package proteins.',
    ],
    formulas: ['Total Organelles = Shared + Type-Specific'],
    measurementsCount,
    score: quizScore,
    realWorldApp: 'Cell biology underpins medical diagnostics, vaccine development, and sustainable agriculture.',
  }),
});

export const microscopeConfig = createExperimentConfig({
  id: 'virtual-microscope',
  subject: 'Biology',
  title: 'Virtual Compound Microscope',
  subtitle: 'Optical Microscopy & Slide Prep',
  categoryLabel: 'Virtual Science Lab • Microscopy',
  aim: 'To learn how to locate a cell slide at low power (4×), center the stage, focus sharply without crashing the lens, and sketch what you see.',
  requirements: {
    apparatus: [
      { name: '3D Compound Microscope', role: 'Optical microscope with 10× eyepiece, rotating 4×/10×/40× lenses, stage, lamp, and focus knobs.' },
      { name: 'Circular Eyepiece View', role: 'Live magnified circle showing what you see through the eyepiece.' },
      { name: '3 Specimen Slides', role: 'Onion Epidermis, Human Cheek Cells, and live Pond Water.' },
      { name: 'Sketch Pad', role: 'Drawing box that unlocks when focus is sharp so you can save sketches to your Notebook.' },
    ],
    variables: {
      change: ['Slide button', 'Objective lens (4x / 10x / 40x)', 'Coarse Focus', 'Fine Focus', 'Stage X / Stage Y', 'Iris Diaphragm'],
      measure: ['Total magnification (40×–400×)', 'Field of view (µm)', 'Sharp Focus vs Blur'],
      keepSame: ['Always find and center the specimen at 4x before switching to 40x'],
    },
    priorKnowledge: [
      'Total magnification = Eyepiece (10×) × Objective lens (4×, 10×, or 40×).',
      'Always start at the lowest magnification so it is easy to find the specimen.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Learn Microscope Parts',
      doThis: 'Click "Label Parts" in the toolbar and click two parts on the 3D microscope (or buttons below it). Then click "Labels On" to return.',
      observe: 'Read what the eyepiece, objective lenses, stage, and focus knobs do.',
      expect: 'Coarse Focus moves the stage fast; Fine Focus sharpens tiny details safely.',
      controlHint: 'Label Parts',
    },
    {
      id: 2,
      title: 'Find & Center Slide at 4×',
      doThis: 'With "Onion Epidermis" and "4x" active, slide "Stage X" and "Stage Y" close to 0 mm and adjust "Coarse Focus" near 42.',
      observe: 'Watch the Onion cells become sharp inside the Circular Eyepiece View.',
      expect: 'At 4× (40× total), you see a wide view (4500 µm) of brick-like plant cells.',
      controlHint: 'Coarse Focus',
    },
    {
      id: 3,
      title: 'Zoom to 10× and 40× High Power',
      doThis: 'Click "10x", adjust "Coarse Focus" near 58, then click "40x" and use ONLY "Fine Focus" (and Coarse near 76) to make it sharp.',
      observe: 'Notice how much smaller the Field of View becomes (450 µm) at 400× total.',
      expect: 'At 40×, the safeguard stops Coarse Focus from crashing into the slide; Fine Focus sharpens the cell nucleus.',
      controlHint: 'Fine Focus',
    },
    {
      id: 4,
      title: 'Adjust Contrast & Sketch',
      doThis: 'Slide "Iris Diaphragm" to sharpen contrast, draw the cell in the Sketch Pad, and click "Save to Notebook".',
      observe: 'See how closing the diaphragm slightly makes clear cell walls easier to see.',
      expect: 'Your focused onion cell sketch is saved in the Lab Notebook.',
      recordThis: 'Sketch saved to Notebook.',
      controlHint: 'Save to Notebook',
    },
    {
      id: 5,
      title: 'Compare Cheek Cells & Pond Water',
      doThis: 'Switch to "Human Cheek Cells" and "Pond Water", focus at 10x or 40x, and open "Report".',
      observe: 'Compare boxy onion cells, flat irregular cheek cells, and swimming pond microbes.',
      expect: 'Higher magnification reveals finer detail across a smaller viewing area.',
      controlHint: 'Pond Water',
    },
  ],
  takeaway: 'What you just proved: Finding a specimen at low power (4×) first and using Fine Focus at high power (40×) gives sharp images safely without breaking slides.',
  terms: {
    magnification: {
      name: 'Total Magnification',
      symbol: 'M = M_obj × M_eye',
      color: '#FB7185',
      definition: 'The combined enlargement produced by the objective lens multiplied by the 10× eyepiece.',
      explanation: 'With a 10× ocular eyepiece: 4× objective = 40×, 10× objective = 100×, 40× objective = 400×.',
      formula: 'M_total = Objective × 10×',
    },
    focus: {
      name: 'Coarse vs Fine Focus',
      symbol: 'Focal Plane',
      color: '#86EFAC',
      definition: 'Coarse knob moves the stage rapidly to locate the specimen; fine knob sharpens cellular detail.',
      explanation: 'At 40× high power, always use the fine focus knob so the lens does not crash into the slide.',
      formula: 'Focus Error → 0 = Sharp Image',
    },
  },
  applications: [
    {
      title: 'Clinical Blood & Tissue Screening',
      description: 'Doctors and pathologists stain and inspect cell smears at 100×–400× to detect infections.',
    },
    {
      title: 'Water Quality & Microorganism Monitoring',
      description: 'Rural water labs identify pond protozoa and algae to verify filtration safety.',
    },
  ],
  comparisonSchema: {
    id: 'virtual-microscope',
    lawTitle: 'Magnification vs Field of View',
    analyze(a, b) {
      const mA = Number(a.totalMag ?? 40);
      const mB = Number(b.totalMag ?? 400);
      const ratio = (mB / Math.max(1, mA)).toFixed(1);
      return {
        trialALines: [`${a.slide || 'Slide'} • ${a.objective || 4}×`, `${mA}× total`],
        trialBLines: [`${b.slide || 'Slide'} • ${b.objective || 40}×`, `${mB}× total`],
        deltaLines: [`${ratio}× zoom shift`, `FOV shrinks by ${ratio}×`],
        explanation:
          'Increasing objective power from 4× to 40× raises total magnification 10× while narrowing the visible field of view proportionally.',
      };
    },
  },
  reportBuilder: ({ sketchesSaved = 1, measurementsCount = 0 }) => ({
    experimentTitle: 'Compound Microscopy Mastery',
    principles: [
      'Total magnification equals Objective Power × Eyepiece Power (10×).',
      'Coarse adjustment finds the specimen at low power; fine adjustment sharpens detail at high power.',
      'Higher magnification reveals finer organelle/membrane detail within a smaller field of view.',
    ],
    formulas: ['M_total = M_objective × M_eyepiece'],
    measurementsCount,
    score: { correct: Math.max(1, sketchesSaved), total: Math.max(1, sketchesSaved) },
    realWorldApp: 'Compound light microscopy remains the frontline diagnostic tool in clinics, classrooms, and water testing.',
  }),
});

export const mitosisConfig = createExperimentConfig({
  id: 'mitosis-stages',
  subject: 'Biology',
  title: 'Mitosis & Cell Division (3D)',
  subtitle: 'Cell Cycle Choreography',
  categoryLabel: 'Virtual Science Lab • Genetics',
  aim: 'To trace how one parent cell copies its DNA and divides chromosomes evenly into two identical daughter cells in exact PMAT order.',
  requirements: {
    apparatus: [
      { name: '3D Dividing Cell', role: 'Shows chromosomes, nuclear wall, spindle fibers, and cell splitting across 0–100%.' },
      { name: 'Timeline Scrubber & 7 Stage Buttons', role: 'Lets you play, slow down, or jump straight to any cell division stage.' },
      { name: 'DNA & Chromosome Tracker', role: 'Counts chromosomes, chromatids, and DNA amount (2C vs 4C) live.' },
      { name: 'Real Cell Micrograph', role: '2D stained microscope view matching the current stage.' },
    ],
    variables: {
      change: ['Cell cycle timeline slider', 'Animal (Furrow) / Plant (Cell Plate)', '1× Normal / 0.5× Slow'],
      measure: ['Chromosomes count', 'Chromatids count', 'DNA Content (2C / 4C)'],
      keepSame: ['Parent cell starts with 4 chromosomes (2n = 4)'],
    },
    priorKnowledge: [
      'DNA holds the cell’s instructions and must be copied before a cell divides.',
      'PMAT stands for Prophase, Metaphase, Anaphase, Telophase.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Watch DNA Copy in Interphase',
      doThis: 'Click "Interphase" and slowly drag the timeline slider from 0% to 24%.',
      observe: 'Watch the DNA & Chromosome Tracker graph rise from 2C to 4C.',
      expect: 'During S phase, DNA doubles (4 chromatids → 8 chromatids) while still inside the nucleus.',
      controlHint: 'Interphase',
    },
    {
      id: 2,
      title: 'Pack & Line Up Chromosomes (P & M)',
      doThis: 'Click "Prophase" and then "Metaphase".',
      observe: 'See loose DNA pack into X-shapes, the nuclear wall fade, and spindle fibers line them up in the middle.',
      expect: 'In Metaphase, all 4 duplicated chromosomes sit neatly along the cell’s equator.',
      controlHint: 'Metaphase',
    },
    {
      id: 3,
      title: 'Pull Chromatids Apart (Anaphase)',
      doThis: 'Click "Anaphase" (or click "Play Cycle" at "0.5× Slow" from 60% to 80%).',
      observe: 'Watch spindle fibers pull sister chromatids to opposite ends of the cell.',
      expect: 'Each side receives an identical set of 4 chromosomes.',
      controlHint: 'Anaphase',
    },
    {
      id: 4,
      title: 'Compare Animal vs Plant Division',
      doThis: 'Click "Telophase" then "Cytokinesis", and switch between "Animal (Furrow)" and "Plant (Cell Plate)".',
      observe: 'Compare how an animal cell pinches inward while a plant cell builds a middle wall.',
      expect: 'Division ends with two identical daughter cells, each back to 4 chromosomes and 2C DNA.',
      controlHint: 'Plant (Cell Plate)',
    },
    {
      id: 5,
      title: 'Solve Identify & Order PMAT',
      doThis: 'Try "Identify Stage", switch to "Order PMAT", click Prophase → Metaphase → Anaphase → Telophase and "Verify Sequence (4/4)".',
      observe: 'Check your sequence and open "Report".',
      expect: 'Mitosis always follows Prophase → Metaphase → Anaphase → Telophase.',
      controlHint: 'Order PMAT',
    },
  ],
  takeaway: 'What you just proved: Mitosis copies DNA once and separates sister chromatids evenly in PMAT order to make two identical cells.',
  terms: {
    interphase: {
      name: 'Interphase (G1, S, G2)',
      symbol: 'DNA Doubles (2C → 4C)',
      definition: 'Cell grows and replicates its DNA during S phase, doubling chromatids before mitosis begins.',
      explanation: 'Chromosome count stays 2n (4 here, 46 in humans) while each chromosome gains an identical sister chromatid.',
    },
    prophase: {
      name: 'Prophase',
      symbol: 'Condense',
      definition: 'Loose chromatin supercoils into visible X-shaped sister chromatids while centrosomes migrate toward opposite poles.',
      explanation: 'Condensing protects long DNA strands from tangling or breaking during movement.',
    },
    prometaphase: {
      name: 'Prometaphase',
      symbol: 'Envelope Dissolves',
      definition: 'Nuclear envelope fragments break down and spindle microtubules attach to chromosome kinetochores.',
      explanation: 'Tug-of-war forces begin moving chromosomes toward the middle of the cell.',
    },
    metaphase: {
      name: 'Metaphase',
      symbol: 'Middle (Equator)',
      definition: 'Chromosomes align along the cell equator (metaphase plate) under balanced spindle tension.',
      explanation: 'The Metaphase Checkpoint verifies every kinetochore is attached before separation.',
    },
    anaphase: {
      name: 'Anaphase',
      symbol: 'Apart',
      definition: 'Cohesin rings cleave at centromeres; spindle fibers shorten, pulling daughter chromosomes to opposite poles.',
      explanation: 'Temporarily doubles visible independent chromosomes (4 → 8 in model; 46 → 92 in humans).',
    },
    telophase: {
      name: 'Telophase',
      symbol: 'Two Nuclei',
      definition: 'Nuclear envelopes re-form around separated DNA at each pole and chromosomes uncoil back into chromatin.',
      explanation: 'Mitotic nuclear division completes before physical cell splitting.',
    },
    cytokinesis: {
      name: 'Cytokinesis',
      symbol: 'Cell Splits',
      definition: 'Cytoplasm divides: an actin cleavage furrow pinches animal cells, while Golgi vesicles build a cell plate in plants.',
      explanation: 'Produces two genetically identical diploid daughter cells (back to 4 chromosomes, 2C DNA each).',
    },
  },
  applications: [
    { title: 'Tissue Healing & Growth', description: 'Skin and bone cells divide via mitosis to repair cuts and grow.' },
    { title: 'Cancer Research', description: 'Understanding mitotic checkpoints helps scientists target uncontrolled cell division.' },
  ],
  reportBuilder: ({ quizScore = { correct: 4, total: 4 }, measurementsCount = 0 }) => ({
    experimentTitle: 'Mitosis Cell Division Mastery',
    principles: [
      'Mitosis produces two genetically identical daughter cells (PMAT: Prophase, Metaphase, Anaphase, Telophase).',
      'Proper spindle attachment during Metaphase prevents chromosome mis-segregation.',
    ],
    formulas: ['1 Diploid Parent (2n) → 2 Identical Daughters (2n)'],
    measurementsCount,
    score: quizScore,
    realWorldApp: 'Tissue regeneration, embryonic growth, and oncology checkpoint therapies all depend on mitosis.',
  }),
});
