/**
 * Repositorio Cloudflare D1 para Campañas (Máster y Jugadores) y Recursos/Handouts revelables.
 * Aplica privacidad estricta del lado del servidor:
 * - Los handouts ocultos (`is_revealed = 0`) jamás se incluyen en respuestas para jugadores.
 * - Los compañeros ocultos (`is_revealed = 0`) jamás revelan nombre, retrato ni IDs.
 * - Los compañeros revelados (`is_revealed = 1`) exponen únicamente `name` y `portraitUrl`.
 * - La ficha completa de un jugador solo es accesible para el Máster de esa campaña.
 */
import type { CharacterSheet } from '../../src/engine/types.ts';
import { generateShareId, generateUuid } from '../auth/crypto.ts';
import {
  relationalRowsToSheet,
  type CharacterDbRow,
  type CharacterSubsystemsDbRow,
} from './characterMapper.ts';

import { isForbiddenRichTextPayload, MAX_NOTEBOOK_PAGE_BYTES } from '../../src/ui/lib/richText.ts';

export const MAX_HANDOUT_URL_LENGTH = 1000;
export const MAX_HANDOUT_CONTENT_LENGTH = MAX_NOTEBOOK_PAGE_BYTES;

export class CampaignError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, message: string, code = 'CAMPAIGN_ERROR') {
    super(message);
    this.name = 'CampaignError';
    this.status = status;
    this.code = code;
  }
}

export function validateHandoutExternalUrl(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.length > MAX_HANDOUT_URL_LENGTH) {
    throw new CampaignError(
      400,
      `La URL supera el máximo de ${MAX_HANDOUT_URL_LENGTH} caracteres.`,
      'INVALID_URL',
    );
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:') || lower.startsWith('blob:') || lower.startsWith('javascript:')) {
    throw new CampaignError(
      400,
      'No se permiten URLs data:, blob: ni javascript:. Usa un enlace externo https://.',
      'FORBIDDEN_URL_SCHEME',
    );
  }
  if (lower.startsWith('http:')) {
    throw new CampaignError(
      400,
      'Solo se permiten enlaces seguros con protocolo https:// (no http://).',
      'INSECURE_URL_SCHEME',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new CampaignError(400, 'Introduce una URL válida que empiece por https://.', 'INVALID_URL');
  }

  if (parsed.protocol !== 'https:' || !parsed.hostname || !parsed.hostname.includes('.')) {
    throw new CampaignError(400, 'La URL debe ser un enlace https:// válido.', 'INVALID_URL');
  }

  return parsed.toString();
}

export type HandoutType = 'note' | 'image' | 'file';

export interface CampaignRow {
  id: string;
  master_user_id: string;
  name: string;
  description: string;
  invite_code: string;
  created_at: string;
  updated_at: string;
}

export interface CampaignSummaryDto {
  id: string;
  name: string;
  description: string;
  role: 'master' | 'player';
  masterName?: string;
  memberCount: number;
  handoutCount?: number;
  revealedHandoutCount?: number;
  inviteCode?: string;
  myCharacterName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignHandoutDto {
  id: string;
  campaignId: string;
  title: string;
  type: HandoutType;
  content: string;
  url: string | null;
  isRevealed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMemberMasterDto {
  id: string;
  userId: string;
  playerName: string;
  playerEmail: string;
  characterId: string;
  name: string;
  portraitUrl: string;
  race: string;
  category: string;
  level: number;
  isRevealed: boolean;
  joinedAt: string;
}

export type CampaignMemberPlayerDto =
  | {
      id: string;
      isOwn: true;
      hidden: false;
      characterId: string;
      name: string;
      portraitUrl: string;
      isRevealed: boolean;
      joinedAt: string;
    }
  | {
      id: string;
      isOwn: false;
      hidden: false;
      name: string;
      portraitUrl: string;
      isRevealed: true;
    }
  | {
      id: string;
      isOwn: false;
      hidden: true;
      isRevealed: false;
    };

export interface CampaignDetailMasterDto {
  role: 'master';
  campaign: {
    id: string;
    name: string;
    description: string;
    inviteCode: string;
    createdAt: string;
    updatedAt: string;
  };
  members: CampaignMemberMasterDto[];
  handouts: CampaignHandoutDto[];
}

export interface CampaignDetailPlayerDto {
  role: 'player';
  campaign: {
    id: string;
    name: string;
    description: string;
    masterName: string;
    createdAt: string;
    updatedAt: string;
  };
  members: CampaignMemberPlayerDto[];
  handouts: CampaignHandoutDto[];
}

async function generateUniqueInviteCode(db: D1Database): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = generateShareId(12);
    const hit = await db
      .prepare(`SELECT 1 AS hit FROM campaigns WHERE invite_code = ?`)
      .bind(candidate)
      .first<{ hit: number }>();
    if (!hit) return candidate;
  }
  return generateShareId(16);
}

function mapHandout(row: {
  id: string;
  campaign_id: string;
  title: string;
  type: string;
  content: string;
  url: string | null;
  is_revealed: number;
  created_at: string;
  updated_at: string;
}): CampaignHandoutDto {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    title: row.title,
    type: (row.type === 'image' || row.type === 'file' ? row.type : 'note') as HandoutType,
    content: row.content,
    url: row.url,
    isRevealed: row.is_revealed === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCampaignsForUser(
  db: D1Database,
  userId: string,
): Promise<{ asMaster: CampaignSummaryDto[]; asPlayer: CampaignSummaryDto[] }> {
  const masterRows = await db
    .prepare(
      `SELECT c.id, c.name, c.description, c.invite_code, c.created_at, c.updated_at,
              (SELECT COUNT(*) FROM campaign_members cm WHERE cm.campaign_id = c.id) AS member_count,
              (SELECT COUNT(*) FROM campaign_handouts ch WHERE ch.campaign_id = c.id) AS handout_count,
              (SELECT COUNT(*) FROM campaign_handouts ch WHERE ch.campaign_id = c.id AND ch.is_revealed = 1) AS revealed_count
       FROM campaigns c
       WHERE c.master_user_id = ?
       ORDER BY c.updated_at DESC`,
    )
    .bind(userId)
    .all<{
      id: string;
      name: string;
      description: string;
      invite_code: string;
      created_at: string;
      updated_at: string;
      member_count: number;
      handout_count: number;
      revealed_count: number;
    }>();

  const playerRows = await db
    .prepare(
      `SELECT c.id, c.name, c.description, c.created_at, c.updated_at,
              u.display_name AS master_name,
              ch_own.name AS my_character_name,
              (SELECT COUNT(*) FROM campaign_members cm2 WHERE cm2.campaign_id = c.id) AS member_count,
              (SELECT COUNT(*) FROM campaign_handouts h WHERE h.campaign_id = c.id AND h.is_revealed = 1) AS revealed_count
       FROM campaign_members cm
       JOIN campaigns c ON c.id = cm.campaign_id
       JOIN users u ON u.id = c.master_user_id
       JOIN characters ch_own ON ch_own.id = cm.character_id
       WHERE cm.user_id = ? AND c.master_user_id != ?
       ORDER BY cm.joined_at DESC`,
    )
    .bind(userId, userId)
    .all<{
      id: string;
      name: string;
      description: string;
      created_at: string;
      updated_at: string;
      master_name: string;
      my_character_name: string;
      member_count: number;
      revealed_count: number;
    }>();

  // Deduplicar en caso de que un jugador tenga 2 personajes en la misma campaña
  const seenPlayerCampaign = new Set<string>();
  const asPlayer: CampaignSummaryDto[] = [];
  for (const r of playerRows.results ?? []) {
    if (seenPlayerCampaign.has(r.id)) continue;
    seenPlayerCampaign.add(r.id);
    asPlayer.push({
      id: r.id,
      name: r.name,
      description: r.description,
      role: 'player',
      masterName: r.master_name,
      memberCount: Number(r.member_count) || 0,
      revealedHandoutCount: Number(r.revealed_count) || 0,
      myCharacterName: r.my_character_name,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    });
  }

  return {
    asMaster: (masterRows.results ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      role: 'master',
      inviteCode: r.invite_code,
      memberCount: Number(r.member_count) || 0,
      handoutCount: Number(r.handout_count) || 0,
      revealedHandoutCount: Number(r.revealed_count) || 0,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
    asPlayer,
  };
}

export async function createCampaign(
  db: D1Database,
  masterUserId: string,
  name: string,
  description: string,
): Promise<{
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
}> {
  const id = `cmp_${generateUuid()}`;
  const inviteCode = await generateUniqueInviteCode(db);
  const nowIso = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO campaigns (id, master_user_id, name, description, invite_code, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, masterUserId, name.trim(), description.trim(), inviteCode, nowIso, nowIso)
    .run();

  return {
    id,
    name: name.trim(),
    description: description.trim(),
    inviteCode,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

async function requireMaster(db: D1Database, campaignId: string, userId: string): Promise<CampaignRow> {
  const row = await db
    .prepare(`SELECT * FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<CampaignRow>();
  if (!row) {
    throw new CampaignError(404, 'Campaña no encontrada.', 'NOT_FOUND');
  }
  if (row.master_user_id !== userId) {
    throw new CampaignError(403, 'Solo el Máster de esta campaña puede realizar esta acción.', 'FORBIDDEN');
  }
  return row;
}

export async function updateCampaign(
  db: D1Database,
  campaignId: string,
  userId: string,
  patch: { name?: string; description?: string; regenerateInviteCode?: boolean },
): Promise<{ id: string; name: string; description: string; inviteCode: string; updatedAt: string }> {
  const existing = await requireMaster(db, campaignId, userId);
  const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
  const nextDescription = patch.description !== undefined ? patch.description.trim() : existing.description;
  const nextInvite = patch.regenerateInviteCode ? await generateUniqueInviteCode(db) : existing.invite_code;
  const updatedAt = new Date().toISOString();

  await db
    .prepare(
      `UPDATE campaigns SET name = ?, description = ?, invite_code = ?, updated_at = ? WHERE id = ? AND master_user_id = ?`,
    )
    .bind(nextName, nextDescription, nextInvite, updatedAt, campaignId, userId)
    .run();

  return {
    id: campaignId,
    name: nextName,
    description: nextDescription,
    inviteCode: nextInvite,
    updatedAt,
  };
}

export async function deleteCampaign(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<void> {
  await requireMaster(db, campaignId, userId);
  await db
    .prepare(`DELETE FROM campaigns WHERE id = ? AND master_user_id = ?`)
    .bind(campaignId, userId)
    .run();
}

export async function getCampaignInviteInfo(
  db: D1Database,
  inviteCode: string,
): Promise<{ id: string; name: string; description: string; masterName: string } | null> {
  const row = await db
    .prepare(
      `SELECT c.id, c.name, c.description, u.display_name AS master_name
       FROM campaigns c
       JOIN users u ON u.id = c.master_user_id
       WHERE c.invite_code = ?`,
    )
    .bind(inviteCode)
    .first<{ id: string; name: string; description: string; master_name: string }>();

  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    masterName: row.master_name,
  };
}

export async function joinCampaignByInvite(
  db: D1Database,
  inviteCode: string,
  userId: string,
  characterId: string,
): Promise<{ campaignId: string; memberId: string; alreadyJoined: boolean }> {
  const campaign = await db
    .prepare(`SELECT id FROM campaigns WHERE invite_code = ?`)
    .bind(inviteCode)
    .first<{ id: string }>();

  if (!campaign) {
    throw new CampaignError(404, 'Enlace de invitación no válido o caducado.', 'INVITE_NOT_FOUND');
  }

  const charRow = await db
    .prepare(`SELECT id, user_id FROM characters WHERE id = ?`)
    .bind(characterId)
    .first<{ id: string; user_id: string }>();

  if (!charRow) {
    throw new CampaignError(404, 'El personaje seleccionado no existe en la nube.', 'CHARACTER_NOT_FOUND');
  }
  if (charRow.user_id !== userId) {
    throw new CampaignError(403, 'Solo puedes unir personajes que pertenezcan a tu cuenta.', 'FORBIDDEN');
  }

  const existingMember = await db
    .prepare(`SELECT id FROM campaign_members WHERE campaign_id = ? AND character_id = ?`)
    .bind(campaign.id, characterId)
    .first<{ id: string }>();

  if (existingMember) {
    return { campaignId: campaign.id, memberId: existingMember.id, alreadyJoined: true };
  }

  const memberId = `mem_${generateUuid()}`;
  const nowIso = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO campaign_members (id, campaign_id, user_id, character_id, is_revealed, joined_at)
       VALUES (?, ?, ?, ?, 1, ?)`,
    )
    .bind(memberId, campaign.id, userId, characterId, nowIso)
    .run();

  return { campaignId: campaign.id, memberId, alreadyJoined: false };
}

export async function getCampaignDetailForUser(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<CampaignDetailMasterDto | CampaignDetailPlayerDto> {
  const campaign = await db
    .prepare(
      `SELECT c.*, u.display_name AS master_name
       FROM campaigns c
       JOIN users u ON u.id = c.master_user_id
       WHERE c.id = ?`,
    )
    .bind(campaignId)
    .first<CampaignRow & { master_name: string }>();

  if (!campaign) {
    throw new CampaignError(404, 'Campaña no encontrada.', 'NOT_FOUND');
  }

  const isMaster = campaign.master_user_id === userId;

  const memberRows = await db
    .prepare(
      `SELECT cm.id, cm.user_id, cm.character_id, cm.is_revealed, cm.joined_at,
              u.display_name AS player_name, u.email AS player_email,
              ch.name, ch.portrait_url, ch.race, ch.category, ch.level
       FROM campaign_members cm
       JOIN users u ON u.id = cm.user_id
       JOIN characters ch ON ch.id = cm.character_id
       WHERE cm.campaign_id = ?
       ORDER BY cm.joined_at ASC`,
    )
    .bind(campaignId)
    .all<{
      id: string;
      user_id: string;
      character_id: string;
      is_revealed: number;
      joined_at: string;
      player_name: string;
      player_email: string;
      name: string;
      portrait_url: string | null;
      race: string;
      category: string;
      level: number;
    }>();

  const rawMembers = memberRows.results ?? [];

  if (isMaster) {
    const handoutRows = await db
      .prepare(
        `SELECT id, campaign_id, title, type, content, url, is_revealed, created_at, updated_at
         FROM campaign_handouts
         WHERE campaign_id = ?
         ORDER BY created_at DESC`,
      )
      .bind(campaignId)
      .all<{
        id: string;
        campaign_id: string;
        title: string;
        type: string;
        content: string;
        url: string | null;
        is_revealed: number;
        created_at: string;
        updated_at: string;
      }>();

    return {
      role: 'master',
      campaign: {
        id: campaign.id,
        name: campaign.name,
        description: campaign.description,
        inviteCode: campaign.invite_code,
        createdAt: campaign.created_at,
        updatedAt: campaign.updated_at,
      },
      members: rawMembers.map((m) => ({
        id: m.id,
        userId: m.user_id,
        playerName: m.player_name,
        playerEmail: m.player_email,
        characterId: m.character_id,
        name: m.name,
        portraitUrl: m.portrait_url ?? '',
        race: m.race,
        category: m.category,
        level: m.level,
        isRevealed: m.is_revealed === 1,
        joinedAt: m.joined_at,
      })),
      handouts: (handoutRows.results ?? []).map(mapHandout),
    };
  }

  // Jugador: comprobar membresía
  const isMember = rawMembers.some((m) => m.user_id === userId);
  if (!isMember) {
    throw new CampaignError(403, 'No eres miembro de esta campaña.', 'FORBIDDEN');
  }

  // SOLO handouts revelados (`is_revealed = 1`) — los ocultos JAMÁS salen de D1 en la respuesta
  const revealedHandouts = await db
    .prepare(
      `SELECT id, campaign_id, title, type, content, url, is_revealed, created_at, updated_at
       FROM campaign_handouts
       WHERE campaign_id = ? AND is_revealed = 1
       ORDER BY created_at DESC`,
    )
    .bind(campaignId)
    .all<{
      id: string;
      campaign_id: string;
      title: string;
      type: string;
      content: string;
      url: string | null;
      is_revealed: number;
      created_at: string;
      updated_at: string;
    }>();

  // Privacidad estricta de compañeros en servidor
  const sanitizedMembers: CampaignMemberPlayerDto[] = rawMembers.map((m) => {
    if (m.user_id === userId) {
      return {
        id: m.id,
        isOwn: true,
        hidden: false,
        characterId: m.character_id,
        name: m.name,
        portraitUrl: m.portrait_url ?? '',
        isRevealed: m.is_revealed === 1,
        joinedAt: m.joined_at,
      };
    }
    if (m.is_revealed === 1) {
      return {
        id: m.id,
        isOwn: false,
        hidden: false,
        name: m.name,
        portraitUrl: m.portrait_url ?? '',
        isRevealed: true,
      };
    }
    return {
      id: m.id,
      isOwn: false,
      hidden: true,
      isRevealed: false,
    };
  });

  return {
    role: 'player',
    campaign: {
      id: campaign.id,
      name: campaign.name,
      description: campaign.description,
      masterName: campaign.master_name,
      createdAt: campaign.created_at,
      updatedAt: campaign.updated_at,
    },
    members: sanitizedMembers,
    handouts: (revealedHandouts.results ?? []).map(mapHandout),
  };
}

export async function setMemberVisibility(
  db: D1Database,
  campaignId: string,
  memberId: string,
  userId: string,
  isRevealed: boolean,
): Promise<{ memberId: string; isRevealed: boolean }> {
  await requireMaster(db, campaignId, userId);
  const res = await db
    .prepare(`UPDATE campaign_members SET is_revealed = ? WHERE id = ? AND campaign_id = ?`)
    .bind(isRevealed ? 1 : 0, memberId, campaignId)
    .run();
  if ((res.meta?.changes ?? 0) === 0) {
    throw new CampaignError(404, 'Miembro no encontrado en esta campaña.', 'NOT_FOUND');
  }
  return { memberId, isRevealed };
}

export async function removeCampaignMember(
  db: D1Database,
  campaignId: string,
  memberId: string,
  userId: string,
): Promise<void> {
  const campaign = await db
    .prepare(`SELECT id, master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ id: string; master_user_id: string }>();
  if (!campaign) {
    throw new CampaignError(404, 'Campaña no encontrada.', 'NOT_FOUND');
  }

  const member = await db
    .prepare(`SELECT id, user_id FROM campaign_members WHERE id = ? AND campaign_id = ?`)
    .bind(memberId, campaignId)
    .first<{ id: string; user_id: string }>();
  if (!member) {
    throw new CampaignError(404, 'Miembro no encontrado.', 'NOT_FOUND');
  }

  const isMaster = campaign.master_user_id === userId;
  const isOwner = member.user_id === userId;
  if (!isMaster && !isOwner) {
    throw new CampaignError(403, 'No tienes permiso para expulsar a este miembro.', 'FORBIDDEN');
  }

  await db
    .prepare(`DELETE FROM campaign_members WHERE id = ? AND campaign_id = ?`)
    .bind(memberId, campaignId)
    .run();
}

export async function getCampaignCharacterSheetForMaster(
  db: D1Database,
  campaignId: string,
  characterId: string,
  userId: string,
): Promise<{ sheet: CharacterSheet; campaignName: string; ownerName: string }> {
  const campaign = await requireMaster(db, campaignId, userId);

  const membership = await db
    .prepare(
      `SELECT cm.character_id, u.display_name AS owner_name
       FROM campaign_members cm
       JOIN users u ON u.id = cm.user_id
       WHERE cm.campaign_id = ? AND cm.character_id = ?`,
    )
    .bind(campaignId, characterId)
    .first<{ character_id: string; owner_name: string }>();

  if (!membership) {
    throw new CampaignError(404, 'Este personaje no forma parte de la campaña.', 'NOT_FOUND');
  }

  const character = await db
    .prepare(
      `SELECT id, '' AS user_id, name, race, category, level, gnosis, portrait_url,
              current_hp, current_fatigue, current_ki, current_zeon, current_cv,
              is_public, share_id, schema_version, created_at, updated_at
       FROM characters
       WHERE id = ?`,
    )
    .bind(characterId)
    .first<CharacterDbRow>();

  const subsystems = await db
    .prepare(`SELECT * FROM character_subsystems WHERE character_id = ?`)
    .bind(characterId)
    .first<CharacterSubsystemsDbRow>();

  if (!character || !subsystems) {
    throw new CampaignError(404, 'Ficha de personaje no encontrada.', 'NOT_FOUND');
  }

  return {
    sheet: relationalRowsToSheet(character, subsystems),
    campaignName: campaign.name,
    ownerName: membership.owner_name,
  };
}

export async function createHandout(
  db: D1Database,
  campaignId: string,
  userId: string,
  input: { title: string; type: HandoutType; content?: string; url?: string | null; isRevealed?: boolean },
): Promise<CampaignHandoutDto> {
  await requireMaster(db, campaignId, userId);
  const cleanUrl = input.type === 'note' ? null : validateHandoutExternalUrl(input.url);
  if ((input.type === 'image' || input.type === 'file') && !cleanUrl) {
    throw new CampaignError(
      400,
      'Los recursos de tipo imagen o archivo requieren una URL externa https://.',
      'URL_REQUIRED',
    );
  }

  const id = `hnd_${generateUuid()}`;
  const nowIso = new Date().toISOString();
  const content = (input.content ?? '').slice(0, MAX_HANDOUT_CONTENT_LENGTH);
  if (isForbiddenRichTextPayload(content)) {
    throw new CampaignError(400, 'No se permiten imágenes incrustadas (data:image/, blob:) ni javascript:.', 'FORBIDDEN_CONTENT');
  }
  const isRevealed = input.isRevealed === true ? 1 : 0;

  await db
    .prepare(
      `INSERT INTO campaign_handouts (id, campaign_id, title, type, content, url, is_revealed, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, campaignId, input.title.trim(), input.type, content, cleanUrl, isRevealed, nowIso, nowIso)
    .run();

  return {
    id,
    campaignId,
    title: input.title.trim(),
    type: input.type,
    content,
    url: cleanUrl,
    isRevealed: isRevealed === 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function updateHandout(
  db: D1Database,
  campaignId: string,
  handoutId: string,
  userId: string,
  patch: {
    title?: string;
    type?: HandoutType;
    content?: string;
    url?: string | null;
    isRevealed?: boolean;
  },
): Promise<CampaignHandoutDto> {
  await requireMaster(db, campaignId, userId);

  const existing = await db
    .prepare(`SELECT * FROM campaign_handouts WHERE id = ? AND campaign_id = ?`)
    .bind(handoutId, campaignId)
    .first<{
      id: string;
      campaign_id: string;
      title: string;
      type: string;
      content: string;
      url: string | null;
      is_revealed: number;
      created_at: string;
      updated_at: string;
    }>();

  if (!existing) {
    throw new CampaignError(404, 'Recurso no encontrado.', 'NOT_FOUND');
  }

  const nextType = (patch.type ?? existing.type) as HandoutType;
  const nextTitle = patch.title !== undefined ? patch.title.trim() : existing.title;
  const nextContent =
    patch.content !== undefined
      ? patch.content.slice(0, MAX_HANDOUT_CONTENT_LENGTH)
      : existing.content;
  if (isForbiddenRichTextPayload(nextContent)) {
    throw new CampaignError(400, 'No se permiten imágenes incrustadas (data:image/, blob:) ni javascript:.', 'FORBIDDEN_CONTENT');
  }
  const nextUrl =
    nextType === 'note'
      ? null
      : patch.url !== undefined
        ? validateHandoutExternalUrl(patch.url)
        : existing.url;

  if ((nextType === 'image' || nextType === 'file') && !nextUrl) {
    throw new CampaignError(
      400,
      'Los recursos de tipo imagen o archivo requieren una URL externa https://.',
      'URL_REQUIRED',
    );
  }

  const nextRevealed =
    patch.isRevealed !== undefined ? (patch.isRevealed ? 1 : 0) : existing.is_revealed;
  const updatedAt = new Date().toISOString();

  await db
    .prepare(
      `UPDATE campaign_handouts
       SET title = ?, type = ?, content = ?, url = ?, is_revealed = ?, updated_at = ?
       WHERE id = ? AND campaign_id = ?`,
    )
    .bind(nextTitle, nextType, nextContent, nextUrl, nextRevealed, updatedAt, handoutId, campaignId)
    .run();

  return {
    id: handoutId,
    campaignId,
    title: nextTitle,
    type: nextType,
    content: nextContent,
    url: nextUrl,
    isRevealed: nextRevealed === 1,
    createdAt: existing.created_at,
    updatedAt,
  };
}

export async function deleteHandout(
  db: D1Database,
  campaignId: string,
  handoutId: string,
  userId: string,
): Promise<void> {
  await requireMaster(db, campaignId, userId);
  const res = await db
    .prepare(`DELETE FROM campaign_handouts WHERE id = ? AND campaign_id = ?`)
    .bind(handoutId, campaignId)
    .run();
  if ((res.meta?.changes ?? 0) === 0) {
    throw new CampaignError(404, 'Recurso no encontrado.', 'NOT_FOUND');
  }
}

export interface CampaignCreatureDto {
  id: string;
  campaignId: string;
  name: string;
  entry: unknown;
  lore: unknown | null;
  updatedAt: string;
}

const MAX_CREATURE_JSON_BYTES = 128 * 1024;

export async function listCampaignCreatures(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<CampaignCreatureDto[]> {
  await requireMaster(db, campaignId, userId);
  const res = await db
    .prepare(
      `SELECT id, campaign_id, name, entry_json, lore_json, updated_at
       FROM campaign_creatures
       WHERE campaign_id = ?
       ORDER BY updated_at DESC`,
    )
    .bind(campaignId)
    .all<{
      id: string;
      campaign_id: string;
      name: string;
      entry_json: string;
      lore_json: string | null;
      updated_at: string;
    }>();

  return (res.results ?? []).map((r) => ({
    id: r.id,
    campaignId: r.campaign_id,
    name: r.name,
    entry: JSON.parse(r.entry_json) as unknown,
    lore: r.lore_json ? (JSON.parse(r.lore_json) as unknown) : null,
    updatedAt: r.updated_at,
  }));
}

export async function upsertCampaignCreature(
  db: D1Database,
  campaignId: string,
  creatureId: string,
  userId: string,
  input: { name: string; entry: unknown; lore?: unknown | null },
): Promise<CampaignCreatureDto> {
  await requireMaster(db, campaignId, userId);
  const entryJson = JSON.stringify(input.entry);
  const loreJson = input.lore != null ? JSON.stringify(input.lore) : null;
  if (entryJson.length + (loreJson?.length ?? 0) > MAX_CREATURE_JSON_BYTES) {
    throw new CampaignError(413, 'La criatura supera el tamaño máximo permitido.', 'PAYLOAD_TOO_LARGE');
  }
  const updatedAt = new Date().toISOString();
  const safeName = input.name.trim().slice(0, 120) || 'Criatura';
  await db
    .prepare(
      `INSERT INTO campaign_creatures (id, campaign_id, owner_user_id, name, entry_json, lore_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         entry_json = excluded.entry_json,
         lore_json = excluded.lore_json,
         updated_at = excluded.updated_at
       WHERE campaign_creatures.campaign_id = excluded.campaign_id`,
    )
    .bind(creatureId, campaignId, userId, safeName, entryJson, loreJson, updatedAt)
    .run();

  return {
    id: creatureId,
    campaignId,
    name: safeName,
    entry: input.entry,
    lore: input.lore ?? null,
    updatedAt,
  };
}

export async function deleteCampaignCreature(
  db: D1Database,
  campaignId: string,
  creatureId: string,
  userId: string,
): Promise<void> {
  await requireMaster(db, campaignId, userId);
  const res = await db
    .prepare(`DELETE FROM campaign_creatures WHERE id = ? AND campaign_id = ?`)
    .bind(creatureId, campaignId)
    .run();
  if ((res.meta?.changes ?? 0) === 0) {
    throw new CampaignError(404, 'Criatura no encontrada en esta campaña.', 'NOT_FOUND');
  }
}
