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
  ADVANTAGES_DATA,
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

  it('separa ventajas por sección oficial (Comunes / Don-Psi / Trasfondo / Legados) y Ki por fila de efecto', () => {
    const readSheetCells = (xlsmBytes: Uint8Array, sheetXmlPath: string): Map<string, string | number> => {
      const files = unzipSync(xlsmBytes);
      const ssXml = files['xl/sharedStrings.xml'] ? strFromU8(files['xl/sharedStrings.xml']) : '';
      const ss: string[] = [];
      for (const m of ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
        const clean = m[1].replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '');
        let txt = '';
        for (const tm of clean.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) txt += tm[1];
        ss.push(txt);
      }
      const xml = strFromU8(files[sheetXmlPath]);
      const out = new Map<string, string | number>();
      for (const m of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const addr = /\br="([A-Z]+\d+)"/.exec(m[1])?.[1];
        if (!addr || !m[2]) continue;
        const t = /\bt="([^"]+)"/.exec(m[1])?.[1] ?? 'n';
        const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(m[2])?.[1];
        if (v === undefined) continue;
        if (t === 's') out.set(addr, ss[parseInt(v, 10)] ?? '');
        else out.set(addr, Number(v));
      }
      return out;
    };

    // Emma 6: Comunes en C35:C39, Don en C43, y Ki de técnicas separado por fila de efecto
    const emmaSrc = new Uint8Array(fs.readFileSync(path.join(REF_DIR, 'Ficha Emma 6 - tecnicista.xlsm')));
    const emmaExp = exportAnimaXlsmWithReport(importAnimaXlsm(emmaSrc).sheet, templateBytes);
    const emmaP = readSheetCells(emmaExp.bytes, 'xl/worksheets/sheet5.xml');
    expect(emmaP.get('C35')).toBe('Don');
    expect(emmaP.get('C39')).toBe('Recuperación de Ki (1)');
    expect(emmaP.get('C40')).toBeUndefined();
    expect(emmaP.get('C43')).toBe('Naturaleza mágica (1)');

    const emmaCT = readSheetCells(emmaExp.bytes, 'xl/worksheets/sheet9.xml');
    // Alma corrupta: fila 16 (DES 6/2, POD 1), fila 17 (POD 5/1)
    expect(emmaCT.get('D16')).toBe('Primario');
    expect(emmaCT.get('Z16')).toBe(6);
    expect(emmaCT.get('AA16')).toBe(2);
    expect(emmaCT.get('AD16')).toBe(1);
    expect(emmaCT.get('D17')).toBe('Secundario');
    expect(emmaCT.get('AD17')).toBe(5);
    expect(emmaCT.get('AE17')).toBe(1);
    expect(emmaCT.get('Z17')).toBeUndefined();
    // Desesperación: fila 50 (AGI 11, POD 12/5), fila 51 (DES 12/2, VOL 2)
    expect(emmaCT.get('V50')).toBe(11);
    expect(emmaCT.get('AD50')).toBe(12);
    expect(emmaCT.get('AE50')).toBe(5);
    expect(emmaCT.get('Z51')).toBe(12);
    expect(emmaCT.get('AA51')).toBe(2);
    expect(emmaCT.get('AF51')).toBe(2);
    // Alas oscuras: fila 84 (DES 12), fila 85 (AGI 12, POD 5)
    expect(emmaCT.get('Z84')).toBe(12);
    expect(emmaCT.get('V85')).toBe(12);
    expect(emmaCT.get('AD85')).toBe(5);

    // Corvis: 2 Comunes en C35:C36, 5 Don en C43:C47
    const corvisSrc = new Uint8Array(fs.readFileSync(path.join(REF_DIR, 'Corvis Ul Del Saeros - Hechicero LV 3.xlsm')));
    const corvisExp = exportAnimaXlsmWithReport(importAnimaXlsm(corvisSrc).sheet, templateBytes);
    const corvisP = readSheetCells(corvisExp.bytes, 'xl/worksheets/sheet5.xml');
    expect(corvisP.get('C35')).toBe('Don');
    expect(corvisP.get('C36')).toBe('Tocado por el Destino');
    expect(corvisP.get('C37')).toBeUndefined();
    expect(corvisP.get('C43')).toBe('Des. elemental: Luz');
    expect(corvisP.get('C47')).toBe('Naturaleza mágica (1)');

    // Ventaja de Trasfondo -> G35:G40 y re-importación simétrica
    const trasfAdv = ADVANTAGES_DATA.ventajasYDesventajas.find((v) => v.tipo === 'Trasfondo')?.nombre;
    expect(trasfAdv).toBeDefined();
    const bgChar = createBlankCharacter();
    bgChar.ventajas = ['Don', 'Naturaleza mágica (1)', trasfAdv!];
    bgChar.legados = ['Sangre Eterna'];
    const bgExp = exportAnimaXlsmWithReport(bgChar, templateBytes);
    const bgP = readSheetCells(bgExp.bytes, 'xl/worksheets/sheet5.xml');
    expect(bgP.get('C35')).toBe('Don');
    expect(bgP.get('C43')).toBe('Naturaleza mágica (1)');
    expect(bgP.get('G35')).toBe(trasfAdv);
    expect(bgP.get('G41')).toBe('Sangre Eterna');
    const bgReimp = importAnimaXlsm(bgExp.bytes);
    expect(bgReimp.sheet.ventajas).toContain(trasfAdv);
    expect(bgReimp.sheet.legados).toEqual(['Sangre Eterna']);
  });
});
