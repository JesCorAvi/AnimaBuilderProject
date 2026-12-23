import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-ui',
              test: /node_modules[\\/](lucide-react|@radix-ui|clsx|tailwind-merge|class-variance-authority)[\\/]/,
            },
            {
              name: 'vendor-state',
              test: /node_modules[\\/](zustand|dexie|zod|fflate)[\\/]/,
            },
            {
              name: 'data-magic-creatures',
              test: /src[\\/]data[\\/](magic|creatures|metamagic|sheele)\.json$/,
            },
            {
              name: 'data-core-catalogs',
              test: /src[\\/]data[\\/].+\.json$/,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
