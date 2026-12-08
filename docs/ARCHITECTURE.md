# Target Architecture — Aurora Lab 3D

## 1. Guiding Principles
1. **Backwards-compatible evolution:** All existing routes, experiments, Notebook logs, Completion Reports, Assistant panels, and Term modals remain operational throughout every phase. Existing 2D/SVG implementations are retained as `Legacy*` fallbacks for devices without WebGL2 or users selecting "2D Classic" / fallback mode.
2. **Offline-first & low-bandwidth:** Zero runtime CDN requests (no Google Fonts, no external HDRIs via `<Environment preset="..." />`, no remote textures). Procedural geometry, analytic shaders, self-hosted `@fontsource-variable/*` fonts, and `vite-plugin-pwa` precaching.
3. **Single WebGL context policy:** At most one active `<Canvas>` at a time (mounted on experiment pages or dashboard hero when enabled, properly disposed on unmount).
4. **Pure physics/chemistry models:** All simulation math lives in pure, framework-free `model.js` modules so laws (V=IR, Snell's law, pendulum ODE, Arrhenius rate, projectile kinematics) can be unit-checked independently of React/Three.js.

---

## 2. Directory Structure

```text
src/
  app/
    App.jsx, routes.jsx            # React.lazy + Suspense route-level code splitting
    providers/
      ThemeProvider.jsx            # Observatory (dark) / Daylight (light) + high-contrast
      GraphicsProvider.jsx         # Quality tier, WebGL2 capability, context-loss guard
  styles/
    tokens.css                     # Aurora Lab CSS custom properties, spacing/type/motion tokens, @theme
  core3d/
    motion.js                      # Motion duration/easing/spring constants & reduced-motion helpers
    LabCanvas.jsx                  # Single <Canvas> wrapper: DPR, frameloop, shadows, context-loss UI, disposal
    LabStage.jsx                   # Turntable stage, subject rim ring, procedural <Lightformer> Environment, dust motes
    CameraRig.jsx                  # Named camera presets + maath-damped transitions + OrbitControls constraints
    quality/
      presets.js                   # Single source of truth for High / Balanced / Low-Power Rural modes
      detectTier.js                # Heuristic tier detection (deviceMemory, hardwareConcurrency, WebGL2, saveData)
      qualityStore.js              # Zustand persisted store (graphics mode, theme, reducedMotion, sound, hints)
      PerfGovernor.jsx             # drei PerformanceMonitor auto-step-down with toast feedback
    materials/                     # GlassMaterial, LiquidMaterial, MetalMaterial, HologramLabel
    apparatus/                     # Procedural 3D parts (Beaker, Flask, Burette, Mirror, Lens, Laser, Battery, Resistor, Bulb, Wire, Meters, Bob, Cannon, Microscope)
    effects/                       # Lazy-loaded Bloom/Vignette (High/Balanced), ParticleField, InstancedBeads
    ui3d/                          # <Annotation/> (drei Html), <MeasureLabel/>, <AngleArc/>
    hooks/                         # useQuality, useReducedMotion, usePauseWhenHidden, useFrameBudget
  features/
    physics/
      reflection/                  # Scene3D.jsx, Controls.jsx, model.js, data.js, index.jsx
      refraction/
      ohms-law/
      pendulum/
      projectile/
    chemistry/
      acids-bases/
      reaction-rate/
      changes/
      separation/
    biology/
      cell-explorer/
      microscope/
      mitosis/
  learning/                        # Generalized shared educational UI
    schema.js                      # Experiment config contract
    LabNotebook/                   # Generalized notebook, localStorage persistence, CSV/TXT export, schema-driven comparator
    CompletionReport/              # Report builder + window.print() PDF support
    LabAssistant/                  # Step guide, progressive hints, cause->effect captions, predict-first
    TermExplanation/               # Unified glossary + laws + real-world apps modal
    GuidePanel/
    ContextualPopup/
    LessonBeats/                   # Choreographed skippable intro beat player & replay trigger
  pages/
    Dashboard.jsx
    PhysicsLab.jsx
    ChemistryLab.jsx
    BiologyLab.jsx
    MyExperiments.jsx
    MyProgress.jsx
    Settings.jsx
    ExperimentPage.jsx             # WebGL2/mode check -> 3D feature or Legacy* fallback
  data/
    experiments.js                 # Catalog including Physics, Chemistry, and Biology
public/
  models/                          # Optional Draco/Meshopt-compressed CC0 GLBs (<= 300KB each, <= 2MB total)
docs/
  AUDIT.md, ARCHITECTURE.md, SMOKE_TEST.md, PROGRESS.md, DECISIONS.md, REFERENCE_STYLE.md
```

---

## 3. Experiment Contract (`src/learning/schema.js`)

Every experiment exports a structured configuration object consumed by shared learning tools:

```js
{
  id,                 // matches experiments.js id
  subject,            // 'Physics' | 'Chemistry' | 'Biology'
  title,
  steps,              // guided steps, questions, quizQuestions
  hints,              // progressive hints per step
  terms,              // glossary entries
  applications,       // real-world engineering/science applications
  introBeats,         // [{ at, duration, action, caption }]
  notebookSchema,     // fields & formatting for currentState snapshots
  comparisonSchema,   // { columns, computeDelta(a, b), explain(a, b) }
  reportBuilder,      // (state) => { title, principles, formulas, score, measurementsCount, realWorldApp }
  cameraPresets,      // { overview, measure, student, ... }
  qualityHints,       // { supportsBloom, particleBudgetWeight }
}
```

---

## 4. Quality Tiers & Performance Budgets

- **Quality Tiers (`core3d/quality/presets.js`):**
  - `high`: DPR ≤ 2, MSAA, `frameloop="always"`, soft 2048 shadows, Bloom+Vignette (lazy), `MeshPhysicalMaterial` transmission, 100% particles, dust motes + floor reflection.
  - `balanced`: DPR ≤ 1.25, MSAA, `frameloop="always"`, 1024 PCF shadows, low-res Bloom, fake fresnel glass, 50% particles, dust motes only.
  - `low` (Low-Power Rural): DPR 1, AA off, `frameloop="demand"` (30 FPS cap), blob/contact shadow only, no postprocessing, flat translucent glass, 20% particles, no dust/blur/live thumbnails, low geometry segments (16–24).
- **Budgets:**
  - Initial JS shell (no 3D): ≤ 250 KB gzip.
  - Per-experiment chunk: ≤ 150 KB gzip (excluding shared `three` chunk).
  - Total `public/models/`: ≤ 2 MB.
  - Zero third-party network requests at runtime.
