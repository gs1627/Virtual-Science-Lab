import { calculateRateMultiplier } from '../../../components/experiments/chemistry/reactionRateData.js';

export { calculateRateMultiplier };

/**
 * Kinetic molecular theory: RMS molecular speed scales with sqrt(Kelvin temperature).
 */
export function computeParticleSpeedFactor(tempC = 20) {
  const kelvin = Math.max(200, Number(tempC) + 273.15);
  const refKelvin = 293.15; // 20 C
  return Math.sqrt(kelvin / refKelvin);
}

export function stepReactionVessel(vessel, dt) {
  if (!vessel.isRunning || vessel.isCompleted) return vessel;
  const nextT = vessel.elapsedTime + dt;
  const k = calculateRateMultiplier(vessel) / 16;
  const nextVol = Math.min(100, 100 * (1 - Math.exp(-k * nextT)));
  const completed = nextVol >= 99.5;
  return {
    ...vessel,
    elapsedTime: nextT,
    gasVolume: nextVol,
    isRunning: !completed,
    isCompleted: completed,
  };
}

export function buildRateCurvePoints(vesselA, vesselB) {
  const kA = calculateRateMultiplier(vesselA) / 16;
  const kB = calculateRateMultiplier(vesselB) / 16;
  const pts = [];
  for (let t = 0; t <= 20; t += 2) {
    pts.push({
      time: `${t}s`,
      flaskA: Number((100 * (1 - Math.exp(-kA * t))).toFixed(1)),
      flaskB: Number((100 * (1 - Math.exp(-kB * t))).toFixed(1)),
    });
  }
  return pts;
}
