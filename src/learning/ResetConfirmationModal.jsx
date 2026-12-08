import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useModalFocusTrap } from './useModalFocusTrap';

export default function ResetConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  recordsCount = 0,
}) {
  const dialogRef = useRef(null);
  useModalFocusTrap(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Reset Experiment Parameters"
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          className="aurora-card relative w-full max-w-md p-5 rounded-2xl z-10 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--sem-warning)',
                color: 'var(--sem-warning)',
              }}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                Reset Experiment Parameters?
              </h3>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                You currently have{' '}
                <strong style={{ color: 'var(--aurora-text)' }}>{recordsCount} recorded observations</strong>{' '}
                in your Lab Notebook. Resetting will restore default initial settings and clear active predictions.
              </p>
            </div>
          </div>

          <div
            className="flex items-center justify-end gap-2 pt-3 border-t"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              style={{ backgroundColor: 'var(--sem-danger)', color: '#070B14' }}
            >
              Yes, Reset Everything
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
