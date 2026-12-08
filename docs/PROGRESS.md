# Aurora Lab Upgrade — Phase Progress & Acceptance Log

## Phase 0: Safety Net & Audit (Completed)

- **Branch:** `feature/aurora-3d` branched from `main` (`e649b6d`).
- **Artifacts created:**
  - `docs/AUDIT.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SMOKE_TEST.md`
  - `docs/PROGRESS.md`
  - `docs/DECISIONS.md`
  - `docs/REFERENCE_STYLE.md`

### Acceptance Checklist (Phase 0 Baseline)
- [x] `npm run build` passes (`vite build`, 1.38s, `dist/assets/index-*.js` 2,136.95 kB / 584.10 kB gzip).
- [x] `npm run lint` passes (`oxlint`, 0 warnings, 0 errors across 51 files).
- [x] Every route & experiment contract documented in `docs/AUDIT.md` and `docs/SMOKE_TEST.md`.
- [x] No functional source files modified in Phase 0.
- [ ] Runtime browser smoke test / offline / FPS / AA contrast checks — pending dev-server browser verification starting Phase 1.

---

## Phase 1A: Foundations (Completed)

- **Packages installed:** `zustand`, `maath`, `@fontsource-variable/inter`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/jetbrains-mono`, and devDependency `r3f-perf`. (`vite-plugin-pwa` and `@react-three/postprocessing` deferred to Phase 6 / Phase 3 as requested.)
- **Design tokens & motion:** Added `src/styles/tokens.css`, `src/styles/fonts.css` (Latin-only variable subsets), and `src/core3d/motion.js`; wired into Tailwind `@theme` in `src/index.css` while preserving legacy aliases and light defaults.
- **Providers & 3D Core:** Added `src/app/providers/ThemeProvider.jsx`, `src/core3d/quality/` (`presets.js`, `detectTier.js`, `qualityStore.js`, `PerfGovernor.jsx`), `src/core3d/hooks/` (`useQuality.js`, `useReducedMotion.js`, `usePauseWhenHidden.js`), `LabCanvas.jsx`, `LabStage.jsx`, and `CameraRig.jsx`.
- **Lazy routes & chunk splitting:** Converted all routes in `src/App.jsx` to `React.lazy` + `Suspense`; configured `vite.config.js` `codeSplitting.groups` for separate `three`, `r3f`, `drei`, `recharts`, `motion` chunks.
- **Settings:** Wired `src/pages/Settings.jsx` to `useQualityStore` (`localStorage` key `aurora-lab-settings-v1`) for Graphics Mode, 2D Classic fallback, Theme, Reduced Motion, High Contrast, Audio, Auto Hints, Profile, and Notifications.

### Phase 1A Verification & Bundle Budget Report
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (63 files).
- `npm run build` (`vite build`): **Passed** (0 errors):
  - **Initial shell JS (`index-*.js`):** `399.93 kB` (`129.37 kB` gzip) — **PASS** vs `≤ 250 KB gzip` budget (and zero `three`/`r3f`/`framer-motion` inside shell chunk).
  - **CSS (`index-*.css`):** `91.34 kB` (`14.68 kB` gzip).
  - **Separate vendor chunks:** `three` (`191.53 kB` gzip), `r3f` (`53.01 kB` gzip), `drei` (`3.52 kB` gzip), `recharts` (`83.02 kB` gzip), `motion` (`7.79 kB` gzip).
  - **Route chunks:** `Dashboard` (`5.66 kB` gzip), `Settings` (`3.55 kB` gzip), `MyProgress` (`2.54 kB` gzip), `MyExperiments` (`1.87 kB` gzip), `ChemistryLab` (`1.57 kB` gzip), `PhysicsLab` (`1.55 kB` gzip), `ExperimentPage` (`85.74 kB` gzip — **PASS** vs `≤ 150 KB gzip` budget).
  - **Self-hosted Latin fonts:** `inter` (`48.25 kB`), `jetbrains-mono` (`40.40 kB`), `space-grotesk` (`22.28 kB`); zero Google Fonts links in `dist/index.html`.
- **Runtime browser smoke test:** Automated Chrome DevTools check failed to connect (`DevToolsActivePort` missing / remote debugging disabled); requires manual check in local browser per `docs/SMOKE_TEST.md`.

---

## Phase 1B: Visible Aurora Shell (Completed)

- **Aurora Lab Theme (`Observatory` dark default + `Daylight Classroom` light):** Restyled `Layout`, `Sidebar`, `Header`, `Dashboard` (`HeroSection`, `SubjectCards`, `FeaturedExperiments`, `ProgressOverview`, `LabAssistant`), `PhysicsLab`, `ChemistryLab`, `BiologyLab`, `MyExperiments`, `MyProgress`, `Settings`, and `ExperimentPage` outer header using Aurora tokens and WCAG AA contrast pairs. Added quick theme toggle in `Header`.
- **Biology Entry & Dynamic Counts:** Added `/biology` lazy route (`BiologyLab.jsx`) and Biology cards in `Sidebar` & `SubjectCards`. Added `getSubjectCounts()` in `src/data/experiments.js` so all counts (3 Physics, 4 Chemistry, 7 listed, 8 total including unlisted) come dynamically from data.
- **Lazy Hero 3D & Legacy Surface Scope:** Added `Hero3DCluster.jsx` (flask, prism, pendulum, cell on `LabCanvas`/`LabStage`), mounted only when `!isLowPower && !classic2DMode && webgl2 && !saveData && !slowNet` after `requestIdleCallback` and visible in viewport; otherwise renders inline SVG poster with zero `three` fetch. Converted all 8 experiments in `ExperimentPage.jsx` to `React.lazy` and wrapped them in `.legacy-surface` until migrated.

### Phase 1B Verification & Bundle Sizes
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (65 files).
- `npm run build` (`vite build`): **Passed** (`1.12s`):
  - Initial shell (`index-*.js`): `283.98 kB` (`90.23 kB` gzip) — **PASS** (`≤ 250 KB` gzip).
  - `Hero3DCluster`: `9.73 kB` gzip (lazy).
  - Per-experiment chunks: `Refraction` (`2.71 kB`), `Separation` (`3.06 kB`), `PhysicalChemicalChanges` (`4.18 kB`), `ReactionRate` (`11.35 kB`), `AcidsBases` (`11.64 kB`), `SimplePendulum` (`13.28 kB`), `OhmsLaw` (`14.15 kB`), `ReflectionOfLight` (`22.85 kB`) — all **PASS** (`≤ 150 KB` gzip).
- **Skipped / Deferred:** Runtime browser visual inspection at `1366×768` & `1024×600` (user manual verification checklist provided at end of run).

---

## Phase 2: Shared Learning Tools Generalisation (Completed)

- **Config Contract & Adapters (`src/learning/schema.js`, `src/learning/configs/`):** Created `createExperimentConfig`, `normalizeTermEntry`, `normalizeAppEntry`, `resolveComparisonSchema` (`ohms`, `pendulum`, `reflection`, generic), plus config adapters for Reflection, Ohm's Law, Simple Pendulum, Acids & Bases, and Reaction Rate.
- **Generalized Components (`src/learning/`):**
  - `TermExplanationModal.jsx`: unified glossary/laws/apps modal resolving the `reflectionData.js` vs modal field mismatches (`simpleExplanation`/`practicalExample` and `desc`) and folding in `OhmsTermModal` and `PendulumTermModal`.
  - `LabNotebookModal.jsx`: schema-driven trial comparator (`comparisonSchema` + legacy `comparisonType` fallback), per-experiment `localStorage` note persistence (capped at 50 notes), `.txt` and `.csv` export.
  - `CompletionReportModal.jsx`: supports `reportBuilder(state)` + direct props, plus `window.print()` PDF export with clean `@media print` CSS.
  - `LabAssistantPanel.jsx`, `ExperimentGuidePanel.jsx`, `ContextualPopup.jsx`, `ResetConfirmationModal.jsx`: generalized and restyled with Aurora tokens.
  - Added Section 10 teaching components: `LessonBeatsPlayer.jsx`, `PredictFirstPrompt.jsx`, `CauseEffectBanner.jsx`.
- **Backwards Compatibility:** Re-exported legacy paths in `src/components/experiments/common/`, `reflection/`, and thin wrappers for `OhmsTermModal` and `PendulumTermModal`.

### Phase 2 Verification
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (80 files).
- `npm run build` (`vite build`): **Passed** (`7.18s`); initial shell `90.24 kB` gzip; all experiment chunks `2.71 kB` – `16.16 kB` gzip.

---

## Phase 3: Physics Lab 3D (Completed)

- **Reflection 3D (`src/features/physics/reflection/`):** Moved onto `LabCanvas`/`LabStage`/`CameraRig` with Student/Top-Down/Cinematic presets (`1/2/3`), draggable laser (Shift 5° snap), bevelled brass mirror, angle arcs, coplanar plane, intro beats, cause→effect captions, Slow-mo/Explain toggle, Predict-first prompt, and 2D Classic fallback.
- **Ohm's Law 3D (`src/features/physics/ohms-law/`):** 3D breadboard circuit with battery, resistor, glowing bulb, interactive knife switch, damped needle Ammeter & Voltmeter, `InstancedMesh` charge beads along `CatmullRomCurve3` (speed ∝ I, density ∝ V), docked `OhmsGraph`, intro beats, Predict-first, and `LegacyOhmsLawExperiment` fallback.
- **Simple Pendulum 3D (`src/features/physics/pendulum/`):** RK4 nonlinear ODE integration (`stepPendulumRK4`), 3D stand + bob with ring-buffer motion trail, Earth/Moon/Mars/Jupiter gravity selector, Recharts Period vs Length graph, intro beats, Predict-first, and `LegacySimplePendulumExperiment` fallback.
- **Refraction 3D (`src/features/physics/refraction/`):** Snell's Law + Total Internal Reflection 3D optical block, High-mode-only dispersion rays, and `LegacyRefractionExperiment` fallback.
- **Projectile Motion 3D (`src/features/physics/projectile/`):** New 3D launcher cannon on grid floor, predicted parabola, range/max-height/time-of-flight readouts, target challenge, added to `src/data/experiments.js` and `PhysicsLab.jsx`.

### Phase 3 Verification & Bundle Sizes
- `node src/features/physics/modelSanity.mjs`: **ALL PHYSICS MODEL SANITY CHECKS PASSED** (`θi=θr`, `V=IR`, `T=2π√(L/g)`, RK4 swing, Snell's law + TIR, 45° projectile range).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (96 files).
- `npm run build` (`vite build`): **Passed**:
  - Initial shell (`index-*.js`): `284.57 kB` (**`90.43 kB` gzip**, budget `≤ 250 KB` gzip).
  - `reflection`: `47.14 kB` (**`11.34 kB` gzip**).
  - `ohms-law`: `40.48 kB` (**`12.52 kB` gzip**).
  - `pendulum`: `35.23 kB` (**`11.26 kB` gzip**).
  - `refraction`: `13.04 kB` (**`4.22 kB` gzip**).
  - `projectile`: `12.76 kB` (**`4.16 kB` gzip**).
  - Shared 3D chunks: `LabStage` (`11.88 kB` gzip), `three` (`202.60 kB` gzip), `r3f` (`53.78 kB` gzip), `drei` (`7.07 kB` gzip).
- **Cut / Skipped:** `@react-three/postprocessing` omitted (procedural additive glow used instead; Low mode uses `frameloop="demand"` and no postprocessing). Runtime browser FPS / visual QA deferred to manual testing.

---

## Group A (Phase 4 MUST: Shared Chemistry Materials + Acids & Bases 3D + Reaction Rate 3D) (Completed)

- **Shared Materials & Apparatus:** Created `src/core3d/materials/LabMaterials.jsx` (`GlassMaterial`, `LiquidMaterial` with smooth color lerp & Low-mode flat fallback, `LiquidBubbles` instanced rising bubbles) and `src/core3d/apparatus/ChemApparatus.jsx` (`Beaker`, `ConicalFlask`, `TestTube`, `Funnel`, `HotPlate`, `BunsenBurner`, `EvaporatingDish`).
- **Lab Safety Overlay:** Created `src/features/chemistry/LabSafetyOverlay.jsx` (one-time per chemistry session, goggles icon + inline SVG GHS hazard pictograms).
- **Acids & Bases 3D (`src/features/chemistry/acids-bases/`):** 3D reagent bottle shelf, central test tube with color-lerping indicator liquid, dropper & litmus dipper, 0–14 pH hologram scale, preserving `acidsBasesData.js` and `AcidsBasesSortingChallenge`, with `LegacyAcidsBasesExperiment` fallback.
- **Reaction Rate 3D (`src/features/chemistry/reaction-rate/`):** Dual `ConicalFlask`s on `HotPlate`s with gas syringes, 3D `InstancedMesh` collision chamber (speed `∝ √T`, collision flashes), Recharts live CO₂ evolution curve, preserving `reactionRateData.js` and `ReactionRateComparison`, with `LegacyReactionRateExperiment` fallback.

### Group A Verification
- `node src/features/physics/modelSanity.mjs`: **Passed** (includes Chemistry pH mapping, temperature/concentration rate scaling, and `v ∝ √T`).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (105 files).
- `npm run build`: **Passed** (`acids-bases` `8.90 kB` gzip, `reaction-rate` `7.96 kB` gzip, initial shell `90.43 kB` gzip).

---

## Group B (Phase 5 MUST: Biology Gallery + Cell Explorer 3D + Virtual Microscope 3D) (Completed)

- **Biology Subject Integration:** Added `cell-explorer` and `virtual-microscope` (`subject: 'Biology'`, Coral Rose + Chlorophyll accents) to `src/data/experiments.js`, replaced the "coming soon" `BiologyLab.jsx` with a full experiment gallery matching Physics/Chemistry, updated `Sidebar.jsx`, `FeaturedExperiments.jsx`, `MyExperiments.jsx`, `ExperimentPage.jsx`, and added `src/learning/configs/biologyConfigs.js`.
- **Cell Explorer 3D (`src/features/biology/cell-explorer/`):** Procedural cut-away Plant/Animal cell toggle (cell wall, membrane, cytoplasm, nucleus + nucleolus, mitochondria, chloroplasts, vacuole, ER, Golgi, instanced ribosomes), explode-view slider, click-an-organelle `CameraRig` preset flight + additive/emissive highlight + Term modal, and Find-the-Organelle quiz mode.
- **Virtual Microscope 3D (`src/features/biology/microscope/`):** Procedural 3D compound microscope with animated revolving nosepiece (`4x`/`10x`/`40x`), stage X/Y translation, condenser light, and focus knobs paired with a procedural 2D circular eyepiece `<canvas>` (Onion Epidermis, Human Cheek Cells, animated Pond Water microbes) blurred continuously by `focusError`, plus an interactive sketch pad that unlocks at sharp focus and saves sketches to the Lab Notebook.

### Group B Verification
- `node src/features/physics/modelSanity.mjs`: **Passed** (all Physics, Chemistry Group A, and Biology Group B checks: plant vs animal organelle sets, `4x`/`10x`/`40x` magnification, sharp vs blurred focus error).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (112 files).
- `npm run build`: **Passed** (`cell-explorer` `5.91 kB` gzip, `microscope` `5.97 kB` gzip, `BiologyLab` `1.77 kB` gzip, initial shell `90.64 kB` gzip).

---

## Group C (Phase 4 SHOULD: Separation of Mixtures 3D + Physical vs Chemical Changes 3D) (Completed)

- **Chemistry Learning Configs (`src/learning/configs/chemistryConfigs.js`):** Added `separationConfig` and `changesConfig` with terms, applications, `comparisonSchema`, and `reportBuilder`.
- **Separation of Mixtures 3D (`src/features/chemistry/separation/`):** Step-locked 3-stage procedural bench (1. Dissolve & Stir NaCl + SiO₂ sand -> 2. Gravity Filtration through `Funnel` catching sand residue while filtrate drips into `ConicalFlask` -> 3. `BunsenBurner` + `EvaporatingDish` with instanced steam puffs and growing cubic NaCl crystals), keyboard presets `1/2/3`, `LabSafetyOverlay`, and `SeparationExperiment` fallback.
- **Physical vs. Chemical Changes 3D (`src/features/chemistry/changes/`):** 4 interactive bench stations (Melting Ice, Dissolving Sugar, Rusting Iron Nail, Burning Paper Strip) with transformation scrubber/animator, Physical vs Chemical classification quiz + immediate feedback, keyboard presets `1/2/3`, `LabSafetyOverlay`, and `PhysicalChemicalChangesExperiment` fallback.

### Group C Verification
- `node src/features/physics/modelSanity.mjs`: **Passed** (includes Group C step-lock enforcement and Physical vs Chemical classification validation).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (118 files).
- `npm run build`: **Passed** (`separation` `5.99 kB` gzip, `changes` `6.09 kB` gzip, initial shell `90.63 kB` gzip).

---

## Group D (Phase 5 NICE: Mitosis Stages 3D) (Completed)

- **Mitosis Stages 3D (`src/features/biology/mitosis/`):** Scrubbable 0–100% PMAT timeline + Play/Pause loop + direct Prophase/Metaphase/Anaphase/Telophase markers, translucent dividing cell membrane (elongating and pinching into two daughter nuclei), 4 sister-chromatid pairs + dynamic spindle fibers, keyboard presets `1/2/3`, PMAT Order-the-Stages challenge, full learning tools via `mitosisConfig`, and 2D stage view fallback.
- **Registry & Routing:** Added `mitosis-stages` to `src/data/experiments.js` (`subject: 'Biology'`, `icon: 'Split'`) and wired `Split` icon + lazy route in `FeaturedExperiments.jsx`, `MyExperiments.jsx`, `BiologyLab.jsx`, and `ExperimentPage.jsx`.

### Group D Verification
- `node src/features/physics/modelSanity.mjs`: **Passed** (all Physics, Chemistry A & C, Biology B & D checks: PMAT stage mapping, separation/pinch progression, and PMAT order verification).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (121 files).
- `npm run build`: **Passed** (`mitosis` `5.49 kB` gzip, initial shell `90.77 kB` gzip; Phase 4 & 5 per-experiment chunks `5.49 kB` – `8.87 kB` gzip, well under `150 KB` gzip budget).

---

## Phase 6: Offline, Performance Hardening & Accessibility (Completed)

- **Offline / PWA (`public/sw.js`, `public/manifest.webmanifest`, `vite.config.js`, `src/app/pwa/pwaState.js`, `OfflineUpdateToast.jsx`, `Header.jsx`):**
  - Tried `vite-plugin-pwa@2.0.0`, whose `workbox-build` worker bundler hung after Rollup completion on Windows Node 24; replaced cleanly with a deterministic `auroraOfflinePwaPlugin()` build hook + `public/sw.js` + `public/manifest.webmanifest` + generated `public/icon-192.png` & `public/icon-512.png` + `favicon.svg`.
  - Production-only SW registration (`import.meta.env.PROD`), versioned cache (`aurora-lab-v1-<hash>`), stale cache eviction on activate, cache-first static asset strategy + `/index.html` navigation fallback for deep links, non-blocking update toast (*"New version ready — Reload"*), and Header `"Available offline"` / `"Offline"` indicators.
  - Zero third-party network calls verified (`SCAN_FILES=129 EXTERNAL_HITS=0`).
- **GPU & Memory Hygiene Audit (`docs/PERF_TEST.md`, `LabCanvas.jsx`, Scene3Ds):**
  - Fixed `reflection/Scene3D.jsx` (pre-allocated & disposed protractor tick + `AngleArc` `BufferGeometry`), `ohms-law/Scene3D.jsx` (disposed `TubeGeometry`), `projectile/Scene3D.jsx` (disposed `BufferGeometry`), `reaction-rate/Scene3D.jsx` (stopped idle `invalidate()` when paused in Low-Power), `cell-explorer/Scene3D.jsx` (moved ribosome matrix upload from ref callback to `useEffect`), `mitosis/Scene3D.jsx` (reused single 48-float `Float32Array` buffer), and `LabCanvas.jsx` (listener removal, recursive scene geometry/material/texture disposal on unmount, dev-only `renderer.info.memory` switch logs).
- **System Check & Accessibility (`Settings.jsx`, `tokens.css`, `index.css`, `useModalFocusTrap.js`, `LiveReadoutRegion.jsx`):**
  - Added System Check diagnostics panel in `Settings.jsx` (detected tier + reasons, WebGL2, GPU renderer string, deviceMemory/hardwareConcurrency, offline status, `localStorage` usage, Copy Diagnostics, Clear All Saved Data with confirmation).
  - Added global `:focus-visible` outlines, High Contrast 3D HUD overrides, rate-limited `LiveReadoutRegion` (`aria-live="polite"`) across all 12 3D modules, keyboard `1/2/3` camera preset hooks across all scenes, and `Esc` + focus trap + focus restore on modals (`TermExplanationModal`, `LabNotebookModal`, `CompletionReportModal`, `ResetConfirmationModal`, `LabSafetyOverlay`).

### Phase 6 Verification
- `node src/features/physics/modelSanity.mjs`: **Passed** (all Physics, Chemistry, and Biology model checks).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (127 files).
- `npm run build`: **Passed** — `PRECACHE_COUNT=78`, `PRECACHE_TOTAL_BYTES=2,745,918` (`2.62 MB`), `HAS_MANIFEST=true`, initial shell `92.47 kB` gzip.

---

## Phase 7: Polish, Real Progress, Error Boundaries & Handover (Completed)

- **Error Boundaries (`src/components/experiments/common/ExperimentErrorBoundary.jsx`, `ExperimentPage.jsx`):** Wrapped every experiment module in a class Error Boundary falling back to its legacy 2D module (where available), displaying an alert banner with **"Report Issue"** (copies error, stack, experiment ID, and graphics tier to clipboard) and **"Retry 3D"**.
- **Loading & Empty States (`src/components/layout/AuroraLoader.jsx`, `App.jsx`, `ExperimentPage.jsx`, `MyProgress.jsx`, `MyExperiments.jsx`, `LabNotebookModal.jsx`):** Procedural inline-SVG orbital loader across route and experiment `Suspense` fallbacks; encouraging new-learner empty state on `MyProgress` and existing empty states on `MyExperiments` and `LabNotebookModal`.
- **Onboarding Micro-Tour & Shortcuts (`src/components/layout/OnboardingTourModal.jsx`, `tourStore.js`, `ShortcutHelpModal.jsx`, `Layout.jsx`, `Header.jsx`, `Settings.jsx`):** 3-step skippable first-run tour (`Orbit & Zoom`, `Camera Presets 1/2/3`, `Lab Notebook & Reports`), replayable from Settings; global `?` shortcut overlay + Header button.
- **Real Persisted Progress (`src/learning/progressStore.js`, `CompletionReportModal.jsx`, `LabNotebookModal.jsx`, `MyProgress.jsx`, `ProgressOverview.jsx`, `src/data/experiments.js`):** Removed hard-coded mock `progressData` and replaced with live `localStorage` tracking (`aurora-lab-progress-v1`) updated automatically from Mastery Reports and Notebook actions/exports.
- **Documentation & Cleanup (`README.md`, `CREDITS.md`, `docs/DECISIONS.md`, `docs/DEPLOY_OFFLINE.md`, `package.json`):** Rewrote `README.md` with architecture & config-contract guide, added `CREDITS.md` (Fontsource + procedural 3D statement) and `docs/DEPLOY_OFFLINE.md` (school LAN/USB hosting), uninstalled unused `r3f-perf` and `vite-plugin-pwa`, added explicit `react-is` required by `recharts`.

### Phase 7 Verification (Final)
- `node src/features/physics/modelSanity.mjs`: **Passed** (all Physics, Chemistry, and Biology sanity assertions).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (133 files).
- `npm run build` (`vite build`): **Passed** (`16.08s`); `PRECACHE_COUNT=92`, `PRECACHE_TOTAL_BYTES=2,817,927` (`2.69 MB`), initial shell `94.13 kB` gzip; all experiment chunks `4.33 kB` – `7.39 kB` gzip.
- External third-party HTTP URL scan across `index.html` + `src/`: `SCAN_FILES=135 EXTERNAL_HITS=0`.

---

## Release Prep Pass

### 1. SPA Hosting Config (Completed)
- Added `public/_redirects` (`/* /index.html 200`), `public/_headers` (`no-cache` for `/sw.js`, `/index.html`, `/manifest.webmanifest`; 1-year `immutable` for `/assets/*`), and `vercel.json` (non-file SPA rewrites + matching headers).
- Set explicit `base: '/'` in `vite.config.js` and excluded `_redirects` / `_headers` from `dist/sw.js` precache URLs so Netlify/Cloudflare deploys never abort `cache.addAll`.
- Documented GitHub Pages subpath `base` and `404.html` fallback in `docs/DEPLOY_OFFLINE.md`.

### 2. Placeholder & Mock Content Cleanup (Completed)
- Cleared hard-coded demo identity (`"Alex Chen (Student)"`, `"Grade 9 - Advanced Sciences"`, `"alex.chen@school.edu"`) in `src/core3d/quality/qualityStore.js` (initial state and `resetPreferences`).
- Added empty-string-safe inputs with helpful placeholders (`"Your name"`, `"Class / Grade"`, `"Email (optional)"`) in `src/pages/Settings.jsx`.
- Updated `src/components/layout/Header.jsx` and `src/components/dashboard/HeroSection.jsx` to show personalized greetings only when `displayName` is entered, defaulting otherwise to `"Welcome to the Lab"` (and fixed Hero subtitle to include Biology).
- Confirmed `MOCK_REMAINS=0` across all `src/` files (zero `lorem`, `TODO`, `FIXME`, `console.log`, or mock `progressData` references).

### 3. Service Worker Update Flow & Release Verification Script (Completed)
- Audited `src/app/pwa/pwaState.js` and `public/sw.js`: guarded `controllerchange` reload behind explicit `userRequestedReload = true` so `clients.claim()` on first install never interrupts or reloads active sessions, while clicking **Reload** on the `"New version ready, reload"` toast (`OfflineUpdateToast.jsx`) sends `SKIP_WAITING` and reloads once.
- Created `scripts/check-release.mjs` (`npm run check:release`) verifying `dist/sw.js` version & precache completeness (`/index.html` + all 83 JS/CSS chunks + icons/manifest), zero external URLs/CDN domains, precache total size (`2.69 MB`), and shell JS gzip size against the `250 KB` budget (`npm run lint && npm run build && npm run check:release` passed).

### 4. Production Smoke Pipeline (`npm run verify`) (Completed)
- Created `scripts/verify.mjs` and added `"sanity"` and `"verify"` scripts in `package.json` to run `npm run lint`, `node src/features/physics/modelSanity.mjs`, `npm run build`, and `npm run check:release` sequentially, stopping immediately on the first non-zero exit code.
- Executed `npm run verify`: all 4 stages passed in `14s`.

### 5. Teacher Quick-Start Guide & In-App Help (Completed)
- Created `docs/TEACHER_GUIDE.md` covering opening the lab, choosing `High`/`Balanced`/`Low-Power` (`2D Classic`) modes for older hardware, offline availability checks, Notebook/Completion Report exporting & printing, a full directory table of all 12 Physics/Chemistry/Biology experiments, tips for 3–4 students per shared PC, and simple troubleshooting + end-of-class data clearing.
- Linked `docs/TEACHER_GUIDE.md` from `README.md` and added a dedicated **Help for Teachers** card in `src/pages/Settings.jsx`.
- Verified cleanly with `npm run verify`.

### 6. Final Release Verification & Deploy Docs (Completed)
- Added **Deploy Options** section in `README.md` covering Netlify, Cloudflare Pages, Vercel, GitHub Pages, and school LAN/USB deployment.
- Executed `npm run verify`: `oxlint` (`0 warnings, 0 errors` on `135` files), `modelSanity.mjs` (all 5 subject test suites passed), `vite build` (`16.43s`, shell `94.17 kB` gzip / `90.99 KiB` gzip), and `check:release` (`92` precached assets, `2.69 MB`, zero external URLs/CDN domains).

---

## Quality Upgrade Pass (Part B)

### Group 1: Shared Core Helpers + Cell Explorer Cutaway Overhaul (Completed)
- **Shared Core Primitives (`src/core3d/`):** Added `LabRoom.jsx` (wrapping `LabStage`), `Annotation.jsx` (3D callout pin + badge), and `ConceptLens.jsx` (shared micro/conceptual lens panel).
- **Cell Explorer Overhaul (`src/features/biology/cell-explorer/` & `biologyConfigs.js`):**
  - Procedural sliced cross-section cutaway geometry (`ExtrudeGeometry` rounded-rectangle cellulose cell wall + inner membrane for Plant; harmonic noise-displaced sliced hemisphere for Animal) cleanly disposed on unmount.
  - Detailed organelles color-coded by function: double-envelope Nucleus with pores/chromatin/nucleolus, cutaway Mitochondria with folded cristae, Chloroplasts with stacked thylakoid grana, Rough ER + instanced streaming ribosomes, Smooth ER tubules, Golgi cisternae + vesicles, animal Lysosomes + paired Centrioles, Cytoskeleton filaments, and Central Vacuole turgor response.
  - Added hover tooltip, click-to-fly + 6.5s function animation sparks, guided **Protein's Journey** tour (`Nucleus → Rough ER → Golgi → Membrane`), Explode slider with 3D leader lines, layer visibility toggles, `10 µm` scale bar + µm size readouts, and side-by-side **Plant vs Animal Compare** view + comparison table.
  - Verified cleanly via `npm run verify`: `cell-explorer` chunk `40.82 kB` (**`11.75 kB` gzip**), `oxlint` 0 errors/warnings across 138 files, all organelle sanity assertions passed.

### Group 2: Realistic Virtual Microscope Eyepiece & Mechanics (Completed)
- **2048px Cached Offscreen Slide Rendering (`src/features/biology/microscope/`):**
  - Pre-draws each slide (`Onion Epidermis` iodine-stained brick cells + nuclei/nucleoli, `Human Cheek Cells` methylene-blue irregular overlapping squamous clusters + debris, `Pond Water` Spirogyra algae + Volvox + live animated Paramecium/Amoeba/Euglena) ONCE onto two `2048×2048` offscreen focal-plane canvases, including coverslip edge, mounting meniscus, and air bubble artifacts.
  - Circular optical eyepiece viewport renders soft vignette, brighter center illumination, faint chromatic aberration rim at `40×`, fixed optical dust specks, µm scale bar, and live FOV diameter readout (`4500 µm` → `1800 µm` → `450 µm`, scaling `~ 1/magnification`).
  - Added Iris Diaphragm contrast control, shallower `40×` depth of field (`1.8` vs `6.0` at `4×`), `"Focus Lower"` coarse-knob safeguard at `40×`, 4-step Microscopy Workflow Checklist, and 3D clickable **Label Parts** mode on `LabRoom`.
  - Verified cleanly via `npm run verify`: `microscope` chunk `31.12 kB` (**`9.44 kB` gzip**), all magnification, FOV, DOF, and 40× safeguard sanity checks passed.

### Group 3: Mitosis 3D Full Cell Cycle Rebuild (Completed)
- **Full 7-Stage Cell Cycle (`src/features/biology/mitosis/`, `biologyConfigs.js`):**
  - Expanded timeline across `Interphase (G1→S→G2)`, `Prophase`, `Prometaphase`, `Metaphase`, `Anaphase`, `Telophase`, and `Cytokinesis` with coiled `TubeGeometry` sister chromatids, centromeres, kinetochores, migrating orthogonal centriole pairs, dynamic `Float32Array` spindle fibers, nuclear envelope dissolution/re-formation, and Animal cleavage furrow vs Plant cell-plate toggle.
  - Added 4 camera presets (`1` Side, `2` Pole, `3` Cross-Section, `4` Follow Chromosome), `0.5×` slow-motion toggle, live Chromosomes/Chromatids/DNA-content (`2C → 4C → 2C`) tracker + `"In humans: 46 → 92 → 46"` note, live inline SVG DNA-content curve, procedural `"Real cell"` stained micrograph `<canvas>` per stage, **Identify Stage** challenge, **Order PMAT** challenge, and Anaphase nondisjunction Predict-First prompt.
  - Verified cleanly via `npm run verify`: `mitosis` chunk `33.59 kB` (**`9.92 kB` gzip**), `oxlint` 0 warnings/errors across 138 files, all full cell-cycle & DNA sanity assertions passed.

### Group 4: Polish Physics (Ohm's Law, Pendulum, Reflection, Refraction) (Completed)
- **Ohm's Law (`src/features/physics/ohms-law/`):**
  - Switched 3D scene to `LabRoom`, added bevelled breadboard rim, brass resistor end caps, additive bulb glow halo in non-Low mode, and `Annotation` pins.
  - Added `"What's happening inside?"` `ConceptLens` (**Particle View** `<canvas>`) showing free electrons drifting faster with higher current `I` and metallic lattice ions vibrating harder as thermal power `P = I²R` increases, plus live `V = I × R` formula readout.
- **Simple Pendulum (`src/features/physics/pendulum/`):**
  - Switched 3D scene to `LabRoom`, added brass gantry footings and `Annotation` on Pivot, plus toggling tangential velocity (`v`, cyan) and restoring acceleration (`a`, rose) 3D vectors on the swinging bob.
  - Added live **Kinetic (`Eₖ`) vs Potential (`Eₚ`) Energy Bar** swapping during swing and a dedicated **10-Oscillation Lab Stopwatch** (`t₁₀ / 10` average period + Notebook logger).
- **Reflection & Refraction (`src/features/physics/reflection/`, `refraction/`, `WavefrontViewCanvas.jsx`):**
  - Switched both 3D scenes to `LabRoom` with bevelled optics, `Annotation` callouts, and Refraction `AngleArc` markers (`θ₁`, `θ₂` / `θᵣ` on TIR) + additive glow beams.
  - Added `"What's happening inside?"` `ConceptLens` (**Wavefront View** `<canvas>`) visualizing parallel wavefronts reflecting symmetrically (`θᵢ = θᵣ`) or refracting across media boundaries with live speed readouts (`v = c/n`) and live updating Reflection & Snell formulas.
- **Verification:** `npm run verify` passed cleanly (`oxlint`: 0 warnings/errors across 139 files; all 6 physics/chemistry/biology sanity check groups passed; `ohms-law` `8.77 kB` gzip, `pendulum` `8.70 kB` gzip, `reflection` `7.60 kB` gzip, `refraction` `5.34 kB` gzip; shell JS `91.00 kB` gzip).
