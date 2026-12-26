/**
 * Motor de Magia, Vías, Metamagia, Convocación y Grimorios.
 * Referencias exactas: hojas `Místicos` y `Metamagia` de Ficha Anima v8.7.0.xlsm.
 */
import { MAGIC_DATA, METAMAGIC_NODES } from '@/data';
import { excelRoundUp, excelTrunc, hasAdv, lookupApprox, normText } from './helpers';
import type { DevelopmentResult } from './development';
import type { CharacterSheet, StatBreakdown, ValidationWarning } from './types';

export interface MagicPathComputed {
  via: string;
  subvia: string;
  tipo: string;
  zeonInvertido: number;
  multiplicadorOpuesta: number;
  nivelVia: number;
  conjurosLibreAcceso: number;
}

export interface MetamagicEffectsSummary {
  regZeonSpheres: number;
  regZeonBonus: number;
  proyDeterminadaSpheres: number;
  proyDeterminadaUnlocked: Array<{ dif: number; label: string; zeon: number }>;
  conjuroEspLimits: number[];
  activeCounts: Record<string, number>;
}

const PROY_DET_TIERS: Array<{ dif: number; label: string; zeon: number }> = [
  { dif: 120, label: 'Difícil', zeon: 10 },
  { dif: 140, label: 'Muy Difícil', zeon: 20 },
  { dif: 180, label: 'Absurdo', zeon: 40 },
  { dif: 240, label: 'Casi Imposible', zeon: 60 },
  { dif: 280, label: 'Imposible', zeon: 80 },
  { dif: 320, label: 'Inhumano', zeon: 100 },
  { dif: 440, label: 'Zen', zeon: 200 },
];

/**
 * Resuelve los efectos numéricos y de desbloqueo de las esferas de Metamagia activas.
 * Referencias exactas del Excel:
 * - `PDs!W95`: `+$AA$94 + 10*(Metamagia!$R$59 + Metamagia!$X$63 + Metamagia!$X$48)` (Reg. zeónica avanzada)
 * - `Místicos!M67:M73`: `Proyección mágica determinada` (7 esferas)
 * - `Personalización!AE55:AE61`: `Conjuro especializado Nv 30/30/50/60/60/70/80` (7 esferas)
 */
export function getMetamagicEffects(sheet: CharacterSheet): MetamagicEffectsSummary {
  const activeCounts: Record<string, number> = {};
  const conjuroEspLimits: number[] = [];

  if (sheet.misticos.usarMetamagia) {
    for (const token of sheet.misticos.metamagiaActiva) {
      const node = METAMAGIC_NODES.find(
        (n) => `${n.fila}_${n.col}` === token || normText(n.nombre) === normText(token),
      );
      if (!node) continue;
      const key = normText(node.nombre);
      activeCounts[key] = (activeCounts[key] ?? 0) + 1;
      const mEsp = /conjuro especializado nv\s*(\d+)/i.exec(node.nombre);
      if (mEsp) {
        conjuroEspLimits.push(Number(mEsp[1]));
      }
    }
  }

  conjuroEspLimits.sort((a, b) => a - b);
  const regZeonSpheres = Math.min(3, activeCounts[normText('Regeneración zeónica avanzada')] ?? 0);
  const proyDeterminadaSpheres = Math.min(7, activeCounts[normText('Proyección mágica determinada')] ?? 0);

  return {
    regZeonSpheres,
    regZeonBonus: regZeonSpheres * 10,
    proyDeterminadaSpheres,
    proyDeterminadaUnlocked: PROY_DET_TIERS.slice(0, proyDeterminadaSpheres),
    conjuroEspLimits,
    activeCounts,
  };
}

export interface MagicResult {
  nivelMagiaMax: number;
  nivelMagiaMetamagia: number;
  nivelMagiaVias: number;
  nivelMagiaConjuros: number;
  nivelMagiaUsado: number;
  zeonMax: number;
  regZeonBase: number;
  regZeonFinal: number;
  actFinal: number;
  magiaInnata: number;
  proyMagOfensiva: number;
  proyMagDefensiva: number;
  convocar: number;
  controlar: number;
  atar: number;
  desconvocar: number;
  vias: MagicPathComputed[];
  cupoConjurosLA: number;
  conjurosLAUsados: number;
  metamagicEffects: MetamagicEffectsSummary;
  breakdown: {
    zeonMax: StatBreakdown;
    regZeon: StatBreakdown;
    nivelMagiaUsado: StatBreakdown;
  };
  warnings: ValidationWarning[];
}

export function computeMagic(sheet: CharacterSheet, dev: DevelopmentResult): MagicResult {
  const { misticos } = sheet;
  const warnings: ValidationWarning[] = [];

  // 1. Metamagia (Metamagia!T37) — soporta tanto nodeId `"fila_col"` como nombre legado
  const metamagicEffects = getMetamagicEffects(sheet);
  let nivelMagiaMetamagia = 0;
  if (misticos.usarMetamagia) {
    for (const token of misticos.metamagiaActiva) {
      const node = METAMAGIC_NODES.find(
        (n) => `${n.fila}_${n.col}` === token || normText(n.nombre) === normText(token),
      );
      if (node) nivelMagiaMetamagia += node.costeNivel;
    }
  }

  // 2. Vías de Magia y Subvías (Místicos!H15:I25)
  const selectedViaNames = misticos.vias.map((v) => v.via).filter(Boolean);
  const vias: MagicPathComputed[] = misticos.vias.map((entry) => {
    const viaDef = MAGIC_DATA.vias.find((v) => normText(v.nombre) === normText(entry.via));
    const isOpposed =
      viaDef?.opuestas.some((op) => selectedViaNames.some((sv) => normText(sv) === normText(op))) ?? false;
    const mult = isOpposed ? 2 : 1; // En Anima aprender una vía opuesta duplica el coste si se marca (Excel K1089:K1099 = 1 por defecto, configurable)
    const nivelVia = Math.min(100, excelTrunc(entry.zeonInvertido / (viaDef ? 1 : 1)));
    const laRow = lookupApprox(
      MAGIC_DATA.numConjurosLA,
      (r) => r.nivelVia,
      nivelVia,
      MAGIC_DATA.numConjurosLA[0],
    );
    const rawLA =
      nivelVia > 3 ? (viaDef?.tipo === 'Mayor' ? laRow.viaMayor : laRow.viaMenor) : 0;
    const subPenalty = entry.subvia ? excelTrunc((nivelVia + 6) / 10) : 0;
    return {
      via: entry.via,
      subvia: entry.subvia,
      tipo: viaDef?.tipo ?? 'Mayor',
      zeonInvertido: entry.zeonInvertido,
      multiplicadorOpuesta: mult,
      nivelVia,
      conjurosLibreAcceso: Math.max(0, rawLA - subPenalty),
    };
  });

  if (misticos.teorema === 'Shamanica' && vias.some((v) => normText(v.via) === 'nigromancia')) {
    warnings.push({
      id: 'shamanica-nigro',
      severity: 'error',
      module: 'Místicos',
      message: 'Vía cerrada a Shamanica: no se permite Nigromancia.',
    });
  }

  // 3. Nivel de Magia (Místicos!C12, E12, V12:V50)
  const nivelMagiaMax = dev.primarias.NivelMagia?.total ?? 0;
  const nivelMagiaVias = vias.reduce((s, v) => s + v.zeonInvertido, 0);
  const nivelMagiaConjuros = misticos.conjurosVia.reduce((s, spName) => {
    const sp = MAGIC_DATA.conjuros.find((c) => normText(c.nombre) === normText(spName));
    if (!sp) return s;
    const cRow = lookupApprox(MAGIC_DATA.costeConjuros, (r) => r.nivelConjuro, sp.nivel, MAGIC_DATA.costeConjuros[0]);
    return s + cRow.coste;
  }, 0);
  const nivelMagiaUsado = nivelMagiaVias + nivelMagiaMetamagia + nivelMagiaConjuros;

  if (nivelMagiaUsado > nivelMagiaMax) {
    warnings.push({
      id: 'magic-level-exceeded',
      severity: 'error',
      module: 'Místicos',
      message: `Exceso de Nivel de Magia: usado ${nivelMagiaUsado} / disponible ${nivelMagiaMax}.`,
    });
  }

  // 4. Zeón y Regeneración Zeónica (Místicos!K18, I12, J12, J9, H61)
  // PDs!Z94 y PDs!Z95 son los bonos Especiales de ACT y Múltiplo de regeneración (NO los comprados V94/V95)
  const contenedorZeon = misticos.contenedorZeon ?? 0;
  const amplificadorZeon = misticos.amplificadorZeon ?? 0;
  const zeonMax = (dev.primarias.Zeon?.total ?? 0) + contenedorZeon + misticos.bonoEspZeon;
  const multRegTotal = dev.primarias.MultReg?.total ?? 0;
  const espACT = dev.primarias.ACT?.bonoEsp ?? 0;
  const espMultReg = dev.primarias.MultReg?.bonoEsp ?? 0;
  const multBase = multRegTotal - espACT - espMultReg;

  const recSupMult =
    (hasAdv(sheet.ventajas, 'Rec. superior de magia (1)') ? 1 : 0) +
    (hasAdv(sheet.ventajas, 'Rec. superior de magia (2)') ? 2 : 0) +
    (hasAdv(sheet.ventajas, 'Rec. superior de magia (3)') ? 3 : 0);
  const slowMult = hasAdv(sheet.desventajas, 'Magia estanca')
    ? 0
    : hasAdv(sheet.desventajas, 'Lenta recuperación de magia')
      ? 0.5
      : 1;

  // Místicos!I12: (multBase + multBase*recSupMult + L21) * slowMult + Z94 + Z95
  const regZeonBase =
    (multBase + multBase * recSupMult + amplificadorZeon) * slowMult +
    espACT +
    espMultReg;
  // Místicos!H61: SUM(H33:H60) + IF(Sheele!O5="No", 0, Sheele!I5), donde I5 = ROUNDUP(IF(Nv=0,5,10*Nv)/2, 0)
  const activeSpellsSum = (misticos.conjurosActivos ?? []).reduce(
    (s, c) => s + Math.max(0, c.zeonDiario),
    0,
  );
  const sheeleMaint =
    sheet.sheele.vinculada === 'No'
      ? 0
      : excelRoundUp((dev.nivelTotal === 0 ? 5 : 10 * dev.nivelTotal) / 2);
  const totalMant =
    misticos.mantenimientosActivos > 0
      ? Math.max(misticos.mantenimientosActivos, activeSpellsSum + sheeleMaint)
      : activeSpellsSum + sheeleMaint;
  const regZeonFinal = regZeonBase - totalMant;

  // 5. ACT y Magia Innata (Místicos!L12, L14)
  const actFinal = (dev.primarias.ACT?.total ?? 0) + amplificadorZeon + misticos.bonoEspACT;
  const magiaInnata = lookupApprox(
    MAGIC_DATA.magiaInnata,
    (r) => r.act,
    actFinal,
    MAGIC_DATA.magiaInnata[0],
  ).potencial;

  // 6. Proyección Mágica Of./Def. (Místicos!P12, Q12)
  const proyBase = dev.primarias.ProyMag?.total ?? 0;
  const proyComprado = dev.primarias.ProyMag?.comprado ?? 0;
  const useAtkTable =
    sheet.tablaSobrenatural1 === 'Proyección Mágica como ataque' ||
    sheet.tablaSobrenatural2 === 'Proyección Mágica como ataque';
  const useDefTable =
    sheet.tablaSobrenatural1 === 'Proyección Mágica como defensa' ||
    sheet.tablaSobrenatural2 === 'Proyección Mágica como defensa';

  const proyMagOfensiva = useAtkTable
    ? (dev.primarias.HA?.comprado ?? 0) + proyBase - proyComprado
    : proyBase + misticos.desequilibrioOfensivo;
  const proyMagDefensiva = useDefTable
    ? Math.max(dev.primarias.HP?.comprado ?? 0, dev.primarias.HE?.comprado ?? 0) + proyBase - proyComprado
    : proyBase - misticos.desequilibrioOfensivo;

  // 7. Convocación (Místicos!M26:M29)
  const convocar = (dev.primarias.Convocar?.total ?? 0) + misticos.bonoEspConvocar;
  const controlar = (dev.primarias.Controlar?.total ?? 0) + misticos.bonoEspControlar;
  const atar = (dev.primarias.Atar?.total ?? 0) + misticos.bonoEspAtar;
  const desconvocar = (dev.primarias.Desconvocar?.total ?? 0) + misticos.bonoEspDesconvocar;

  const cupoConjurosLA = hasAdv(sheet.desventajas, 'Lazo existencial')
    ? 0
    : vias.reduce((s, v) => s + v.conjurosLibreAcceso, 0);
  const conjurosLAUsados = misticos.conjurosLibreAcceso.length;

  return {
    nivelMagiaMax,
    nivelMagiaMetamagia,
    nivelMagiaVias,
    nivelMagiaConjuros,
    nivelMagiaUsado,
    zeonMax,
    regZeonBase,
    regZeonFinal,
    actFinal,
    magiaInnata,
    proyMagOfensiva,
    proyMagDefensiva,
    convocar,
    controlar,
    atar,
    desconvocar,
    vias,
    cupoConjurosLA,
    conjurosLAUsados,
    metamagicEffects,
    breakdown: {
      zeonMax: {
        total: zeonMax,
        items: [
          ...dev.primarias.Zeon.breakdown.items,
          ...(contenedorZeon !== 0 ? [{ label: 'Contenedor de Zeón', value: contenedorZeon, source: 'Místicos!L20' }] : []),
          ...(misticos.bonoEspZeon !== 0 ? [{ label: 'Especial Místicos', value: misticos.bonoEspZeon }] : []),
        ],
        formulaRef: 'Místicos!K18 / PDs!AA93',
      },
      regZeon: {
        total: regZeonFinal,
        items: [
          { label: 'Regeneración base', value: regZeonBase, source: 'Místicos!I12' },
          ...(amplificadorZeon !== 0 ? [{ label: 'Amplificador / Bono ACT', value: amplificadorZeon, source: 'Místicos!L21' }] : []),
          ...(sheeleMaint !== 0 ? [{ label: 'Mantenimiento Sheele', value: -sheeleMaint, source: 'Sheele!I5' }] : []),
          ...(totalMant - sheeleMaint > 0
            ? [{ label: 'Mantenimientos activos', value: -(totalMant - sheeleMaint), source: 'Místicos!H61' }]
            : []),
        ],
        formulaRef: 'Místicos!I12 / J12',
      },
      nivelMagiaUsado: {
        total: nivelMagiaUsado,
        items: [
          { label: 'Invertido en vías', value: nivelMagiaVias, source: 'Místicos!G15:G25' },
          { label: 'Metamagia', value: nivelMagiaMetamagia, source: 'Metamagia!T37' },
          { label: 'Conjuros sueltos / extra', value: nivelMagiaConjuros, source: 'Místicos!H26' },
        ],
        formulaRef: 'Místicos!E12',
      },
    },
    warnings,
  };
}
