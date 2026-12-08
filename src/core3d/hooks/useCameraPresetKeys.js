import { useEffect } from 'react';

export function useCameraPresetKeys(keysMap, onSelectPreset) {
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const preset = keysMap[e.key];
      if (preset) {
        onSelectPreset(preset);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keysMap, onSelectPreset]);
}
