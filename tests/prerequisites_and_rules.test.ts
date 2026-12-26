/**
 * Pasada 3 — Suite Adversarial de Pruebas Negativas, Prerrequisitos y Reglas.
 * Intenta violar deliberadamente cada subsistema de Ficha Anima v8.7.0.xlsm y
 * comprueba que el motor puro (`src/engine/rules/`) lo detecta, bloquea o avisa.
 */
import fs from 'node:fs';
import path from 'node:path';
import { importAnimaXlsm } from '@/importers/xlsmImporter';
import { describe, expect, it } from 'vitest';
import {
  KI_TECHNIQUES_DATA,
  MAGIC_DATA,
  PREREQUISITES_RULES,
  PSYCHIC_DATA,
} from '@/data';
import {
  METAMAGIC_BY_ID,
  METAMAGIC_GRAPH,
  canUseNaturalWeapons,
  checkAdvantageEligibility,
  checkArsMagnusEligibility,
  checkDragonSealEligibility,
  checkElanGiftEligibility,
  checkKiAbilityEligibility,
  checkKiTechniqueRules,
  checkMagicPathEligibility,
  checkMartialArtEligibility,
  checkMartialArtWeaponTableEligibility,
  checkMentalPatternEligibility,
  checkMetamagicNodeEligibility,
  checkNemesisAbilityEligibility,
  checkPsychicDisciplineEligibility,
  checkPsychicPowerEligibility,
  checkSpellEligibility,
  checkWeaponEligibility,
  computeCharacter,
  createBlankCharacter,
  getMaxMartialArtsAllowed,
  getPermanentSkill,
  getPermanentStat,
  isMetamagicSubgraphConnected,
  validateCharacterRules,
  type KiTechnique,
} from '@/engine';

function makeBase() {
  return createBlankCharacter({
    general: { ...createBlankCharacter().general, nombre: 'Tester Reglas' },
    categorias: [{ nombre: 'Guerrero', nivel: 3 }],
  });
}

describe('Grafo del Árbol de Metamagia (Arcana Shephirah)', () => {
  it('contiene exactamente 68 nodos, simetría no dirigida y 1 sola componente conexa', () => {
    expect(METAMAGIC_GRAPH.length).toBe(68);
    for (const node of METAMAGIC_GRAPH) {
      for (const nb of node.neighbors) {
        const other = METAMAGIC_BY_ID.get(nb);
        expect(other, `Vecino inválido ${nb} en ${node.nodeId}`).toBeDefined();
        expect(other?.neighbors).toContain(node.nodeId);
      }
    }
    const allIds = new Set(METAMAGIC_GRAPH.map((n) => n.nodeId));
    expect(isMetamagicSubgraphConnected(allIds)).toBe(true);
  });

  it('refleja los costes exactos de Metamagia!T37 corregidos frente al Excel', () => {
    expect(METAMAGIC_BY_ID.get('33_6')?.costeNivel).toBe(20); // Doble daño
    expect(METAMAGIC_BY_ID.get('33_24')?.costeNivel).toBe(20); // Alta Magia
    expect(METAMAGIC_BY_ID.get('37_12')?.costeNivel).toBe(20); // Mantenimiento añadido
    expect(METAMAGIC_BY_ID.get('37_30')?.costeNivel).toBe(20); // Zeón ilimitado
    expect(METAMAGIC_BY_ID.get('20_27')?.costeNivel).toBe(10); // Maximización de conjuros
  });
});

describe('Prerrequisitos e Incompatibilidades — Ventajas, Desventajas y Criaturas', () => {
  it('bloquea ventajas de Don / Psíquicas sin el acceso correspondiente', () => {
    const s = makeBase();
    const c = computeCharacter(s);
    const magAdv = checkAdvantageEligibility('Apto desarrollo de la magia', s, c);
    expect(magAdv.reasons.some((r) => r.includes('Don'))).toBe(true);
    const psiAdv = checkAdvantageEligibility('Calibre', s, c);
    expect(psiAdv.reasons.some((r) => r.includes('Acceso psíquico'))).toBe(true);

    s.ventajas.push('Don', 'Acceso libre a dis. psiquicas');
    const c2 = computeCharacter(s);
    expect(checkAdvantageEligibility('Apto desarrollo de la magia', s, c2).reasons.some((r) => r.includes('Don'))).toBe(false);
    expect(checkAdvantageEligibility('Calibre', s, c2).reasons.some((r) => r.includes('Acceso psíquico'))).toBe(false);
  });

  it('bloquea más de 3 desventajas y detecta error global', () => {
    const s = makeBase();
    s.desventajas = ['Mala suerte', 'Desafortunado', 'Miopía'];
    const c = computeCharacter(s);
    expect(checkAdvantageEligibility('Salud enfermiza', s, c).available).toBe(false);
    s.desventajas.push('Salud enfermiza');
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id === 'max-disadvantages')).toBe(true);
  });

  it('detecta incompatibilidades mutuas y rangos duplicados', () => {
    const s = makeBase();
    s.ventajas = ['Difícil de matar (1)', 'Afortunado'];
    s.desventajas = ['Desafortunado'];
    const c = computeCharacter(s);
    expect(checkAdvantageEligibility('Difícil de matar (2)', s, c).available).toBe(false);
    expect(checkAdvantageEligibility('Salud enfermiza', s, c).available).toBe(false);
    const rep = validateCharacterRules(s, c);
    expect(rep.errors.some((e) => e.message.includes('Afortunado'))).toBe(true);
  });

  it('bloquea Arma exclusiva en Hechicero/Conjurador/Mentalista', () => {
    const s = createBlankCharacter({ categorias: [{ nombre: 'Hechicero', nivel: 1 }] });
    const c = computeCharacter(s);
    expect(checkAdvantageEligibility('Arma exclusiva', s, c).reasons.some((r) => r.includes('Hechicero'))).toBe(true);
  });

  it('bloquea Criatura con Gnosis < 30 hasta activar Criatura con PCs', () => {
    const s = makeBase();
    s.general.raza = 'Criatura';
    s.general.gnosis = 15;
    s.ventajas = ['Afortunado'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id === 'creature-pcs-blocked')).toBe(true);
    s.criaturaConPCs = true;
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id === 'creature-pcs-blocked')).toBe(false);
  });

  it('muestra notas de rasgos de criatura y Desequilibrio elemental (Principal!AD24, AT32:AT33)', () => {
    const s = makeBase();
    s.general.tipoCriatura = 'Ánima, Elemental';
    s.ventajas = ['Desequilibrio elemental'];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.infos.some((i) => i.id === 'creature-trait-anima')).toBe(true);
    expect(rep.infos.some((i) => i.id === 'creature-trait-elemental')).toBe(true);
    expect(rep.infos.some((i) => i.id === 'adv-trait-deseq-elem')).toBe(true);
  });
});

describe('Prerrequisitos — PDs, Límites y Bonos Naturales', () => {
  it('detecta exceso > 50 %, solo ataque > 25 %, |HA - HD| > 50 y CM > 10 %', () => {
    const s = makeBase(); // Nv 3 -> 800 PD totales
    s.pdPrimarias = { HA: [450], CM: [120] };
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id === 'pd-combat-limit')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'pd-attack-only-25')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'pd-ha-hd-imbalance')).toBe(true);
    expect(rep.warnings.some((e) => e.id === 'pd-cm-10pct')).toBe(true);
  });

  it('detecta exceso en Proyección Mágica / Psíquica y bonos naturales W/X/Y', () => {
    const s = makeBase(); // Nv 3 Guerrero (máx. 3 por habilidad y 15 asignaciones totales de Hab. Naturales)
    // Caso legal: 15 asignaciones repartidas en 5 habilidades × 3 a Nv 3 -> NO debe dar error sec-habnat-total ni sec-x-limit
    s.habNatSecundarias = { Atletismo: 3, Acrobacias: 3, Montar: 3, Nadar: 3, Trepar: 3 };
    const repOk = validateCharacterRules(s, computeCharacter(s));
    expect(repOk.errors.some((e) => e.id === 'sec-habnat-total')).toBe(false);
    expect(repOk.errors.some((e) => e.id.startsWith('sec-x-limit-'))).toBe(false);

    // Caso inválido: > 3 en una habilidad y 16 > 15 en total
    s.pdPrimarias = { ProyMag: [300], ProyPsi: [300] };
    s.bonoNatSecundarias = { Atletismo: 10 }; // max 3
    s.habNatSecundarias = { Atletismo: 4, Acrobacias: 3, Montar: 3, Nadar: 3, Trepar: 3 }; // 16 > 15
    s.bonoNovelSecundarias = { Atletismo: 2 }; // novel = 0
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id === 'pd-proymag-half')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'pd-proypsi-half')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'sec-w-limit-Atletismo')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'sec-x-limit-Atletismo')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'sec-habnat-total')).toBe(true);
    expect(rep.warnings.some((e) => e.id === 'sec-novel-total')).toBe(true);
  });
});

describe('Prerrequisitos — Combate, Armaduras, Armas, Artes Marciales y Ars Magnus', () => {
  it('detecta > 1 capa Dura, equipo AM sin artes y calidad en arma natural', () => {
    const s = makeBase();
    s.combate.armaduras = [
      { id: 'a1', nombre: 'Semicompleta', calidad: 0 },
      { id: 'a2', nombre: 'Placas', calidad: 0 },
    ];
    s.combate.equipoArtesMarciales = 'Cestus';
    s.combate.armas = [
      {
        id: 'w1',
        nombre: 'Armas naturales',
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
    ];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id === 'armor-multi-hard')).toBe(true);
    expect(rep.warnings.some((e) => e.id === 'am-equip-no-ma')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'wpn-nat-quality-0')).toBe(true);
    expect(rep.errors.some((e) => e.id === 'wpn-nat-req-0')).toBe(true);
    expect(canUseNaturalWeapons({ ...s, general: { ...s.general, raza: 'Tuan Dalyr' } })).toBe(true);
    expect(checkWeaponEligibility('Espada a dos manos', { ...s, stats: { ...s.stats, FUE: { base: 3, mod: 0 } } }, computeCharacter({ ...s, stats: { ...s.stats, FUE: { base: 3, mod: 0 } } })).available).toBe(false);
  });

  it('bloquea Artes Marciales avanzadas/supremas, duplicados y tablas de armas AM sin requisito', () => {
    const s = makeBase();
    const c = computeCharacter(s);
    expect(checkMartialArtEligibility('Kung Fu (Avanzado)', s, c).available).toBe(false);
    expect(checkArsMagnusEligibility('Yuuse Batojutsu', s, c).available).toBe(false);
    expect(checkArsMagnusEligibility('Virgo: Instrumentos de cuerda', s, c).available).toBe(false);

    // Duplicado explícito
    s.combate.artesMarciales = ['Kung Fu (Base)', 'Kung Fu (Base)'];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id.startsWith('ma-dup-'))).toBe(true);
    expect(rep.errors.some((e) => e.id === 'ma-count-excess')).toBe(true);
    expect(getMaxMartialArtsAllowed(c)).toBeGreaterThanOrEqual(0);

    // Tabla de arma AM sin arte marcial
    expect(checkMartialArtWeaponTableEligibility('Tabla de Armas: Aikido', s).available).toBe(false);
  });

  it('GAP-034: los bonos temporales (`stats.mod`) NO cumplen prerrequisitos de habilidades/Ars', () => {
    const s = makeBase();
    s.stats.DES = { base: 6, mod: 5 }; // final=11 pero permanente=6
    const c = computeCharacter(s);
    expect(getPermanentStat(s, c, 'DES')).toBe(6);
    expect(getPermanentSkill(c, 'Advertir', s).total).toBeLessThan(50);
    expect(checkArsMagnusEligibility('Capricornius: Agujas', s, c).reasons.some((r) => r.includes('DES ≥ 9'))).toBe(true);
  });
});

describe('Prerrequisitos — Árboles de Ki, Némesis, Sellos y las 11 reglas de Técnicas', () => {
  it('impide saltar nodos en Ki y Némesis y aplica excepción D’Anjayni a Ocultación del Ki', () => {
    const s = makeBase();
    s.pdPrimarias = { CM: [400] };
    const c = computeCharacter(s);
    expect(checkKiAbilityEligibility('Control del Ki', s, c).available).toBe(false);
    expect(checkKiAbilityEligibility('Ocultación del Ki', s, c).available).toBe(false);
    expect(checkNemesisAbilityEligibility('Noht', s, c).available).toBe(false);

    s.ki.habilidadesActivas = ['Uso del Ki'];
    expect(checkKiAbilityEligibility('Control del Ki', s, computeCharacter(s)).available).toBe(true);

    s.general.raza = "D'Anjayni";
    expect(checkKiAbilityEligibility('Ocultación del Ki', s, computeCharacter(s)).available).toBe(true);

    expect(checkDragonSealEligibility('Fuego', 'Mayor', s).available).toBe(false);
    s.ki.sellosDragon = [{ elemento: 'Fuego', nivel: 'Menor' }];
    expect(checkDragonSealEligibility('Fuego', 'Mayor', s).available).toBe(true);
  });

  it('valida las 11 reglas exactas de Creación de Técnicas (AM33:AM43)', () => {
    const eff1 = KI_TECHNIQUES_DATA.efectosOpciones.find((e) => e.nivelMinimo === 1)!;
    const eff3 = KI_TECHNIQUES_DATA.efectosOpciones.find((e) => e.nivelMinimo === 3)!;
    const dv1 = KI_TECHNIQUES_DATA.desventajasOpciones.find((d) => d.nivelMinimo === 1)!;
    const badTech: KiTechnique = {
      id: 't_bad',
      nombre: 'Técnica Ilegal',
      nivel: 1,
      descripcion: '',
      mantenida: true,
      sostenimiento: 'Menor', // AM35 + AM36
      combinable: false,
      ataduraElemental: '',
      efectos: [
        { id: '1', efecto: eff1.efecto, opcion: eff1.opcion, esPrimario: true, esElementoOpcional: false },
        { id: '2', efecto: eff3.efecto, opcion: eff3.opcion, esPrimario: true, esElementoOpcional: false }, // AM34 + AM40
      ],
      desventajas: [
        { id: 'd1', desventaja: dv1.desventaja, opcion: dv1.opcion },
        { id: 'd2', desventaja: dv1.desventaja, opcion: dv1.opcion },
        { id: 'd3', desventaja: dv1.desventaja, opcion: dv1.opcion }, // AM42 (>2 en Nv1)
      ],
      elementos: [],
      reduccionCM: 0,
      reduccionKi: -5, // AM38
      kiDistribuido: { AGI: 1 }, // AM43
    };
    const res = checkKiTechniqueRules(badTech);
    expect(res.valid).toBe(false);
    const failed = res.rules.filter((r) => !r.passed).map((r) => r.code);
    expect(failed).toEqual(expect.arrayContaining(['AM34', 'AM35', 'AM36', 'AM38', 'AM40', 'AM42', 'AM43']));
  });

  it('valida 11/11 todas las técnicas reales de Emma 6 y Drago 2 (misma paridad que Excel CT!AM33:AM43)', () => {
    const refDir = path.resolve(import.meta.dirname, '../referencia');
    for (const file of ['Ficha Emma 6 - tecnicista.xlsm', 'Drago 2.xlsm']) {
      const fp = path.join(refDir, file);
      if (!fs.existsSync(fp)) continue;
      const imp = importAnimaXlsm(fs.readFileSync(fp));
      for (const t of imp.sheet.ki.tecnicas) {
        const res = checkKiTechniqueRules(t);
        expect(
          res.rules.filter((r) => !r.passed),
          `${file} -> ${t.nombre}`,
        ).toEqual([]);
        expect(res.valid, `${file} -> ${t.nombre}`).toBe(true);
      }
    }
  });
});

describe('Prerrequisitos — Magia, Subvías, Grimorio, Metamagia, Sheele, Psíquicos y Elan', () => {
  it('bloquea vías, conjuros y metamagia sin Don; prohíbe Shamanica+Nigromancia y Subvías vetadas', () => {
    const s = makeBase();
    const c = computeCharacter(s);
    expect(checkMagicPathEligibility('Fuego', '', s).available).toBe(false);
    expect(checkMetamagicNodeEligibility('10_9', s, c).available).toBe(false);

    s.ventajas = ['Don'];
    s.misticos.teorema = 'Shamanica';
    expect(checkMagicPathEligibility('Nigromancia', '', s).available).toBe(false);
    expect(checkMagicPathEligibility('Fuego', 'Caos', s).available).toBe(false);
    expect(PREREQUISITES_RULES.subviaForbiddenParents.Caos).toContain('Fuego');

    // Conjuro de nivel alto sin nivel de vía suficiente
    const fireHigh = MAGIC_DATA.conjuros.find((sp) => sp.via === 'Fuego' && sp.nivel >= 10)!;
    s.misticos.vias = [{ via: 'Fuego', subvia: '', zeonInvertido: 4 }];
    expect(checkSpellEligibility(fireHigh.nombre, s, computeCharacter(s)).available).toBe(false);

    // Invocador no puede convocar criaturas (GAP2-001)
    s.misticos.especialidadConjurador = 'Invocador';
    s.misticos.invocaciones = ['Súcubo'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id === 'invocador-no-summon')).toBe(true);
  });

  it('impone grafo conexo en Metamagia, soporta Versatilidad metamágica y omite avisos iniciales molestos', () => {
    const s = createBlankCharacter({
      categorias: [{ nombre: 'Hechicero', nivel: 10 }],
      ventajas: ['Don'],
      pdPrimarias: { NivelMagia: [100] },
    });
    const c = computeCharacter(s);
    // No se puede iniciar en Doble daño (33_6) porque requiere nivel 10
    expect(checkMetamagicNodeEligibility('33_6', s, c).available).toBe(false);
    // Sí se puede iniciar en 10_9 (Incremento destructivo, sin nivel req.)
    expect(checkMetamagicNodeEligibility('10_9', s, c).available).toBe(true);
    s.misticos.metamagiaActiva = ['10_9'];
    const c2 = computeCharacter(s);
    // Vecino directo 11_6 sí; nodo lejano 59_6 no (sin Versatilidad metamágica)
    expect(checkMetamagicNodeEligibility('11_6', s, c2).available).toBe(true);
    expect(checkMetamagicNodeEligibility('59_6', s, c2).available).toBe(false);

    // Desconectado reporta error en validador global
    s.misticos.metamagiaActiva = ['10_9', '59_6'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id === 'meta-disconnected-59_6')).toBe(true);

    // Con Versatilidad metamágica (Arcana Exxet pág. 11): se permiten 2 puntos de inicio independientes (p. ej. 10_9 + 59_6)
    s.ventajas = ['Don', 'Versatilidad metamágica'];
    s.misticos.metamagiaActiva = ['10_9', '59_6'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id.startsWith('meta-disconnected-'))).toBe(false);
    // 3er punto de inicio lejano (60_27) no está permitido con una sola Versatilidad metamágica
    expect(checkMetamagicNodeEligibility('60_27', s, computeCharacter(s)).available).toBe(false);
    // También dos nodos de inicio adyacentes/separados como 10_9 y 15_9 (Erudición defensiva) son válidos
    s.misticos.metamagiaActiva = ['10_9', '15_9'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id.startsWith('meta-disconnected-'))).toBe(false);
    // Caso real Corvis: {11_6 Escudos potenciados, 15_9 Erudición defensiva} + {11_24 Conj. esp. Nv 30} = 2 componentes
    // (11_6 y 15_9 están unidas en Arcana Exxet pág. 21). Con Versatilidad metamágica → 0 errores de desconexión.
    s.misticos.metamagiaActiva = ['11_6', '15_9', '11_24'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id.startsWith('meta-disconnected-'))).toBe(false);

    // 3 componentes independientes siguen dando desconectado con 1 sola Versatilidad metamágica
    s.misticos.metamagiaActiva = ['10_9', '59_6', '60_27'];
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id.startsWith('meta-disconnected-'))).toBe(true);

    // Los 4 avisos eliminados por petición ya no deben aparecer
    s.stats.AGI.base = 10;
    s.stats.CON.base = 10;
    s.stats.DES.base = 10;
    s.stats.FUE.base = 10;
    s.stats.INT.base = 10;
    s.stats.PER.base = 10;
    s.stats.POD.base = 10;
    s.stats.VOL.base = 10;
    s.nivelSobrenatural = 'Alto';
    s.misticos.vias = [{ via: 'Tierra', subvia: '', zeonInvertido: 26 }];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.all.some((e) => e.id === 'stat-points-high')).toBe(false);
    expect(rep.all.some((e) => e.id === 'ki-cm-supernatural-cap')).toBe(false);
    expect(rep.all.some((e) => e.id === 'supernatural-via-cap-Tierra')).toBe(false);
    expect(rep.all.some((e) => e.id === 'magic-nmag-initial-cap')).toBe(false);

    // avisosOcultos oculta un aviso por personaje y lo conserva en hidden
    const target = rep.errors[0];
    expect(target).toBeDefined();
    s.avisosOcultos = [target.id];
    const repHidden = validateCharacterRules(s, computeCharacter(s));
    expect(repHidden.all.some((e) => e.id === target.id)).toBe(false);
    expect(repHidden.hidden.some((e) => e.id === target.id)).toBe(true);
  });

  it('valida Psíquicos: acceso, disciplina, cvBonus > 10, innatos y Patrones Opuestos + Cancelación', () => {
    const s = makeBase();
    const pow = PSYCHIC_DATA.poderes[0];
    expect(checkPsychicDisciplineEligibility(pow.disciplina, s, computeCharacter(s)).available).toBe(false);
    expect(checkPsychicPowerEligibility(pow.nombre, s, computeCharacter(s)).available).toBe(false);

    s.ventajas = ['Acceso a poderes psíquicos'];
    s.psiquicos.disciplinas = [];
    s.psiquicos.poderes = [{ nombre: pow.nombre, cvBonus: 11 }];
    s.psiquicos.innatosActivos = ['Poder Fantasma'];
    s.psiquicos.patronesMentales = ['Introversión', 'Extroversión'];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id.startsWith('psi-cvbonus-'))).toBe(true);
    expect(rep.errors.some((e) => e.id.startsWith('psi-power-disc-'))).toBe(true);
    expect(rep.errors.some((e) => e.id.startsWith('psi-innate-unlearned-'))).toBe(true);
    expect(rep.errors.some((e) => e.id.startsWith('psi-pattern-opp-'))).toBe(true);

    // Cancelación neutraliza oposición
    s.psiquicos.patronesMentales.push('Cancelación: Extroversión');
    expect(checkMentalPatternEligibility('Introversión', s).available).toBe(true);
    expect(validateCharacterRules(s, computeCharacter(s)).errors.some((e) => e.id.startsWith('psi-pattern-opp-'))).toBe(false);
  });

  it('valida Elan (umbral mínimo y exceso) y trazabilidad de DJ Override', () => {
    const s = makeBase();
    s.elan.entradas = [{ deidad: 'Beryl Rafael', valor: 10, dones: [] }];
    expect(checkElanGiftEligibility('Beryl Rafael', 'Don de nivel alto inexistente', s).available).toBe(true);
    // Forzar don real con elanMin > 10 si existe
    const high = s.elan.entradas[0];
    s.elan.personalizadoNombre = 'Deidad Prueba';
    s.elan.entradas = [{ deidad: 'Personalizado', valor: 10, dones: [] }];
    s.elan.personalizadoDones = [{ nombre: 'Milagro', elanMin: 50, coste: 20, descripcion: '' }];
    expect(checkElanGiftEligibility('Personalizado', 'Milagro', s).available).toBe(false);
    s.elan.entradas[0].dones = ['Milagro'];
    const rep = validateCharacterRules(s, computeCharacter(s));
    expect(rep.errors.some((e) => e.id.startsWith('elan-min-'))).toBe(true);
    expect(rep.errors.some((e) => e.id.startsWith('elan-over-'))).toBe(true);
    expect(rep.overrideActive).toBe(false);
    expect(high.deidad).toBe('Beryl Rafael');

    s.permitirOmitirRequisitos = true;
    const repDJ = validateCharacterRules(s, computeCharacter(s));
    expect(repDJ.overrideActive).toBe(true);
    expect(repDJ.errors.length).toBeGreaterThan(0); // las alertas siguen visibles de forma trazable
  });
});
