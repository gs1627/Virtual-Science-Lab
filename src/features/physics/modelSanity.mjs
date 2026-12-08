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
