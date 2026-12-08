import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function auroraOfflinePwaPlugin() {
  return {
    name: 'aurora-offline-pwa',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve('dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = [];
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else {
            const rel = path.relative(distDir, full).replace(/\\/g, '/');
            if (rel !== 'sw.js' && rel !== '_redirects' && rel !== '_headers') {
              files.push(`/${rel}`);
            }
          }
        }
      };
      walk(distDir);
      files.sort();

      const hash = crypto
        .createHash('sha256')
        .update(files.join('|') + Date.now().toString())
        .digest('hex')
        .slice(0, 10);

      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource
        .replace('__AURORA_CACHE_VERSION__', `v1-${hash}`)
        .replace('__AURORA_PRECACHE_URLS__', JSON.stringify(files, null, 2));
      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [tailwindcss(), react(), auroraOfflinePwaPlugin()],
  build: {
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            {
              name: 'three',
              test: /[\\/]node_modules[\\/](three|three-stdlib)[\\/]/,
              priority: 40,
            },
            {
              name: 'r3f',
              test: /[\\/]node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              priority: 30,
            },
            {
              name: 'drei',
              test: /[\\/]node_modules[\\/]@react-three[\\/]drei[\\/]/,
              priority: 20,
            },
            {
              name: 'recharts',
              test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+)[\\/]/,
              priority: 20,
            },
            {
              name: 'motion',
              test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
