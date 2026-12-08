// Single source of truth for quality tiers (Section 6)

export const QUALITY_PRESETS = {
  high: {
    id: 'high',
    label: 'High',
    description: 'Full reflections, soft shadows, bloom & maximum particles.',
    dpr: [1, 2],
    antialias: true,
    frameloop: 'always',
    maxFps: 60,
    shadows: 'soft',
    shadowMapSize: 2048,
    postprocessing: 'full', // Bloom + Vignette
    glassMode: 'physical',  // MeshPhysicalMaterial transmission
    particleScale: 1.0,
    dustMotes: true,
    floorReflection: true,
    uiBlur: true,
    segments: {
      radial: 48,
      tubular: 32,
      circle: 48,
    },
    liveThumbnails: true,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    description: 'Smooth 60 FPS with fresnel glass, medium shadows & low-res bloom.',
    dpr: [1, 1.25],
    antialias: true,
    frameloop: 'always',
    maxFps: 60,
    shadows: 'pcf',
    shadowMapSize: 1024,
    postprocessing: 'bloom-low',
    glassMode: 'fresnel',
    particleScale: 0.5,
    dustMotes: true,
    floorReflection: false,
    uiBlur: true,
    segments: {
      radial: 28,
      tubular: 20,
      circle: 32,
    },
    liveThumbnails: false,
  },
  low: {
    id: 'low',
    label: 'Low-Power Rural',
    description: 'On-demand 30 FPS rendering, blob shadows & minimal GPU load for older PCs.',
    dpr: [1, 1],
    antialias: false,
    frameloop: 'demand',
    maxFps: 30,
    shadows: 'blob',
    shadowMapSize: 0,
    postprocessing: 'none',
    glassMode: 'flat',
    particleScale: 0.2,
    dustMotes: false,
    floorReflection: false,
    uiBlur: false,
    segments: {
      radial: 16,
      tubular: 12,
      circle: 18,
    },
    liveThumbnails: false,
  },
};

export const GRAPHICS_MODE_OPTIONS = [
  {
    id: 'auto',
    label: 'Auto (Recommended)',
    description: 'Detects your device hardware and adapts automatically if frame rate drops.',
  },
  {
    id: 'high',
    label: QUALITY_PRESETS.high.label,
    description: QUALITY_PRESETS.high.description,
  },
  {
    id: 'balanced',
    label: QUALITY_PRESETS.balanced.label,
    description: QUALITY_PRESETS.balanced.description,
  },
  {
    id: 'low',
    label: QUALITY_PRESETS.low.label,
    description: QUALITY_PRESETS.low.description,
  },
];
