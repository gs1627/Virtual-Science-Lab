import { useState, useRef, useCallback, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { RotateCcw, AlertTriangle, X } from 'lucide-react';
import { useQuality } from './hooks/useQuality';
import { usePauseWhenHidden } from './hooks/usePauseWhenHidden';
import { useQualityStore } from './quality/qualityStore';
import PerfGovernor from './quality/PerfGovernor';

export default function LabCanvas({
  camera = { position: [0, 3.2, 6.4], fov: 45 },
  className = 'w-full h-full relative',
  fallback = null,
  enablePerfGovernor = true,
  children,
}) {
  const containerRef = useRef(null);
  const glRef = useRef(null);
  const { preset, isLowPower, canRender3D } = useQuality();
  const isPaused = usePauseWhenHidden(containerRef);
  const perfToast = useQualityStore((s) => s.perfToast);
  const dismissPerfToast = useQualityStore((s) => s.dismissPerfToast);

  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  const handleCreated = useCallback(({ gl }) => {
    glRef.current = gl;
    const dom = gl.domElement;

    const onLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };

    dom.addEventListener('webglcontextlost', onLost, false);
    dom.addEventListener('webglcontextrestored', onRestored, false);
  }, []);

  useEffect(() => {
    return () => {
      if (glRef.current) {
        try {
          glRef.current.dispose();
        } catch {
          // Ignore disposal errors on already-lost context
        }
        glRef.current = null;
      }
    };
  }, [canvasKey]);

  const handleResumeContext = () => {
    setContextLost(false);
    setCanvasKey((k) => k + 1);
  };

  if (!canRender3D) {
    return (
      fallback || (
        <div className={`${className} flex items-center justify-center rounded-xl bg-slate-900 text-slate-200 p-6 text-center`}>
          <div className="max-w-sm space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-sm font-semibold">3D Simulation Unavailable</p>
            <p className="text-xs text-slate-400">
              WebGL2 is disabled or 2D Classic mode is active. Switch in Settings to re-enable 3D.
            </p>
          </div>
        </div>
      )
    );
  }

  return (
    <div ref={containerRef} className={className}>
      {contextLost ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 text-slate-100 p-6 text-center rounded-xl">
          <AlertTriangle className="w-9 h-9 text-amber-400 mb-3" />
          <h4 className="text-sm font-bold mb-1">3D Graphics Context Paused</h4>
          <p className="text-xs text-slate-400 max-w-xs mb-4">
            Your browser temporarily freed GPU memory for this tab. Click below to resume the 3D bench.
          </p>
          <button
            onClick={handleResumeContext}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Resume 3D Lab</span>
          </button>
        </div>
      ) : (
        <Canvas
          key={canvasKey}
          dpr={preset.dpr}
          shadows={!isLowPower}
          camera={camera}
          frameloop={isPaused ? 'never' : preset.frameloop}
          gl={{
            antialias: preset.antialias,
            powerPreference: isLowPower ? 'low-power' : 'high-performance',
          }}
          onCreated={handleCreated}
        >
          {enablePerfGovernor && <PerfGovernor />}
          {children}
        </Canvas>
      )}

      {perfToast && (
        <div
          role="status"
          aria-live="polite"
          className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-sm z-30 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-amber-400/40 text-slate-100 text-xs shadow-lg"
        >
          <span>{perfToast}</span>
          <button
            onClick={dismissPerfToast}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
            aria-label="Dismiss performance notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
