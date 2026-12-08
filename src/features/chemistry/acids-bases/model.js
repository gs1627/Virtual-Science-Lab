import { PH_SCALE_COLORS } from '../../../components/experiments/chemistry/acidsBasesData.js';

export function phToUniversalColor(ph) {
  const clamped = Math.max(0, Math.min(14, Math.round(Number(ph))));
  const match = PH_SCALE_COLORS.find((item) => item.ph === clamped);
  return match ? match.color : '#10B981';
}

export function getSolutionCategory(ph) {
  const val = Number(ph);
  if (val < 6.8) return 'acidic';
  if (val > 7.2) return 'basic';
  return 'neutral';
}

export function evaluateLitmusTest(solution, litmusType) {
  const isRed = litmusType === 'red';
  const result = isRed ? solution.redLitmusResult : solution.blueLitmusResult;
  const changed = isRed ? result === 'blue' : result === 'red';
  return {
    litmusType,
    resultColor: result,
    hexColor: result === 'blue' ? '#3B82F6' : '#EF4444',
    changed,
  };
}
