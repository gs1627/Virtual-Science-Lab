import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Lightbulb, CheckCircle2, Info } from 'lucide-react';

export default function ContextualPopup({ message, type = 'info', onDismiss }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => {
      onDismiss();
    }, 4500);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  const iconMap = {
    info: <Info className="w-4 h-4" style={{ color: 'var(--sem-info)' }} />,
    success: <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--sem-success)' }} />,
    tip: <Lightbulb className="w-4 h-4" style={{ color: 'var(--accent-physics)' }} />,
    celebrate: <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-physics)' }} />,
  };

  const accentBorderMap = {
    info: 'var(--sem-info)',
    success: 'var(--sem-success)',
    tip: 'var(--accent-physics)',
    celebrate: 'var(--accent-physics)',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.95 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="aurora-glass pointer-events-auto flex items-start gap-2.5 p-3 sm:p-3.5 rounded-xl max-w-sm sm:max-w-md"
        style={{
          borderColor: accentBorderMap[type] || 'var(--aurora-border)',
          color: 'var(--aurora-text)',
        }}
      >
        <div className="shrink-0 mt-0.5">{iconMap[type] || iconMap.info}</div>

        <div className="flex-1 min-w-0 text-xs leading-relaxed font-medium">{message}</div>

        <button
          onClick={onDismiss}
          className="p-1 rounded-lg transition-colors shrink-0 cursor-pointer"
          style={{ color: 'var(--aurora-text-muted)' }}
          aria-label="Dismiss message"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
