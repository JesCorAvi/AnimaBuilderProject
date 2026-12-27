/**
 * Constructor guiado de Creación de Seres / Invocaciones (Core Exxet Cap. 26, Tabla 85).
 * Usa los catálogos validados de `src/data/creatures.json` (198 esenciales y 494 poderes).
 * 100 % puro, determinista y desacoplado de React/DOM.
 */
import { CORE_TABLES, CREATURES_DATA } from '@/data';
import { z } from 'zod';
import type { BestiaryEntry, BestiaryLoreEntry } from './bestiary';
import { lookupApprox } from './helpers';

export const CreatureDraftSchema = z.object({
  id: z.string().optional(),
  nombre: z.string().trim().min(1).default('Nueva Criatura'),
  subtitulo: z.string().default('Ser Creado'),
  tipoCriatura: z.enum(['Natural', 'Entre mundos', 'Ánima']).default('Entre mundos'),
  gnosis: z.number().int().min(0).max(50).default(20),
  nivel: z.number().int().min(0).max(20).default(3),
  categoria: z.string().default('Guerrero'),
  tamanoMod: z.number().int().min(-5).max(5).default(0),
  usarAcumulacion: z.boolean().default(false),
  pvMultiplos: z.number().int().min(0).max(40).default(0),
  pdEnPVAcum: z.number().int().min(0).max(5000).default(0),
  stats: z.object({
    AGI: z.number().int().min(1).max(20).default(6),
    DES: z.number().int().min(1).max(20).default(6),
    CON: z.number().int().min(1).max(20).default(8),
    FUE: z.number().int().min(1).max(20).default(8),
    INT: z.number().int().min(1).max(20).default(5),
    PER: z.number().int().min(1).max(20).default(6),
    POD: z.number().int().min(1).max(20).default(7),
    VOL: z.number().int().min(1).max(20).default(6),
  }),
  ha: z.number().int().min(0).max(500).default(100),
  hd: z.number().int().min(0).max(500).default(90),
  hdTipo: z.enum(['HE', 'HP', 'Acumulación']).default('HE'),
  danoTexto: z.string().default(''),
  taExtra: z.number().int().min(0).max(20).default(0),
  esenciales: z.array(z.string()).default([]),
  poderes: z.array(z.string()).default([]),
  descripcion: z.string().default(''),
  modusOperandi: z.string().default(''),
});
export type CreatureDraft = z.infer<typeof CreatureDraftSchema>;

export interface CreatureEvaluation {
  tamanoValor: number;
  tamanoCategoria: string;
  turnoBase: number;
  turnoEstimado: number;
  movimientoTipo: number;
  multAcum: number;
  armaduraNatural: number;
  atFisico: number;
  armaNatural: number;
  pvBase: number;
  pvTotal: number;
  resistencias: { RF: number; RE: number; RV: number; RM: number; RP: number };
  pdPresupuesto: number;
  pdEsenciales: number;
  pdPoderes: number;
  pdPV: number;
  pdGastados: number;
  pdRestantes: number;
  gnosisViolations: Array<{ nombre: string; tipo: 'esencial' | 'poder'; gnosisReq: number; coste: number }>;
  statLimitWarnings: string[];
}

function getStatBonusSimple(val: number): number {
  const row = CORE_TABLES.bonoStats.find((r) => r.value === val);
  return row ? row.bonus : 0;
}

export function getPdBudgetForLevel(nivel: number): number {
  if (nivel <= 0) return 400;
  return 500 + nivel * 100;
}

export function evaluateCreatureDraft(draft: CreatureDraft): CreatureEvaluation {
  const tamanoBase = draft.stats.FUE + draft.stats.CON;
  const tamanoValor = Math.max(1, tamanoBase + draft.tamanoMod);
  const tRow = lookupApprox(
    CORE_TABLES.creacionSeres,
    (r) => r.fuePlusCon,
    tamanoValor,
    CORE_TABLES.creacionSeres[3],
  );

  const agiBonus = getStatBonusSimple(draft.stats.AGI);
  const desBonus = getStatBonusSimple(draft.stats.DES);
  const conBonus = getStatBonusSimple(draft.stats.CON);
  const podBonus = getStatBonusSimple(draft.stats.POD);
  const volBonus = getStatBonusSimple(draft.stats.VOL);

  const presencia = 25 + draft.nivel * 5;
  const resistencias = {
    RF: Math.max(0, presencia + conBonus),
    RE: Math.max(0, presencia + conBonus),
    RV: Math.max(0, presencia + conBonus),
    RM: Math.max(0, presencia + podBonus),
    RP: Math.max(0, presencia + volBonus),
  };

  const pvBase = Math.max(20, 20 + draft.stats.CON * 10 + conBonus);
  const pvMultBonus = draft.usarAcumulacion ? draft.pdEnPVAcum * tRow.multAcum : draft.pvMultiplos * Math.max(5, draft.stats.CON);
  const pvTotal = pvBase + pvMultBonus;

  const essentialByName = new Map(CREATURES_DATA.habilidadesEsenciales.map((h) => [h.nombre, h]));
  const powerByName = new Map(CREATURES_DATA.poderesCriatura.map((p) => [p.nombre, p]));

  let pdEsenciales = 0;
  let pdPoderes = 0;
  const gnosisViolations: CreatureEvaluation['gnosisViolations'] = [];

  for (const name of draft.esenciales) {
    const def = essentialByName.get(name);
    if (!def) continue;
    pdEsenciales += def.coste;
    if (def.gnosis > draft.gnosis) {
      gnosisViolations.push({ nombre: name, tipo: 'esencial', gnosisReq: def.gnosis, coste: def.coste });
    }
  }

  for (const name of draft.poderes) {
    const def = powerByName.get(name);
    if (!def) continue;
    pdPoderes += def.coste;
    if (def.gnosis > draft.gnosis) {
      gnosisViolations.push({ nombre: name, tipo: 'poder', gnosisReq: def.gnosis, coste: def.coste });
    }
  }

  const pdPV = draft.usarAcumulacion ? draft.pdEnPVAcum : draft.pvMultiplos * 20;
  const pdPresupuesto = getPdBudgetForLevel(draft.nivel);
  const pdGastados = pdEsenciales + pdPoderes + pdPV;
  const pdRestantes = pdPresupuesto - pdGastados;

  const statLimitWarnings: string[] = [];
  for (const [k, v] of Object.entries(draft.stats)) {
    if (v > 10) {
      statLimitWarnings.push(
        `${k} ${v} supera 10: requiere una Habilidad Esencial de características sobrehumanas/divinas (Core p. 304).`,
      );
    }
  }

  return {
    tamanoValor,
    tamanoCategoria: tRow.tamano,
    turnoBase: tRow.turnoBase,
    turnoEstimado: tRow.turnoBase + agiBonus + desBonus,
    movimientoTipo: Math.max(1, draft.stats.AGI + tRow.tipoMovimiento),
    multAcum: tRow.multAcum,
    armaduraNatural: Math.max(0, tRow.armadura + draft.taExtra),
    atFisico: tRow.atFisico,
    armaNatural: tRow.armaNatural,
    pvBase,
    pvTotal,
    resistencias,
    pdPresupuesto,
    pdEsenciales,
    pdPoderes,
    pdPV,
    pdGastados,
    pdRestantes,
    gnosisViolations,
    statLimitWarnings,
  };
}

export function creatureDraftToBestiary(draft: CreatureDraft): {
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
} {
  const ev = evaluateCreatureDraft(draft);
  const id = draft.id || `hb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const dmgText = draft.danoTexto.trim() || `${ev.armaNatural} Arma natural (FIL)`;
  const entry: BestiaryEntry = {
    id,
    nombre: draft.nombre.trim() || 'Nueva Criatura',
    subtitulo: draft.subtitulo.trim() || 'Ser propio',
    seccion: 'seres_extra',
    subseccion: 'Creación propia',
    fuente: 'Creación propia',
    pagina: 1,
    nivel: draft.nivel,
    categoria: draft.categoria,
    categoriaOriginal: draft.categoria,
    tipoCriatura: draft.tipoCriatura,
    gnosis: draft.gnosis,
    claseTexto: `${draft.tipoCriatura} ${draft.gnosis}`,
    pv: ev.pvTotal,
    pvTexto: draft.usarAcumulacion
      ? `${ev.pvTotal.toLocaleString('es-ES')} Acumulación`
      : ev.pvTotal.toLocaleString('es-ES'),
    acumulacionDano: draft.usarAcumulacion,
    stats: { ...draft.stats },
    resistencias: { ...ev.resistencias },
    turno: ev.turnoEstimado,
    turnoTexto: `${ev.turnoEstimado} Natural`,
    ha: draft.ha,
    haTexto: `${draft.ha} Arma natural`,
    hd: draft.hdTipo === 'Acumulación' ? null : draft.hd,
    hdTipo: draft.hdTipo === 'Acumulación' ? 'Acumulación' : draft.hdTipo,
    hdTexto: draft.hdTipo === 'Acumulación' ? 'Acumulación' : `${draft.hd} ${draft.hdTipo === 'HE' ? 'Esquiva' : 'Parada'}`,
    armasTexto: '',
    danoTexto: dmgText,
    taTexto: ev.armaduraNatural > 0 ? `Natural ${ev.armaduraNatural}` : 'Ninguna',
    magia: null,
    psiquicos: null,
    ki: null,
    habilidadesEsenciales: [...draft.esenciales],
    poderes: [...draft.poderes],
    especial: '',
    tamanoTexto: `${ev.tamanoValor} ${ev.tamanoCategoria}`,
    regeneracionTexto: String(Math.max(1, Math.min(20, Math.floor(draft.stats.CON / 2)))),
    movimientoTexto: String(ev.movimientoTipo),
    cansancioTexto: draft.esenciales.some((e) => e.toLowerCase().includes('incansable'))
      ? 'Incansable'
      : String(draft.stats.CON),
    habilidadesSecundarias: [],
    notaMecanica: `Creada con constructor de seres (PD ${ev.pdGastados}/${ev.pdPresupuesto}, Gnosis ${draft.gnosis}).`,
    formatoOrigen: 'completo',
  };
  const lore: BestiaryLoreEntry | null =
    draft.descripcion.trim() || draft.modusOperandi.trim()
      ? {
          descripcion: draft.descripcion.trim(),
          modusOperandi: draft.modusOperandi.trim(),
          habilidades: [],
        }
      : null;
  return { entry, lore };
}
