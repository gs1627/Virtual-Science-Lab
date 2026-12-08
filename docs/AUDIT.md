# Codebase Audit — Virtual Science Lab (Baseline)

**Baseline commit:** `main` (`e649b6d`)  
**Audited on:** 2026-12-08  
**Tech baseline:** React 19.3.1, Vite 8.3.6, Tailwind CSS 4.3.5 (`@tailwindcss/vite`), React Router DOM 7.18.5, Three.js 0.187.0, `@react-three/fiber` 9.8.2, `@react-three/drei` 10.7.9, Framer Motion 14.11.1, Recharts 3.10.1, Lucide React 1.70.0, oxlint 1.90.0.

---

## 1. Global Shell, Routing, Styling & Data

- **Entry & Fonts (`index.html`, `src/main.jsx`, `src/index.css`)**:
  - `index.html` currently pulls `Inter` from `https://fonts.googleapis.com` (violates offline/zero-3rd-party requirement; will be replaced in Phase 1 with self-hosted `@fontsource-variable/*`).
  - `src/index.css` defines `@theme` tokens (`--color-main-bg: #F8FAFC`, `--color-primary-blue: #3B82F6`, `--color-chem-violet: #8B5CF6`, etc.) and light scrollbars.
- **Routing (`src/App.jsx`)**:
  - Uses `BrowserRouter` + synchronous imports (no `React.lazy` or `Suspense`).
  - Routes:
    - `/` → `Dashboard` (receives `searchQuery` from `Layout`)
    - `/physics` → `PhysicsLab`
    - `/chemistry` → `ChemistryLab`
    - `/experiments` → `MyExperiments`
    - `/progress` → `MyProgress`
    - `/settings` → `Settings`
    - `/experiment/:id` → `ExperimentPage`
- **Catalog & Progress Data (`src/data/experiments.js`)**:
  - `experimentsData`: 7 listed experiments (3 Physics: `reflection-of-light`, `ohms-law`, `simple-pendulum`; 4 Chemistry: `acids-and-bases`, `reaction-rate`, `separation-of-mixtures`, `physical-chemical-changes`).
  - `unlistedExperiments`: 1 Physics experiment (`refraction-of-light`, `featured: false`).
  - `allExperimentsData`: combines both (8 total).
  - Note: `Sidebar.jsx`, `SubjectCards.jsx`, `PhysicsLab.jsx`, `Header.jsx`, and `MyExperiments.jsx` display "4 Physics" / "8 experiments" while `experimentsData` only lists 3 Physics experiments (7 listed total).
  - `progressData`: hard-coded mock metrics (`experimentsCompleted: 5`, `totalExperiments: 7`, `learningHours: 14.5`, `badges: 6`, `totalBadges: 12`, `weeklyProgress`). `MyProgress.jsx` also hard-codes `monthlyData` and `badges`.
- **Settings (`src/pages/Settings.jsx`)**:
  - Static UI using local `useState` for toggles (`settingSections`) and uncontrolled inputs (`defaultValue`); no persistence (`localStorage`/store) and no graphics/theme settings.
- **Subject Pages (`PhysicsLab.jsx`, `ChemistryLab.jsx`)**:
  - Pure catalog pages rendering cards from `experimentsData` and navigating to `/experiment/:id`. No Biology page/subject exists.
- **Experiment Dispatcher (`src/pages/ExperimentPage.jsx`)**:
  - Looks up `experiment` in `allExperimentsData` by `:id` and selects the component via a `switch (experiment.id)`. Fallback default in `switch` renders `ReflectionOfLightExperiment`.

---

## 2. Shared Learning Tools & Coupling Inventory

| Component | Current Path | Coupling / Issues Found |
|---|---|---|
| `LabNotebookModal` | `src/components/experiments/common/LabNotebookModal.jsx` | Generic notebook list + `.txt` export + custom student notes (in-memory only, lost on close/reload), **plus** hard-coded `comparisonType` (`'ohms' \| 'pendulum' \| 'reflection'`) switching comparison math/UI. Chemistry experiments omit `comparisonType`. |
| `CompletionReportModal` | `src/components/experiments/common/CompletionReportModal.jsx` | Generic modal receiving `experimentTitle`, `principles[]`, `formulas[]`, `measurementsCount`, `score`, `realWorldApp`, `onRetry`, `onSwitchFreeMode`. Currently only used by Reflection, Ohm's Law, and Simple Pendulum. |
| `ResetConfirmationModal` | `src/components/experiments/common/ResetConfirmationModal.jsx` | Generic confirmation dialog reading `recordsCount`, `onConfirm`, `onClose`. Used by Reflection, Ohm's, Pendulum, Acids & Bases, and Reaction Rate. |
| `LabAssistantPanel` | `src/components/experiments/reflection/LabAssistantPanel.jsx` | Hard-coupled to `reflectionData.js` (`REFLECTION_STEPS`, `PROGRESSIVE_HINTS`) and Reflection-specific props (`angle`, `laserPower`, `targetHit`, etc.). |
| `ExperimentGuidePanel` | `src/components/experiments/reflection/ExperimentGuidePanel.jsx` | Hard-coupled to `reflectionData.js` (`REFLECTION_STEPS`) and Reflection objectives/story ("The Mystery of the Mirror"). |
| `TermExplanationModal` | `src/components/experiments/reflection/TermExplanationModal.jsx` | Hard-coupled to `reflectionData.js` (`SCIENTIFIC_TERMS`, `REAL_WORLD_APPLICATIONS`). Also has field-name mismatches vs `reflectionData.js` (`term.explanation`/`term.misconception` vs `simpleExplanation`/`practicalExample`, and `app.description`/`app.badge` vs `app.desc`). |
| `ContextualPopup` | `src/components/experiments/reflection/ContextualPopup.jsx` | Generic toast popup (`message`, `type`, `onDismiss`, 4.5s auto-dismiss), currently lives in `reflection/`. |
| `OhmsTermModal` | `src/components/experiments/physics/OhmsTermModal.jsx` | Separate term modal coupled to `ohmsData.js` (`OHMS_TERMS`, `REAL_WORLD_APPS`). |
| `PendulumTermModal` | `src/components/experiments/physics/PendulumTermModal.jsx` | Separate term modal coupled to `pendulumData.js` (`PENDULUM_TERMS`). |

---

## 3. Experiment-by-Experiment Contract Audit

### 3.1 Reflection of Light (`reflection-of-light`)
- **Entry Component:** `src/components/experiments/reflection/ReflectionOfLightExperiment.jsx`
- **Visual Renderer:** **True 3D (R3F + Drei)** via `ReflectionSimulationCanvas.jsx` → `ReflectionScene3D.jsx` (`<Canvas>` directly, no shared quality/stage wrapper).
- **State Shape:**
  - `experimentMode`: `'guided' | 'free'`
  - `isFullscreen`: `boolean`, `isExpanded`: `boolean`, `mobileTab`: `'guide' | 'simulation' | 'assistant'`
  - `angle`: `number` (`0`–`85`, default `45`), `laserPower`: `boolean` (default `true`)
  - `currentStep`: `number` (`1`–`8`), `preConceptAnswer`, `predictionAnswer`, `quizAnswers` (`{}`), `quizCompleted`: `boolean`
  - `targetAngle = 55`, `targetHit`: `Math.abs(angle - 55) <= 1 && laserPower`
  - `notebookRecords`: `Array<{ id, time, title, detail, resultValue }>`
  - Canvas-local state (`ReflectionSimulationCanvas.jsx`): `laserDistance` (`5.2`), `showNormal`, `showAngles`, `showIncidentRay`, `showReflectedRay`, `showCoplanarPlane`, `showProtractor`, `isAnimated`, `toast`.
- **Written to `LabNotebookModal`:**
  - Initial bench calibration, angle adjustments (`Angle Adjusted: X° ➔ Y°`), laser toggle, pre-concept hypothesis, prediction 1, quiz completion.
  - `currentState`: `{ 'Angle of Incidence (∠i)', 'Angle of Reflection (∠r)', 'Deviation Angle (δ)', 'Laser Status', 'Target Sensor (55°)', 'Law of Reflection', angle }`.
  - `comparisonType="reflection"` (compares `trialA.angle` vs `trialB.angle`).
- **Read by `CompletionReportModal`:**
  - `experimentTitle`: `"Optics & Light Reflection Mastery"`
  - `principles` (4 items), `formulas` (4 items), `measurementsCount`: `notebookRecords.length`, `score`: `quizScore` (`correct / total` over Step 8's 3 questions), `realWorldApp`, `onRetry`, `onSwitchFreeMode`.
- **Assistant / Term Data:** `reflectionData.js` (`SCIENTIFIC_TERMS`, `REAL_WORLD_APPLICATIONS`, `REFLECTION_STEPS`, `PROGRESSIVE_HINTS`) via `LabAssistantPanel`, `ExperimentGuidePanel`, `TermExplanationModal`.

---

### 3.2 Ohm's Law (`ohms-law`)
- **Entry Component:** `src/components/experiments/physics/OhmsLawExperiment.jsx`
- **Visual Renderer:** **2D/SVG** (`OhmsCircuitBoard.jsx`) + Recharts (`OhmsGraph.jsx`).
- **State Shape:**
  - `experimentMode`: `'guided' | 'free'`, `isFullscreen`: `boolean`
  - `voltage`: `number` (`0`–`20` V, default `10`), `resistance`: `number` (`1`–`100` Ω, default `10`), `isSwitchClosed`: `boolean` (default `true`)
  - Derived: `current = isSwitchClosed && resistance > 0 ? voltage / resistance : 0`, `currentMilliamps`, `powerWatts`
  - `explanation`: `{ title, message, type, timestamp }`
  - Challenges: `selectedChallengeIdx` (`0`–`3`), `userPredictions` (`{}`), `submittedChallenges` (`{}`)
  - `notebookRecords`: `Array<{ id, time, title, detail, resultValue }>`
- **Written to `LabNotebookModal`:**
  - Initial setup, voltage changes, resistance changes, switch open/close, challenge prediction submissions, reset events.
  - `currentState`: `{ 'Voltage (V)', 'Resistance (R)', 'Current (I)', 'Power (P)', 'Switch State', voltage, resistance, current }`.
  - `comparisonType="ohms"` (compares `voltage`, `resistance`, `current`, computes ΔV, ΔR, ΔI and ratio explanation).
- **Read by `CompletionReportModal`:**
  - `experimentTitle`: `"Ohm's Law Mastery Certificate"`
  - `principles` (4 items), `formulas` (4 items), `measurementsCount`: `notebookRecords.length`, `score`: `challengeScore` (across 4 `OHMS_CHALLENGES`), `realWorldApp`, `onRetry`, `onSwitchFreeMode`.
- **Assistant / Term Data:** `ohmsData.js` (`OHMS_TERMS`, `OHMS_CHALLENGES`, `REAL_WORLD_APPS`) via `OhmsTermModal` and inline challenge/explanation panels.

---

### 3.3 Simple Pendulum (`simple-pendulum`)
- **Entry Component:** `src/components/experiments/physics/SimplePendulumExperiment.jsx`
- **Visual Renderer:** **2D/SVG** (`PendulumMotionStage.jsx`) driven by `requestAnimationFrame` harmonic formula.
- **State Shape:**
  - `experimentMode`: `'guided' | 'free'`, `isFullscreen`: `boolean`
  - `lengthCm`: `number` (`10`–`100` cm, default `50`), `initialAngleDeg`: `number` (`5`–`45°`, default `15`), `selectedGravityKey`: `'earth' | 'moon' | 'jupiter'` (default `'earth'`)
  - Animation: `isRunning`: `boolean` (default `true`), `stopwatchTime`: `number`, `completedCycles`: `number`, `currentThetaDeg`: `number`
  - Derived: `theoreticalPeriod = 2π√(L/g)`, `omega = √(g/L)`, `naturalFrequency = 1/T`, `exactPeriod = T₀ * (1 + θ₀²/16)`
  - Tasks: `selectedTaskIdx` (`0`–`4`), `userPredictions` (`{}`), `submittedTasks` (`{}`)
  - `notebookRecords`: `Array<{ id, time, title, detail, resultValue }>`
- **Written to `LabNotebookModal`:**
  - Initial calibration, length changes, gravity changes, release angle changes, play/pause, task answer submissions, reset.
  - `currentState`: `{ 'Suspension Length', 'Gravitational Field', 'Release Amplitude', 'Calculated Period (T)', 'Natural Frequency (f)', 'Completed Cycles', 'Stopwatch Time', lengthCm, g, timePeriod, planet }`.
  - `comparisonType="pendulum"` (compares `lengthCm`, `g`, `timePeriod`, `planet`, computes ΔL, ΔT, and √L / 1/√g ratios).
- **Read by `CompletionReportModal`:**
  - `experimentTitle`: `"Simple Pendulum Mastery Certificate"`
  - `principles` (4 items), `formulas` (4 items), `measurementsCount`: `notebookRecords.length`, `score`: `taskScore` (across 5 `PENDULUM_TASKS`), `realWorldApp`, `onRetry`, `onSwitchFreeMode`.
- **Assistant / Term Data:** `pendulumData.js` (`GRAVITY_PRESETS`, `PENDULUM_TERMS`, `PENDULUM_TASKS`) via `PendulumTermModal` and inline task/explanation panels.

---

### 3.4 Refraction of Light (`refraction-of-light`, unlisted)
- **Entry Component:** `src/components/experiments/physics/RefractionExperiment.jsx`
- **Visual Renderer:** **2D/SVG** inline stage.
- **State Shape:**
  - `medium1Index`: `number` (`0`–`4`, default `0` Air), `medium2Index`: `number` (`0`–`4`, default `1` Water), `incidentAngle`: `number` (`0`–`85°`, default `45`).
  - Media (`MEDIA` inline): Air (`n=1.0`), Water (`n=1.333`), Crown Glass (`n=1.52`), Flint Glass (`n=1.66`), Diamond (`n=2.417`).
  - Derived: `sinR`, `isTIR`, `refractedAngle`, `criticalAngle`.
- **Notebook / Completion Report / Assistant / Term Data:** **None currently wired.** (Will gain full shared Notebook, Completion Report, Assistant, and Term support in Phase 2/3.)

---

### 3.5 Acids and Bases (`acids-and-bases`)
- **Entry Component:** `src/components/experiments/chemistry/AcidsBasesExperiment.jsx`
- **Visual Renderer:** **2D/SVG** (`AcidsBasesTestingBench.jsx`, `AcidsBasesSortingChallenge.jsx`).
- **State Shape:**
  - `isFullscreen`: `boolean`
  - `currentSolution`: item from `SOLUTIONS_DATA` (7 solutions, default `SOLUTIONS_DATA[0]` Lemon Juice)
  - `isFilled`: `boolean` (default `true`), `indicatorAdded`: `boolean`, `activeLitmus`: `'red' | 'blue' | null`, `isDroppingIndicator`: `boolean`
  - Drag/click selection: `draggingItem`, `isDragOverBench`, `selectedItem`
  - Sorting Challenge: `classifiedItems`: `{ acidic: [], neutral: [], basic: [] }`, `feedbackAlert`
  - `notebookRecords`: `Array<{ id, time, title, detail, resultValue }>`
- **Written to `LabNotebookModal`:**
  - Bench init, pouring solution, universal indicator test, red/blue litmus dip, classification verified/attempt.
  - `currentState`: `{ 'Current Solution', 'Chemical Formula', 'pH Value', 'Acidity Category', 'Universal Indicator', 'Litmus Tested', 'Categorized Count' }`.
  - No `comparisonType` currently passed.
- **Read by `CompletionReportModal`:** **Not wired yet** (uses `ResetConfirmationModal` only).
- **Assistant / Term Data:** Inline feedback banners + `SOLUTIONS_DATA` explanations in `acidsBasesData.js`. No Term modal yet.

---

### 3.6 Reaction Rate (`reaction-rate`)
- **Entry Component:** `src/components/experiments/chemistry/ReactionRateExperiment.jsx`
- **Visual Renderer:** **2D/SVG** (`ReactionVesselStation.jsx`, `ParticleCollisionViewer.jsx`, `ReactionRateComparison.jsx`).
- **State Shape:**
  - `isFullscreen`: `boolean`
  - `vesselA` & `vesselB`: `{ temperature, concentration, surfaceArea ('lumps'|'powder'), hasCatalyst, hasThermometer, gasVolume, elapsedTime, isRunning, isCompleted }`
  - `activePresetId`: `'temp' | 'conc' | 'surface' | ...`
  - `particleVesselId`: `'A' | 'B'`, `draggingItem`, `selectedItem`
  - `notebookRecords`: `Array<{ id, time, title, detail, resultValue }>`
- **Written to `LabNotebookModal`:**
  - Kinetics init, start/reset vessel, dual run, dropping acid/lumps/powder/catalyst/heater/thermometer onto Flask A/B, applying presets.
  - `currentState`: `{ 'Flask A Conditions', 'Flask A Gas Volume', 'Flask B Conditions', 'Flask B Gas Volume', 'Rate Multiplier Ratio' }`.
  - No `comparisonType` currently passed (comparison is rendered inline via `ReactionRateComparison`).
- **Read by `CompletionReportModal`:** **Not wired yet**.
- **Assistant / Term Data:** `reactionRateData.js` (`REACTION_INFO`, `INITIAL_VESSEL_STATE`, `calculateRateMultiplier`, `INVESTIGATION_PRESETS`). No Term modal yet.

---

### 3.7 Separation of Mixtures (`separation-of-mixtures`)
- **Entry Component:** `src/components/experiments/chemistry/SeparationExperiment.jsx`
- **Visual Renderer:** **2D/SVG** inline 3-stage diagram (Dissolve → Filter → Evaporate).
- **State Shape:**
  - `currentStage`: `1 | 2 | 3`
  - `isEvaporated`: `boolean`
- **Notebook / Completion Report / Assistant / Term Data:** **None currently wired.**

---

### 3.8 Physical & Chemical Changes (`physical-chemical-changes`)
- **Entry Component:** `src/components/experiments/chemistry/PhysicalChemicalChangesExperiment.jsx`
- **Visual Renderer:** **2D/SVG** inline 5-station chamber (`melting-ice`, `dissolving-sugar`, `rusting-nail`, `burning-paper`, `baking-soda-vinegar`).
- **State Shape:**
  - `selectedScenarioIndex`: `0`–`4`
  - `isReacted`: `boolean`
  - `userGuess`: `'physical' | 'chemical' | null`
- **Notebook / Completion Report / Assistant / Term Data:** **None currently wired.**

---

## 4. Baseline Build & Lint Metrics

- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (51 files, 104 rules, 116 ms).
- `npm run build` (`vite build`): **Success** (1.38 s, 3463 modules transformed):
  - `dist/index.html`: `0.73 kB` (gzip `0.40 kB`)
  - `dist/assets/index-*.css`: `87.28 kB` (gzip `13.47 kB`)
  - `dist/assets/index-*.js`: `2,136.95 kB` (gzip `584.10 kB`) — single unsplit bundle, exceeds the 250 KB gzip shell target; to be code-split in Phase 1.
