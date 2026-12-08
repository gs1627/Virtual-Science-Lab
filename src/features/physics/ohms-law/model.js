// Pure Physics Model — Ohm's Law (V = I * R)

export function computeOhmsState({ voltage = 10, resistance = 10, isSwitchClosed = true }) {
  const safeR = Math.max(1, Number(resistance) || 1);
  const safeV = Math.max(0, Number(voltage) || 0);
  const current = isSwitchClosed ? safeV / safeR : 0;
  const powerWatts = safeV * current;
  const milliamps = current * 1000;

  // Normalized visual mappings for 3D charge beads & bulb glow
  const beadSpeed = isSwitchClosed ? Math.min(3.5, 0.25 + current * 0.45) : 0;
  const activeBeadFraction = isSwitchClosed ? Math.min(1, 0.35 + (safeV / 20) * 0.65) : 0.25;
  const bulbIntensity = isSwitchClosed ? Math.min(2.4, Math.sqrt(powerWatts) * 0.35) : 0;

  return {
    voltage: safeV,
    resistance: safeR,
    isSwitchClosed: Boolean(isSwitchClosed),
    current,
    milliamps,
    powerWatts,
    beadSpeed,
    activeBeadFraction,
    bulbIntensity,
  };
}

export function buildOhmsIVCurve(resistance = 10, maxVoltage = 20, step = 2) {
  const safeR = Math.max(1, Number(resistance) || 1);
  const points = [];
  for (let v = 0; v <= maxVoltage; v += step) {
    points.push({
      voltage: v,
      current: Number((v / safeR).toFixed(3)),
    });
  }
  return points;
}

export function computeOhmsMicroMetrics({ current = 0, powerWatts = 0, isSwitchClosed = true }) {
  const activeI = isSwitchClosed ? Math.max(0, Number(current) || 0) : 0;
  const activeP = isSwitchClosed ? Math.max(0, Number(powerWatts) || 0) : 0;
  const driftSpeedFactor = Math.min(4.0, activeI * 0.65);
  const latticeVibration = isSwitchClosed ? Math.min(1.0, 0.06 + Math.sqrt(activeP) * 0.14) : 0.04;
  const resistorTempC = Math.round(22 + Math.min(220, activeP * 2.4));

  return {
    driftSpeedFactor: Number(driftSpeedFactor.toFixed(3)),
    latticeVibration: Number(latticeVibration.toFixed(3)),
    resistorTempC,
  };
}
