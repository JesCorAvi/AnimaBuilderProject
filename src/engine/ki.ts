/**
 * Motor de Dominios del Ki, Némesis, Sellos del Dragón y Creador de Técnicas de Ki.
 * Referencias exactas: hojas `Ki`, `Creación de Técnicas` y `Tablas Técnicas` de Ficha Anima v8.7.0.xlsm.
 */
import { CORE_TABLES, KI_TECHNIQUES_DATA } from '@/data';
import { excelCeiling, excelTrunc, hasAdv, normText } from './helpers';
import type { DevelopmentResult } from './development';
import {
  KI_STAT_KEYS,
  type CharacterSheet,
  type KiTechnique,
  type KiTechniqueOutput,
  type StatBreakdown,
  type ValidationWarning,
} from './types';

export interface KiResult {
  unificacion: 'Sí' | 'No';
  kiPorStat: Record<string, number | null>;
  kiTotal: number;
  acumPorStat: Record<string, number>;
  acumMitadPorStat: Record<string, number>;
  acumTotal: number;
  cmTotal: number;
  cmHabilidadesKi: number;
  cmNemesis: number;
  cmLimites: number;
  cmSellos: number;
  cmTecnicas: number;
  cmArtesYArs: number;
  cmUsado: number;
  excesoCM: boolean;
  deteccionKi: number | null;
  ocultacionKi: number | null;
  tecnicas: KiTechniqueOutput[];
  breakdown: {
    kiTotal: StatBreakdown;
    cmUsado: StatBreakdown;
  };
  warnings: ValidationWarning[];
}

export function evaluateKiTechnique(tech: KiTechnique): KiTechniqueOutput {
  if (tech.cmFijo !== undefined) {
    const mantSum = tech.kiMantDistribuido
      ? Object.values(tech.kiMantDistribuido).reduce((a, b) => a + (Number(b) || 0), 0)
      : 0;
    const kiSum =
      tech.kiFijo !== undefined
        ? tech.kiFijo
        : tech.kiDistribuido
          ? Object.values(tech.kiDistribuido).reduce((a, b) => a + (Number(b) || 0), 0)
          : 0;
    return {
      id: tech.id,
      nombre: tech.nombre,
      nivel: tech.nivel,
      cmBase: tech.cmFijo,
      cmReducido: tech.cmFijo,
      cmFinal: tech.cmFijo,
      costeKiTotal: Math.max(0, kiSum),
      mantenimiento: mantSum,
      sostenimientoMenor: 0,
      sostenimientoMayor: 0,
      esValida: true,
      errores: [],
    };
  }

  let cmEfectos = 0;
  let costeKi = 0;
  let mantenimiento = 0;
  let sostMenor = 0;
  let sostMayor = 0;
  const errores: string[] = [];

  for (const ef of tech.efectos) {
    const def = KI_TECHNIQUES_DATA.efectosOpciones.find(
      (o) => normText(o.efecto) === normText(ef.efecto) && normText(o.opcion) === normText(ef.opcion),
    );
    if (!def) continue;
    cmEfectos += def.cm;
    costeKi += ef.esPrimario ? def.costeKi1 : def.costeKi2;
    mantenimiento += def.mantenimiento;
    sostMenor += def.sostenimientoMenor;
    sostMayor += def.sostenimientoMayor;
    if (def.nivelMinimo > tech.nivel) {
      errores.push(`Efecto "${ef.efecto} (${ef.opcion})" requiere Nivel ${def.nivelMinimo}.`);
    }
  }

  let cmDesventajas = 0;
  for (const dv of tech.desventajas) {
    const def = KI_TECHNIQUES_DATA.desventajasOpciones.find(
      (o) => normText(o.desventaja) === normText(dv.desventaja) && normText(o.opcion) === normText(dv.opcion),
    );
    if (!def) continue;
    cmDesventajas += def.cm; // negative values reduce CM
    if (def.nivelMinimo > tech.nivel) {
      errores.push(`Desventaja "${dv.desventaja}" requiere Nivel ${def.nivelMinimo}.`);
    }
  }

  const extraCombinable = tech.combinable ? 10 * tech.nivel : 0;
  const hasMant =
    tech.mantenida || tech.efectos.some((e) => e.mantenimientoTipo === 'Mantenido');
  const hasSMe =
    tech.sostenimiento === 'Menor' ||
    tech.efectos.some((e) => e.mantenimientoTipo === 'Sostenimiento Menor');
  const hasSMa =
    tech.sostenimiento === 'Mayor' ||
    tech.efectos.some((e) => e.mantenimientoTipo === 'Sostenimiento Mayor');
  const extraMant = hasMant ? 10 * tech.nivel : 0;
  const extraSost = (hasSMe ? 20 * tech.nivel : 0) + (hasSMa ? 30 * tech.nivel : 0);
  // CT!U12: -10 * Y21 (reduccionKi es negativo cuando reduce Ki e incrementa CM)
  const extraRedKiCM = -10 * tech.reduccionKi;

  const cmBase = Math.max(0, cmEfectos + cmDesventajas);
  const cmReducido = Math.max(
    0,
    cmEfectos + cmDesventajas + extraCombinable + extraMant + extraSost + extraRedKiCM + tech.reduccionCM,
  ); // reduccionCM is negative (0, -5, -10, -15, -20)
  const minCM = tech.nivel === 1 ? 20 : tech.nivel === 2 ? 40 : 60;
  const maxCM = tech.nivel === 1 ? 50 : tech.nivel === 2 ? 100 : 200;
  const cmFinal = Math.max(minCM, cmReducido);

  if (cmFinal > maxCM) {
    errores.push(`La técnica supera el CM máximo de Nivel ${tech.nivel} (${cmFinal}/${maxCM} CM).`);
  }
  const kiDistSum = tech.kiDistribuido
    ? Object.values(tech.kiDistribuido).reduce((a, b) => a + (Number(b) || 0), 0)
    : 0;
  const modKiSum = tech.modKiDistribuido
    ? Object.values(tech.modKiDistribuido).reduce((a, b) => a + (Number(b) || 0), 0)
    : 0;
  const costeKiTotal =
    kiDistSum > 0 ? Math.max(1, kiDistSum + modKiSum) : Math.max(1, costeKi + tech.reduccionKi);
  const mantDistSum = tech.kiMantDistribuido
    ? Object.values(tech.kiMantDistribuido).reduce((a, b) => a + (Number(b) || 0), 0)
    : 0;
  const mantenimientoFinal = mantDistSum > 0 ? mantDistSum : mantenimiento;

  return {
    id: tech.id,
    nombre: tech.nombre,
    nivel: tech.nivel,
    cmBase,
    cmReducido,
    cmFinal,
    costeKiTotal,
    mantenimiento: mantenimientoFinal,
    sostenimientoMenor: sostMenor,
    sostenimientoMayor: sostMayor,
    esValida: errores.length === 0,
    errores,
  };
}

export function computeKi(
  sheet: CharacterSheet,
  dev: DevelopmentResult,
  opts: {
    advertirFinal?: number;
    ocultarseFinal?: number;
    cmArtesYArs?: number;
    catBonoDeteccionKi?: number;
    catBonoOcultacionKi?: number;
  } = {},
): KiResult {
  const { ki } = sheet;
  const warnings: ValidationWarning[] = [];
  const hasAcumPlena = hasAdv(sheet.ventajas, 'Acumulación plena');
  const hasPoderInnato = hasAdv(sheet.ventajas, 'Poder innato');
  const hasPercKi = hasAdv(sheet.ventajas, 'Percepción del Ki');
  const hasKiImp = hasAdv(sheet.ventajas, 'Ki imperceptible');

  // 1. Puntos de Ki y Acumulaciones (Ki!D12:F24)
  const kiPorStat: Record<string, number | null> = {};
  const acumPorStat: Record<string, number> = {};
  const acumMitadPorStat: Record<string, number> = {};
  let acumTotal = 0;

  for (const st of KI_STAT_KEYS) {
    const ac = dev.primarias[`Acum${st}`]?.total ?? 0;
    acumPorStat[st] = ac;
    acumMitadPorStat[st] = hasAcumPlena ? ac : excelCeiling(ac / 2, 1); // Ki!E12:E22
    acumTotal += ac;

    const kStat = dev.primarias[`Ki${st}`]?.total ?? 0;
    kiPorStat[st] = hasPoderInnato || ki.unificacion !== 'No' ? null : kStat; // Ki!F12:F22
  }

  // Ki!F24
  let kiTotal = 0;
  if (hasPoderInnato) {
    const podW = dev.primarias.KiPOD?.bonoCarac ?? 0;
    const sumV = KI_STAT_KEYS.reduce((s, st) => s + (dev.primarias[`Ki${st}`]?.comprado ?? 0), 0);
    kiTotal = podW * 6 + sumV;
  } else {
    kiTotal = KI_STAT_KEYS.reduce((s, st) => s + (dev.primarias[`Ki${st}`]?.total ?? 0), 0);
  }

  // 2. CM usado (Ki!E29)
  const cmTotal = dev.primarias.CM?.total ?? 0;
  let cmHabilidadesKi = 0;
  for (const name of ki.habilidadesActivas) {
    const def = KI_TECHNIQUES_DATA.habilidadesKi.find((h) => normText(h.nombre) === normText(name));
    if (def) {
      // Ocultación del Ki es gratuita para D'Anjayni / Nephilim D'Anjayni (Ki!P50)
      if (
        normText(def.nombre) === 'ocultación del ki' &&
        (sheet.general.raza === "D'Anjayni" || sheet.general.nephilim === "Nephilim D'Anjayni")
      ) {
        continue;
      }
      cmHabilidadesKi += def.costeCM;
    }
  }

  let cmNemesis = 0;
  for (const name of ki.nemesisActivas) {
    const def = KI_TECHNIQUES_DATA.habilidadesNemesis.find((h) => normText(h.nombre) === normText(name));
    if (def) cmNemesis += def.costeCM;
  }

  // Primer límite es libre? En Ki!E29 suma I40 + I41 si hay extra límites
  let cmLimites = 0;
  if (ki.limites.length > 1) {
    for (const lim of ki.limites.slice(1)) {
      const def = CORE_TABLES.limitesKi.find((l) => normText(l.nombre) === normText(lim));
      if (def) cmLimites += def.coste;
    }
  }

  // Sellos del Dragón: Menor = 30 CM, Mayor = 60 CM (Ki!E29)
  const cmSellos = ki.sellosDragon.reduce(
    (s, seal) => s + (seal.nivel === 'Mayor' ? 60 : 30),
    0,
  );

  // Técnicas creadas (solo las equipadas en Ki!V26:AD66 suman a cmUsado; `equipada === undefined` equivale a equipada)
  const tecnicas = ki.tecnicas.map(evaluateKiTechnique);
  const cmTecnicas = tecnicas.reduce(
    (s, t, idx) => s + (ki.tecnicas[idx]?.equipada === false ? 0 : t.cmFinal),
    0,
  );
  const cmArtesYArs = opts.cmArtesYArs ?? 0;

  const cmUsado = cmHabilidadesKi + cmNemesis + cmLimites + cmSellos + cmTecnicas + cmArtesYArs;
  const excesoCM = cmUsado > cmTotal;
  if (excesoCM) {
    warnings.push({
      id: 'cm-exceeded',
      severity: 'error',
      module: 'Ki',
      message: `Exceso de CM: usado ${cmUsado} / disponible ${cmTotal} CM.`,
    });
  }

  // 3. Detección y Ocultación del Ki (Ki!F35 / F36)
  const hasDetKi = ki.habilidadesActivas.some((h) => normText(h) === 'detección del ki');
  const hasOcuKi = ki.habilidadesActivas.some((h) => normText(h) === 'ocultación del ki');

  const deteccionKi = hasDetKi
    ? excelTrunc(
        (cmTotal + (opts.advertirFinal ?? 0)) / 2 +
          ki.espDeteccionKi +
          (opts.catBonoDeteccionKi ?? 0) +
          (hasPercKi ? 10 * dev.nivelTotal : 0),
      )
    : null;

  const ocultacionKi = hasOcuKi
    ? excelTrunc(
        ((opts.ocultarseFinal ?? 0) + cmTotal) / 2 +
          ki.espOcultacionKi +
          (sheet.general.raza === "D'Anjayni" ? 50 : 0) +
          (sheet.general.nephilim === "Nephilim D'Anjayni" ? 30 : 0) +
          (opts.catBonoOcultacionKi ?? 0) +
          (hasKiImp ? 10 * dev.nivelTotal : 0),
      )
    : null;

  return {
    unificacion: ki.unificacion,
    kiPorStat,
    kiTotal,
    acumPorStat,
    acumMitadPorStat,
    acumTotal,
    cmTotal,
    cmHabilidadesKi,
    cmNemesis,
    cmLimites,
    cmSellos,
    cmTecnicas,
    cmArtesYArs,
    cmUsado,
    excesoCM,
    deteccionKi,
    ocultacionKi,
    tecnicas,
    breakdown: {
      kiTotal: {
        total: kiTotal,
        items: KI_STAT_KEYS.map((st) => ({
          label: `Ki ${st}`,
          value: hasPoderInnato
            ? (dev.primarias.KiPOD?.bonoCarac ?? 0) + (dev.primarias[`Ki${st}`]?.comprado ?? 0)
            : (dev.primarias[`Ki${st}`]?.total ?? 0),
          source: `PDs!AA${30 + KI_STAT_KEYS.indexOf(st)}`,
        })),
        formulaRef: 'Ki!F24',
      },
      cmUsado: {
        total: cmUsado,
        items: [
          { label: 'Habilidades del Ki', value: cmHabilidadesKi, source: 'Ki!Q10:Q64' },
          ...(cmNemesis > 0 ? [{ label: 'Némesis', value: cmNemesis, source: 'Ki!I43:I64' }] : []),
          ...(cmArtesYArs > 0 ? [{ label: 'Artes Marciales y Ars Magnus', value: cmArtesYArs, source: 'PDs!AA59:AA85' }] : []),
          ...(cmTecnicas > 0 ? [{ label: 'Técnicas de Ki', value: cmTecnicas, source: 'Ki!AB27:AJ67' }] : []),
          ...(cmSellos > 0 ? [{ label: 'Sellos del Dragón', value: cmSellos, source: 'Ki!X11:Y19' }] : []),
          ...(cmLimites > 0 ? [{ label: 'Límites adicionales', value: cmLimites, source: 'Ki!I40:I41' }] : []),
        ],
        formulaRef: 'Ki!E29',
      },
    },
    warnings,
  };
}
