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
