/**
 * Repositorio Cloudflare D1 para personajes, tablas hijas relacionales y compartición.
 * Todas las mutaciones compuestas usan `db.batch([...])` respetando el límite de 100 parámetros `?`.
 */
import type { CharacterSheet } from '../../src/engine/types.ts';
import { generateShareId } from '../auth/crypto.ts';
import type { CharacterSummaryRow } from '../env.ts';
import {
  chunkForD1,
  relationalRowsToSheet,
  sheetToRelationalBundle,
  type AdvantageDbRow,
  type CharacterDbRow,
  type CharacterSubsystemsDbRow,
  type EquipmentDbRow,
  type KiTechniqueDbRow,
  type SpellDbRow,
} from './characterMapper.ts';

function toSummary(row: CharacterDbRow): CharacterSummaryRow {
  return {
    id: row.id,
    name: row.name,
    race: row.race,
    category: row.category,
    level: row.level,
    gnosis: row.gnosis,
    portraitUrl: row.portrait_url ?? '',
    currentHp: row.current_hp,
    currentFatigue: row.current_fatigue,
    currentKi: row.current_ki,
    currentZeon: row.current_zeon,
    currentCv: row.current_cv,
    isPublic: row.is_public === 1,
    shareId: row.share_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildInsertStatements(
  db: D1Database,
  table: string,
  columns: string[],
  rows: Array<Array<string | number | null>>,
): D1PreparedStatement[] {
  if (rows.length === 0) return [];
  const chunks = chunkForD1(rows, columns.length);
  const placeholders = `(${columns.map(() => '?').join(', ')})`;
  const colList = columns.join(', ');
  return chunks.map((chunk) => {
    const sql = `INSERT INTO ${table} (${colList}) VALUES ${chunk.map(() => placeholders).join(', ')}`;
    const values = chunk.flat();
    return db.prepare(sql).bind(...values);
  });
}

function advRowsToValues(rows: AdvantageDbRow[]): Array<Array<string | number | null>> {
  return rows.map((r) => [r.id, r.character_id, r.sort_order, r.kind, r.name, r.cost, r.detail_json]);
}
function eqRowsToValues(rows: EquipmentDbRow[]): Array<Array<string | number | null>> {
  return rows.map((r) => [r.id, r.character_id, r.sort_order, r.kind, r.name, r.equipped, r.detail_json]);
}
function spRowsToValues(rows: SpellDbRow[]): Array<Array<string | number | null>> {
  return rows.map((r) => [r.id, r.character_id, r.sort_order, r.path, r.level, r.name, r.detail_json]);
}
function kiRowsToValues(rows: KiTechniqueDbRow[]): Array<Array<string | number | null>> {
  return rows.map((r) => [r.id, r.character_id, r.sort_order, r.name, r.level, r.cm_cost, r.school, r.detail_json]);
}

export async function listCharactersByUser(
  db: D1Database,
  userId: string,
): Promise<CharacterSummaryRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, user_id, name, race, category, level, gnosis, portrait_url,
              current_hp, current_fatigue, current_ki, current_zeon, current_cv,
              is_public, share_id, schema_version, created_at, updated_at
       FROM characters
       WHERE user_id = ?
       ORDER BY updated_at DESC`,
    )
    .bind(userId)
    .all<CharacterDbRow>();
  return (results ?? []).map(toSummary);
}

interface JoinedCharacterSubsystemRow extends CharacterDbRow {
  sub_character_id: string | null;
  identity_json: string | null;
  stats_json: string | null;
  development_json: string | null;
  combat_json: string | null;
  ki_json: string | null;
  magic_json: string | null;
  psychic_json: string | null;
  elan_json: string | null;
  customization_json: string | null;
  notes_json: string | null;
  sub_updated_at: string | null;
}

/**
 * Lista los personajes del usuario junto con las fichas hidratadas (hasta `maxHydrated`
 * más recientes) en una sola consulta SQLite, sin requerir migración de esquema.
 */
export async function listCharactersByUserHydrated(
  db: D1Database,
  userId: string,
  maxHydrated = 30,
): Promise<{ metas: CharacterSummaryRow[]; sheets: CharacterSheet[] }> {
  const { results } = await db
    .prepare(
      `SELECT c.id, c.user_id, c.name, c.race, c.category, c.level, c.gnosis, c.portrait_url,
              c.current_hp, c.current_fatigue, c.current_ki, c.current_zeon, c.current_cv,
              c.is_public, c.share_id, c.schema_version, c.created_at, c.updated_at,
              s.character_id AS sub_character_id,
              s.identity_json, s.stats_json, s.development_json, s.combat_json,
              s.ki_json, s.magic_json, s.psychic_json, s.elan_json,
              s.customization_json, s.notes_json, s.updated_at AS sub_updated_at
       FROM characters c
       LEFT JOIN character_subsystems s ON s.character_id = c.id
       WHERE c.user_id = ?
       ORDER BY c.updated_at DESC`,
    )
    .bind(userId)
    .all<JoinedCharacterSubsystemRow>();

  const rows = results ?? [];
  const metas: CharacterSummaryRow[] = [];
  const sheets: CharacterSheet[] = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    metas.push(toSummary(r));
    if (
      i < maxHydrated &&
      r.sub_character_id &&
      r.identity_json &&
      r.stats_json &&
      r.development_json &&
      r.combat_json &&
      r.ki_json &&
      r.magic_json &&
      r.psychic_json &&
      r.elan_json &&
      r.customization_json &&
      r.notes_json &&
      r.sub_updated_at
    ) {
      try {
        sheets.push(
          relationalRowsToSheet(r, {
            character_id: r.sub_character_id,
            identity_json: r.identity_json,
            stats_json: r.stats_json,
            development_json: r.development_json,
            combat_json: r.combat_json,
            ki_json: r.ki_json,
            magic_json: r.magic_json,
            psychic_json: r.psychic_json,
            elan_json: r.elan_json,
            customization_json: r.customization_json,
            notes_json: r.notes_json,
            updated_at: r.sub_updated_at,
          }),
        );
      } catch {
        // Si una fila antigua falla el parseo, se mantiene su tarjeta resumen y no rompe la lista
      }
    }
  }

  return { metas, sheets };
}

export interface HydratedCharacterRecord {
  sheet: CharacterSheet;
  meta: CharacterSummaryRow;
}

export async function getCharacterById(
  db: D1Database,
  id: string,
  userId: string,
): Promise<HydratedCharacterRecord | null> {
  const character = await db
    .prepare(
      `SELECT id, user_id, name, race, category, level, gnosis, portrait_url,
              current_hp, current_fatigue, current_ki, current_zeon, current_cv,
              is_public, share_id, schema_version, created_at, updated_at
       FROM characters
       WHERE id = ? AND user_id = ?`,
    )
    .bind(id, userId)
    .first<CharacterDbRow>();

  if (!character) return null;

  const subsystems = await db
    .prepare(`SELECT * FROM character_subsystems WHERE character_id = ?`)
    .bind(id)
    .first<CharacterSubsystemsDbRow>();

  if (!subsystems) return null;

  return {
    sheet: relationalRowsToSheet(character, subsystems),
    meta: toSummary(character),
  };
}

export interface PublicCharacterPayload {
  sheet: CharacterSheet;
  shareId: string;
  updatedAt: string;
}

/**
 * Devuelve un personaje público (solo si `is_public = 1`).
 * Jamás expone `user_id` ni datos privados de la cuenta propietaria.
 */
export async function getPublicCharacterByShareId(
  db: D1Database,
  shareId: string,
): Promise<PublicCharacterPayload | null> {
  const character = await db
    .prepare(
      `SELECT id, '' AS user_id, name, race, category, level, gnosis, portrait_url,
              current_hp, current_fatigue, current_ki, current_zeon, current_cv,
              is_public, share_id, schema_version, created_at, updated_at
       FROM characters
       WHERE share_id = ? AND is_public = 1`,
    )
    .bind(shareId)
    .first<CharacterDbRow>();

  if (!character) return null;

  const subsystems = await db
    .prepare(`SELECT * FROM character_subsystems WHERE character_id = ?`)
    .bind(character.id)
    .first<CharacterSubsystemsDbRow>();

  if (!subsystems) return null;

  return {
    sheet: relationalRowsToSheet(character, subsystems),
    shareId: character.share_id ?? shareId,
    updatedAt: character.updated_at,
  };
}

export class OwnershipError extends Error {
  constructor() {
    super('No tienes permiso para modificar este personaje.');
    this.name = 'OwnershipError';
  }
}

export async function upsertCharacter(
  db: D1Database,
  userId: string,
  sheet: CharacterSheet,
): Promise<CharacterSummaryRow> {
  const existing = await db
    .prepare(`SELECT user_id, is_public, share_id, created_at FROM characters WHERE id = ?`)
    .bind(sheet.id)
    .first<{ user_id: string; is_public: number; share_id: string | null; created_at: string }>();

  if (existing && existing.user_id !== userId) {
    throw new OwnershipError();
  }

  const nowIso = new Date().toISOString();
  const bundle = sheetToRelationalBundle(userId, sheet, {
    isPublic: existing?.is_public ?? 0,
    shareId: existing?.share_id ?? null,
    createdAt: existing?.created_at ?? sheet.createdAt ?? nowIso,
    nowIso,
  });

  const c = bundle.character;
  const s = bundle.subsystems;

  const statements: D1PreparedStatement[] = [
    db
      .prepare(
        `INSERT INTO characters (
           id, user_id, name, race, category, level, gnosis, portrait_url,
           current_hp, current_fatigue, current_ki, current_zeon, current_cv,
           is_public, share_id, schema_version, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           race = excluded.race,
           category = excluded.category,
           level = excluded.level,
           gnosis = excluded.gnosis,
           portrait_url = excluded.portrait_url,
           current_hp = excluded.current_hp,
           current_fatigue = excluded.current_fatigue,
           current_ki = excluded.current_ki,
           current_zeon = excluded.current_zeon,
           current_cv = excluded.current_cv,
           schema_version = excluded.schema_version,
           updated_at = excluded.updated_at
         WHERE characters.user_id = excluded.user_id`,
      )
      .bind(
        c.id,
        c.user_id,
        c.name,
        c.race,
        c.category,
        c.level,
        c.gnosis,
        c.portrait_url,
        c.current_hp,
        c.current_fatigue,
        c.current_ki,
        c.current_zeon,
        c.current_cv,
        c.is_public,
        c.share_id,
        c.schema_version,
        c.created_at,
        c.updated_at,
      ),
    db
      .prepare(
        `INSERT INTO character_subsystems (
           character_id, identity_json, stats_json, development_json, combat_json,
           ki_json, magic_json, psychic_json, elan_json, customization_json, notes_json, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(character_id) DO UPDATE SET
           identity_json = excluded.identity_json,
           stats_json = excluded.stats_json,
           development_json = excluded.development_json,
           combat_json = excluded.combat_json,
           ki_json = excluded.ki_json,
           magic_json = excluded.magic_json,
           psychic_json = excluded.psychic_json,
           elan_json = excluded.elan_json,
           customization_json = excluded.customization_json,
           notes_json = excluded.notes_json,
           updated_at = excluded.updated_at`,
      )
      .bind(
        s.character_id,
        s.identity_json,
        s.stats_json,
        s.development_json,
        s.combat_json,
        s.ki_json,
        s.magic_json,
        s.psychic_json,
        s.elan_json,
        s.customization_json,
        s.notes_json,
        s.updated_at,
      ),
    db.prepare(`DELETE FROM character_advantages WHERE character_id = ?`).bind(c.id),
    db.prepare(`DELETE FROM character_equipment WHERE character_id = ?`).bind(c.id),
    db.prepare(`DELETE FROM character_spells WHERE character_id = ?`).bind(c.id),
    db.prepare(`DELETE FROM character_ki_techniques WHERE character_id = ?`).bind(c.id),
    ...buildInsertStatements(
      db,
      'character_advantages',
      ['id', 'character_id', 'sort_order', 'kind', 'name', 'cost', 'detail_json'],
      advRowsToValues(bundle.advantages),
    ),
    ...buildInsertStatements(
      db,
      'character_equipment',
      ['id', 'character_id', 'sort_order', 'kind', 'name', 'equipped', 'detail_json'],
      eqRowsToValues(bundle.equipment),
    ),
    ...buildInsertStatements(
      db,
      'character_spells',
      ['id', 'character_id', 'sort_order', 'path', 'level', 'name', 'detail_json'],
      spRowsToValues(bundle.spells),
    ),
    ...buildInsertStatements(
      db,
      'character_ki_techniques',
      ['id', 'character_id', 'sort_order', 'name', 'level', 'cm_cost', 'school', 'detail_json'],
      kiRowsToValues(bundle.kiTechniques),
    ),
  ];

  await db.batch(statements);
  return toSummary(c);
}

export interface VitalsPatch {
  currentHp?: number | null;
  currentFatigue?: number | null;
  currentKi?: number | null;
  currentZeon?: number | null;
  currentCv?: number | null;
  kiPorStatActual?: Record<string, number>;
  modTemporalATA?: number;
  modTemporalFisico?: number;
  notasSesion?: string;
}

/**
 * Actualización rápida de Modo Partida: siempre actualiza 1 sola fila en `characters`
 * y solo toca `character_subsystems` si también cambiaron campos de sesión dentro de `partida`.
 */
export async function patchCharacterVitals(
  db: D1Database,
  id: string,
  userId: string,
  vitals: VitalsPatch,
): Promise<{ updatedAt: string } | null> {
  const existing = await db
    .prepare(
      `SELECT current_hp, current_fatigue, current_ki, current_zeon, current_cv
       FROM characters
       WHERE id = ? AND user_id = ?`,
    )
    .bind(id, userId)
    .first<{
      current_hp: number | null;
      current_fatigue: number | null;
      current_ki: number | null;
      current_zeon: number | null;
      current_cv: number | null;
    }>();

  if (!existing) return null;

  const updatedAt = new Date().toISOString();
  const nextHp = vitals.currentHp !== undefined ? vitals.currentHp : existing.current_hp;
  const nextFatigue = vitals.currentFatigue !== undefined ? vitals.currentFatigue : existing.current_fatigue;
  const nextKi = vitals.currentKi !== undefined ? vitals.currentKi : existing.current_ki;
  const nextZeon = vitals.currentZeon !== undefined ? vitals.currentZeon : existing.current_zeon;
  const nextCv = vitals.currentCv !== undefined ? vitals.currentCv : existing.current_cv;

  const statements: D1PreparedStatement[] = [
    db
      .prepare(
        `UPDATE characters
         SET current_hp = ?, current_fatigue = ?, current_ki = ?, current_zeon = ?, current_cv = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`,
      )
      .bind(nextHp, nextFatigue, nextKi, nextZeon, nextCv, updatedAt, id, userId),
  ];

  const hasExtraPartida =
    vitals.kiPorStatActual !== undefined ||
    vitals.modTemporalATA !== undefined ||
    vitals.modTemporalFisico !== undefined ||
    vitals.notasSesion !== undefined;

  if (hasExtraPartida) {
    const sub = await db
      .prepare(`SELECT notes_json FROM character_subsystems WHERE character_id = ?`)
      .bind(id)
      .first<{ notes_json: string }>();
    if (sub) {
      const parsed = JSON.parse(sub.notes_json) as {
        inventario: unknown;
        notas: unknown;
        preferencias: unknown;
        partida: Record<string, unknown>;
      };
      parsed.partida = {
        ...(parsed.partida ?? {}),
        pvActual: nextHp,
        cansancioActual: nextFatigue,
        kiActual: nextKi,
        zeonActual: nextZeon,
        ...(vitals.kiPorStatActual !== undefined ? { kiPorStatActual: vitals.kiPorStatActual } : {}),
        ...(vitals.modTemporalATA !== undefined ? { modTemporalATA: vitals.modTemporalATA } : {}),
        ...(vitals.modTemporalFisico !== undefined ? { modTemporalFisico: vitals.modTemporalFisico } : {}),
        ...(vitals.notasSesion !== undefined ? { notasSesion: vitals.notasSesion } : {}),
      };
      statements.push(
        db
          .prepare(`UPDATE character_subsystems SET notes_json = ?, updated_at = ? WHERE character_id = ?`)
          .bind(JSON.stringify(parsed), updatedAt, id),
      );
    }
  }

  await db.batch(statements);
  return { updatedAt };
}

export async function setCharacterSharing(
  db: D1Database,
  id: string,
  userId: string,
  isPublic: boolean,
): Promise<{ isPublic: boolean; shareId: string | null } | null> {
  const existing = await db
    .prepare(`SELECT share_id FROM characters WHERE id = ? AND user_id = ?`)
    .bind(id, userId)
    .first<{ share_id: string | null }>();

  if (!existing) return null;

  let shareId = existing.share_id;
  if (isPublic && !shareId) {
    // Reintento por colisión improbable de UNIQUE(share_id)
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateShareId(10);
      const conflict = await db
        .prepare(`SELECT 1 AS hit FROM characters WHERE share_id = ?`)
        .bind(candidate)
        .first<{ hit: number }>();
      if (!conflict) {
        shareId = candidate;
        break;
      }
    }
    if (!shareId) {
      shareId = generateShareId(12);
    }
  }

  const updatedAt = new Date().toISOString();
  await db
    .prepare(
      `UPDATE characters SET is_public = ?, share_id = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
    )
    .bind(isPublic ? 1 : 0, shareId, updatedAt, id, userId)
    .run();

  return { isPublic, shareId };
}

export async function deleteCharacter(
  db: D1Database,
  id: string,
  userId: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM characters WHERE id = ? AND user_id = ?`)
    .bind(id, userId)
    .run();
  return (result.meta?.changes ?? 0) > 0;
}
