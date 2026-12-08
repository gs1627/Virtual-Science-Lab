import { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Lightbulb, CheckCircle2 } from 'lucide-react';
import { normalizeTermsMap, normalizeAppsList } from '../schema';
import { reflectionConfig } from '../configs/reflectionConfig';
import { useModalFocusTrap } from '../useModalFocusTrap';

export default function TermExplanationModal({
  activeTermKey = null,
  isOpen = false,
  term: directTerm = null,
  config = null,
  onClose,
  terms = null,
  applications = null,
  laws = null,
  title = 'Scientific Concept Glossary',
  categoryLabel = null,
  lawsTabLabel = 'Fundamental Laws',
}) {
  const [activeTab, setActiveTab] = useState('term'); // 'term' | 'laws' | 'applications'
  const [selectedTermKey, setSelectedTermKey] = useState(null);
  const dialogRef = useRef(null);

  const normalizedTerms = useMemo(() => {
    const src = terms || config?.terms;
    if (src) return normalizeTermsMap(src);
    return reflectionConfig.terms;
  }, [terms, config]);

  const normalizedApps = useMemo(() => {
    const src = applications || config?.applications;
    if (src) return normalizeAppsList(src);
    return reflectionConfig.applications;
  }, [applications, config]);

  const activeLaws = useMemo(() => {
    const src = (laws && laws.length > 0 ? laws : null) || config?.laws;
    if (src && src.length > 0) return src;
    return reflectionConfig.laws;
  }, [laws, config]);

  const modalOpen = Boolean(activeTermKey || isOpen || directTerm);

  const handleClose = useCallback(() => {
    setSelectedTermKey(null);
    setActiveTab('term');
    onClose?.();
  }, [onClose]);

  useModalFocusTrap(modalOpen, handleClose, dialogRef);

  if (!modalOpen) return null;

  const termKeys = Object.keys(normalizedTerms);
  const effectiveKey =
    (selectedTermKey && normalizedTerms[selectedTermKey] ? selectedTermKey : null) ||
    (activeTermKey && normalizedTerms[activeTermKey] ? activeTermKey : null) ||
    termKeys[0];
  const term = directTerm && !selectedTermKey ? directTerm : normalizedTerms[effectiveKey] || {};

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title || config?.title || 'Scientific Concept Glossary'}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="aurora-card relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl z-10 overflow-hidden"
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between p-4 border-b gap-2 flex-wrap"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                onClick={() => setActiveTab('term')}
                className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-all cursor-pointer border"
                style={{
                  backgroundColor: activeTab === 'term' ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                  borderColor: activeTab === 'term' ? 'var(--accent-physics)' : 'var(--aurora-border)',
                  color: activeTab === 'term' ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                Scientific Concept
              </button>

              {activeLaws.length > 0 && (
                <button
                  onClick={() => setActiveTab('laws')}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-all cursor-pointer border"
                  style={{
                    backgroundColor: activeTab === 'laws' ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
                    borderColor: activeTab === 'laws' ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                    color: activeTab === 'laws' ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {lawsTabLabel}
                </button>
              )}

              {normalizedApps.length > 0 && (
                <button
                  onClick={() => setActiveTab('applications')}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-all cursor-pointer border"
                  style={{
                    backgroundColor: activeTab === 'applications' ? 'var(--sem-success)' : 'var(--aurora-bg)',
                    borderColor: activeTab === 'applications' ? 'var(--sem-success)' : 'var(--aurora-border)',
                    color: activeTab === 'applications' ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  Real-World Apps
                </button>
              )}
            </div>

            <button
              onClick={handleClose}
              className="p-2 rounded-lg transition-colors cursor-pointer shrink-0"
              style={{ color: 'var(--aurora-text-muted)' }}
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeTab === 'term' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: term.color || 'var(--accent-physics)',
                      }}
                    >
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold" style={{ color: 'var(--aurora-text)' }}>
                          {term.name}
                        </h3>
                        {term.symbol && (
                          <span
                            className="text-xs px-2 py-0.5 rounded border font-bold"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              backgroundColor: 'var(--aurora-pill-bg)',
                              borderColor: 'var(--aurora-border)',
                              color: 'var(--accent-physics)',
                            }}
                          >
                            {term.symbol}
                          </span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--aurora-text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {term.unit ? `Unit: ${term.unit}` : categoryLabel || title}
                      </p>
                    </div>
                  </div>

                  {term.formula && (
                    <div
                      className="px-2.5 py-1 rounded-md border text-xs font-bold"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        backgroundColor: 'var(--aurora-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--accent-chemistry)',
                      }}
                    >
                      {term.formula}
                    </div>
                  )}
                </div>

                {term.definition && (
                  <div
                    className="p-4 rounded-xl border space-y-1"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--accent-physics)' }}
                    >
                      Scientific Definition
                    </span>
                    <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--aurora-text)' }}>
                      {term.definition}
                    </p>
                  </div>
                )}

                {term.explanation && (
                  <div
                    className="p-4 rounded-xl border space-y-1"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--accent-chemistry)' }}
                    >
                      Detailed Explanation
                    </span>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text)' }}>
                      {term.explanation}
                    </p>
                  </div>
                )}

                {term.practicalExample && (
                  <div
                    className="p-3.5 rounded-xl border space-y-1"
                    style={{
                      backgroundColor: 'var(--aurora-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--sem-info)' }}>
                      Practical Example
                    </span>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                      {term.practicalExample}
                    </p>
                  </div>
                )}

                {term.tip && (
                  <div
                    className="p-3.5 rounded-xl border flex items-start gap-3"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--accent-physics)',
                    }}
                  >
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-physics)' }} />
                    <div>
                      <span className="text-xs font-bold" style={{ color: 'var(--accent-physics)' }}>
                        Key Insight:
                      </span>
                      <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--aurora-text)' }}>
                        {term.tip}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider block mb-2"
                    style={{ color: 'var(--aurora-text-muted)' }}
                  >
                    Select Other Terms:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(normalizedTerms).map(([k, t]) => {
                      const active = effectiveKey === k;
                      return (
                        <button
                          key={k}
                          onClick={() => setSelectedTermKey(k)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border"
                          style={{
                            backgroundColor: active ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                            borderColor: active ? 'var(--accent-physics)' : 'var(--aurora-border)',
                            color: active ? '#070B14' : 'var(--aurora-text)',
                          }}
                        >
                          {t.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'laws' && (
              <div className="space-y-4">
                <div className="text-center py-2">
                  <h3 className="text-lg font-bold" style={{ color: 'var(--aurora-text)' }}>
                    {lawsTabLabel}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                    Governing scientific principles behind this experiment
                  </p>
                </div>

                {activeLaws.map((law, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: idx % 2 === 0 ? 'var(--accent-physics)' : 'var(--accent-chemistry)' }}
                      >
                        {law.title}
                      </span>
                      {law.badge && (
                        <span
                          className="px-2.5 py-0.5 rounded-full border text-xs font-extrabold"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            backgroundColor: 'var(--aurora-bg)',
                            borderColor: 'var(--aurora-border)',
                            color: 'var(--aurora-text)',
                          }}
                        >
                          {law.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed font-semibold" style={{ color: 'var(--aurora-text)' }}>
                      {law.statement}
                    </p>
                    {law.detail && (
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                        {law.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="space-y-3">
                <div className="text-center py-1">
                  <h3 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Real-World Applications
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                    How these scientific principles power everyday engineering and nature
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {normalizedApps.map((app, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border space-y-1.5"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                      }}
                    >
                      <h4 className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                        {app.title}
                      </h4>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                        {app.description}
                      </p>
                      <div className="pt-1 flex items-center gap-1 text-[10px] font-bold" style={{ color: 'var(--sem-success)' }}>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{app.badge}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div
            className="p-3 border-t flex items-center justify-between text-xs"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text-muted)',
            }}
          >
            <span>{categoryLabel || 'Aurora Lab • Science Curriculum'}</span>
            <button
              onClick={handleClose}
              className="px-4 py-1.5 min-h-[36px] rounded-lg font-bold transition-colors cursor-pointer"
              style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
            >
              Close Guide
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
