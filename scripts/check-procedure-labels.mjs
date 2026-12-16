// Verifies that controlHint values and quoted UI control labels in procedure[].doThis
// exist in the corresponding experiment's UI source, data modules, or shared shell.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();

const EXPERIMENT_SOURCES = {
  'reflection-of-light': [
    'src/features/physics/reflection',
    'src/components/experiments/reflection/reflectionData.js',
    'src/learning/configs/reflectionConfig.js',
  ],
  'ohms-law': [
    'src/features/physics/ohms-law',
    'src/components/experiments/physics/ohmsData.js',
    'src/learning/configs/ohmsConfig.js',
  ],
  'simple-pendulum': [
    'src/features/physics/pendulum',
    'src/components/experiments/physics/pendulumData.js',
    'src/learning/configs/pendulumConfig.js',
  ],
  'projectile-motion': [
    'src/features/physics/projectile',
    'src/learning/configs/physicsConfigs.js',
  ],
  'refraction-of-light': [
    'src/features/physics/refraction',
    'src/learning/configs/physicsConfigs.js',
  ],
  'acids-and-bases': [
    'src/features/chemistry/acids-bases',
    'src/components/experiments/chemistry/acidsBasesData.js',
    'src/components/experiments/chemistry/AcidsBasesSortingChallenge.jsx',
    'src/learning/configs/chemistryConfigs.js',
  ],
  'reaction-rate': [
    'src/features/chemistry/reaction-rate',
    'src/components/experiments/chemistry/reactionRateData.js',
    'src/learning/configs/chemistryConfigs.js',
  ],
  'separation-of-mixtures': [
    'src/features/chemistry/separation',
    'src/learning/configs/chemistryConfigs.js',
  ],
  'physical-chemical-changes': [
    'src/features/chemistry/changes',
    'src/learning/configs/chemistryConfigs.js',
  ],
  'cell-explorer': [
    'src/features/biology/cell-explorer',
    'src/learning/configs/biologyConfigs.js',
  ],
  'virtual-microscope': [
    'src/features/biology/microscope',
    'src/learning/configs/biologyConfigs.js',
  ],
  'mitosis-stages': [
    'src/features/biology/mitosis',
    'src/learning/configs/biologyConfigs.js',
  ],
};

const SHARED_UI_FILES = [
  'src/learning/ExperimentShell.jsx',
  'src/learning/ProcedureBar/ProcedureBar.jsx',
  'src/learning/Brief/ExperimentBrief.jsx',
  'src/learning/PredictFirst/PredictFirstPrompt.jsx',
  'src/learning/GuidePanel/ExperimentGuidePanel.jsx',
  'src/learning/Quiz/ExperimentQuizPanel.jsx',
  'src/learning/LabNotebook/LabNotebookModal.jsx',
  'src/learning/CompletionReport/CompletionReportModal.jsx',
];

function collectFiles(entryPath) {
  const full = path.join(ROOT, entryPath);
  if (!fs.existsSync(full)) return [];
  const stat = fs.statSync(full);
  if (stat.isDirectory()) {
    return fs
      .readdirSync(full)
      .filter((f) => /\.(js|jsx|mjs)$/.test(f))
      .map((f) => path.join(full, f));
  }
  return [full];
}

function normalizeSource(text) {
  return text
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');
}

function stripProcedureBlocks(configText) {
  return configText.replace(/procedure\s*:\s*\[[\s\S]*?\n\s*\],?/g, '');
}

function decodeJsString(raw, quote) {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === quote || next === '\\') {
        out += next;
        i += 1;
        continue;
      }
    }
    out += raw[i];
  }
  return out;
}

function extractStringProp(block, propName) {
  const re = new RegExp(`${propName}\\s*:\\s*(['"])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`);
  const m = block.match(re);
  if (!m) return '';
  return decodeJsString(m[2], m[1]);
}

function extractProcedureConfigs(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const results = [];
  const configRe = /createExperimentConfig\(\{([\s\S]*?)\n\}\);/g;
  let cm;
  while ((cm = configRe.exec(text)) !== null) {
    const body = cm[1];
    const idMatch = body.match(/id\s*:\s*'([^']+)'/);
    if (!idMatch) continue;
    const experimentId = idMatch[1];

    const procMatch = body.match(/procedure\s*:\s*\[([\s\S]*?)\n\s*\],/);
    if (!procMatch) continue;

    const procBlock = procMatch[1];
    const steps = [];
    const stepRe = /\{([\s\S]*?)\},?(?=\s*(?:\{|$))/g;
    let sm;
    while ((sm = stepRe.exec(procBlock)) !== null) {
      const sBody = sm[1];
      const stepIdMatch = sBody.match(/id\s*:\s*(\d+)/);
      const doThis = extractStringProp(sBody, 'doThis');
      const controlHint = extractStringProp(sBody, 'controlHint');
      if (stepIdMatch && doThis) {
        steps.push({
          stepId: Number(stepIdMatch[1]),
          doThis,
          controlHint,
        });
      }
    }
    results.push({ experimentId, steps });
  }
  return results;
}

function extractQuotedLabels(doThis) {
  const labels = [];
  const re = /"([^"]+)"/g;
  let m;
  while ((m = re.exec(doThis)) !== null) {
    labels.push(m[1]);
  }
  return labels;
}

function labelExistsInCorpus(label, corpus) {
  const normLabel = label.replace(/\s+/g, ' ').trim();
  if (!normLabel) return true;
  if (corpus.includes(normLabel)) return true;

  // Allow numbered UI preset strings like "1. Overview" where JSX renders `{i + 1}. {pr.label}`
  const withoutNum = normLabel.replace(/^\d+\.\s*/, '');
  if (withoutNum !== normLabel && corpus.includes(withoutNum)) return true;

  // Allow dynamic template labels like "Run Transformation: Melting Ice Cube"
  // or "Step 1: Add Water & Stir" where prefix/pattern and payload both exist.
  if (normLabel.includes(':')) {
    const [prefix, ...rest] = normLabel.split(':');
    const suffix = rest.join(':').trim();
    const stepMatch = prefix.trim().match(/^Step\s+(\d+)$/);
    const prefixOk =
      corpus.includes(prefix.trim()) ||
      (stepMatch && corpus.includes('Step {') && corpus.includes(`stepNumber: ${stepMatch[1]}`));
    if (prefixOk && suffix && corpus.includes(suffix)) {
      return true;
    }
  }

  // Allow dynamic parenthetical readouts like "Jupiter (24.79)" or "Verify Sequence (4/4)"
  // only when the base label and the value/suffix both appear in source.
  const parenMatch = normLabel.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    const base = parenMatch[1].trim();
    const inner = parenMatch[2].trim();
    if (corpus.includes(base)) {
      if (corpus.includes(inner)) return true;
      const fracMatch = inner.match(/^\d+(\/\d+)$/);
      if (fracMatch && corpus.includes(`${fracMatch[1]})`)) return true;
    }
  }

  // Allow shorthand slash variants like "Front View / Top View"
  if (normLabel.includes('/')) {
    const slashParts = normLabel.split('/').map((p) => p.trim()).filter(Boolean);
    if (slashParts.length >= 2 && slashParts.every((part) => corpus.includes(part))) {
      return true;
    }
  }

  return false;
}

const configFiles = fs
  .readdirSync(path.join(ROOT, 'src/learning/configs'))
  .filter((f) => f.endsWith('.js') && f !== 'index.js')
  .map((f) => path.join(ROOT, 'src/learning/configs', f));

const sharedCorpus = normalizeSource(
  SHARED_UI_FILES.flatMap((p) => collectFiles(p))
    .map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n')
);

const parsedConfigs = configFiles.flatMap((cf) => extractProcedureConfigs(cf));
assert.equal(
  parsedConfigs.length,
  Object.keys(EXPERIMENT_SOURCES).length,
  `Expected ${Object.keys(EXPERIMENT_SOURCES).length} experiment configs, found ${parsedConfigs.length}`
);

const failures = [];
let checkedLabelsCount = 0;

for (const { experimentId, steps } of parsedConfigs) {
  const sourceEntries = EXPERIMENT_SOURCES[experimentId];
  assert.ok(sourceEntries, `Missing source mapping for ${experimentId}`);

  const localFiles = sourceEntries.flatMap((entry) => collectFiles(entry));
  const localCorpus = normalizeSource(
    localFiles
      .map((f) => {
        const raw = fs.readFileSync(f, 'utf8');
        return f.includes(`${path.sep}configs${path.sep}`) ? stripProcedureBlocks(raw) : raw;
      })
      .join('\n')
  );
  const fullCorpus = `${localCorpus}\n${sharedCorpus}`;

  assert.ok(steps.length >= 5, `${experimentId}: expected at least 5 procedure steps, got ${steps.length}`);

  for (const step of steps) {
    const candidates = new Set(extractQuotedLabels(step.doThis));
    if (step.controlHint) candidates.add(step.controlHint);

    for (const label of candidates) {
      checkedLabelsCount += 1;
      if (!labelExistsInCorpus(label, fullCorpus)) {
        failures.push({
          experimentId,
          stepId: step.stepId,
          label,
          doThis: step.doThis,
        });
      }
    }
  }
}

if (failures.length > 0) {
  console.error('\n[check-procedure-labels] Missing UI labels referenced in procedure steps:');
  for (const f of failures) {
    console.error(`  - ${f.experimentId} step ${f.stepId}: "${f.label}" (from: ${f.doThis})`);
  }
  process.exit(1);
}

console.log(
  `[check-procedure-labels] PASSED: verified ${checkedLabelsCount} procedure control labels across ${parsedConfigs.length} experiments.`
);
