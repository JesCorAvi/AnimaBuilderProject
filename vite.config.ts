import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localAuthFallbackPlugin(): Plugin {
  const handle = (
    req: { url?: string; method?: string },
    res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b: string) => void },
    next: () => void,
  ) => {
    if (req.url === '/auth/me' && (req.method === 'GET' || !req.method)) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          authenticated: false,
          user: null,
          googleAuthEnabled: false,
          devAuthEnabled: false,
        }),
      );
      return;
    }
    next();
  };

  return {
    name: 'anima-local-auth-fallback',
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), localAuthFallbackPlugin()],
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
              name: 'data-bestiary-lore',
              test: /src[\\/]data[\\/]bestiary[\\/]seres_lore\.json$/,
            },
            {
              name: 'data-bestiary',
              test: /src[\\/]data[\\/]bestiary[\\/].+\.json$/,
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
