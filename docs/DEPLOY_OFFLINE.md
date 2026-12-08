# Offline School & Classroom Deployment Guide (`dist/`)

The production build (`dist/`) is a **100% self-contained static web application** with zero external API calls, CDNs, or third-party fonts.

## Option A: School Web Server / LAN Hosting
Copy the entire `dist/` folder to any static web host (Nginx, Apache, Caddy, GitHub Pages, Netlify, Cloudflare Pages, Vercel, or an internal school intranet server).

Because client-side routes such as `/experiment/ohms-law` and `/biology` are handled by React Router, configure your web server with **SPA fallback to `/index.html`** on 404/unknown paths:

- **Netlify & Cloudflare Pages (Preconfigured):** `public/_redirects` (`/* /index.html 200`) and `public/_headers` (`no-cache` for `/sw.js`, `/index.html`, `/manifest.webmanifest`; `immutable` 1-year cache for `/assets/*`) are copied into `dist/` automatically.
- **Vercel (Preconfigured):** `vercel.json` rewrites non-file routes to `/index.html` and configures matching cache headers.
- **GitHub Pages (Subpath + `404.html` Trick):**
  1. `vite.config.js` defaults to `base: '/'` for root domains. If publishing under a project subpath (e.g. `https://<user>.github.io/<repo-name>/`), change `base: '/<repo-name>/'` in `vite.config.js` and pass `basename={import.meta.env.BASE_URL}` to `<BrowserRouter>` in `src/App.jsx`, then rebuild.
  2. After running `npm run build`, duplicate `dist/index.html` to `dist/404.html` so GitHub Pages serves the React app on unknown deep-link refreshes (`cp dist/index.html dist/404.html`).

**Nginx example:**
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

**Important for PWA / Service Worker installation:** Service workers require either **HTTPS** (`https://lab.school.local`) or **`http://localhost`** / **`http://127.0.0.1`**. Plain `http://192.168.x.x` LAN IPs work online while connected, whereas offline PWA caching works reliably over HTTPS or `localhost`.

---

## Option B: USB Stick / Classroom PC Local Copy
To deploy directly onto lab laptops or Chromebooks without school internet:

1. Copy the built `dist/` folder onto a USB drive (total uncompressed size is ~**2.6 MB**).
2. On each student or teacher PC, copy `dist/` to a local folder (for example `C:\AuroraLab\dist`).
3. Serve the folder locally over `localhost` with **any** simple static server supporting SPA fallback:
   - **Node (`serve`):**
     ```bash
     npx serve -s C:\AuroraLab\dist -l 4173
     ```
   - **Vite preview (from project folder):**
     ```bash
     npm run preview -- --port 4173
     ```
   - **Python 3 (for `/` launch):**
     ```bash
     python -m http.server 4173 --directory C:\AuroraLab\dist
     ```

---

## First-Load Precache Checklist (Per Machine)
Perform these 3 steps **once** on each school computer while the server is reachable:
1. Open Chrome or Edge to `http://localhost:4173` (or your school HTTPS URL).
2. Wait ~2–3 seconds until the header pill switches from **Caching offline…** to **Available offline** (green check icon).
3. *(Optional)* Click the **Install App** icon in Chrome's address bar to pin **Aurora Science Lab** to the desktop or taskbar as a standalone app.

Once cached:
- Every route (`/`, `/physics`, `/chemistry`, `/biology`, `/experiments`, `/progress`, `/settings`, and `/experiment/:id`) opens immediately **with Wi-Fi/Ethernet turned off**.
- Student notes, settings, graphics tiers, and progress reports stay saved per browser profile in `localStorage`.
- Teachers can verify cache status and clear saved student data between classes under **Settings → System Check & Classroom Diagnostics**.
