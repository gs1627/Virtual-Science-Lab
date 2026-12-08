# Performance, Memory & Offline Test Protocol

This guide provides the repeatable manual test steps for classroom hardware and Chrome DevTools verification.

## 1. 4× CPU Throttle in Low-Power Mode
1. Open Chrome DevTools → **Performance** tab → set **CPU: 4× slowdown**.
2. In the app, navigate to **Settings → 3D Graphics & Performance Mode** and select **Low-Power** (or test on a low-end device where Auto resolves to Low).
3. Open **Reflection**, **Ohm's Law**, **Simple Pendulum**, **Reaction Rate**, and **Virtual Microscope**.
4. Confirm:
   - `LabCanvas` clamps `dpr` to `1`, disables antialiasing and shadows, and uses `frameloop="demand"`.
   - When controls are untouched (e.g., pendulum paused, reaction stopped), zero continuous `useFrame` renders occur.
   - Glassmorphism blur (`.aurora-glass`) falls back to flat opaque surface (`[data-quality='low']`).
   - Interactions remain smooth without jank or dropped clicks.

## 2. Offline Mode & Deep-Link Test
1. Build and preview the production bundle (service worker only registers in production):
   ```bash
   npm run build
   npm run preview
   ```
2. Open the preview URL once in Chrome. Confirm the header shows **Available offline** (green check) and DevTools → **Application → Service Workers** lists the active service worker (`aurora-lab-v1`).
3. Switch DevTools → **Network → Offline**.
4. Hard-reload (`Ctrl+Shift+R`), visit `/`, `/physics`, `/chemistry`, `/biology`, and deep-link directly to `/experiment/ohms-law` and `/experiment/mitosis-stages`.
5. Confirm every route, webfont, SVG/PNG icon, and 3D experiment loads from cache with **0 network requests to third-party hosts**.

## 3. Dev GPU Memory Switch Check (Geometries & Textures)
1. Run `npm run dev` and open Browser Console.
2. Open any 3D experiment (e.g., Reflection). Observe console log:
   `[Dev GPU Memory] Canvas mounted: { geometries: ..., textures: ... }`
3. Navigate back and open 5–6 different 3D experiments in sequence (`ohms-law`, `pendulum`, `projectile`, `reaction-rate`, `separation`, `cell-explorer`).
4. On each route leave, confirm `[Dev GPU Memory] Canvas unmounting` runs cleanly and `geometries`/`textures` counts do not grow unboundedly across switches (geometries, buffers, textures, and `webglcontextlost` listeners are disposed on unmount).
