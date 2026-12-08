import { useState, useEffect } from 'react';
import { useQualityStore } from '../quality/qualityStore';

export function useReducedMotion() {
  const pref = useQualityStore((s) => s.reducedMotionPreference);
  const [osPrefersReduced, setOsPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setOsPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return osPrefersReduced;
}
