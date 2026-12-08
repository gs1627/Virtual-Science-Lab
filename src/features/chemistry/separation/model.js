// Pure Chemistry Model — Step-locked Separation of Sand & Salt Mixture

export const SEPARATION_STEPS = [
  {
    id: 'dissolve',
    stepNumber: 1,
    title: 'Add Water & Stir',
    subtitle: 'Dissolve soluble NaCl; insoluble sand settles.',
    requiredStage: 'initial',
    completedStage: 'dissolved',
  },
  {
    id: 'filter',
    stepNumber: 2,
    title: 'Gravity Filtration',
    subtitle: 'Funnel + filter paper catches sand residue; clear brine drips into flask.',
    requiredStage: 'dissolved',
    completedStage: 'filtered',
  },
  {
    id: 'evaporate',
    stepNumber: 3,
    title: 'Heat & Evaporate',
    subtitle: 'Boil off water vapor to grow pure crystalline NaCl.',
    requiredStage: 'filtered',
    completedStage: 'evaporated',
  },
];

export function canPerformSeparationStep(currentStage, targetStep) {
  if (targetStep === 'dissolve') {
    return currentStage === 'initial'
      ? { allowed: true, reason: 'Ready to stir water into the sand + salt mixture.' }
      : { allowed: false, reason: 'Mixture has already been dissolved.' };
  }
  if (targetStep === 'filter') {
    if (currentStage === 'initial') {
      return { allowed: false, reason: 'Step locked: add water and stir to dissolve the salt first!' };
    }
    return currentStage === 'dissolved'
      ? { allowed: true, reason: 'Ready to pour mixture through the filter funnel.' }
      : { allowed: false, reason: 'Filtration already completed.' };
  }
  if (targetStep === 'evaporate') {
    if (currentStage === 'initial' || currentStage === 'dissolved') {
      return { allowed: false, reason: 'Step locked: filter out the insoluble sand before evaporating!' };
    }
    return currentStage === 'filtered'
      ? { allowed: true, reason: 'Ready to heat the clear saltwater filtrate.' }
      : { allowed: false, reason: 'Evaporation already completed.' };
  }
  return { allowed: false, reason: 'Unknown separation step.' };
}

export function getStageProgressIndex(stage) {
  switch (stage) {
    case 'initial':
      return 0;
    case 'stirring':
    case 'dissolved':
      return 1;
    case 'filtering':
    case 'filtered':
      return 2;
    case 'heating':
    case 'evaporated':
      return 3;
    default:
      return 0;
  }
}
