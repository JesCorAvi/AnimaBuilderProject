/**
 * Motor de Poderes Psíquicos, CV, Potencial Psíquico y Patrones Mentales.
 * Referencias exactas: hoja `Psíquicos` y `Tablas psiquica` de Ficha Anima v8.7.0.xlsm.
 */
import { PSYCHIC_DATA } from '@/data';
import { excelTrunc, lookupApprox, normText } from './helpers';
import type { DevelopmentResult } from './development';
import type { CharacterSheet, StatBreakdown, ValidationWarning } from './types';

export interface PsychicResult {
  cvFinal: number;
  cvEnDisciplinas: number;
  cvEnPoderes: number;
  cvEnMejorasPoderes: number;
  cvEnPotencial: number;
  cvEnInnatos: number;
  cvGastados: number;
  cvLibres: number;
  potencialPsi: number;
  fatigaExtraPotencial: number;
  proyPsiOfensiva: number;
  proyPsiDefensiva: number;
  disciplinas: string[];
  poderes: Array<{
    nombre: string;
    disciplina: string;
    nivel: number;
    cvBonus: number;
    bonusFinal: number;
  }>;
  patronesMentales: Array<{
    nombre: string;
    coste: number;
    opuesto: string;
    penalizador: string;
    bonos: string;
  }>;
  breakdown: {
    potencialPsi: StatBreakdown;
    cvLibres: StatBreakdown;
  };
  warnings: ValidationWarning[];
}

export function computePsychic(
  sheet: CharacterSheet,
  dev: DevelopmentResult,
  opts: {
    volFinal: number;
    modATA: number;
  },
): PsychicResult {
  const { psiquicos } = sheet;
  const warnings: ValidationWarning[] = [];

  // 1. CV total y gastos (Psíquicos!C12, E12, F15..F20)
  const cvFinal = dev.primarias.CV?.total ?? 0;
  const cvEnDisciplinas = psiquicos.disciplinas.length;
  const cvEnPoderes = psiquicos.poderes.length;
  const cvEnMejorasPoderes = psiquicos.poderes.reduce((s, p) => s + Math.max(0, p.cvBonus), 0);
  const cvEnPotencial = psiquicos.cvPotencial;
  const cvEnInnatos = psiquicos.cvInnatos * 2; // Psíquicos!F19 = 2 * M13

  const cvGastados = cvEnDisciplinas + cvEnPoderes + cvEnMejorasPoderes + cvEnPotencial + cvEnInnatos;
  const cvLibres = cvFinal - cvGastados;

  if (cvLibres < 0) {
    warnings.push({
      id: 'cv-exceeded',
      severity: 'error',
      module: 'Psíquicos',
      message: `Exceso de CV: gastados ${cvGastados} / disponibles ${cvFinal}.`,
    });
  }

  // 2. Potencial Psíquico (Psíquicos!H11) y Cristal Psi (Psíquicos!J13 / K11)
  const potVol =
    opts.volFinal === 0
      ? 0
      : lookupApprox(PSYCHIC_DATA.potencialPorVol, (r) => r.vol, opts.volFinal, PSYCHIC_DATA.potencialPorVol[0]).potencial;
  const potCV =
    psiquicos.cvPotencial === 0
      ? 0
      : lookupApprox(PSYCHIC_DATA.potencialPorCV, (r) => r.cvs, psiquicos.cvPotencial, PSYCHIC_DATA.potencialPorCV[0]).bonusPotPsi;
  const cristalPsi = Math.max(0, psiquicos.cristalPsi ?? 0);
  const fatigaExtraPotencial = excelTrunc(cristalPsi / 5); // Psíquicos!K11 = TRUNC(J13/5, 0)
  const ataPen = Math.min(0, opts.modATA);
  const potencialPsi = potVol + potCV + cristalPsi + ataPen;

  // 3. Proyección Psíquica (Psíquicos!P12, Q12)
  const proyBase = dev.primarias.ProyPsi?.total ?? 0;
  const proyComprado = dev.primarias.ProyPsi?.comprado ?? 0;
  const useCombTable = sheet.tablaSobrenaturalPsi === 'Tabla de Proyección Psíquica';
  const proyPsiOfensiva = useCombTable ? proyBase - proyComprado + (dev.primarias.HA?.comprado ?? 0) : proyBase;
  const proyPsiDefensiva = useCombTable
    ? proyBase - proyComprado + Math.max(dev.primarias.HP?.comprado ?? 0, dev.primarias.HE?.comprado ?? 0)
    : proyBase;

  // 4. Poderes (Psíquicos!AB11:AB63 y Core Exxet p.214: siempre +10/CV, tope +100;
  // Calibre aplica al gasto temporal de Proyección Psíquica, Psíquicos!K18 / Core Exxet p.23).
  const poderes = psiquicos.poderes.map((p) => {
    const def = PSYCHIC_DATA.poderes.find((d) => normText(d.nombre) === normText(p.nombre));
    return {
      nombre: p.nombre,
      disciplina: def?.disciplina ?? '',
      nivel: def?.nivel ?? 1,
      cvBonus: p.cvBonus,
      bonusFinal: Math.min(100, Math.max(0, p.cvBonus) * 10),
    };
  });

  // 5. Patrones Mentales
  const patronesMentales = psiquicos.patronesMentales.map((name) => {
    const def = PSYCHIC_DATA.patronesMentales.find((pm) => normText(pm.nombre) === normText(name));
    return {
      nombre: name,
      coste: def?.coste ?? 0,
      opuesto: def?.opuesto ?? '',
      penalizador: def?.penalizador ?? '',
      bonos: def?.bonos ?? '',
    };
  });

  if (psiquicos.innatosActivos.length > psiquicos.cvInnatos) {
    warnings.push({
      id: 'psi-innatos-excess',
      severity: 'error',
      module: 'Psíquicos',
      message: `Exceso de innatos activos (${psiquicos.innatosActivos.length} / ${psiquicos.cvInnatos}).`,
    });
  }

  return {
    cvFinal,
    cvEnDisciplinas,
    cvEnPoderes,
    cvEnMejorasPoderes,
    cvEnPotencial,
    cvEnInnatos,
    cvGastados,
    cvLibres,
    potencialPsi,
    fatigaExtraPotencial,
    proyPsiOfensiva,
    proyPsiDefensiva,
    disciplinas: psiquicos.disciplinas,
    poderes,
    patronesMentales,
    breakdown: {
      potencialPsi: {
        total: potencialPsi,
        items: [
          { label: `Base VOL (${opts.volFinal})`, value: potVol, source: 'Tabla_PotPsi' },
          ...(potCV !== 0 ? [{ label: `CV invertidos (${psiquicos.cvPotencial})`, value: potCV, source: 'Tabla_PotPsitporCV' }] : []),
          ...(cristalPsi !== 0 ? [{ label: 'Cristal Psi', value: cristalPsi, source: 'Psíquicos!J13' }] : []),
          ...(ataPen !== 0 ? [{ label: 'Pen. Toda Acción', value: ataPen, source: 'Psíquicos!H11' }] : []),
        ],
        formulaRef: 'Psíquicos!H11',
      },
      cvLibres: {
        total: cvLibres,
        items: [
          { label: 'CV totales', value: cvFinal, source: 'PDs!AA111' },
          { label: 'Disciplinas', value: -cvEnDisciplinas, source: 'Psíquicos!F15' },
          { label: 'Poderes', value: -cvEnPoderes, source: 'Psíquicos!F16' },
          { label: 'Mejoras (+potencia)', value: -cvEnMejorasPoderes, source: 'Psíquicos!F17' },
          { label: 'Potencial psíquico', value: -cvEnPotencial, source: 'Psíquicos!F18' },
          { label: 'Innatos (×2 CV)', value: -cvEnInnatos, source: 'Psíquicos!F19' },
        ],
        formulaRef: 'Psíquicos!F20',
      },
    },
    warnings,
  };
}
