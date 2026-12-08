import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, SkipForward, RotateCcw, Sparkles } from 'lucide-react';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { useQuality } from '../../core3d/hooks/useQuality';

/**
 * Choreographed intro beat player (Section 10.2).
 * Skippable, plays once per experiment session (persisted in sessionStorage), replayable anytime.
 */
export default function LessonBeatsPlayer({
  experimentId,
  beats = [],
  onBeatAction,
  onBeatCaption,
  accent = 'var(--accent-physics)',
  autoPlay = true,
}) {
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();
  const storageKey = `aurora-intro-played:${experimentId}`;

  const [isPlaying, setIsPlaying] = useState(() => {
    if (!autoPlay || !beats || beats.length === 0) return false;
    try {
      return !sessionStorage.getItem(storageKey);
    } catch {
      return false;
    }
  });
  const [beatIdx, setBeatIdx] = useState(0);

  const finishIntro = useCallback(() => {
    setIsPlaying(false);
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage failures
    }
    if (onBeatAction && beats.length > 0) {
      const last = beats[beats.length - 1];
      if (last?.action) onBeatAction(last.action);
    }
  }, [storageKey, onBeatAction, beats]);

  useEffect(() => {
    if (!isPlaying || beats.length === 0) return undefined;
    const current = beats[beatIdx];
    if (!current) return undefined;

    if (onBeatAction && current.action) {
      onBeatAction(current.action);
    }
    if (onBeatCaption && current.caption) {
      onBeatCaption(current.caption);
    }

    const duration = reducedMotion || isLowPower ? 650 : current.duration || 1000;
    const timer = setTimeout(() => {
      if (beatIdx + 1 >= beats.length) {
        finishIntro();
      } else {
        setBeatIdx((i) => i + 1);
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [isPlaying, beatIdx, beats, onBeatAction, onBeatCaption, finishIntro, reducedMotion, isLowPower]);

  if (!beats || beats.length === 0) return null;

  const activeBeat = beats[beatIdx] || beats[0];

  if (!isPlaying) {
    return (
      <button
        type="button"
        onClick={() => {
          setBeatIdx(0);
          setIsPlaying(true);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer"
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
          color: 'var(--aurora-text)',
        }}
        title="Replay guided 3D intro sequence"
      >
        <RotateCcw className="w-3.5 h-3.5" style={{ color: accent }} />
        <span>Replay Intro</span>
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : -8 }}
        transition={{ duration: reducedMotion || isLowPower ? 0.12 : 0.22 }}
        className="aurora-glass rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 border"
        style={{ borderColor: accent }}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: accent, color: '#070B14' }}
          >
            {isPlaying ? <Sparkles className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </div>
          <div className="min-w-0">
            <span
              className="text-[10px] font-bold uppercase tracking-wider block"
              style={{ color: accent }}
            >
              Lesson Beat {beatIdx + 1} / {beats.length}
            </span>
            <p className="text-xs font-medium truncate" style={{ color: 'var(--aurora-text)' }}>
              {activeBeat.caption}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-lg text-xs font-bold shrink-0 cursor-pointer border"
          style={{
            backgroundColor: 'var(--aurora-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text)',
          }}
        >
          <span>Skip</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
