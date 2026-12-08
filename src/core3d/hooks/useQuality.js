import { useQualityStore } from '../quality/qualityStore';
import { QUALITY_PRESETS } from '../quality/presets';

export function useQuality() {
  const graphicsMode = useQualityStore((s) => s.graphicsMode);
  const autoResolvedTier = useQualityStore((s) => s.autoResolvedTier);
  const webgl2 = useQualityStore((s) => s.webgl2);
  const webgl = useQualityStore((s) => s.webgl);
  const classic2DMode = useQualityStore((s) => s.classic2DMode);

  const tier = graphicsMode === 'auto' ? autoResolvedTier : graphicsMode;
  const preset = QUALITY_PRESETS[tier] || QUALITY_PRESETS.balanced;

  return {
    tier,
    preset,
    graphicsMode,
    isHigh: tier === 'high',
    isBalanced: tier === 'balanced',
    isLowPower: tier === 'low',
    webgl2,
    webgl,
    classic2DMode,
    canRender3D: webgl2 && !classic2DMode,
  };
}
