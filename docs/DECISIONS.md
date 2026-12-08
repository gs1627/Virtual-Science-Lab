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
