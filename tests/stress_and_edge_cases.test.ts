/**
 * Fase B — Batería agresiva de Fuzzing y Casos Extremos para intentar romper
 * el motor de reglas (cero NaN, cero Infinity, cero excepciones no controladas).
 */
import { describe, expect, it } from 'vitest';
import { CATEGORIES_DATA, EQUIPMENT_DATA, RACES } from '@/data';
import {
  computeCharacter,
  createBlankCharacter,
  evaluateKiTechnique,
  STAT_KEYS,
  type StatKey,
} from '@/engine';

function checkFiniteTree(val: unknown, path = 'root'): void {
  if (typeof val === 'number') {
    expect(Number.isNaN(val), `NaN en ${path}`).toBe(false);
    expect(Number.isFinite(val), `Infinity en ${path}`).toBe(true);
    return;
  }
  if (Array.isArray(val)) {
    val.forEach((v, i) => checkFiniteTree(v, `${path}[${i}]`));
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (k === 'breakdown' || k === 'warnings') continue;
      checkFiniteTree(v, `${path}.${k}`);
    }
  }
}

describe('Fuzzing y Casos Extremos del Motor de Reglas', () => {
  it('recorre las 21 razas y Nephilims sin NaN, Infinity ni excepciones', () => {
    const baseRaces = RACES.filter((r) => !r.esNephilim);
    const nephilims = RACES.filter((r) => r.esNephilim);

    for (const race of baseRaces) {
      const pj = createBlankCharacter({
        general: { ...createBlankCharacter().general, raza: race.nombre },
        categorias: [{ nombre: 'Guerrero', nivel: 5 }],
      });
      const res = computeCharacter(pj);
      checkFiniteTree(res, `race:${race.nombre}`);
    }
    for (const neph of nephilims) {
      const pj = createBlankCharacter({
        general: { ...createBlankCharacter().general, raza: 'Humano', nephilim: neph.nombre },
        categorias: [{ nombre: 'Hechicero', nivel: 6 }],
        ventajas: ['Don'],
      });
      const res = computeCharacter(pj);
      checkFiniteTree(res, `neph:${neph.nombre}`);
    }
  });

  it('soporta las 22 categorías a Nivel 0 y a Nivel 15', () => {
    for (const cat of CATEGORIES_DATA.categorias) {
      for (const lvl of [0, 15]) {
        const pj = createBlankCharacter({
          categorias: [{ nombre: cat.nombre, nivel: lvl }],
        });
        const res = computeCharacter(pj);
        expect(res.dev.nivelTotal).toBe(lvl);
        expect(res.dev.pdTotales).toBeGreaterThanOrEqual(400);
        checkFiniteTree(res, `cat:${cat.nombre}:nv${lvl}`);
      }
    }
  });

  it('soporta características extremas en 1 y en 20', () => {
    const makeStats = (v: number) =>
      Object.fromEntries(STAT_KEYS.map((k) => [k, { base: v, mod: 0 }])) as Record<
        StatKey,
        { base: number; mod: number }
      >;

    for (const val of [1, 20]) {
      const pj = createBlankCharacter({
        stats: makeStats(val),
        categorias: [{ nombre: 'Maestro en Armas', nivel: 10 }],
        pdPrimarias: { HA: [400], HP: [400], Zeon: [200], ACT: [100], CV: [100] },
      });
      const res = computeCharacter(pj);
      checkFiniteTree(res, `stats:${val}`);
      expect(res.char.pv.total).toBeGreaterThan(0);
    }
  });

  it('soporta multiclase extremo (5 categorías / 4 cambios) con Versátil y reglas de límite', () => {
    for (const regla of ['Ultimo', 'Combinado', 'MasConveniente', 'Individual'] as const) {
      const pj = createBlankCharacter({
        categorias: [
          { nombre: 'Guerrero', nivel: 3 },
          { nombre: 'Sombra', nivel: 3 },
          { nombre: 'Hechicero', nivel: 3 },
          { nombre: 'Mentalista', nivel: 3 },
          { nombre: 'Tao', nivel: 3 },
        ],
        reglaLimitePrimarias: regla,
        ventajas: ['Versátil', 'Don', 'Difícil de matar (3)', 'Reflejos rápidos (3)', 'Acumulación plena'],
        desventajas: ['Exhausto', 'Vulnerable al dolor', 'Endeble'],
        pdPrimarias: {
          HA: [100, 50, 0, 0, 100],
          HP: [100, 0, 0, 0, 100],
          Zeon: [0, 0, 150, 0, 0],
          CV: [0, 0, 0, 80, 0],
          CM: [0, 0, 0, 0, 60],
        },
        pdSecundarias: {
          Acrobacias: [20, 20, 0, 0, 20],
          Ocultarse: [0, 40, 0, 0, 0],
        },
      });
      const res = computeCharacter(pj);
      expect(res.dev.nivelTotal).toBe(15);
      expect(res.dev.pdMulticlase).toBeGreaterThan(0);
      checkFiniteTree(res, `multiclase:${regla}`);
    }
  });

  it('soporta apilamiento extremo de armaduras, yelmo, fatiga 0 y armas gigantes', () => {
    const base = createBlankCharacter();
    const pj = createBlankCharacter({
      general: { ...base.general, tipoCriatura: 'Ánima, Elemental', raza: 'Jayán' },
      stats: {
        ...base.stats,
        FUE: { base: 10, mod: 0 },
        POD: { base: 10, mod: 0 },
      },
      categorias: [{ nombre: 'Guerrero', nivel: 12 }],
      combate: {
        ...createBlankCharacter().combate,
        armaduras: [
          { id: 'a1', nombre: EQUIPMENT_DATA.armaduras[EQUIPMENT_DATA.armaduras.length - 1]?.nombre ?? 'Completa', calidad: 30 },
          { id: 'a2', nombre: 'Completa', calidad: 0 },
          { id: 'a3', nombre: 'Cota de cuero', calidad: 0 },
          { id: 'a4', nombre: 'Acolchada', calidad: 0 },
        ],
        yelmo: EQUIPMENT_DATA.yelmos[0]?.nombre ?? '',
        yelmoCalidad: 10,
        armas: [
          {
            id: 'w1',
            nombre: 'Espada bastarda',
            manos: 'A dos manos',
            calidad: 25,
            tamano: 'Gigante',
            conocidaOverride: 'Distinta',
            manoTorpe: true,
            bonoEspecialTurno: 0,
            bonoEspecialHA: 0,
            bonoEspecialHD: 0,
            bonoEspecialDano: 0,
          },
        ],
        modATA: -60,
        modFisico: -40,
      },
      partida: { ...createBlankCharacter().partida, cansancioActual: 0 },
    });
    const res = computeCharacter(pj);
    expect(res.combat.fatigaPenalizador).toBe(-120);
    expect(res.char.tamanoCategoria).toBe('Grande');
    checkFiniteTree(res, 'extreme-combat');
  });

  it('soporta técnicas de Ki extremas con múltiples desventajas, reducciones y mantenimientos', () => {
    const tech = evaluateKiTechnique({
      id: 'ext_1',
      nombre: 'Cataclismo',
      nivel: 3,
      descripcion: 'Test estrés',
      mantenida: true,
      combinable: true,
      efectos: [
        { id: 'e1', efecto: 'Habilidad De Ataque', opcion: '+75', esPrimario: true, esElementoOpcional: false },
        { id: 'e2', efecto: 'Daño', opcion: '+100', esPrimario: false, esElementoOpcional: false },
        { id: 'e3', efecto: 'Crítico', opcion: '+40', esPrimario: false, esElementoOpcional: false },
      ],
      desventajas: [
        { id: 'd1', desventaja: 'Agotamiento', opcion: '-4 Cansancio' },
        { id: 'd2', desventaja: 'Sacrificio', opcion: '-50% PV' },
      ],
      elementos: ['Fuego', 'Aire'],
      reduccionCM: -20,
      reduccionKi: -5,
    });
    expect(Number.isFinite(tech.cmFinal)).toBe(true);
    expect(tech.costeKiTotal).toBeGreaterThanOrEqual(1);
    expect(tech.cmFinal).toBeGreaterThanOrEqual(60); // mínimo Nv 3
  });

  it('maneja personaje vacío/mínimo sin errores', () => {
    const pj = createBlankCharacter({
      general: {
        ...createBlankCharacter().general,
        nombre: '',
        raza: '',
        nephilim: '',
        region: '',
        claseSocial: '',
      },
      categorias: [],
      ventajas: [],
      desventajas: [],
    });
    const res = computeCharacter(pj);
    checkFiniteTree(res, 'empty');
  });
});
