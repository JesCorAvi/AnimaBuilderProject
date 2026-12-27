/**
 * Estados alterados y penalizadores en vivo de Modo Partida.
 * Valores exactos de Core Exxet:
 * - Tabla 43: Situaciones especiales de combate (pág. 089 / PDF p. 91)
 * - Capítulo 14: Estados y Accidentes (PDF pp. 232–233)
 * - Sobrepeso: Core Exxet pág. 62 (Tabla 26)
 */
import type { ComputedCharacter } from './computeCharacter';
import { computeEncumbrance } from './economy';
import type { CharacterSheet } from './types';

export interface StatusEffectDef {
  id: string;
  nombre: string;
  categoria: 'mental' | 'fisico' | 'sensorial' | 'combate';
  ataque: number;
  parada: number;
  esquiva: number;
  turno: number;
  accionFisica: number;
  afectaProyeccion: boolean;
  impideAccionesActivas: boolean;
  resumen: string;
  bookTheme: 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';
}

export const STATUS_EFFECT_DEFS: StatusEffectDef[] = [
  {
    id: 'miedo',
    nombre: 'Miedo',
    categoria: 'mental',
    ataque: -60,
    parada: -60,
    esquiva: -60,
    turno: 0,
    accionFisica: -60,
    afectaProyeccion: true,
    impideAccionesActivas: false,
    resumen: '-60 a toda acción que no sea huir.',
    bookTheme: 'psychic',
  },
  {
    id: 'terror',
    nombre: 'Terror',
    categoria: 'mental',
    ataque: -60,
    parada: -60,
    esquiva: -60,
    turno: 0,
    accionFisica: -60,
    afectaProyeccion: true,
    impideAccionesActivas: true,
    resumen: '-60 y obligado a huir o paralizado por aprehensión.',
    bookTheme: 'psychic',
  },
  {
    id: 'dolor',
    nombre: 'Dolor',
    categoria: 'fisico',
    ataque: -40,
    parada: -40,
    esquiva: -40,
    turno: 0,
    accionFisica: -40,
    afectaProyeccion: true,
    impideAccionesActivas: false,
    resumen: '-40 a toda acción.',
    bookTheme: 'core',
  },
  {
    id: 'dolor_extremo',
    nombre: 'Dolor extremo',
    categoria: 'fisico',
    ataque: -80,
    parada: -80,
    esquiva: -80,
    turno: 0,
    accionFisica: -80,
    afectaProyeccion: true,
    impideAccionesActivas: false,
    resumen: '-80 a toda acción.',
    bookTheme: 'core',
  },
  {
    id: 'paralisis_menor',
    nombre: 'Parálisis menor',
    categoria: 'fisico',
    ataque: -20,
    parada: -20,
    esquiva: -40,
    turno: -20,
    accionFisica: -40,
    afectaProyeccion: false,
    impideAccionesActivas: false,
    resumen: 'HA/HP -20, HE/Física -40, Turno -20.',
    bookTheme: 'dominus',
  },
  {
    id: 'paralisis_parcial',
    nombre: 'Parálisis parcial',
    categoria: 'fisico',
    ataque: -80,
    parada: -80,
    esquiva: -80,
    turno: -30,
    accionFisica: -60,
    afectaProyeccion: false,
    impideAccionesActivas: false,
    resumen: 'HA/HP/HE -80, Física -60, Turno -30.',
    bookTheme: 'dominus',
  },
  {
    id: 'paralisis_completa',
    nombre: 'Parálisis completa',
    categoria: 'fisico',
    ataque: -200,
    parada: -200,
    esquiva: -200,
    turno: -100,
    accionFisica: -200,
    afectaProyeccion: false,
    impideAccionesActivas: true,
    resumen: '-200 (sin acciones activas), Turno -100.',
    bookTheme: 'dominus',
  },
  {
    id: 'presa',
    nombre: 'Presa',
    categoria: 'combate',
    ataque: -20,
    parada: -20,
    esquiva: -40,
    turno: -20,
    accionFisica: -40,
    afectaProyeccion: false,
    impideAccionesActivas: false,
    resumen: 'Inmovilizado parcial: HA/HP -20, HE/Física -40, Turno -20.',
    bookTheme: 'dominus',
  },
  {
    id: 'ceguera_parcial',
    nombre: 'Ceguera parcial',
    categoria: 'sensorial',
    ataque: -30,
    parada: -30,
    esquiva: -15,
    turno: 0,
    accionFisica: -30,
    afectaProyeccion: true,
    impideAccionesActivas: false,
    resumen: 'HA/HP/Física/Proy. -30, HE -15.',
    bookTheme: 'arcana',
  },
  {
    id: 'ceguera_absoluta',
    nombre: 'Ceguera absoluta',
    categoria: 'sensorial',
    ataque: -100,
    parada: -80,
    esquiva: -80,
    turno: 0,
    accionFisica: -90,
    afectaProyeccion: true,
    impideAccionesActivas: false,
    resumen: 'HA -100, HP/HE -80, Física/Proy. -90.',
    bookTheme: 'arcana',
  },
  {
    id: 'derribado',
    nombre: 'Derribado',
    categoria: 'combate',
    ataque: -30,
    parada: -30,
    esquiva: -30,
    turno: -10,
    accionFisica: -30,
    afectaProyeccion: false,
    impideAccionesActivas: false,
    resumen: 'HA/HP/HE/Física -30, Turno -10.',
    bookTheme: 'core',
  },
  {
    id: 'sorpresa',
    nombre: 'Sorpresa',
    categoria: 'combate',
    ataque: 0,
    parada: -90,
    esquiva: -90,
    turno: 0,
    accionFisica: -90,
    afectaProyeccion: false,
    impideAccionesActivas: true,
    resumen: 'HP/HE/Física -90 y sin acciones activas.',
    bookTheme: 'core',
  },
  {
    id: 'sangrado',
    nombre: 'Sangrado',
    categoria: 'fisico',
    ataque: 0,
    parada: 0,
    esquiva: 0,
    turno: 0,
    accionFisica: 0,
    afectaProyeccion: false,
    impideAccionesActivas: false,
    resumen: 'Pierde PV al final de cada asalto hasta taponar la herida.',
    bookTheme: 'core',
  },
];

export const STATUS_EFFECT_MAP: Record<string, StatusEffectDef> = Object.fromEntries(
  STATUS_EFFECT_DEFS.map((d) => [d.id, d]),
);

export interface LiveSessionModifiers {
  activeEffects: StatusEffectDef[];
  turnoDelta: number;
  ataqueDelta: number;
  paradaDelta: number;
  esquivaDelta: number;
  secundariasDelta: number;
  proyeccionDelta: number;
  movimientoDelta: number;
  globalPenalty: number;
  bleedPerRound: number;
  impideAccionesActivas: boolean;
  encumbranceStatus: 'normal' | 'sobrepeso' | 'exceso';
  encumbranceNote: string;
}

export function computeLiveSessionModifiers(
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): LiveSessionModifiers {
  const ids = sheet.partida.estadosActivos ?? [];
  const activeEffects = ids
    .map((id) => STATUS_EFFECT_MAP[id])
    .filter((d): d is StatusEffectDef => Boolean(d));

  const globalPenalty = Number(sheet.partida.penalizadorGlobal ?? 0) || 0;
  const bleedPerRound = activeEffects.some((e) => e.id === 'sangrado')
    ? Math.max(0, Number(sheet.partida.sangradoPorAsalto ?? 0) || 0)
    : 0;

  let turnoDelta = 0;
  let ataqueDelta = globalPenalty;
  let paradaDelta = globalPenalty;
  let esquivaDelta = globalPenalty;
  let secundariasDelta = globalPenalty;
  let proyeccionDelta = globalPenalty;
  let impideAccionesActivas = false;

  for (const eff of activeEffects) {
    turnoDelta += eff.turno;
    ataqueDelta += eff.ataque;
    paradaDelta += eff.parada;
    esquivaDelta += eff.esquiva;
    secundariasDelta += eff.accionFisica;
    if (eff.afectaProyeccion) {
      proyeccionDelta += eff.id === 'ceguera_absoluta' ? eff.accionFisica : eff.ataque;
    }
    if (eff.impideAccionesActivas) {
      impideAccionesActivas = true;
    }
  }

  const enc = computeEncumbrance(sheet.inventario, computed.char.pesoNatural, computed.char.cargaMaxima);

  return {
    activeEffects,
    turnoDelta,
    ataqueDelta,
    paradaDelta,
    esquivaDelta,
    secundariasDelta,
    proyeccionDelta,
    movimientoDelta: enc.movimientoDelta,
    globalPenalty,
    bleedPerRound,
    impideAccionesActivas,
    encumbranceStatus: enc.status,
    encumbranceNote: enc.note,
  };
}
