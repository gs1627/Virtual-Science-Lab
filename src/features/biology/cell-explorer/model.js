// Pure Biology Model — Detailed Cutaway Plant vs. Animal Cell Organelle Catalog

export const FUNCTION_CATEGORIES = [
  { id: 'control', label: 'Genetic Control', color: '#FB7185' },
  { id: 'energy', label: 'Energy Conversion', color: '#F6B73C' },
  { id: 'transport', label: 'Synthesis & Transport', color: '#C084FC' },
  { id: 'structure', label: 'Structure & Turgor', color: '#34D399' },
  { id: 'cleanup', label: 'Cleanup & Division', color: '#38BDF8' },
];

export const CELL_ORGANELLES = [
  {
    id: 'nucleus',
    name: 'Nucleus & Nucleolus',
    types: ['plant', 'animal'],
    category: 'control',
    color: '#FB7185',
    sizeMicrons: '5–10 µm',
    position: [0, 0.25, -0.05],
    explodeOffset: [0, 1.35, -0.25],
    cameraPreset: { position: [1.7, 2.0, 2.5], target: [0, 0.35, -0.05] },
    animationLabel: 'mRNA Transcript Exit',
    animationCaption: 'Nucleus transcribes DNA into mRNA and exports strands through nuclear pores.',
    functionSentence:
      'Houses DNA inside a double nuclear envelope with pores, directing protein synthesis and cell division.',
  },
  {
    id: 'mitochondria',
    name: 'Mitochondria',
    types: ['plant', 'animal'],
    category: 'energy',
    color: '#F6B73C',
    sizeMicrons: '1.5–3 µm',
    position: [1.12, 0.05, 0.62],
    explodeOffset: [1.75, 0.4, 0.9],
    cameraPreset: { position: [2.5, 1.45, 2.1], target: [1.12, 0.05, 0.62] },
    animationLabel: 'Glucose + O₂ → ATP',
    animationCaption: 'Mitochondria oxidize glucose with O₂ across folded cristae to release ATP sparks.',
    functionSentence:
      'Folded inner cristae convert glucose and oxygen into usable ATP cellular energy.',
  },
  {
    id: 'er',
    name: 'Rough ER',
    types: ['plant', 'animal'],
    category: 'transport',
    color: '#C084FC',
    sizeMicrons: '0.8–2 µm sheets',
    position: [-0.72, 0.12, 0.42],
    explodeOffset: [-1.4, 0.45, 0.72],
    cameraPreset: { position: [-2.1, 1.6, 2.2], target: [-0.72, 0.12, 0.42] },
    animationLabel: 'Ribosome Protein Folding',
    animationCaption: 'Ribosomes thread newly built polypeptides directly into Rough ER folds.',
    functionSentence:
      'Ribosome-studded folded sheets connected to the nuclear envelope that fold nascent proteins.',
  },
  {
    id: 'smooth-er',
    name: 'Smooth ER',
    types: ['plant', 'animal'],
    category: 'transport',
    color: '#A855F7',
    sizeMicrons: '0.5–1.5 µm tubules',
    position: [-1.05, 0.05, -0.45],
    explodeOffset: [-1.6, 0.35, -0.75],
    cameraPreset: { position: [-2.4, 1.5, -1.9], target: [-1.05, 0.05, -0.45] },
    animationLabel: 'Lipid Synthesis',
    animationCaption: 'Smooth ER tubules assemble membrane phospholipids and neutralize toxins.',
    functionSentence:
      'Tubular membrane network without ribosomes that builds cellular lipids and detoxifies.',
  },
  {
    id: 'golgi',
    name: 'Golgi Apparatus',
    types: ['plant', 'animal'],
    category: 'transport',
    color: '#FBBF24',
    sizeMicrons: '1–2 µm stacks',
    position: [0.85, 0.02, -0.75],
    explodeOffset: [1.4, 0.25, -1.15],
    cameraPreset: { position: [2.3, 1.4, -2.2], target: [0.85, 0.02, -0.75] },
    animationLabel: 'Vesicle Packaging',
    animationCaption: 'Golgi cisternae tag finished proteins and pinch off secretory vesicles.',
    functionSentence:
      'Curved stacked cisternae that modify, sort, and ship proteins inside budding vesicles.',
  },
  {
    id: 'chloroplast',
    name: 'Chloroplast',
    types: ['plant'],
    category: 'energy',
    color: '#86EFAC',
    sizeMicrons: '4–6 µm',
    position: [-0.95, 0.02, 0.92],
    explodeOffset: [-1.5, 0.35, 1.4],
    cameraPreset: { position: [-2.3, 1.45, 2.3], target: [-0.95, 0.02, 0.92] },
    animationLabel: 'Photosynthesis (Light → Sugar)',
    animationCaption: 'Chloroplast thylakoid grana absorb light to produce glucose and O₂ bubbles.',
    functionSentence:
      'Stacked chlorophyll grana convert sunlight, CO₂, and water into glucose and oxygen.',
  },
  {
    id: 'vacuole',
    name: 'Central Vacuole',
    types: ['plant'],
    category: 'structure',
    color: '#7DD3FC',
    sizeMicrons: '15–25 µm',
    position: [0.35, -0.04, 0.85],
    explodeOffset: [0.55, 0.45, 1.35],
    cameraPreset: { position: [1.6, 1.6, 2.8], target: [0.35, 0, 0.85] },
    animationLabel: 'Turgor Water Swell',
    animationCaption: 'Central vacuole absorbs water across the tonoplast to brace the plant wall.',
    functionSentence:
      'Large tonoplast fluid sac storing water and pushing outward for plant turgor pressure.',
  },
  {
    id: 'cell-wall',
    name: 'Cell Wall',
    types: ['plant'],
    category: 'structure',
    color: '#34D399',
    sizeMicrons: '40–60 µm shell',
    position: [0, -0.45, 0],
    explodeOffset: [0, -0.35, 0],
    cameraPreset: { position: [0, 3.6, 6.2], target: [0, 0.1, 0] },
    animationLabel: 'Cellulose Rigidity',
    animationCaption: 'Cross-linked cellulose fibers resist osmotic bursting when water rushes in.',
    functionSentence:
      'Rigid textured cellulose outer frame that gives plant cells their boxy stability.',
  },
  {
    id: 'lysosome',
    name: 'Lysosomes',
    types: ['animal'],
    category: 'cleanup',
    color: '#F97316',
    sizeMicrons: '0.4–0.8 µm',
    position: [0.95, 0.05, 0.9],
    explodeOffset: [1.5, 0.3, 1.25],
    cameraPreset: { position: [2.2, 1.35, 2.2], target: [0.95, 0.05, 0.9] },
    animationLabel: 'Enzyme Recycling',
    animationCaption: 'Lysosomes fuse with worn cellular debris to break down molecules safely.',
    functionSentence:
      'Acidic enzyme vesicles in animal cells that digest waste and recycle organelle parts.',
  },
  {
    id: 'centriole',
    name: 'Centrioles',
    types: ['animal'],
    category: 'cleanup',
    color: '#38BDF8',
    sizeMicrons: '0.2 × 0.5 µm',
    position: [-0.25, 0.18, -0.95],
    explodeOffset: [-0.45, 0.65, -1.4],
    cameraPreset: { position: [-1.4, 1.6, -2.3], target: [-0.25, 0.18, -0.95] },
    animationLabel: 'Spindle Anchoring',
    animationCaption: 'Paired perpendicular centriole barrels organize microtubules prior to mitosis.',
    functionSentence:
      'Paired microtubule cylinders in animal centrosomes that anchor spindle fibers during division.',
  },
];

export const PROTEIN_JOURNEY_STEPS = [
  {
    step: 1,
    preset: 'org:nucleus',
    orgId: 'nucleus',
    caption: 'Step 1 (Nucleus): DNA blueprint copies into mRNA and exits through a nuclear pore.',
  },
  {
    step: 2,
    preset: 'org:er',
    orgId: 'er',
    caption: 'Step 2 (Ribosome & Rough ER): Ribosomes translate mRNA and fold the protein inside Rough ER.',
  },
  {
    step: 3,
    preset: 'org:golgi',
    orgId: 'golgi',
    caption: 'Step 3 (Golgi Apparatus): Transport vesicle enters Golgi stacks for sorting and tagging.',
  },
  {
    step: 4,
    preset: 'overview',
    orgId: null,
    caption: 'Step 4 (Vesicle → Membrane): Secretory vesicle fuses with plasma membrane to export protein!',
  },
];

export const CELL_COMPARISON_ROWS = [
  { feature: 'Outer Boundary', plant: 'Rigid Cellulose Cell Wall + Membrane', animal: 'Flexible Plasma Membrane only' },
  { feature: 'Overall Shape', plant: 'Rounded Rectangular (Fixed)', animal: 'Irregular Rounded (Deformable)' },
  { feature: 'Plastids', plant: 'Chloroplasts (Photosynthesis)', animal: 'Absent' },
  { feature: 'Vacuole', plant: 'One Large Central Vacuole', animal: 'Small Temporary Vacuoles' },
  { feature: 'Cleanup & Poles', plant: 'Vacuole enzymes / Microtubule centers', animal: 'Lysosomes & Paired Centrioles' },
];

export function getOrganellesForCellType(cellType = 'plant') {
  return CELL_ORGANELLES.filter((org) => org.types.includes(cellType));
}
