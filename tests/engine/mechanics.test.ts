import { describe, expect, it } from 'vitest';
import {
  computeCharacter,
  createBlankCharacter,
  createStarterPresets,
  determineWeaponFamiliarity,
  duplicateCharacter,
  evaluateKiTechnique,
  exportCharacterJson,
  importCharacterJson,
  levelUpCharacter,
} from '@/engine';

describe('Mecánicas del Motor de Reglas', () => {
  it('calcula correctamente la familiaridad de armas (Tablas!L644)', () => {
    expect(determineWeaponFamiliarity('Espada larga', 'Espada', '-', ['Espada larga'], [])).toBe('Conocida');
    expect(determineWeaponFamiliarity('Espada bastarda', 'Espada', 'A dos manos', [], ['Espada', 'A dos manos'])).toBe('Similar');
    expect(determineWeaponFamiliarity('Espada bastarda', 'Espada', 'A dos manos', [], ['Espada'])).toBe('Mixta');
    expect(determineWeaponFamiliarity('Látigo', 'Cuerda', '-', [], ['Espada'])).toBe('Distinta');
  });

  it('evalúa técnicas de Ki personalizadas y valida límites de nivel', () => {
    const tech = evaluateKiTechnique({
      id: 't1',
      nombre: 'Corte Carmesí',
      nivel: 1,
      descripcion: 'Ataque rápido',
      mantenida: false,
      combinable: false,
      efectos: [{ id: 'e1', efecto: 'Habilidad De Ataque', opcion: '+25', esPrimario: true, esElementoOpcional: false }],
      desventajas: [{ id: 'd1', desventaja: 'Agotamiento', opcion: '-2 Cansancio' }],
      elementos: ['Fuego'],
      reduccionCM: 0,
      reduccionKi: 0,
    });
    expect(tech.cmBase).toBe(0);
    expect(tech.cmFinal).toBe(20); // mínimo Nivel 1
    expect(tech.costeKiTotal).toBe(3);
    expect(tech.esValida).toBe(true);
  });

  it('exporta, importa, duplica y sube de nivel personajes sin pérdida de integridad Zod', () => {
    const [guerrero] = createStarterPresets();
    const json = exportCharacterJson(guerrero);
    const reimported = importCharacterJson(json);
    expect(reimported.general.nombre).toBe(guerrero.general.nombre);
    expect(reimported.id).not.toBe(guerrero.id);

    const dup = duplicateCharacter(guerrero);
    expect(dup.general.nombre).toContain('(Copia)');

    const lvUp = levelUpCharacter(guerrero);
    expect(lvUp.categorias[0].nivel).toBe(guerrero.categorias[0].nivel + 1);
    const c1 = computeCharacter(guerrero);
    const c2 = computeCharacter(lvUp);
    expect(c2.dev.pdTotales).toBe(c1.dev.pdTotales + 100);
  });

  it('detecta excesos de PD y desequilibrio Ataque/Defensa', () => {
    const pj = createBlankCharacter({
      categorias: [{ nombre: 'Guerrero', nivel: 1 }],
      pdPrimarias: { HA: [400], HP: [200] },
    });
    const res = computeCharacter(pj);
    expect(res.warnings.some((w) => w.id === 'limit-atk-def-50')).toBe(true);
    expect(res.warnings.some((w) => w.id === 'imbalance-ha-hd')).toBe(true);
  });

  it('expone breakdowns transparentes en características, combate, magia, Ki y psíquica', () => {
    const [, hechicera] = createStarterPresets();
    const res = computeCharacter(hechicera);
    expect(res.char.pv.items.length).toBeGreaterThanOrEqual(3);
    expect(res.magic.breakdown.zeonMax.items.length).toBeGreaterThanOrEqual(2);
    expect(res.char.turnoNatural.items.length).toBeGreaterThanOrEqual(3);
  });

  it('calcula daño desarmado con Tabla_CreaciónSeres col 7 (atFisico) y fallback en Artes Marciales avanzadas (Combate!L21)', () => {
    // FUE 6 (+5), Tamaño Medio -> atFisico = 10 -> 10 + 5 = 15 (NO 40 + 5 = 45)
    const pj = createBlankCharacter({
      stats: {
        AGI: { base: 5, mod: 0 }, CON: { base: 5, mod: 0 }, DES: { base: 5, mod: 0 }, FUE: { base: 6, mod: 0 },
        INT: { base: 5, mod: 0 }, PER: { base: 5, mod: 0 }, POD: { base: 5, mod: 0 }, VOL: { base: 5, mod: 0 },
      },
    });
    expect(computeCharacter(pj).combat.sinArmas.dano).toBe(15);

    // Con Emp (Base) que tiene E=0 en Tablas, cae al daño base desarmado (15) en vez de dar 0
    pj.combate.artesMarciales = ['Emp (Base)'];
    expect(computeCharacter(pj).combat.sinArmas.dano).toBe(15);

    // Con Boxeo (Base): 10 + 2*Bono_Fue (+5) = 20
    pj.combate.artesMarciales = ['Boxeo (Base)'];
    expect(computeCharacter(pj).combat.sinArmas.dano).toBe(20);

    // Con Moai Thai (Supremo): 20 + 4*Bono_Fue (+5) = 40
    pj.combate.artesMarciales = ['Moai Thai (Supremo)'];
    expect(computeCharacter(pj).combat.sinArmas.dano).toBe(40);

    // Con Tai Chi (Base) y POD 8 (+10): 20 + 10 = 30
    pj.stats.POD.base = 8;
    pj.combate.artesMarciales = ['Tai Chi (Base)'];
    expect(computeCharacter(pj).combat.sinArmas.dano).toBe(30);
  });

  it('aplica Metamagia: Regeneración zeónica avanzada (PDs!W95), Proyección determinada y Conjuro especializado', () => {
    // Ejemplo oficial de Arcana Exxet pág. 25: ACT 40 + 2 esferas (+20) + Rec. sup. (1) = (40+20)*2 = 120
    const pj = createBlankCharacter({
      stats: {
        AGI: { base: 5, mod: 0 }, CON: { base: 5, mod: 0 }, DES: { base: 5, mod: 0 }, FUE: { base: 5, mod: 0 },
        INT: { base: 10, mod: 0 }, PER: { base: 5, mod: 0 }, POD: { base: 8, mod: 0 }, VOL: { base: 5, mod: 0 },
      },
      ventajas: ['Don', 'Rec. superior de magia (1)'],
      misticos: {
        vias: [],
        conjurosVia: [],
        conjurosLibreAcceso: [],
        especialidadConjurador: '',
        teorema: 'General',
        invocaciones: [],
        desequilibrioOfensivo: 0,
        bonoEspZeon: 0,
        bonoEspACT: 0,
        bonoEspConvocar: 0,
        bonoEspControlar: 0,
        bonoEspAtar: 0,
        bonoEspDesconvocar: 0,
        usarMetamagia: true,
        metamagiaActiva: [
          '55_18', // Regeneración zeónica avanzada
          '59_24', // Regeneración zeónica avanzada
          '50_18', // Proyección mágica determinada
          '50_21', // Proyección mágica determinada
          '11_24', // Conjuro especializado Nv 30
          '20_24', // Conjuro especializado Nv 60
        ],
        zeonOfudas: 0,
        mantenimientosActivos: 0,
      },
    });
    const res = computeCharacter(pj);
    expect(res.magic.metamagicEffects.regZeonSpheres).toBe(2);
    expect(res.magic.metamagicEffects.regZeonBonus).toBe(20);
    // POD 8 -> ACT base 10 -> MultReg = 10 + 20 = 30 -> con Rec. sup. (1) => 60
    expect(res.magic.regZeonBase).toBe(60);
    expect(res.magic.metamagicEffects.proyDeterminadaSpheres).toBe(2);
    expect(res.magic.metamagicEffects.proyDeterminadaUnlocked.map((u) => u.dif)).toEqual([120, 140]);
    expect(res.magic.metamagicEffects.conjuroEspLimits).toEqual([30, 60]);
  });
});
