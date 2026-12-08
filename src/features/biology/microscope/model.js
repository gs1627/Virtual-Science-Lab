// Pure Biology Model — Compound Virtual Microscope

export const EYEPIECE_MAGNIFICATION = 10;

export const OBJECTIVES = [
  { id: '4x', power: 4, label: '4× Scanning', targetFocus: 42 },
  { id: '10x', power: 10, label: '10× Low Power', targetFocus: 58 },
  { id: '40x', power: 40, label: '40× High Power', targetFocus: 76 },
];

export const SLIDE_SPECIMENS = [
  {
    id: 'onion',
    name: 'Onion Epidermis',
    subtitle: 'Plant tissue • Cell walls & nuclei visible',
    accent: '#86EFAC',
    summary: 'Brick-like rectangular plant cells packed tightly with distinct cell walls and stained nuclei.',
  },
  {
    id: 'cheek',
    name: 'Human Cheek Cells',
    subtitle: 'Animal epithelial smear • Irregular flexible membranes',
    accent: '#FB7185',
    summary: 'Irregular, rounded animal cells lacking rigid cell walls, with prominent central stained nuclei.',
  },
  {
    id: 'pond',
    name: 'Pond Water Microbes',
    subtitle: 'Live paramecia & algae • Motile microorganisms',
    accent: '#2DD4BF',
    summary: 'Motile ciliated microorganisms swimming alongside green filamentous algae.',
  },
];

export function computeTotalMagnification(objectivePower = 4, eyepiecePower = EYEPIECE_MAGNIFICATION) {
  return Number(objectivePower) * Number(eyepiecePower);
}

/**
 * Combines coarse (0..100) and fine (-10..+10) knobs against the objective's target focal plane.
 * Returns error in [0..100] and CSS blur px.
 */
export function computeFocusMetrics({ coarse = 42, fine = 0, objectivePower = 4 }) {
  const obj = OBJECTIVES.find((o) => o.power === objectivePower) || OBJECTIVES[0];
  const effectiveFocus = coarse + fine * 0.6;
  const error = Math.abs(effectiveFocus - obj.targetFocus);
  const isInFocus = error <= 4.5;
  const blurPx = isInFocus ? 0 : Math.min(12, Number(((error - 4.5) * 0.32).toFixed(2)));
  return {
    targetFocus: obj.targetFocus,
    effectiveFocus,
    error,
    blurPx,
    isInFocus,
  };
}
