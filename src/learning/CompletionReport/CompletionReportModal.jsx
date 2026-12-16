import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, CheckCircle2, Sparkles, RotateCcw, X, Printer } from 'lucide-react';
import { useModalFocusTrap } from '../useModalFocusTrap';
import { useProgressStore } from '../progressStore';
import { getExperimentConfig } from '../configs';

export default function CompletionReportModal({
  isOpen,
  onClose,
  config = null,
  reportBuilder = null,
  reportState = null,
  experimentId = '',
  experimentTitle,
  principles = [],
  formulas = [],
  measurementsCount = 0,
  score = { correct: 4, total: 4 },
  realWorldApp = '',
  onRetry,
  onSwitchFreeMode,
}) {
  const dialogRef = useRef(null);
  useModalFocusTrap(isOpen, onClose, dialogRef);

  const resolvedConfig = config || getExperimentConfig(experimentId);
  const builderFn = reportBuilder || resolvedConfig?.reportBuilder;
  const built =
    typeof builderFn === 'function' && reportState ? builderFn(reportState) : null;

  const finalTitle = experimentTitle || built?.experimentTitle || resolvedConfig?.title || 'Lab Mastery';
  const finalPrinciples = principles.length > 0 ? principles : built?.principles || [];
  const finalFormulas = formulas.length > 0 ? formulas : built?.formulas || [];
  const finalMeasurements = measurementsCount || built?.measurementsCount || 0;
  const finalScore = score || built?.score || { correct: 4, total: 4 };
  const finalApp = realWorldApp || built?.realWorldApp || '';
  const finalAim = resolvedConfig?.aim || '';
  const finalProcedure = resolvedConfig?.procedure || [];

  const percentage = Math.round((finalScore.correct / Math.max(1, finalScore.total)) * 100);

  useEffect(() => {
    if (!isOpen) return;
    useProgressStore.getState().recordCompletion({
      id: resolvedConfig?.id || experimentId || '',
      title: finalTitle,
      subject: resolvedConfig?.subject || 'Science',
      percentage,
    });
  }, [isOpen, resolvedConfig?.id, resolvedConfig?.subject, experimentId, finalTitle, percentage]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer no-print"
        />

        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={finalTitle}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="aurora-card print-report-target relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl z-10 overflow-hidden"
        >
          {/* Header Banner */}
          <div
            className="p-6 text-center relative overflow-hidden border-b"
            style={{
              background:
                'linear-gradient(135deg, rgba(246,183,60,0.22) 0%, rgba(45,212,191,0.22) 100%)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto mb-3 shadow-lg"
              style={{
                backgroundColor: 'var(--aurora-surface)',
                borderColor: 'var(--accent-physics)',
                color: 'var(--accent-physics)',
              }}
            >
              <Award className="w-8 h-8" />
            </div>

            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-extrabold border tracking-wider uppercase mb-1"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-physics)',
              }}
            >
              Laboratory Mastery Achieved
            </span>
            <h2
              className="text-xl sm:text-2xl font-black"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
            >
              {finalTitle}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--aurora-text-muted)' }}>
              Official Aurora Virtual Science Laboratory Completion Certificate
            </p>

            <button
              onClick={onClose}
              className="no-print absolute top-4 right-4 p-2 rounded-xl transition-colors cursor-pointer"
              style={{ color: 'var(--aurora-text-muted)' }}
              aria-label="Close report"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Report Body */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div
                className="p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--aurora-text-muted)' }}>
                  Challenges
                </span>
                <span
                  className="text-lg font-black mt-0.5 block"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
                >
                  {finalScore.correct} / {finalScore.total}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: 'var(--sem-success)' }}>
                  {percentage}% Accuracy
                </span>
              </div>

              <div
                className="p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--accent-chemistry)' }}>
                  Telemetry Logs
                </span>
                <span
                  className="text-lg font-black mt-0.5 block"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
                >
                  {finalMeasurements}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
                  Recorded
                </span>
              </div>

              <div
                className="p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--accent-physics)' }}>
                  Grade
                </span>
                <span
                  className="text-lg font-black mt-0.5 block"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
                >
                  {percentage >= 80 ? 'A+' : 'A'}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
                  Mastered
                </span>
              </div>
            </div>

            {(finalAim || finalProcedure.length > 0) && (
              <div
                className="p-4 rounded-2xl border space-y-2.5"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                {finalAim && (
                  <div>
                    <span
                      className="font-bold uppercase tracking-wider text-[11px] block"
                      style={{ color: 'var(--accent-physics)' }}
                    >
                      Experiment Aim:
                    </span>
                    <p className="leading-relaxed mt-0.5" style={{ color: 'var(--aurora-text)' }}>
                      {finalAim}
                    </p>
                  </div>
                )}

                {finalProcedure.length > 0 && (
                  <div>
                    <span
                      className="font-bold uppercase tracking-wider text-[11px] block mb-1"
                      style={{ color: 'var(--accent-chemistry)' }}
                    >
                      Procedure Summary ({finalProcedure.length} steps):
                    </span>
                    <ol className="space-y-1 pl-4 list-decimal leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                      {finalProcedure.map((step, idx) => (
                        <li key={step.id || idx}>
                          <strong style={{ color: 'var(--aurora-text)' }}>{step.title}:</strong> {step.doThis}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            <div
              className="p-4 rounded-2xl border space-y-2"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              <span
                className="font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5"
                style={{ color: 'var(--aurora-text)' }}
              >
                <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--sem-success)' }} />
                <span>Core Scientific Principles Mastered:</span>
              </span>
              <ul className="space-y-1.5 pl-2 leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                {finalPrinciples.map((pr, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: 'var(--accent-chemistry)' }}
                    />
                    <span>{pr}</span>
                  </li>
                ))}
              </ul>
            </div>

            {finalFormulas.length > 0 && (
              <div
                className="p-4 rounded-2xl border space-y-2"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span
                  className="font-bold uppercase tracking-wider text-[11px] block"
                  style={{ color: 'var(--accent-physics)' }}
                >
                  Governing Mathematical Equations:
                </span>
                <div className="flex flex-wrap gap-2">
                  {finalFormulas.map((f, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl border font-bold text-xs"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        backgroundColor: 'var(--aurora-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--aurora-text)',
                      }}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {finalApp && (
              <div
                className="p-4 rounded-2xl border space-y-1"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span
                  className="font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: 'var(--accent-physics)' }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Real-World Engineering Application:</span>
                </span>
                <p className="leading-relaxed text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  {finalApp}
                </p>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div
            className="no-print p-4 border-t flex items-center justify-between gap-2 flex-wrap"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-2">
              {onRetry && (
                <button
                  onClick={() => {
                    onRetry();
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Challenges</span>
                </button>
              )}

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text)',
                }}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {onSwitchFreeMode && (
                <button
                  onClick={() => {
                    onSwitchFreeMode();
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  Explore Free Mode
                </button>
              )}

              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
              >
                Close Report
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
