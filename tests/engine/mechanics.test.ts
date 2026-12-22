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
});
