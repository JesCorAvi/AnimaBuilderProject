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
    chunkSizeWarningLimit: 1200,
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
              name: 'vendor-minisearch',
              test: /node_modules[\\/]minisearch[\\/]/,
            },
            {
              name: 'wiki-manifest',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]manifest\.json$/,
            },
            {
              name: 'wiki-search-index',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]search-index\.json$/,
            },
            {
              name: 'wiki-chunk-combate',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]combate\.json$/,
            },
            {
              name: 'wiki-chunk-creacion',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]creacion\.json$/,
            },
            {
              name: 'wiki-chunk-magia',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]magia\.json$/,
            },
            {
              name: 'wiki-chunk-ki',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]ki\.json$/,
            },
            {
              name: 'wiki-chunk-psiquicos',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]psiquicos\.json$/,
            },
            {
              name: 'wiki-chunk-artefactos',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]artefactos\.json$/,
            },
            {
              name: 'wiki-chunk-bestiario',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]bestiario\.json$/,
            },
            {
              name: 'wiki-chunk-gaia',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]gaia\.json$/,
            },
            {
              name: 'wiki-chunk-faq',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]faq\.json$/,
            },
            {
              name: 'wiki-chunk-campana',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]campana\.json$/,
            },
            {
              name: 'data-magic',
              test: /src[\\/]data[\\/]magic\.json$/,
            },
            {
              name: 'data-creatures-meta',
              test: /src[\\/]data[\\/](creatures|metamagic|sheele)\.json$/,
            },
            {
              name: 'data-bestiary-lore',
              test: /src[\\/]data[\\/]bestiary[\\/]seres_lore\.json$/,
            },
            {
              name: 'data-bestiary-arquetipos',
              test: /src[\\/]data[\\/]bestiary[\\/]arquetipos_.+\.json$/,
            },
            {
              name: 'data-bestiary-seres',
              test: /src[\\/]data[\\/]bestiary[\\/].+\.json$/,
            },
            {
              name: 'data-shop',
              test: /src[\\/]data[\\/]shop_catalog\.json$/,
            },
            {
              name: 'data-advantages',
              test: /src[\\/]data[\\/]advantages\.json$/,
            },
            {
              name: 'data-equipment',
              test: /src[\\/]data[\\/]equipment\.json$/,
            },
            {
              name: 'data-ki-combat',
              test: /src[\\/]data[\\/](combat_arts|ki_techniques|preset_ki_techniques)\.json$/,
            },
            {
              name: 'data-psychic-elan',
              test: /src[\\/]data[\\/](psychic|elan|prerequisites_rules)\.json$/,
            },
            {
              name: 'data-core-meta',
              test: /src[\\/]data[\\/](?!wiki[\\/]).+\.json$/,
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
