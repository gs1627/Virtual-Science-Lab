# Architectural & Design Decisions Log

Decisions made when resolving ambiguities toward lighter, more offline-friendly, and more educational outcomes.

---

## Phase 0
1. **Git baseline initialization (`main` → `feature/aurora-3d`):**
   - The workspace arrived as a zip extraction without `.git`. Initialized a local Git repository in `Virtual-Science-Lab-main/` with the unmodified baseline committed on `main`, then created `feature/aurora-3d` so all phase diffs remain cleanly reviewable against baseline.
2. **TermExplanationModal vs `reflectionData.js` field mismatch noted for Phase 2:**
   - Audited `TermExplanationModal.jsx` and found it reads `term.explanation` / `term.misconception` and `app.description` / `app.badge`, while `reflectionData.js` exports `simpleExplanation` / `practicalExample` / `realWorld` and `app.desc`. Preserved untouched in Phase 0; will unify cleanly via `learning/schema.js` in Phase 2.
3. **Catalog count alignment noted for Phase 1/3/5:**
   - Current UI labels say "4 Physics" / "8 experiments" while `experimentsData` lists 7 (with `refraction-of-light` unlisted). Will keep `refraction-of-light` accessible at `/experiment/refraction-of-light` and update catalog counts dynamically from `experimentsData` as Projectile Motion and Biology modules are added.

---

## Phase 1A
4. **Latin-only self-hosted font CSS (`src/styles/fonts.css`):**
   - Instead of importing `@fontsource-variable/*/index.css` (which emits Cyrillic, Greek, and Vietnamese `.woff2` files into `dist/assets/`), `src/styles/fonts.css` defines only the Latin `@font-face` rules with `font-display: swap`. This trims unused font files from future offline PWA precache while keeping 100% offline self-hosting.
5. **Vite 8 / Rolldown chunk splitting (`vite.config.js`):**
   - Vite 8 (Rolldown) requires `manualChunks` to be a function and defaults `includeDependenciesRecursively: true`, which pulled `three` into `drei`. Using `rollupOptions.output.codeSplitting` with `includeDependenciesRecursively: false` and explicit `priority` cleanly isolates `three`, `r3f`, `drei`, `recharts`, and `motion` into dedicated chunks and keeps `three` / `react-reconciler` out of the initial `index` shell.
6. **Zero-visual-change guard in Phase 1A:**
   - `ThemeProvider` resolves `prefers-color-scheme` on first run and updates `data-theme`, `data-contrast`, `data-reduced-motion`, and `data-quality` on `<html>`, while `src/index.css` preserves `#F8FAFC` / `#172033` defaults until Phase 1B migrates the shell components to Aurora tokens.

---

## Phase 1B
7. **Legacy Surface Scope (`.legacy-surface`) for Unmigrated Experiments:**
   - `ExperimentPage.jsx` wraps experiment content inside `.legacy-surface` (`#F8FAFC` background / `#172033` text) until each experiment's UI is migrated to Aurora tokens.
   - Wrapped experiments in Phase 1B: `reflection-of-light`, `ohms-law`, `simple-pendulum`, `refraction-of-light`, `acids-and-bases`, `reaction-rate`, `separation-of-mixtures`, `physical-chemical-changes`.
8. **Zero-`three` Dashboard Fallback:**
   - `HeroSection.jsx` lazy-imports `Hero3DCluster.jsx` only after `requestIdleCallback` and only when `!isLowPower && !classic2DMode && webgl2 && !saveData && !slowConnection && inView && tabVisible`; otherwise renders an inline SVG/CSS poster so Low-Power and slow connections never download `three`, `r3f`, or `drei` on `/`.

---

## Phase 3
9. **Procedural Additive Glow over `@react-three/postprocessing`:**
   - Kept `@react-three/postprocessing` uninstalled in Phase 3 to avoid React 19 peer dependency conflicts and ~150+ KB extra vendor weight; used additive-blended glow meshes in High/Balanced and flat emissive cylinders in Low-Power mode (with zero postprocessing in Low mode).
10. **Remaining `.legacy-surface` Experiments:**
   - All 5 Physics experiments (`reflection-of-light`, `ohms-law`, `simple-pendulum`, `refraction-of-light`, `projectile-motion`) now render natively in Aurora Observatory/Daylight tokens and only fall back to `.legacy-surface` + `Legacy*` 2D components when WebGL2 is unavailable or 2D Classic mode is enabled.
   - Chemistry & Biology experiments were migrated in Phases 4 & 5 (`acids-and-bases`, `reaction-rate`, `separation-of-mixtures`, `physical-chemical-changes`, `cell-explorer`, `virtual-microscope`, `mitosis-stages`). Only preserved 2D sub-components (`AcidsBasesSortingChallenge`, `ReactionRateComparison`) and error-boundary fallbacks remain inside `.legacy-surface`.

---

## Phase 4 & 5
11. **Shared Chemistry Apparatus & Procedural Microscope Eyepiece:**
   - Built shared procedural `LabMaterials.jsx` (`GlassMaterial`, `LiquidMaterial`, `LiquidBubbles`) and `ChemApparatus.jsx` instead of importing external meshes.
   - Rendered the Virtual Microscope eyepiece using a procedural 2D `<canvas>` with CSS blur driven by `focusError` rather than a WebGL blur post-pass, keeping CPU/GPU load low on classroom hardware.

---

## Phase 6
12. **Deterministic Build-Time Service Worker vs `vite-plugin-pwa`:**
   - Checked `vite-plugin-pwa@2.0.0` (supports Vite `^8.0.0` in peerDependencies), but Workbox's internal `rollup`/`terser` worker deadlocked after Vite 8's Rolldown bundle phase on Windows Node 24.
   - Replaced `vite-plugin-pwa` with a build-only Vite hook (`auroraOfflinePwaPlugin` in `vite.config.js`) + `public/sw.js` + `public/manifest.webmanifest` + generated `192px`/`512px` PNG & SVG icons. This precaches every built chunk/font/icon (`2.62 MB`), deletes old caches on activate, serves `/index.html` for deep links offline, and prompts users before reloading on updates.

---

## Phase 7
13. **Real Local Progress Replacing Mock `progressData`:**
   - Removed hard-coded `progressData` from `src/data/experiments.js` and replaced it with `useProgressStore` (`aurora-lab-progress-v1`), updating completed modules, hours, charts, and earned badges dynamically from `CompletionReportModal` and `LabNotebookModal` usage.
