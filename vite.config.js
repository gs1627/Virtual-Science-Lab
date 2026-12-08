import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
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
