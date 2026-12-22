/**
 * Funciones auxiliares con semántica EXACTA de Microsoft Excel
 * para garantizar 0 discrepancias frente a Ficha Anima v8.7.0.xlsm.
 */
import { CATEGORIES_DATA, CORE_TABLES } from '@/data';

/** Emula TRUNC(x, 0) de Excel (hacia cero, no hacia -Infinity). */
export function excelTrunc(x: number): number {
  return x < 0 ? Math.ceil(x) : Math.floor(x);
}

/** Emula CEILING(x, sig) de Excel para valores positivos/cero. */
export function excelCeiling(x: number, significance = 1): number {
  if (x === 0 || significance === 0) return 0;
  return Math.ceil(x / significance) * significance;
}

/** Emula ROUNDUP(x, 0) de Excel (alejarse de cero). */
export function excelRoundUp(x: number): number {
  return x >= 0 ? Math.ceil(x) : Math.floor(x);
}

/** Emula VLOOKUP(val, table, col, TRUE) — coincidencia aproximada ordenada ascendentemente. */
export function lookupApprox<T>(
  table: T[],
  keyFn: (row: T) => number,
  target: number,
  fallback: T,
): T {
  let best: T | null = null;
  for (const row of table) {
    if (keyFn(row) <= target) {
      best = row;
    } else {
      break;
    }
  }
  return best ?? fallback;
}

/** Normaliza texto para comparaciones insensibles a mayúsculas/espacios extra. */
export function normText(s: string): string {
  return s.trim().toLowerCase();
}

/** Comprueba si una ventaja/desventaja está seleccionada (búsqueda exacta o insensible a caso). */
export function hasAdv(list: string[], ...targets: string[]): boolean {
  const normSet = new Set(list.map(normText));
  return targets.some((t) => normSet.has(normText(t)));
}

/** Cuenta ocurrencias de una ventaja/desventaja. */
export function countAdv(list: string[], target: string): number {
  const t = normText(target);
  return list.reduce((acc, item) => (normText(item) === t ? acc + 1 : acc), 0);
}

/** Obtiene el bono de característica desde Tabla_BonoStats (Tablas!$C$14:$D$33). */
export function getStatBonus(statValue: number): number {
  if (statValue < 1) return 0;
  const row = lookupApprox(CORE_TABLES.bonoStats, (r) => r.value, statValue, CORE_TABLES.bonoStats[0]);
  return row.bonus;
}

/** Obtiene el coste de creación de característica desde Tabla_BonoStats (Tablas!$C$14:$E$33). */
export function getStatCost(statValue: number): number {
  if (statValue <= 0) return 0;
  const row = lookupApprox(CORE_TABLES.bonoStats, (r) => r.value, statValue, CORE_TABLES.bonoStats[0]);
  return row.cost;
}

/** Obtiene la columna numérica de una categoría desde Tabla_Categorías (Tablas!$D$202:$CI$223). */
export function getCategoryRecord(name: string) {
  if (!name) return undefined;
  return CATEGORIES_DATA.categorias.find((c) => normText(c.nombre) === normText(name));
}

export function getCategoryNum(name: string, column: string): number {
  const cat = getCategoryRecord(name);
  if (!cat) return 0;
  const val = cat.columnas[column];
  return typeof val === 'number' ? val : 0;
}

/** Calcula el bono de categoría acumulado (`Bonos_Cat_Base` en Excel Tablas!$E$224:$CE$225). */
export function sumCategoryBonus(
  categories: Array<{ nombre: string; nivel: number }>,
  column: string,
  cap: number | null = null,
): number {
  let total = 0;
  for (const cat of categories) {
    const perLvl = getCategoryNum(cat.nombre, column);
    total += perLvl * Math.max(cat.nivel, 0);
  }
  return cap !== null ? Math.min(cap, total) : total;
}

/** Comprueba si el tipo de criatura es espiritual/etére@ (usa POD en lugar de CON — Principal!AO12/G12). */
export function isSpiritualCreature(tipoCriatura: string): boolean {
  return (
    tipoCriatura === 'Ánima' ||
    tipoCriatura === 'Ánima, Elemental' ||
    tipoCriatura === 'No muerto, Espectro'
  );
}

/** Comprueba si el tipo de criatura es elemental (descuentos de poderes — Principal!AJ42). */
export function isElementalCreature(tipoCriatura: string): boolean {
  return tipoCriatura === 'Entre mundos, Elemental' || tipoCriatura === 'Ánima, Elemental';
}

/** Comprueba si no tiene regeneración natural base (Principal!AO19). */
export function hasNoNaturalRegen(tipoCriatura: string): boolean {
  return (
    tipoCriatura === 'Entre mundos, Creación' ||
    tipoCriatura === 'No muerto' ||
    tipoCriatura === 'No muerto, Creación'
  );
}
