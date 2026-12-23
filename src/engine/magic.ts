/**
 * Motor de Magia, Vías, Metamagia, Convocación y Grimorios.
 * Referencias exactas: hojas `Místicos` y `Metamagia` de Ficha Anima v8.7.0.xlsm.
 */
import { MAGIC_DATA, METAMAGIC_NODES } from '@/data';
import { excelTrunc, hasAdv, lookupApprox, normText } from './helpers';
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

  // 4. Zeón y Regeneración Zeónica (Místicos!K18, I12, J12, J9)
  // PDs!Z94 y PDs!Z95 son los bonos Especiales de ACT y Múltiplo de regeneración (NO los comprados V94/V95)
  const zeonMax = (dev.primarias.Zeon?.total ?? 0) + misticos.bonoEspZeon;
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

  const regZeonBase =
    (multBase + multBase * recSupMult + misticos.bonoEspACT) * slowMult +
    espACT +
    espMultReg;
  const regZeonFinal = Math.max(0, regZeonBase - misticos.mantenimientosActivos);

  // 5. ACT y Magia Innata (Místicos!L12, L14)
  const actFinal = (dev.primarias.ACT?.total ?? 0) + misticos.bonoEspACT;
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
    breakdown: {
      zeonMax: {
        total: zeonMax,
        items: [
          ...dev.primarias.Zeon.breakdown.items,
          ...(misticos.bonoEspZeon !== 0 ? [{ label: 'Especial Místicos', value: misticos.bonoEspZeon }] : []),
        ],
        formulaRef: 'Místicos!K18 / PDs!AA93',
      },
      regZeon: {
        total: regZeonFinal,
        items: [
          { label: 'Regeneración base', value: regZeonBase, source: 'Místicos!I12' },
          ...(misticos.mantenimientosActivos !== 0
            ? [{ label: 'Mantenimientos activos', value: -misticos.mantenimientosActivos, source: 'Místicos!H61' }]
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
