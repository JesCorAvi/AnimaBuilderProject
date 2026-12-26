/**
 * Motor de Combate: Armaduras combinadas, Yelmos, Armas, Sin Armas, Artes Marciales,
 * Tablas de Armas/Estilo, Ars Magnus y Penalizadores.
 * Referencias exactas: hoja `Combate` y `Tablas!L644` de Ficha Anima v8.7.0.xlsm.
 */
import { COMBAT_ARTS_DATA, CORE_TABLES, EQUIPMENT_DATA } from '@/data';
import { excelTrunc, hasAdv, lookupApprox, normText } from './helpers';
import type { CharacteristicsResult } from './characteristics';
import {
  DAMAGE_TYPE_KEYS,
  type CharacterSheet,
  type DamageTypeKey,
  type StatBreakdown,
  type ValidationWarning,
} from './types';

export type TAValues = Record<DamageTypeKey, number>;

export interface ArmorLayerComputed {
  id: string;
  nombre: string;
  clase: string;
  localizacion: string;
  calidad: number;
  requerimiento: number;
  penNatural: number;
  restMovimiento: number;
  entereza: number;
  presencia: number;
  ta: TAValues;
}

export interface WeaponComputed {
  id: string;
  nombre: string;
  categoria: string;
  manos: 'A una mano' | 'A dos manos';
  calidad: number;
  tamano: 'Normal' | 'Enorme' | 'Gigante';
  conocida: 'Conocida' | 'Similar' | 'Mixta' | 'Distinta';
  penalizadorDesconocida: number;
  turnoBase: number;
  turnoFinal: number;
  haFinal: number;
  hpFinal: number;
  heFinal: number;
  defensaTipo: 'Par' | 'Esq';
  hdFinal: number;
  danoBase: number;
  danoFinal: number;
  critico1: string;
  critico2: string;
  fueRequerida: number;
  penFUE: number;
  entereza: number;
  rotura: number;
  presencia: number;
  especial: string;
  breakdown: {
    ha: StatBreakdown;
    hd: StatBreakdown;
    turno: StatBreakdown;
    dano: StatBreakdown;
  };
}

export interface CombatResult {
  armaduras: ArmorLayerComputed[];
  yelmo: ArmorLayerComputed | null;
  taCuerpo: TAValues;
  taCabeza: TAValues;
  armaduraReqTotal: number;
  armaduraPenNatTotal: number;
  restMovimientoFinal: number;
  penArmaduraFisico: number;
  penNaturalTotal: number;
  penNadar: number;
  penSigilo: number;
  penPercepcionYelmo: number;
  fatigaPenalizador: number;
  modATA: number;
  modFisico: number;
  armas: WeaponComputed[];
  sinArmas: {
    modo: 'Desarmado' | 'Artes Marciales';
    turno: number;
    ha: number;
    hp: number;
    he: number;
    hd: number;
    tipoDef: 'Par' | 'Esq';
    dano: number;
    critico1: string;
    critico2: string;
    entereza: number;
    rotura: number;
  };
  pdTablasYArtes: number;
  cmArtesYArs: number;
  armasConocidas: string[];
  tipologiasConocidas: string[];
  warnings: ValidationWarning[];
}

function emptyTA(): TAValues {
  return { FIL: 0, CON: 0, PEN: 0, CAL: 0, ELE: 0, FRI: 0, ENE: 0 };
}

/**
 * Regla exacta de apilamiento de armaduras (Combate!C10 comentario + Combate!AY9:BE10):
 * Solo cuenta la MEJOR armadura "Dura" y las DOS MEJORES "Blandas"/"Naturales".
 * Fórmula: mayor + TRUNC(segunda / 2) + TRUNC(tercera / 2)
 */
function combineTALayers(layers: Array<{ clase: string; ta: TAValues }>): TAValues {
  const result = emptyTA();
  for (const dt of DAMAGE_TYPE_KEYS) {
    const duras = layers.filter((l) => normText(l.clase) === 'dura').map((l) => l.ta[dt]);
    const blandas = layers.filter((l) => normText(l.clase) !== 'dura').map((l) => l.ta[dt]);
    const bestDura = duras.length > 0 ? Math.max(...duras) : 0;
    const sortedBlandas = [...blandas].sort((a, b) => b - a);
    const b1 = sortedBlandas[0] ?? 0;
    const b2 = sortedBlandas[1] ?? 0;

    if (bestDura > b1) {
      result[dt] = bestDura + excelTrunc(b1 / 2) + excelTrunc(b2 / 2);
    } else {
      result[dt] = b1 + excelTrunc(bestDura / 2) + excelTrunc(b2 / 2);
    }
  }
  return result;
}

export function determineWeaponFamiliarity(
  weaponName: string,
  tip1: string,
  tip2: string,
  armasConocidas: string[],
  tipologiasConocidas: string[],
): 'Conocida' | 'Similar' | 'Mixta' | 'Distinta' {
  // Regla exacta documentada en comentario de celda Tablas!L644
  const wNorm = normText(weaponName);
  if (wNorm === 'desarmado' || armasConocidas.some((a) => normText(a) === wNorm)) {
    return 'Conocida';
  }
  const t1 = tip1 && tip1 !== '-' ? normText(tip1) : '';
  const t2 = tip2 && tip2 !== '-' ? normText(tip2) : '';
  const kTips = new Set(tipologiasConocidas.map(normText));
  const h1 = t1 ? kTips.has(t1) : false;
  const h2 = t2 ? kTips.has(t2) : false;
  if (!h1 && !h2) return 'Distinta';
  if (t1 && !t2 && h1) return 'Similar';
  if (t1 && t2 && h1 && h2) return 'Similar';
  return 'Mixta';
}

export function computeCombat(
  sheet: CharacterSheet,
  char: CharacteristicsResult,
  opts: {
    haBase: number;
    hpBase: number;
    heBase: number;
    llevarArmaduraBase: number;
    bonoCatHA: number;
    bonoCatHP: number;
    bonoCatHE: number;
    kiExtAuraArma?: boolean;
    kiDanoInc?: boolean;
    kiArmaduraEnergia?: boolean;
    kiArmaduraArcana?: boolean;
    psiArmaduraTeleq?: number;
    nemesisArmaduraVacio?: boolean;
    fatigaActual?: number | null;
  },
): CombatResult {
  const { combate } = sheet;
  const warnings: ValidationWarning[] = [];

  // 1. Armas conocidas & tipologías (Tablas!AG614, Tablas!Z637)
  const armasConocidas: string[] = [];
  const tipologiasConocidas: string[] = [];
  if (sheet.armaDesarrollada) armasConocidas.push(sheet.armaDesarrollada);
  for (const t of combate.tablasArmas) {
    if (normText(t.tabla).includes('tipología') && t.opcion) {
      tipologiasConocidas.push(t.opcion);
    } else if (normText(t.tabla).includes('arquetípica') && t.opcion) {
      const arch = CORE_TABLES.armasArquetipicas.find((a) => normText(a.nombre) === normText(t.opcion));
      if (arch) armasConocidas.push(...arch.armas);
    } else if (t.opcion) {
      armasConocidas.push(t.opcion);
    }
  }
  for (const amwName of combate.tablasArmasAM) {
    const amw = COMBAT_ARTS_DATA.tablasArmasAM.find((a) => normText(a.nombre) === normText(amwName));
    if (amw?.descripcion) {
      const names = amw.descripcion.split(/[,y]/).map((s) => s.trim()).filter(Boolean);
      armasConocidas.push(...names);
    }
  }

  // 2. Costes PD y CM de Tablas de Armas, Estilo, Artes Marciales y Ars Magnus
  let pdTablasYArtes = 0;
  let cmArtesYArs = 0;
  let bonoMaestroHA = 0;
  let bonoMaestroHD = 0;
  let amHA = 0;
  let amHP = 0;
  let amHE = 0;
  let amDanoBase = 0;
  let amBonoDano = 0;
  let amBonoTurno = 0;
  let amBonoEnt = 0;
  let amBonoRot = 0;
  let amCrit1 = 'CON';
  let amCrit2 = '-';

  const isWeaponMaster = sheet.categorias.some((c) => normText(c.nombre) === 'maestro en armas');
  for (const t of combate.tablasArmas) {
    const def = CORE_TABLES.tablasArmas.find((x) => normText(x.nombre) === normText(t.tabla));
    if (def) pdTablasYArtes += excelTrunc(def.coste * (isWeaponMaster ? 0.5 : 1));
  }
  for (const t of combate.tablasEstilo) {
    const def = COMBAT_ARTS_DATA.tablasEstilo.find((x) => normText(x.nombre) === normText(t.nombre));
    if (def) pdTablasYArtes += excelTrunc(def.coste * (isWeaponMaster ? 0.5 : 1)) * Math.max(1, t.cantidad);
  }
  // Exact Excel formulas from Tablas!E851:F939 (ArtesM_Daño = MAX(Tablas!$X$850:$X$939))
  let amMaxBasePlusStat = 0;
  let amHasExplicitDamage = false;
  let amUsesExelion = false;

  const getMartialArtDamageFormula = (
    name: string,
    danoBase: number,
  ): { val: number; explicit: boolean; exelion: boolean; extraBonoDano: number } => {
    const k = normText(name);
    if (k.startsWith('boxeo (')) return { val: danoBase + 2 * char.stats.FUE.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'moai thai (base)') return { val: danoBase + 2 * char.stats.FUE.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'moai thai (avanzado)') return { val: danoBase + 3 * char.stats.FUE.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'moai thai (supremo)') return { val: danoBase + 4 * char.stats.FUE.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'tai chi (base)') return { val: danoBase + char.stats.POD.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'tai chi (avanzado)') return { val: danoBase + 2 * char.stats.POD.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    if (k === 'tai chi (supremo)') return { val: danoBase + 2 * char.stats.POD.bonus, explicit: true, exelion: false, extraBonoDano: char.stats.POD.bonus };
    if (k === 'exelion (base)' || k === 'exelion (arcano)') {
      return { val: 2 * char.presencia.total + char.stats.POD.bonus, explicit: true, exelion: true, extraBonoDano: 0 };
    }
    if (k === 'suyanta (arcano)') {
      return { val: 0, explicit: false, exelion: false, extraBonoDano: char.stats.POD.bonus };
    }
    if (danoBase > 0) {
      return { val: danoBase + char.stats.FUE.bonus, explicit: true, exelion: false, extraBonoDano: 0 };
    }
    return { val: 0, explicit: false, exelion: false, extraBonoDano: 0 };
  };

  for (const amName of combate.artesMarciales) {
    const am = COMBAT_ARTS_DATA.artesMarciales.find((x) => normText(x.nombre) === normText(amName));
    if (am) {
      cmArtesYArs += am.cmTotal;
      amHA += am.ha + am.bonoAtaque;
      amHP += am.hp + am.bonoParada;
      amHE += am.he + am.bonoEsquiva;
      amDanoBase = Math.max(amDanoBase, am.danoBase);
      const dm = getMartialArtDamageFormula(am.nombre, am.danoBase);
      if (dm.explicit) {
        amHasExplicitDamage = true;
        if (dm.val >= amMaxBasePlusStat) {
          amMaxBasePlusStat = dm.val;
          amUsesExelion = dm.exelion;
        }
      }
      amBonoDano += am.bonoDano + dm.extraBonoDano;
      amBonoTurno += am.bonoTurno;
      amBonoEnt += am.bonoEntereza;
      amBonoRot += am.bonoRotura;
      bonoMaestroHA += am.bonoMaestroAt;
      bonoMaestroHD += am.bonoMaestroDef;
      if (am.critico1 && am.critico1 !== '-') amCrit1 = am.critico1;
      if (am.critico2 && am.critico2 !== '-') amCrit2 = am.critico2;
    }
  }
  for (const amwName of combate.tablasArmasAM) {
    const amw = COMBAT_ARTS_DATA.tablasArmasAM.find((x) => normText(x.nombre) === normText(amwName));
    if (amw) {
      pdTablasYArtes += amw.coste;
      amHA += amw.ha;
      amHP += amw.hp;
      amHE += amw.he;
    }
  }
  const isTao = sheet.categorias.some((c) => normText(c.nombre) === 'tao');
  for (const arsName of combate.arsMagnus) {
    const ars = COMBAT_ARTS_DATA.arsMagnus.find((x) => normText(x.nombre) === normText(arsName));
    if (ars) {
      // PDs!L81: Maestro en Armas paga 0,5x en Ars Magnus; Tao paga 0,5x en Kiai.
      const half = isWeaponMaster || (isTao && normText(ars.nombre) === 'kiai');
      pdTablasYArtes += excelTrunc(ars.pd * (half ? 0.5 : 1));
      cmArtesYArs += ars.cm;
    }
  }

  // 3. Armaduras equipadas y Yelmo (Combate!C12:Q15, AY9:BE27)
  const armaduras: ArmorLayerComputed[] = [];
  for (const eq of combate.armaduras) {
    const custom = combate.armadurasPersonalizadas.find((a) => normText(a.nombre) === normText(eq.nombre));
    const def = EQUIPMENT_DATA.armaduras.find((a) => normText(a.nombre) === normText(eq.nombre));
    const src = custom ?? def;
    if (!src) continue;
    const q = eq.calidad;
    const ta: TAValues = {
      FIL: src.ta.FIL + q / 5,
      CON: src.ta.CON + q / 5,
      PEN: src.ta.PEN + q / 5,
      CAL: src.ta.CAL + q / 5,
      ELE: src.ta.ELE + q / 5,
      FRI: src.ta.FRI + q / 5,
      ENE: src.ta.ENE,
    };
    armaduras.push({
      id: eq.id,
      nombre: src.nombre,
      clase: src.clase,
      localizacion: src.localizacion,
      calidad: q,
      requerimiento: Math.max(0, src.requerimiento - q),
      penNatural: Math.min(0, src.penNatural + q),
      restMovimiento: Math.max(0, src.restMovimiento - q / 5),
      entereza: (opts.kiExtAuraArma ? 10 : 0) + q + src.entereza,
      presencia: q * 10 + src.presencia,
      ta,
    });
  }

  let yelmo: ArmorLayerComputed | null = null;
  if (combate.yelmo) {
    const yDef = EQUIPMENT_DATA.yelmos.find((y) => normText(y.nombre) === normText(combate.yelmo));
    if (yDef) {
      const q = combate.yelmoCalidad;
      yelmo = {
        id: 'yelmo',
        nombre: yDef.nombre,
        clase: yDef.clase,
        localizacion: yDef.localizacion,
        calidad: q,
        requerimiento: Math.max(0, yDef.requerimiento - q),
        penNatural: yDef.penPercepcion,
        restMovimiento: 0,
        entereza: (opts.kiExtAuraArma ? 10 : 0) + q + yDef.entereza,
        presencia: q * 10 + yDef.presencia,
        ta: {
          FIL: yDef.ta.FIL + q / 5,
          CON: yDef.ta.CON + q / 5,
          PEN: yDef.ta.PEN + q / 5,
          CAL: yDef.ta.CAL + q / 5,
          ELE: yDef.ta.ELE + q / 5,
          FRI: yDef.ta.FRI + q / 5,
          ENE: yDef.ta.ENE,
        },
      };
    }
  }

  // Capas especiales naturales (Combate!AY21:BE27)
  const specialLayers: Array<{ clase: string; ta: TAValues }> = [];
  if (hasAdv(sheet.ventajas, 'Armadura natural')) {
    specialLayers.push({ clase: 'Natural', ta: { FIL: 2, CON: 2, PEN: 2, CAL: 2, ELE: 2, FRI: 2, ENE: 0 } });
  }
  if (hasAdv(sheet.ventajas, 'Armadura mística')) {
    specialLayers.push({ clase: 'Natural', ta: { FIL: 0, CON: 0, PEN: 0, CAL: 0, ELE: 0, FRI: 0, ENE: 4 } });
  }
  if (sheet.general.nephilim === 'Nephilim Turak' || sheet.general.raza === 'Turak') {
    const val = sheet.general.raza === 'Turak' ? (sheet.general.cercaniaDragon.includes('Escamas de metal') ? 3 : 2) : 1;
    specialLayers.push({ clase: 'Natural', ta: { FIL: val, CON: val, PEN: val, CAL: val, ELE: 0, FRI: 0, ENE: 0 } });
  }
  if (opts.kiArmaduraEnergia || opts.kiArmaduraArcana) {
    specialLayers.push({
      clase: 'Natural',
      ta: { FIL: 0, CON: 0, PEN: 0, CAL: 0, ELE: 0, FRI: 0, ENE: opts.kiArmaduraArcana ? 4 : 2 },
    });
  }
  if ((opts.psiArmaduraTeleq ?? 0) > 0) {
    const v = opts.psiArmaduraTeleq ?? 0;
    specialLayers.push({ clase: 'Natural', ta: { FIL: v, CON: v, PEN: v, CAL: v, ELE: v, FRI: v, ENE: 0 } });
  }

  const allBodyLayers = [...armaduras, ...specialLayers];
  const taCuerpo = combineTALayers(allBodyLayers);
  // Combate!AY10: el yelmo solo combina con capas "Natural", no con armaduras duras/blandas de cuerpo
  const naturalLayers = allBodyLayers.filter((l) => normText(l.clase) === 'natural');
  const taCabeza = yelmo ? combineTALayers([yelmo, ...naturalLayers]) : combineTALayers(naturalLayers);

  const armaduraReqTotal = armaduras.reduce((s, a) => s + a.requerimiento, 0) + (yelmo?.requerimiento ?? 0);
  const armaduraPenNatTotal = armaduras.reduce((s, a) => s + a.penNatural, 0);
  const llev = opts.llevarArmaduraBase;
  const restMovimientoFinal = Math.max(
    0,
    armaduras.reduce((s, a) => s + a.restMovimiento, 0) - Math.max(0, excelTrunc((llev - armaduraReqTotal) / 50)),
  );
  const penArmaduraFisico = armaduraReqTotal === 0 ? 0 : Math.min(llev - armaduraReqTotal, 0);
  const nonNaturalCount = armaduras.filter((a) => normText(a.clase) !== 'natural').length;
  const extraLayerPen = Math.max(Math.min(-20 * nonNaturalCount + 20, 0), -40);
  const penNaturalTotal = Math.min(Math.max(llev - armaduraReqTotal, 0) + armaduraPenNatTotal, 0) + extraLayerPen;
  const penNadar =
    penNaturalTotal - Math.min(Math.max(llev - armaduraReqTotal, 0) + armaduraPenNatTotal, 0) + armaduraPenNatTotal;
  // Principal!O58 usa ROUNDDOWN(Combate!H17/2, 0) (truncar hacia cero, no Math.floor)
  const penSigilo =
    penNaturalTotal -
    Math.min(Math.max(llev - armaduraReqTotal, 0) + armaduraPenNatTotal, 0) +
    Math.min(armaduraPenNatTotal + Math.max(llev - armaduraReqTotal, 0), excelTrunc(armaduraPenNatTotal / 2));
  const penPercepcionYelmo = yelmo?.penNatural ?? 0;

  // Fatiga (Combate!AU5:AW5)
  let fatigaPenalizador = 0;
  if (opts.fatigaActual !== null && opts.fatigaActual !== undefined && opts.fatigaActual <= 4) {
    const rawF = opts.fatigaActual === 0 ? -120 : -10 * Math.pow(2, 4 - opts.fatigaActual);
    const mult = hasAdv(sheet.ventajas, 'Inm. al dolor y al cansancio')
      ? 0.5
      : hasAdv(sheet.desventajas, 'Exhausto')
        ? 2
        : 1;
    fatigaPenalizador = excelTrunc(rawF * mult);
  }

  const modATA = combate.modATA + fatigaPenalizador;
  const modFisico = combate.modFisico + penArmaduraFisico;

  // 4. Combate Sin Armas / Artes Marciales (Combate!H21:L21, AT17:AT27)
  const eqAM = CORE_TABLES.equipoArtesMarciales.find(
    (e) => normText(e.nombre) === normText(combate.equipoArtesMarciales),
  ) ?? CORE_TABLES.equipoArtesMarciales[0];
  const hasAM = combate.artesMarciales.length > 0;
  const unarmedFam = hasAM ? 'Conocida' : determineWeaponFamiliarity('Desarmado', 'Natural', '-', armasConocidas, tipologiasConocidas);
  const unarmedPen = unarmedFam === 'Conocida' ? 0 : 60;

  const sinArmasTurnoPers = sheet.personalizacion?.modSinArmas.turno ?? 0;
  const sinArmasHAPers = sheet.personalizacion?.modSinArmas.ha ?? 0;
  const sinArmasHDPers = sheet.personalizacion?.modSinArmas.hd ?? 0;
  const sinArmasHA = opts.haBase + modATA + modFisico - unarmedPen + Math.min(opts.bonoCatHA + amHA, 50) - opts.bonoCatHA + bonoMaestroHA + sinArmasHAPers;
  const sinArmasHP = opts.hpBase + modATA + modFisico - unarmedPen + Math.min(opts.bonoCatHP + amHP, 50) - opts.bonoCatHP + bonoMaestroHD + sinArmasHDPers;
  const sinArmasHE = opts.heBase + modATA + modFisico + Math.min(opts.bonoCatHE + amHE, 50) - opts.bonoCatHE + bonoMaestroHD + sinArmasHDPers;
  const sinArmasTipoDef: 'Par' | 'Esq' = sinArmasHP >= sinArmasHE ? 'Par' : 'Esq';
  const sinArmasHD = Math.max(sinArmasHP, sinArmasHE);
  const sinArmasTurno =
    char.turnoNatural.total + amBonoTurno + eqAM.penTurno + Math.min(0, combate.calidadEquipoAM) + sinArmasTurnoPers;
  const sizeRow = lookupApprox(CORE_TABLES.creacionSeres, (r) => r.fuePlusCon, char.tamano.total, CORE_TABLES.creacionSeres[0]);
  // Combate!L21: =MAX(0,IF(C20="Desarmado",VLOOKUP(Tamaño,Tabla_CreaciónSeres,7,TRUE)+Bono_Fue,ArtesM_Daño)+L24+Personalización!Y10)
  // Columna 7 de Tabla_CreaciónSeres es `atFisico` (10 para Medio), NO `armaNatural` (40).
  // Si solo tiene Artes Marciales avanzadas con E=0 (Emp, Godhand, Mushin...), cae al daño desarmado base para no dar 0.
  const persSinArmasDano = sheet.personalizacion?.modSinArmas.dano ?? 0;
  const combL24 =
    (opts.kiExtAuraArma ? 10 : 0) +
    (opts.kiDanoInc ? 10 : 0) +
    (hasAM ? amBonoDano : 0) +
    eqAM.bonoDano +
    combate.calidadEquipoAM * 2;
  const baseDesarmadoDano = sizeRow.atFisico + char.stats.FUE.bonus;
  const sinArmasDano = Math.max(
    0,
    amHasExplicitDamage
      ? amUsesExelion
        ? amMaxBasePlusStat + persSinArmasDano
        : amMaxBasePlusStat + combL24 + persSinArmasDano
      : baseDesarmadoDano + combL24 + persSinArmasDano,
  );
  const sinArmasEnt = Math.max(
    0,
    Math.max(char.stats.CON.final, char.stats.DES.final) + (opts.kiExtAuraArma ? 10 : 0) + amBonoEnt,
  );
  const sinArmasRot =
    char.stats.FUE.final === 0
      ? 0
      : -2 +
        lookupApprox(CORE_TABLES.fuerza, (r) => r.fue, char.stats.FUE.final, CORE_TABLES.fuerza[0]).bonusRotura +
        (opts.kiExtAuraArma ? 5 : 0) +
        amBonoRot;

  // 5. Armas equipadas (Combate!C28:V61)
  const armas: WeaponComputed[] = combate.armas.map((eq) => {
    const custom = combate.armasPersonalizadas.find((w) => normText(w.nombre) === normText(eq.nombre));
    const def = EQUIPMENT_DATA.armasYEscudos.find((w) => normText(w.nombre) === normText(eq.nombre));
    const name = custom?.nombre ?? def?.nombre ?? eq.nombre;
    const tip1 = custom?.tipologia1 ?? def?.tipologia1 ?? '-';
    const tip2 = custom?.tipologia2 ?? def?.tipologia2 ?? '-';
    const cat = custom ? 'Personalizada' : def?.categoria ?? '';

    const conocida =
      eq.conocidaOverride === 'Auto'
        ? determineWeaponFamiliarity(name, tip1, tip2, armasConocidas, tipologiasConocidas)
        : eq.conocidaOverride;
    const penDesc =
      CORE_TABLES.armaDistinta.find((a) => normText(a.tipo) === normText(conocida))?.penalizador ?? -60;

    const sizeDef =
      CORE_TABLES.armasEnormes.find((s) => normText(s.tamanoArma) === normText(eq.tamano)) ??
      CORE_TABLES.armasEnormes[0];

    const fueReqBase = eq.manos === 'A dos manos' ? (custom?.fueReq2M ?? def?.fueReq2M ?? 0) : (custom?.fueReq ?? def?.fueReq ?? 0);
    const fueRequerida = fueReqBase + sizeDef.fueExtra;
    const penFUE = char.stats.FUE.final < fueRequerida ? Math.min(-5 * (fueRequerida - char.stats.FUE.final), -10) : 0;
    const sizePenTurno = char.tamano.total < sizeDef.tamanoNoPen && eq.tamano !== 'Normal' ? -40 : 0;
    const manoTorpePen = eq.manoTorpe && !hasAdv(sheet.ventajas, 'Ambidestría') ? -40 : 0;

    const baseTurno = custom?.turno ?? def?.turno ?? 0;
    const turnoFinal =
      char.turnoNatural.total -
      char.turnoEquipo +
      baseTurno +
      eq.calidad +
      sizePenTurno +
      eq.bonoEspecialTurno;

    const haFinal = opts.haBase + modATA + modFisico + penDesc + penFUE + manoTorpePen + eq.calidad + eq.bonoEspecialHA;
    const hpFinal = opts.hpBase + modATA + modFisico + penDesc + penFUE + (custom?.bonusParada ?? def?.bonusParada ?? 0) + eq.calidad + eq.bonoEspecialHD;
    const heFinal = opts.heBase + modATA + modFisico + (custom?.bonusEsquiva ?? def?.bonusEsquiva ?? 0) + eq.bonoEspecialHD;
    const defensaTipo: 'Par' | 'Esq' = hpFinal >= heFinal ? 'Par' : 'Esq';
    const hdFinal = Math.max(hpFinal, heFinal);

    const baseDano = custom?.dano ?? def?.dano ?? 0;
    const atrDano = def?.atrDano ?? 1;
    const danoFinal = Math.max(
      0,
      Math.round(
        (baseDano + (atrDano > 0 ? char.stats.FUE.bonus * (eq.manos === 'A dos manos' ? 1 : 1) : 0) + eq.calidad * 2) *
          sizeDef.multDano +
          (opts.kiExtAuraArma ? 10 : 0) +
          (opts.kiDanoInc ? 10 : 0) +
          eq.bonoEspecialDano,
      ),
    );

    const entereza = Math.max(
      0,
      (opts.kiExtAuraArma ? 10 : 0) + eq.calidad * 2 + (custom?.entereza ?? def?.entereza ?? 0) + sizeDef.enterezaExtra,
    );
    const fueRot = char.stats.FUE.final === 0 ? 0 : lookupApprox(CORE_TABLES.fuerza, (r) => r.fue, char.stats.FUE.final, CORE_TABLES.fuerza[0]).bonusRotura;
    const rotura =
      (opts.kiExtAuraArma ? 5 : 0) +
      eq.calidad * 0.4 +
      (custom?.rotura ?? def?.rotura ?? 0) +
      sizeDef.roturaExtra +
      fueRot;
    const presencia = (custom?.presencia ?? def?.presencia ?? 0) + eq.calidad * 10;

    if (eq.tamano !== 'Normal' && char.tamano.total < sizeDef.tamanoMinimo) {
      warnings.push({
        id: `weapon-size-${eq.id}`,
        severity: 'warning',
        module: 'Combate',
        message: `${name} (${eq.tamano}): tamaño excesivo para tu personaje (mínimo ${sizeDef.tamanoMinimo}).`,
      });
    }

    return {
      id: eq.id,
      nombre: name,
      categoria: cat,
      manos: eq.manos,
      calidad: eq.calidad,
      tamano: eq.tamano,
      conocida,
      penalizadorDesconocida: penDesc,
      turnoBase: baseTurno,
      turnoFinal,
      haFinal,
      hpFinal,
      heFinal,
      defensaTipo,
      hdFinal,
      danoBase: baseDano,
      danoFinal,
      critico1: custom?.critico1 ?? def?.critico1 ?? '-',
      critico2: custom?.critico2 ?? def?.critico2 ?? '-',
      fueRequerida,
      penFUE,
      entereza,
      rotura: Number(rotura.toFixed(1)),
      presencia,
      especial: custom?.especial ?? def?.especial ?? '',
      breakdown: {
        ha: {
          total: haFinal,
          items: [
            { label: 'HA base (PD + DES + Cat + Esp)', value: opts.haBase, source: 'PDs!AA25' },
            ...(penDesc !== 0 ? [{ label: `Arma ${conocida}`, value: penDesc, source: 'Tabla_ArmaDistinta' }] : []),
            ...(penFUE !== 0 ? [{ label: 'FUE insuficiente', value: penFUE, source: 'Combate' }] : []),
            ...(manoTorpePen !== 0 ? [{ label: 'Mano torpe', value: manoTorpePen, source: 'Combate' }] : []),
            ...(eq.calidad !== 0 ? [{ label: 'Calidad', value: eq.calidad, source: 'Combate' }] : []),
            ...(modATA !== 0 ? [{ label: 'Mod. Toda Acción', value: modATA, source: 'Combate!AD15' }] : []),
            ...(modFisico !== 0 ? [{ label: 'Mod. Físico / Armadura', value: modFisico, source: 'Combate!AF15' }] : []),
            ...(eq.bonoEspecialHA !== 0 ? [{ label: 'Especial arma', value: eq.bonoEspecialHA }] : []),
          ],
          formulaRef: 'Combate!H29:H59',
        },
        hd: {
          total: hdFinal,
          items: [
            { label: `${defensaTipo === 'Par' ? 'HP' : 'HE'} base`, value: defensaTipo === 'Par' ? opts.hpBase : opts.heBase, source: defensaTipo === 'Par' ? 'PDs!AA26' : 'PDs!AA27' },
            ...(defensaTipo === 'Par' && penDesc !== 0 ? [{ label: `Arma ${conocida}`, value: penDesc, source: 'Tabla_ArmaDistinta' }] : []),
            ...(defensaTipo === 'Par' && eq.calidad !== 0 ? [{ label: 'Calidad', value: eq.calidad }] : []),
            ...(modATA !== 0 ? [{ label: 'Mod. Toda Acción', value: modATA }] : []),
            ...(modFisico !== 0 ? [{ label: 'Mod. Físico / Armadura', value: modFisico }] : []),
            ...(eq.bonoEspecialHD !== 0 ? [{ label: 'Especial arma', value: eq.bonoEspecialHD }] : []),
          ],
          formulaRef: 'Combate!J29:J59',
        },
        turno: {
          total: turnoFinal,
          items: [
            { label: 'Turno natural (sin arma)', value: char.turnoNatural.total - char.turnoEquipo, source: 'Principal!D31' },
            { label: 'Turno base arma', value: baseTurno, source: 'Tabla_ArmasyEscudos' },
            ...(eq.calidad !== 0 ? [{ label: 'Calidad', value: eq.calidad }] : []),
            ...(sizePenTurno !== 0 ? [{ label: 'Tamaño arma', value: sizePenTurno }] : []),
            ...(eq.bonoEspecialTurno !== 0 ? [{ label: 'Especial arma', value: eq.bonoEspecialTurno }] : []),
          ],
          formulaRef: 'Combate!I29:I59',
        },
        dano: {
          total: danoFinal,
          items: [
            { label: 'Daño base arma', value: baseDano, source: 'Tabla_ArmasyEscudos' },
            ...(atrDano > 0 ? [{ label: 'Bono FUE', value: char.stats.FUE.bonus, source: 'Principal!H14' }] : []),
            ...(eq.calidad !== 0 ? [{ label: 'Calidad (×2)', value: eq.calidad * 2 }] : []),
            ...(opts.kiExtAuraArma ? [{ label: 'Extensión aura al arma', value: 10 }] : []),
            ...(opts.kiDanoInc ? [{ label: 'Daño incrementado (Ki)', value: 10 }] : []),
            ...(eq.bonoEspecialDano !== 0 ? [{ label: 'Especial arma', value: eq.bonoEspecialDano }] : []),
          ],
          formulaRef: 'Combate!L29:L59',
        },
      },
    };
  });

  return {
    armaduras,
    yelmo,
    taCuerpo,
    taCabeza,
    armaduraReqTotal,
    armaduraPenNatTotal,
    restMovimientoFinal,
    penArmaduraFisico,
    penNaturalTotal,
    penNadar,
    penSigilo,
    penPercepcionYelmo,
    fatigaPenalizador,
    modATA,
    modFisico,
    armas,
    sinArmas: {
      modo: hasAM ? 'Artes Marciales' : 'Desarmado',
      turno: sinArmasTurno,
      ha: sinArmasHA,
      hp: sinArmasHP,
      he: sinArmasHE,
      hd: sinArmasHD,
      tipoDef: sinArmasTipoDef,
      dano: sinArmasDano,
      critico1: hasAM ? amCrit1 : 'CON',
      critico2: hasAM ? amCrit2 : '-',
      entereza: sinArmasEnt,
      rotura: sinArmasRot,
    },
    pdTablasYArtes,
    cmArtesYArs,
    armasConocidas,
    tipologiasConocidas,
    warnings,
  };
}
