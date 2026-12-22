/**
 * Tests diferenciales Golden Master contra snapshots reales calculados por
 * Microsoft Excel COM (Office16) sobre copias temporales de Ficha Anima v8.7.0.xlsm.
 *
 * Incluye los 8 perfiles sintéticos extremos + las 3 fichas reales (Drago 2, Emma 6, Ryden 5).
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { KI_TECHNIQUES_DATA } from '@/data';
import { computeCharacter, createBlankCharacter, type CharacterSheet, type StatKey } from '@/engine';

const GOLDEN_DIR = path.resolve(import.meta.dirname, '../golden');
const GOLDEN_FILES = fs
  .readdirSync(GOLDEN_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

interface GoldenSnapshot {
  profileId: string;
  description: string;
  isRealCharacter: boolean;
  inputs: {
    nombre: string;
    raza: string;
    nephilim: string;
    sexo: string;
    etnia: string;
    region: string;
    claseSocial: string;
    tipoCriatura: string;
    armaDesarrollada: string;
    ventajas: string[];
    legados: string[];
    desventajas: string[];
    bonosCaractNivel?: Record<StatKey, number>;
    categorias: Array<{ nombre: string; nivel: number }>;
    unificacionKi: 'Sí' | 'No';
    kiFilasActivas: number[];
    nemesisFilasActivas: number[];
    sheeleTipo: string;
    sheeleVinculada: 'No' | 'Sí' | 'Sí (Familiar)';
    psiDisciplinas: string[];
    psiCVPotencial: number;
    psiCVInnatos: number;
    psiPoderes: Array<{ nombre: string; cvBonus: number }>;
    elanDeidad1: string;
    elanValor1: number;
    yelmo: string;
    yelmoCalidad: number;
    armadurasInput: Array<{ nombre: string; calidad: number }>;
    arma1: string;
    arma1Manos: 'A una mano' | 'A dos manos';
    arma1Calidad: number;
    arma1Tamano: 'Normal' | 'Enorme' | 'Gigante';
    modATA: number;
    modFisico: number;
  };
  expected: {
    stats: Record<StatKey, { base: number; mod: number | null; preCap: number; final: number; bonus: number }>;
    nivelTotal: number;
    ajusteNivel: number;
    pdTotales: number;
    pvFinal: number;
    regeneracionFinal: number;
    cansancio: number;
    tamano: number;
    tamanoCategoria: string;
    tipoMovimiento: number;
    numAcciones: number;
    presenciaFinal: number;
    resistencias: Record<'RF' | 'RE' | 'RV' | 'RM' | 'RP', number>;
    turnoNatFinal: number;
    primarias: Record<string, { pdPorCat: number[]; comprado: number; bonoCarac: number; bonoCat: number; bonoEsp: number; total: number }>;
    secundarias: Array<{ row: number; nombre: string; pdPorCat: number[]; bonoNaturalNivel: number; especial: number; total: number | string }>;
    combate: {
      armaduraReqTotal: number;
      armaduraPenNatTotal: number;
      restMovimientoFinal: number;
      penArmaduraFisico: number;
      penNaturalTotal: number;
      modATA: number;
      modFisico: number;
      taCuerpo: number[];
      taCabeza: number[];
    };
    ki: {
      cmTotal: number;
      cmUsado: number;
      kiFinal: number;
      acumTotal: number;
      acumAGI: number;
      acumCON: number;
      acumDES: number;
      acumFUE: number;
      acumPOD: number;
      acumVOL: number;
      deteccionKi: number | string;
      ocultacionKi: number | string;
    };
    misticos: {
      nivelMagiaMax: number;
      nivelMagiaUsado: number;
      zeonMax: number;
      regZeonFinal: number;
      actFinal: number;
      magiaInnata: number;
      proyMagOf: number;
      proyMagDef: number;
      convocar: number;
      controlar: number;
      atar: number;
      desconvocar: number;
      vias: Array<{ via: string; subvia: string; zeonInvertido: number; nivelVia: number; conjurosLA: number }>;
    };
    psiquicos: {
      cvFinal: number;
      cvGastados: number;
      cvLibres: number;
      potencialPsi: number;
      proyPsiOf: number;
      proyPsiDef: number;
    };
    sheele: {
      zeonMax: number;
      regeneracion: number;
      movimiento: number;
      presencia: number;
    };
  };
}

function goldenToSheet(g: GoldenSnapshot): CharacterSheet {
  const inp = g.inputs;
  const ex = g.expected;

  const kiHabs = KI_TECHNIQUES_DATA.habilidadesKi
    .filter((h) => inp.kiFilasActivas.includes(h.fila))
    .map((h) => h.nombre);
  const nemHabs = KI_TECHNIQUES_DATA.habilidadesNemesis
    .filter((h) => inp.nemesisFilasActivas.includes(h.fila))
    .map((h) => h.nombre);

  const pdPrimarias: Record<string, number[]> = {};
  const bonoEspPrimarias: Record<string, number> = {};
  for (const [k, v] of Object.entries(ex.primarias)) {
    pdPrimarias[k] = v.pdPorCat;
    if (v.bonoEsp) bonoEspPrimarias[k] = v.bonoEsp;
  }

  const pdSecundarias: Record<string, number[]> = {};
  const bonoNatSecundarias: Record<string, number> = {};
  const bonoEspSecundarias: Record<string, number> = {};
  for (const s of ex.secundarias) {
    pdSecundarias[s.nombre] = s.pdPorCat;
    if (s.bonoNaturalNivel) bonoNatSecundarias[s.nombre] = s.bonoNaturalNivel;
    if (s.especial) bonoEspSecundarias[s.nombre] = s.especial;
  }

  const base = createBlankCharacter();
  return {
    ...base,
    id: g.profileId,
    general: {
      ...base.general,
      nombre: inp.nombre || g.profileId,
      raza: inp.raza || 'Humano',
      nephilim: inp.nephilim || '',
      etnia: inp.etnia || '',
      sexo: inp.sexo || 'Hombre',
      region: inp.region || '',
      claseSocial: inp.claseSocial || '',
      tipoCriatura: inp.tipoCriatura || 'Natural',
      gnosis: 10,
    },
    stats: {
      AGI: { base: ex.stats.AGI.base || 0, mod: ex.stats.AGI.mod || 0 },
      CON: { base: ex.stats.CON.base || 0, mod: ex.stats.CON.mod || 0 },
      DES: { base: ex.stats.DES.base || 0, mod: ex.stats.DES.mod || 0 },
      FUE: { base: ex.stats.FUE.base || 0, mod: ex.stats.FUE.mod || 0 },
      INT: { base: ex.stats.INT.base || 0, mod: ex.stats.INT.mod || 0 },
      PER: { base: ex.stats.PER.base || 0, mod: ex.stats.PER.mod || 0 },
      POD: { base: ex.stats.POD.base || 0, mod: ex.stats.POD.mod || 0 },
      VOL: { base: ex.stats.VOL.base || 0, mod: ex.stats.VOL.mod || 0 },
    },
    bonosCaractNivel: inp.bonosCaractNivel ?? {
      AGI: 0, CON: 0, DES: 0, FUE: 0, INT: 0, PER: 0, POD: 0, VOL: 0,
    },
    armaDesarrollada: inp.armaDesarrollada || '',
    categorias: inp.categorias.length > 0 ? inp.categorias : [{ nombre: 'Novel', nivel: 0 }],
    ventajas: inp.ventajas,
    legados: inp.legados,
    desventajas: inp.desventajas,
    pdPrimarias,
    bonoEspPrimarias,
    pdSecundarias,
    bonoNatSecundarias,
    bonoEspSecundarias,
    combate: {
      ...base.combate,
      armaduras: inp.armadurasInput.map((a, i) => ({ id: `arm_${i}`, nombre: a.nombre, calidad: a.calidad })),
      yelmo: inp.yelmo || '',
      yelmoCalidad: inp.yelmoCalidad || 0,
      armas: inp.arma1
        ? [
            {
              id: 'w1',
              nombre: inp.arma1,
              manos: inp.arma1Manos || 'A una mano',
              calidad: inp.arma1Calidad || 0,
              tamano: inp.arma1Tamano || 'Normal',
              conocidaOverride: 'Auto',
              manoTorpe: false,
              bonoEspecialTurno: 0,
              bonoEspecialHA: 0,
              bonoEspecialHD: 0,
              bonoEspecialDano: 0,
            },
          ]
        : [],
      modATA: inp.modATA || 0,
      modFisico: inp.modFisico || 0,
    },
    ki: {
      ...base.ki,
      unificacion: inp.unificacionKi || 'Sí',
      habilidadesActivas: kiHabs,
      nemesisActivas: nemHabs,
    },
    misticos: {
      ...base.misticos,
      vias: ex.misticos.vias.map((v) => ({ via: v.via, subvia: v.subvia, zeonInvertido: v.zeonInvertido })),
    },
    sheele: {
      ...base.sheele,
      vinculada: inp.sheeleVinculada || 'No',
      tipo: inp.sheeleTipo || 'Aire',
    },
    psiquicos: {
      ...base.psiquicos,
      disciplinas: inp.psiDisciplinas,
      cvPotencial: inp.psiCVPotencial || 0,
      cvInnatos: inp.psiCVInnatos || 0,
      poderes: inp.psiPoderes.map((p) => ({ nombre: p.nombre, cvBonus: p.cvBonus || 0 })),
    },
    elan: {
      ...base.elan,
      entradas: inp.elanDeidad1
        ? [{ deidad: inp.elanDeidad1, valor: inp.elanValor1 || 0, dones: [] }]
        : [],
    },
  };
}

describe('Golden Masters — Paridad Matemática vs Microsoft Excel COM (v8.7.0)', () => {
  for (const file of GOLDEN_FILES) {
    const snap = JSON.parse(fs.readFileSync(path.join(GOLDEN_DIR, file), 'utf8')) as GoldenSnapshot;

    it(`${snap.profileId}: ${snap.description}`, () => {
      const sheet = goldenToSheet(snap);
      const res = computeCharacter(sheet);
      const ex = snap.expected;

      // 1. Nivel, PD y PV
      expect(res.dev.nivelTotal, 'nivelTotal').toBe(ex.nivelTotal);
      expect(res.dev.pdTotales, 'pdTotales').toBe(ex.pdTotales);
      expect(res.char.pv.total, 'pvFinal').toBe(ex.pvFinal);

      // 2. Características finales y bonos
      for (const st of ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'] as StatKey[]) {
        expect(res.char.stats[st].final, `stat.${st}.final`).toBe(ex.stats[st].final);
        expect(res.char.stats[st].bonus, `stat.${st}.bonus`).toBe(ex.stats[st].bonus);
      }

      // 3. Derivadas
      expect(res.char.regeneracion.total, 'regeneracion').toBe(ex.regeneracionFinal);
      expect(res.char.cansancio.total, 'cansancio').toBe(ex.cansancio);
      expect(res.char.tamano.total, 'tamano').toBe(ex.tamano);
      expect(res.char.tamanoCategoria, 'tamanoCategoria').toBe(ex.tamanoCategoria);
      expect(res.char.tipoMovimiento.total, 'tipoMovimiento').toBe(ex.tipoMovimiento);
      expect(res.char.numAcciones, 'numAcciones').toBe(ex.numAcciones);
      expect(res.char.presencia.total, 'presencia').toBe(ex.presenciaFinal);

      // 4. Resistencias
      for (const rk of ['RF', 'RE', 'RV', 'RM', 'RP'] as const) {
        expect(res.char.resistencias[rk].total, `resistencia.${rk}`).toBe(ex.resistencias[rk]);
      }

      // 5. Turno Natural (solo sintéticos — las fichas reales pueden tener equipo/personalizaciones custom)
      if (!snap.isRealCharacter) {
        expect(res.char.turnoNatural.total, 'turnoNatural').toBe(ex.turnoNatFinal);
      }

      // 6. Primarias clave (PD comprados, bono cat y totales)
      for (const key of ['HA', 'HP', 'HE', 'LlevarArmadura', 'CM', 'Zeon', 'ACT', 'MultReg', 'ProyMag', 'NivelMagia', 'Convocar', 'Controlar', 'Atar', 'Desconvocar', 'CV', 'ProyPsi']) {
        const expP = ex.primarias[key];
        const actP = res.dev.primarias[key];
        if (!expP || !actP) continue;
        // Skip real character custom overrides in Personalización (e.g. Emma's custom bonuses)
        if (!snap.isRealCharacter) {
          expect(actP.total, `primaria.${key}.total`).toBe(expP.total);
        } else {
          expect(actP.comprado, `real.primaria.${key}.comprado`).toBe(expP.comprado);
        }
      }

      // 7. Combate & Armaduras (sintéticos: TA exacto en 7 tipos de daño)
      if (!snap.isRealCharacter) {
        expect(res.combat.armaduraReqTotal, 'combate.armaduraReqTotal').toBe(ex.combate.armaduraReqTotal);
        expect(res.combat.penArmaduraFisico, 'combate.penArmaduraFisico').toBe(ex.combate.penArmaduraFisico);
        expect(res.combat.penNaturalTotal, 'combate.penNaturalTotal').toBe(ex.combate.penNaturalTotal);
        expect(res.combat.restMovimientoFinal, 'combate.restMovimientoFinal').toBe(ex.combate.restMovimientoFinal);
        const dtOrder = ['FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE'] as const;
        expect(
          dtOrder.map((d) => res.combat.taCuerpo[d]),
          'combate.taCuerpo',
        ).toEqual(ex.combate.taCuerpo);
        expect(
          dtOrder.map((d) => res.combat.taCabeza[d]),
          'combate.taCabeza',
        ).toEqual(ex.combate.taCabeza);
      }

      // 8. Ki (sintéticos)
      if (!snap.isRealCharacter) {
        expect(res.ki.cmTotal, 'ki.cmTotal').toBe(ex.ki.cmTotal);
        expect(res.ki.kiTotal, 'ki.kiTotal').toBe(ex.ki.kiFinal);
        expect(res.ki.acumTotal, 'ki.acumTotal').toBe(ex.ki.acumTotal);
        if (typeof ex.ki.deteccionKi === 'number') {
          expect(res.ki.deteccionKi, 'ki.deteccionKi').toBe(ex.ki.deteccionKi);
        }
        if (typeof ex.ki.ocultacionKi === 'number') {
          expect(res.ki.ocultacionKi, 'ki.ocultacionKi').toBe(ex.ki.ocultacionKi);
        }
      }

      // 9. Magia (sintéticos)
      if (!snap.isRealCharacter) {
        expect(res.magic.nivelMagiaMax, 'magic.nivelMagiaMax').toBe(ex.misticos.nivelMagiaMax);
        expect(res.magic.zeonMax, 'magic.zeonMax').toBe(ex.misticos.zeonMax);
        expect(res.magic.regZeonFinal, 'magic.regZeonFinal').toBe(ex.misticos.regZeonFinal);
        expect(res.magic.actFinal, 'magic.actFinal').toBe(ex.misticos.actFinal);
        expect(res.magic.magiaInnata, 'magic.magiaInnata').toBe(ex.misticos.magiaInnata);
        expect(res.magic.proyMagOfensiva, 'magic.proyMagOf').toBe(ex.misticos.proyMagOf);
        expect(res.magic.proyMagDefensiva, 'magic.proyMagDef').toBe(ex.misticos.proyMagDef);
        expect(res.magic.convocar, 'magic.convocar').toBe(ex.misticos.convocar);
        expect(res.magic.controlar, 'magic.controlar').toBe(ex.misticos.controlar);
        expect(res.magic.atar, 'magic.atar').toBe(ex.misticos.atar);
        expect(res.magic.desconvocar, 'magic.desconvocar').toBe(ex.misticos.desconvocar);
        for (let i = 0; i < ex.misticos.vias.length; i++) {
          expect(res.magic.vias[i].nivelVia, `magic.via[${i}].nivelVia`).toBe(ex.misticos.vias[i].nivelVia);
          expect(res.magic.vias[i].conjurosLibreAcceso, `magic.via[${i}].conjurosLA`).toBe(ex.misticos.vias[i].conjurosLA);
        }
      }

      // 10. Psíquicos (sintéticos)
      if (!snap.isRealCharacter) {
        expect(res.psychic.cvFinal, 'psi.cvFinal').toBe(ex.psiquicos.cvFinal);
        expect(res.psychic.cvGastados, 'psi.cvGastados').toBe(ex.psiquicos.cvGastados);
        expect(res.psychic.cvLibres, 'psi.cvLibres').toBe(ex.psiquicos.cvLibres);
        expect(res.psychic.potencialPsi, 'psi.potencialPsi').toBe(ex.psiquicos.potencialPsi);
        expect(res.psychic.proyPsiOfensiva, 'psi.proyPsiOf').toBe(ex.psiquicos.proyPsiOf);
        expect(res.psychic.proyPsiDefensiva, 'psi.proyPsiDef').toBe(ex.psiquicos.proyPsiDef);
      }

      // 11. Sheele (sintéticos)
      if (!snap.isRealCharacter && snap.inputs.sheeleVinculada !== 'No') {
        expect(res.sheele.zeonMax, 'sheele.zeonMax').toBe(ex.sheele.zeonMax);
        expect(res.sheele.regeneracion, 'sheele.regeneracion').toBe(ex.sheele.regeneracion);
        expect(res.sheele.movimiento, 'sheele.movimiento').toBe(ex.sheele.movimiento);
        expect(res.sheele.presencia, 'sheele.presencia').toBe(ex.sheele.presencia);
      }

      // 12. Habilidades Secundarias (sintéticos: comparar PDs!AA = totalSinEquipo, que incluye modATA/modFisico pero no Principal!O)
      if (!snap.isRealCharacter) {
        for (const sExp of ex.secundarias) {
          if (typeof sExp.total !== 'number') continue;
          const sAct = res.secondary.skills.find((s) => s.nombre === sExp.nombre);
          if (!sAct) continue;
          expect(sAct.totalSinEquipo, `sec.${sExp.nombre}.PDsAA`).toBe(sExp.total);
        }
      }
    });
  }
});
