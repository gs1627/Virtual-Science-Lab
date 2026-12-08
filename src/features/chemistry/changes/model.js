// Pure Chemistry Model — Physical vs. Chemical Changes (4 Interactive Bench Stations)

export const CHANGE_STATIONS = [
  {
    id: 'melting-ice',
    name: 'Melting Ice Cube',
    category: 'physical',
    formula: 'H₂O(s) + ΔH → H₂O(l)',
    observation: 'Solid crystalline ice softens and liquefies into an expanding puddle of clear liquid water.',
    reversible: true,
    evidence: 'Phase transition only — water molecules (H₂O) remain chemically identical.',
    position: [-2.7, 0, 0],
    cameraPreset: { position: [-2.7, 2.0, 3.2], target: [-2.7, 0.45, 0] },
  },
  {
    id: 'dissolving-sugar',
    name: 'Dissolving Sugar',
    category: 'physical',
    formula: 'C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq)',
    observation: 'White sucrose crystals disperse evenly into water to form a clear sweet solution.',
    reversible: true,
    evidence: 'No covalent bonds break — evaporating the water recovers the same sugar crystals.',
    position: [-0.9, 0, 0],
    cameraPreset: { position: [-0.9, 2.2, 3.3], target: [-0.9, 0.55, 0] },
  },
  {
    id: 'rusting-nail',
    name: 'Rusting Iron Nail',
    category: 'chemical',
    formula: '4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O',
    observation: 'Shiny metallic grey iron gradually corrodes into flaky orange-brown iron(III) oxide.',
    reversible: false,
    evidence: 'New compound formed with permanent color, strength, and magnetic changes.',
    position: [0.9, 0, 0],
    cameraPreset: { position: [0.9, 2.0, 3.2], target: [0.9, 0.45, 0] },
  },
  {
    id: 'burning-paper',
    name: 'Burning Paper Strip',
    category: 'chemical',
    formula: 'C₆H₁₀O₅ + 6O₂ → 6CO₂↑ + 5H₂O↑ + Ash',
    observation: 'Cellulose paper ignites into a bright exothermic flame, leaving black carbon ash and smoke.',
    reversible: false,
    evidence: 'Heat, light, gas evolution, and irreversible ash formation prove a chemical reaction.',
    position: [2.7, 0, 0],
    cameraPreset: { position: [2.7, 2.1, 3.2], target: [2.7, 0.65, 0] },
  },
];

export function evaluateChangeClassification(stationId, guessCategory) {
  const station = CHANGE_STATIONS.find((s) => s.id === stationId);
  if (!station) {
    return { valid: false, correct: false, explanation: 'Unknown station.' };
  }
  const correct = station.category === guessCategory;
  return {
    valid: true,
    correct,
    expected: station.category,
    explanation: correct
      ? `Correct! ${station.name} is a ${station.category} change. ${station.evidence}`
      : `Not quite — ${station.name} is actually a ${station.category} change. ${station.evidence}`,
  };
}
