// Generalized Experiment Config Contract & Data Normalization Adapters

/**
 * Normalizes term entries across legacy formats:
 * - reflectionData.js: { name, symbol, color, definition, simpleExplanation, formula, practicalExample, realWorld }
 * - ohmsData.js: { id, name, symbol, unit, summary, detailed, formula, tip }
 * - pendulumData.js: { id, name, summary, detailed, formula }
 */
export function normalizeTermEntry(key, raw = {}) {
  return {
    id: raw.id || key,
    name: raw.name || key,
    symbol: raw.symbol || '',
    unit: raw.unit || '',
    color: raw.color || 'var(--accent-physics)',
    definition: raw.definition || raw.summary || '',
    explanation: raw.explanation || raw.detailed || raw.simpleExplanation || '',
    formula: raw.formula || '',
    practicalExample: raw.practicalExample || '',
    tip: raw.tip || raw.misconception || '',
    realWorld: raw.realWorld || '',
  };
}

export function normalizeTermsMap(termsObj = {}) {
  const result = {};
  Object.entries(termsObj).forEach(([key, value]) => {
    result[key] = normalizeTermEntry(key, value);
  });
  return result;
}

/**
 * Normalizes real-world application entries across legacy formats:
 * - reflectionData.js: { title, icon, desc }
 * - ohmsData.js: { title, description }
 */
export function normalizeAppEntry(raw = {}) {
  return {
    title: raw.title || '',
    description: raw.description || raw.desc || '',
    icon: raw.icon || null,
    badge: raw.badge || 'Real-World Application',
  };
}

export function normalizeAppsList(apps = []) {
  return apps.map(normalizeAppEntry);
}

/**
 * Built-in comparison schemas replacing hard-coded LabNotebookModal switches.
 */
export const BUILTIN_COMPARISON_SCHEMAS = {
  ohms: {
    id: 'ohms',
    lawTitle: 'Scientific Law Demonstrated',
    analyze(trialA, trialB) {
      const vA = Number(trialA.voltage ?? 0);
      const rA = Number(trialA.resistance ?? 1);
      const iA = Number(trialA.current ?? vA / Math.max(0.1, rA));

      const vB = Number(trialB.voltage ?? 0);
      const rB = Number(trialB.resistance ?? 1);
      const iB = Number(trialB.current ?? vB / Math.max(0.1, rB));

      const deltaV = vB - vA;
      const deltaR = rB - rA;
      const deltaI = iB - iA;

      let explanation = '';
      if (rA === rB && vA !== vB && vA !== 0 && iA !== 0) {
        const vRatio = (vB / vA).toFixed(2);
        const iRatio = (iB / iA).toFixed(2);
        explanation = `Resistance is held constant at ${rA} Ω. Voltage changed by ${vRatio}× (${vA}V → ${vB}V), and current changed by ${iRatio}× (${iA.toFixed(2)}A → ${iB.toFixed(2)}A), demonstrating I ∝ V.`;
      } else if (vA === vB && rA !== rB && rA !== 0 && iB !== 0) {
        const rRatio = (rB / rA).toFixed(2);
        const iRatio = (iA / iB).toFixed(2);
        explanation = `Voltage is held constant at ${vA} V. Resistance changed by ${rRatio}× (${rA}Ω → ${rB}Ω), causing current to change inversely by ${iRatio}× (${iA.toFixed(2)}A → ${iB.toFixed(2)}A), confirming I ∝ 1/R.`;
      } else {
        explanation = `Comparing (${vA}V, ${rA}Ω, ${iA.toFixed(2)}A) with (${vB}V, ${rB}Ω, ${iB.toFixed(2)}A). In both trials, V / I = R holds.`;
      }

      return {
        trialALines: [`${vA}V • ${rA}Ω`, `${iA.toFixed(2)} A`],
        trialBLines: [`${vB}V • ${rB}Ω`, `${iB.toFixed(2)} A`],
        deltaLines: [
          `ΔV: ${deltaV > 0 ? `+${deltaV}` : deltaV}V • ΔR: ${deltaR > 0 ? `+${deltaR}` : deltaR}Ω`,
          `ΔI: ${deltaI > 0 ? `+${deltaI.toFixed(2)}` : deltaI.toFixed(2)} A`,
        ],
        explanation,
      };
    },
  },

  pendulum: {
    id: 'pendulum',
    lawTitle: 'Harmonic Mechanics Principle',
    analyze(trialA, trialB) {
      const lA = Number(trialA.lengthCm ?? 50);
      const gA = Number(trialA.g ?? 9.8);
      const tA = Number(trialA.timePeriod ?? 2 * Math.PI * Math.sqrt(lA / 100 / gA));

      const lB = Number(trialB.lengthCm ?? 100);
      const gB = Number(trialB.g ?? 9.8);
      const tB = Number(trialB.timePeriod ?? 2 * Math.PI * Math.sqrt(lB / 100 / gB));

      const deltaL = lB - lA;
      const deltaT = tB - tA;

      let explanation = '';
      if (gA === gB && lA !== lB) {
        const lRatio = lB / lA;
        const sqrtRatio = Math.sqrt(lRatio).toFixed(3);
        const tRatio = (tB / tA).toFixed(3);
        explanation = `Gravity held constant at ${gA} m/s². Length ratio L_B/L_A = ${lRatio.toFixed(2)}×. Period ratio T_B/T_A = ${tRatio}×, matching √(L_B/L_A) = ${sqrtRatio}, proving T ∝ √L.`;
      } else if (lA === lB && gA !== gB) {
        const gRatio = gA / gB;
        const sqrtGRatio = Math.sqrt(gRatio).toFixed(3);
        const tRatio = (tB / tA).toFixed(3);
        explanation = `Length held constant at ${lA} cm. Gravity changed from ${gA} to ${gB} m/s². Period ratio ${tRatio}× matches √(g_A/g_B) = ${sqrtGRatio}, verifying T ∝ 1/√g.`;
      } else {
        explanation = `Comparing pendulum A (${lA}cm, ${trialA.planet || 'Earth'}) with B (${lB}cm, ${trialB.planet || 'Earth'}): ΔT = ${deltaT > 0 ? `+${deltaT.toFixed(2)}` : deltaT.toFixed(2)} s.`;
      }

      return {
        trialALines: [`${lA}cm • ${gA}m/s²`, `T = ${tA.toFixed(2)} s`],
        trialBLines: [`${lB}cm • ${gB}m/s²`, `T = ${tB.toFixed(2)} s`],
        deltaLines: [
          `ΔL: ${deltaL > 0 ? `+${deltaL}` : deltaL} cm`,
          `ΔT: ${deltaT > 0 ? `+${deltaT.toFixed(2)}` : deltaT.toFixed(2)} s`,
        ],
        explanation,
      };
    },
  },

  reflection: {
    id: 'reflection',
    lawTitle: 'Optical Law of Reflection',
    analyze(trialA, trialB) {
      const aA = Number(trialA.angle ?? 30);
      const aB = Number(trialB.angle ?? 60);
      const deltaAngle = aB - aA;
      const signDelta = deltaAngle > 0 ? `+${deltaAngle}` : `${deltaAngle}`;

      return {
        trialALines: [`∠i = ${aA}°`, `∠r = ${aA}°`],
        trialBLines: [`∠i = ${aB}°`, `∠r = ${aB}°`],
        deltaLines: [`Δ∠i: ${signDelta}°`, `Δ∠r: ${signDelta}°`],
        explanation: `Changing the angle of incidence from ${aA}° to ${aB}° shifts the angle of reflection by the exact same amount (${signDelta}°). In every trial, ∠i = ∠r remains strictly satisfied.`,
      };
    },
  },
};

export function resolveComparisonSchema(comparisonSchema, comparisonType) {
  if (comparisonSchema && typeof comparisonSchema.analyze === 'function') {
    return comparisonSchema;
  }
  if (comparisonType && BUILTIN_COMPARISON_SCHEMAS[comparisonType]) {
    return BUILTIN_COMPARISON_SCHEMAS[comparisonType];
  }
  return {
    id: 'generic',
    lawTitle: 'Experimental Comparison',
    analyze(trialA, trialB) {
      const keys = Array.from(new Set([...Object.keys(trialA || {}), ...Object.keys(trialB || {})])).slice(0, 3);
      return {
        trialALines: keys.map((k) => `${k}: ${trialA?.[k] ?? '—'}`),
        trialBLines: keys.map((k) => `${k}: ${trialB?.[k] ?? '—'}`),
        deltaLines: ['Captured 2 states', 'Review key deltas'],
        explanation: 'Compare recorded measurements side-by-side to identify cause-and-effect relationships.',
      };
    },
  };
}

/**
 * Normalizes ExperimentBrief requirements structure with safe defaults.
 */
export function normalizeRequirements(raw = {}) {
  const vars = raw.variables || {};
  return {
    apparatus: Array.isArray(raw.apparatus)
      ? raw.apparatus.map((item) =>
          typeof item === 'string'
            ? { name: item, role: '' }
            : { name: item?.name || '', role: item?.role || '' }
        )
      : [],
    variables: {
      change: Array.isArray(vars.change) ? vars.change : [],
      measure: Array.isArray(vars.measure) ? vars.measure : [],
      keepSame: Array.isArray(vars.keepSame) ? vars.keepSame : [],
    },
    priorKnowledge: Array.isArray(raw.priorKnowledge) ? raw.priorKnowledge : [],
  };
}

/**
 * Normalizes unified procedure steps with safe defaults.
 */
export function normalizeProcedure(rawSteps = []) {
  if (!Array.isArray(rawSteps)) return [];
  return rawSteps.map((step, idx) => ({
    id: step?.id ?? idx + 1,
    title: step?.title || `Step ${idx + 1}`,
    doThis: step?.doThis || '',
    observe: step?.observe || '',
    expect: step?.expect || '',
    recordThis: step?.recordThis || '',
    controlHint: step?.controlHint || '',
  }));
}

/**
 * Factory creating a complete experiment config with safe defaults.
 */
export function createExperimentConfig(partial) {
  return {
    id: partial.id,
    subject: partial.subject || 'Physics',
    title: partial.title || 'Virtual Experiment',
    subtitle: partial.subtitle || '',
    categoryLabel: partial.categoryLabel || `${partial.subject || 'Science'} Curriculum`,
    aim: partial.aim || '',
    requirements: normalizeRequirements(partial.requirements),
    procedure: normalizeProcedure(partial.procedure),
    takeaway: partial.takeaway || '',
    safetyNote: partial.safetyNote || '',
    steps: partial.steps || [],
    hints: partial.hints || {},
    terms: normalizeTermsMap(partial.terms || {}),
    applications: normalizeAppsList(partial.applications || []),
    laws: partial.laws || [],
    introBeats: partial.introBeats || [],
    notebookSchema: partial.notebookSchema || {},
    comparisonSchema: resolveComparisonSchema(partial.comparisonSchema, partial.comparisonType || partial.id),
    reportBuilder: partial.reportBuilder || ((state) => ({
      experimentTitle: partial.title,
      principles: partial.principles || [],
      formulas: partial.formulas || [],
      measurementsCount: state?.measurementsCount || 0,
      score: state?.score || { correct: 1, total: 1 },
      realWorldApp: partial.realWorldApp || '',
    })),
    cameraPresets: partial.cameraPresets || {},
    qualityHints: partial.qualityHints || { supportsBloom: true, particleBudgetWeight: 1 },
    story: partial.story || null,
    getObservation: partial.getObservation || null,
  };
}
