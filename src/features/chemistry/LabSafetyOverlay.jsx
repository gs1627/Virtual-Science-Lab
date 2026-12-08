import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Glasses, ShieldCheck } from 'lucide-react';
import { useModalFocusTrap } from '../../learning/useModalFocusTrap';

const SAFETY_STORAGE_KEY = 'aurora-chem-safety-ack';

export default function LabSafetyOverlay() {
  const dialogRef = useRef(null);
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SAFETY_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const handleAcknowledge = useCallback(() => {
    try {
      sessionStorage.setItem(SAFETY_STORAGE_KEY, '1');
    } catch {
      // Ignore storage error
    }
    setVisible(false);
  }, []);

  useModalFocusTrap(visible, handleAcknowledge, dialogRef);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        />

        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Chemistry Lab Safety Briefing"
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          className="aurora-card relative z-10 max-w-lg w-full rounded-2xl p-6 space-y-5 border"
          style={{ borderColor: 'var(--accent-chemistry)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
            >
              <Glasses className="w-7 h-7" />
            </div>
            <div>
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-chemistry)' }}
              >
                Chemistry Lab Safety Briefing
              </span>
              <h3 className="text-lg font-extrabold" style={{ color: 'var(--aurora-text)' }}>
                Safety Goggles &amp; Hazard Awareness
              </h3>
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
            Even in a virtual laboratory, practicing standard chemical safety builds real-world lab
            habits. Review these GHS hazard pictograms before handling acids, bases, or heat sources:
          </p>

          {/* Inline SVG GHS Hazard Diamonds */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div
              className="p-3 rounded-xl border space-y-1.5"
              style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
            >
              <svg viewBox="0 0 64 64" className="w-11 h-11 mx-auto" aria-hidden="true">
                <polygon points="32,4 60,32 32,60 4,32" fill="#FFFFFF" stroke="#DC2626" strokeWidth="4" />
                <path d="M20,26 L28,22 L30,27 L22,31 Z M35,24 L45,28 L43,33 L33,29 Z" fill="#111827" />
                <rect x="20" y="38" width="24" height="5" rx="1" fill="#111827" />
              </svg>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--aurora-text)' }}>
                Corrosive
              </span>
              <span className="text-[10px] block" style={{ color: 'var(--aurora-text-muted)' }}>
                Strong acids &amp; alkalis
              </span>
            </div>

            <div
              className="p-3 rounded-xl border space-y-1.5"
              style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
            >
              <svg viewBox="0 0 64 64" className="w-11 h-11 mx-auto" aria-hidden="true">
                <polygon points="32,4 60,32 32,60 4,32" fill="#FFFFFF" stroke="#DC2626" strokeWidth="4" />
                <rect x="30" y="18" width="4" height="18" rx="2" fill="#111827" />
                <circle cx="32" cy="43" r="3" fill="#111827" />
              </svg>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--aurora-text)' }}>
                Irritant
              </span>
              <span className="text-[10px] block" style={{ color: 'var(--aurora-text-muted)' }}>
                Wear eye protection
              </span>
            </div>

            <div
              className="p-3 rounded-xl border space-y-1.5"
              style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
            >
              <svg viewBox="0 0 64 64" className="w-11 h-11 mx-auto" aria-hidden="true">
                <polygon points="32,4 60,32 32,60 4,32" fill="#FFFFFF" stroke="#DC2626" strokeWidth="4" />
                <path d="M32,16 C37,24 41,28 39,36 C37,42 27,42 25,35 C24,30 28,24 32,16 Z" fill="#111827" />
              </svg>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--aurora-text)' }}>
                Thermal / Flame
              </span>
              <span className="text-[10px] block" style={{ color: 'var(--aurora-text-muted)' }}>
                Hot plates &amp; burners
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAcknowledge}
            className="w-full py-2.5 min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Put On Safety Goggles &amp; Enter Chemistry Lab</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
