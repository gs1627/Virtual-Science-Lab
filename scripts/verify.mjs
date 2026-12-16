import { execSync } from 'node:child_process';

const steps = [
  { name: 'Lint (oxlint)', cmd: 'npm run lint' },
  { name: 'Model Sanity Checks', cmd: 'node src/features/physics/modelSanity.mjs' },
  { name: 'Procedure Label Checks', cmd: 'node scripts/check-procedure-labels.mjs' },
  { name: 'Production Build (vite build)', cmd: 'npm run build' },
  { name: 'Release Checks (check:release)', cmd: 'npm run check:release' },
];

for (const step of steps) {
  console.log(`\n=== [verify] Running: ${step.name} ===`);
  try {
    execSync(step.cmd, { stdio: 'inherit' });
  } catch {
    console.error(`\n[verify] FAILED at step: ${step.name}`);
    process.exit(1);
  }
}

console.log('\n[verify] ALL VERIFICATION STEPS PASSED');
