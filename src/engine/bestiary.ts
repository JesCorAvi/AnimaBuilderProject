/**
 * Esquema Zod y constructor determinista de fichas para el Bestiario oficial
 * (Core Exxet, Los que Caminaron con Nosotros, Complemento Web Vol. 1, Gaïa Vol. I y II).
 *
 * 100 % puro, determinista y desacoplado de React/DOM.
 */
import { z } from 'zod';
import { computeCharacter } from './computeCharacter';
import { createBlankCharacter } from './presets';
import { DEFAULT_PERSONALIZACION, STAT_KEYS, type CharacterSheet, type ResistanceKey } from './types';

export const BestiarySectionIdSchema = z.enum([
  'seres_core',
  'seres_lqc',
  'seres_web',
  'arquetipos_core',
  'arquetipos_gaia1',
  'arquetipos_gaia2',
  'animales',
]);
export type BestiarySectionId = z.infer<typeof BestiarySectionIdSchema>;

export interface BestiarySectionMeta {
  id: BestiarySectionId;
  label: string;
  shortLabel: string;
  description: string;
  bookTheme: 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';
  expectedCount: number;
}

export const BESTIARY_SECTIONS: BestiarySectionMeta[] = [
  {
    id: 'seres_core',
    label: 'Criaturas y Elementales',
    shortLabel: 'Criaturas',
    description: 'Criaturas sobrenaturales, elementales, constructos, no muertos y dragones.',
    bookTheme: 'core',
    expectedCount: 20,
  },
  {
    id: 'seres_lqc',
    label: 'Entidades Superiores',
    shortLabel: 'Entidades',
    description: 'Entidades mayores, demonios, espíritus, golems y aberraciones.',
    bookTheme: 'arcana',
    expectedCount: 99,
  },
  {
    id: 'seres_web',
    label: 'Seres Raros',
    shortLabel: 'Seres Raros',
    description: 'Criaturas adicionales poco frecuentes y espíritus singulares.',
    bookTheme: 'dominus',
    expectedCount: 4,
  },
  {
    id: 'arquetipos_core',
    label: 'Arquetipos Comunes',
    shortLabel: 'Comunes',
    description: 'Arquetipos básicos de plebe, maleantes, soldados, guerreros y místicos.',
    bookTheme: 'core',
    expectedCount: 41,
  },
  {
    id: 'arquetipos_gaia1',
    label: 'Arquetipos del Viejo Continente',
    shortLabel: 'Viejo Continente',
    description: 'Arquetipos genéricos regionales del Viejo Continente y Oriente.',
    bookTheme: 'elan',
    expectedCount: 80,
  },
  {
    id: 'arquetipos_gaia2',
    label: 'Arquetipos de Tierras Lejanas',
    shortLabel: 'Tierras Lejanas',
    description: 'Arquetipos genéricos de regiones lejanas e interregnos.',
    bookTheme: 'psychic',
    expectedCount: 44,
  },
  {
    id: 'animales',
    label: 'Animales',
    shortLabel: 'Animales',
    description: 'Fauna natural, monturas, depredadores y bestias prehistóricas.',
    bookTheme: 'elan',
    expectedCount: 33,
  },
];

const SUBSECTION_DISPLAY_MAP: Record<string, string> = {
  'Core Exxet': 'Fauna doméstica y común',
  'Gaïa Vol. I': 'Fauna salvaje y antigua',
  'Gaïa Vol. II · Manterra': 'Manterra',
  'Gaïa Vol. II · Corinia': 'Corinia',
  'Gaïa Vol. II · Pristina': 'Pristina',
};

export function formatBestiarySubsection(sub: string): string {
  return SUBSECTION_DISPLAY_MAP[sub] ?? sub;
}

export function formatBestiaryNote(note: string): string {
  return note.replace(/en el libro/gi, 'en el bloque base');
}

export const BestiarySkillSchema = z.object({
  nombre: z.string(),
  nombreOriginal: z.string(),
  valor: z.number(),
  nota: z.string().default(''),
});

export const BestiaryMagicSchema = z.object({
  act: z.number().nullable(),
  actTexto: z.string().default(''),
  zeon: z.number().nullable(),
  proyeccionMagica: z.number().nullable(),
  proyeccionMagicaTexto: z.string().default(''),
  nivelMagiaTexto: z.string().default(''),
  convocatoria: z.record(z.string(), z.number()).default({}),
});

export const BestiaryPsychicSchema = z.object({
  potencialTexto: z.string().default(''),
  cvLibresTexto: z.string().default(''),
  disciplinasTexto: z.string().default(''),
  innatosTexto: z.string().default(''),
  proyeccionPsiquica: z.number().nullable(),
  proyeccionPsiquicaTexto: z.string().default(''),
});

export const BestiaryKiSchema = z.object({
  kiTexto: z.string().default(''),
  acumulacionesTexto: z.string().default(''),
  habilidadesTexto: z.string().default(''),
  tecnicasTexto: z.string().default(''),
});

export const BestiaryEntrySchema = z.object({
  id: z.string(),
  nombre: z.string(),
  subtitulo: z.string().default(''),
  seccion: BestiarySectionIdSchema,
  subseccion: z.string().default(''),
  fuente: z.string(),
  pagina: z.number().int().positive(),
  nivel: z.number().int().min(0),
  categoria: z.string(),
  categoriaOriginal: z.string().default(''),
  tipoCriatura: z.string().default('Natural'),
  gnosis: z.number().int().min(0).default(10),
  claseTexto: z.string().default(''),
  pv: z.number().int().min(0),
  pvTexto: z.string().default(''),
  acumulacionDano: z.boolean().default(false),
  stats: z.object({
    AGI: z.number().int().min(0).max(20).nullable(),
    DES: z.number().int().min(0).max(20).nullable(),
    CON: z.number().int().min(0).max(20).nullable(),
    FUE: z.number().int().min(0).max(20).nullable(),
    INT: z.number().int().min(0).max(20).nullable(),
    PER: z.number().int().min(0).max(20).nullable(),
    POD: z.number().int().min(0).max(20).nullable(),
    VOL: z.number().int().min(0).max(20).nullable(),
  }),
  resistencias: z.object({
    RF: z.number().int().min(0),
    RE: z.number().int().min(0),
    RV: z.number().int().min(0),
    RM: z.number().int().min(0),
    RP: z.number().int().min(0),
  }),
  turno: z.number().int().nullable(),
  turnoTexto: z.string().default(''),
  ha: z.number().int().nullable(),
  haTexto: z.string().default(''),
  hd: z.number().int().nullable(),
  hdTipo: z.string().default(''),
  hdTexto: z.string().default(''),
  armasTexto: z.string().default(''),
  danoTexto: z.string().default(''),
  taTexto: z.string().default(''),
  magia: BestiaryMagicSchema.nullable().default(null),
  psiquicos: BestiaryPsychicSchema.nullable().default(null),
  ki: BestiaryKiSchema.nullable().default(null),
  habilidadesEsenciales: z.array(z.string()).default([]),
  poderes: z.array(z.string()).default([]),
  especial: z.string().default(''),
  tamanoTexto: z.string().default(''),
  regeneracionTexto: z.string().default(''),
  movimientoTexto: z.string().default(''),
  cansancioTexto: z.string().default(''),
  habilidadesSecundarias: z.array(BestiarySkillSchema).default([]),
  notaMecanica: z.string().default(''),
  formatoOrigen: z.enum(['compacto', 'completo']).default('completo'),
});

export type BestiaryEntry = z.infer<typeof BestiaryEntrySchema>;

function parsePrimaryDamageAndCrit(danoTexto: string): {
  damage: number;
  crit: string;
} {
  const mDmg = danoTexto.match(/\d+/);
  const damage = mDmg ? Number.parseInt(mDmg[0], 10) : 0;
  const upper = danoTexto.toUpperCase();
  const crits = ['FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE'];
  const crit = crits.find((c) => new RegExp(`\\b${c}\\b`).test(upper)) ?? 'CON';
  return { damage, crit };
}

function parsePrimaryWeaponName(entry: BestiaryEntry): string {
  if (entry.armasTexto && !/^(no|ninguna|ninguno)$/i.test(entry.armasTexto.trim())) {
    return entry.armasTexto.split(/[,;/]/)[0].trim().slice(0, 48);
  }
  if (entry.danoTexto && !/^ninguno$/i.test(entry.danoTexto.trim())) {
    const cleaned = entry.danoTexto
      .replace(/^\d+\s*/, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/\b(FIL|CON|PEN|CAL|ELE|FRI|ENE)\b/gi, '')
      .split(/[,;+]/)[0]
      .trim();
    if (cleaned) return cleaned.slice(0, 48);
  }
  if (entry.haTexto && !/^ninguna$/i.test(entry.haTexto.trim())) {
    const cleaned = entry.haTexto.replace(/^\d+\s*/, '').split(/[,;+]/)[0].trim();
    if (cleaned) return cleaned.slice(0, 48);
  }
  return '';
}

function parseArmorTA(taTexto: string): {
  FIL: number;
  CON: number;
  PEN: number;
  CAL: number;
  ELE: number;
  FRI: number;
  ENE: number;
} | null {
  const t = taTexto.trim();
  if (!t || /^(no|na|ninguna|ninguno)$/i.test(t)) return null;
  const single = t.match(/^(?:natural\s*)?(\d+)\b/i) ?? t.match(/\b(\d+)\s*$/);
  const specific: Partial<Record<'FIL' | 'CON' | 'PEN' | 'CAL' | 'ELE' | 'FRI' | 'ENE', number>> = {};
  const map: Array<['FIL' | 'CON' | 'PEN' | 'CAL' | 'ELE' | 'FRI' | 'ENE', RegExp]> = [
    ['FIL', /\bFil\s+(\d+)/i],
    ['CON', /\bCon\s+(\d+)/i],
    ['PEN', /\bPen\s+(\d+)/i],
    ['CAL', /\bCal\s+(\d+)/i],
    ['ELE', /\bEle\s+(\d+)/i],
    ['FRI', /\bFri\s+(\d+)/i],
    ['ENE', /\bEne\s+(\d+)/i],
  ];
  for (const [k, re] of map) {
    const m = t.match(re);
    if (m) specific[k] = Number.parseInt(m[1], 10);
  }
  if (Object.keys(specific).length > 0) {
    return {
      FIL: specific.FIL ?? 0,
      CON: specific.CON ?? 0,
      PEN: specific.PEN ?? 0,
      CAL: specific.CAL ?? 0,
      ELE: specific.ELE ?? 0,
      FRI: specific.FRI ?? 0,
      ENE: specific.ENE ?? 0,
    };
  }
  if (single) {
    const v = Number.parseInt(single[1], 10);
    return { FIL: v, CON: v, PEN: v, CAL: v, ELE: v, FRI: v, ENE: 0 };
  }
  return null;
}

function buildSummaryLines(entry: BestiaryEntry): string {
  const parts: string[] = [];
  const secLabel = BESTIARY_SECTIONS.find((s) => s.id === entry.seccion)?.label ?? 'Bestiario';
  const cleanSub = formatBestiarySubsection(entry.subseccion);
  if (entry.subtitulo) parts.push(entry.subtitulo);
  parts.push(`Categoría de compendio: ${secLabel}${cleanSub ? ` (${cleanSub})` : ''}.`);
  if (entry.claseTexto) parts.push(`Clase: ${entry.claseTexto}.`);
  if (entry.pvTexto) parts.push(`PV oficiales: ${entry.pvTexto}.`);
  if (entry.turnoTexto) parts.push(`Turno oficial: ${entry.turnoTexto}.`);
  if (entry.haTexto) parts.push(`Ataque oficial: ${entry.haTexto}.`);
  if (entry.hdTexto) parts.push(`Defensa oficial: ${entry.hdTexto}.`);
  if (entry.danoTexto) parts.push(`Daño oficial: ${entry.danoTexto}.`);
  if (entry.taTexto) parts.push(`TA oficial: ${entry.taTexto}.`);
  if (entry.armasTexto) parts.push(`Equipo/Armas: ${entry.armasTexto}.`);
  if (entry.tamanoTexto || entry.regeneracionTexto || entry.movimientoTexto || entry.cansancioTexto) {
    const meta = [
      entry.tamanoTexto ? `Tamaño ${entry.tamanoTexto}` : '',
      entry.regeneracionTexto ? `Regen ${entry.regeneracionTexto}` : '',
      entry.movimientoTexto ? `Mov ${entry.movimientoTexto}` : '',
      entry.cansancioTexto ? `Cansancio ${entry.cansancioTexto}` : '',
    ].filter(Boolean);
    parts.push(meta.join(' · ') + '.');
  }
  if (entry.habilidadesEsenciales.length > 0) {
    parts.push(`Habilidades esenciales: ${entry.habilidadesEsenciales.join(', ')}.`);
  }
  if (entry.poderes.length > 0) {
    parts.push(`Poderes: ${entry.poderes.join(', ')}.`);
  }
  if (entry.especial) parts.push(`Especial: ${entry.especial}.`);
  if (entry.magia) {
    const mp = [
      entry.magia.zeon !== null ? `Zeon ${entry.magia.zeon}` : '',
      entry.magia.actTexto ? `ACT ${entry.magia.actTexto}` : '',
      entry.magia.proyeccionMagicaTexto ? `PM ${entry.magia.proyeccionMagicaTexto}` : '',
      entry.magia.nivelMagiaTexto ? `Nivel de magia: ${entry.magia.nivelMagiaTexto}` : '',
    ].filter(Boolean);
    if (mp.length > 0) parts.push(`Magia: ${mp.join(' · ')}.`);
  }
  if (entry.psiquicos) {
    const pp = [
      entry.psiquicos.potencialTexto ? `Potencial ${entry.psiquicos.potencialTexto}` : '',
      entry.psiquicos.cvLibresTexto ? `CV Libres ${entry.psiquicos.cvLibresTexto}` : '',
      entry.psiquicos.disciplinasTexto ? `Disciplinas: ${entry.psiquicos.disciplinasTexto}` : '',
      entry.psiquicos.innatosTexto ? `Innatos: ${entry.psiquicos.innatosTexto}` : '',
      entry.psiquicos.proyeccionPsiquicaTexto ? `Proy. Psíquica ${entry.psiquicos.proyeccionPsiquicaTexto}` : '',
    ].filter(Boolean);
    if (pp.length > 0) parts.push(`Psíquicos: ${pp.join(' · ')}.`);
  }
  if (entry.ki) {
    const kp = [
      entry.ki.kiTexto ? `Ki ${entry.ki.kiTexto}` : '',
      entry.ki.acumulacionesTexto ? `Acumulaciones ${entry.ki.acumulacionesTexto}` : '',
      entry.ki.habilidadesTexto ? `Habilidades Ki: ${entry.ki.habilidadesTexto}` : '',
      entry.ki.tecnicasTexto ? `Técnicas: ${entry.ki.tecnicasTexto}` : '',
    ].filter(Boolean);
    if (kp.length > 0) parts.push(`Ki: ${kp.join(' · ')}.`);
  }
  if (entry.notaMecanica) parts.push(`Nota: ${formatBestiaryNote(entry.notaMecanica)}`);
  return parts.join('\n');
}

/**
 * Construye una `CharacterSheet` completa y determinista a partir de cualquier
 * entrada del Bestiario. Calibra los bonos especiales en 2 pasadas para que
 * `computeCharacter(sheet)` y el `.xlsm` exportado coincidan exactamente con
 * las cifras del bloque estadístico oficial del PDF.
 */
export function buildBestiaryCharacterSheet(entry: BestiaryEntry): CharacterSheet {
  const sheet = createBlankCharacter();
  const isArchetype =
    entry.seccion === 'arquetipos_core' ||
    entry.seccion === 'arquetipos_gaia1' ||
    entry.seccion === 'arquetipos_gaia2';

  sheet.general.nombre = entry.nombre;
  sheet.general.raza = 'Humano';
  sheet.general.region = '';
  sheet.general.claseSocial = '';
  sheet.general.aplicarRaicesCulturales = 'No';
  sheet.general.gnosis = entry.gnosis;
  sheet.general.tipoCriatura = isArchetype ? 'Natural' : entry.tipoCriatura || 'Natural';
  sheet.general.idiomas = isArchetype ? ['Latín'] : [];
  const secLabel = BESTIARY_SECTIONS.find((s) => s.id === entry.seccion)?.label ?? 'Bestiario';
  const cleanSub = formatBestiarySubsection(entry.subseccion);
  sheet.general.particularidades = buildSummaryLines(entry);
  sheet.general.historia = `Ficha del compendio · ${secLabel}${cleanSub ? ` (${cleanSub})` : ''}. Estadísticas calibradas según el bloque de referencia.`;
  sheet.general.titulos = entry.subtitulo || (isArchetype ? cleanSub : entry.claseTexto);

  sheet.categorias = [{ nombre: entry.categoria, nivel: entry.nivel }];
  sheet.usarCosteCaracteristicas = false;
  sheet.sinAjusteRaza = true;
  sheet.sinAjusteLegados = true;
  sheet.sinAjusteArtefactos = true;
  sheet.sinAjustePDs = true;
  sheet.permitirOmitirRequisitos = true;

  for (const st of STAT_KEYS) {
    const val = entry.stats[st];
    sheet.stats[st] = { base: val === null ? 0 : Math.min(20, Math.max(0, val)), mod: 0 };
  }

  // Registrar habilidades esenciales y poderes como entradas personalizadas (coste 0 PD)
  // para que queden documentadas en la ficha sin alterar el gasto de PD ni duplicar efectos.
  sheet.personalizacion = {
    ...DEFAULT_PERSONALIZACION,
    habEsencialesPers: entry.habilidadesEsenciales.map((nombre) => ({
      nombre,
      gnosis: 0,
      pds: 0,
    })),
    poderesCriaturaPers: entry.poderes.map((nombre) => ({
      nombre,
      gnosis: 0,
      pds: 0,
    })),
  };

  // Arma principal personalizada (sin alterar turno/HA/HD base para preservar la calibración exacta)
  const weaponName = parsePrimaryWeaponName(entry);
  if (weaponName && entry.danoTexto && !/^ninguno$/i.test(entry.danoTexto.trim())) {
    const { damage, crit } = parsePrimaryDamageAndCrit(entry.danoTexto);
    const customWId = `bestiary-w-${entry.id}`;
    sheet.combate.armasPersonalizadas = [
      {
        id: customWId,
        nombre: weaponName,
        dano: damage,
        turno: 0,
        fueReq: 0,
        fueReq2M: 0,
        critico1: crit,
        critico2: '-',
        tipologia1: isArchetype ? 'Espada' : 'Sin armas',
        tipologia2: '-',
        entereza: 10,
        rotura: 0,
        presencia: 25,
        bonusParada: 0,
        bonusEsquiva: 0,
        especial: entry.danoTexto,
        conocida: true,
      },
    ];
    sheet.combate.armas = [
      {
        id: `eq-${customWId}`,
        nombre: weaponName,
        manos: 'A una mano',
        calidad: 0,
        tamano: 'Normal',
        conocidaOverride: 'Conocida',
        manoTorpe: false,
        bonoEspecialTurno: 0,
        bonoEspecialHA: 0,
        bonoEspecialHD: 0,
        bonoEspecialDano: 0,
        slotExcel: 1,
      },
    ];
  }

  // Armadura personalizada / TA natural sin penalizadores extra (ya reflejados en el bloque oficial)
  const parsedTA = parseArmorTA(entry.taTexto);
  if (parsedTA) {
    const armorName = entry.taTexto.trim().slice(0, 48);
    sheet.combate.armadurasPersonalizadas = [
      {
        id: `bestiary-a-${entry.id}`,
        nombre: armorName,
        clase: /natural|piel|escamas|cuerpo/i.test(entry.taTexto) ? 'Natural' : 'Blanda',
        localizacion: 'Completa',
        requerimiento: 0,
        penNatural: 0,
        restMovimiento: 0,
        entereza: 10,
        presencia: 25,
        ta: parsedTA,
      },
    ];
    sheet.combate.armaduras = [
      {
        id: `eq-bestiary-a-${entry.id}`,
        nombre: armorName,
        calidad: 0,
      },
    ];
  }

  // Pasada 1: calcular base para calibrar diferencias exactas frente al bloque oficial del PDF
  const baseComputed = computeCharacter(sheet);

  sheet.bonoEspecialVida = entry.pv - baseComputed.char.pv.total;

  if (entry.turno !== null) {
    sheet.bonoEspecialTurno = entry.turno - baseComputed.char.turnoNatural.total;
  }

  const resKeys: ResistanceKey[] = ['RF', 'RE', 'RV', 'RM', 'RP'];
  for (const rk of resKeys) {
    sheet.bonoEspecialResistencias[rk] =
      entry.resistencias[rk] - baseComputed.char.resistencias[rk].total;
  }

  // Habilidades primarias
  const setPrimTarget = (key: string, target: number | null | undefined) => {
    if (target === null || target === undefined) return;
    const baseVal = baseComputed.dev.primarias[key]?.total ?? 0;
    const delta = target - baseVal;
    if (delta !== 0) {
      sheet.bonoEspPrimarias[key] = delta;
    }
  };

  setPrimTarget('HA', entry.ha);
  if (entry.hdTipo === 'HP') setPrimTarget('HP', entry.hd);
  else if (entry.hdTipo === 'HE') setPrimTarget('HE', entry.hd);

  if (entry.magia) {
    setPrimTarget('Zeon', entry.magia.zeon);
    setPrimTarget('ACT', entry.magia.act);
    setPrimTarget('ProyMag', entry.magia.proyeccionMagica);
    if (entry.magia.convocatoria.convocar !== undefined) {
      setPrimTarget('Convocar', entry.magia.convocatoria.convocar);
    }
    if (entry.magia.convocatoria.dominar !== undefined) {
      setPrimTarget('Controlar', entry.magia.convocatoria.dominar);
    }
    if (entry.magia.convocatoria.atar !== undefined) {
      setPrimTarget('Atar', entry.magia.convocatoria.atar);
    }
    if (entry.magia.convocatoria.desconvocar !== undefined) {
      setPrimTarget('Desconvocar', entry.magia.convocatoria.desconvocar);
    }
  }

  if (entry.psiquicos) {
    setPrimTarget('ProyPsi', entry.psiquicos.proyeccionPsiquica);
  }

  // Activar Detección/Ocultación del Ki si el bloque oficial lista esas puntuaciones
  if (entry.habilidadesSecundarias.some((s) => s.nombre === 'Detección Ki')) {
    if (!sheet.ki.habilidadesActivas.includes('Detección del Ki')) {
      sheet.ki.habilidadesActivas.push('Detección del Ki');
    }
  }
  if (entry.habilidadesSecundarias.some((s) => s.nombre === 'Ocultación Ki')) {
    if (!sheet.ki.habilidadesActivas.includes('Ocultación del Ki')) {
      sheet.ki.habilidadesActivas.push('Ocultación del Ki');
    }
  }

  // Habilidades secundarias (primero calibrar secundarias estándar; luego Detección/Ocultación Ki en pasada 2)
  for (const sk of entry.habilidadesSecundarias) {
    if (sk.nombre === 'Detección Ki' || sk.nombre === 'Ocultación Ki') continue;
    const found = baseComputed.secondary.skills.find((s) => s.nombre === sk.nombre);
    if (found) {
      const delta = sk.valor - found.totalSinEquipo;
      if (delta !== 0) {
        sheet.bonoEspSecundarias[sk.nombre] = delta;
      }
    }
  }

  const hasDetKi = entry.habilidadesSecundarias.some((s) => s.nombre === 'Detección Ki');
  const hasOcuKi = entry.habilidadesSecundarias.some((s) => s.nombre === 'Ocultación Ki');
  if (hasDetKi || hasOcuKi) {
    const pass2 = computeCharacter(sheet);
    for (const sk of entry.habilidadesSecundarias) {
      if (sk.nombre === 'Detección Ki') {
        sheet.ki.espDeteccionKi = sk.valor - (pass2.ki.deteccionKi ?? 0);
      } else if (sk.nombre === 'Ocultación Ki') {
        sheet.ki.espOcultacionKi = sk.valor - (pass2.ki.ocultacionKi ?? 0);
      }
    }
  }

  // Regeneración numérica cuando esté claramente definida
  const regenMatch = entry.regeneracionTexto.match(/^\d+/);
  if (regenMatch) {
    const targetRegen = Number.parseInt(regenMatch[0], 10);
    const baseRegen = baseComputed.char.regeneracion.total;
    if (targetRegen !== baseRegen && targetRegen <= 20) {
      sheet.bonoEspecialRegen = targetRegen - baseRegen;
    }
  }

  return sheet;
}
