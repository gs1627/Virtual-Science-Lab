import { createExperimentConfig } from '../schema';

export const cellExplorerConfig = createExperimentConfig({
  id: 'cell-explorer',
  subject: 'Biology',
  title: 'Plant & Animal Cell Explorer (3D)',
  subtitle: 'Eukaryotic Cell Architecture',
  categoryLabel: 'Virtual Science Lab • Cell Biology',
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
