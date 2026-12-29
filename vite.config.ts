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
              name: 'wiki-quick-tables',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]quick-tables\.json$/,
            },
            {
              name: 'wiki-backlinks',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]backlinks\.json$/,
            },
            {
              name: 'wiki-search-index-reglas',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]search-index-reglas\.json$/,
            },
            {
              name: 'wiki-search-index-lore',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]search-index-lore\.json$/,
            },
            {
              name: 'wiki-statblocks-a-f',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]statblocks[\\/]a-f\.json$/,
            },
            {
              name: 'wiki-statblocks-g-m',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]statblocks[\\/]g-m\.json$/,
            },
            {
              name: 'wiki-statblocks-n-z',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]statblocks[\\/]n-z\.json$/,
            },
            {
              name: 'wiki-chunk-sistema',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]sistema(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-combate',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]combate(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-creacion',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]creacion(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-magia',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]magia(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-ki',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]ki(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-psiquicos',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]psiquicos(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-artefactos',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]artefactos(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-bestiario',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]bestiario(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-direccion',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]direccion(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-gaia',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]gaia(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-a-d',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-a-d\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-e-h',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-e-h\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-i-l',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-i-l\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-m-p',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-m-p\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-q-t',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-q-t\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-u-z',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-u-z\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-a-f',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-a-f\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-g-m',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-g-m\.json$/,
            },
            {
              name: 'wiki-chunk-personajes-n-z',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes-n-z\.json$/,
            },
            {
              name: 'wiki-chunk-personajes',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]personajes\.json$/,
            },
            {
              name: 'wiki-chunk-naciones',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]naciones(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-organizaciones',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]organizaciones(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-lugares',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-a-d',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-a-d\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-e-h',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-e-h\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-i-l',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-i-l\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-m-p',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-m-p\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-q-t',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-q-t\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-u-z',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-u-z\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-a-f',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-a-f\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-g-m',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-g-m\.json$/,
            },
            {
              name: 'wiki-chunk-lugares-n-z',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]lugares-n-z\.json$/,
            },
            {
              name: 'wiki-chunk-historia',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]historia(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-reliquias',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]reliquias(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-faq',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]faq(-[a-z-]+)?\.json$/,
            },
            {
              name: 'wiki-chunk-campana',
              test: /src[\\/]data[\\/]wiki[\\/]generated[\\/]chunks[\\/]campana(-[a-z-]+)?\.json$/,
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
