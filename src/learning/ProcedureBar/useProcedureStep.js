import { useState, useCallback, useMemo } from 'react';

export function useProcedureStep({
  procedure = [],
  controlledStep,
  onStepChange,
  controlledMode,
  onModeChange,
  autoCompletedSteps = [],
} = {}) {
  const [internalStep, setInternalStep] = useState(1);
  const [internalMode, setInternalMode] = useState('guided');
  const [manualDoneSteps, setManualDoneSteps] = useState([]);

  const totalSteps = Math.max(1, procedure.length);
  const rawStep = controlledStep !== undefined ? controlledStep : internalStep;
  const currentStep = Math.max(1, Math.min(totalSteps, rawStep));
  const mode = controlledMode !== undefined ? controlledMode : internalMode;

  const setCurrentStep = useCallback(
    (next) => {
      const clamped = Math.max(1, Math.min(totalSteps, next));
      if (onStepChange) {
        onStepChange(clamped);
      } else {
        setInternalStep(clamped);
      }
    },
    [onStepChange, totalSteps]
  );

  const setMode = useCallback(
    (nextMode) => {
      if (onModeChange) {
        onModeChange(nextMode);
      } else {
        setInternalMode(nextMode);
      }
    },
    [onModeChange]
  );

  const completedStepIds = useMemo(() => {
    const set = new Set([...manualDoneSteps, ...autoCompletedSteps]);
    return Array.from(set);
  }, [manualDoneSteps, autoCompletedSteps]);

  const markStepDone = useCallback((stepId) => {
    setManualDoneSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  }, []);

  const clearStepProgress = useCallback(() => {
    setManualDoneSteps([]);
    setCurrentStep(1);
  }, [setCurrentStep]);

  const currentStepData = procedure[currentStep - 1] || null;
  const activeControlHint = mode === 'guided' ? currentStepData?.controlHint || '' : '';

  const isStepDone = useCallback(
    (stepId) => completedStepIds.includes(stepId),
    [completedStepIds]
  );

  return {
    currentStep,
    setCurrentStep,
    totalSteps,
    mode,
    setMode,
    completedStepIds,
    isStepDone,
    markStepDone,
    clearStepProgress,
    currentStepData,
    activeControlHint,
  };
}
