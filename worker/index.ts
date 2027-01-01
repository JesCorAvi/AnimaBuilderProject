/**
 * Punto de entrada de Cloudflare Workers (Static Assets + D1 + Google OAuth).
 */
import { handleAuthRoutes } from './auth/googleAuth.ts';
import type { Env } from './env.ts';
import { errorResponse } from './http.ts';
import { handleApiRoutes } from './routes/characters.ts';
import { handleCampaignRoutes } from './routes/campaigns.ts';
import { handleNotebookRoutes } from './routes/notebooks.ts';
import { handleWikiAskRoute } from './routes/wikiAsk.ts';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname.startsWith('/auth/')) {
        return await handleAuthRoutes(request, env, pathname);
      }
      if (pathname === '/api/wiki-ask') {
        return await handleWikiAskRoute(request, env);
      }
      if (
        /^\/api\/characters\/[^/]+\/notebook(\/|$)/.test(pathname) ||
        /^\/api\/campaigns\/[^/]+\/characters\/[^/]+\/notebook$/.test(pathname) ||
        /^\/api\/campaigns\/[^/]+\/notebook-share-candidates$/.test(pathname) ||
        /^\/api\/campaigns\/[^/]+\/notebooks(\/|$)/.test(pathname)
      ) {
        return await handleNotebookRoutes(request, env, pathname);
      }
      if (pathname.startsWith('/api/campaigns')) {
        return await handleCampaignRoutes(request, env, pathname);
      }
      if (pathname.startsWith('/api/')) {
        return await handleApiRoutes(request, env, pathname);
      }
      return await env.ASSETS.fetch(request);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error interno inesperado.';
      return errorResponse(500, message, 'INTERNAL_ERROR');
    }
  },
} satisfies ExportedHandler<Env>;
