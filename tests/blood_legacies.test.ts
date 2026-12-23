import { describe, expect, it } from 'vitest';
import { ADVANTAGES_DATA } from '@/data';
import {
  checkArsMagnusEligibility,
  checkBloodLegacyEligibility,
  computeCharacter,
  createBlankCharacter,
  validateCharacterRules,
} from '@/engine';

describe('Legados de Sangre y Sangre Antigua (paridad Excel v8.7.0 + Dominus Exxet)', () => {
  it('incluye los 27 legados oficiales con descripción completa, resumen, poderes y cita PDF', () => {
    expect(ADVANTAGES_DATA.legadosDeSangre).toHaveLength(27);
    for (const leg of ADVANTAGES_DATA.legadosDeSangre) {
      expect(leg.descripcion.startsWith(',')).toBe(false);
      expect(leg.descripcionPdf && leg.descripcionPdf.length > 60, `descripcionPdf corta en ${leg.nombre}`).toBe(true);
      expect(leg.resumenEfectos && leg.resumenEfectos.length > 20, `resumenEfectos vacío en ${leg.nombre}`).toBe(true);
      expect(leg.poderes && leg.poderes.length > 0, `poderes vacío en ${leg.nombre}`).toBe(true);
      expect(leg.fuentePdf).toContain('Dominus Exxet');
      expect(leg.paginaPdf).toBeGreaterThanOrEqual(75);
      expect(leg.paginaPdf).toBeLessThanOrEqual(81);
    }
  });

  it('mantiene las diferencias exactas entre los 8 Aeon (Niflheim/Rudraksha/Toa sin Empatía; Ran sin Afinidad)', () => {
    const byName = new Map(ADVANTAGES_DATA.legadosDeSangre.map((l) => [l.nombre, l]));
    expect(byName.get('Sangre de Aeon: Niflheim')?.poderes).not.toContain('Empatía hacia un Elemento (Frío)');
    expect(byName.get('Sangre de Aeon: Rudraksha')?.poderes).not.toContain('Empatía hacia un Elemento (Electricidad)');
    expect(byName.get('Sangre de Aeon: Toa')?.poderes).not.toContain('Empatía hacia un Elemento (Tierra)');
    expect(byName.get('Sangre de Aeon: Ran')?.poderes).not.toContain('Afinidad Elemental (Agua)');
    expect(byName.get('Sangre de Aeon: Ran')?.poderes).toContain('Empatía hacia un Elemento (Agua)');
    expect(byName.get('Sangre de Aeon: Kagutsuchi')?.poderes).toEqual([
      'Afinidad Elemental (Fuego)',
      'Empatía hacia un Elemento (Fuego)',
    ]);
  });

  it('enriquece la ventaja Sangre Antigua con Gaia Vol. I pág. 284 y referencias a Sólomon', () => {
    const sa = ADVANTAGES_DATA.ventajasYDesventajas.find((v) => v.nombre === 'Sangre Antigua');
    expect(sa).toBeDefined();
    expect(sa?.coste).toBe(2);
    expect(sa?.fuentePdf).toContain('Gaia_Volumen_I');
    expect(sa?.paginaPdf).toBe(284);
    expect(sa?.descripcionPdf).toContain('Legado de Sólomon');
  });

  it('aplica +1 Regeneración con Toa (Principal!AQ19) y +20 RV con Esencia Venenosa (Principal!J60)', () => {
    const base = createBlankCharacter({ legados: [] });
    const cBase = computeCharacter(base);

    const withToa = createBlankCharacter({ legados: ['Sangre de Aeon: Toa'] });
    const cToa = computeCharacter(withToa);
    expect(cToa.char.regeneracion.total).toBe(cBase.char.regeneracion.total + 1);
    expect(cToa.char.recordatorioAfinidadElemental).toBe('+20 Resistencias afines: Legado');

    const withVeneno = createBlankCharacter({ legados: ['Esencia Venenosa'] });
    const cVen = computeCharacter(withVeneno);
    expect(cVen.char.resistencias.RV.total).toBe(cBase.char.resistencias.RV.total + 20);
    expect(cVen.char.recordatorioAfinidadElemental).toBe('');

    const withRan = createBlankCharacter({ legados: ['Sangre de Aeon: Ran'] });
    expect(computeCharacter(withRan).char.recordatorioAfinidadElemental).toBe('');
  });

  it('replica Principal!Y24 (+1 Nivel vs +1 PC por legado, excepto Armas Naturales 2 que cuesta 1 fijo)', () => {
    const std = createBlankCharacter({
      legados: ['Armas Naturales (1)', 'Armas Naturales (2)', 'Sangre Eterna'],
      ajusteLegadosComoNivel: true,
    });
    const cStd = computeCharacter(std);
    expect(cStd.char.ajusteNivel.total).toBe(1);
    expect(cStd.pcResumen.legados).toBe(3); // 1 + 1 + 1

    const opt = createBlankCharacter({
      legados: ['Armas Naturales (1)', 'Armas Naturales (2)', 'Sangre Eterna'],
      ajusteLegadosComoNivel: false,
    });
    const cOpt = computeCharacter(opt);
    expect(cOpt.char.ajusteNivel.total).toBe(0);
    // Armas Naturales (1): 1+1=2; Armas Naturales (2): 1 fijo; Sangre Eterna: 1+1=2 -> 5 PC
    expect(cOpt.pcResumen.legados).toBe(5);
  });

  it('valida los prerrequisitos exactos de Ars Magnus ligados a Legados (Haima, Eliodón, Sellos del Dragón)', () => {
    const base = createBlankCharacter({
      stats: {
        AGI: { base: 10, mod: 0 },
        CON: { base: 10, mod: 0 },
        DES: { base: 10, mod: 0 },
        FUE: { base: 10, mod: 0 },
        INT: { base: 6, mod: 0 },
        PER: { base: 6, mod: 0 },
        POD: { base: 6, mod: 0 },
        VOL: { base: 10, mod: 0 },
      },
      pdPrimarias: { HA: [400], HP: [400] },
      legados: [],
    });
    const cBase = computeCharacter(base);
    expect(checkArsMagnusEligibility('Haima: Sombra de Sangre', base, cBase).available).toBe(false);
    expect(checkArsMagnusEligibility('Transformación: Eliodón', base, cBase).available).toBe(false);
    expect(checkArsMagnusEligibility('Transformación: Los Sellos del Dragón', base, cBase).available).toBe(false);

    const withLegs = {
      ...base,
      legados: ['Sangre Eterna', 'Sangre de Grandes Bestias (1)', 'Sangre de El Dragón'],
    };
    const cLegs = computeCharacter(withLegs);
    expect(checkArsMagnusEligibility('Haima: Sombra de Sangre', withLegs, cLegs).available).toBe(true);
    expect(checkArsMagnusEligibility('Transformación: Eliodón', withLegs, cLegs).available).toBe(true);
    expect(checkArsMagnusEligibility('Transformación: Los Sellos del Dragón', withLegs, cLegs).available).toBe(true);
  });

  it('advierte sobre Armas Naturales (2) sin (1), rangos duplicados de Grandes Bestias y Legado de Sólomon sin Sangre Antigua', () => {
    const bad = createBlankCharacter({
      legados: ['Armas Naturales (2)', 'Sangre de Grandes Bestias (1)', 'Sangre de Grandes Bestias (2)'],
      ki: {
        ...createBlankCharacter().ki,
        tecnicas: [
          {
            id: 'sol1',
            nombre: 'Protocolo Defensivo DT-01: Pantalla',
            nivel: 1,
            escuela: 'Legado de Sólomon',
            cmFijo: 50,
            kiFijo: 27,
            combinable: false,
            mantenida: true,
            sostenimiento: 'Ninguno',
            reduccionKi: 0,
            reduccionCM: 0,
            descripcion: '',
            efectos: [],
            desventajas: [],
            elementos: [],
          },
        ],
      },
    });
    const cBad = computeCharacter(bad);
    expect(checkBloodLegacyEligibility('Armas Naturales (2)', createBlankCharacter(), computeCharacter(createBlankCharacter())).available).toBe(false);
    const report = validateCharacterRules(bad, cBad);
    const ids = report.all.map((a) => a.id);
    expect(ids).toContain('leg-armas-nat-2-missing-1');
    expect(ids).toContain('leg-grandes-bestias-duplicado');
    expect(ids).toContain('solomon-requires-sangre-antigua');
  });
});
