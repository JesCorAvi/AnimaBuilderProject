/**
 * Traductor puro y simétrico entre `CharacterSheet` y las filas SQL del esquema
 * relacional pragmático de D1. Sin dependencias de DOM ni Workers para poder
 * testearlo directamente en Vitest.
 */
import { CharacterSheetSchema, type CharacterSheet } from '../../src/engine/types.ts';

export const MAX_CHARACTER_PAYLOAD_BYTES = 200 * 1024; // 200 KB
export const MAX_PORTRAIT_URL_LENGTH = 500;

export interface CharacterDbRow {
  id: string;
  user_id: string;
  name: string;
  race: string;
  category: string;
  level: number;
  gnosis: number;
  portrait_url: string | null;
  current_hp: number | null;
  current_fatigue: number | null;
  current_ki: number | null;
  current_zeon: number | null;
  current_cv: number | null;
  is_public: number;
  share_id: string | null;
  schema_version: number;
  created_at: string;
  updated_at: string;
}

export interface CharacterSubsystemsDbRow {
  character_id: string;
  identity_json: string;
  stats_json: string;
  development_json: string;
  combat_json: string;
  ki_json: string;
  magic_json: string;
  psychic_json: string;
  elan_json: string;
  customization_json: string;
  notes_json: string;
  updated_at: string;
}

export interface AdvantageDbRow {
  id: string;
  character_id: string;
  sort_order: number;
  kind: 'ventaja' | 'desventaja' | 'legado';
  name: string;
  cost: number | null;
  detail_json: string | null;
}

export interface EquipmentDbRow {
  id: string;
  character_id: string;
  sort_order: number;
  kind: 'arma' | 'armadura' | 'yelmo' | 'municion' | 'objeto';
  name: string;
  equipped: number;
  detail_json: string | null;
}

export interface SpellDbRow {
  id: string;
  character_id: string;
  sort_order: number;
  path: string;
  level: number | null;
  name: string;
  detail_json: string | null;
}

export interface KiTechniqueDbRow {
  id: string;
  character_id: string;
  sort_order: number;
  name: string;
  level: number;
  cm_cost: number | null;
  school: string | null;
  detail_json: string | null;
}

export interface CharacterRelationalBundle {
  character: CharacterDbRow;
  subsystems: CharacterSubsystemsDbRow;
  advantages: AdvantageDbRow[];
  equipment: EquipmentDbRow[];
  spells: SpellDbRow[];
  kiTechniques: KiTechniqueDbRow[];
}

export class CharacterValidationError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CharacterValidationError';
    this.status = status;
  }
}

export function validateExternalPortraitUrlForWorker(raw: string | undefined | null): string | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_PORTRAIT_URL_LENGTH) {
    throw new CharacterValidationError(
      `La URL del retrato supera el máximo permitido de ${MAX_PORTRAIT_URL_LENGTH} caracteres.`,
    );
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:') || lower.startsWith('blob:') || lower.startsWith('javascript:')) {
    throw new CharacterValidationError(
      'No se permiten imágenes incrustadas (data:, blob:) ni javascript:. Usa un enlace externo https://.',
    );
  }
  if (lower.startsWith('http:')) {
    throw new CharacterValidationError('Solo se permiten URLs de retrato con protocolo https://.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new CharacterValidationError('La URL del retrato no es válida.');
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || !parsed.hostname.includes('.')) {
    throw new CharacterValidationError('La URL del retrato debe ser un enlace https:// válido.');
  }
  return parsed.toString();
}

function assertNoEmbeddedImagesInPayload(rawJson: string): void {
  if (/data:image\//i.test(rawJson) || /"blob:/i.test(rawJson)) {
    throw new CharacterValidationError(
      'El payload contiene imágenes binarias incrustadas (data:image/ o blob:). No se permiten.',
    );
  }
}

export function parseAndValidateCharacterPayload(
  rawBodyText: string,
  expectedId?: string,
): CharacterSheet {
  const byteLength = new TextEncoder().encode(rawBodyText).byteLength;
  if (byteLength > MAX_CHARACTER_PAYLOAD_BYTES) {
    throw new CharacterValidationError(
      `La ficha supera el límite de tamaño de ${Math.round(MAX_CHARACTER_PAYLOAD_BYTES / 1024)} KB.`,
      413,
    );
  }

  assertNoEmbeddedImagesInPayload(rawBodyText);

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBodyText);
  } catch {
    throw new CharacterValidationError('El cuerpo JSON no es válido.');
  }

  const parsed = CharacterSheetSchema.safeParse(parsedJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new CharacterValidationError(
      `Ficha inválida en ${firstIssue?.path.join('.') || 'raíz'}: ${firstIssue?.message ?? 'error de esquema'}.`,
    );
  }

  const sheet = parsed.data;
  if (expectedId && sheet.id !== expectedId) {
    throw new CharacterValidationError('El identificador del cuerpo no coincide con la URL.');
  }

  if (!sheet.id || sheet.id.length > 120) {
    throw new CharacterValidationError('Identificador de personaje inválido.');
  }

  // Validación estricta de ambos campos de retrato/imagen
  const validatedPortrait = validateExternalPortraitUrlForWorker(sheet.general.retratoDataUrl);
  const validatedAdditional =
    sheet.general.imagenAdicionalDataUrl !== undefined
      ? validateExternalPortraitUrlForWorker(sheet.general.imagenAdicionalDataUrl)
      : null;

  return {
    ...sheet,
    general: {
      ...sheet.general,
      retratoDataUrl: validatedPortrait ?? '',
      ...(sheet.general.imagenAdicionalDataUrl !== undefined
        ? { imagenAdicionalDataUrl: validatedAdditional ?? undefined }
        : {}),
    },
  };
}

function summarizeCategoryAndLevel(sheet: CharacterSheet): { category: string; level: number } {
  if (!sheet.categorias.length) {
    return { category: 'Novel', level: 0 };
  }
  const primaryCat = sheet.categorias[sheet.categorias.length - 1]?.nombre || sheet.categorias[0].nombre || 'Novel';
  const totalLevel = sheet.categorias.reduce((sum, c) => sum + (Number(c.nivel) || 0), 0);
  return { category: primaryCat, level: totalLevel };
}

function rowId(characterId: string, prefix: string, index: number): string {
  return `${characterId}:${prefix}:${index}`;
}

/**
 * Traduce un `CharacterSheet` validado al paquete relacional listo para `env.DB.batch([...])`.
 */
export function sheetToRelationalBundle(
  userId: string,
  sheet: CharacterSheet,
  options?: { isPublic?: number; shareId?: string | null; nowIso?: string; createdAt?: string },
): CharacterRelationalBundle {
  const nowIso = options?.nowIso ?? new Date().toISOString();
  const createdAt = options?.createdAt ?? sheet.createdAt ?? nowIso;
  const updatedAt = sheet.updatedAt || nowIso;
  const { category, level } = summarizeCategoryAndLevel(sheet);

  const portraitUrl = validateExternalPortraitUrlForWorker(sheet.general.retratoDataUrl);

  const character: CharacterDbRow = {
    id: sheet.id,
    user_id: userId,
    name: (sheet.general.nombre || 'Nuevo Personaje').slice(0, 160),
    race: (sheet.general.raza || 'Humano').slice(0, 100),
    category: category.slice(0, 100),
    level,
    gnosis: Number.isFinite(sheet.general.gnosis) ? sheet.general.gnosis : 10,
    portrait_url: portraitUrl,
    current_hp: sheet.partida.pvActual ?? null,
    current_fatigue: sheet.partida.cansancioActual ?? null,
    current_ki: sheet.partida.kiActual ?? null,
    current_zeon: sheet.partida.zeonActual ?? null,
    current_cv: null,
    is_public: options?.isPublic ?? 0,
    share_id: options?.shareId ?? null,
    schema_version: 1,
    created_at: createdAt,
    updated_at: updatedAt,
  };

  const identityPayload = {
    schemaVersion: sheet.schemaVersion,
    general: sheet.general,
    ventajas: sheet.ventajas,
    desventajas: sheet.desventajas,
    legados: sheet.legados,
    pcExtraManual: sheet.pcExtraManual,
    ventajasHabilidades: sheet.ventajasHabilidades,
  };

  const statsPayload = {
    stats: sheet.stats,
    bonosCaractNivel: sheet.bonosCaractNivel,
    usarCosteCaracteristicas: sheet.usarCosteCaracteristicas,
    bonoEspecialTurno: sheet.bonoEspecialTurno,
    bonoEspecialVida: sheet.bonoEspecialVida,
    bonoEspecialRegen: sheet.bonoEspecialRegen,
    bonoEspecialCansancio: sheet.bonoEspecialCansancio,
    bonoEspecialResistencias: sheet.bonoEspecialResistencias,
    armaDesarrollada: sheet.armaDesarrollada,
    desplazamientoEspecial: sheet.desplazamientoEspecial,
    sinAjusteRaza: sheet.sinAjusteRaza,
    sinAjusteLegados: sheet.sinAjusteLegados,
    ajusteLegadosComoNivel: sheet.ajusteLegadosComoNivel,
    sinAjusteArtefactos: sheet.sinAjusteArtefactos,
    sinAjustePDs: sheet.sinAjustePDs,
    ajusteArtefactos: sheet.ajusteArtefactos,
    permitirOmitirRequisitos: sheet.permitirOmitirRequisitos,
    avisosOcultos: sheet.avisosOcultos,
    nivelSobrenatural: sheet.nivelSobrenatural,
    criaturaConPCs: sheet.criaturaConPCs,
    vistaLite: sheet.vistaLite,
    habilidadesEsenciales: sheet.habilidadesEsenciales,
    poderesCriatura: sheet.poderesCriatura,
  };

  const developmentPayload: Record<string, unknown> = {
    categorias: sheet.categorias,
    reglaLimitePrimarias: sheet.reglaLimitePrimarias,
    pdPrimarias: sheet.pdPrimarias,
    bonoEspPrimarias: sheet.bonoEspPrimarias,
    multiplosVidaComprados: sheet.multiplosVidaComprados,
    tablaSobrenatural1: sheet.tablaSobrenatural1,
    tablaSobrenatural2: sheet.tablaSobrenatural2,
    tablaSobrenaturalPsi: sheet.tablaSobrenaturalPsi,
    pdSecundarias: sheet.pdSecundarias,
    bonoNatSecundarias: sheet.bonoNatSecundarias,
    habNatSecundarias: sheet.habNatSecundarias,
    bonoNovelSecundarias: sheet.bonoNovelSecundarias,
    bonoEspSecundarias: sheet.bonoEspSecundarias,
    especialidadesSecundarias: sheet.especialidadesSecundarias,
    nombresSecundariasExtra: sheet.nombresSecundariasExtra,
  };
  if (sheet.atributosSecundariasExtra !== undefined) {
    developmentPayload.atributosSecundariasExtra = sheet.atributosSecundariasExtra;
  }

  const customizationPayload: Record<string, unknown> = {};
  if (sheet.personalizacion !== undefined) {
    customizationPayload.personalizacion = sheet.personalizacion;
  }

  const notesPayload = {
    inventario: sheet.inventario,
    notas: sheet.notas,
    preferencias: sheet.preferencias,
    partida: sheet.partida,
  };

  const subsystems: CharacterSubsystemsDbRow = {
    character_id: sheet.id,
    identity_json: JSON.stringify(identityPayload),
    stats_json: JSON.stringify(statsPayload),
    development_json: JSON.stringify(developmentPayload),
    combat_json: JSON.stringify(sheet.combate),
    ki_json: JSON.stringify(sheet.ki),
    magic_json: JSON.stringify({ misticos: sheet.misticos, sheele: sheet.sheele }),
    psychic_json: JSON.stringify(sheet.psiquicos),
    elan_json: JSON.stringify(sheet.elan),
    customization_json: JSON.stringify(customizationPayload),
    notes_json: JSON.stringify(notesPayload),
    updated_at: updatedAt,
  };

  // Tablas relacionales hijas consultables (solo ítems existentes)
  const advantages: AdvantageDbRow[] = [];
  let advOrder = 0;
  for (const name of sheet.ventajas) {
    if (!name.trim()) continue;
    advantages.push({
      id: rowId(sheet.id, 'adv', advOrder),
      character_id: sheet.id,
      sort_order: advOrder++,
      kind: 'ventaja',
      name,
      cost: null,
      detail_json: null,
    });
  }
  for (const name of sheet.desventajas) {
    if (!name.trim()) continue;
    advantages.push({
      id: rowId(sheet.id, 'adv', advOrder),
      character_id: sheet.id,
      sort_order: advOrder++,
      kind: 'desventaja',
      name,
      cost: null,
      detail_json: null,
    });
  }
  for (const name of sheet.legados) {
    if (!name.trim()) continue;
    advantages.push({
      id: rowId(sheet.id, 'adv', advOrder),
      character_id: sheet.id,
      sort_order: advOrder++,
      kind: 'legado',
      name,
      cost: null,
      detail_json: null,
    });
  }

  const equipment: EquipmentDbRow[] = [];
  let eqOrder = 0;
  const seenAmmo = new Set<string>();
  for (const w of sheet.combate.armas) {
    equipment.push({
      id: rowId(sheet.id, 'eq', eqOrder),
      character_id: sheet.id,
      sort_order: eqOrder++,
      kind: 'arma',
      name: w.nombre,
      equipped: 1,
      detail_json: JSON.stringify(w),
    });
    if (w.municion && w.municion.trim() && !seenAmmo.has(w.municion.trim())) {
      seenAmmo.add(w.municion.trim());
      equipment.push({
        id: rowId(sheet.id, 'eq', eqOrder),
        character_id: sheet.id,
        sort_order: eqOrder++,
        kind: 'municion',
        name: w.municion.trim(),
        equipped: 1,
        detail_json: JSON.stringify({ calidadMunicion: w.calidadMunicion ?? 0, armaId: w.id }),
      });
    }
  }
  for (const a of sheet.combate.armaduras) {
    equipment.push({
      id: rowId(sheet.id, 'eq', eqOrder),
      character_id: sheet.id,
      sort_order: eqOrder++,
      kind: 'armadura',
      name: a.nombre,
      equipped: 1,
      detail_json: JSON.stringify(a),
    });
  }
  if (sheet.combate.yelmo && sheet.combate.yelmo.trim()) {
    equipment.push({
      id: rowId(sheet.id, 'eq', eqOrder),
      character_id: sheet.id,
      sort_order: eqOrder++,
      kind: 'yelmo',
      name: sheet.combate.yelmo.trim(),
      equipped: 1,
      detail_json: JSON.stringify({ calidad: sheet.combate.yelmoCalidad }),
    });
  }
  for (const it of sheet.inventario) {
    equipment.push({
      id: rowId(sheet.id, 'eq', eqOrder),
      character_id: sheet.id,
      sort_order: eqOrder++,
      kind: 'objeto',
      name: it.nombre,
      equipped: 0,
      detail_json: JSON.stringify(it),
    });
  }

  const spells: SpellDbRow[] = [];
  let spOrder = 0;
  const detailByName = new Map<string, { via: string; nivel: number }>();
  for (const d of sheet.misticos.conjurosViaDetalle ?? []) {
    detailByName.set(d.nombre.trim().toLowerCase(), { via: d.via, nivel: d.nivel });
  }
  for (const spName of sheet.misticos.conjurosVia) {
    if (!spName.trim()) continue;
    const det = detailByName.get(spName.trim().toLowerCase());
    spells.push({
      id: rowId(sheet.id, 'sp', spOrder),
      character_id: sheet.id,
      sort_order: spOrder++,
      path: det?.via ?? 'Vía',
      level: det?.nivel ?? null,
      name: spName,
      detail_json: JSON.stringify({ tipo: 'via', ...(det ?? {}) }),
    });
  }
  for (const sp of sheet.misticos.conjurosLibreAcceso) {
    if (!sp.nombre.trim()) continue;
    spells.push({
      id: rowId(sheet.id, 'sp', spOrder),
      character_id: sheet.id,
      sort_order: spOrder++,
      path: sp.via || 'Libre acceso',
      level: sp.nivelVia,
      name: sp.nombre,
      detail_json: JSON.stringify({ tipo: 'libreAcceso', ...sp }),
    });
  }

  const kiTechniques: KiTechniqueDbRow[] = sheet.ki.tecnicas.map((t, idx) => ({
    id: rowId(sheet.id, 'ki', idx),
    character_id: sheet.id,
    sort_order: idx,
    name: t.nombre,
    level: t.nivel,
    cm_cost: t.cmFijo ?? null,
    school: t.escuela ?? null,
    detail_json: JSON.stringify(t),
  }));

  return {
    character,
    subsystems,
    advantages,
    equipment,
    spells,
    kiTechniques,
  };
}

/**
 * Reconstruye un `CharacterSheet` exacto desde las filas de `characters` + `character_subsystems`.
 */
export function relationalRowsToSheet(
  character: CharacterDbRow,
  subsystems: CharacterSubsystemsDbRow,
): CharacterSheet {
  const identity = JSON.parse(subsystems.identity_json) as Record<string, unknown>;
  const stats = JSON.parse(subsystems.stats_json) as Record<string, unknown>;
  const development = JSON.parse(subsystems.development_json) as Record<string, unknown>;
  const combat = JSON.parse(subsystems.combat_json) as unknown;
  const ki = JSON.parse(subsystems.ki_json) as unknown;
  const magicWrapper = JSON.parse(subsystems.magic_json) as { misticos: unknown; sheele: unknown };
  const psychic = JSON.parse(subsystems.psychic_json) as unknown;
  const elan = JSON.parse(subsystems.elan_json) as unknown;
  const customizationWrapper = JSON.parse(subsystems.customization_json) as { personalizacion?: unknown };
  const notesWrapper = JSON.parse(subsystems.notes_json) as {
    inventario: unknown;
    notas: unknown;
    preferencias: unknown;
    partida: Record<string, unknown>;
  };

  const mergedPartida = {
    ...(notesWrapper.partida ?? {}),
    pvActual: character.current_hp,
    cansancioActual: character.current_fatigue,
    kiActual: character.current_ki,
    zeonActual: character.current_zeon,
  };

  const generalObj = {
    ...(identity.general as Record<string, unknown>),
    retratoDataUrl: character.portrait_url ?? '',
  };

  const rawSheet: Record<string, unknown> = {
    id: character.id,
    schemaVersion: identity.schemaVersion ?? '8.7.0',
    createdAt: character.created_at,
    updatedAt: character.updated_at,
    general: generalObj,
    ...stats,
    ventajas: identity.ventajas ?? [],
    desventajas: identity.desventajas ?? [],
    legados: identity.legados ?? [],
    pcExtraManual: identity.pcExtraManual ?? 0,
    ventajasHabilidades: identity.ventajasHabilidades ?? {},
    ...development,
    combate: combat,
    ki,
    misticos: magicWrapper.misticos,
    sheele: magicWrapper.sheele,
    psiquicos: psychic,
    elan,
    inventario: notesWrapper.inventario ?? [],
    notas: notesWrapper.notas ?? {},
    preferencias: notesWrapper.preferencias ?? {},
    partida: mergedPartida,
  };

  if (customizationWrapper.personalizacion !== undefined) {
    rawSheet.personalizacion = customizationWrapper.personalizacion;
  }

  return CharacterSheetSchema.parse(rawSheet);
}

/**
 * Divide un array en lotes que respeten el límite máximo de parámetros `?` por sentencia en D1.
 */
export function chunkForD1<T>(items: T[], columnsPerRow: number, maxParams = 90): T[][] {
  const perChunk = Math.max(1, Math.floor(maxParams / columnsPerRow));
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += perChunk) {
    chunks.push(items.slice(i, i + perChunk));
  }
  return chunks;
}
