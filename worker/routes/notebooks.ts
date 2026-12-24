/**
 * Rutas REST de Cuadernos con páginas (Tiptap JSON) para Personajes y Campañas compartidas.
 * Todas las rutas exigen sesión válida de Google (`401` sin consultar D1) y CSRF Origin en mutaciones.
 */
import { z } from 'zod';
import { resolveSessionUser } from '../auth/googleAuth.ts';
import {
  NotebookError,
  createCampaignNotebook,
  createCampaignNotebookPage,
  createCharacterNotebookPage,
  deleteCampaignNotebook,
  deleteCampaignNotebookPage,
  deleteCharacterNotebookPage,
  getCampaignNotebookDetail,
  listCampaignNotebooks,
  listCharacterNotebookPages,
  listCharacterNotebookPagesForMaster,
  listNotebookShareCandidates,
  pollCampaignNotebookPage,
  reorderCampaignNotebookPages,
  reorderCharacterNotebookPages,
  saveCampaignNotebookPage,
  updateCampaignNotebook,
  updateCampaignNotebookPagePresence,
  updateCharacterNotebookPage,
} from '../db/notebookRepository.ts';
import type { Env } from '../env.ts';
import { errorResponse, jsonResponse, verifyCsrfOrigin } from '../http.ts';

const CreatePageSchema = z.object({
  title: z.string().trim().min(1).max(120),
  contentJson: z.string().optional(),
});

const UpdateCharPageSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  contentJson: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

const ReorderSchema = z.object({
  pageIds: z.array(z.string().min(1)).max(200),
});

const CreateNotebookSchema = z.object({
  title: z.string().trim().min(1).max(120),
  characterId: z.string().trim().min(1).max(120).nullable().optional(),
  visibility: z.enum(['private', 'selected', 'public']).optional(),
  sharedUserIds: z.array(z.string().min(1).max(120)).max(50).optional(),
});

const UpdateNotebookSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  visibility: z.enum(['private', 'selected', 'public']).optional(),
  sharedUserIds: z.array(z.string().min(1).max(120)).max(50).optional(),
});

const SaveCampaignPageSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  contentJson: z.string().optional(),
  expectedVersion: z.number().int().min(1).optional(),
  forceOverwrite: z.boolean().optional(),
});

const PresenceSchema = z.object({
  active: z.boolean(),
});

export async function handleNotebookRoutes(
  request: Request,
  env: Env,
  pathname: string,
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!verifyCsrfOrigin(request)) {
    return errorResponse(403, 'Origen de petición no autorizado.', 'CSRF_ORIGIN_MISMATCH');
  }

  // Bloqueo total de D1 sin sesión válida de Google
  const session = await resolveSessionUser(request, env);
  if (!session) {
    return errorResponse(
      401,
      'Debes iniciar sesión con Google para acceder a los cuadernos.',
      'UNAUTHORIZED',
    );
  }

  try {
    // === A. Cuaderno de personaje visto por Máster (solo lectura) ===
    const masterCharNbMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/characters\/([^/]+)\/notebook$/);
    if (masterCharNbMatch && method === 'GET') {
      const pages = await listCharacterNotebookPagesForMaster(
        env.DB,
        decodeURIComponent(masterCharNbMatch[1]),
        decodeURIComponent(masterCharNbMatch[2]),
        session.user.id,
      );
      return jsonResponse({ pages });
    }

    // === B. Cuaderno personal del personaje (dueño) ===
    const charNbMatch = pathname.match(/^\/api\/characters\/([^/]+)\/notebook$/);
    if (charNbMatch && method === 'GET') {
      const pages = await listCharacterNotebookPages(
        env.DB,
        decodeURIComponent(charNbMatch[1]),
        session.user.id,
      );
      return jsonResponse({ pages });
    }

    const charNbReorderMatch = pathname.match(/^\/api\/characters\/([^/]+)\/notebook\/reorder$/);
    if (charNbReorderMatch && method === 'POST') {
      const json = await request.json().catch(() => null);
      const parsed = ReorderSchema.safeParse(json);
      if (!parsed.success) return errorResponse(400, 'Lista de páginas inválida.');
      await reorderCharacterNotebookPages(
        env.DB,
        decodeURIComponent(charNbReorderMatch[1]),
        session.user.id,
        parsed.data.pageIds,
      );
      return jsonResponse({ ok: true });
    }

    const charNbPagesMatch = pathname.match(/^\/api\/characters\/([^/]+)\/notebook\/pages$/);
    if (charNbPagesMatch && method === 'POST') {
      const json = await request.json().catch(() => null);
      const parsed = CreatePageSchema.safeParse(json);
      if (!parsed.success) return errorResponse(400, 'Datos de página inválidos.');
      const page = await createCharacterNotebookPage(
        env.DB,
        decodeURIComponent(charNbPagesMatch[1]),
        session.user.id,
        parsed.data,
      );
      return jsonResponse({ page }, { status: 201 });
    }

    const charNbPageItemMatch = pathname.match(/^\/api\/characters\/([^/]+)\/notebook\/pages\/([^/]+)$/);
    if (charNbPageItemMatch) {
      const charId = decodeURIComponent(charNbPageItemMatch[1]);
      const pageId = decodeURIComponent(charNbPageItemMatch[2]);
      if (method === 'PATCH') {
        const json = await request.json().catch(() => null);
        const parsed = UpdateCharPageSchema.safeParse(json);
        if (!parsed.success) return errorResponse(400, 'Datos de actualización inválidos.');
        const page = await updateCharacterNotebookPage(env.DB, charId, pageId, session.user.id, parsed.data);
        return jsonResponse({ page });
      }
      if (method === 'DELETE') {
        await deleteCharacterNotebookPage(env.DB, charId, pageId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    // === C. Candidatos para compartir cuadernos en la campaña ===
    const shareCandMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/notebook-share-candidates$/);
    if (shareCandMatch && method === 'GET') {
      const candidates = await listNotebookShareCandidates(
        env.DB,
        decodeURIComponent(shareCandMatch[1]),
        session.user.id,
      );
      return jsonResponse({ candidates });
    }

    // === D. Cuadernos compartidos de campaña (dueño + Máster + elegidos / grupo) ===
    const campNbListMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/notebooks$/);
    if (campNbListMatch) {
      const campaignId = decodeURIComponent(campNbListMatch[1]);
      if (method === 'GET') {
        const notebooks = await listCampaignNotebooks(env.DB, campaignId, session.user.id);
        return jsonResponse({ notebooks });
      }
      if (method === 'POST') {
        const json = await request.json().catch(() => null);
        const parsed = CreateNotebookSchema.safeParse(json);
        if (!parsed.success) return errorResponse(400, 'El título del cuaderno es obligatorio.');
        const result = await createCampaignNotebook(
          env.DB,
          campaignId,
          session.user.id,
          session.user.displayName,
          parsed.data,
        );
        return jsonResponse(result, { status: 201 });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    const campNbPresenceMatch = pathname.match(
      /^\/api\/campaigns\/([^/]+)\/notebooks\/([^/]+)\/pages\/([^/]+)\/presence$/,
    );
    if (campNbPresenceMatch && method === 'POST') {
      const json = await request.json().catch(() => null);
      const parsed = PresenceSchema.safeParse(json);
      if (!parsed.success) return errorResponse(400, 'Indica `{ active: boolean }`.');
      const res = await updateCampaignNotebookPagePresence(
        env.DB,
        decodeURIComponent(campNbPresenceMatch[1]),
        decodeURIComponent(campNbPresenceMatch[2]),
        decodeURIComponent(campNbPresenceMatch[3]),
        session.user.id,
        session.user.displayName,
        parsed.data.active,
      );
      return jsonResponse(res);
    }

    const campNbReorderMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/notebooks\/([^/]+)\/reorder$/);
    if (campNbReorderMatch && method === 'POST') {
      const json = await request.json().catch(() => null);
      const parsed = ReorderSchema.safeParse(json);
      if (!parsed.success) return errorResponse(400, 'Lista de páginas inválida.');
      await reorderCampaignNotebookPages(
        env.DB,
        decodeURIComponent(campNbReorderMatch[1]),
        decodeURIComponent(campNbReorderMatch[2]),
        session.user.id,
        parsed.data.pageIds,
      );
      return jsonResponse({ ok: true });
    }

    const campNbPageItemMatch = pathname.match(
      /^\/api\/campaigns\/([^/]+)\/notebooks\/([^/]+)\/pages\/([^/]+)$/,
    );
    if (campNbPageItemMatch) {
      const campaignId = decodeURIComponent(campNbPageItemMatch[1]);
      const notebookId = decodeURIComponent(campNbPageItemMatch[2]);
      const pageId = decodeURIComponent(campNbPageItemMatch[3]);
      if (method === 'GET') {
        const rawSince = new URL(request.url).searchParams.get('sinceVersion');
        const sinceVersion = rawSince !== null && /^\d+$/.test(rawSince) ? Number(rawSince) : null;
        const result = await pollCampaignNotebookPage(
          env.DB,
          campaignId,
          notebookId,
          pageId,
          session.user.id,
          sinceVersion,
        );
        return jsonResponse(result);
      }
      if (method === 'PUT') {
        const json = await request.json().catch(() => null);
        const parsed = SaveCampaignPageSchema.safeParse(json);
        if (!parsed.success) return errorResponse(400, 'Datos de página inválidos.');
        const page = await saveCampaignNotebookPage(
          env.DB,
          campaignId,
          notebookId,
          pageId,
          session.user.id,
          session.user.displayName,
          parsed.data,
        );
        return jsonResponse({ page });
      }
      if (method === 'DELETE') {
        await deleteCampaignNotebookPage(env.DB, campaignId, notebookId, pageId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    const campNbPagesMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/notebooks\/([^/]+)\/pages$/);
    if (campNbPagesMatch && method === 'POST') {
      const json = await request.json().catch(() => null);
      const parsed = CreatePageSchema.safeParse(json);
      if (!parsed.success) return errorResponse(400, 'Datos de página inválidos.');
      const page = await createCampaignNotebookPage(
        env.DB,
        decodeURIComponent(campNbPagesMatch[1]),
        decodeURIComponent(campNbPagesMatch[2]),
        session.user.id,
        session.user.displayName,
        parsed.data,
      );
      return jsonResponse({ page }, { status: 201 });
    }

    const campNbItemMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/notebooks\/([^/]+)$/);
    if (campNbItemMatch) {
      const campaignId = decodeURIComponent(campNbItemMatch[1]);
      const notebookId = decodeURIComponent(campNbItemMatch[2]);
      if (method === 'GET') {
        const detail = await getCampaignNotebookDetail(env.DB, campaignId, notebookId, session.user.id);
        return jsonResponse(detail);
      }
      if (method === 'PATCH') {
        const json = await request.json().catch(() => null);
        const parsed = UpdateNotebookSchema.safeParse(json);
        if (!parsed.success) return errorResponse(400, 'Datos de cuaderno inválidos.');
        const notebook = await updateCampaignNotebook(
          env.DB,
          campaignId,
          notebookId,
          session.user.id,
          parsed.data,
        );
        return jsonResponse({ notebook });
      }
      if (method === 'DELETE') {
        await deleteCampaignNotebook(env.DB, campaignId, notebookId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    return errorResponse(404, 'Ruta de cuadernos no encontrada.');
  } catch (err: unknown) {
    if (err instanceof NotebookError) {
      return jsonResponse(
        { error: err.message, code: err.code, ...(err.extra ?? {}) },
        { status: err.status },
      );
    }
    const msg = err instanceof Error ? err.message : 'Error interno en cuadernos.';
    return errorResponse(500, msg, 'INTERNAL_ERROR');
  }
}
