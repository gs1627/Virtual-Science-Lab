// Pure Biology Model — Plant vs Animal Cell Organelle Catalog

export const CELL_ORGANELLES = [
  {
    id: 'nucleus',
    name: 'Nucleus & Nucleolus',
    types: ['plant', 'animal'],
    color: '#FB7185',
    position: [0, 0.2, 0],
    explodeOffset: [0, 1.35, 0],
    cameraPreset: { position: [1.8, 2.0, 2.8], target: [0, 0.2, 0] },
    functionSentence: 'Stores the cell’s DNA blueprint and coordinates growth, protein synthesis, and division.',
  },
  {
    id: 'mitochondria',
    name: 'Mitochondria',
    types: ['plant', 'animal'],
    color: '#F6B73C',
    position: [1.15, -0.1, 0.65],
    explodeOffset: [1.85, 0.25, 0.95],
    cameraPreset: { position: [2.8, 1.4, 2.3], target: [1.15, -0.1, 0.65] },
    functionSentence: 'Generates usable ATP chemical energy from glucose and oxygen via cellular respiration.',
  },
  {
    id: 'er',
    name: 'Endoplasmic Reticulum',
    types: ['plant', 'animal'],
    color: '#C084FC',
    position: [-0.85, 0.15, 0.55],
    explodeOffset: [-1.6, 0.45, 0.85],
    cameraPreset: { position: [-2.4, 1.6, 2.4], target: [-0.85, 0.15, 0.55] },
    functionSentence: 'Folds newly made proteins (Rough ER) and synthesizes cellular lipids (Smooth ER).',
  },
  {
    id: 'golgi',
    name: 'Golgi Apparatus',
    types: ['plant', 'animal'],
    color: '#FBBF24',
    position: [0.85, -0.25, -0.75],
    explodeOffset: [1.5, -0.15, -1.2],
    cameraPreset: { position: [2.5, 1.3, -2.4], target: [0.85, -0.25, -0.75] },
    functionSentence: 'Modifies, sorts, and packages proteins into vesicles for delivery inside or outside the cell.',
  },
  {
    id: 'chloroplast',
    name: 'Chloroplasts',
    types: ['plant'],
    color: '#86EFAC',
    position: [-1.25, -0.15, -0.45],
    explodeOffset: [-1.95, 0.2, -0.8],
    cameraPreset: { position: [-2.8, 1.4, -2.1], target: [-1.25, -0.15, -0.45] },
    functionSentence: 'Captures sunlight using chlorophyll to convert CO₂ and water into glucose.',
  },
  {
    id: 'vacuole',
    name: 'Central Vacuole',
    types: ['plant'],
    color: '#7DD3FC',
    position: [0.25, -0.35, 0.95],
    explodeOffset: [0.4, 0.35, 1.6],
    cameraPreset: { position: [1.6, 1.5, 3.1], target: [0.25, -0.35, 0.95] },
    functionSentence: 'Stores water and nutrients while maintaining turgor pressure against the plant cell wall.',
  },
  {
    id: 'cell-wall',
    name: 'Cell Wall',
    types: ['plant'],
    color: '#34D399',
    position: [0, -0.65, 0],
    explodeOffset: [0, -0.5, 0],
    cameraPreset: { position: [0, 3.4, 6.2], target: [0, 0, 0] },
    functionSentence: 'Rigid outer cellulose frame that protects plant cells and keeps their boxy shape.',
  },
];

export function getOrganellesForCellType(cellType = 'plant') {
  return CELL_ORGANELLES.filter((org) => org.types.includes(cellType));
}
