// Pure Physics Model — Projectile Motion (Analytic Kinematics)

export function computeProjectileMetrics({
  speed = 18,
  angleDeg = 45,
  launchHeight = 0,
  gravity = 9.8,
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = speed * Math.cos(rad);
  const vy = speed * Math.sin(rad);
  const g = Math.max(0.1, gravity);

  const timeToPeak = vy / g;
  const maxHeight = launchHeight + (vy * vy) / (2 * g);
  const totalTime = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, launchHeight))) / g;
  const range = vx * totalTime;

  return {
    vx,
    vy,
    timeToPeak,
    maxHeight,
    totalTime,
    range,
  };
}

export function sampleProjectilePosition({ speed, angleDeg, launchHeight = 0, gravity = 9.8, t }) {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = speed * Math.cos(rad);
  const vy = speed * Math.sin(rad);
  return {
    x: vx * t,
    y: Math.max(0, launchHeight + vy * t - 0.5 * gravity * t * t),
  };
}
