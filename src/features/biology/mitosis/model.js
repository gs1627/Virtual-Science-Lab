// Pure Biology Model — Full Cell Cycle & Mitosis Choreography (Interphase -> Cytokinesis)

export const MITOSIS_STAGES = [
  {
    id: 'interphase',
    name: 'Interphase (G1 → S → G2)',
    shortName: 'Interphase',
    range: [0, 25],
    midpoint: 14,
    badge: 'DNA Synthesis',
    color: '#94A3B8',
    whatHappens: 'Loose chromatin fills the intact nucleus; during S phase (8–18%) every DNA strand duplicates from 2C to 4C.',
  },
  {
    id: 'prophase',
    name: 'Prophase',
    shortName: 'Prophase',
    range: [25, 40],
    midpoint: 33,
    badge: 'Condense',
    color: '#FB7185',
    whatHappens: 'Chromatin tightly coils into visible X-shaped sister chromatids as paired centrosomes migrate toward opposite poles.',
  },
  {
    id: 'prometaphase',
    name: 'Prometaphase',
    shortName: 'Prometaphase',
    range: [40, 52],
    midpoint: 46,
    badge: 'Nuclear Breakdown',
    color: '#C084FC',
    whatHappens: 'The nuclear envelope breaks into fragments and growing spindle microtubules lock onto chromosome kinetochores.',
  },
  {
    id: 'metaphase',
    name: 'Metaphase',
    shortName: 'Metaphase',
    range: [52, 66],
    midpoint: 59,
    badge: 'Equator Plate',
    color: '#FBBF24',
    whatHappens: 'Balanced spindle tension lines all 4 duplicated chromosomes cleanly along the cell equator.',
  },
  {
    id: 'anaphase',
    name: 'Anaphase',
    shortName: 'Anaphase',
    range: [66, 80],
    midpoint: 73,
    badge: 'Apart',
    color: '#2DD4BF',
    whatHappens: 'Centromeres split and shortening spindle fibers pull 8 daughter chromosomes toward opposite poles.',
  },
  {
    id: 'telophase',
    name: 'Telophase',
    shortName: 'Telophase',
    range: [80, 91],
    midpoint: 86,
    badge: 'Two Nuclei',
    color: '#38BDF8',
    whatHappens: 'Two new nuclear envelopes re-form around separated DNA sets and chromosomes begin relaxing back to chromatin.',
  },
  {
    id: 'cytokinesis',
    name: 'Cytokinesis',
    shortName: 'Cytokinesis',
    range: [91, 100],
    midpoint: 96,
    badge: 'Cell Division',
    color: '#86EFAC',
    whatHappens: 'Cytoplasm splits into two genetically identical diploid daughter cells (cleavage furrow in animals; cell plate in plants).',
  },
];

export const CORRECT_MITOSIS_ORDER = ['prophase', 'metaphase', 'anaphase', 'telophase'];

export function getDnaMetrics(timeline = 0) {
  const t = Math.max(0, Math.min(100, Number(timeline) || 0));
  // Model parent diploid count: 2n = 4 chromosomes (human 2n = 46)
  if (t < 8) {
    // G1 phase
    return { phaseLabel: 'G1', chromosomes: 4, chromatids: 4, dnaC: 2.0, perDaughter: false };
  }
  if (t < 18) {
    // S phase: DNA doubles smoothly 2C -> 4C; chromatids 4 -> 8
    const frac = (t - 8) / 10;
    return {
      phaseLabel: 'S (Replication)',
      chromosomes: 4,
      chromatids: Math.round(4 + frac * 4),
      dnaC: Number((2.0 + frac * 2.0).toFixed(2)),
      perDaughter: false,
    };
  }
  if (t < 66) {
    // G2, Prophase, Prometaphase, Metaphase: 4 replicated chromosomes = 8 sister chromatids (4C)
    return {
      phaseLabel: t < 25 ? 'G2' : 'Mitosis (Pre-split)',
      chromosomes: 4,
      chromatids: 8,
      dnaC: 4.0,
      perDaughter: false,
    };
  }
  if (t < 91) {
    // Anaphase & Telophase: centromeres split -> 8 independent chromosomes (total cell 4C, 4 moving to each pole)
    return {
      phaseLabel: 'Separated Sets',
      chromosomes: 8,
      chromatids: 8,
      dnaC: 4.0,
      perDaughter: false,
    };
  }
  // Cytokinesis complete -> 2 identical diploid daughter cells, each back to 4 chromosomes, 4 chromatids, 2C
  return {
    phaseLabel: 'Daughter Cell (each)',
    chromosomes: 4,
    chromatids: 4,
    dnaC: 2.0,
    perDaughter: true,
  };
}

export function getMitosisStageFromTimeline(timeline = 0) {
  const t = Math.max(0, Math.min(100, Number(timeline) || 0));
  const stage =
    MITOSIS_STAGES.find((s, idx) =>
      idx === MITOSIS_STAGES.length - 1 ? t >= s.range[0] : t >= s.range[0] && t < s.range[1]
    ) || MITOSIS_STAGES[0];

  const dna = getDnaMetrics(t);

  // Smooth morphological drivers across [0..100]
  // Coiling factor: 0 in G1 -> 1 across Prophase..Anaphase -> relaxes in Telophase/Cytokinesis
  const condensation =
    t < 24 ? 0.1 : t < 38 ? (t - 24) / 14 : t <= 82 ? 1.0 : Math.max(0.25, 1 - (t - 82) / 18);

  // Centrosome migration: poles start close together near top until Prophase, separate cleanly to +/- poleX
  const poleProgress = t < 20 ? 0.08 : t < 44 ? Math.min(1, (t - 20) / 24) : 1.0;

  // Metaphase equatorial alignment: 0 -> 1 cleanly from [42..56], stays tight across [56..66]
  const alignFactor = t < 40 ? 0 : t < 54 ? (t - 40) / 14 : t <= 66 ? 1 : Math.max(0, 1 - (t - 66) / 6);

  // Sister chromatid separation after 66% -> reaches opposite poles around 82%
  const separation = t < 66 ? 0 : Math.min(1, (t - 66) / 15);

  // Parent nuclear envelope dissolves in Prometaphase [40..50]; twin daughter nuclei re-form [81..91]
  const parentNucleusOpacity =
    t < 38 ? 0.45 : t < 48 ? Math.max(0, (1 - (t - 38) / 10) * 0.45) : 0;
  const daughterNucleusOpacity = t > 81 ? Math.min(0.48, ((t - 81) / 10) * 0.48) : 0;

  // Spindle microtubules grow during [28..48], connect kinetochores, fade after 85%
  const spindleOpacity =
    t < 26 ? 0 : t < 45 ? ((t - 26) / 19) * 0.68 : t > 84 ? Math.max(0, (1 - (t - 84) / 10) * 0.68) : 0.68;

  // Cytokinesis pinch / plant cell plate grows smoothly across [86..100]
  const divisionProgress = t < 84 ? 0 : Math.min(1, (t - 84) / 16);

  return {
    timeline: t,
    stage,
    dna,
    condensation,
    poleProgress,
    alignFactor,
    separation,
    parentNucleusOpacity,
    daughterNucleusOpacity,
    spindleOpacity,
    divisionProgress,
  };
}

export function checkMitosisOrder(selectedIds = []) {
  if (selectedIds.length !== CORRECT_MITOSIS_ORDER.length) {
    return {
      complete: false,
      correct: false,
      message: `Select all ${CORRECT_MITOSIS_ORDER.length} core mitosis stages in chronological PMAT order.`,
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
