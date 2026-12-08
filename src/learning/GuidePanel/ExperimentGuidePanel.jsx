import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Target,
  Compass,
} from 'lucide-react';
import { reflectionConfig } from '../configs/reflectionConfig';

export default function ExperimentGuidePanel({
  config = reflectionConfig,
  currentStep,
  setCurrentStep,
  targetHit,
  quizCompleted,
  objectives: customObjectives = null,
  onReset,
  onOpenGuide,
  onSelectTerm,
}) {
  const [showStory, setShowStory] = useState(true);
  const [showObjectives, setShowObjectives] = useState(true);

  const steps = config.steps || [];
  const totalSteps = Math.max(1, steps.length);
  const progressPercent =
    totalSteps > 1 ? Math.round(((currentStep - 1) / (totalSteps - 1)) * 100) : 100;

  const objectives = customObjectives || [
    { title: 'Navigate 3D Scene (Rotate, Zoom, Pan)', completed: currentStep >= 2 },
    { title: 'Identify Normal, Incident & Reflected Rays', completed: currentStep >= 4 },
    { title: 'Verify ∠i = ∠r across multiple angles', completed: currentStep >= 5 },
    { title: 'Direct beam onto 55° Sensor Target', completed: targetHit || currentStep >= 6 },
    { title: 'Test 2nd Law (Coplanar Vector Plane)', completed: currentStep >= 8 },
    { title: 'Complete 3D Optics Mastery Quiz', completed: quizCompleted },
  ];

  const firstTermKey = Object.keys(config.terms || {})[0] || 'first-law';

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
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--aurora-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-physics)',
            }}
          >
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold leading-tight" style={{ color: 'var(--aurora-text)' }}>
              Experiment Guide
            </h3>
            <p className="text-[11px] font-semibold" style={{ color: 'var(--accent-physics)' }}>
              {config.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-chemistry)',
              }}
              title="Open Scientific Terms & Laws Reference"
            >
              <Compass className="w-3 h-3" />
              <span>Guide</span>
            </button>
          )}

          <button
            onClick={onReset}
            className="flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text-muted)',
            }}
            title="Reset entire experiment progress"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Scrollable Guide Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {/* Progress Tracker */}
        <div
          className="p-3.5 rounded-xl border"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--aurora-text-muted)' }}
            >
              Student Progress
            </span>
            <span
              className="text-xs font-bold"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}
            >
              Step {currentStep} of {totalSteps} ({progressPercent}%)
            </span>
          </div>

          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--aurora-bg)' }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: 'var(--accent-physics)' }}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Scenario Card */}
        {config.story && (
          <div
            className="rounded-xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <button
              onClick={() => setShowStory(!showStory)}
              className="w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-physics)' }} />
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                  {config.story.title}
                </span>
              </div>
              {showStory ? (
                <ChevronUp className="w-4 h-4" style={{ color: 'var(--aurora-text-muted)' }} />
              ) : (
                <ChevronDown className="w-4 h-4" style={{ color: 'var(--aurora-text-muted)' }} />
              )}
            </button>

            <AnimatePresence>
              {showStory && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-3.5 pb-3 leading-relaxed border-t pt-2"
                  style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
                >
                  <p className="italic" style={{ color: 'var(--aurora-text)' }}>
                    {config.story.quote}
                  </p>
                  {config.story.mission && (
                    <div
                      className="mt-2.5 p-2 rounded-lg border text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--aurora-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--accent-chemistry)',
                      }}
                    >
                      <span className="font-bold">3D Mission:</span> {config.story.mission}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Objectives Card */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
          }}
        >
          <button
            onClick={() => setShowObjectives(!showObjectives)}
            className="w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" style={{ color: 'var(--accent-chemistry)' }} />
              <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                Learning Objectives
              </span>
            </div>
            {showObjectives ? (
              <ChevronUp className="w-4 h-4" style={{ color: 'var(--aurora-text-muted)' }} />
            ) : (
              <ChevronDown className="w-4 h-4" style={{ color: 'var(--aurora-text-muted)' }} />
            )}
          </button>

          <AnimatePresence>
            {showObjectives && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-3 pb-3 space-y-2 border-t pt-2.5"
                style={{ borderColor: 'var(--aurora-border)' }}
              >
                {objectives.map((obj, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    {obj.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--sem-success)' }} />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--aurora-text-muted)' }} />
                    )}
                    <span
                      className={obj.completed ? 'font-semibold' : ''}
                      style={{ color: obj.completed ? 'var(--aurora-text)' : 'var(--aurora-text-muted)' }}
                    >
                      {obj.title}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Terms Link */}
        <div
          className="p-2.5 rounded-xl border flex items-center justify-between"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
          }}
        >
          <span className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
            Want concept definitions?
          </span>
          <button
            onClick={() => onSelectTerm && onSelectTerm(firstTermKey)}
            className="text-[11px] font-bold underline cursor-pointer"
            style={{ color: 'var(--accent-physics)' }}
          >
            Scientific Terms →
          </button>
        </div>

        {/* Step-by-Step Stages */}
        <div className="space-y-1.5 pt-1">
          <div
            className="text-[11px] font-bold uppercase tracking-wider mb-2"
            style={{ color: 'var(--aurora-text-muted)' }}
          >
            Step-by-Step Stages
          </div>

          {steps.map((step) => {
            const isCurrent = step.id === currentStep;
            const isCompleted = step.id < currentStep;

            return (
              <button
                key={step.id}
                onClick={() => setCurrentStep(step.id)}
                className="w-full flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all cursor-pointer border"
                style={{
                  backgroundColor: isCurrent
                    ? 'var(--aurora-surface-hover)'
                    : isCompleted
                    ? 'var(--aurora-pill-bg)'
                    : 'var(--aurora-bg)',
                  borderColor: isCurrent
                    ? 'var(--accent-physics)'
                    : isCompleted
                    ? 'var(--sem-success)'
                    : 'var(--aurora-border)',
                  color: 'var(--aurora-text)',
                }}
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--accent-physics)'
                      : isCompleted
                      ? 'var(--sem-success)'
                      : 'var(--aurora-pill-bg)',
                    color: isCurrent || isCompleted ? '#070B14' : 'var(--aurora-text-muted)',
                  }}
                >
                  {isCompleted ? '✓' : step.id}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p
                      className="font-bold text-xs truncate"
                      style={{ color: isCurrent ? 'var(--accent-physics)' : 'var(--aurora-text)' }}
                    >
                      {step.title}
                    </p>
                    {isCurrent && (
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest shrink-0"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          color: 'var(--accent-physics)',
                        }}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--aurora-text-muted)' }}>
                    {step.shortDesc || step.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
