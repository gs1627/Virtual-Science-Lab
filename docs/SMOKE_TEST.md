# Manual Smoke-Test Checklist — Virtual Science Lab

Run this checklist at the end of every phase to confirm zero regressions across all routes, experiments, and shared learning flows.

---

## 1. Routes & Navigation
- [ ] `/` (Dashboard): Hero renders cleanly, Subject Cards navigate, Featured Experiments search/filter works, Dr. Nova quick prompts respond, Weekly Progress renders.
- [ ] `/physics` (Physics Lab): Lists all Physics experiments; cards launch `/experiment/:id`.
- [ ] `/chemistry` (Chemistry Lab): Lists all Chemistry experiments; cards launch `/experiment/:id`.
- [ ] `/biology` (Biology Lab — Phase 1+): Route loads cleanly (placeholder in Phase 1, full 3D modules in Phase 5).
- [ ] `/experiments` (All Experiments): Search input + subject filter (`All`, `Physics`, `Chemistry`, `Biology`) work accurately.
- [ ] `/progress` (My Progress): Stats, charts, and badges render without console errors.
- [ ] `/settings` (Settings): Graphics mode, Theme (Observatory/Daylight), Reduced Motion, Sound, and Hints save and persist across page reload (Phase 1+).
- [ ] Responsive layout check at `1366×768` and `1024×600` (no horizontal overflow, readable controls).

---

## 2. Per-Experiment End-to-End Flow
For **every** listed and unlisted experiment below, verify:
1. **Open** route `/experiment/:id` — simulation loads with zero console errors.
2. **Interact** — adjust sliders / drag items / toggle controls; verify live readouts update accurately.
3. **Add Notebook entry** — verify actions log to Notebook; add a custom student note; test Compare tab (where supported) and Export `.txt`/`.csv`.
4. **Open Completion Report** — complete tasks/quiz (or trigger report) and verify score, telemetry count, principles, and formulas.
5. **Open Assistant** — verify step guidance, contextual observations, and progressive hints advance.
6. **Open Term modal** — verify scientific definitions, formulas, and real-world applications open and switch cleanly.
7. **Reset** — trigger Reset, confirm dialog (when records > initial), and verify state + Notebook restore cleanly.

### Experiment Checklist
- [ ] `reflection-of-light` (`/experiment/reflection-of-light`):
  - Orbit/zoom 3D scene; change angle to `55°` (sensor hit); toggle laser & coplanar plane; Notebook compare (`reflection`); Step 8 quiz → Completion Report; Assistant hints; Term modal; Reset.
- [ ] `ohms-law` (`/experiment/ohms-law`):
  - Adjust voltage (`10V`) & resistance (`5Ω` → `2.00A`); toggle switch; check I-V graph; Notebook compare (`ohms`); submit all 4 challenges → Completion Report; Term modal; Reset.
- [ ] `simple-pendulum` (`/experiment/simple-pendulum`):
  - Adjust length (`50cm` → `T≈1.42s`, `100cm` → `T≈2.01s`); switch gravity (Earth/Moon/Jupiter); pause/play; Notebook compare (`pendulum`); submit all 5 tasks → Completion Report; Term modal; Reset.
- [ ] `refraction-of-light` (`/experiment/refraction-of-light`):
  - Switch Media 1 & Media 2 (e.g. Water → Air); increase angle past critical angle to trigger Total Internal Reflection; Reset. (Notebook/Report/Terms added in Phase 2/3.)
- [ ] `acids-and-bases` (`/experiment/acids-and-bases`):
  - Pour solutions; add Universal Indicator dropper; dip Red & Blue Litmus; sort all 7 solutions into Acidic/Neutral/Basic buckets; open Notebook; Reset.
- [ ] `reaction-rate` (`/experiment/reaction-rate`):
  - Apply investigation presets; drag/drop reagents & heater onto Flask A/B; start both vessels; inspect Particle Collision Viewer & comparison graph; open Notebook; Reset.
- [ ] `separation-of-mixtures` (`/experiment/separation-of-mixtures`):
  - Step through Dissolve → Filter → Evaporate; verify salt crystals appear; Reset.
- [ ] `physical-chemical-changes` (`/experiment/physical-chemical-changes`):
  - Test all 5 scenarios; submit Physical/Chemical predictions; verify feedback; Reset.

*(Additional experiments added in later phases: `projectile-motion` in Phase 3; `cell-explorer`, `virtual-microscope`, `mitosis-stages` in Phase 5.)*
