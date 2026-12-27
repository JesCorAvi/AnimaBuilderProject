/**
 * Rutas REST de Campañas (Máster y Jugadores) y Recursos/Handouts revelables.
 * Todas las rutas exigen sesión Google válida (`401` sin consultar D1) y CSRF Origin en mutaciones.
 */
import { z } from 'zod';
import { resolveSessionUser } from '../auth/googleAuth.ts';
import {
  CampaignError,
  MAX_HANDOUT_CONTENT_LENGTH,
  createCampaign,
  createHandout,
  deleteCampaign,
  deleteCampaignCreature,
  deleteHandout,
  getCampaignCharacterSheetForMaster,
  getCampaignDetailForUser,
  getCampaignInviteInfo,
  joinCampaignByInvite,
  listCampaignCreatures,
  listCampaignsForUser,
  removeCampaignMember,
  setMemberVisibility,
  updateCampaign,
  updateHandout,
  upsertCampaignCreature,
} from '../db/campaignRepository.ts';
import type { Env } from '../env.ts';
import { errorResponse, jsonResponse, verifyCsrfOrigin } from '../http.ts';

const CreateCampaignSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(2000).optional().default(''),
});

const UpdateCampaignSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),
  regenerateInviteCode: z.boolean().optional(),
});

const JoinCampaignSchema = z.object({
  characterId: z.string().trim().min(1).max(120),
});

const MemberVisibilitySchema = z.object({
  isRevealed: z.boolean(),
});

const CreateHandoutSchema = z.object({
  title: z.string().trim().min(1).max(160),
  type: z.enum(['note', 'image', 'file']),
  content: z.string().max(MAX_HANDOUT_CONTENT_LENGTH).optional().default(''),
  url: z.string().max(1200).nullable().optional(),
  isRevealed: z.boolean().optional().default(false),
});

const UpdateHandoutSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  type: z.enum(['note', 'image', 'file']).optional(),
  content: z.string().max(MAX_HANDOUT_CONTENT_LENGTH).optional(),
  url: z.string().max(1200).nullable().optional(),
  isRevealed: z.boolean().optional(),
});

const UpsertCreatureSchema = z.object({
  name: z.string().trim().min(1).max(120),
  entry: z.record(z.string(), z.unknown()),
  lore: z.record(z.string(), z.unknown()).nullable().optional(),
});

export async function handleCampaignRoutes(
  request: Request,
  env: Env,
  pathname: string,
): Promise<Response> {
  const method = request.method.toUpperCase();

  if (!verifyCsrfOrigin(request)) {
    return errorResponse(403, 'Origen de petición no autorizado.', 'CSRF_ORIGIN_MISMATCH');
  }

  // Bloqueo total de D1 sin sesión válida en absolutamente todas las rutas de campañas
  const session = await resolveSessionUser(request, env);
  if (!session) {
    return errorResponse(
      401,
      'Debes iniciar sesión con Google para acceder a las campañas.',
      'UNAUTHORIZED',
    );
  }

  try {
    // GET /api/campaigns | POST /api/campaigns
    if (pathname === '/api/campaigns') {
      if (method === 'GET') {
        const data = await listCampaignsForUser(env.DB, session.user.id);
        return jsonResponse(data);
      }
      if (method === 'POST') {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return errorResponse(400, 'JSON inválido.');
        }
        const parsed = CreateCampaignSchema.safeParse(json);
        if (!parsed.success) {
          return errorResponse(400, 'El nombre de la campaña es obligatorio (máx. 120 caracteres).');
        }
        const created = await createCampaign(
          env.DB,
          session.user.id,
          parsed.data.name,
          parsed.data.description,
        );
        return jsonResponse({ campaign: created }, { status: 201 });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    // POST /api/campaigns/invite/:inviteCode/join
    const joinMatch = pathname.match(/^\/api\/campaigns\/invite\/([A-Za-z0-9_-]{6,32})\/join$/);
    if (joinMatch && method === 'POST') {
      const inviteCode = joinMatch[1];
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      const parsed = JoinCampaignSchema.safeParse(json);
      if (!parsed.success) {
        return errorResponse(400, 'Debes indicar un `characterId` válido.');
      }
      const result = await joinCampaignByInvite(
        env.DB,
        inviteCode,
        session.user.id,
        parsed.data.characterId,
      );
      return jsonResponse(result);
    }

    // GET /api/campaigns/invite/:inviteCode
    const inviteMatch = pathname.match(/^\/api\/campaigns\/invite\/([A-Za-z0-9_-]{6,32})$/);
    if (inviteMatch && method === 'GET') {
      const info = await getCampaignInviteInfo(env.DB, inviteMatch[1]);
      if (!info) {
        return errorResponse(404, 'Enlace de invitación no encontrado o regenerado.', 'INVITE_NOT_FOUND');
      }
      return jsonResponse({ invite: info });
    }

    // GET /api/campaigns/:id/characters/:characterId (solo Máster)
    const charMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/characters\/([^/]+)$/);
    if (charMatch && method === 'GET') {
      const campaignId = decodeURIComponent(charMatch[1]);
      const characterId = decodeURIComponent(charMatch[2]);
      const data = await getCampaignCharacterSheetForMaster(
        env.DB,
        campaignId,
        characterId,
        session.user.id,
      );
      return jsonResponse(data);
    }

    // PATCH /api/campaigns/:id/members/:memberId/visibility
    const visMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/members\/([^/]+)\/visibility$/);
    if (visMatch && method === 'PATCH') {
      const campaignId = decodeURIComponent(visMatch[1]);
      const memberId = decodeURIComponent(visMatch[2]);
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      const parsed = MemberVisibilitySchema.safeParse(json);
      if (!parsed.success) {
        return errorResponse(400, 'Debes indicar `{ isRevealed: boolean }`.');
      }
      const res = await setMemberVisibility(
        env.DB,
        campaignId,
        memberId,
        session.user.id,
        parsed.data.isRevealed,
      );
      return jsonResponse(res);
    }

    // DELETE /api/campaigns/:id/members/:memberId
    const memberMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/members\/([^/]+)$/);
    if (memberMatch && method === 'DELETE') {
      await removeCampaignMember(
        env.DB,
        decodeURIComponent(memberMatch[1]),
        decodeURIComponent(memberMatch[2]),
        session.user.id,
      );
      return jsonResponse({ ok: true });
    }

    // POST /api/campaigns/:id/handouts
    const handoutsListMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/handouts$/);
    if (handoutsListMatch && method === 'POST') {
      const campaignId = decodeURIComponent(handoutsListMatch[1]);
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      const parsed = CreateHandoutSchema.safeParse(json);
      if (!parsed.success) {
        return errorResponse(400, 'Datos del recurso inválidos.');
      }
      const handout = await createHandout(env.DB, campaignId, session.user.id, parsed.data);
      return jsonResponse({ handout }, { status: 201 });
    }

    // PATCH | DELETE /api/campaigns/:id/handouts/:handoutId
    const handoutItemMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/handouts\/([^/]+)$/);
    if (handoutItemMatch) {
      const campaignId = decodeURIComponent(handoutItemMatch[1]);
      const handoutId = decodeURIComponent(handoutItemMatch[2]);
      if (method === 'PATCH') {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return errorResponse(400, 'JSON inválido.');
        }
        const parsed = UpdateHandoutSchema.safeParse(json);
        if (!parsed.success) {
          return errorResponse(400, 'Datos de actualización del recurso inválidos.');
        }
        const handout = await updateHandout(env.DB, campaignId, handoutId, session.user.id, parsed.data);
        return jsonResponse({ handout });
      }
      if (method === 'DELETE') {
        await deleteHandout(env.DB, campaignId, handoutId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    // GET /api/campaigns/:id/creatures (solo Máster)
    const creaturesListMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/creatures$/);
    if (creaturesListMatch && method === 'GET') {
      const campaignId = decodeURIComponent(creaturesListMatch[1]);
      const creatures = await listCampaignCreatures(env.DB, campaignId, session.user.id);
      return jsonResponse({ creatures });
    }

    // PUT | DELETE /api/campaigns/:id/creatures/:creatureId (solo Máster)
    const creatureItemMatch = pathname.match(/^\/api\/campaigns\/([^/]+)\/creatures\/([^/]+)$/);
    if (creatureItemMatch) {
      const campaignId = decodeURIComponent(creatureItemMatch[1]);
      const creatureId = decodeURIComponent(creatureItemMatch[2]);
      if (method === 'PUT') {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return errorResponse(400, 'JSON inválido.');
        }
        const parsed = UpsertCreatureSchema.safeParse(json);
        if (!parsed.success) {
          return errorResponse(400, 'Datos de criatura inválidos.');
        }
        const creature = await upsertCampaignCreature(
          env.DB,
          campaignId,
          creatureId,
          session.user.id,
          parsed.data,
        );
        return jsonResponse({ creature });
      }
      if (method === 'DELETE') {
        await deleteCampaignCreature(env.DB, campaignId, creatureId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    // GET | PATCH | DELETE /api/campaigns/:id
    const idMatch = pathname.match(/^\/api\/campaigns\/([^/]+)$/);
    if (idMatch) {
      const campaignId = decodeURIComponent(idMatch[1]);
      if (method === 'GET') {
        const detail = await getCampaignDetailForUser(env.DB, campaignId, session.user.id);
        return jsonResponse(detail);
      }
      if (method === 'PATCH') {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return errorResponse(400, 'JSON inválido.');
        }
        const parsed = UpdateCampaignSchema.safeParse(json);
        if (!parsed.success) {
          return errorResponse(400, 'Datos de campaña inválidos.');
        }
        const updated = await updateCampaign(env.DB, campaignId, session.user.id, parsed.data);
        return jsonResponse({ campaign: updated });
      }
      if (method === 'DELETE') {
        await deleteCampaign(env.DB, campaignId, session.user.id);
        return jsonResponse({ ok: true });
      }
      return errorResponse(405, 'Método no permitido.');
    }

    return errorResponse(404, 'Ruta de campañas no encontrada.');
  } catch (err: unknown) {
    if (err instanceof CampaignError) {
      return errorResponse(err.status, err.message, err.code);
    }
    const msg = err instanceof Error ? err.message : 'Error interno en campañas.';
    return errorResponse(500, msg, 'INTERNAL_ERROR');
  }
}
