import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  HelpCircle,
} from 'lucide-react';
import { getSubjectAccent } from '../../components/labs/experimentIcons';

export default function ProcedureBar({
  subject = 'Physics',
  procedure = [],
  currentStep = 1,
  onStepChange,
  completedStepIds = [],
  autoCompletedSteps = [],
  mode = 'guided',
  onModeChange,
  onResetStep,
  takeaway = '',
  onOpenReport,
  onOpenQuiz,
  quizLabel = 'Go to Quiz',
}) {
  if (!Array.isArray(procedure) || procedure.length === 0) return null;

  const accent = getSubjectAccent(subject);
  const totalSteps = procedure.length;
  const safeStep = Math.max(1, Math.min(totalSteps, currentStep));
  const step = procedure[safeStep - 1] || procedure[0];
  const isFirst = safeStep === 1;
  const isLast = safeStep === totalSteps;
  const doneSet = new Set([...completedStepIds, ...autoCompletedSteps]);
  const isCurrentAutoDone = autoCompletedSteps.includes(step.id ?? safeStep);
  const isCurrentDone = doneSet.has(step.id ?? safeStep);

  const handleNext = () => {
    if (!isLast) {
      onStepChange?.(safeStep + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      onStepChange?.(safeStep - 1);
    }
  };

  return (
    <div
      className="aurora-glass sticky top-2 z-30 rounded-2xl border px-3.5 py-2.5 space-y-2"
      style={{ borderColor: accent }}
      role="region"
      aria-label="Step-by-step procedure"
    >
      {/* Top row: Step counter + dots + mode toggle + Reset step */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {mode === 'guided' ? (
            <>
              <span
                className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0"
                style={{
                  backgroundColor: accent,
                  color: 'var(--aurora-on-accent)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                Step {safeStep} of {totalSteps}
              </span>
              <span className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--aurora-text)' }}>
                {step.title}
              </span>
              {isCurrentDone && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border shrink-0"
                  style={{
                    backgroundColor: 'var(--aurora-success-tint)',
                    borderColor: 'var(--sem-success)',
                    color: 'var(--sem-success)',
                  }}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{isCurrentAutoDone ? 'Done!' : 'Checked'}</span>
                </span>
              )}
            </>
          ) : (
            <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
              Free explore — adjust any controls on the bench at your own pace
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Clickable step dots */}
          {mode === 'guided' && (
            <div className="flex items-center gap-1" role="group" aria-label="Procedure steps">
              {procedure.map((s, idx) => {
                const num = idx + 1;
                const active = num === safeStep;
                const done = doneSet.has(s.id ?? num);
                return (
                  <button
                    key={s.id ?? num}
                    type="button"
                    onClick={() => onStepChange?.(num)}
                    title={`Step ${num}: ${s.title}`}
                    aria-label={`Step ${num}: ${s.title}${done ? ' (done)' : ''}`}
                    aria-current={active ? 'step' : undefined}
                    className="w-6 h-6 rounded-full border text-[10px] font-bold flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? accent
                        : done
                        ? 'var(--aurora-success-tint)'
                        : 'var(--aurora-pill-bg)',
                      borderColor: active
                        ? accent
                        : done
                        ? 'var(--sem-success)'
                        : 'var(--aurora-border)',
                      color: active
                        ? 'var(--aurora-on-accent)'
                        : done
                        ? 'var(--sem-success)'
                        : 'var(--aurora-text-muted)',
                    }}
                  >
                    {done && !active ? '✓' : num}
                  </button>
                );
              })}
            </div>
          )}

          {/* Guided | Free explore toggle */}
          {onModeChange && (
            <div
              className="inline-flex p-0.5 rounded-xl border"
              style={{
                backgroundColor: 'var(--aurora-bg)',
                borderColor: 'var(--aurora-border)',
              }}
              role="group"
              aria-label="Guidance mode"
            >
              <button
                type="button"
                onClick={() => onModeChange('guided')}
                title="Guided: follow step-by-step instructions and highlighted controls"
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: mode === 'guided' ? accent : 'transparent',
                  color: mode === 'guided' ? 'var(--aurora-on-accent)' : 'var(--aurora-text-muted)',
                }}
              >
                Guided
              </button>
              <button
                type="button"
                onClick={() => onModeChange('free')}
                title="Free explore: hide step prompts and experiment freely"
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: mode === 'free' ? accent : 'transparent',
                  color: mode === 'free' ? 'var(--aurora-on-accent)' : 'var(--aurora-text-muted)',
                }}
              >
                Free explore
              </button>
            </div>
          )}

          {/* Reset step button */}
          {onResetStep && (
            <button
              type="button"
              onClick={onResetStep}
              title="Reset apparatus controls to defaults without clearing your Notebook"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text-muted)',
              }}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset step</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom row (Guided): doThis instruction + auto-success / takeaway + Prev / Next */}
      {mode === 'guided' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
          <div className="space-y-1 min-w-0 flex-1">
            <p className="text-xs leading-snug" style={{ color: 'var(--aurora-text)' }}>
              <strong style={{ color: accent }}>Do this:</strong> {step.doThis}
            </p>

            {isCurrentAutoDone && step.expect && (
              <p className="text-[11px] font-semibold flex items-center gap-1" style={{ color: 'var(--sem-success)' }}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{step.expect}</span>
              </p>
            )}

            {isLast && takeaway && (
              <div
                className="p-2 rounded-xl border text-[11px] font-semibold flex flex-wrap items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--aurora-success-tint)',
                  borderColor: 'var(--sem-success)',
                  color: 'var(--aurora-text)',
                }}
              >
                <span>{takeaway}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenQuiz && (
                    <button
                      type="button"
                      onClick={onOpenQuiz}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--aurora-surface)',
                        borderColor: accent,
                        color: accent,
                      }}
                    >
                      <HelpCircle className="w-3 h-3" />
                      <span>{quizLabel}</span>
                    </button>
                  )}
                  {onOpenReport && (
                    <button
                      type="button"
                      onClick={onOpenReport}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--sem-success)',
                        color: 'var(--aurora-on-accent)',
                      }}
                    >
                      <Award className="w-3 h-3" />
                      <span>Completion Report</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirst}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-xl border text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isLast}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: accent,
                color: 'var(--aurora-on-accent)',
              }}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
