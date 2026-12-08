// Pure Physics Model — Simple Pendulum (Exact ODE + Small-Angle Benchmark)

export const PLANET_GRAVITIES = {
  earth: { id: 'earth', name: 'Earth (Standard)', value: 9.8, unit: '9.80 m/s²', accent: '#F6B73C' },
  moon: { id: 'moon', name: 'Moon', value: 1.62, unit: '1.62 m/s²', accent: '#9FB0CC' },
  mars: { id: 'mars', name: 'Mars', value: 3.72, unit: '3.72 m/s²', accent: '#FB7185' },
  jupiter: { id: 'jupiter', name: 'Jupiter', value: 24.79, unit: '24.79 m/s²', accent: '#FBBF24' },
};

export function smallAnglePeriod(lengthMeters, g = 9.8) {
  if (lengthMeters <= 0 || g <= 0) return 0;
  return 2 * Math.PI * Math.sqrt(lengthMeters / g);
}

/**
 * Second-order series correction: T_exact ≈ T0 * (1 + theta0^2 / 16)
 */
export function largeAnglePeriodApprox(lengthMeters, g = 9.8, initialAngleDeg = 15) {
  const t0 = smallAnglePeriod(lengthMeters, g);
  const theta0 = (initialAngleDeg * Math.PI) / 180;
  return t0 * (1 + (theta0 * theta0) / 16);
}

/**
 * RK4 integration step for nonlinear pendulum ODE: d²θ/dt² = -(g / L) * sin(θ)
 */
export function stepPendulumRK4(thetaRad, omegaRadPerSec, lengthMeters, g, dt) {
  const k = g / Math.max(0.05, lengthMeters);

  const a1 = -k * Math.sin(thetaRad);
  const v1 = omegaRadPerSec;

  const th2 = thetaRad + 0.5 * dt * v1;
  const v2 = omegaRadPerSec + 0.5 * dt * a1;
  const a2 = -k * Math.sin(th2);

  const th3 = thetaRad + 0.5 * dt * v2;
  const v3 = omegaRadPerSec + 0.5 * dt * a2;
  const a3 = -k * Math.sin(th3);

  const th4 = thetaRad + dt * v3;
  const v4 = omegaRadPerSec + dt * a3;
  const a4 = -k * Math.sin(th4);

  const nextTheta = thetaRad + (dt / 6) * (v1 + 2 * v2 + 2 * v3 + v4);
  const nextOmega = omegaRadPerSec + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);

  return { theta: nextTheta, omega: nextOmega };
}

export function buildPeriodLengthCurve(g = 9.8) {
  const points = [];
  for (let cm = 10; cm <= 100; cm += 10) {
    points.push({
      lengthCm: cm,
      period: Number(smallAnglePeriod(cm / 100, g).toFixed(3)),
    });
  }
  return points;
}

export function computePendulumEnergy({
  thetaRad = 0,
  omegaRadPerSec = 0,
  lengthMeters = 0.5,
  g = 9.8,
  massKg = 1.0,
}) {
  const h = Math.max(0, lengthMeters * (1 - Math.cos(thetaRad)));
  const speed = lengthMeters * omegaRadPerSec;
  const pe = massKg * g * h;
  const ke = 0.5 * massKg * speed * speed;
  const total = Math.max(1e-6, pe + ke);

  return {
    ke: Number(ke.toFixed(4)),
    pe: Number(pe.toFixed(4)),
    total: Number((pe + ke).toFixed(4)),
    kePct: Math.round((ke / total) * 100),
    pePct: Math.round((pe / total) * 100),
  };
}
