import { useEffect } from 'react';
import { useQualityStore } from '../../core3d/quality/qualityStore';
import { useQuality } from '../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';

export default function ThemeProvider({ children }) {
  const themePreference = useQualityStore((s) => s.themePreference);
  const setResolvedSystemTheme = useQualityStore((s) => s.setResolvedSystemTheme);
  const resolvedSystemTheme = useQualityStore((s) => s.resolvedSystemTheme);
  const highContrast = useQualityStore((s) => s.highContrast);

  const { tier } = useQuality();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const sync = (matches) => setResolvedSystemTheme(matches ? 'daylight' : 'observatory');
    sync(mq.matches);

    const listener = (e) => sync(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, [setResolvedSystemTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const activeTheme = themePreference === 'system' ? resolvedSystemTheme : themePreference;

    root.setAttribute('data-theme', activeTheme);
    root.setAttribute('data-contrast', highContrast ? 'high' : 'normal');
    root.setAttribute('data-reduced-motion', reducedMotion ? 'true' : 'false');
    root.setAttribute('data-quality', tier);
  }, [themePreference, resolvedSystemTheme, highContrast, reducedMotion, tier]);

  return children;
}
