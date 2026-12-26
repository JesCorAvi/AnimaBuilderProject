/**
 * Motor de Desarrollo, Multiclase y Compra de PDs en Primarias.
 * Referencias exactas: hoja `PDs` (filas 7-17, 25-42, 93-112, 188-194) de Ficha Anima v8.7.0.xlsm.
 */
import { COMBAT_ARTS_DATA, CORE_TABLES, METAMAGIC_NODES, PSYCHIC_DATA } from '@/data';
import {
  excelTrunc,
  getCategoryNum,
  getCategoryRecord,
  hasAdv,
  lookupApprox,
  normText,
  sumCategoryBonus,
} from './helpers';
import type { CharacteristicsResult } from './characteristics';
import type { CharacterSheet, StatBreakdown, ValidationWarning } from './types';

export interface PrimarySkillRowDef {
  key: string;
  label: string;
  costColumn: string;
  bonusColumn?: string;
  bonusCap?: number;
  group: 'Combate' | 'Ki' | 'AcumKi' | 'Místicas' | 'Psíquicas';
  multiplierPerPdUnit?: number;
  excelRow: number;
}

export const PRIMARY_SKILL_DEFS: PrimarySkillRowDef[] = [
  { key: 'HA', label: 'H. Ataque', costColumn: 'CosteH. Ataque', bonusColumn: 'H. Ataque', bonusCap: 50, group: 'Combate', excelRow: 25 },
  { key: 'HP', label: 'H. Parada', costColumn: 'CosteH. Parada', bonusColumn: 'H. Parada', bonusCap: 50, group: 'Combate', excelRow: 26 },
  { key: 'HE', label: 'H. Esquiva', costColumn: 'CosteH. Esquiva', bonusColumn: 'H. Esquiva', bonusCap: 50, group: 'Combate', excelRow: 27 },
  { key: 'LlevarArmadura', label: 'Llevar Armadura', costColumn: 'CosteLlevar Armadura', bonusColumn: 'Llevar Armadura', group: 'Combate', excelRow: 28 },
  { key: 'KiAGI', label: 'Ki (AGI)', costColumn: 'CosteKi', group: 'Ki', excelRow: 30 },
  { key: 'KiCON', label: 'Ki (CON)', costColumn: 'CosteKi', group: 'Ki', excelRow: 31 },
  { key: 'KiDES', label: 'Ki (DES)', costColumn: 'CosteKi', group: 'Ki', excelRow: 32 },
  { key: 'KiFUE', label: 'Ki (FUE)', costColumn: 'CosteKi', group: 'Ki', excelRow: 33 },
  { key: 'KiPOD', label: 'Ki (POD)', costColumn: 'CosteKi', group: 'Ki', excelRow: 34 },
  { key: 'KiVOL', label: 'Ki (VOL)', costColumn: 'CosteKi', group: 'Ki', excelRow: 35 },
  { key: 'AcumAGI', label: 'Acum. Ki (AGI)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 36 },
  { key: 'AcumCON', label: 'Acum. Ki (CON)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 37 },
  { key: 'AcumDES', label: 'Acum. Ki (DES)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 38 },
  { key: 'AcumFUE', label: 'Acum. Ki (FUE)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 39 },
  { key: 'AcumPOD', label: 'Acum. Ki (POD)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 40 },
  { key: 'AcumVOL', label: 'Acum. Ki (VOL)', costColumn: 'CosteAcumKi', group: 'AcumKi', excelRow: 41 },
  { key: 'CM', label: 'Conocimiento Marcial', costColumn: 'CosteCM', bonusColumn: 'Conocimiento Marcial', group: 'Combate', multiplierPerPdUnit: 5, excelRow: 42 },
  { key: 'Zeon', label: 'Zeón', costColumn: 'CosteZeón', bonusColumn: 'Zeón', group: 'Místicas', multiplierPerPdUnit: 5, excelRow: 93 },
  { key: 'ACT', label: 'ACT', costColumn: 'CosteACT', group: 'Místicas', excelRow: 94 },
  { key: 'MultReg', label: 'Múltiplo de Regeneración', costColumn: 'CosteACT', group: 'Místicas', excelRow: 95 },
  { key: 'ProyMag', label: 'Proyección Mágica', costColumn: 'CosteProyección Mágica', group: 'Místicas', excelRow: 96 },
  { key: 'NivelMagia', label: 'Nivel de Magia', costColumn: 'CosteNivelMagia', group: 'Místicas', multiplierPerPdUnit: 5, excelRow: 97 },
  { key: 'Convocar', label: 'Convocar', costColumn: 'CosteConvocar', bonusColumn: 'Convocar', group: 'Místicas', excelRow: 98 },
  { key: 'Controlar', label: 'Controlar', costColumn: 'CosteControlar', bonusColumn: 'Controlar', group: 'Místicas', excelRow: 99 },
  { key: 'Atar', label: 'Atar', costColumn: 'CosteAtar', bonusColumn: 'Atar', group: 'Místicas', excelRow: 100 },
  { key: 'Desconvocar', label: 'Desconvocar', costColumn: 'CosteDesconvocar', bonusColumn: 'Desconvocar', group: 'Místicas', excelRow: 101 },
  { key: 'CV', label: 'CV (Convocación Psíquica)', costColumn: 'CosteCV', group: 'Psíquicas', excelRow: 111 },
  { key: 'ProyPsi', label: 'Proyección Psíquica', costColumn: 'CosteProyección psíquica', group: 'Psíquicas', excelRow: 112 },
];

export interface CategoryComputed {
  nombre: string;
  nivel: number;
  pdNivel: number;
  costeCambio: number;
  arquetipo1: string;
  arquetipo2: string;
  arquetipo: string;
  limiteCombate: number;
  limiteMagia: number;
  limitePsi: number;
}

export interface PrimarySkillComputed {
  key: string;
  label: string;
  group: string;
  costesPorCat: number[];
  pdPorCat: number[];
  comprado: number;
  bonoCarac: number;
  bonoCat: number;
  bonoEsp: number;
  total: number;
  breakdown: StatBreakdown;
}

export interface DevelopmentResult {
  categorias: CategoryComputed[];
  nivelTotal: number;
  pdTotales: number;
  pdMulticlase: number;
  pdPrimariasCombate: number;
  pdPrimariasMagia: number;
  pdPrimariasPsi: number;
  pdAtaqueDefensa: number;
  pdCM: number;
  pdNivelMagia: number;
  pdProyMag: number;
  pdProyPsi: number;
  pdPorCategoria: number[];
  limites: {
    combate: number;
    ataqueDefensa: number;
    magia: number;
    psi: number;
  };
  pdSecundarias: number;
  pdTablasYArtes: number;
  pdMultiplosVida: number;
  pdGastadosTotal: number;
  pdLibres: number;
  primarias: Record<string, PrimarySkillComputed>;
  maxHA: number;
  maxHD: number;
  warnings: ValidationWarning[];
}

function getMulticlassChangeCost(fromCat: string, toCat: string, hasVersatil: boolean): number {
  if (!fromCat || !toCat) return 0;
  const c1 = getCategoryRecord(fromCat);
  const c2 = getCategoryRecord(toCat);
  if (!c1 || !c2) return 0;

  // PDs!Y7/Y9/Y11/Y13
  let cost: number;
  if (
    normText(fromCat) === 'novel' ||
    normText(toCat) === 'novel' ||
    (c1.arquetipo && c1.arquetipo === c2.arquetipo)
  ) {
    cost = 20;
  } else {
    const shareArch =
      c1.arquetipo1 === c2.arquetipo1 ||
      c1.arquetipo1 === c2.arquetipo2 ||
      c1.arquetipo2 === c2.arquetipo1 ||
      (c1.arquetipo2 !== 'Sin' && c2.arquetipo2 !== 'Sin' && c1.arquetipo2 === c2.arquetipo2);
    cost = shareArch ? 40 : 60;
  }
  return cost * (hasVersatil ? 0.5 : 1);
}

export function computeDevelopment(
  sheet: CharacterSheet,
  char: CharacteristicsResult,
  opts: {
    modATA?: number;
    modFisico?: number;
    pdSecundariasTotal?: number;
    pdTablasYArtesTotal?: number;
    pdCriaturaTotal?: number;
    maestroMarcialBonusCM?: number;
    extraKiPointsFromAdv?: number;
    extraActBase?: number;
    extraMagiaNatural?: number;
    extraProyMagFromTable?: number;
    extraProyPsiFromTable?: number;
    extraArsMagnusCM?: number;
  } = {},
): DevelopmentResult {
  const hasVersatil = hasAdv(sheet.ventajas, 'Versátil');
  const modATA = opts.modATA ?? 0;
  const modFisico = opts.modFisico ?? 0;
  const warnings: ValidationWarning[] = [];

  // 1. Categorías y PD totales (PDs!T7, T9, T11, T13, T15, Y7..Y13)
  const rawCats = sheet.categorias.slice(0, 5);
  const categorias: CategoryComputed[] = [];
  let pdTotales = 0;
  let pdMulticlase = 0;

  for (let i = 0; i < rawCats.length; i++) {
    const entry = rawCats[i];
    const rec = getCategoryRecord(entry.nombre);
    let pdNivel = 0;
    if (i === 0) {
      pdNivel = entry.nivel > 0 ? 500 + 100 * entry.nivel : 400; // PDs!T7
    } else if (i === 1) {
      pdNivel = entry.nivel > 0 ? 100 * entry.nivel + (rawCats[0].nivel === 0 ? 100 : 0) : 0; // PDs!T9
    } else {
      pdNivel = entry.nivel > 0 ? 100 * entry.nivel : 0; // PDs!T11, T13, T15
    }
    const costeCambio =
      i > 0 ? getMulticlassChangeCost(rawCats[i - 1].nombre, entry.nombre, hasVersatil) : 0;
    pdTotales += pdNivel;
    pdMulticlase += costeCambio;

    categorias.push({
      nombre: entry.nombre,
      nivel: entry.nivel,
      pdNivel,
      costeCambio,
      arquetipo1: rec?.arquetipo1 ?? '',
      arquetipo2: rec?.arquetipo2 ?? '',
      arquetipo: rec?.arquetipo ?? '',
      limiteCombate: getCategoryNum(entry.nombre, 'Limite Combate') || 0.6,
      limiteMagia: getCategoryNum(entry.nombre, 'Limite Magia') || 0.5,
      limitePsi: getCategoryNum(entry.nombre, 'Limite Psi') || 0.5,
    });
  }

  const nivelTotal = categorias.reduce((s, c) => s + Math.max(0, c.nivel), 0);

  // Gnosis convertido a PDs (Principal!AB23)
  if (sheet.general.usarGnosisComoPD && sheet.general.gnosis > 0) {
    const gnosisPd = lookupApprox(CORE_TABLES.gnosis, (r) => r.gnosis, sheet.general.gnosis, CORE_TABLES.gnosis[0]).pds;
    pdTotales += gnosisPd;
  }

  // Pre-compute ACT base value from POD (PDs!W94 -> usado por ACT y MultReg)
  const actBaseFromPod =
    char.stats.POD.final === 0
      ? 0
      : lookupApprox(CORE_TABLES.valoresBase, (r) => r.stat, char.stats.POD.final, CORE_TABLES.valoresBase[0]).actBase;
  const actBaseTotal = actBaseFromPod + (opts.extraActBase ?? 0);

  // 2. Primarias (PDs!L25:AA42, L93:AA101, L111:AA112)
  const primarias: Record<string, PrimarySkillComputed> = {};
  let pdPrimariasCombate = 0;
  let pdPrimariasMagia = 0;
  let pdPrimariasPsi = 0;

  for (const def of PRIMARY_SKILL_DEFS) {
    const pdArr = (sheet.pdPrimarias[def.key] ?? []).slice(0, 5);
    while (pdArr.length < 5) pdArr.push(0);

    const costesPorCat = categorias.map((cat) => {
      if (def.key === 'CM') return 5; // PDs!L42 = 5 (5 PD -> 5 CM)
      if (def.key === 'NivelMagia') return 5; // PDs!L97 = 5 (5 PD -> 5 Nivel de Magia)
      if (def.key === 'MultReg') return getCategoryNum(cat.nombre, 'CosteACT') / 2; // PDs!L95 = L$94/2
      return getCategoryNum(cat.nombre, def.costColumn);
    });

    // Exact Excel V25..V112: SUM(TRUNC(PD_i / cost_i))
    let compradoUnits = 0;
    let totalPdSkill = 0;
    for (let i = 0; i < categorias.length; i++) {
      const pd = pdArr[i] ?? 0;
      const cost = costesPorCat[i] ?? 0;
      totalPdSkill += pd;
      if (cost > 0 && pd > 0) {
        compradoUnits += excelTrunc(pd / cost);
      }
    }
    const multUnit =
      def.key === 'ACT' || def.key === 'MultReg'
        ? actBaseTotal
        : (def.multiplierPerPdUnit ?? 1);
    const comprado = compradoUnits * multUnit;

    if (def.group === 'Combate' || def.group === 'Ki' || def.group === 'AcumKi') {
      pdPrimariasCombate += totalPdSkill;
    } else if (def.group === 'Místicas') {
      pdPrimariasMagia += totalPdSkill;
    } else {
      pdPrimariasPsi += totalPdSkill;
    }

    // Bono por característica (PDs!W25:W112)
    let bonoCarac = 0;
    switch (def.key) {
      case 'HA':
      case 'HP':
      case 'ProyMag':
      case 'ProyPsi':
        bonoCarac = char.stats.DES.bonus;
        break;
      case 'HE':
        bonoCarac = char.stats.AGI.bonus;
        break;
      case 'LlevarArmadura': {
        const usoArm =
          (hasAdv(sheet.ventajas, 'Uso de armadura (1)') ? 5 : 0) +
          (hasAdv(sheet.ventajas, 'Uso de armadura (2)') ? 10 : 0) +
          (hasAdv(sheet.ventajas, 'Uso de armadura (3)') ? 15 : 0);
        bonoCarac = char.stats.FUE.bonus + nivelTotal * usoArm; // PDs!W28
        break;
      }
      case 'KiAGI':
        bonoCarac = char.stats.AGI.final + Math.max(0, char.stats.AGI.final - 10); // PDs!W30
        break;
      case 'KiCON':
        bonoCarac = char.stats.CON.final + Math.max(0, char.stats.CON.final - 10);
        break;
      case 'KiDES':
        bonoCarac = char.stats.DES.final + Math.max(0, char.stats.DES.final - 10);
        break;
      case 'KiFUE':
        bonoCarac = char.stats.FUE.final + Math.max(0, char.stats.FUE.final - 10);
        break;
      case 'KiPOD':
        bonoCarac = char.stats.POD.final + Math.max(0, char.stats.POD.final - 10);
        break;
      case 'KiVOL':
        bonoCarac = char.stats.VOL.final + Math.max(0, char.stats.VOL.final - 10);
        break;
      case 'AcumAGI':
        bonoCarac = char.stats.AGI.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.AGI.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'AcumCON':
        bonoCarac = char.stats.CON.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.CON.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'AcumDES':
        bonoCarac = char.stats.DES.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.DES.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'AcumFUE':
        bonoCarac = char.stats.FUE.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.FUE.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'AcumPOD':
        bonoCarac = char.stats.POD.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.POD.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'AcumVOL':
        bonoCarac = char.stats.VOL.final === 0 ? 0 : lookupApprox(CORE_TABLES.acumulaciones, (r) => r.value, char.stats.VOL.final, CORE_TABLES.acumulaciones[0]).accum;
        break;
      case 'CM':
        bonoCarac =
          (opts.maestroMarcialBonusCM ?? 0) +
          (hasAdv(sheet.ventajas, 'Maestro marcial (1)') ? 40 : 0) +
          (hasAdv(sheet.ventajas, 'Maestro marcial (2)') ? 80 : 0) +
          (hasAdv(sheet.ventajas, 'Maestro marcial (3)') ? 120 : 0); // PDs!W42
        break;
      case 'Zeon': {
        const zRow =
          char.stats.POD.final === 0
            ? CORE_TABLES.valoresBase[0]
            : lookupApprox(CORE_TABLES.valoresBase, (r) => r.stat, char.stats.POD.final, CORE_TABLES.valoresBase[0]);
        // PDs!W93: + Nivel_Total * (50*NatMag1 + 100*NatMag2 + 150*NatMag3)
        const natMag =
          (hasAdv(sheet.ventajas, 'Naturaleza mágica (1)') ? 50 : 0) +
          (hasAdv(sheet.ventajas, 'Naturaleza mágica (2)') ? 100 : 0) +
          (hasAdv(sheet.ventajas, 'Naturaleza mágica (3)') ? 150 : 0);
        bonoCarac = zRow.pvZeon + nivelTotal * natMag;
        break;
      }
      case 'ACT': {
        bonoCarac = actBaseTotal; // PDs!W94
        break;
      }
      case 'MultReg': {
        // PDs!W95 = $AA$94 (ACT_final) + 10*(Metamagia!$R$59 + $X$63 + $X$48)
        let metaRegBonus = 0;
        if (sheet.misticos.usarMetamagia) {
          for (const token of sheet.misticos.metamagiaActiva) {
            const node = METAMAGIC_NODES.find(
              (n) => `${n.fila}_${n.col}` === token || normText(n.nombre) === normText(token),
            );
            if (node && normText(node.nombre) === normText('Regeneración zeónica avanzada')) {
              metaRegBonus += 10;
            }
          }
          metaRegBonus = Math.min(30, metaRegBonus);
        }
        bonoCarac = (primarias.ACT?.total ?? actBaseTotal) + metaRegBonus;
        break;
      }
      case 'NivelMagia':
        bonoCarac =
          char.stats.INT.final === 0
            ? 0
            : lookupApprox(
                [{ int: 1, nm: 0 }, { int: 6, nm: 10 }, { int: 7, nm: 20 }, { int: 8, nm: 30 }, { int: 9, nm: 40 }, { int: 10, nm: 50 }, { int: 11, nm: 75 }, { int: 12, nm: 100 }, { int: 13, nm: 125 }, { int: 14, nm: 150 }, { int: 15, nm: 175 }, { int: 16, nm: 200 }, { int: 17, nm: 225 }, { int: 18, nm: 250 }, { int: 19, nm: 275 }, { int: 20, nm: 300 }],
                (r) => r.int,
                char.stats.INT.final,
                { int: 1, nm: 0 },
              ).nm;
        break;
      case 'CV': {
        // PDs!X111: primer CV innato se gana a nivel 1, y luego cada Nv/CV niveles
        bonoCarac = 0;
        break;
      }
      case 'Controlar':
        bonoCarac = char.stats.VOL.bonus; // PDs!W99 = Bono_Vol
        break;
      case 'Convocar':
      case 'Atar':
      case 'Desconvocar':
        bonoCarac = char.stats.POD.bonus; // PDs!W98, W100, W101 = Bono_Pod
        break;
      default:
        bonoCarac = 0;
    }

    // Bono por categoría (PDs!X25:X112)
    let bonoCat = 0;
    if (def.key === 'CV') {
      // Exact Excel formula PDs!X111
      if (nivelTotal > 0) {
        let cvAcc = 0;
        const c0Lvl = categorias[0]?.nivel ?? 0;
        for (let i = 0; i < categorias.length; i++) {
          const c = categorias[i];
          if (!c || !c.nombre || c.nivel <= 0) continue;
          const per = getCategoryNum(c.nombre, 'Nv/CV');
          if (per <= 0) continue;
          if (i === 0 || (i === 1 && c0Lvl === 0)) {
            cvAcc += 1 + (c.nivel - 1) / per;
          } else {
            cvAcc += c.nivel / per;
          }
        }
        bonoCat = excelTrunc(cvAcc);
      }
    } else if (def.bonusColumn) {
      let extraSentido = 0;
      if (def.key === 'HA' && hasAdv(sheet.ventajas, 'Sentido del combate: Ataque')) extraSentido = 5 * nivelTotal;
      if (def.key === 'HP' && hasAdv(sheet.ventajas, 'Sentido del combate: Parada')) extraSentido = 5 * nivelTotal;
      if (def.key === 'HE' && hasAdv(sheet.ventajas, 'Sentido del combate: Esquiva')) extraSentido = 5 * nivelTotal;
      const rawCat = sumCategoryBonus(categorias, def.bonusColumn) + extraSentido;
      bonoCat = def.bonusCap !== undefined ? Math.min(def.bonusCap, rawCat) : rawCat;
    } else if (def.key === 'NivelMagia' && hasAdv(sheet.ventajas, 'Aprendizaje mágico gradual')) {
      bonoCat = 5 * nivelTotal; // PDs!X97
    }

    const bonoEsp = sheet.bonoEspPrimarias[def.key] ?? 0;

    // Final total matching Excel PDs!AA25..AA112
    let total = comprado + bonoCarac + bonoCat + bonoEsp;
    if (def.key === 'HA' || def.key === 'HP' || def.key === 'HE' || def.key === 'ProyMag' || def.key === 'ProyPsi') {
      total += modATA + (def.key === 'ProyMag' || def.key === 'ProyPsi' ? 0 : modFisico);
    } else if (def.key === 'Convocar' || def.key === 'Controlar' || def.key === 'Atar' || def.key === 'Desconvocar') {
      // PDs!AA98:AA101 (incluye asimetría original Devah/Nephilim Devah documentada en DECISIONS.md)
      total += modATA < 0 ? modATA : 0;
      if (sheet.general.raza === 'Devah') total += 10;
      if (
        sheet.general.nephilim === 'Nephilim Devah' &&
        (def.key === 'Convocar' || def.key === 'Desconvocar')
      ) {
        total += 10;
      }
    } else if (def.key === 'ACT') {
      total = Math.max(0, total + (modATA < 0 ? Math.min(0, excelTrunc(modATA / 2)) : 0)); // PDs!AA94
    } else if (def.key.startsWith('Acum')) {
      const ataPen = modATA < 0 ? Math.min(0, excelTrunc(modATA / 20)) : 0;
      total = Math.max(0, total + ataPen);
    }

    const items = [
      { label: 'Comprado con PD', value: comprado, source: `PDs!V${def.excelRow}` },
      ...(bonoCarac !== 0 ? [{ label: 'Base / Característica', value: bonoCarac, source: `PDs!W${def.excelRow}` }] : []),
      ...(bonoCat !== 0 ? [{ label: 'Bono de Categoría', value: bonoCat, source: `PDs!X${def.excelRow}` }] : []),
      ...(bonoEsp !== 0 ? [{ label: 'Bono Especial', value: bonoEsp, source: `PDs!Z${def.excelRow}` }] : []),
      ...((def.key === 'HA' || def.key === 'HP' || def.key === 'HE') && modATA !== 0
        ? [{ label: 'Modificador Toda Acción', value: modATA, source: 'Combate!AD15' }]
        : []),
      ...((def.key === 'HA' || def.key === 'HP' || def.key === 'HE') && modFisico !== 0
        ? [{ label: 'Modificador Físico / Armadura', value: modFisico, source: 'Combate!AF15' }]
        : []),
    ];

    primarias[def.key] = {
      key: def.key,
      label: def.label,
      group: def.group,
      costesPorCat,
      pdPorCat: pdArr,
      comprado,
      bonoCarac,
      bonoCat,
      bonoEsp,
      total,
      breakdown: { total, items, formulaRef: `PDs!AA${def.excelRow}` },
    };
  }

  // Tablas sobrenaturales (PDs!E102:E103 -> M104=SUM(M93:M103), E113 -> M120=SUM(M111:M119))
  const getSobrenatCost = (name: string): number => {
    const trimmed = name.trim();
    if (!trimmed) return 0;
    return CORE_TABLES.tablasSobrenat.find((t) => normText(t.nombre) === normText(trimmed))?.coste ?? 0;
  };
  const magicTableNames = new Set(
    [sheet.tablaSobrenatural1, sheet.tablaSobrenatural2].map((n) => normText(n)).filter(Boolean),
  );
  for (const tName of magicTableNames) {
    pdPrimariasMagia += getSobrenatCost(tName);
  }
  if (sheet.tablaSobrenaturalPsi.trim()) {
    pdPrimariasPsi += getSobrenatCost(sheet.tablaSobrenaturalPsi);
  }
  // PDs!M120 = SUM(M111:M119): Patrones Mentales (30/20/10 PD según Tablas!$D$1210:$R$1225)
  for (const pmName of sheet.psiquicos.patronesMentales) {
    const pmDef = PSYCHIC_DATA.patronesMentales.find((pm) => normText(pm.nombre) === normText(pmName));
    if (pmDef && pmDef.coste > 0) pdPrimariasPsi += pmDef.coste;
  }

  // Multiplos de vida (PDs!T188)
  const pdMultiplosVida = sheet.multiplosVidaComprados.reduce((acc, cnt, idx) => {
    const cat = categorias[idx];
    const cost = cat ? getCategoryNum(cat.nombre, 'CosteMultiploPV') : 0;
    return acc + cnt * cost;
  }, 0);

  const pdSecundarias = opts.pdSecundariasTotal ?? 0;
  const pdTablasYArtes = opts.pdTablasYArtesTotal ?? 0;
  const pdCriatura = Math.max(0, opts.pdCriaturaTotal ?? 0); // PDs!W20 / Principal!AJ10 + AJ40
  const pdGastadosTotal =
    pdMulticlase +
    pdPrimariasCombate +
    pdPrimariasMagia +
    pdPrimariasPsi +
    pdSecundarias +
    pdTablasYArtes +
    pdMultiplosVida +
    pdCriatura;
  const pdLibres = pdTotales - pdGastadosTotal;

  // 3. Validaciones de límites (PDs!Z29, límites por categoría)
  const haPd = (sheet.pdPrimarias['HA'] ?? []).reduce((a, b) => a + b, 0);
  const hpPd = (sheet.pdPrimarias['HP'] ?? []).reduce((a, b) => a + b, 0);
  const hePd = (sheet.pdPrimarias['HE'] ?? []).reduce((a, b) => a + b, 0);
  if (haPd + hpPd + hePd > pdTotales / 2) {
    warnings.push({
      id: 'limit-atk-def-50',
      severity: 'error',
      module: 'PDs',
      message: `Ataque + Defensa (${haPd + hpPd + hePd} PD) supera el 50 % de los PD totales (${pdTotales / 2}).`,
    });
  }
  if (
    (haPd === 0 && (hpPd > 0 || hePd > 0) && (hpPd > pdTotales / 4 || hePd > pdTotales / 4)) ||
    (hpPd === 0 && hePd === 0 && haPd > pdTotales / 4)
  ) {
    warnings.push({
      id: 'limit-atk-def-25',
      severity: 'warning',
      module: 'PDs',
      message: 'Exceso en Ataque o Defensa (> 25 % de los PD totales al invertir en una sola rama).',
    });
  }

  const maxHA = primarias.HA.total;
  const maxHD = Math.max(primarias.HP.total, primarias.HE.total);
  if (maxHA > maxHD + 50 || maxHD > maxHA + 50) {
    warnings.push({
      id: 'imbalance-ha-hd',
      severity: 'warning',
      module: 'PDs',
      message: `Desequilibrio Ataque/Defensa excesivo (HA ${maxHA} vs HD ${maxHD}; diferencia máx. 50).`,
    });
  }

  if (pdLibres < 0) {
    warnings.push({
      id: 'pd-exceeded',
      severity: 'error',
      module: 'PDs',
      message: `Exceso de PD gastados: te faltan ${Math.abs(pdLibres)} PD (${pdGastadosTotal}/${pdTotales}).`,
    });
  }

  // Last category primary limits check
  const lastCat = categorias[categorias.length - 1];
  const limites = {
    combate: lastCat ? Math.floor(pdTotales * lastCat.limiteCombate) : pdTotales,
    ataqueDefensa: Math.floor(pdTotales / 2),
    magia: lastCat ? Math.floor(pdTotales * lastCat.limiteMagia) : pdTotales,
    psi: lastCat ? Math.floor(pdTotales * lastCat.limitePsi) : pdTotales,
  };
  // PDs!V86: CM <= 10 % PD totales; PDs!V104: NivelMagia <= 10 % PD totales y ProyMag <= 50 % límite místico;
  // PDs!V120: ProyPsi <= 50 % límite psíquico.
  const cmPd = (sheet.pdPrimarias['CM'] ?? []).reduce((a, b) => a + b, 0);
  if (cmPd > pdTotales * 0.1) {
    warnings.push({
      id: 'limit-cm-10',
      severity: 'warning',
      module: 'PDs',
      message: `Exceso de PDs en Conocimiento Marcial (${cmPd} / ${Math.floor(pdTotales * 0.1)} PD; máx. 10 %).`,
    });
  }
  const nivelMagiaPd = (sheet.pdPrimarias['NivelMagia'] ?? []).reduce((a, b) => a + b, 0);
  if (nivelMagiaPd > pdTotales * 0.1) {
    warnings.push({
      id: 'limit-magic-level-10',
      severity: 'warning',
      module: 'PDs',
      message: `Exceso de PDs en Nivel de Magia (${nivelMagiaPd} / ${Math.floor(pdTotales * 0.1)} PD; máx. 10 %).`,
    });
  }
  const proyMagPd = (sheet.pdPrimarias['ProyMag'] ?? []).reduce((a, b) => a + b, 0);
  if (proyMagPd * 2 > limites.magia && limites.magia > 0) {
    warnings.push({
      id: 'limit-proy-mag-50',
      severity: 'warning',
      module: 'PDs',
      message: `Exceso en Proyección Mágica (${proyMagPd} PD; máx. 50 % del límite místico: ${Math.floor(limites.magia / 2)} PD).`,
    });
  }
  const proyPsiPd = (sheet.pdPrimarias['ProyPsi'] ?? []).reduce((a, b) => a + b, 0);
  if (proyPsiPd * 2 > limites.psi && limites.psi > 0) {
    warnings.push({
      id: 'limit-proy-psi-50',
      severity: 'warning',
      module: 'PDs',
      message: `Exceso en Proyección Psíquica (${proyPsiPd} PD; máx. 50 % del límite psíquico: ${Math.floor(limites.psi / 2)} PD).`,
    });
  }
  if (lastCat) {
    const maxComb = limites.combate;
    const maxMag = limites.magia;
    const maxPsi = limites.psi;
    if (pdPrimariasCombate + pdTablasYArtes > maxComb) {
      warnings.push({
        id: 'limit-combat-pct',
        severity: 'warning',
        module: 'PDs',
        message: `Límite de combate excedido: ${pdPrimariasCombate + pdTablasYArtes} / ${Math.floor(maxComb)} PD (${Math.round(lastCat.limiteCombate * 100)} %).`,
      });
    }
    if (pdPrimariasMagia > maxMag) {
      warnings.push({
        id: 'limit-magic-pct',
        severity: 'warning',
        module: 'PDs',
        message: `Límite sobrenatural excedido: ${pdPrimariasMagia} / ${Math.floor(maxMag)} PD (${Math.round(lastCat.limiteMagia * 100)} %).`,
      });
    }
    if (pdPrimariasPsi > maxPsi) {
      warnings.push({
        id: 'limit-psi-pct',
        severity: 'warning',
        module: 'PDs',
        message: `Límite psíquico excedido: ${pdPrimariasPsi} / ${Math.floor(maxPsi)} PD (${Math.round(lastCat.limitePsi * 100)} %).`,
      });
    }
  }

  // PDs!T194: Límite por Categoría excedido (K194>J194 || M194>L194 || ... || S194>R194)
  const pdPorCategoria: number[] = categorias.map(() => 0);
  if (categorias.length > 0) {
    const isWM = categorias.some((c) => normText(c.nombre) === 'maestro en armas');
    const isTaoCat = categorias.some((c) => normText(c.nombre) === 'tao');
    for (const def of PRIMARY_SKILL_DEFS) {
      const pdArr = (sheet.pdPrimarias[def.key] ?? []).slice(0, categorias.length);
      pdArr.forEach((pd, ci) => {
        pdPorCategoria[ci] += pd ?? 0;
      });
    }
    for (const vals of Object.values(sheet.pdSecundarias)) {
      vals.slice(0, categorias.length).forEach((pd, ci) => {
        pdPorCategoria[ci] += pd ?? 0;
      });
    }
    sheet.multiplosVidaComprados.slice(0, categorias.length).forEach((cnt, ci) => {
      const cost = getCategoryNum(categorias[ci].nombre, 'CosteMultiploPV');
      pdPorCategoria[ci] += cnt * cost;
    });
    for (const tw of sheet.combate.tablasArmas) {
      if (tw.pdPorCat && tw.pdPorCat.some((v) => v > 0)) {
        tw.pdPorCat.slice(0, categorias.length).forEach((pd, ci) => {
          pdPorCategoria[ci] += pd ?? 0;
        });
      } else {
        const def = CORE_TABLES.tablasArmas.find((x) => normText(x.nombre) === normText(tw.tabla));
        const ci = Math.max(0, Math.min(categorias.length - 1, tw.catIdx));
        if (def) pdPorCategoria[ci] += excelTrunc(def.coste * (isWM ? 0.5 : 1));
      }
    }
    for (const te of sheet.combate.tablasEstilo) {
      if (te.pdPorCat && te.pdPorCat.some((v) => v > 0)) {
        te.pdPorCat.slice(0, categorias.length).forEach((pd, ci) => {
          pdPorCategoria[ci] += pd ?? 0;
        });
      } else {
        const def = COMBAT_ARTS_DATA.tablasEstilo.find((x) => normText(x.nombre) === normText(te.nombre));
        const ci = Math.max(0, Math.min(categorias.length - 1, te.catIdx));
        if (def) pdPorCategoria[ci] += excelTrunc(def.coste * (isWM ? 0.5 : 1)) * Math.max(1, te.cantidad);
      }
    }
    for (const tName of magicTableNames) pdPorCategoria[0] += getSobrenatCost(tName);
    if (sheet.tablaSobrenaturalPsi.trim()) pdPorCategoria[0] += getSobrenatCost(sheet.tablaSobrenaturalPsi);
    for (const pmName of sheet.psiquicos.patronesMentales) {
      const pmDef = PSYCHIC_DATA.patronesMentales.find((pm) => normText(pm.nombre) === normText(pmName));
      if (pmDef && pmDef.coste > 0) pdPorCategoria[0] += pmDef.coste;
    }
    for (const arsName of sheet.combate.arsMagnus) {
      const ars = COMBAT_ARTS_DATA.arsMagnus.find((x) => normText(x.nombre) === normText(arsName));
      if (ars && ars.pd > 0) {
        const half = isWM || (isTaoCat && normText(ars.nombre) === 'kiai');
        pdPorCategoria[0] += excelTrunc(ars.pd * (half ? 0.5 : 1));
      }
    }
    pdPorCategoria[0] += pdCriatura; // PDs!K194 incluye +W20
    categorias.forEach((cat, ci) => {
      if (ci > 0) pdPorCategoria[ci] += cat.costeCambio;
      if (pdPorCategoria[ci] > cat.pdNivel) {
        warnings.push({
          id: `limit-cat-budget-${ci}`,
          severity: 'warning',
          module: 'PDs',
          message: `Límite por Categoría excedido en ${cat.nombre || `Categoría ${ci + 1}`}: ${pdPorCategoria[ci]} / ${cat.pdNivel} PD.`,
        });
      }
    });
  }

  return {
    categorias,
    nivelTotal,
    pdTotales,
    pdMulticlase,
    pdPrimariasCombate,
    pdPrimariasMagia,
    pdPrimariasPsi,
    pdAtaqueDefensa: haPd + hpPd + hePd,
    pdCM: cmPd,
    pdNivelMagia: nivelMagiaPd,
    pdProyMag: proyMagPd,
    pdProyPsi: proyPsiPd,
    pdPorCategoria,
    limites,
    pdSecundarias,
    pdTablasYArtes,
    pdMultiplosVida,
    pdGastadosTotal,
    pdLibres,
    primarias,
    maxHA,
    maxHD,
    warnings,
  };
}
