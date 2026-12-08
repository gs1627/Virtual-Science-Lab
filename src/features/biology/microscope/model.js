// Pure Biology Model — Compound Virtual Microscope Optics & Safeguards

export const EYEPIECE_MAGNIFICATION = 10;
export const BASE_FOV_AT_4X_UM = 4500; // 4.5 mm (4500 µm) at 40x total

export const OBJECTIVES = [
  { id: '4x', power: 4, label: '4× Scanning', targetFocus: 42, dofTolerance: 6.0, scaleBarUm: 500 },
  { id: '10x', power: 10, label: '10× Low Power', targetFocus: 58, dofTolerance: 3.6, scaleBarUm: 200 },
  { id: '40x', power: 40, label: '40× High Power', targetFocus: 76, dofTolerance: 1.8, scaleBarUm: 50 },
];

export const MICROSCOPE_PARTS = [
  {
    id: 'eyepiece',
    name: 'Ocular Eyepiece (10×)',
    position: [0, 2.95, 0.42],
    desc: 'Contains the 10× ocular lens you look through; multiplies objective power for total magnification.',
  },
  {
    id: 'objective',
    name: 'Objective Lenses (4×/10×/40×)',
    position: [0.22, 1.65, 0.25],
    desc: 'Revolving nosepiece lenses that set primary magnification and shallow high-power depth of field.',
  },
  {
    id: 'stage',
    name: 'Mechanical Stage & Slide Clips',
    position: [0.68, 1.08, 0.2],
    desc: 'Holds the glass slide and translates X/Y smoothly to center specimens under the light cone.',
  },
  {
    id: 'knobs',
    name: 'Coarse & Fine Focus Knobs',
    position: [0.24, 0.95, -0.7],
    desc: 'Raises/lowers the stage toward the focal plane. Use Fine Focus only at 40× to avoid hitting the slide.',
  },
  {
    id: 'diaphragm',
    name: 'Iris Diaphragm',
    position: [0.25, 0.72, 0.18],
    desc: 'Controls condenser aperture cone to balance image contrast vs. brightness.',
  },
  {
    id: 'light',
    name: 'Illuminator / Mirror',
    position: [0.25, 0.28, 0.18],
    desc: 'Directs transmitted light upward through the specimen slide and condenser.',
  },
];

export const SLIDE_SPECIMENS = [
  {
    id: 'onion',
    name: 'Onion Epidermis (Iodine)',
    subtitle: 'Plant tissue • Cell walls, nuclei & nucleoli (iodine amber stain)',
    accent: '#EAB308',
    summary: 'Brick-like rectangular plant cells with iodine-stained yellow-brown cell walls, distinct nuclei, and nucleoli.',
  },
  {
    id: 'cheek',
    name: 'Human Cheek Cells (Methylene Blue)',
    subtitle: 'Animal epithelial smear • Irregular flat cells & nuclei',
    accent: '#38BDF8',
    summary: 'Flat, irregular overlapping epithelial cells tinted with methylene blue around dense central nuclei.',
  },
  {
    id: 'pond',
    name: 'Pond Water (Live Culture)',
    subtitle: 'Paramecium, Amoeba, Euglena & Volvox • Motile organisms',
    accent: '#2DD4BF',
    summary: 'Ciliated Paramecium, morphing Amoeba, flagellated green Euglena, and drifting algae.',
  },
];

export function computeTotalMagnification(objectivePower = 4, eyepiecePower = EYEPIECE_MAGNIFICATION) {
  return Number(objectivePower) * Number(eyepiecePower);
}

/**
 * Field-of-view diameter scales inversely with objective magnification (FOV ~ 1 / mag).
 */
export function computeFovMicrons(objectivePower = 4) {
  return Math.round(BASE_FOV_AT_4X_UM * (4 / Math.max(1, Number(objectivePower))));
}

/**
 * Optical sharpness across multiple focal planes (coarse + fine) + 40x coarse-focus slide safeguard.
 */
export function computeFocusMetrics({ coarse = 42, fine = 0, objectivePower = 4 }) {
  const obj = OBJECTIVES.find((o) => o.power === objectivePower) || OBJECTIVES[0];
  const effectiveFocus = coarse + fine * 0.55;
  const error = Math.abs(effectiveFocus - obj.targetFocus);
  const secondaryPlaneError = Math.abs(effectiveFocus - (obj.targetFocus - 7.5));
  const isInFocus = error <= obj.dofTolerance;
  const blurMultiplier = objectivePower === 40 ? 0.55 : objectivePower === 10 ? 0.38 : 0.26;
  const blurPx = isInFocus
    ? 0
    : Math.min(14, Number(((error - obj.dofTolerance) * blurMultiplier).toFixed(2)));
  const secondaryBlurPx =
    secondaryPlaneError <= obj.dofTolerance * 1.25
      ? 0
      : Math.min(12, Number(((secondaryPlaneError - obj.dofTolerance) * blurMultiplier).toFixed(2)));

  return {
    targetFocus: obj.targetFocus,
    dofTolerance: obj.dofTolerance,
    scaleBarUm: obj.scaleBarUm,
    effectiveFocus,
    error,
    blurPx,
    secondaryBlurPx,
    isInFocus,
    nearSlideLimit40x: objectivePower === 40 && coarse > 82,
  };
}
