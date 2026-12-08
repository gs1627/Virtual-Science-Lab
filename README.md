# Virtual Science Lab — Aurora 3D Edition

An interactive, offline-ready **3D Physics, Chemistry, and Biology** virtual laboratory built for schools, laptops, Chromebooks, and low-end hardware. All 3D apparatus, particle effects, and slide microscopy visuals are generated procedurally at runtime with zero external CDN requests or downloaded 3D assets.

---

## Key Features
- **12 Interactive 3D Simulations** across three disciplines:
  - **Physics:** Reflection of Light, Ohm's Law Circuit (`InstancedMesh` charge flow + needle meters), Simple Pendulum (RK4 nonlinear integration), Snell's Law Refraction (+ Total Internal Reflection), and Projectile Motion.
  - **Chemistry:** Acids & Bases (pH 1–14 universal indicator & litmus), Reaction Rate (particle collision chamber scaling as $v \propto \sqrt{T}$), Separation of Mixtures (step-locked Dissolve → Filter → Evaporate), Physical vs. Chemical Changes (4 stations), plus a one-time GHS Lab Safety briefing.
  - **Biology:** Cell Explorer (Plant vs. Animal cut-away cell + explode slider + organelle quiz), Virtual Compound Microscope (`4x`/`10x`/`40x` objectives + procedural canvas eyepiece + Notebook sketch pad), and Mitosis Stages (`0–100%` PMAT timeline + ordering challenge).
- **Hardware-Adaptive Quality Modes:** `Auto`, `High`, `Balanced`, `Low-Power` (`frameloop="demand"`, reduced instance counts, flat emissive shaders), and `2D Classic` fallback (all 8 core legacy 2D experiments preserved as fallbacks).
- **Observatory & Daylight Themes + High Contrast:** Dark studio (`Observatory`, default) and high-legibility paper light mode (`Daylight Classroom`), plus projector High-Contrast mode and `prefers-reduced-motion` support.
- **Built-in Teaching Tools:** Unified `LabNotebookModal` (persisted per-experiment notes, Trial A/B comparator, `.txt`/`.csv` export), `CompletionReportModal` (printable PDF mastery certificate), `TermExplanationModal` glossary, `LessonBeatsPlayer`, `PredictFirstPrompt`, and `MyProgress` live tracking.
- **Offline-First PWA:** Production builds generate a versioned precache service worker (`dist/sw.js`) caching every JS chunk, CSS file, self-hosted `.woff2` font, icon, and deep-link navigation fallback (`/index.html`).

---

## Quality Modes

| Mode | Pixel Ratio (`dpr`) | Shadows | Antialias | Frameloop | Glass & Particles |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **High** | Up to `1.75` | On (`2048` map) | On | Always | Physical glass + `1.0×` instanced particles |
| **Balanced** | Up to `1.25` | On (`1024` map) | Off | Always | Fresnel glass + `0.55×` particles |
| **Low-Power** | `1.0` | Off | Off | Demand | Flat translucent shaders, `0.25×` particles, opaque HUD |
| **2D Classic** | N/A | N/A | N/A | N/A | Renders 2D interactive views without loading Three.js |

Devices on `Save-Data`, slow cellular connections (`<= 3g`), low memory (`<= 2 GB`), few CPU threads (`<= 2`), or software GPUs automatically default to **Low-Power** on first run. Teachers can inspect detected capabilities under **Settings → System Check & Classroom Diagnostics**.

---

## Development, Sanity Checks & Build

```bash
# Install dependencies
npm install

# Run development server (service worker disabled in dev)
npm run dev

# Run pure-math scientific sanity tests (Physics, Chemistry, Biology models)
node src/features/physics/modelSanity.mjs

# Lint (oxlint)
npm run lint

# Build production bundle + precache sw.js + manifest.webmanifest
npm run build

# Run full release smoke suite (lint + sanity + build + check:release)
npm run verify

# Preview production build locally (to test offline service worker)
npm run preview
```

For teacher classroom instructions, see [`docs/TEACHER_GUIDE.md`](docs/TEACHER_GUIDE.md). For offline school LAN/USB deployment instructions, see [`docs/DEPLOY_OFFLINE.md`](docs/DEPLOY_OFFLINE.md). For manual GPU memory & CPU-throttle verification steps, see [`docs/PERF_TEST.md`](docs/PERF_TEST.md).

---

## Deploy Options

The `dist/` output is 100% static (`base: '/'` in `vite.config.js`) and ready for deep-link SPA routing and offline PWA caching:

- **Netlify & Cloudflare Pages:** Preconfigured via `public/_redirects` (`/* /index.html 200`) and `public/_headers` (`no-cache` for `sw.js`, `index.html`, `manifest.webmanifest`; 1-year `immutable` for `/assets/*`). Build command: `npm run build`, publish directory: `dist`.
- **Vercel:** Preconfigured via `vercel.json` (rewrites non-file routes to `/index.html` with matching cache headers).
- **GitHub Pages:** Set `base: '/<repo-name>/'` in `vite.config.js` if hosting on a project subpath, then copy `dist/index.html` to `dist/404.html` after building so deep links resolve.
- **School LAN / USB Stick:** Copy `dist/` (~`2.7 MB`) and serve via `npx serve -s dist -l 4173` (or Nginx `try_files $uri $uri/ /index.html;`). See [`docs/DEPLOY_OFFLINE.md`](docs/DEPLOY_OFFLINE.md) for per-PC first-load caching steps.

---

## Folder Architecture

```text
Virtual-Science-Lab-main/
├── public/                     # sw.js template, manifest.webmanifest, SVG & PNG icons
├── docs/                       # PROGRESS.md, DECISIONS.md, DEPLOY_OFFLINE.md, PERF_TEST.md
├── src/
│   ├── app/
│   │   ├── providers/          # ThemeProvider (Observatory / Daylight / High Contrast)
│   │   └── pwa/                # pwaState.js (production SW registration & update prompt)
│   ├── core3d/                 # LabCanvas, LabStage, CameraRig, quality/, apparatus/, materials/
│   ├── components/
│   │   ├── dashboard/          # HeroSection (+ lazy Hero3DCluster), SubjectCards, Featured, Progress
│   │   ├── layout/             # Layout, Sidebar, Header, OnboardingTourModal, ShortcutHelpModal
│   │   └── experiments/        # Preserved legacy 2D experiments + ExperimentErrorBoundary
│   ├── features/               # Modular 3D experiments (<subject>/<name>/{model.js, Scene3D.jsx, index.jsx})
│   ├── learning/               # schema.js, configs/, LabNotebookModal, CompletionReportModal, TermModal, etc.
│   ├── pages/                  # Dashboard, PhysicsLab, ChemistryLab, BiologyLab, ExperimentPage, MyProgress, Settings
│   └── styles/                 # tokens.css (Aurora design & motion tokens), fonts.css (Latin woff2)
└── vite.config.js              # Rolldown chunk splitting + auroraOfflinePwaPlugin precache injector
```

---

## How to Add a New Experiment (`learning/schema.js`)

1. **Create your experiment folder** under `src/features/<subject>/<slug>/`:
   - `model.js`: pure functions & constants (zero React/Three imports so `node src/features/physics/modelSanity.mjs` can test them).
   - `Scene3D.jsx`: renders inside `<LabCanvas>` + `<LabStage>` + `<CameraRig>`, reading geometry/particle densities from `useQuality()`.
   - `index.jsx`: wires controls, `<LessonBeatsPlayer>`, `<PredictFirstPrompt>`, `<LiveReadoutRegion>`, keyboard `useCameraPresetKeys`, learning modals, and optional 2D fallback when `!canRender3D`.
2. **Define its learning config** using `createExperimentConfig()` from `src/learning/schema.js` inside `src/learning/configs/`:
   ```js
   import { createExperimentConfig } from '../schema';

   export const myExperimentConfig = createExperimentConfig({
     id: 'my-new-lab',
     subject: 'Physics', // 'Physics' | 'Chemistry' | 'Biology'
     title: 'My New Experiment',
     terms: { /* glossary entries */ },
     applications: [ /* real-world cards */ ],
     comparisonSchema: { id: 'my-new-lab', lawTitle: '...', analyze(a, b) { /* ... */ } },
     reportBuilder: (state) => ({ experimentTitle: '...', principles: [...], formulas: [...], score: state.score }),
   });
   ```
3. **Register metadata & lazy route**:
   - Add an entry to `experimentsData` in `src/data/experiments.js`.
   - Lazy-import it in `src/pages/ExperimentPage.jsx`, add its `id` to `MIGRATED_AURORA_IDS`, and add a `case` inside `renderExperimentComponent()`.
4. **Add model assertions** to `src/features/physics/modelSanity.mjs` and run `node src/features/physics/modelSanity.mjs`, `npm run lint`, and `npm run build`.
