# Credits & Attributions

## 3D Assets, Models, Textures & Audio
- **100% Procedural Geometry & Materials:** Every 3D instrument, optical bench, electrical circuit, beaker, conical flask, test tube, microscope, plant/animal cell, organelle, chromosome, and shader effect is generated procedurally in Three.js (`src/core3d/` and `src/features/`). No external `.glb`/`.gltf` models, image textures, or video files are bundled or fetched.
- **2D Eyepiece & Poster Graphics:** All microscopy specimen slides (onion epidermis, human cheek smear, animated pond water) and the dashboard low-power poster are drawn procedurally via HTML5 Canvas and inline SVG.

## Self-Hosted Fonts (Offline Bundled)
All typography is bundled locally as Latin-subset `.woff2` variable fonts via `@fontsource-variable` (no Google Fonts or third-party CDN connections):
- **Display Font:** `@fontsource-variable/space-grotesk` (SIL Open Font License 1.1)
- **Body / UI Sans:** `@fontsource-variable/inter` (SIL Open Font License 1.1)
- **Monospace Readouts:** `@fontsource-variable/jetbrains-mono` (SIL Open Font License 1.1)

## Open-Source Libraries
- **React & React DOM** (`react`, `react-dom`) — MIT License
- **Vite** (`vite`, `@vitejs/plugin-react`) — MIT License
- **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`) — MIT License
- **Three.js & React Three Fiber Ecosystem** (`three`, `@react-three/fiber`, `@react-three/drei`, `maath`) — MIT License
- **Recharts** (`recharts`) — MIT License
- **Framer Motion** (`framer-motion`) — MIT License
- **Zustand** (`zustand`) — MIT License
- **React Router** (`react-router-dom`) — MIT License
- **Lucide Icons** (`lucide-react`) — ISC License
- **Oxlint** (`oxlint`) — MIT License
