// Pure Physics Model — Snell's Law Refraction & Total Internal Reflection

export const OPTICAL_MEDIA = [
  { id: 'air', name: 'Air / Vacuum', n: 1.0, color: '#94A3B8' },
  { id: 'water', name: 'Water', n: 1.333, color: '#38BDF8' },
  { id: 'crown', name: 'Crown Glass', n: 1.52, color: '#5EEAD4' },
  { id: 'flint', name: 'Flint Glass', n: 1.66, color: '#818CF8' },
  { id: 'diamond', name: 'Diamond', n: 2.417, color: '#F472B6' },
];

export function computeSnellRefraction(n1, n2, incidentDeg) {
  const rad1 = (incidentDeg * Math.PI) / 180;
  const sinR = (n1 / Math.max(1e-6, n2)) * Math.sin(rad1);
  const isTIR = sinR > 1.0;
  const refractedDeg = isTIR ? null : (Math.asin(sinR) * 180) / Math.PI;
  const criticalDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  return {
    incidentDeg,
    refractedDeg,
    criticalDeg,
    isTIR,
  };
}

export function computeWaveSpeed(n = 1.0) {
  const safeN = Math.max(1.0, Number(n) || 1.0);
  // Returns speed in 10^8 m/s using c = 2.998 x 10^8 m/s
  return Number((2.998 / safeN).toFixed(3));
}
