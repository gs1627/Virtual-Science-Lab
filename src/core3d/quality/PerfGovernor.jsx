import { useRef } from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { useQualityStore } from './qualityStore';
import { QUALITY_PRESETS } from './presets';

const STABILITY_WINDOW_MS = 10000;

export default function PerfGovernor() {
  const graphicsMode = useQualityStore((s) => s.graphicsMode);
  const autoResolvedTier = useQualityStore((s) => s.autoResolvedTier);
  const setAutoResolvedTier = useQualityStore((s) => s.setAutoResolvedTier);
  const lastStepChangeRef = useRef(0);

  if (graphicsMode !== 'auto') return null;

  const handleDecline = ({ fps }) => {
    // Only step down when FPS genuinely drops below 24 or PerformanceMonitor triggers decline
    if (typeof fps === 'number' && fps >= 24) return;

    const now = Date.now();
    if (now - lastStepChangeRef.current < 2500) return;

    if (autoResolvedTier === 'high') {
      lastStepChangeRef.current = now;
      setAutoResolvedTier(
        'balanced',
        `Switched to ${QUALITY_PRESETS.balanced.label} mode for smoother performance. Change in Settings.`
      );
    } else if (autoResolvedTier === 'balanced') {
      lastStepChangeRef.current = now;
      setAutoResolvedTier(
        'low',
        `Switched to ${QUALITY_PRESETS.low.label} mode for smoother performance. Change in Settings.`
      );
    }
  };

  const handleIncline = ({ fps }) => {
    if (typeof fps === 'number' && fps < 52) return;

    const now = Date.now();
    // Never auto-step up without 10 seconds of stability
    if (now - lastStepChangeRef.current < STABILITY_WINDOW_MS) return;

    if (autoResolvedTier === 'low') {
      lastStepChangeRef.current = now;
      setAutoResolvedTier('balanced');
    } else if (autoResolvedTier === 'balanced') {
      lastStepChangeRef.current = now;
      setAutoResolvedTier('high');
    }
  };

  return (
    <PerformanceMonitor
      bounds={() => [24, 55]}
      ms={800}
      flipflops={2}
      onDecline={handleDecline}
      onIncline={handleIncline}
    />
  );
}
