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
