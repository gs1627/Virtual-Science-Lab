// Pure Physics Model — Reflection of Light (theta_i = theta_r)

export function clampIncidentAngle(angleDeg) {
  return Math.max(0, Math.min(85, Math.round(angleDeg)));
}

export function computeReflectionVectors(angleDeg, rayLength = 5.2, originY = 0.1) {
  const clamped = clampIncidentAngle(angleDeg);
  const rad = (clamped * Math.PI) / 180;
  const incidentStart = [-rayLength * Math.sin(rad), originY + rayLength * Math.cos(rad), 0];
  const originPoint = [0, originY, 0];
  const reflectedEnd = [rayLength * Math.sin(rad), originY + rayLength * Math.cos(rad), 0];

  return {
    incidentAngle: clamped,
    reflectedAngle: clamped, // First Law: theta_i = theta_r
    deviationAngle: 180 - 2 * clamped,
    grazingAngle: 90 - clamped,
    incidentStart,
    originPoint,
    reflectedEnd,
  };
}

export function isReflectionTargetHit(angleDeg, targetAngle = 55, laserPower = true, tolerance = 1) {
  return Boolean(laserPower) && Math.abs(angleDeg - targetAngle) <= tolerance;
}
