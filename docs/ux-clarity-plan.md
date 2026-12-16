# UX Clarity Pass — Audit & Implementation Plan

Target audience: rural high-school students (ages 13–17) and teachers.  
Constraints: no new npm dependencies, offline-first PWA precaching preserved, Low-Power / 2D Classic modes & Legacy* fallbacks preserved, focus traps / `LiveReadoutRegion` / reduced-motion preserved, CSS variables only (Observatory / Daylight / High-Contrast), `model.js` math untouched.

---

## 1. Audit: Every Place Experiment Names Currently Render

Across all 12 experiments (11 listed + `refraction-of-light`):
- **Page `<h1>`** (`src/pages/ExperimentPage.jsx:285-290`): renders `experiment.title` from `src/data/experiments.js`.
- **Global Header** (`src/components/layout/Header.jsx:96-101`): currently renders `<h2>Welcome to the Lab</h2>` (or `Welcome, <name>`) on **all** routes — no lab title or breadcrumb yet. (Note: `src/components/layout/Sidebar.jsx:90` renders `<h1>Aurora Lab</h1>` as the brand wordmark.)
- **Modals**:
  - `src/learning/LabNotebook/LabNotebookModal.jsx:332-334` renders `{resolvedTitle}` under `Virtual Lab Notebook`.
  - `src/learning/CompletionReport/CompletionReportModal.jsx:103-108` renders `<h2>{finalTitle}</h2>`.

Per-experiment rendering sites:

| # | ID | `ExperimentPage` `<h1>` | Feature `index.jsx` Toolbar `<h2>` | `ExperimentGuidePanel` Header | `LabNotebookModal` Title | `CompletionReportModal` Title | Legacy 2D Fallback `<h2>` |
|---|---|---|---|---|---|---|---|
| 1 | `reflection-of-light` | `Reflection of Light` | `Reflection of Light 3D Optics Lab` (`reflection/index.jsx:303`) | `Reflection of Light (3D)` (`reflectionConfig.js:12`) | `Reflection of Light 3D Optics Lab` | `Optics & Light Reflection Mastery` | `ReflectionOfLightExperiment.jsx` toolbar `<h2>` |
| 2 | `ohms-law` | `Ohm's Law` | `Ohm's Law 3D Electrical Circuit` (`ohms-law/index.jsx:390`) | — | `Ohm's Law 3D Circuit Lab` | `Ohm's Law Mastery Certificate` | `OhmsLawExperiment.jsx:359` toolbar `<h2>` |
| 3 | `simple-pendulum` | `Simple Pendulum` | `Simple Pendulum 3D Harmonic Lab` (`pendulum/index.jsx:314`) | — | `Simple Pendulum 3D Lab` | `Simple Pendulum Mastery Certificate` | `SimplePendulumExperiment.jsx:454` toolbar `<h2>` |
| 4 | `projectile-motion` | `Projectile Motion` | `Projectile Motion 3D Range` (`projectile/index.jsx:129`) | — | `Projectile Motion 3D Lab` | `Projectile Kinematics Mastery` | Inline `2D Classic Summary` (`projectile/index.jsx:205`) |
| 5 | `acids-and-bases` | `Acids and Bases` | `Acids, Bases & pH Indicators 3D` (`acids-bases/index.jsx:263`) | — | `Acids, Bases & Indicators 3D` | `Acids, Bases & Indicators Mastery` | `AcidsBasesExperiment.jsx:346` toolbar `<h2>` |
| 6 | `reaction-rate` | `Reaction Rate` | `Reaction Rate & 3D Collision Theory` (`reaction-rate/index.jsx:192`) | — | `Reaction Rate 3D Kinetics` | `Reaction Kinetics Mastery` | `ReactionRateExperiment.jsx:365` toolbar `<h2>` |
| 7 | `separation-of-mixtures` | `Separation of Mixtures` | `Separation of Mixtures 3D` (`separation/index.jsx:185`) | — | `Separation of Mixtures` (via `config`) | `Separation of Mixtures Mastery` | `SeparationExperiment.jsx:54` `<h2>` |
| 8 | `physical-chemical-changes` | `Physical & Chemical Changes` | `Physical vs. Chemical Changes 3D` (`changes/index.jsx:190`) | — | `Physical vs. Chemical Changes` (via `config`) | `Physical vs. Chemical Changes Mastery` | `PhysicalChemicalChangesExperiment.jsx:121` `<h2>` |
| 9 | `cell-explorer` | `Plant & Animal Cell Explorer` | *(None — switcher pills in toolbar)* | — | `Cutaway Cell Explorer 3D` | `Eukaryotic Cell Explorer Mastery` | Inline `2D Cell Comparison` (`cell-explorer/index.jsx:421`) |
| 10 | `virtual-microscope` | `Virtual Compound Microscope` | *(None — slide selector pills in toolbar)* | — | `Virtual Compound Microscope Lab` | `Compound Microscopy Mastery` | Inline `2D Eyepiece Active` (`microscope/index.jsx:756`) |
| 11 | `mitosis-stages` | `Mitosis & Cell Division (3D)` | `Mitosis 3D (Interphase → Cytokinesis)` (`mitosis/index.jsx:441`) | — | `Mitosis & Cell Division (3D)` (via `config`) | `Mitosis Cell Division Mastery` | Inline `2D Stage View: ...` (`mitosis/index.jsx:596`) |
| 12 | `refraction-of-light` *(unlisted)* | `Refraction of Light` | `Refraction & Snell's Law 3D Lab` (`refraction/index.jsx:124`) | — | `Refraction & Snell's Law 3D` | `Refraction & Snell's Law Mastery` | `RefractionExperiment.jsx:74` `<h2>` |

**Summary of duplicate mentions to remove in Task 2**:
- Every `features/*/*/index.jsx` toolbar `<h2>` (9 modules) will be replaced with a concise 1-line "What to observe" / Aim line (or omitted when the toolbar already holds mode/slide selectors).
- `ExperimentGuidePanel` header (`reflection`) will change from `{config.title}` to `Experiment Guide · Step X of N`.
- `Header.jsx` will show `<Subject> Lab > <Experiment Name>` on `/experiment/:id` (the only allowed second mention), `<Subject> Lab` on `/physics`, `/chemistry`, `/biology`, and the welcome greeting on `/`.
- Legacy 2D fallback modules rendered inside `ExperimentPage.jsx` will hide/demote redundant `<h2>` headers when embedded so the single `<h1>` in `ExperimentPage.jsx` remains authoritative.

---

## 2. Audit: Guided Steps vs. Custom Step Logic

| Experiment | `learning/configs/*` File | `config.steps` | `currentStep` State | Custom Step / Task / Workflow Logic |
|---|---|---|---|---|
| `reflection-of-light` | `reflectionConfig.js` | `REFLECTION_STEPS` (8 steps) | Yes (`1..8` in `reflection/index.jsx`) | Uses `ExperimentGuidePanel` + `LabAssistantPanel` + `Guided Mode` / `Free Mode` toggle |
| `ohms-law` | `ohmsConfig.js` | `OHMS_CHALLENGES` (4 challenges) | No (`selectedChallengeIdx` `0..3`) | Guided Challenges card (`1..4`, `Apply Preset`, `Check Answer`) + `PredictFirstPrompt` |
| `simple-pendulum` | `pendulumConfig.js` | `PENDULUM_TASKS` (5 tasks) | No (`selectedTaskIdx` `0..4`) | Guided Tasks card (`1..5`, `Apply Preset`, `Check Answer`) + `10-Oscillation Lab Stopwatch` + `PredictFirstPrompt` |
| `projectile-motion` | **Missing** | None | No | Inline `PredictFirstPrompt` + `Target Hits` (`hits / attempts`) |
| `refraction-of-light` | **Missing** | None | No | Inline `PredictFirstPrompt` + `Refraction Metrics` |
| `acids-and-bases` | `chemistryConfigs.js` | `[]` | No | Solution testing + `AcidsBasesSortingChallenge` (7 solutions into 3 buckets) + `PredictFirstPrompt` |
| `reaction-rate` | `chemistryConfigs.js` | `[]` | No | 4 `INVESTIGATION_PRESETS` + Dual flask run + `ReactionRateComparison` + `PredictFirstPrompt` |
| `separation-of-mixtures` | `chemistryConfigs.js` | `[]` | Custom (`stage`) | Step-locked `SEPARATION_STEPS` (`dissolve` → `filter` → `evaporate`) enforced by `canPerformSeparationStep()` in `separation/model.js` |
| `physical-chemical-changes` | `chemistryConfigs.js` | `[]` | No | 4 `CHANGE_STATIONS` (`Run Transformation` + `Physical Change` / `Chemical Change` classify) + `PredictFirstPrompt` |
| `cell-explorer` | `biologyConfigs.js` | `[]` | Custom (`proteinJourneyStep`, `quizIdx`) | 4-step `Protein's Journey (8s)` tour + 5-target `Quiz Mode` + `PredictFirstPrompt` |
| `virtual-microscope` | `biologyConfigs.js` | `[]` | Custom (`workflowChecks`) | 4 auto-checked `Microscopy Workflow Checklist` items + Sketch Pad (`Save to Notebook`) + `PredictFirstPrompt` |
| `mitosis-stages` | `biologyConfigs.js` | `[]` | No (`timeline`, `challengeTab`) | 7 `MITOSIS_STAGES` timeline buttons + `Identify Stage` / `Order PMAT` challenges + `PredictFirstPrompt` |

---

## 3. Audit: Exact On-Screen Control Labels per Experiment

All Procedure `doThis` instructions will reference **only** these verified UI labels:

1. **Reflection of Light** (`src/features/physics/reflection/index.jsx`):
   - Toolbar: `Play Intro` (`LessonBeatsPlayer`), `Guided Mode` / `Free Mode` (to become `Guided` / `Free explore`), `Notebook (N)`, `Report`, `Reset`
   - Stage bar: `1. Student View`, `2. Top-Down (Measure)`, `3. Cinematic`, `Reset View`, `Laser ON` / `Laser OFF`, `Coplanar`, `Slow-mo / Explain` (jargon labels to be simplified/tooltipped in Task 5)
   - Controls: `Angle of Incidence (degrees from Normal)` slider (`0`–`85`), quick-angle buttons `0°`, `30°`, `45°`, `55°`, `60°`, `75°`, `Normal On` / `Normal Off`, `Glossary`

2. **Ohm's Law** (`src/features/physics/ohms-law/index.jsx`):
   - Toolbar: `Play Intro`, `Notebook (N)`, `Report`, `Terms`, `Reset`
   - Stage bar: `1. Overview`, `2. Meter Close-Up`, `3. Top Schematic`, `Reset View`, `Switch CLOSED` / `Switch OPEN`, `Slow-mo / Explain`
   - Controls: `Voltage (V)` slider (`0`–`20`), `Resistance (Ω)` slider (`1`–`100`)
   - Challenges: `1`, `2`, `3`, `4`, `Apply Preset`, `Check Answer`

3. **Simple Pendulum** (`src/features/physics/pendulum/index.jsx`):
   - Toolbar: `Play Intro`, `Notebook (N)`, `Report`, `Terms`, `Reset`
   - Stage bar: `1. Front View`, `2. Side Angle`, `3. Arc Overview`, `Pause` / `Release`, `Vectors (v, a)`, `Slow-mo / Explain`
   - Stopwatch: `Start 10 Cycles` / `Re-time 10` / `Cancel`, `Log T_avg`
   - Controls: `String Length (cm)` slider (`10`–`100`), `Release Angle (θ₀)` slider (`5`–`45`), `Gravity Environment:` buttons `Earth (9.8)`, `Moon (1.62)`, `Mars (3.72)`, `Jupiter (24.79)`
   - Tasks: `1`–`5`, `Apply Preset`, `Check Answer`

4. **Projectile Motion** (`src/features/physics/projectile/index.jsx`):
   - Toolbar: `Play Intro`, `Launch Projectile`, `Notebook (N)`, `Report`, `Reset`
   - Controls: `Launch Speed (v₀)` slider (`8`–`28`), `Launch Angle (θ)` slider (`10`–`80`), `Platform Height (h₀)` slider (`0`–`10`), `Target Distance` slider (`10`–`55`)

5. **Refraction of Light** (`src/features/physics/refraction/index.jsx`):
   - Toolbar: `Play Intro`, `Notebook (N)`, `Report`, `Reset`
   - Stage bar: `Medium 1:` select (`Air / Vacuum (1)`, `Water (1.333)`, `Crown Glass (1.52)`, `Flint Glass (1.66)`, `Diamond (2.417)`), `Medium 2:` select, `Dispersion (High)` (visible in High quality)
   - Controls: `Angle of Incidence (θ₁)` slider (`0`–`85`)

6. **Acids and Bases** (`src/features/chemistry/acids-bases/index.jsx`):
   - Toolbar: `Play Intro`, `Notebook (N)`, `Report`, `Terms`, `Reset`
   - Stage bar: `1. Bench`, `2. Tube Close-Up`, `3. Reagent Shelf`, `+ Universal Indicator`, `Dip Red Litmus`, `Dip Blue Litmus`, `Rinse Tube`
   - Right panel: `Select Solution to Pour or Classify` buttons (`Lemon Juice`, `Vinegar`, `Pure Water`, `Baking Soda Solution`, `Soap Solution`, `Hydrochloric Acid`, `Sodium Hydroxide`)
   - Sorting Challenge: category buckets (`Acidic (pH < 7)`, `Neutral (pH = 7)`, `Basic / Alkaline (pH > 7)`), `Reset Sorting`

7. **Reaction Rate** (`src/features/chemistry/reaction-rate/index.jsx`):
   - Toolbar: `Play Intro`, `Start Both Vessels` / `Pause Both`, `Notebook (N)`, `Report`, `Terms`, `Reset`
   - Presets bar (`Investigation Presets:`): `Effect of Temperature`, `Effect of Concentration`, `Effect of Surface Area`, `Effect of Catalyst`
   - Stage bar: `1. Dual Bench`, `2. Particle Chamber`, `3. Flasks`, `Inspect:` `Flask A` / `Flask B`
   - Per-flask controls (`Flask A (Control)`, `Flask B (Comparison)`): `Temperature` slider (`15`–`75`), `[HCl] Concentration` slider (`0.5`–`3.0`), `Solid: Lumps` / `Solid: Powder (2.6×)`, `+ Catalyst` / `Catalyst ON`

8. **Separation of Mixtures** (`src/features/chemistry/separation/index.jsx`):
   - Toolbar: term buttons (`Differential Solubility`, `Gravity Filtration`, `Thermal Evaporation`), `Notebook (N)`, `Report`, `Reset`
   - Intro: `Play Intro` (`LessonBeatsPlayer`)
   - Stage bar: `bench`, `filtration`, `evaporation`
   - Procedure buttons: `Step 1: Add Water & Stir`, `Step 2: Gravity Filtration`, `Step 3: Heat & Evaporate`

9. **Physical & Chemical Changes** (`src/features/chemistry/changes/index.jsx`):
   - Toolbar: term buttons (`Physical Change`, `Chemical Change`), `Notebook (N)`, `Report`, `Reset`
   - Intro: `Play Intro` (`LessonBeatsPlayer`)
   - Stage bar: `bench`, `physical`, `chemical`
   - Station controls: `Melting Ice Cube`, `Dissolving Sugar`, `Rusting Iron Nail`, `Burning Paper Strip`, `Run Transformation: <Name>`, `Scrub Transformation` slider (`0`–`100`), `Physical Change`, `Chemical Change`

10. **Plant & Animal Cell Explorer** (`src/features/biology/cell-explorer/index.jsx`):
    - Toolbar: `Plant Cell`, `Animal Cell`, `Compare Side-by-Side`, `Play Intro`, `Protein's Journey (8s)`, `Quiz Mode`, `Notebook (N)`, `Report`, `Reset`
    - Stage bar: `1. Cutaway`, `2. Top-Down`, `3. Profile`, `Labels On` / `Labels Off`
    - Right controls: `Explode Organelles (Leader Lines)` slider (`0`–`100`), `Cutaway Layers` (`Cell Wall`, `Membrane`, `Cytoplasm`, `Cytoskeleton`), organelle pill buttons (`Nucleus & Nucleolus`, `Mitochondria`, `Rough ER`, `Smooth ER`, `Golgi Apparatus`, `Chloroplast`, `Central Vacuole`, `Cell Wall`, `Lysosomes`, `Centrioles`), `Deep Concept`, animation button (`mRNA Transcript Exit`, etc.)

11. **Virtual Compound Microscope** (`src/features/biology/microscope/index.jsx`):
    - Toolbar: slide buttons (`Onion Epidermis`, `Human Cheek Cells`, `Pond Water`), `Play Intro`, `Label Parts` / `Labels On`, `Terms`, `Notebook (N)`, `Report`, `Reset`
    - Stage bar: `1. Body`, `2. Stage`, `3. Front`
    - Controls: `4x`, `10x`, `40x` objective buttons, `Coarse Focus` slider (`10`–`95`), `Fine Focus` slider (`-15`–`15`), `Light Lamp` slider (`10`–`100`), `Iris Diaphragm` slider (`20`–`100`), `Stage X` slider (`-45`–`45`), `Stage Y` slider (`-45`–`45`)
    - Eyepiece Sketch Pad: `Clear`, `Save to Notebook`

12. **Mitosis & Cell Division (3D)** (`src/features/biology/mitosis/index.jsx`):
    - Toolbar: term buttons (`Interphase (G1, S, G2)`, `Prophase`, `Prometaphase`, `Metaphase`, `Anaphase`, `Telophase`, `Cytokinesis`), `Notebook (N)`, `Report`, `Reset`
    - Intro: `Play Intro` (`LessonBeatsPlayer`)
    - Stage bar: `1 Side`, `2 Pole`, `3 Cross`, `4 Follow`, `Animal (Furrow)`, `Plant (Cell Plate)`
    - Timeline: `Play Cycle` / `Pause`, `1× Normal` / `0.5× Slow`, timeline scrubber (`0`–`100`), 7 stage jump buttons (`Interphase`, `Prophase`, `Prometaphase`, `Metaphase`, `Anaphase`, `Telophase`, `Cytokinesis`)
    - Challenges: `Identify Stage` (`Next slide`, stage choice buttons), `Order PMAT` (`Clear`, stage buttons, `Verify Sequence (X/4)`)

---

## 4. Data Schema & Component Plan (Tasks 1–5)

### A. Data Schemas

#### 1. `src/data/experiments.js` (Task 1)
Extend every listed + unlisted experiment object with:
```js
{
  id: string,
  title: string,
  subject: 'Physics' | 'Chemistry' | 'Biology',
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  estimatedTime: string,
  description: string,
  learningOutcome: string, // Plain sentence: "You will learn: ..."
  topics: string[],        // 2-3 concise tags, e.g. ['Mirrors', 'Light Rays', 'Angles']
  icon: string,
  color: 'physics' | 'chemistry' | 'biology',
  featured: boolean,
}
```

#### 2. `src/learning/schema.js` — `createExperimentConfig` (Task 3 & 4)
Extend `createExperimentConfig(partial)` with safe defaults:
```js
aim: partial.aim || '',
requirements: {
  apparatus: partial.requirements?.apparatus || [], // [{ name: string, role: string }]
  variables: {
    change: partial.requirements?.variables?.change || [],
    measure: partial.requirements?.variables?.measure || [],
    keepSame: partial.requirements?.variables?.keepSame || [],
  },
  priorKnowledge: partial.requirements?.priorKnowledge || [],
},
procedure: (partial.procedure || []).map((step, idx) => ({
  id: step.id ?? idx + 1,
  title: step.title || `Step ${idx + 1}`,
  doThis: step.doThis || '',
  observe: step.observe || '',
  expect: step.expect || '',
  recordThis: step.recordThis || '',
  controlHint: step.controlHint || '', // exact control label or id for subtle UI highlight
})),
takeaway: partial.takeaway || '', // "What you just proved: ..."
safetyNote: partial.safetyNote || '',
```
Also add `projectileConfig` and `refractionConfig` (in `src/learning/configs/physicsConfigs.js`) and register a lookup map `EXPERIMENT_CONFIGS` (`src/learning/configs/index.js`) so `ExperimentPage.jsx`, `ExperimentBrief`, `LabNotebookModal`, and `CompletionReportModal` can always resolve `config` by `experiment.id` (for both 3D and Legacy 2D views).

#### 3. `src/learning/progressStore.js` (Task 3)
Add persisted `briefSeen: {}` (`{ [experimentId]: true }`) and `markBriefSeen(id)` action (plus reset in `resetProgress`).

---

### B. Unified Step System Plan (One Step System per Experiment)

To guarantee **one unified step system per experiment**:
1. Every experiment config provides a canonical `procedure` array (5–8 steps, numbered `1..N`).
2. `ExperimentShell` (and `useProcedureProgress` hook) manages a single `currentStep` (`1..procedure.length`), `completedSteps` (`Set` / map of step IDs), and `mode` (`'guided' | 'free'`).
3. **Reconciliation with existing experiment logic**:
   - **Reflection**: `reflectionConfig.procedure` has 8 steps aligned 1:1 with `REFLECTION_STEPS` (`id: 1..8`). `ExperimentGuidePanel` and `LabAssistantPanel` share the exact same `currentStep` with `ProcedureBar`. Auto-completion marks Step 5 done when `targetHit === true`, Step 8 done when `quizCompleted === true` (without ever blocking `Next`).
   - **Ohm's Law & Simple Pendulum**: `procedure` (6 steps each) is the single top-level step index. Selecting a Guided Challenge / Task or completing all challenges auto-marks the corresponding procedure step done; `ExperimentBrief` and `ProcedureBar` use the same `procedure`.
   - **Separation of Mixtures**: `procedure` (5 steps) maps steps 2, 3, 4 directly to `stage` (`dissolved`, `filtered`, `evaporated`). Performing `Step 1: Add Water & Stir`, `Step 2: Gravity Filtration`, `Step 3: Heat & Evaporate` auto-marks the matching procedure step done, while the chemical stage lock remains inside `separation/model.js` (`canPerformSeparationStep`) so the physical sequence is safe and `Next` in `ProcedureBar` is never blocked.
   - **Virtual Microscope**: `procedure` (5 steps) replaces the separate `Microscopy Workflow Checklist` status with unified `autoCompletedSteps` driven by `stageX`/`stageY` centered, `objectivePower >= 10 && focusMetrics.isInFocus`, and `sketchesSaved > 0`.
   - **Cell Explorer, Mitosis, Acids & Bases, Reaction Rate, Changes, Projectile, Refraction**: Each uses `procedure` (5–7 steps) with `autoCompletedSteps` computed from real model/UI state (e.g., `indicatorAdded`, `totalClassified >= 3`, `vesselB.elapsedTime > 1`, `classifiedCount >= 2`, `hits >= 1`, `snell.isTIR` observed).

---

### C. Component & File Plan by Task

- **Task 1 (Lab Landing Pages & Cards)**:
  - Create `src/components/labs/ExperimentCard.jsx` (number badge, title, `learningOutcome`, `topics` tags, difficulty, time, CTA `"Start experiment"`, optional `showSubject` prop so Lab pages omit redundant subject pills while `MyExperiments` & `FeaturedExperiments` keep them).
  - Create `src/components/labs/LabLanding.jsx` (Hero with `"Physics Lab"` / `"Chemistry Lab"` / `"Biology Lab"` + 1 plain subtitle sentence, `"In this lab"` clickable experiment chips that scroll to `#exp-<id>` or open on second click/button, `"N experiments"` count, no filler badges).
  - Update `src/data/experiments.js`, `src/pages/PhysicsLab.jsx`, `src/pages/ChemistryLab.jsx`, `src/pages/BiologyLab.jsx`, `src/pages/MyExperiments.jsx`, `src/components/dashboard/FeaturedExperiments.jsx`.

- **Task 2 (Single Experiment Name & Contextual Header)**:
  - Update `src/components/layout/Header.jsx` using `useLocation()` + `allExperimentsData`: Dashboard (`/`) keeps welcome greeting; `/physics`, `/chemistry`, `/biology` show lab name; `/experiments`, `/progress`, `/settings` show page title; `/experiment/:id` shows clickable breadcrumb `<Subject> Lab > <Experiment Name>` (only allowed second mention).
  - Update `src/pages/ExperimentPage.jsx`: keep single `<h1>{experiment.title}</h1>`, subject-aware back link (`"Back to Physics Lab"` etc.), compact `"3D"` / `"2D"` mode badge (removing `"Aurora 3D Module"` and `"Simulation Active & Ready"`).
  - Update `src/learning/GuidePanel/ExperimentGuidePanel.jsx` header to `"Experiment Guide · Step X of N"`.
  - Remove duplicate `<h2>` titles from all `features/*/*/index.jsx` toolbars (and Legacy 2D fallback toolbars when rendered inside `ExperimentPage`).

- **Task 3 (Aim, Requirements & Procedure Brief)**:
  - Extend `src/learning/schema.js` and `src/learning/progressStore.js` (`briefSeen`).
  - Populate `aim`, `requirements`, `procedure`, `takeaway`, `safetyNote` in `reflectionConfig.js`, `ohmsConfig.js`, `pendulumConfig.js`, `chemistryConfigs.js`, `biologyConfigs.js`, and new `src/learning/configs/physicsConfigs.js` (`projectileConfig`, `refractionConfig`), exported together via `src/learning/configs/index.js`.
  - Create `src/learning/Brief/ExperimentBrief.jsx` (`"Before you start"`, tabs **Aim | Requirements | Procedure**, interactive apparatus role chips, auto-open on first visit per experiment, collapses to `"Aim & Procedure"` button). Mount once in `ExperimentPage.jsx`.
  - Update `CompletionReportModal.jsx` and `LabNotebookModal.jsx` (TXT/CSV headers) to include Aim & Procedure.

- **Task 4 (Unified Step-by-Step Procedure Bar)**:
  - Create `src/learning/ProcedureBar/ProcedureBar.jsx` (sticky bar above stage: `Step X of N · Title`, `doThis`, Previous/Next, clickable dots with done ticks, `"Reset step"`, `"Guided | Free explore"` toggle with plain tooltips, final-step `takeaway` + direct Quiz / Report buttons).
  - Add subtle CSS-var active-control highlight helper (`data-control-highlight` / `.procedure-control-active` respecting `prefers-reduced-motion` and `[data-reduced-motion='true']`) in `src/index.css` / `tokens.css`.

- **Task 5 (Layout Polish & Shared `ExperimentShell`)**:
  - Merge/compact `ExperimentPage.jsx` header card (collapse description after first visit) so the 3D stage sits above the fold at `1366×768`.
  - Create `src/learning/ExperimentShell.jsx` combining toolbar, Brief trigger (`onOpenBrief` via context or props from `ExperimentPage.jsx`), `ProcedureBar`, responsive grid, and fullscreen support.
  - Migrate `reflection/index.jsx` first and verify, then migrate the remaining 11 `features/*/*/index.jsx`.
  - Update `src/components/layout/OnboardingTourModal.jsx` to mention **Aim & Procedure** and the **Procedure bar**.
  - Replace unexplained jargon with plain labels/tooltips:
    - `Student View` / `Top-Down (Measure)` / `Cinematic` → `Front View` / `Top View (Measure)` / `Side Angle`
    - `Coplanar` → `Flat Beam Plane` (with tooltip explaining 2nd Law)
    - `Slow-mo / Explain` → `Slow Motion & Labels`
    - `Laws & Apps` → `Laws & Real Uses`

- **Task 6 & Verification**:
  - Test `refraction-of-light` in 3D and 2D (note: Legacy 2D `RefractionExperiment.jsx:306-309` currently renders raw `$n_2 > n_1$` LaTeX syntax in JSX; will document in Task 6 report).
  - Add `scripts/check-procedure-labels.mjs` to verify every `controlHint` / quoted control label in `procedure[].doThis` exists in the corresponding experiment UI.

---

## Task 6: Catalogue Check — `refraction-of-light` (Report Only)

Inspected `src/data/experiments.js`, `src/pages/ExperimentPage.jsx`, `src/learning/configs/physicsConfigs.js`, `src/features/physics/refraction/{index.jsx,model.js,Scene3D.jsx}`, `src/features/physics/WavefrontViewCanvas.jsx`, `src/components/experiments/physics/RefractionExperiment.jsx`, and `src/features/physics/modelSanity.mjs`. The `unlistedExperiments` array in `src/data/experiments.js` was **not** modified.

- **Verdict: Nearly ready — keep in `unlistedExperiments` until one 2D text bug is fixed.**
- **What already works well:**
  - `model.js` passes `modelSanity.mjs` Snell's Law and Total Internal Reflection (TIR) checks.
  - 3D mode (`refraction/index.jsx`, `Scene3D.jsx`) renders `ExperimentBrief`, `ExperimentShell`, unified 5-step `ProcedureBar`, `Medium 1:` / `Medium 2:` selectors, `Angle of Incidence (θ₁)` slider, live `WavefrontViewCanvas` wave-speed panel, `PredictFirstPrompt`, Notebook, Report, and `LiveReadoutRegion`.
  - 2D Classic fallback (`RefractionExperiment.jsx`) provides a clear SVG protractor ray diagram, media dropdowns, slider, critical-angle card, and TIR banner when `!canRender3D`.
- **Gaps found (why it should stay unlisted until a quick follow-up fix):**
  1. **Raw LaTeX in Legacy 2D (`RefractionExperiment.jsx:305-308`):** The "Scientific Principle" box renders literal `$n_2 > n_1$`, `$\theta_2 < \theta_1$`, and `$n_1 > n_2$` strings in plain JSX instead of Unicode (`n₂ > n₁`, `θ₂ < θ₁`, `n₁ > n₂`). Students in 2D / Low-Power mode see raw dollar-sign syntax.
  2. **Minor 3D parity polish (optional):** `refraction/index.jsx` binds keyboard presets `1`/`2` (`student` / `topdown`) via `useCameraPresetKeys` but does not show clickable camera-view buttons in the stage header or a `Terms` glossary modal button (`onOpenTerms`), unlike Reflection, Ohm's Law, and Pendulum.
  3. **Browser verification note:** Static/code and build checks confirm component wiring and math sanity; live WebGL/canvas visual QA should be clicked through once after fixing lines 305–308 before promoting `refraction-of-light` into `experimentsData`.
