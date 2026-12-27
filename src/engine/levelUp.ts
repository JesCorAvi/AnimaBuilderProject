/**
 * Asistente puro de Subida de Nivel (Core Exxet pág. 27, Tabla 6) y comparación antes/después.
 * No tiene efectos secundarios ni DOM; delega el recálculo real a `computeCharacter`.
 */
import { computeCharacter } from './computeCharacter';
import { CharacterSheetSchema, type CharacterSheet, type StatKey } from './types';

export interface LevelUpOptions {
  categoryName: string;
  /** Característica opcional que recibe +1 en niveles pares (Tabla 6). */
  statBonusKey?: StatKey | null;
}

export interface LevelUpPreview {
  prevLevel: number;
  nextLevel: number;
  categoryName: string;
  isCategoryChange: boolean;
  grantsStatPoint: boolean;
  statBonusKey: StatKey | null;
  pdTotalBefore: number;
  pdTotalAfter: number;
  pdGained: number;
  pdLibresAfter: number;
  pvBefore: number;
  pvAfter: number;
  pvDelta: number;
  turnoBefore: number;
  turnoAfter: number;
  turnoDelta: number;
  presenciaBefore: number;
  presenciaAfter: number;
  haBefore: number;
  haAfter: number;
  hpBefore: number;
  hpAfter: number;
  heBefore: number;
  heAfter: number;
  nextSheet: CharacterSheet;
}

export function applyLevelUp(sheet: CharacterSheet, opts: LevelUpOptions): CharacterSheet {
  const cats = sheet.categorias.map((c) => ({ ...c }));
  const targetName = opts.categoryName.trim() || cats[cats.length - 1]?.nombre || 'Novel';

  if (cats.length === 0) {
    cats.push({ nombre: targetName, nivel: 1 });
  } else {
    const last = cats[cats.length - 1];
    if (last.nombre === targetName) {
      last.nivel += 1;
    } else if (cats.length < 5) {
      cats.push({ nombre: targetName, nivel: 1 });
    } else {
      last.nivel += 1;
    }
  }

  const nextLevel = cats.reduce((acc, c) => acc + c.nivel, 0);
  const grantsStatPoint = nextLevel > 0 && nextLevel % 2 === 0;
  const nextBonosNivel = { ...sheet.bonosCaractNivel };
  if (grantsStatPoint && opts.statBonusKey) {
    nextBonosNivel[opts.statBonusKey] = (nextBonosNivel[opts.statBonusKey] ?? 0) + 1;
  }

  return CharacterSheetSchema.parse({
    ...sheet,
    categorias: cats,
    bonosCaractNivel: nextBonosNivel,
    updatedAt: new Date().toISOString(),
  });
}

export function previewLevelUp(sheet: CharacterSheet, opts: LevelUpOptions): LevelUpPreview {
  const before = computeCharacter(sheet);
  const prevLevel = before.dev.nivelTotal;
  const nextSheet = applyLevelUp(sheet, opts);
  const after = computeCharacter(nextSheet);
  const nextLevel = after.dev.nivelTotal;

  const lastCat = sheet.categorias[sheet.categorias.length - 1]?.nombre ?? '';
  const targetName = opts.categoryName.trim() || lastCat || 'Novel';
  const isCategoryChange = Boolean(lastCat) && lastCat !== targetName && sheet.categorias.length < 5;
  const grantsStatPoint = nextLevel > 0 && nextLevel % 2 === 0;

  return {
    prevLevel,
    nextLevel,
    categoryName: targetName,
    isCategoryChange,
    grantsStatPoint,
    statBonusKey: grantsStatPoint ? (opts.statBonusKey ?? null) : null,
    pdTotalBefore: before.dev.pdTotales,
    pdTotalAfter: after.dev.pdTotales,
    pdGained: after.dev.pdTotales - before.dev.pdTotales,
    pdLibresAfter: after.dev.pdLibres,
    pvBefore: before.char.pv.total,
    pvAfter: after.char.pv.total,
    pvDelta: after.char.pv.total - before.char.pv.total,
    turnoBefore: before.char.turnoNatural.total,
    turnoAfter: after.char.turnoNatural.total,
    turnoDelta: after.char.turnoNatural.total - before.char.turnoNatural.total,
    presenciaBefore: before.char.presencia.total,
    presenciaAfter: after.char.presencia.total,
    haBefore: before.dev.primarias.HA.total,
    haAfter: after.dev.primarias.HA.total,
    hpBefore: before.dev.primarias.HP.total,
    hpAfter: after.dev.primarias.HP.total,
    heBefore: before.dev.primarias.HE.total,
    heAfter: after.dev.primarias.HE.total,
    nextSheet,
  };
}
