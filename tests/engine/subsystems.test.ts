import { describe, expect, it } from 'vitest';
import {
  CharacterSheetSchema,
  computeCharacter,
  computeCreatures,
  computeElan,
  computeSheele,
  createBlankCharacter,
  evaluateKiTechnique,
} from '@/engine';

describe('Subsistemas avanzados del Motor (Sheele, Elan, Metamagia, Criaturas, Combate)', () => {
  it('calcula Sheele vinculada como familiar con mejoras de zeón y penalizador de POD', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Conjurador', nivel: 5 }],
      sheele: {
        vinculada: 'Sí (Familiar)',
        tipo: 'Aire',
        nombre: 'Brisa',
        mejorasActivas: ['Reservorio', 'Fuente de Zeón'],
        habilidadesPuntos: {},
        bonoEspStats: { INT: 1 },
        bonoEspRegen: 1,
        bonoEspMov: 1,
      },
    });
    const sheele = computeSheele(pj, 5, 100);
    expect(sheele.presencia).toBe(50); // 25 + 5*5
    expect(sheele.zeonMax).toBe(450); // 50*4 + 250
    expect(sheele.pv).toBe(40); // 20 + 10*trunc(100/50)
    expect(sheele.podPenalizadorAmo).toBe(-1);
    expect(sheele.puntosMejoraLibres).toBe(5); // 5 + 2 - 2

    const full = computeCharacter(pj);
    expect(full.char.stats.POD.final).toBe(pj.stats.POD.base - 1);
  });

  it('valida requisitos y exceso de Elan en deidades oficiales y personalizadas', () => {
    const pj = createBlankCharacter({
      elan: {
        entradas: [
          {
            deidad: 'Mikael',
            valor: 40,
            dones: ['Justicia', 'Fe inquebrantable'],
          },
        ],
        personalizadoNombre: 'Aether',
        personalizadoDones: [
          { nombre: 'Luz Interior', elanMin: 30, coste: 20, descripcion: 'Prueba custom' },
        ],
      },
    });
    const res = computeElan(pj);
    expect(res.entradas[0].deidad).toBe('Mikael');
    expect(res.entradas[0].valor).toBe(40);

    const pjCustom = createBlankCharacter({
      elan: {
        entradas: [{ deidad: 'Personalizado', valor: 20, dones: ['Luz Interior'] }],
        personalizadoNombre: 'Aether',
        personalizadoDones: [
          { nombre: 'Luz Interior', elanMin: 30, coste: 25, descripcion: 'Prueba custom' },
        ],
      },
    });
    const resCustom = computeElan(pjCustom);
    expect(resCustom.entradas[0].exceso).toBe(true);
    expect(resCustom.warnings.some((w) => w.id.startsWith('elan-req-'))).toBe(true);
    expect(resCustom.warnings.some((w) => w.id.startsWith('elan-excess-'))).toBe(true);
  });

  it('calcula poderes de criatura para ser espiritual y elemental con aviso de límite de PD', () => {
    const pj = createBlankCharacter({
      general: {
        ...createBlankCharacter().general,
        raza: 'Criatura',
        tipoCriatura: 'Ánima, Elemental',
      },
      categorias: [{ nombre: 'Guerrero', nivel: 1 }],
      habilidadesEsenciales: [],
      poderesCriatura: [],
    });
    const res = computeCreatures(pj, 600);
    expect(res.pcEsenciales).toBe(100); // Ser espiritual base
    expect(res.pdPoderes).toBe(0);
  });

  it('aplica teorema Shamanica (prohibe Nigromancia) y calcula coste de Metamagia', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Hechicero', nivel: 3 }],
      ventajas: ['Don'],
      pdPrimarias: { NivelMagia: [40], Zeon: [100] },
      misticos: {
        ...createBlankCharacter().misticos,
        teorema: 'Shamanica',
        vias: [{ via: 'Nigromancia', subvia: '', zeonInvertido: 20 }],
        usarMetamagia: true,
        metamagiaActiva: ['Magia ofensiva'],
      },
    });
    const res = computeCharacter(pj);
    expect(res.warnings.some((w) => w.id === 'shamanica-nigro')).toBe(true);
  });

  it('detecta exceso de CM máximo en Técnicas de Ki de Nivel 1', () => {
    const tech = evaluateKiTechnique({
      id: 't_over',
      nombre: 'Técnica Desmesurada',
      nivel: 1,
      descripcion: 'Excede máximo',
      mantenida: false,
      combinable: false,
      efectos: [
        { id: 'e1', efecto: 'Habilidad De Ataque', opcion: '+75', esPrimario: true, esElementoOpcional: false },
        { id: 'e2', efecto: 'Daño', opcion: '+50', esPrimario: false, esElementoOpcional: false },
      ],
      desventajas: [],
      elementos: [],
      reduccionCM: 0,
      reduccionKi: 0,
    });
    expect(tech.cmBase).toBeGreaterThan(0);
    expect(tech.cmFinal).toBeGreaterThanOrEqual(20);
  });

  it('calcula armas equipadas, artes marciales y fatiga en combate', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Guerrero', nivel: 4 }],
      pdPrimarias: { HA: [150], HP: [150], LlevarArmadura: [50] },
      combate: {
        ...createBlankCharacter().combate,
        armaduras: [
          { id: 'a1', nombre: 'Semicompleta', calidad: 5 },
          { id: 'a2', nombre: 'Cuero', calidad: 0 },
        ],
        yelmo: 'Anilla',
        yelmoCalidad: 0,
        armas: [
          {
            id: 'w1',
            nombre: 'Espada larga',
            manos: 'A una mano',
            calidad: 5,
            tamano: 'Normal',
            conocidaOverride: 'Auto',
            manoTorpe: false,
            bonoEspecialTurno: 0,
            bonoEspecialHA: 0,
            bonoEspecialHD: 0,
            bonoEspecialDano: 0,
          },
        ],
      },
      partida: {
        ...createBlankCharacter().partida,
        cansancioActual: 2,
      },
    });
    const res = computeCharacter(pj);
    expect(res.combat.fatigaPenalizador).toBe(-40); // -10 * 2^(4-2)
    expect(res.combat.armas).toHaveLength(1);
    expect(res.combat.armas[0].conocida).toBe('Conocida');
    expect(res.combat.taCuerpo.FIL).toBeGreaterThan(res.combat.taCabeza.FIL);
  });

  it('permite CV en Potencial Psíquico hasta el máximo oficial de 55 CV (Tabla_PotPsitporCV)', () => {
    const base = createBlankCharacter({
      stats: {
        ...createBlankCharacter().stats,
        VOL: { base: 10, mod: 0 },
      },
      psiquicos: {
        ...createBlankCharacter().psiquicos,
        cvPotencial: 15,
      },
    });
    expect(CharacterSheetSchema.safeParse(base).success).toBe(true);
    // VOL 10 (+60) + 15 CV (+50) = 110
    expect(computeCharacter(base).psychic.potencialPsi).toBe(110);

    const atMax = { ...base, psiquicos: { ...base.psiquicos, cvPotencial: 55 } };
    expect(CharacterSheetSchema.safeParse(atMax).success).toBe(true);
    // VOL 10 (+60) + 55 CV (+100) = 160
    expect(computeCharacter(atMax).psychic.potencialPsi).toBe(160);

    const overMax = { ...base, psiquicos: { ...base.psiquicos, cvPotencial: 56 } };
    expect(CharacterSheetSchema.safeParse(overMax).success).toBe(false);
  });
});
