/**
 * Rutas REST de personajes (autenticadas) y vista pública solo lectura.
 */
import { z } from 'zod';
import { resolveSessionUser } from '../auth/googleAuth.ts';
import {
  CharacterValidationError,
  parseAndValidateCharacterPayload,
} from '../db/characterMapper.ts';
import {
  deleteCharacter,
  getCharacterById,
  getPublicCharacterByShareId,
  listCharactersByUser,
  listCharactersByUserHydrated,
  OwnershipError,
  patchCharacterVitals,
  setCharacterSharing,
  upsertCharacter,
} from '../db/characterRepository.ts';
import type { Env } from '../env.ts';
import { errorResponse, jsonResponse, verifyCsrfOrigin } from '../http.ts';

const VitalsPatchSchema = z.object({
  currentHp: z.number().int().min(-5000).max(100000).nullable().optional(),
  currentFatigue: z.number().int().min(-100).max(1000).nullable().optional(),
  currentKi: z.number().int().min(-1000).max(100000).nullable().optional(),
  currentZeon: z.number().int().min(-1000).max(500000).nullable().optional(),
  currentCv: z.number().int().min(-100).max(10000).nullable().optional(),
  kiPorStatActual: z.record(z.string(), z.number().int().min(-1000).max(100000)).optional(),
  modTemporalATA: z.number().int().min(-1000).max(1000).optional(),
  modTemporalFisico: z.number().int().min(-1000).max(1000).optional(),
  notasSesion: z.string().max(10000).optional(),
});

const ShareToggleSchema = z.object({
  isPublic: z.boolean(),
});

export async function handleApiRoutes(request: Request, env: Env, pathname: string): Promise<Response> {
  const method = request.method.toUpperCase();

  // CSRF check en todos los métodos mutadores
  if (!verifyCsrfOrigin(request)) {
    return errorResponse(403, 'Origen de petición no autorizado.', 'CSRF_ORIGIN_MISMATCH');
  }

  // Bloqueo total de D1 sin sesión: absolutamente toda ruta /api/* que consulte o escriba en env.DB
  // exige sesión Google válida (incluido /api/public/characters/:shareId).
  const isKnownApiRoute =
    pathname.startsWith('/api/characters') ||
    /^\/api\/public\/characters\/[A-Za-z0-9_-]{6,32}$/.test(pathname);
  if (!isKnownApiRoute) {
    return errorResponse(404, 'Ruta API no encontrada.');
  }

  const session = await resolveSessionUser(request, env);
  if (!session) {
    return errorResponse(
      401,
      'Debes iniciar sesión con Google para acceder a los datos en la nube.',
      'UNAUTHORIZED',
    );
  }

  // Enlace compartido en solo lectura (requiere sesión Google válida; jamás expone user_id)
  const publicMatch = pathname.match(/^\/api\/public\/characters\/([A-Za-z0-9_-]{6,32})$/);
  if (publicMatch && method === 'GET') {
    const shareId = publicMatch[1];
    const pub = await getPublicCharacterByShareId(env.DB, shareId);
    if (!pub) {
      return errorResponse(404, 'Enlace público no disponible o revocado.', 'NOT_FOUND');
    }
    return jsonResponse(pub, { headers: { 'Cache-Control': 'private, no-store' } });
  }

  try {
    // GET /api/characters (?hydrate=1 incluye fichas completas en 1 sola consulta)
    if (pathname === '/api/characters' && method === 'GET') {
      const reqUrl = new URL(request.url);
      if (reqUrl.searchParams.get('hydrate') === '1') {
        const { metas, sheets } = await listCharactersByUserHydrated(env.DB, session.user.id);
        return jsonResponse({ characters: metas, sheets });
      }
      const items = await listCharactersByUser(env.DB, session.user.id);
      return jsonResponse({ characters: items });
    }

    // POST /api/characters/import-batch
    if (pathname === '/api/characters/import-batch' && method === 'POST') {
      const rawText = await request.text();
      if (new TextEncoder().encode(rawText).byteLength > 2 * 1024 * 1024) {
        return errorResponse(413, 'El lote de importación supera el límite de 2 MB.');
      }
      let body: { characters?: unknown[] };
      try {
        body = JSON.parse(rawText) as { characters?: unknown[] };
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      if (!Array.isArray(body.characters) || body.characters.length === 0) {
        return errorResponse(400, 'Debes enviar una lista no vacía en `characters`.');
      }
      if (body.characters.length > 50) {
        return errorResponse(400, 'Máximo 50 personajes por importación en lote.');
      }

      const imported: Array<{ id: string; name: string; status: 'ok' | 'error'; error?: string }> = [];
      for (const rawItem of body.characters) {
        try {
          const itemText = JSON.stringify(rawItem);
          const sheet = parseAndValidateCharacterPayload(itemText);
          await upsertCharacter(env.DB, session.user.id, sheet);
          imported.push({ id: sheet.id, name: sheet.general.nombre, status: 'ok' });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error al importar ficha';
          const rawId = typeof rawItem === 'object' && rawItem !== null && 'id' in rawItem ? String((rawItem as { id: unknown }).id) : 'desconocido';
          imported.push({ id: rawId, name: rawId, status: 'error', error: msg });
        }
      }
      return jsonResponse({ results: imported });
    }

    // PATCH /api/characters/:id/vitals
    const vitalsMatch = pathname.match(/^\/api\/characters\/([^/]+)\/vitals$/);
    if (vitalsMatch && method === 'PATCH') {
      const id = decodeURIComponent(vitalsMatch[1]);
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      const parsed = VitalsPatchSchema.safeParse(json);
      if (!parsed.success) {
        return errorResponse(400, 'Datos de estado vital inválidos.');
      }
      const res = await patchCharacterVitals(env.DB, id, session.user.id, parsed.data);
      if (!res) return errorResponse(404, 'Personaje no encontrado.');
      return jsonResponse({ ok: true, updatedAt: res.updatedAt });
    }

    // PATCH /api/characters/:id/share
    const shareMatch = pathname.match(/^\/api\/characters\/([^/]+)\/share$/);
    if (shareMatch && method === 'PATCH') {
      const id = decodeURIComponent(shareMatch[1]);
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        return errorResponse(400, 'JSON inválido.');
      }
      const parsed = ShareToggleSchema.safeParse(json);
      if (!parsed.success) {
        return errorResponse(400, 'Debes indicar `{ isPublic: boolean }`.');
      }
      const res = await setCharacterSharing(env.DB, id, session.user.id, parsed.data.isPublic);
      if (!res) return errorResponse(404, 'Personaje no encontrado.');
      return jsonResponse(res);
    }

    // /api/characters/:id (GET, PUT, DELETE)
    const idMatch = pathname.match(/^\/api\/characters\/([^/]+)$/);
    if (idMatch) {
      const id = decodeURIComponent(idMatch[1]);

      if (method === 'GET') {
        const record = await getCharacterById(env.DB, id, session.user.id);
        if (!record) return errorResponse(404, 'Personaje no encontrado.');
        return jsonResponse({ character: record.sheet, meta: record.meta });
      }

      if (method === 'PUT') {
        const rawBody = await request.text();
        const sheet = parseAndValidateCharacterPayload(rawBody, id);
        const meta = await upsertCharacter(env.DB, session.user.id, sheet);
        return jsonResponse({ ok: true, meta });
      }

      if (method === 'DELETE') {
        const deleted = await deleteCharacter(env.DB, id, session.user.id);
        if (!deleted) return errorResponse(404, 'Personaje no encontrado.');
        return jsonResponse({ ok: true });
      }
    }

    return errorResponse(405, 'Método no permitido en esta ruta.');
  } catch (err: unknown) {
    if (err instanceof CharacterValidationError) {
      return errorResponse(err.status, err.message, 'VALIDATION_ERROR');
    }
    if (err instanceof OwnershipError) {
      return errorResponse(403, err.message, 'FORBIDDEN');
    }
    const msg = err instanceof Error ? err.message : 'Error interno del servidor.';
    return errorResponse(500, msg, 'INTERNAL_ERROR');
  }
}
