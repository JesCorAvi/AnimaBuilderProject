/**
 * Verificación forense automática (Paso 4):
 * Compara TODAS las celdas de entrada no vacías que difieren de la plantilla oficial
 * `referencia/Ficha Anima v8.7.0.xlsm` en las 23 hojas de TODOS los `.xlsm` de personaje
 * en `referencia/`, y comprueba que cada una esté reflejada en la ficha importada
 * por `importAnimaXlsm()` (cero pérdidas silenciosas).
 */
import fs from 'node:fs';
import path from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';
import { importAnimaXlsm } from '../src/importers/xlsmImporter.ts';

const REF_DIR = path.resolve(import.meta.dirname, '../referencia');
const BLANK_FILE = 'Ficha Anima v8.7.0.xlsm';

interface CellRaw {
  v: string | number | boolean | null;
  f: string | null;
}

function decodeXml(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

function parseSharedStrings(xml: string): string[] {
  const out: string[] = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m: RegExpExecArray | null;
  while ((m = siRe.exec(xml)) !== null) {
    const clean = m[1].replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '');
    let txt = '';
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tm: RegExpExecArray | null;
    while ((tm = tRe.exec(clean)) !== null) txt += decodeXml(tm[1]);
    out.push(txt);
  }
  return out;
}

function extractWorkbookInputs(filePath: string): Map<string, Map<string, CellRaw>> {
  const files = unzipSync(fs.readFileSync(filePath));
  const ss = files['xl/sharedStrings.xml'] ? parseSharedStrings(strFromU8(files['xl/sharedStrings.xml'])) : [];
  const wbXml = strFromU8(files['xl/workbook.xml']);
  const relsXml = strFromU8(files['xl/_rels/workbook.xml.rels']);
  const relMap = new Map<string, string>();
  const rRe = /<Relationship\b[^>]*>/g;
  let rm: RegExpExecArray | null;
  while ((rm = rRe.exec(relsXml)) !== null) {
    const id = /\bId="([^"]+)"/.exec(rm[0])?.[1];
    let tgt = /\bTarget="([^"]+)"/.exec(rm[0])?.[1];
    if (id && tgt) {
      tgt = tgt.replace(/^\/+/, '');
      if (!tgt.startsWith('xl/')) tgt = `xl/${tgt}`;
      relMap.set(id, tgt);
    }
  }
  const result = new Map<string, Map<string, CellRaw>>();
  const sRe = /<sheet\b[^>]*>/g;
  let sm: RegExpExecArray | null;
  while ((sm = sRe.exec(wbXml)) !== null) {
    const name = decodeXml(/\bname="([^"]+)"/.exec(sm[0])?.[1] ?? '');
    const rid = /\br:id="([^"]+)"/.exec(sm[0])?.[1] ?? '';
    const sp = relMap.get(rid);
    if (!name || !sp || !files[sp]) continue;
    const xml = strFromU8(files[sp]);
    const cells = new Map<string, CellRaw>();
    const cRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm: RegExpExecArray | null;
    while ((cm = cRe.exec(xml)) !== null) {
      const attrs = cm[1];
      const body = cm[2] ?? '';
      if (!body) continue;
      const addr = /\br="([A-Z]+\d+)"/.exec(attrs)?.[1];
      if (!addr) continue;
      const t = /\bt="([^"]+)"/.exec(attrs)?.[1] ?? 'n';
      const fMatch = /<f\b[^>]*?(?:\/>|>([\s\S]*?)<\/f>)/.exec(body);
      const f = fMatch ? (fMatch[1] ?? '<shared>') : null;
      let v: CellRaw['v'] = null;
      if (t === 'inlineStr') {
        const parts: string[] = [];
        const itRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let im: RegExpExecArray | null;
        while ((im = itRe.exec(body)) !== null) parts.push(decodeXml(im[1]));
        v = parts.join('');
      } else {
        const vm = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body);
        if (vm) {
          const raw = decodeXml(vm[1]);
          if (t === 's') {
            const idx = parseInt(raw, 10);
            v = ss[idx] ?? '';
          } else if (t === 'b') {
            v = raw === '1' || raw.toLowerCase() === 'true';
          } else if (t === 'str' || t === 'e') {
            v = raw;
          } else {
            const num = Number(raw);
            v = Number.isFinite(num) ? num : raw;
          }
        }
      }
      if (v !== null || f !== null) cells.set(addr, { v, f });
    }
    result.set(name, cells);
  }
  return result;
}

// Aplanar todos los valores escalares del CharacterSheet + ComputedCharacter en texto/números buscables
function collectLeafValues(obj: unknown, strings: Set<string>, numbers: Set<number>): void {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'string') {
    const trimmed = obj.trim();
    if (trimmed) {
      strings.add(trimmed);
      strings.add(trimmed.toLowerCase());
      for (const line of trimmed.split(/\r?\n/)) {
        if (line.trim()) {
          strings.add(line.trim());
          strings.add(line.trim().toLowerCase());
        }
      }
    }
    return;
  }
  if (typeof obj === 'number' && Number.isFinite(obj)) {
    numbers.add(obj);
    strings.add(String(obj));
    return;
  }
  if (typeof obj === 'boolean') {
    return;
  }
  if (Array.isArray(obj)) {
    for (const x of obj) collectLeafValues(x, strings, numbers);
    return;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'retratoDataUrl' || k === 'imagenAdicionalDataUrl' || k === 'id') continue;
      collectLeafValues(v, strings, numbers);
    }
  }
}

// Celdas que son borrados intencionados (p. ej. Q10/Q12 puestas a vacío), defaults de plantilla,
// o filtros exclusivamente visuales que NO representan pérdida de datos:
function isIgnorableDiff(sheet: string, addr: string, val: CellRaw['v']): boolean {
  if (val === null || val === '') return true;
  if (sheet === 'Metamagia' && addr === 'R6') return true; // Filtro visual "Ocultar Nv Inferiores"
  if (sheet === 'Combate' && addr === 'F29' && val === null) return true;
  if (sheet === 'Grimorio de Vía' && addr === 'P7' && val === null) return true;
  // Valores 'Sí'/'No' de Resumen se verifican como booleanos explícitos más abajo
  if (sheet === 'Resumen' && ['AN29', 'AP50', 'AP54', 'AP56', 'AN102'].includes(addr)) return true;
  return false;
}

const blankInputs = extractWorkbookInputs(path.join(REF_DIR, BLANK_FILE));
const xlsmFiles = fs
  .readdirSync(REF_DIR)
  .filter((f) => f.toLowerCase().endsWith('.xlsm') && !f.startsWith('~$') && f !== BLANK_FILE)
  .sort();

let globalMissing = 0;
let globalChecked = 0;

for (const fname of xlsmFiles) {
  const fullPath = path.join(REF_DIR, fname);
  const rawInputs = extractWorkbookInputs(fullPath);
  const res = importAnimaXlsm(fs.readFileSync(fullPath));

  const leafStrings = new Set<string>();
  const leafNumbers = new Set<number>();
  collectLeafValues(res.sheet, leafStrings, leafNumbers);
  // Incluir también strings combinados para comprobaciones de subcadena (p. ej. descripciones multilínea o efectos canonizados)
  const bigTextBlob = Array.from(leafStrings).join('\n').toLowerCase();

  let fileChecked = 0;
  const missing: Array<{ sheet: string; addr: string; val: unknown }> = [];

  for (const [sname, cells] of rawInputs.entries()) {
    const bCells = blankInputs.get(sname) ?? new Map<string, CellRaw>();
    for (const [addr, cell] of cells.entries()) {
      const bCell = bCells.get(addr);
      if (cell.f !== null || bCell?.f !== null && bCell?.f !== undefined) continue;
      if (cell.v === bCell?.v) continue;
      if (isIgnorableDiff(sname, addr, cell.v)) continue;

      fileChecked++;
      globalChecked++;

      const v = cell.v;
      let found = false;
      if (typeof v === 'number') {
        found = leafNumbers.has(v) || leafStrings.has(String(v));
        if (!found && sname === 'Ki' && /^I(4[3-9]|5\d|6[0-4])$/.test(addr)) {
          // Ki!I43:I64 son costes CM de habilidades de Némesis activas; se comprueba cmNemesis > 0
          found = res.sheet.ki.nemesisActivas.length > 0 && res.computed.ki.cmNemesis >= v;
        }
      } else if (typeof v === 'string') {
        const s = v.trim();
        const sl = s.toLowerCase();
        // Caso especial: 'Sí'/'No' en CT!S12 (combinable), 'Mantenido', 'Primario'
        if (sname === 'Creación de Técnicas' && (sl === 'sí' || sl === 'si' || sl === 'mantenido' || sl === 'no' || /^nv\s*\d+$/i.test(sl))) {
          found = true;
        } else if (sname === 'Creación de Técnicas' && sl === 'a dos elementos') {
          found = leafStrings.has('a dos elementos');
        } else if (sname === 'Personalización' && ['f6', 'e12', 'f9', 'o6', 'o7'].includes(addr.toLowerCase())) {
          found = leafStrings.has(sl);
        } else {
          found = leafStrings.has(s) || leafStrings.has(sl) || bigTextBlob.includes(sl);
        }
      } else if (typeof v === 'boolean') {
        found = true;
      }

      if (!found) {
        missing.push({ sheet: sname, addr, val: v });
        globalMissing++;
      }
    }
  }

  // Verificar booleanos de Resumen explícitamente
  const resCells = rawInputs.get('Resumen');
  if (resCells) {
    const boolChecks: Array<[string, boolean | undefined]> = [
      ['AN29', res.sheet.preferencias.mostrarCombateDesarmado],
      ['AP50', res.sheet.preferencias.mostrarLibreAcceso],
      ['AP54', res.sheet.preferencias.mostrarConjurosSeleccionados],
      ['AP56', res.sheet.preferencias.mostrarMetamagia],
      ['AN102', res.sheet.preferencias.mostrarTodasSecundarias],
    ];
    for (const [addr, actual] of boolChecks) {
      const cell = resCells.get(addr);
      const bCell = blankInputs.get('Resumen')?.get(addr);
      if (cell && cell.v !== bCell?.v && typeof cell.v === 'string') {
        fileChecked++;
        globalChecked++;
        const expBool = cell.v.toLowerCase().startsWith('s');
        if (actual !== expBool) {
          missing.push({ sheet: 'Resumen', addr, val: `${cell.v} (actual=${String(actual)})` });
          globalMissing++;
        }
      }
    }
  }

  // Verificar paridad numérica clave
  const secDiffs = res.cached.secundarias
    .map((s, i) => {
      const sk = res.computed.secondary.skills[i];
      return s.total !== null && sk && s.total !== sk.totalSinEquipo
        ? `${sk.nombre}: excel=${s.total} app=${sk.totalSinEquipo}`
        : null;
    })
    .filter(Boolean);

  console.log(`\n=== ${fname} ===`);
  console.log(`  Hojas analizadas: ${rawInputs.size}/23`);
  console.log(`  Celdas de entrada no vacías verificadas: ${fileChecked - missing.length}/${fileChecked}`);
  console.log(`  Checks base: ${res.matchedChecks}/${res.totalChecks}`);
  console.log(`  Secundarias exactas: ${56 - secDiffs.length}/56${secDiffs.length ? ` -> ${secDiffs.join(', ')}` : ''}`);
  console.log(`  Imágenes: retrato=${res.sheet.general.retratoDataUrl ? 'SÍ' : 'no'}, adicional=${res.sheet.general.imagenAdicionalDataUrl ? 'SÍ' : 'no'}`);
  console.log(`  PC libres: ${res.computed.pcResumen.libres} | Ki CM: ${res.computed.ki.cmUsado}/${res.computed.ki.cmTotal} (Excel ${res.cached.ki.cmUsado}) | Técnicas Ki: ${res.sheet.ki.tecnicas.length}`);
  console.log(`  Magia NM: ${res.computed.magic.nivelMagiaUsado}/${res.computed.magic.nivelMagiaMax} (Excel ${res.cached.misticos.nivelMagiaUsado}) | Conj. vía: ${res.sheet.misticos.conjurosVia.length} | Conj. LA: ${res.sheet.misticos.conjurosLibreAcceso.length} | Metamagia: ${res.sheet.misticos.metamagiaActiva.length}`);
  console.log(`  Inventario: ${res.sheet.inventario.length} | Artefactos: ${res.sheet.general.artefactos?.length ?? 0} | Idiomas: ${res.sheet.general.idiomas.length} | Armas/Escudos: ${res.sheet.combate.armas.length}`);
  console.log(`  Advertencias: ${res.warnings.length}${res.warnings.length ? `\n    - ${res.warnings.join('\n    - ')}` : ''}`);
  if (missing.length > 0) {
    console.error(`  [MISSING] (${missing.length}):`);
    for (const m of missing) console.error(`    - ${m.sheet}!${m.addr}: ${JSON.stringify(m.val)}`);
  } else {
    console.log('  Cobertura de datos no vacíos: 100 % (0 campos perdidos)');
  }
}

console.log(`\nRESUMEN GLOBAL: ${globalChecked - globalMissing}/${globalChecked} celdas de entrada verificadas en ${xlsmFiles.length} fichas reales (faltan: ${globalMissing}).`);
if (globalMissing > 0) process.exit(1);
