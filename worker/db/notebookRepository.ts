/**
 * Repositorio D1 para Cuadernos de Personaje (privados / visibles en solo lectura para su Máster)
 * y Cuadernos Compartidos de Campaña (Jugador dueño ↔ Máster) con control optimista de versión
 * y presencia suave de escritura (polling ligero).
 */
import { EMPTY_TIPTAP_JSON, validateTiptapJsonString } from '../../src/ui/lib/richText.ts';
import { generateUuid } from '../auth/crypto.ts';

export class NotebookError extends Error {
  readonly status: number;
  readonly code: string;
  readonly extra?: Record<string, unknown>;
  constructor(status: number, message: string, code = 'NOTEBOOK_ERROR', extra?: Record<string, unknown>) {
    super(message);
    this.name = 'NotebookError';
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export interface CharacterNotebookPageDto {
  id: string;
  characterId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  updatedAt: string;
}

export type NotebookVisibility = 'private' | 'selected' | 'public';

export interface NotebookShareCandidateDto {
  userId: string;
  label: string;
  characterName: string | null;
  isRevealed: boolean;
}

export interface CampaignNotebookSummaryDto {
  id: string;
  campaignId: string;
  ownerUserId: string;
  ownerName: string;
  characterId: string | null;
  characterName: string | null;
  title: string;
  visibility: NotebookVisibility;
  sharedUserIds: string[];
  canManage: boolean;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignNotebookPageDto {
  id: string;
  notebookId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  version: number;
  lastEditedByUserId: string | null;
  lastEditedByName: string | null;
  updatedAt: string;
}

export interface EditingPresenceDto {
  userId: string;
  name: string;
}

const PRESENCE_TTL_MS = 15_000;

function mapCharacterPage(row: {
  id: string;
  character_id: string;
  title: string;
  content_json: string;
  sort_order: number;
  updated_at: string;
}): CharacterNotebookPageDto {
  return {
    id: row.id,
    characterId: row.character_id,
    title: row.title,
    contentJson: row.content_json,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function mapCampaignPage(row: {
  id: string;
  notebook_id: string;
  title: string;
  content_json: string;
  sort_order: number;
  version: number;
  last_edited_by_user_id: string | null;
  last_edited_by_name: string | null;
  updated_at: string;
}): CampaignNotebookPageDto {
  return {
    id: row.id,
    notebookId: row.notebook_id,
    title: row.title,
    contentJson: row.content_json,
    sortOrder: row.sort_order,
    version: Number(row.version) || 1,
    lastEditedByUserId: row.last_edited_by_user_id,
    lastEditedByName: row.last_edited_by_name,
    updatedAt: row.updated_at,
  };
}

function activeEditingPresence(
  row: {
    editing_user_id: string | null;
    editing_user_name: string | null;
    editing_expires_at: string | null;
  },
  currentUserId: string,
): EditingPresenceDto | null {
  if (!row.editing_user_id || !row.editing_expires_at) return null;
  if (row.editing_user_id === currentUserId) return null;
  if (row.editing_expires_at <= new Date().toISOString()) return null;
  return {
    userId: row.editing_user_id,
    name: row.editing_user_name ?? 'Alguien',
  };
}

function assertValidContent(rawJson: string | undefined): string {
  const input = rawJson ?? EMPTY_TIPTAP_JSON;
  const check = validateTiptapJsonString(input);
  if (!check.valid) {
    throw new NotebookError(400, check.reason, 'INVALID_CONTENT');
  }
  return check.json;
}

// =========================================================================
// 1. CUADERNO PERSONAL DEL PERSONAJE
// =========================================================================

async function requireCharacterOwner(db: D1Database, characterId: string, userId: string): Promise<void> {
  const row = await db
    .prepare(`SELECT user_id FROM characters WHERE id = ?`)
    .bind(characterId)
    .first<{ user_id: string }>();
  if (!row) throw new NotebookError(404, 'Personaje no encontrado.', 'NOT_FOUND');
  if (row.user_id !== userId) throw new NotebookError(403, 'No tienes permiso sobre este cuaderno.', 'FORBIDDEN');
}

export async function listCharacterNotebookPages(
  db: D1Database,
  characterId: string,
  userId: string,
): Promise<CharacterNotebookPageDto[]> {
  await requireCharacterOwner(db, characterId, userId);
  const { results } = await db
    .prepare(
      `SELECT id, character_id, title, content_json, sort_order, updated_at
       FROM character_notebook_pages
       WHERE character_id = ?
       ORDER BY sort_order ASC, updated_at ASC`,
    )
    .bind(characterId)
    .all<{
      id: string;
      character_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      updated_at: string;
    }>();
  return (results ?? []).map(mapCharacterPage);
}

export async function listCharacterNotebookPagesForMaster(
  db: D1Database,
  campaignId: string,
  characterId: string,
  masterUserId: string,
): Promise<CharacterNotebookPageDto[]> {
  const camp = await db
    .prepare(`SELECT master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ master_user_id: string }>();
  if (!camp) throw new NotebookError(404, 'Campaña no encontrada.', 'NOT_FOUND');
  if (camp.master_user_id !== masterUserId) {
    throw new NotebookError(403, 'Solo el Máster de esta campaña puede consultar este cuaderno.', 'FORBIDDEN');
  }
  const member = await db
    .prepare(`SELECT 1 AS hit FROM campaign_members WHERE campaign_id = ? AND character_id = ?`)
    .bind(campaignId, characterId)
    .first<{ hit: number }>();
  if (!member) throw new NotebookError(404, 'Este personaje no pertenece a la campaña.', 'NOT_FOUND');

  const { results } = await db
    .prepare(
      `SELECT id, character_id, title, content_json, sort_order, updated_at
       FROM character_notebook_pages
       WHERE character_id = ?
       ORDER BY sort_order ASC, updated_at ASC`,
    )
    .bind(characterId)
    .all<{
      id: string;
      character_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      updated_at: string;
    }>();
  return (results ?? []).map(mapCharacterPage);
}

export async function createCharacterNotebookPage(
  db: D1Database,
  characterId: string,
  userId: string,
  input: { title: string; contentJson?: string },
): Promise<CharacterNotebookPageDto> {
  await requireCharacterOwner(db, characterId, userId);
  const contentJson = assertValidContent(input.contentJson);
  const maxRow = await db
    .prepare(`SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM character_notebook_pages WHERE character_id = ?`)
    .bind(characterId)
    .first<{ max_order: number }>();
  const sortOrder = (Number(maxRow?.max_order ?? -1)) + 1;
  const id = `cpg_${generateUuid()}`;
  const updatedAt = new Date().toISOString();
  const title = input.title.trim().slice(0, 120) || 'Nueva página';

  await db
    .prepare(
      `INSERT INTO character_notebook_pages (id, character_id, title, content_json, sort_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, characterId, title, contentJson, sortOrder, updatedAt)
    .run();

  return { id, characterId, title, contentJson, sortOrder, updatedAt };
}

export async function updateCharacterNotebookPage(
  db: D1Database,
  characterId: string,
  pageId: string,
  userId: string,
  patch: { title?: string; contentJson?: string; sortOrder?: number },
): Promise<CharacterNotebookPageDto> {
  await requireCharacterOwner(db, characterId, userId);
  const existing = await db
    .prepare(
      `SELECT id, character_id, title, content_json, sort_order, updated_at
       FROM character_notebook_pages
       WHERE id = ? AND character_id = ?`,
    )
    .bind(pageId, characterId)
    .first<{
      id: string;
      character_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      updated_at: string;
    }>();
  if (!existing) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');

  const nextTitle = patch.title !== undefined ? patch.title.trim().slice(0, 120) || 'Sin título' : existing.title;
  const nextContent = patch.contentJson !== undefined ? assertValidContent(patch.contentJson) : existing.content_json;
  const nextOrder = patch.sortOrder !== undefined ? patch.sortOrder : existing.sort_order;
  const updatedAt = new Date().toISOString();

  await db
    .prepare(
      `UPDATE character_notebook_pages
       SET title = ?, content_json = ?, sort_order = ?, updated_at = ?
       WHERE id = ? AND character_id = ?`,
    )
    .bind(nextTitle, nextContent, nextOrder, updatedAt, pageId, characterId)
    .run();

  return { id: pageId, characterId, title: nextTitle, contentJson: nextContent, sortOrder: nextOrder, updatedAt };
}

export async function deleteCharacterNotebookPage(
  db: D1Database,
  characterId: string,
  pageId: string,
  userId: string,
): Promise<void> {
  await requireCharacterOwner(db, characterId, userId);
  const res = await db
    .prepare(`DELETE FROM character_notebook_pages WHERE id = ? AND character_id = ?`)
    .bind(pageId, characterId)
    .run();
  if ((res.meta?.changes ?? 0) === 0) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');
}

export async function reorderCharacterNotebookPages(
  db: D1Database,
  characterId: string,
  userId: string,
  pageIds: string[],
): Promise<void> {
  await requireCharacterOwner(db, characterId, userId);
  if (pageIds.length === 0) return;
  const stmts = pageIds.slice(0, 200).map((pid, idx) =>
    db
      .prepare(`UPDATE character_notebook_pages SET sort_order = ? WHERE id = ? AND character_id = ?`)
      .bind(idx, pid, characterId),
  );
  await db.batch(stmts);
}

// =========================================================================
// 2. CUADERNOS COMPARTIDOS DE CAMPAÑA (JUGADOR DUEÑO ↔ MÁSTER)
// =========================================================================

async function getCampaignRole(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<{ isMaster: boolean; isMember: boolean }> {
  const camp = await db
    .prepare(`SELECT master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ master_user_id: string }>();
  if (!camp) throw new NotebookError(404, 'Campaña no encontrada.', 'NOT_FOUND');

  if (camp.master_user_id === userId) {
    return { isMaster: true, isMember: true };
  }
  const member = await db
    .prepare(`SELECT 1 AS hit FROM campaign_members WHERE campaign_id = ? AND user_id = ?`)
    .bind(campaignId, userId)
    .first<{ hit: number }>();
  return { isMaster: false, isMember: Boolean(member) };
}

function normalizeVisibility(raw: string | undefined | null): NotebookVisibility {
  if (raw === 'public' || raw === 'selected') return raw;
  return 'private';
}

async function getSharedUserIdsMap(
  db: D1Database,
  notebookIds: string[],
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (notebookIds.length === 0) return map;
  // Respeta el límite de 100 parámetros de D1
  for (let i = 0; i < notebookIds.length; i += 80) {
    const chunk = notebookIds.slice(i, i + 80);
    const placeholders = chunk.map(() => '?').join(', ');
    const { results } = await db
      .prepare(`SELECT notebook_id, user_id FROM campaign_notebook_shares WHERE notebook_id IN (${placeholders})`)
      .bind(...chunk)
      .all<{ notebook_id: string; user_id: string }>();
    for (const r of results ?? []) {
      const list = map.get(r.notebook_id) ?? [];
      list.push(r.user_id);
      map.set(r.notebook_id, list);
    }
  }
  return map;
}

async function filterValidCampaignMemberUserIds(
  db: D1Database,
  campaignId: string,
  candidateUserIds: string[] | undefined,
  excludeUserId: string,
): Promise<string[]> {
  if (!candidateUserIds || candidateUserIds.length === 0) return [];
  const unique = Array.from(new Set(candidateUserIds.filter((id) => id && id !== excludeUserId)));
  if (unique.length === 0) return [];

  const camp = await db
    .prepare(`SELECT master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ master_user_id: string }>();
  const masterId = camp?.master_user_id ?? '';

  const { results } = await db
    .prepare(`SELECT DISTINCT user_id FROM campaign_members WHERE campaign_id = ?`)
    .bind(campaignId)
    .all<{ user_id: string }>();
  const validSet = new Set((results ?? []).map((r) => r.user_id));

  return unique.filter((id) => id !== masterId && validSet.has(id));
}

export async function listNotebookShareCandidates(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<NotebookShareCandidateDto[]> {
  const { isMaster, isMember } = await getCampaignRole(db, campaignId, userId);
  if (!isMaster && !isMember) {
    throw new NotebookError(403, 'No eres miembro de esta campaña.', 'FORBIDDEN');
  }

  const camp = await db
    .prepare(`SELECT master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ master_user_id: string }>();
  const masterId = camp?.master_user_id ?? '';

  const { results } = await db
    .prepare(
      `SELECT cm.user_id, cm.is_revealed, u.display_name, ch.name AS character_name
       FROM campaign_members cm
       JOIN users u ON u.id = cm.user_id
       JOIN characters ch ON ch.id = cm.character_id
       WHERE cm.campaign_id = ?
       ORDER BY cm.joined_at ASC`,
    )
    .bind(campaignId)
    .all<{
      user_id: string;
      is_revealed: number;
      display_name: string;
      character_name: string;
    }>();

  const seen = new Set<string>();
  const out: NotebookShareCandidateDto[] = [];
  for (const r of results ?? []) {
    if (r.user_id === userId || r.user_id === masterId || seen.has(r.user_id)) continue;
    // Privacidad estricta: un jugador NO ve personajes ocultos de otros jugadores
    if (!isMaster && r.is_revealed !== 1) continue;
    seen.add(r.user_id);
    out.push({
      userId: r.user_id,
      label: isMaster ? `${r.display_name} (${r.character_name})` : r.character_name,
      characterName: r.character_name,
      isRevealed: r.is_revealed === 1,
    });
  }
  return out;
}

async function requireNotebookAccess(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
): Promise<{
  notebook: {
    id: string;
    campaign_id: string;
    owner_user_id: string;
    character_id: string | null;
    title: string;
    visibility: string;
    created_at: string;
    updated_at: string;
  };
  isMaster: boolean;
  isOwner: boolean;
}> {
  const camp = await db
    .prepare(`SELECT master_user_id FROM campaigns WHERE id = ?`)
    .bind(campaignId)
    .first<{ master_user_id: string }>();
  if (!camp) throw new NotebookError(404, 'Campaña no encontrada.', 'NOT_FOUND');

  const notebook = await db
    .prepare(
      `SELECT id, campaign_id, owner_user_id, character_id, title, visibility, created_at, updated_at
       FROM campaign_notebooks
       WHERE id = ? AND campaign_id = ?`,
    )
    .bind(notebookId, campaignId)
    .first<{
      id: string;
      campaign_id: string;
      owner_user_id: string;
      character_id: string | null;
      title: string;
      visibility: string;
      created_at: string;
      updated_at: string;
    }>();
  if (!notebook) throw new NotebookError(404, 'Cuaderno no encontrado.', 'NOT_FOUND');

  const isMaster = camp.master_user_id === userId;
  const isOwner = notebook.owner_user_id === userId;
  if (isMaster || isOwner) {
    return { notebook, isMaster, isOwner };
  }

  const vis = normalizeVisibility(notebook.visibility);
  if (vis === 'public') {
    const member = await db
      .prepare(`SELECT 1 AS hit FROM campaign_members WHERE campaign_id = ? AND user_id = ?`)
      .bind(campaignId, userId)
      .first<{ hit: number }>();
    if (member) return { notebook, isMaster: false, isOwner: false };
  } else if (vis === 'selected') {
    const shared = await db
      .prepare(
        `SELECT 1 AS hit
         FROM campaign_notebook_shares s
         JOIN campaign_members cm ON cm.campaign_id = ? AND cm.user_id = s.user_id
         WHERE s.notebook_id = ? AND s.user_id = ?`,
      )
      .bind(campaignId, notebookId, userId)
      .first<{ hit: number }>();
    if (shared) return { notebook, isMaster: false, isOwner: false };
  }

  throw new NotebookError(
    403,
    'No tienes permiso para ver ni editar este cuaderno.',
    'FORBIDDEN',
  );
}

async function requireNotebookManager(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
) {
  const ctx = await requireNotebookAccess(db, campaignId, notebookId, userId);
  if (!ctx.isMaster && !ctx.isOwner) {
    throw new NotebookError(
      403,
      'Solo quien creó el cuaderno o el Máster puede cambiar sus permisos, renombrarlo o eliminarlo.',
      'FORBIDDEN',
    );
  }
  return ctx;
}

export async function listCampaignNotebooks(
  db: D1Database,
  campaignId: string,
  userId: string,
): Promise<CampaignNotebookSummaryDto[]> {
  const { isMaster, isMember } = await getCampaignRole(db, campaignId, userId);
  if (!isMaster && !isMember) {
    throw new NotebookError(403, 'No eres miembro de esta campaña.', 'FORBIDDEN');
  }

  const sql = isMaster
    ? `SELECT nb.id, nb.campaign_id, nb.owner_user_id, nb.character_id, nb.title, nb.visibility,
              nb.created_at, nb.updated_at,
              u.display_name AS owner_name,
              ch.name AS character_name,
              (SELECT COUNT(*) FROM campaign_notebook_pages p WHERE p.notebook_id = nb.id) AS page_count
       FROM campaign_notebooks nb
       JOIN users u ON u.id = nb.owner_user_id
       LEFT JOIN characters ch ON ch.id = nb.character_id
       WHERE nb.campaign_id = ?
       ORDER BY nb.updated_at DESC`
    : `SELECT nb.id, nb.campaign_id, nb.owner_user_id, nb.character_id, nb.title, nb.visibility,
              nb.created_at, nb.updated_at,
              u.display_name AS owner_name,
              ch.name AS character_name,
              (SELECT COUNT(*) FROM campaign_notebook_pages p WHERE p.notebook_id = nb.id) AS page_count
       FROM campaign_notebooks nb
       JOIN users u ON u.id = nb.owner_user_id
       LEFT JOIN characters ch ON ch.id = nb.character_id
       WHERE nb.campaign_id = ?
         AND (
           nb.owner_user_id = ?
           OR nb.visibility = 'public'
           OR (
             nb.visibility = 'selected'
             AND EXISTS (
               SELECT 1 FROM campaign_notebook_shares s
               WHERE s.notebook_id = nb.id AND s.user_id = ?
             )
           )
         )
       ORDER BY nb.updated_at DESC`;

  const stmt = isMaster
    ? db.prepare(sql).bind(campaignId)
    : db.prepare(sql).bind(campaignId, userId, userId);

  const { results } = await stmt.all<{
    id: string;
    campaign_id: string;
    owner_user_id: string;
    character_id: string | null;
    title: string;
    visibility: string;
    created_at: string;
    updated_at: string;
    owner_name: string;
    character_name: string | null;
    page_count: number;
  }>();

  const rows = results ?? [];
  const sharesMap = await getSharedUserIdsMap(db, rows.map((r) => r.id));

  return rows.map((r) => ({
    id: r.id,
    campaignId: r.campaign_id,
    ownerUserId: r.owner_user_id,
    ownerName: r.owner_name,
    characterId: r.character_id,
    characterName: r.character_name,
    title: r.title,
    visibility: normalizeVisibility(r.visibility),
    sharedUserIds: isMaster || r.owner_user_id === userId ? (sharesMap.get(r.id) ?? []) : [],
    canManage: isMaster || r.owner_user_id === userId,
    pageCount: Number(r.page_count) || 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function createCampaignNotebook(
  db: D1Database,
  campaignId: string,
  userId: string,
  userDisplayName: string,
  input: {
    title: string;
    characterId?: string | null;
    visibility?: NotebookVisibility;
    sharedUserIds?: string[];
  },
): Promise<{ notebook: CampaignNotebookSummaryDto; pages: CampaignNotebookPageDto[] }> {
  const { isMaster, isMember } = await getCampaignRole(db, campaignId, userId);
  if (!isMaster && !isMember) {
    throw new NotebookError(403, 'Debes ser miembro de la campaña para crear un cuaderno.', 'FORBIDDEN');
  }

  let characterId: string | null = null;
  let characterName: string | null = null;
  if (input.characterId) {
    const ch = await db
      .prepare(`SELECT id, user_id, name FROM characters WHERE id = ?`)
      .bind(input.characterId)
      .first<{ id: string; user_id: string; name: string }>();
    if (ch && ch.user_id === userId) {
      characterId = ch.id;
      characterName = ch.name;
    }
  } else if (!isMaster) {
    const ownMember = await db
      .prepare(
        `SELECT ch.id, ch.name
         FROM campaign_members cm
         JOIN characters ch ON ch.id = cm.character_id
         WHERE cm.campaign_id = ? AND cm.user_id = ?
         LIMIT 1`,
      )
      .bind(campaignId, userId)
      .first<{ id: string; name: string }>();
    if (ownMember) {
      characterId = ownMember.id;
      characterName = ownMember.name;
    }
  }

  const visibility = normalizeVisibility(input.visibility);
  const validSharedIds =
    visibility === 'selected'
      ? await filterValidCampaignMemberUserIds(db, campaignId, input.sharedUserIds, userId)
      : [];

  const notebookId = `cnb_${generateUuid()}`;
  const pageId = `nbp_${generateUuid()}`;
  const nowIso = new Date().toISOString();
  const title = input.title.trim().slice(0, 120) || 'Cuaderno compartido';

  const stmts: D1PreparedStatement[] = [
    db
      .prepare(
        `INSERT INTO campaign_notebooks (id, campaign_id, owner_user_id, character_id, title, visibility, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(notebookId, campaignId, userId, characterId, title, visibility, nowIso, nowIso),
    db
      .prepare(
        `INSERT INTO campaign_notebook_pages (
           id, notebook_id, title, content_json, sort_order, version,
           last_edited_by_user_id, last_edited_by_name, updated_at
         ) VALUES (?, ?, ?, ?, 0, 1, ?, ?, ?)`,
      )
      .bind(pageId, notebookId, 'Página 1', EMPTY_TIPTAP_JSON, userId, userDisplayName, nowIso),
    ...validSharedIds.map((uid) =>
      db
        .prepare(`INSERT INTO campaign_notebook_shares (notebook_id, user_id, created_at) VALUES (?, ?, ?)`)
        .bind(notebookId, uid, nowIso),
    ),
  ];

  await db.batch(stmts);

  return {
    notebook: {
      id: notebookId,
      campaignId,
      ownerUserId: userId,
      ownerName: userDisplayName,
      characterId,
      characterName,
      title,
      visibility,
      sharedUserIds: validSharedIds,
      canManage: true,
      pageCount: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    pages: [
      {
        id: pageId,
        notebookId,
        title: 'Página 1',
        contentJson: EMPTY_TIPTAP_JSON,
        sortOrder: 0,
        version: 1,
        lastEditedByUserId: userId,
        lastEditedByName: userDisplayName,
        updatedAt: nowIso,
      },
    ],
  };
}

export async function getCampaignNotebookDetail(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
): Promise<{ notebook: CampaignNotebookSummaryDto; pages: CampaignNotebookPageDto[] }> {
  const { notebook, isMaster, isOwner } = await requireNotebookAccess(db, campaignId, notebookId, userId);
  const ownerRow = await db
    .prepare(`SELECT display_name FROM users WHERE id = ?`)
    .bind(notebook.owner_user_id)
    .first<{ display_name: string }>();
  const charRow = notebook.character_id
    ? await db
        .prepare(`SELECT name FROM characters WHERE id = ?`)
        .bind(notebook.character_id)
        .first<{ name: string }>()
    : null;
  const sharesMap =
    isMaster || isOwner ? await getSharedUserIdsMap(db, [notebookId]) : new Map<string, string[]>();

  const { results } = await db
    .prepare(
      `SELECT id, notebook_id, title, content_json, sort_order, version,
              last_edited_by_user_id, last_edited_by_name, updated_at
       FROM campaign_notebook_pages
       WHERE notebook_id = ?
       ORDER BY sort_order ASC, updated_at ASC`,
    )
    .bind(notebookId)
    .all<{
      id: string;
      notebook_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      version: number;
      last_edited_by_user_id: string | null;
      last_edited_by_name: string | null;
      updated_at: string;
    }>();

  const pages = (results ?? []).map(mapCampaignPage);
  return {
    notebook: {
      id: notebook.id,
      campaignId: notebook.campaign_id,
      ownerUserId: notebook.owner_user_id,
      ownerName: ownerRow?.display_name ?? 'Jugador',
      characterId: notebook.character_id,
      characterName: charRow?.name ?? null,
      title: notebook.title,
      visibility: normalizeVisibility(notebook.visibility),
      sharedUserIds: sharesMap.get(notebook.id) ?? [],
      canManage: isMaster || isOwner,
      pageCount: pages.length,
      createdAt: notebook.created_at,
      updatedAt: notebook.updated_at,
    },
    pages,
  };
}

export async function updateCampaignNotebook(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
  patch: { title?: string; visibility?: NotebookVisibility; sharedUserIds?: string[] },
): Promise<{
  id: string;
  title: string;
  visibility: NotebookVisibility;
  sharedUserIds: string[];
  updatedAt: string;
}> {
  const { notebook } = await requireNotebookManager(db, campaignId, notebookId, userId);
  const nextTitle =
    patch.title !== undefined ? patch.title.trim().slice(0, 120) || 'Cuaderno compartido' : notebook.title;
  const nextVisibility =
    patch.visibility !== undefined
      ? normalizeVisibility(patch.visibility)
      : normalizeVisibility(notebook.visibility);
  const updatedAt = new Date().toISOString();

  const stmts: D1PreparedStatement[] = [
    db
      .prepare(
        `UPDATE campaign_notebooks
         SET title = ?, visibility = ?, updated_at = ?
         WHERE id = ? AND campaign_id = ?`,
      )
      .bind(nextTitle, nextVisibility, updatedAt, notebookId, campaignId),
  ];

  let nextSharedIds: string[];
  if (nextVisibility !== 'selected') {
    nextSharedIds = [];
    stmts.push(db.prepare(`DELETE FROM campaign_notebook_shares WHERE notebook_id = ?`).bind(notebookId));
  } else if (patch.sharedUserIds !== undefined) {
    nextSharedIds = await filterValidCampaignMemberUserIds(
      db,
      campaignId,
      patch.sharedUserIds,
      notebook.owner_user_id,
    );
    stmts.push(db.prepare(`DELETE FROM campaign_notebook_shares WHERE notebook_id = ?`).bind(notebookId));
    for (const uid of nextSharedIds) {
      stmts.push(
        db
          .prepare(`INSERT INTO campaign_notebook_shares (notebook_id, user_id, created_at) VALUES (?, ?, ?)`)
          .bind(notebookId, uid, updatedAt),
      );
    }
  } else {
    const sharesMap = await getSharedUserIdsMap(db, [notebookId]);
    nextSharedIds = sharesMap.get(notebookId) ?? [];
  }

  await db.batch(stmts);
  return {
    id: notebookId,
    title: nextTitle,
    visibility: nextVisibility,
    sharedUserIds: nextSharedIds,
    updatedAt,
  };
}

export async function deleteCampaignNotebook(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
): Promise<void> {
  await requireNotebookManager(db, campaignId, notebookId, userId);
  await db
    .prepare(`DELETE FROM campaign_notebooks WHERE id = ? AND campaign_id = ?`)
    .bind(notebookId, campaignId)
    .run();
}

export async function createCampaignNotebookPage(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
  userDisplayName: string,
  input: { title: string; contentJson?: string },
): Promise<CampaignNotebookPageDto> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);
  const contentJson = assertValidContent(input.contentJson);
  const maxRow = await db
    .prepare(`SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM campaign_notebook_pages WHERE notebook_id = ?`)
    .bind(notebookId)
    .first<{ max_order: number }>();
  const sortOrder = (Number(maxRow?.max_order ?? -1)) + 1;
  const pageId = `nbp_${generateUuid()}`;
  const nowIso = new Date().toISOString();
  const title = input.title.trim().slice(0, 120) || 'Nueva página';

  await db.batch([
    db
      .prepare(
        `INSERT INTO campaign_notebook_pages (
           id, notebook_id, title, content_json, sort_order, version,
           last_edited_by_user_id, last_edited_by_name, updated_at
         ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      )
      .bind(pageId, notebookId, title, contentJson, sortOrder, userId, userDisplayName, nowIso),
    db
      .prepare(`UPDATE campaign_notebooks SET updated_at = ? WHERE id = ?`)
      .bind(nowIso, notebookId),
  ]);

  return {
    id: pageId,
    notebookId,
    title,
    contentJson,
    sortOrder,
    version: 1,
    lastEditedByUserId: userId,
    lastEditedByName: userDisplayName,
    updatedAt: nowIso,
  };
}

export async function pollCampaignNotebookPage(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  pageId: string,
  userId: string,
  sinceVersion: number | null,
): Promise<
  | { changed: false; version: number; lastEditedByName: string | null; updatedAt: string; editingBy: EditingPresenceDto | null }
  | { changed: true; page: CampaignNotebookPageDto; editingBy: EditingPresenceDto | null }
> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);
  const row = await db
    .prepare(
      `SELECT id, notebook_id, title, content_json, sort_order, version,
              last_edited_by_user_id, last_edited_by_name,
              editing_user_id, editing_user_name, editing_expires_at, updated_at
       FROM campaign_notebook_pages
       WHERE id = ? AND notebook_id = ?`,
    )
    .bind(pageId, notebookId)
    .first<{
      id: string;
      notebook_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      version: number;
      last_edited_by_user_id: string | null;
      last_edited_by_name: string | null;
      editing_user_id: string | null;
      editing_user_name: string | null;
      editing_expires_at: string | null;
      updated_at: string;
    }>();

  if (!row) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');

  const editingBy = activeEditingPresence(row, userId);
  const dbVersion = Number(row.version) || 1;
  if (sinceVersion !== null && sinceVersion === dbVersion) {
    return {
      changed: false,
      version: dbVersion,
      lastEditedByName: row.last_edited_by_name,
      updatedAt: row.updated_at,
      editingBy,
    };
  }

  return {
    changed: true,
    page: mapCampaignPage(row),
    editingBy,
  };
}

export async function saveCampaignNotebookPage(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  pageId: string,
  userId: string,
  userDisplayName: string,
  input: { title?: string; contentJson?: string; expectedVersion?: number; forceOverwrite?: boolean },
): Promise<CampaignNotebookPageDto> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);

  const current = await db
    .prepare(
      `SELECT id, notebook_id, title, content_json, sort_order, version,
              last_edited_by_user_id, last_edited_by_name,
              editing_user_id, editing_user_name, editing_expires_at, updated_at
       FROM campaign_notebook_pages
       WHERE id = ? AND notebook_id = ?`,
    )
    .bind(pageId, notebookId)
    .first<{
      id: string;
      notebook_id: string;
      title: string;
      content_json: string;
      sort_order: number;
      version: number;
      last_edited_by_user_id: string | null;
      last_edited_by_name: string | null;
      editing_user_id: string | null;
      editing_user_name: string | null;
      editing_expires_at: string | null;
      updated_at: string;
    }>();
  if (!current) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');

  // Bloqueo exclusivo de escritura: si otra persona está escribiendo activamente, rechazar con 423 Locked
  const lockedBy = activeEditingPresence(current, userId);
  if (lockedBy) {
    throw new NotebookError(
      423,
      `${lockedBy.name} está escribiendo en esta página. Espera a que termine para editar.`,
      'PAGE_LOCKED',
      { editingBy: lockedBy },
    );
  }

  const currentVersion = Number(current.version) || 1;
  const nextTitle = input.title !== undefined ? input.title.trim().slice(0, 120) || 'Sin título' : current.title;
  const nextContent =
    input.contentJson !== undefined ? assertValidContent(input.contentJson) : current.content_json;
  const nextVersion = currentVersion + 1;
  const nowIso = new Date().toISOString();

  await db.batch([
    db
      .prepare(
        `UPDATE campaign_notebook_pages
         SET title = ?, content_json = ?, version = ?,
             last_edited_by_user_id = ?, last_edited_by_name = ?,
             editing_user_id = NULL, editing_user_name = NULL, editing_expires_at = NULL,
             updated_at = ?
         WHERE id = ? AND notebook_id = ?`,
      )
      .bind(nextTitle, nextContent, nextVersion, userId, userDisplayName, nowIso, pageId, notebookId),
    db
      .prepare(`UPDATE campaign_notebooks SET updated_at = ? WHERE id = ?`)
      .bind(nowIso, notebookId),
  ]);

  return {
    id: pageId,
    notebookId,
    title: nextTitle,
    contentJson: nextContent,
    sortOrder: current.sort_order,
    version: nextVersion,
    lastEditedByUserId: userId,
    lastEditedByName: userDisplayName,
    updatedAt: nowIso,
  };
}

export async function updateCampaignNotebookPagePresence(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  pageId: string,
  userId: string,
  userDisplayName: string,
  active: boolean,
): Promise<{ ok: true; locked: boolean }> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);

  if (active) {
    const current = await db
      .prepare(
        `SELECT editing_user_id, editing_user_name, editing_expires_at
         FROM campaign_notebook_pages
         WHERE id = ? AND notebook_id = ?`,
      )
      .bind(pageId, notebookId)
      .first<{
        editing_user_id: string | null;
        editing_user_name: string | null;
        editing_expires_at: string | null;
      }>();
    if (!current) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');

    const lockedBy = activeEditingPresence(current, userId);
    if (lockedBy) {
      throw new NotebookError(
        423,
        `${lockedBy.name} está escribiendo en esta página.`,
        'PAGE_LOCKED',
        { editingBy: lockedBy },
      );
    }

    const expiresAt = new Date(Date.now() + PRESENCE_TTL_MS).toISOString();
    await db
      .prepare(
        `UPDATE campaign_notebook_pages
         SET editing_user_id = ?, editing_user_name = ?, editing_expires_at = ?
         WHERE id = ? AND notebook_id = ?`,
      )
      .bind(userId, userDisplayName, expiresAt, pageId, notebookId)
      .run();
    return { ok: true, locked: true };
  }

  await db
    .prepare(
      `UPDATE campaign_notebook_pages
       SET editing_user_id = NULL, editing_user_name = NULL, editing_expires_at = NULL
       WHERE id = ? AND notebook_id = ? AND editing_user_id = ?`,
    )
    .bind(pageId, notebookId, userId)
    .run();
  return { ok: true, locked: false };
}

export async function deleteCampaignNotebookPage(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  pageId: string,
  userId: string,
): Promise<void> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);
  const res = await db
    .prepare(`DELETE FROM campaign_notebook_pages WHERE id = ? AND notebook_id = ?`)
    .bind(pageId, notebookId)
    .run();
  if ((res.meta?.changes ?? 0) === 0) throw new NotebookError(404, 'Página no encontrada.', 'NOT_FOUND');
}

export async function reorderCampaignNotebookPages(
  db: D1Database,
  campaignId: string,
  notebookId: string,
  userId: string,
  pageIds: string[],
): Promise<void> {
  await requireNotebookAccess(db, campaignId, notebookId, userId);
  if (pageIds.length === 0) return;
  const stmts = pageIds.slice(0, 200).map((pid, idx) =>
    db
      .prepare(`UPDATE campaign_notebook_pages SET sort_order = ? WHERE id = ? AND notebook_id = ?`)
      .bind(idx, pid, notebookId),
  );
  await db.batch(stmts);
}
