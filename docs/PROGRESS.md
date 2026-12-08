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
