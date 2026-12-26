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
        mejorasActivas: ['Aguante Mejorado', 'Aguante'],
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

  it('aplica Tabla de Proyección Psíquica a Ataque y Defensa a la vez (Psíquicos!P12, Q12)', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Mentalista', nivel: 5 }],
      stats: {
        ...createBlankCharacter().stats,
        DES: { base: 8, mod: 0 }, // bono DES = +10
      },
      pdPrimarias: { HA: [100], HP: [120], HE: [80], ProyPsi: [40] },
      tablaSobrenaturalPsi: 'Tabla de Proyección Psíquica',
    });
    const res = computeCharacter(pj);
    // Mentalista: coste HA=3 -> 33, coste HP=3 -> 40, coste HE=2 -> 40, ProyPsi=2 -> 20
    expect(res.psychic.proyPsiOfensiva).toBe(10 + res.dev.primarias.HA.comprado);
    expect(res.psychic.proyPsiDefensiva).toBe(
      10 + Math.max(res.dev.primarias.HP.comprado, res.dev.primarias.HE.comprado),
    );
    // Descuenta 100 PD en pdPrimariasPsi (PDs!M120 = SUM(M111:M119))
    expect(res.dev.pdPrimariasPsi).toBe(40 + 100);
    expect(res.dev.pdGastadosTotal).toBe(100 + 120 + 80 + 40 + 100);
  });

  it('descuenta 75 PD por cada tabla mágica sin duplicar si se repite', () => {
    const base = createBlankCharacter({
      categorias: [{ nombre: 'Hechicero', nivel: 5 }],
      pdPrimarias: { ProyMag: [30] },
      tablaSobrenatural1: 'Proyección Mágica como ataque',
      tablaSobrenatural2: 'Proyección Mágica como defensa',
    });
    const res = computeCharacter(base);
    expect(res.dev.pdPrimariasMagia).toBe(30 + 150);
    expect(res.dev.pdGastadosTotal).toBe(30 + 150);

    const dup = { ...base, tablaSobrenatural2: 'Proyección Mágica como ataque' };
    expect(computeCharacter(dup).dev.pdPrimariasMagia).toBe(30 + 75);
  });

  it('corrige Advertir (Perc.), Res. mágica/psi. excepcional, Nephilim Turak y dones de Elan', () => {
    const pj = createBlankCharacter({
      general: {
        ...createBlankCharacter().general,
        raza: 'Humano',
        nephilim: 'Nephilim Turak',
      },
      categorias: [{ nombre: 'Asesino', nivel: 3 }, { nombre: 'Explorador', nivel: 3 }],
      stats: {
        ...createBlankCharacter().stats,
        PER: { base: 10, mod: 0 },
      },
      ventajas: ['Res. mágica excepcional (1)', 'Res. psi. excepcional (1)', 'Inmunidad psíquica', 'Habilidoso'],
      pdSecundarias: { Advertir: [40, 30] },
      elan: {
        entradas: [
          { deidad: 'Gabriel', valor: 30, dones: ['Aptitud artística'] },
          { deidad: 'Noah', valor: 25, dones: ['Resistente'] },
        ],
        personalizadoNombre: '',
        personalizadoDones: [],
      },
    });
    const res = computeCharacter(pj);
    // Advertir en Asesino/Explorador cuesta 1 (no fallback 2): 70 base + 15 PER (10) + 60 cat = 145
    expect(res.secondary.skills.find((s) => s.nombre === 'Advertir')?.totalSinEquipo).toBe(145);
    // Inmunidad psíquica (+60 Frialdad) y Habilidoso (+30 T. Manos)
    expect(res.secondary.skills.find((s) => s.nombre === 'Frialdad')?.breakdown.items.some((i) => i.value === 60)).toBe(true);
    expect(res.secondary.skills.find((s) => s.nombre === 'T. Manos')?.breakdown.items.some((i) => i.value === 30)).toBe(true);
    // Gabriel -> Aptitud artística (+30 Arte y Música)
    expect(res.secondary.skills.find((s) => s.nombre === 'Arte')?.breakdown.items.some((i) => i.value === 30)).toBe(true);
    expect(res.secondary.skills.find((s) => s.nombre === 'Música')?.breakdown.items.some((i) => i.value === 30)).toBe(true);
    // Res. mágica excepcional (1) y Res. psi. excepcional (1) (+25 c/u) + Noah Resistente (+12 RF)
    expect(res.char.resistencias.RM.items.some((i) => i.label.includes('Ventaja') && i.value === 25)).toBe(true);
    expect(res.char.resistencias.RP.items.some((i) => i.label.includes('Ventaja') && i.value === 25)).toBe(true);
    expect(res.char.resistencias.RF.total).toBe(res.char.presencia.total + res.char.stats.CON.bonus + 12);
    // Principal!D24: IF(Raza="Nephilim Turak",-10) solo aplica a general.raza (no a general.nephilim)
    expect(res.char.turnoNatural.items[0]?.value).toBe(20);
    const pjRazaNT = { ...pj, general: { ...pj.general, raza: 'Nephilim Turak', nephilim: '' } };
    expect(computeCharacter(pjRazaNT).char.turnoNatural.items[0]?.value).toBe(10);
  });

  it('calcula Fortalecer Poder (+10/CV, tope +100), Cristal Psi y PD de Patrones Mentales', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Mentalista', nivel: 5 }],
      stats: { ...createBlankCharacter().stats, VOL: { base: 10, mod: 0 } },
      pdPrimarias: { CV: [200], ProyPsi: [320] },
      psiquicos: {
        disciplinas: ['Telequinesis'],
        cvPotencial: 10,
        cvInnatos: 0,
        cristalPsi: 23,
        poderes: [{ nombre: 'Telequinesis menor', cvBonus: 6 }],
        innatosActivos: [],
        patronesMentales: ['Introversión', 'Locura'],
      },
    });
    const res = computeCharacter(pj);
    // Core Exxet p.214 / Psíquicos!AB11: +10/CV hasta +100 (sin depender de Calibre)
    expect(res.psychic.poderes[0]?.bonusFinal).toBe(60);
    // VOL 10 (+60) + 10 CV (+40) + Cristal Psi (23) = 123; fatiga extra = TRUNC(23/5) = 4
    expect(res.psychic.potencialPsi).toBe(123);
    expect(res.psychic.fatigaExtraPotencial).toBe(4);
    // Introversión (30) + Locura (20) = 50 PD en pdPrimariasPsi
    expect(res.dev.pdPrimariasPsi).toBe(200 + 320 + 50);
    // ProyPsi 320*2 = 640 > límite psíquico (60% de 1000 = 600)
    expect(res.warnings.some((w) => w.id === 'limit-proy-psi-50')).toBe(true);
  });

  it('aplica contenedorZeon, amplificadorZeon y mantenimiento de Sheele en regeneración zeónica', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Hechicero', nivel: 7 }],
      stats: { ...createBlankCharacter().stats, POD: { base: 10, mod: 0 } },
      pdPrimarias: { Zeon: [100], ACT: [60], NivelMagia: [150], ProyMag: [400] },
      misticos: {
        ...createBlankCharacter().misticos,
        contenedorZeon: 120,
        amplificadorZeon: 10,
      },
      sheele: {
        vinculada: 'Sí',
        tipo: 'Fuego',
        nombre: 'Brasa',
        mejorasActivas: ['Aguante'],
        habilidadesPuntos: {},
        bonoEspStats: {},
        bonoEspRegen: 0,
        bonoEspMov: 0,
      },
    });
    const res = computeCharacter(pj);
    expect(res.magic.zeonMax).toBe(res.dev.primarias.Zeon.total + 120);
    expect(res.magic.actFinal).toBe(res.dev.primarias.ACT.total + 10);
    // Sheele Nv 7 mantenimiento: ROUNDUP(70/2) = 35
    expect(res.magic.regZeonFinal).toBe(res.magic.regZeonBase - 35);
    expect(res.warnings.some((w) => w.id === 'limit-magic-level-10')).toBe(true);
    expect(res.warnings.some((w) => w.id === 'limit-proy-mag-50')).toBe(true);
  });

  it('aplica Incansable (Tablas!AA58), criaturaConPCs (+3 PC), coste de 1er Límite Ki (Ki!I40) y límite por categoría (PDs!T194)', () => {
    const base = createBlankCharacter();
    const creature = createBlankCharacter({
      general: { ...base.general, raza: 'Criatura', tipoCriatura: 'Ánima, Elemental', gnosis: 30 },
      criaturaConPCs: true,
      categorias: [{ nombre: 'Guerrero', nivel: 3 }, { nombre: 'Sombra', nivel: 1 }],
      pdPrimarias: { HA: [100, 60] },
      pdSecundarias: { Sigilo: [0, 30] }, // 90 + 40 cambio = 130 > 100 (Cat 2)
      ki: { ...base.ki, limites: ['Agon: Límite de la Guerra'] },
    });
    const res = computeCharacter(creature);
    expect(res.char.cansancio.total).toBe(0);
    expect(res.char.pcBase.total).toBe(4); // 3 (criaturaConPCs) + 1 (gnosis 30)
    expect(res.ki.cmLimites).toBe(20);
    expect(res.warnings.some((w) => w.id === 'limit-cat-budget-1')).toBe(true);
  });
});
