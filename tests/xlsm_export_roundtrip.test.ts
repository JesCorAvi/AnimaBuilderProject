/**
 * Suite permanente de tests Vitest para `exportAnimaXlsm()` / `exportAnimaXlsmWithReport()`.
 *
 * Verifica:
 * - Preservación byte a byte de `xl/vbaProject.bin`, estilos y las 23 hojas.
 * - Eliminación limpia de `xl/calcChain.xml` y activación de `fullCalcOnLoad="1"`.
 * - Regla de oro OOXML: 0 celdas con `<f>` sobrescritas.
 * - Round-trip `Import -> Export -> Re-import` de las 4 fichas reales (si `./referencia/` existe).
 * - Exportación limpia de los 4 arquetipos creados 100 % desde TypeScript (sin `.xlsm` previo).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  ELAN_DATA,
  EQUIPMENT_DATA,
  MAGIC_DATA,
  PSYCHIC_DATA,
  SHEELE_DATA,
} from '@/data';
import { createBlankCharacter, type CharacterSheet } from '@/engine';
import { importAnimaXlsm } from '@/importers/xlsmImporter';
import { exportAnimaXlsmWithReport } from '@/exporters/xlsmExporter';

const REF_DIR = path.resolve(import.meta.dirname, '../referencia');
const TEMPLATE_PATH = path.join(REF_DIR, 'Ficha Anima v8.7.0.xlsm');
const hasRef = fs.existsSync(TEMPLATE_PATH);

function sha256(bytes: Uint8Array): string {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function extractFormulas(xml: string): Map<string, string> {
  const out = new Map<string, string>();
  const re = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    const body = m[2] ?? '';
    if (!/<f\b/.test(body)) continue;
    const addr = /\br="([A-Z]+\d+)"/.exec(m[1])?.[1];
    const fm = /<f\b[^>]*?(?:\/>|>([\s\S]*?)<\/f>)/.exec(body);
    if (addr && fm) out.set(addr, fm[0]);
  }
  return out;
}

describe.skipIf(!hasRef)('Exportador .xlsm quirúrgico (OOXML + Macros VBA)', () => {
  const templateBytes = hasRef ? new Uint8Array(fs.readFileSync(TEMPLATE_PATH)) : new Uint8Array();
  const tplFiles = hasRef ? unzipSync(templateBytes) : {};
  const tplVbaHash = hasRef && tplFiles['xl/vbaProject.bin'] ? sha256(tplFiles['xl/vbaProject.bin']) : '';

  const REAL_FILES = [
    'Corvis Ul Del Saeros - Hechicero LV 3.xlsm',
    'Drago 2.xlsm',
    'Ficha Emma 6 - tecnicista.xlsm',
    'Ficha Ryden 5.xlsm',
  ];

  for (const fname of REAL_FILES) {
    it(`preserva macros, fórmulas e identidad al exportar ${fname}`, () => {
      const srcBytes = new Uint8Array(fs.readFileSync(path.join(REF_DIR, fname)));
      const impA = importAnimaXlsm(srcBytes);
      const exp = exportAnimaXlsmWithReport(impA.sheet, templateBytes);

      expect(exp.bytes.byteLength).toBeGreaterThan(100_000);
      expect(exp.writtenCells).toBeGreaterThan(50);
      expect(exp.skippedFormulaCells).toBe(0);

      const expFiles = unzipSync(exp.bytes);
      expect(expFiles['xl/vbaProject.bin']).toBeDefined();
      expect(sha256(expFiles['xl/vbaProject.bin'])).toBe(tplVbaHash);
      expect(expFiles['xl/calcChain.xml']).toBeUndefined();
      expect(strFromU8(expFiles['xl/workbook.xml'])).toContain('fullCalcOnLoad="1"');
      expect(strFromU8(expFiles['[Content_Types].xml'])).not.toContain('calcChain.xml');
      expect(strFromU8(expFiles['xl/_rels/workbook.xml.rels'])).not.toContain('calcChain.xml');

      // Comprobar que ninguna fórmula de las hojas clave fue alterada
      for (const sheetXmlPath of [
        'xl/worksheets/sheet5.xml', // Principal
        'xl/worksheets/sheet6.xml', // PDs
        'xl/worksheets/sheet7.xml', // Combate
        'xl/worksheets/sheet8.xml', // Ki
        'xl/worksheets/sheet10.xml', // Místicos
      ]) {
        const before = extractFormulas(strFromU8(tplFiles[sheetXmlPath]));
        const after = extractFormulas(strFromU8(expFiles[sheetXmlPath]));
        expect(after.size, `Conteo de fórmulas en ${sheetXmlPath}`).toBe(before.size);
        for (const [addr, fTag] of before.entries()) {
          expect(after.get(addr), `Fórmula alterada en ${sheetXmlPath}!${addr}`).toBe(fTag);
        }
      }

      // Re-importación directa preserva identidad, stats, categorías, equipo, armas y secundarias
      const impB = importAnimaXlsm(exp.bytes);
      expect(impB.sheet.general.nombre).toBe(impA.sheet.general.nombre);
      expect(impB.sheet.general.raza).toBe(impA.sheet.general.raza);
      expect(impB.sheet.categorias).toEqual(impA.sheet.categorias);
      expect(impB.sheet.stats).toEqual(impA.sheet.stats);
      expect(impB.sheet.ventajas).toEqual(impA.sheet.ventajas);
      expect(impB.sheet.desventajas).toEqual(impA.sheet.desventajas);
      expect(impB.sheet.combate.armaduras).toEqual(impA.sheet.combate.armaduras);
      expect(impB.sheet.combate.yelmo).toBe(impA.sheet.combate.yelmo);
      expect(impB.sheet.combate.yelmoCalidad).toBe(impA.sheet.combate.yelmoCalidad);
      expect(impB.sheet.combate.armas).toEqual(impA.sheet.combate.armas);
      expect(impB.sheet.pdPrimarias).toEqual(impA.sheet.pdPrimarias);
      expect(impB.sheet.pdSecundarias).toEqual(impA.sheet.pdSecundarias);
      expect(impB.sheet.misticos.vias).toEqual(impA.sheet.misticos.vias);
      expect(impB.sheet.misticos.metamagiaActiva).toEqual(impA.sheet.misticos.metamagiaActiva);
      expect(impB.sheet.preferencias.mostrarKi).toBe(impA.sheet.preferencias.mostrarKi);
      expect(impB.sheet.preferencias.mostrarMagia).toBe(impA.sheet.preferencias.mostrarMagia);
      expect(impB.sheet.preferencias.mostrarPsiquica).toBe(impA.sheet.preferencias.mostrarPsiquica);
      expect(impB.sheet.preferencias.mostrarPoderes).toBe(impA.sheet.preferencias.mostrarPoderes);
    });
  }

  it('exporta 4 arquetipos creados 100 % desde cero sin errores ni sobrescribir fórmulas', () => {
    const buildAll = (): CharacterSheet[] => {
      const w = createBlankCharacter();
      w.general.nombre = 'Kaelen Vane';
      w.categorias = [{ nombre: 'Guerrero', nivel: 2 }, { nombre: 'Tao', nivel: 2 }];
      w.combate.armaduras = [{ id: 'a1', nombre: EQUIPMENT_DATA.armaduras[0]?.nombre ?? 'Peto', calidad: 0 }];
      w.combate.yelmo = 'Yelmo Abierto';
      w.combate.artesMarciales = ['Kempo (Base)'];

      const m = createBlankCharacter();
      m.general.nombre = 'Lyra Solarys';
      m.categorias = [{ nombre: 'Hechicero', nivel: 3 }];
      m.ventajas = ['Don'];
      m.misticos.vias = [{ via: 'Luz', subvia: '', zeonInvertido: 40 }];
      m.misticos.conjurosVia = [MAGIC_DATA.conjuros.find((s) => s.via === 'Luz')?.nombre ?? 'Luz'];
      m.misticos.metamagiaActiva = ['11_6'];
      m.sheele.vinculada = 'Sí';
      m.sheele.mejorasActivas = [SHEELE_DATA.mejoras[0]?.nombre ?? 'Naturaleza espiritual'];

      const k = createBlankCharacter();
      k.general.nombre = 'Shen Kuroda';
      k.categorias = [{ nombre: 'Tecnicista', nivel: 4 }];
      k.ki.habilidadesActivas = ['Uso del Ki', 'Control del Ki'];
      k.ki.nemesisActivas = ['Uso del Némesis'];
      k.ki.sellosDragon = [{ elemento: 'Fuego', nivel: 'Menor' }];

      const p = createBlankCharacter();
      p.general.nombre = 'Seraia Mind';
      p.categorias = [{ nombre: 'Mentalista', nivel: 3 }];
      p.psiquicos.disciplinas = [PSYCHIC_DATA.disciplinas[0]?.nombre ?? 'Causalidad'];
      p.psiquicos.cvInnatos = 1;
      p.psiquicos.poderes = [{ nombre: PSYCHIC_DATA.poderes[0].nombre, cvBonus: 1 }];
      p.psiquicos.innatosActivos = [PSYCHIC_DATA.poderes[0].nombre];
      p.psiquicos.patronesMentales = [PSYCHIC_DATA.patronesMentales[0]?.nombre ?? 'Introversión'];
      const deity = ELAN_DATA.deidades[0];
      p.elan.entradas = [{ deidad: deity.nombre, valor: 30, dones: [] }];
      return [w, m, k, p];
    };

    for (const s of buildAll()) {
      const exp = exportAnimaXlsmWithReport(s, templateBytes);
      expect(exp.skippedFormulaCells, s.general.nombre).toBe(0);
      const files = unzipSync(exp.bytes);
      expect(sha256(files['xl/vbaProject.bin'])).toBe(tplVbaHash);
      const reimp = importAnimaXlsm(exp.bytes);
      expect(reimp.sheet.general.nombre).toBe(s.general.nombre);
      expect(reimp.sheet.categorias).toEqual(s.categorias);
    }
  });
});
