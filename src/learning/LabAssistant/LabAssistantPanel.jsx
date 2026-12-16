import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Sparkles,
  Lightbulb,
  CheckCircle2,
  ArrowRight,
  BookMarked,
  Award,
  RotateCcw,
} from 'lucide-react';
import { reflectionConfig } from '../configs/reflectionConfig';

export default function LabAssistantPanel({
  config = reflectionConfig,
  currentStep,
  setCurrentStep,
  angle,
  laserPower = true,
  targetHit,
  preConceptAnswer,
  setPreConceptAnswer,
  predictionAnswer,
  setPredictionAnswer,
  quizAnswers = {},
  setQuizAnswers,
  quizCompleted,
  setQuizCompleted,
  onReset,
  onOpenGuide,
  onSelectTerm,
}) {
  const [hintIndex, setHintIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showPrinciple, setShowPrinciple] = useState(false);

  const [step4Answer, setStep4Answer] = useState(null);
  const [step7Answer, setStep7Answer] = useState(null);

  const steps = config.steps || [];
  const hintsMap = config.hints || {};
  const stepData = steps.find((s) => s.id === currentStep) || steps[0] || {};
  const hintsForStep = hintsMap[currentStep] || (stepData.hint ? [stepData.hint] : []);

  const observation = config.getObservation
    ? config.getObservation({ laserPower, targetHit, angle })
    : {
        type: 'info',
        title: stepData.title || 'Active Simulation',
        text: stepData.shortDesc || 'Interact with the laboratory controls to observe cause and effect.',
      };

  const handleQuizOption = (questionId, optionId) => {
    const updated = { ...quizAnswers, [questionId]: optionId };
    setQuizAnswers(updated);

    if (stepData.quizQuestions && Object.keys(updated).length === stepData.quizQuestions.length) {
      setQuizCompleted(true);
    }
  };

  const getQuizScore = () => {
    if (!stepData.quizQuestions) return 0;
    let score = 0;
    stepData.quizQuestions.forEach((q) => {
      const correctOption = q.options.find((o) => o.isCorrect);
      if (quizAnswers[q.id] === correctOption?.id) {
        score += 1;
      }
    });
    return score;
  };

  const renderStepOptions = (options, selectedVal, onPick, promptLabel) => (
    <div className="space-y-2 pt-1">
      <p className="font-bold text-xs" style={{ color: 'var(--aurora-text)' }}>
        {promptLabel}
      </p>
      {options.map((opt) => {
        const isSelected = selectedVal === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => onPick(opt.id)}
            className="w-full p-2.5 rounded-xl text-left transition-all border cursor-pointer"
            style={{
              backgroundColor: isSelected ? 'var(--aurora-surface-hover)' : 'var(--aurora-bg)',
              borderColor: isSelected
                ? opt.isCorrect
                  ? 'var(--sem-success)'
                  : 'var(--sem-danger)'
                : 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <div className="flex items-start gap-2">
              <span
                className="font-bold mt-0.5"
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}
              >
                {opt.id})
              </span>
              <div className="flex-1">
                <p className="leading-snug">{opt.text}</p>
                {isSelected && (
                  <p
                    className="mt-1 text-[11px] font-semibold"
                    style={{ color: opt.isCorrect ? 'var(--sem-success)' : 'var(--sem-danger)' }}
                  >
                    {opt.feedback}
                  </p>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="aurora-card flex flex-col h-full rounded-2xl overflow-hidden">
      {/* Panel Header */}
      <div
        className="p-4 border-b flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
          >
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold leading-tight" style={{ color: 'var(--aurora-text)' }}>
                Dr. Nova
              </h3>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--sem-success)' }} />
            </div>
            <p className="text-[11px] font-semibold" style={{ color: 'var(--accent-chemistry)' }}>
              Lab Assistant
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (onOpenGuide) {
              onOpenGuide();
            } else {
              setShowPrinciple(!showPrinciple);
            }
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer"
          style={{
            backgroundColor: 'var(--aurora-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--accent-physics)',
          }}
          title="Open scientific laws and everyday uses"
        >
          <BookMarked className="w-3.5 h-3.5" />
          <span>Laws &amp; Real Uses</span>
        </button>
      </div>

      {/* Collapsible Laws Card */}
      <AnimatePresence>
        {showPrinciple && (config.laws || []).length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-3.5 border-b text-xs overflow-hidden"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            {config.laws.map((law, i) => (
              <p key={i} className="leading-relaxed text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                <strong style={{ color: 'var(--aurora-text)' }}>{law.title}:</strong> {law.statement}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Assistant Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {/* Live Telemetry Observation */}
        <div
          className="p-3 rounded-xl border transition-all"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor:
              observation.type === 'warning'
                ? 'var(--sem-warning)'
                : observation.type === 'success'
                ? 'var(--sem-success)'
                : 'var(--accent-chemistry)',
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor:
                  observation.type === 'warning'
                    ? 'var(--sem-warning)'
                    : observation.type === 'success'
                    ? 'var(--sem-success)'
                    : 'var(--accent-chemistry)',
              }}
            />
            <span className="font-bold text-[11px] uppercase tracking-wider" style={{ color: 'var(--aurora-text)' }}>
              {observation.title}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
            {observation.text}
          </p>
        </div>

        {/* Assistant Speech Bubble */}
        <div className="flex items-start gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-physics)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          <div
            className="flex-1 p-3.5 rounded-2xl rounded-tl-sm border leading-relaxed space-y-2"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <div
              className="font-bold text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--accent-physics)' }}
            >
              {stepData.title}
            </div>

            {currentStep === 1 && (
              <p>
                Welcome to the 3D Optics Laboratory! Today we are tackling{' '}
                <strong>&quot;The Mystery of the Mirror&quot;</strong>. Orbit the 3D scene, examine
                the mirror apparatus, and verify the laws of reflection.
              </p>
            )}

            {currentStep === 2 && (
              <p>
                Before firing the laser, check your intuition: what happens when a ray of light
                strikes a flat plane mirror?
              </p>
            )}

            {currentStep === 3 && (
              <div className="space-y-1.5">
                <p>Rotate the 3D view to examine each part:</p>
                <ul className="list-disc list-inside space-y-1 text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  <li>
                    <button
                      onClick={() => onSelectTerm && onSelectTerm('normal-line')}
                      className="underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-physics)' }}
                    >
                      Normal (N):
                    </button>{' '}
                    Perpendicular (90°) reference line.
                  </li>
                  <li>
                    <button
                      onClick={() => onSelectTerm && onSelectTerm('point-of-incidence')}
                      className="underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-physics)' }}
                    >
                      Point O:
                    </button>{' '}
                    Point of incidence on the mirror surface.
                  </li>
                  <li>
                    <button
                      onClick={() => onSelectTerm && onSelectTerm('incident-ray')}
                      className="underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-chemistry)' }}
                    >
                      Incident Ray:
                    </button>{' '}
                    Incoming beam from laser to point O.
                  </li>
                  <li>
                    <button
                      onClick={() => onSelectTerm && onSelectTerm('reflected-ray')}
                      className="underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-biology)' }}
                    >
                      Reflected Ray:
                    </button>{' '}
                    Outgoing beam bouncing from point O.
                  </li>
                </ul>
              </div>
            )}

            {currentStep === 4 && (
              <div>
                <p className="font-bold">Prediction Challenge 1:</p>
                <p className="mt-1">
                  What happens to the reflected angle when the incident angle increases?
                </p>
                <p className="mt-1 font-semibold text-[11px]" style={{ color: 'var(--accent-chemistry)' }}>
                  Current Angle: ∠i = {angle}° → Reflected Angle: ∠r = {angle}°.
                </p>
              </div>
            )}

            {currentStep === 5 && (
              <div>
                <p>
                  🎯 <strong>Target Challenge:</strong> The sensor detector is stationed at{' '}
                  <strong>55°</strong> on the reflection side.
                </p>
                <p className="mt-1">
                  Adjust the angle slider until the reflected beam hits the target!
                </p>
                {targetHit ? (
                  <div
                    className="mt-2 p-2 rounded-lg border font-semibold flex items-center gap-1.5"
                    style={{
                      backgroundColor: 'var(--aurora-bg)',
                      borderColor: 'var(--sem-success)',
                      color: 'var(--sem-success)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Target Hit! Fantastic calibration!</span>
                  </div>
                ) : (
                  <p className="mt-1 font-medium text-[11px]" style={{ color: 'var(--accent-physics)' }}>
                    Current reflected angle is {angle}°. Calibrate to 55°!
                  </p>
                )}
              </div>
            )}

            {currentStep === 6 && (
              <div>
                <p className="font-bold">Prediction Challenge 2:</p>
                <p className="mt-1">
                  What happens when the incident ray strikes the mirror at 0° to the normal?
                </p>
              </div>
            )}

            {currentStep === 7 && (
              <div>
                <p className="font-bold">Prediction Challenge 3 (2nd Law):</p>
                <p className="mt-1">
                  Are the incident ray, reflected ray, and normal always in the same geometric plane?
                </p>
              </div>
            )}

            {currentStep === 8 && (
              <p>
                Consolidate your mastery with the final 3-question quiz below.
              </p>
            )}
          </div>
        </div>

        {currentStep === 2 &&
          stepData.options &&
          renderStepOptions(stepData.options, preConceptAnswer, setPreConceptAnswer, 'Choose the best answer:')}

        {currentStep === 4 &&
          stepData.options &&
          renderStepOptions(stepData.options, step4Answer, setStep4Answer, 'Select your prediction:')}

        {currentStep === 6 &&
          stepData.options &&
          renderStepOptions(stepData.options, predictionAnswer, setPredictionAnswer, 'Select your answer:')}

        {currentStep === 7 &&
          stepData.options &&
          renderStepOptions(stepData.options, step7Answer, setStep7Answer, 'Test the Coplanar Rule:')}

        {currentStep === 8 && stepData.quizQuestions && (
          <div className="space-y-4 pt-1">
            {stepData.quizQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-3 rounded-xl border space-y-2"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <p className="font-bold text-xs" style={{ color: 'var(--aurora-text)' }}>
                  {idx + 1}. {q.prompt}
                </p>

                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const isSelected = quizAnswers[q.id] === opt.id;
                    const showCorrectness = quizCompleted;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizOption(q.id, opt.id)}
                        className="w-full p-2 rounded-lg text-left text-[11px] transition-all border cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? 'var(--aurora-surface-hover)' : 'var(--aurora-bg)',
                          borderColor: isSelected
                            ? showCorrectness
                              ? opt.isCorrect
                                ? 'var(--sem-success)'
                                : 'var(--sem-danger)'
                              : 'var(--accent-physics)'
                            : 'var(--aurora-border)',
                          color: 'var(--aurora-text)',
                        }}
                      >
                        <span
                          className="font-bold mr-1.5"
                          style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text-muted)' }}
                        >
                          {opt.id.toUpperCase()})
                        </span>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>

                {quizCompleted && (
                  <p
                    className="text-[10px] pt-1 border-t italic"
                    style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
                  >
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}

            {quizCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-xl border text-center space-y-2"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--sem-success)',
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center mx-auto"
                  style={{ backgroundColor: 'var(--sem-success)', color: '#070B14' }}
                >
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm" style={{ color: 'var(--aurora-text)' }}>
                  Experiment Completed!
                </h4>
                <p className="text-xs font-semibold" style={{ color: 'var(--sem-success)' }}>
                  Score: {getQuizScore()} / {stepData.quizQuestions.length} (
                  {Math.round((getQuizScore() / stepData.quizQuestions.length) * 100)}%)
                </p>
                <button
                  onClick={onReset}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart Experiment</span>
                </button>
              </motion.div>
            )}
          </div>
        )}

        {/* Progressive Hints */}
        {hintsForStep.length > 0 && (
          <div className="pt-2 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--accent-physics)' }}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>

            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-2 p-3 rounded-xl border text-[11px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--accent-physics)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <p className="font-bold mb-1" style={{ color: 'var(--accent-physics)' }}>
                    Hint {hintIndex + 1} of {hintsForStep.length}:
                  </p>
                  <p>{hintsForStep[hintIndex]}</p>

                  {hintsForStep.length > 1 && (
                    <button
                      onClick={() => setHintIndex((hintIndex + 1) % hintsForStep.length)}
                      className="mt-2 text-[10px] underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-chemistry)' }}
                    >
                      Next Hint →
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Bottom Stepper */}
      <div
        className="p-3 border-t flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
        }}
      >
        <button
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--aurora-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text)',
          }}
        >
          Previous
        </button>

        <span className="text-[11px]" style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text-muted)' }}>
          Step {currentStep} / {steps.length}
        </span>

        <button
          onClick={() => setCurrentStep(Math.min(steps.length, currentStep + 1))}
          disabled={currentStep === steps.length}
          className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
          style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
        >
          <span>Continue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
