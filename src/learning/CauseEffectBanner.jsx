import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/**
 * One-line cause -> effect feedback caption (Section 10.3).
 */
export default function CauseEffectBanner({ caption }) {
  return (
    <AnimatePresence mode="wait">
      {caption && (
        <motion.div
          key={caption}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.24 }}
          role="status"
          aria-live="polite"
          className="aurora-glass inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold"
          style={{
            borderColor: 'var(--accent-physics)',
            color: 'var(--aurora-text)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-physics)' }} />
          <span>{caption}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
