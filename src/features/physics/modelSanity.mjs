// Sanity checks for Phase 3 Physics models (run via `node src/features/physics/modelSanity.mjs`)
import assert from 'node:assert/strict';
import { computeReflectionVectors, isReflectionTargetHit } from './reflection/model.js';
import { computeOhmsState } from './ohms-law/model.js';
import { smallAnglePeriod, largeAnglePeriodApprox, stepPendulumRK4 } from './pendulum/model.js';
import { computeSnellRefraction } from './refraction/model.js';
import { computeProjectileMetrics } from './projectile/model.js';

// 1. Reflection: theta_i === theta_r and target hit at 55 deg
const refl = computeReflectionVectors(37);
assert.equal(refl.incidentAngle, 37);
assert.equal(refl.reflectedAngle, 37);
assert.equal(refl.deviationAngle, 106);
assert.equal(isReflectionTargetHit(55, 55, true), true);
assert.equal(isReflectionTargetHit(55, 55, false), false);

// 2. Ohm's Law: V = I * R
const ohms1 = computeOhmsState({ voltage: 10, resistance: 5, isSwitchClosed: true });
assert.equal(ohms1.current, 2);
assert.equal(ohms1.powerWatts, 20);
const ohmsOpen = computeOhmsState({ voltage: 10, resistance: 5, isSwitchClosed: false });
assert.equal(ohmsOpen.current, 0);

// 3. Simple Pendulum: T = 2*pi*sqrt(L/g) for small angles, longer for large angles via RK4
const t1m = smallAnglePeriod(1.0, 9.8);
assert.ok(Math.abs(t1m - 2.007) < 0.01, `Expected ~2.007s, got ${t1m}`);
const t50cm = smallAnglePeriod(0.5, 9.8);
assert.ok(Math.abs(t50cm - 1.419) < 0.01, `Expected ~1.419s, got ${t50cm}`);
assert.ok(largeAnglePeriodApprox(1.0, 9.8, 45) > t1m);

let theta = (15 * Math.PI) / 180;
let omega = 0;
const dt = 0.005;
for (let t = 0; t < t1m / 2; t += dt) {
  const next = stepPendulumRK4(theta, omega, 1.0, 9.8, dt);
  theta = next.theta;
  omega = next.omega;
}
assert.ok(theta < -0.2, `Expected bob near opposite extreme (~ -0.26 rad), got ${theta}`);

// 4. Refraction: Snell's Law & TIR
const airToWater = computeSnellRefraction(1.0, 1.333, 30);
assert.equal(airToWater.isTIR, false);
assert.ok(Math.abs(airToWater.refractedDeg - 22.02) < 0.1);
const waterToAirTIR = computeSnellRefraction(1.333, 1.0, 60);
assert.equal(waterToAirTIR.isTIR, true);

// 5. Projectile: range at 45 deg = v^2 / g
const proj = computeProjectileMetrics({ speed: 20, angleDeg: 45, launchHeight: 0, gravity: 9.8 });
assert.ok(Math.abs(proj.range - (400 / 9.8)) < 0.05, `Expected ~40.82m, got ${proj.range}`);

console.log('ALL PHYSICS MODEL SANITY CHECKS PASSED');

// 6. Chemistry: Acids & Bases pH -> indicator color mapping
import { phToUniversalColor, getSolutionCategory } from '../chemistry/acids-bases/model.js';
import { calculateRateMultiplier, computeParticleSpeedFactor } from '../chemistry/reaction-rate/model.js';
import { canPerformSeparationStep } from '../chemistry/separation/model.js';
import { evaluateChangeClassification } from '../chemistry/changes/model.js';
import { getOrganellesForCellType } from '../biology/cell-explorer/model.js';
import { computeTotalMagnification, computeFovMicrons, computeFocusMetrics } from '../biology/microscope/model.js';
import { getMitosisStageFromTimeline, checkMitosisOrder } from '../biology/mitosis/model.js';

assert.equal(phToUniversalColor(1), '#DC2626');
assert.equal(phToUniversalColor(7), '#10B981');
assert.equal(phToUniversalColor(14), '#581C87');
assert.equal(getSolutionCategory(2.2), 'acidic');
assert.equal(getSolutionCategory(7.0), 'neutral');
assert.equal(getSolutionCategory(10.0), 'basic');

// 7. Chemistry: Reaction Rate increases with T and concentration; particle speed ~ sqrt(T_K)
const rateLow = calculateRateMultiplier({ temperature: 20, concentration: 1.0, surfaceArea: 'lumps', hasCatalyst: false });
const rateWarm = calculateRateMultiplier({ temperature: 50, concentration: 1.0, surfaceArea: 'lumps', hasCatalyst: false });
const rateConc = calculateRateMultiplier({ temperature: 20, concentration: 2.5, surfaceArea: 'lumps', hasCatalyst: false });
assert.ok(rateWarm > rateLow * 4, 'Higher temperature must significantly raise rate');
assert.ok(rateConc > rateLow * 2, 'Higher concentration must raise rate');
const v20 = computeParticleSpeedFactor(20);
const v100 = computeParticleSpeedFactor(100);
assert.ok(Math.abs(v100 / v20 - Math.sqrt(373.15 / 293.15)) < 1e-6);

console.log('ALL CHEMISTRY GROUP A SANITY CHECKS PASSED');

// 8. Biology: Cell Explorer plant vs animal organelles (plus lysosomes/centrioles/smooth ER)
const plantList = getOrganellesForCellType('plant');
const animalList = getOrganellesForCellType('animal');
const plantOrgs = plantList.map((o) => o.id);
const animalOrgs = animalList.map((o) => o.id);
assert.ok(plantOrgs.includes('chloroplast') && plantOrgs.includes('cell-wall') && plantOrgs.includes('vacuole'));
assert.ok(!plantOrgs.includes('lysosome') && !plantOrgs.includes('centriole'));
assert.ok(!animalOrgs.includes('chloroplast') && !animalOrgs.includes('cell-wall'));
assert.ok(animalOrgs.includes('lysosome') && animalOrgs.includes('centriole'));
assert.ok(animalOrgs.includes('nucleus') && animalOrgs.includes('mitochondria') && animalOrgs.includes('smooth-er'));
assert.ok(plantList.every((o) => Boolean(o.sizeMicrons)));

// 9. Biology: Virtual Microscope magnification, FOV ~ 1/mag, shallow 40x DOF & safeguard
assert.equal(computeTotalMagnification(4), 40);
assert.equal(computeTotalMagnification(10), 100);
assert.equal(computeTotalMagnification(40), 400);
assert.equal(computeFovMicrons(4), 4500);
assert.equal(computeFovMicrons(10), 1800);
assert.equal(computeFovMicrons(40), 450);
const sharp4x = computeFocusMetrics({ coarse: 42, fine: 0, objectivePower: 4 });
const sharp40x = computeFocusMetrics({ coarse: 76, fine: 0, objectivePower: 40 });
assert.equal(sharp4x.isInFocus, true);
assert.equal(sharp4x.blurPx, 0);
assert.ok(sharp40x.dofTolerance < sharp4x.dofTolerance, '40x must have shallower depth of field');
const unsafe40x = computeFocusMetrics({ coarse: 88, fine: 0, objectivePower: 40 });
assert.equal(unsafe40x.nearSlideLimit40x, true);
const blurry4x = computeFocusMetrics({ coarse: 10, fine: 0, objectivePower: 4 });
assert.equal(blurry4x.isInFocus, false);
assert.ok(blurry4x.blurPx > 2);

console.log('ALL BIOLOGY GROUP B SANITY CHECKS PASSED');

// 10. Chemistry Group C: Step-locked Separation & Physical/Chemical Classification
assert.equal(canPerformSeparationStep('initial', 'filter').allowed, false);
assert.equal(canPerformSeparationStep('initial', 'evaporate').allowed, false);
assert.equal(canPerformSeparationStep('initial', 'dissolve').allowed, true);
assert.equal(canPerformSeparationStep('dissolved', 'filter').allowed, true);
assert.equal(canPerformSeparationStep('dissolved', 'evaporate').allowed, false);
assert.equal(canPerformSeparationStep('filtered', 'evaporate').allowed, true);

assert.equal(evaluateChangeClassification('melting-ice', 'physical').correct, true);
assert.equal(evaluateChangeClassification('dissolving-sugar', 'physical').correct, true);
assert.equal(evaluateChangeClassification('rusting-nail', 'chemical').correct, true);
assert.equal(evaluateChangeClassification('burning-paper', 'chemical').correct, true);
assert.equal(evaluateChangeClassification('burning-paper', 'physical').correct, false);

console.log('ALL CHEMISTRY GROUP C SANITY CHECKS PASSED');

// 11. Biology Group D: Mitosis timeline stage mapping & PMAT ordering challenge
assert.equal(getMitosisStageFromTimeline(10).stage.id, 'prophase');
assert.equal(getMitosisStageFromTimeline(40).stage.id, 'metaphase');
assert.equal(getMitosisStageFromTimeline(62).stage.id, 'anaphase');
assert.equal(getMitosisStageFromTimeline(90).stage.id, 'telophase');
assert.ok(getMitosisStageFromTimeline(90).pinch > 0.5);
assert.ok(getMitosisStageFromTimeline(40).separation === 0);
assert.ok(getMitosisStageFromTimeline(75).separation > 0.5);
assert.equal(checkMitosisOrder(['prophase', 'metaphase', 'anaphase', 'telophase']).correct, true);
assert.equal(checkMitosisOrder(['metaphase', 'prophase', 'anaphase', 'telophase']).correct, false);

console.log('ALL BIOLOGY GROUP D SANITY CHECKS PASSED');
