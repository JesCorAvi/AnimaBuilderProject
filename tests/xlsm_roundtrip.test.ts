/**
 * Prueba Round-Trip EXHAUSTIVA con las 4 fichas reales de ./referencia/
 * usando EXACTAMENTE el mismo importador client-side `importAnimaXlsm()` del navegador.
 *
 * Verifica:
 * - 24/24 checks base (Nivel, PDs, PV, Reg, Cansancio, Tamaño, Movimiento, Presencia, 8 Stats, 5 Res, HA/HP/HE)
 * - 56/56 habilidades secundarias sin NINGUNA discrepancia (incl. Apto/Apr. innato y atributos extra)
 * - TA Cuerpo/Cabeza en los 7 tipos de daño (FIL..ENE)
 * - Ki, Némesis y las técnicas creadas en `Creación de Técnicas` (equipadas y en reserva)
 * - Místicos, conjuros seleccionados, conjuros de Libre Acceso, Metamagia y grimorios
 * - PC libres exactos (incl. ventajas personalizadas y los 27 legados oficiales)
 * - Identidad, idiomas + notas, inventario limpio (sin cabeceras), artefactos, títulos, imágenes ancladas,
 *   escudos, munición, tablas de armas, armas adicionales, preferencias de Resumen y notas extra.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CharacterSheetSchema, DAMAGE_TYPE_KEYS } from '@/engine';
import { importAnimaXlsm } from '@/importers/xlsmImporter';

const REF_DIR = path.resolve(import.meta.dirname, '../referencia');

const REAL_SHEETS = [
  {
    file: 'Corvis Ul Del Saeros - Hechicero LV 3.xlsm',
    expectedName: 'Corvis Ul Del Saeros',
    expectedPcLibres: -3,
    allowKiCmDiff: false,
    expectedMinWarnings: 0,
  },
  {
    file: 'Drago 2.xlsm',
    expectedName: 'Drago Zekros',
    expectedPcLibres: -3,
    // Ki!Q27 ('Eliminación de peso') guardado como texto "10": Excel lo ignora (130), app suma 140 real + warning.
    allowKiCmDiff: true,
    expectedMinWarnings: 2,
  },
  {
    file: 'Ficha Emma 6 - tecnicista.xlsm',
    expectedName: 'Emma Fiore',
    expectedPcLibres: -4,
    allowKiCmDiff: false,
    expectedMinWarnings: 3,
  },
  {
    file: 'Ficha Ryden 5.xlsm',
    expectedName: 'Ryden',
    expectedPcLibres: 0,
    allowKiCmDiff: false,
    expectedMinWarnings: 0,
  },
  {
    file: 'Ficha Anima v8.7.0 - mentalista.xlsm',
    expectedName: 'Personaje Importado',
    expectedPcLibres: 0,
    allowKiCmDiff: false,
    expectedMinWarnings: 0,
  },
];

function assertNoBrokenNumbers(obj: unknown, trail = 'root'): void {
  if (typeof obj === 'number') {
    expect(Number.isNaN(obj), `NaN en ${trail}`).toBe(false);
    expect(Number.isFinite(obj), `Infinity en ${trail}`).toBe(true);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => assertNoBrokenNumbers(v, `${trail}[${i}]`));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'breakdown' || k === 'warnings') continue;
      assertNoBrokenNumbers(v, `${trail}.${k}`);
    }
  }
}

describe('Round-Trip Importador Client-Side .xlsm (4 fichas reales ./referencia/)', () => {
  for (const entry of REAL_SHEETS) {
    it(`importa y recalcula al 100 % ${entry.file}`, () => {
      const bytes = fs.readFileSync(path.join(REF_DIR, entry.file));
      const res = importAnimaXlsm(bytes);

      expect(res.sheet.general.nombre.trim()).toBe(entry.expectedName);
      expect(CharacterSheetSchema.safeParse(res.sheet).success, `${entry.file} schema válido`).toBe(true);
      expect(res.totalChecks).toBeGreaterThanOrEqual(24);
      expect(res.warnings.length).toBeGreaterThanOrEqual(entry.expectedMinWarnings);

      // 0 discrepancias en los 24 checks base
      const mismatches = res.checks.filter((c) => !c.match);
      expect(
        mismatches,
        `Discrepancias base en ${entry.file}: ${JSON.stringify(mismatches)}`,
      ).toHaveLength(0);

      // PC Libres exactos (Principal!J34)
      expect(res.computed.pcResumen.libres, `${entry.file} pcResumen.libres`).toBe(entry.expectedPcLibres);

      // TA Cuerpo y Cabeza por los 7 tipos de daño (FIL..ENE)
      DAMAGE_TYPE_KEYS.forEach((dt, idx) => {
        const expC = res.cached.combate.taCuerpo[idx];
        const expH = res.cached.combate.taCabeza[idx];
        if (expC !== undefined && Number.isFinite(expC)) {
          expect(res.computed.combat.taCuerpo[dt], `${entry.file} taCuerpo.${dt}`).toBe(expC);
        }
        if (expH !== undefined && Number.isFinite(expH)) {
          expect(res.computed.combat.taCabeza[dt], `${entry.file} taCabeza.${dt}`).toBe(expH);
        }
      });

      // Habilidades Primarias totales
      for (const [k, v] of Object.entries(res.cached.primarias)) {
        if (v.total !== null) {
          expect(res.computed.dev.primarias[k]?.total, `${entry.file} prim.${k}`).toBe(v.total);
        }
      }

      // 56/56 Habilidades Secundarias EXACTAS (sin excepciones!)
      expect(res.computed.secondary.skills).toHaveLength(56);
      const secDiffs: Array<{ nombre: string; excel: number; app: number }> = [];
      res.cached.secundarias.forEach((s, idx) => {
        const skill = res.computed.secondary.skills[idx];
        if (s.total !== null && skill && s.total !== skill.totalSinEquipo) {
          secDiffs.push({ nombre: skill.nombre, excel: s.total, app: skill.totalSinEquipo });
        }
      });
      expect(
        secDiffs,
        `Discrepancias en secundarias de ${entry.file}: ${JSON.stringify(secDiffs)}`,
      ).toHaveLength(0);

      // Ninguna cabecera basura en el inventario
      const bannedHeaders = new Set([
        'Experiencia',
        'Exp actual',
        'Equipo de combate',
        'Vestimenta / Complementos / Accesorios',
        'Artefactos',
        'Títulos y Posesiones',
      ]);
      for (const item of res.sheet.inventario) {
        expect(bannedHeaders.has(item.nombre), `${entry.file} cabecera basura en inventario: ${item.nombre}`).toBe(false);
      }

      // Ki / Místicos / Psíquicos
      if (res.cached.ki.cmTotal !== null) {
        expect(res.computed.ki.cmTotal, `${entry.file} ki.cmTotal`).toBe(res.cached.ki.cmTotal);
      }
      if (res.cached.ki.kiFinal !== null) {
        expect(res.computed.ki.kiTotal, `${entry.file} ki.kiTotal`).toBe(res.cached.ki.kiFinal);
      }
      if (res.cached.ki.acumTotal !== null) {
        expect(res.computed.ki.acumTotal, `${entry.file} ki.acumTotal`).toBe(res.cached.ki.acumTotal);
      }
      if (!entry.allowKiCmDiff && res.cached.ki.cmUsado !== null) {
        expect(res.computed.ki.cmUsado, `${entry.file} ki.cmUsado`).toBe(res.cached.ki.cmUsado);
      }
      if (res.cached.misticos.zeonMax !== null) {
        expect(res.computed.magic.zeonMax, `${entry.file} magic.zeonMax`).toBe(res.cached.misticos.zeonMax);
      }
      if (res.cached.misticos.regZeonFinal !== null) {
        expect(res.computed.magic.regZeonFinal, `${entry.file} magic.regZeonFinal`).toBe(res.cached.misticos.regZeonFinal);
      }
      if (res.cached.misticos.actFinal !== null) {
        expect(res.computed.magic.actFinal, `${entry.file} magic.actFinal`).toBe(res.cached.misticos.actFinal);
      }
      if (res.cached.misticos.nivelMagiaMax !== null) {
        expect(res.computed.magic.nivelMagiaMax, `${entry.file} magic.nivelMagiaMax`).toBe(res.cached.misticos.nivelMagiaMax);
      }
      if (res.cached.misticos.nivelMagiaUsado !== null) {
        expect(res.computed.magic.nivelMagiaUsado, `${entry.file} magic.nivelMagiaUsado`).toBe(res.cached.misticos.nivelMagiaUsado);
      }
      if (res.cached.misticos.proyMagOf !== null) {
        expect(res.computed.magic.proyMagOfensiva, `${entry.file} magic.proyMagOf`).toBe(res.cached.misticos.proyMagOf);
      }
      if (res.cached.misticos.proyMagDef !== null) {
        expect(res.computed.magic.proyMagDefensiva, `${entry.file} magic.proyMagDef`).toBe(res.cached.misticos.proyMagDef);
      }
      if (res.cached.psiquicos.cvFinal !== null) {
        expect(res.computed.psychic.cvFinal, `${entry.file} psychic.cvFinal`).toBe(res.cached.psiquicos.cvFinal);
      }
      if (res.cached.psiquicos.potencialPsi !== null) {
        expect(res.computed.psychic.potencialPsi, `${entry.file} psychic.potencialPsi`).toBe(res.cached.psiquicos.potencialPsi);
      }

      // Cero NaN / Infinity en todo el objeto calculado
      assertNoBrokenNumbers(res.computed.char, `${entry.file}.char`);
      assertNoBrokenNumbers(res.computed.dev, `${entry.file}.dev`);
      assertNoBrokenNumbers(res.computed.combat, `${entry.file}.combat`);
      assertNoBrokenNumbers(res.computed.ki, `${entry.file}.ki`);
      assertNoBrokenNumbers(res.computed.magic, `${entry.file}.magic`);
      assertNoBrokenNumbers(res.computed.psychic, `${entry.file}.psychic`);
      assertNoBrokenNumbers(res.computed.sheele, `${entry.file}.sheele`);

      // Aserciones exhaustivas específicas de cada arquetipo/ficha
      if (entry.file.includes('Corvis')) {
        expect(res.sheet.general.idiomas).toEqual(["Ultwe'alariel", 'Latín', 'Yamato', 'Lileth', 'Ailish']);
        expect(res.sheet.general.aparienciaTexto).toBe('Lánguido y algo pálido');
        expect(res.sheet.inventario).toHaveLength(19);
        expect(res.sheet.general.artefactos).toHaveLength(3);
        expect(res.sheet.general.artefactos?.[0].descripcion).toContain('750 de Zeón');
        expect(res.sheet.misticos.teorema).toBe('Shamanica');
        expect(res.sheet.misticos.vias).toHaveLength(2);
        expect(res.sheet.misticos.conjurosVia).toEqual(['Cambio de aspecto']);
        expect(res.sheet.misticos.conjurosViaDetalle?.[0]).toEqual({ via: 'Libre Acceso', nombre: 'Cambio de aspecto', nivel: 32 });
        expect(res.sheet.misticos.conjurosLibreAcceso).toHaveLength(5);
        expect(res.sheet.misticos.metamagiaActiva).toEqual(['11_6', '15_9', '11_24']);
        expect(res.sheet.misticos.grimorioViaSeleccionada).toBe('Luz');
        expect(res.sheet.misticos.grimorioMagiaConjuro).toBe('Alterar apariencia');
        expect(res.sheet.preferencias.mostrarPsiquica).toBe(false);
        expect(res.sheet.nivelSobrenatural).toBe('Alto');
        expect(res.sheet.ki.habilidadesActivas).toEqual(['Uso del Ki']);
        expect(res.computed.ki.cmUsado).toBe(40);
      }

      if (entry.file.includes('Drago')) {
        expect(res.sheet.general.idiomas).toEqual(['Latín', 'Ogashima', 'Arkes', 'Tarazv']);
        expect(res.sheet.general.retratoDataUrl.startsWith('data:image/png;base64,')).toBe(true);
        expect(res.sheet.general.imagenAdicionalDataUrl?.startsWith('data:image/jpeg;base64,')).toBe(true);
        expect(res.sheet.inventario).toHaveLength(19);
        expect(res.sheet.general.artefactos?.[0]).toMatchObject({ nombre: 'Bresna', descripcion: 'Claymore +5' });
        expect(res.sheet.general.titulos).toBe('Ex-conde de Moth :(');
        expect(res.sheet.combate.armas.map((a) => a.nombre)).toEqual(['Claymore', 'Rodela', 'Arco corto']);
        expect(res.sheet.combate.armas[1].esEscudo).toBe(true);
        expect(res.sheet.combate.armas[2].municion).toBe('Flechas de mella');
        expect(res.sheet.combate.tablasArmas).toHaveLength(1);
        expect(res.sheet.combate.tablasEstilo).toHaveLength(1);
        expect(res.sheet.ki.habilidadesActivas).toHaveLength(6);
        expect(res.sheet.ki.tecnicas.map((t) => ({ nombre: t.nombre, equipada: t.equipada }))).toEqual([
          { nombre: 'Decreto carmesi', equipada: true },
          { nombre: 'Defensa', equipada: false },
        ]);
        expect(res.computed.ki.tecnicas.map((t) => t.cmFinal)).toEqual([20, 20]);
        expect(res.sheet.ki.tecnicas[0].descripcion).toContain('maldición de los Zekros');
        expect(res.computed.ki.cmUsado).toBe(140); // 110 Ki + 10 ('10' texto Q27) + 20 Decreto carmesi
        expect(res.sheet.atributosSecundariasExtra?.[0]).toBe('INT');
        expect(res.computed.secondary.skills.find((s) => s.nombre === 'Mitos de Moth')?.totalSinEquipo).toBe(140);
        expect(res.computed.secondary.skills.find((s) => s.nombre === 'Tactica')?.totalSinEquipo).toBe(45);
        expect(res.sheet.legados).toEqual(['Sangre Eterna', 'Sangre de los Muertos']);
      }

      if (entry.file.includes('Emma')) {
        expect(res.sheet.general.idiomas).toEqual(['Latín', 'Jashú']);
        expect(res.sheet.general.idiomasNotas).toBe('Conocimientos de S´lish');
        expect(res.sheet.general.retratoDataUrl).toBe('');
        expect(res.sheet.general.imagenAdicionalDataUrl?.startsWith('data:image/jpeg;base64,')).toBe(true);
        expect(res.sheet.general.monedasOroTexto).toBe('35 + (20)');
        expect(res.sheet.general.particularidades).toBe('9 de noviembre');
        expect(res.sheet.inventario).toHaveLength(17);
        expect(res.sheet.combate.tablasArmas).toHaveLength(1);
        expect(res.sheet.combate.armadurasPersonalizadas.map((a) => a.nombre)).toContain('Tecnica');
        expect(res.sheet.misticos.vias).toHaveLength(1);
        expect(res.sheet.misticos.conjurosLibreAcceso).toHaveLength(8);
        expect(res.sheet.misticos.grimorioViaSeleccionada).toBe('Nigromancia');
        expect(res.sheet.ki.nemesisActivas).toHaveLength(7);
        expect(res.sheet.ki.tecnicas.map((t) => t.nombre)).toEqual([
          'Alma corrupta',
          'Desesperación',
          'Alas oscuras',
        ]);
        expect(res.computed.ki.tecnicas.map((t) => t.cmFinal)).toEqual([20, 60, 50]);
        expect(res.sheet.ki.tecnicas.every((t) => t.equipada === true)).toBe(true);
        expect(res.sheet.notas.ki).toContain('anti-esencia');
        expect(res.computed.ki.cmUsado).toBe(340);
        expect(res.computed.secondary.skills.find((s) => s.nombre === 'Ocultismo')?.totalSinEquipo).toBe(200);
        expect(res.sheet.preferencias.mostrarCombateDesarmado).toBe(false);
        expect(res.sheet.preferencias.mostrarConjurosSeleccionados).toBe(false);
        expect(res.sheet.preferencias.mostrarTodasSecundarias).toBe(true);
        expect(res.sheet.notas.extraExcel).toEqual([
          { hoja: 'Principal', celda: 'P11', valor: '165' },
          { hoja: 'Combate', celda: 'J31', valor: '10' },
        ]);
      }

      if (entry.file.includes('Ryden')) {
        expect(res.sheet.general.idiomas).toEqual(['Latín', 'Yamato']);
        expect(res.sheet.inventario).toHaveLength(19);
        expect(res.sheet.general.titulos).toBe('Caballo');
        expect(res.sheet.combate.armas.map((a) => a.nombre)).toEqual(['Espada bastarda', 'Ballesta de repetición']);
        expect(res.sheet.combate.armas[1].municion).toBe('Saetas');
        expect(res.sheet.combate.yelmo).toBe('Coronilla');
        expect(res.sheet.combate.arsMagnus).toEqual(['Técnica característica']);
        expect(res.sheet.combate.tablasArmas).toHaveLength(1);
        expect(res.sheet.combate.tablasEstilo).toHaveLength(2);
        expect(res.sheet.combate.combateArmasAdicionales).toEqual([
          { manoHabil: '1. Espada bastarda', manoTorpe: '7. Ballesta de repetición' },
        ]);
        expect(res.sheet.personalizacion?.ventajasPers).toEqual([{ nombre: 'Sangre Corrupta', coste: 1 }]);
        expect(res.sheet.notas.capacidadesCombate).toContain('tecnica caracteristica');
        expect(res.computed.ki.cmUsado).toBe(30);
      }

      if (entry.file.includes('mentalista')) {
        expect(res.sheet.psiquicos.cvPotencial).toBe(15);
        expect(res.computed.psychic.cvFinal).toBe(39);
        expect(res.computed.psychic.cvGastados).toBe(32);
        expect(res.computed.psychic.cvLibres).toBe(7);
        expect(res.computed.psychic.potencialPsi).toBe(140);
        expect(res.computed.psychic.proyPsiOfensiva).toBe(180);
        expect(res.computed.psychic.proyPsiDefensiva).toBe(180);
        // Vulnerable a los venenos reduce RV a la mitad (Principal!J60: Tablas!$G$509)
        expect(res.computed.char.resistencias.RV.total).toBe(30);
        // Raíces culturales con especialización (El Dominio + Nobleza / Clero)
        expect(res.computed.secondary.skills.find((s) => s.nombre === 'Historia')?.totalSinEquipo).toBe(95);
        expect(res.computed.secondary.skills.find((s) => s.nombre === 'Ocultismo')?.totalSinEquipo).toBe(140);
        // Armas personalizadas (Personalización!X18:AJ29 -> Tablas!D640:V642)
        expect(res.sheet.combate.armasPersonalizadas.map((w) => w.nombre)).toEqual(['daga balistica', 'balas']);
        expect(res.sheet.combate.armasPersonalizadas[0]).toMatchObject({
          turno: 20,
          dano: 30,
          critico1: 'PEN',
          tipologia1: 'Espada',
          conocida: true,
          atributo: 'VOL',
        });
        expect(res.sheet.combate.armasPersonalizadas[1]).toMatchObject({
          turno: 20,
          dano: 55,
          critico1: 'PEN',
          tipologia1: 'Lanzamiento',
          conocida: true,
          atributo: 'VOL',
        });
      }
    });
  }
});
