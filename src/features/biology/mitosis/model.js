// Pure Biology Model — Mitosis Cell Cycle Choreography (PMAT)

export const MITOSIS_STAGES = [
  {
    id: 'prophase',
    name: 'Prophase',
    range: [0, 25],
    midpoint: 12,
    badge: 'Condense',
    color: '#FB7185',
    summary: 'Chromatin condenses into distinct X-shaped sister chromatids while the nuclear envelope begins dissolving and centrosomes migrate to opposite poles.',
  },
  {
    id: 'metaphase',
    name: 'Metaphase',
    range: [25, 50],
    midpoint: 38,
    badge: 'Middle',
    color: '#FBBF24',
    summary: 'Spindle fibers attach to kinetochores and align all chromosome pairs tightly along the cell equator (metaphase plate).',
  },
  {
    id: 'anaphase',
    name: 'Anaphase',
    range: [50, 75],
    midpoint: 63,
    badge: 'Apart',
    color: '#2DD4BF',
    summary: 'Sister chromatids snap apart at the centromere and are pulled rapidly toward opposite poles as the cell elongates.',
  },
  {
    id: 'telophase',
    name: 'Telophase & Cytokinesis',
    range: [75, 100],
    midpoint: 90,
    badge: 'Two Nuclei',
    color: '#86EFAC',
    summary: 'Two new nuclear envelopes form around each separated DNA set while the cleavage furrow pinches into two identical diploid daughter cells.',
  },
];

export const CORRECT_MITOSIS_ORDER = ['prophase', 'metaphase', 'anaphase', 'telophase'];

export function getMitosisStageFromTimeline(timeline = 0) {
  const t = Math.max(0, Math.min(100, Number(timeline) || 0));
  let stage = MITOSIS_STAGES[0];
  if (t >= 75) stage = MITOSIS_STAGES[3];
  else if (t >= 50) stage = MITOSIS_STAGES[2];
  else if (t >= 25) stage = MITOSIS_STAGES[1];

  // Normalized interpolation parameters for 3D choreography
  const norm = t / 100;
  // Chromatids condense and align near x=0 during [0..0.5], then split cleanly across [0.5..0.85]
  const separation = norm < 0.5 ? 0 : Math.min(1, (norm - 0.5) / 0.32);
  // Metaphase alignment factor peaks at norm=0.38
  const alignFactor = norm < 0.25 ? norm / 0.25 : norm <= 0.5 ? 1 : Math.max(0, 1 - (norm - 0.5) * 4);
  // Cell cleavage pinch grows from norm=0.65 -> 1.0
  const pinch = norm < 0.65 ? 0 : Math.min(1, (norm - 0.65) / 0.35);
  // Nuclear envelope opacity: high at start (<0.18) and end (>0.78), dissolved in middle
  const nucleusOpacity =
    norm < 0.22 ? Math.max(0, 1 - norm / 0.22) * 0.45 : norm > 0.76 ? ((norm - 0.76) / 0.24) * 0.48 : 0;
  // Spindle fibers visible from prophase through late anaphase
  const spindleOpacity =
    norm < 0.1 ? norm * 5 : norm > 0.85 ? Math.max(0, (1 - norm) / 0.15) * 0.55 : 0.55;

  return {
    timeline: t,
    stage,
    separation,
    alignFactor,
    pinch,
    nucleusOpacity,
    spindleOpacity,
  };
}

export function checkMitosisOrder(selectedIds = []) {
  if (selectedIds.length !== CORRECT_MITOSIS_ORDER.length) {
    return {
      complete: false,
      correct: false,
      message: `Select all ${CORRECT_MITOSIS_ORDER.length} stages in chronological PMAT order.`,
    };
  }
  const correct = CORRECT_MITOSIS_ORDER.every((id, idx) => selectedIds[idx] === id);
  return {
    complete: true,
    correct,
    message: correct
      ? 'Exact PMAT sequence! Prophase → Metaphase → Anaphase → Telophase divides DNA faithfully.'
      : 'Order mismatch! Remember PMAT: Prepare (Prophase) → Middle (Metaphase) → Apart (Anaphase) → Two nuclei (Telophase).',
  };
}
