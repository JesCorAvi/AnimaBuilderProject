/**
 * Exportador nativo 100 % client-side de personajes a archivos `.xlsm` reales
 * de `Ficha Anima v8.7.0.xlsm`.
 *
 * - Parcheo quirúrgico OOXML con `fflate` (sin SheetJS destructivo, cero DOM ni servidor).
 * - Conserva byte a byte `xl/vbaProject.bin`, estilos (`styles.xml`), temas, dibujos,
 *   controles ActiveX/VML (`activeX`, `ctrlProps`, `vmlDrawing`), formatos condicionales
 *   (`x14`), validaciones y TODAS las fórmulas del libro.
 * - REGLA DE ORO OOXML: JAMÁS sobrescribe ninguna celda que contenga `<f>` en la plantilla.
 * - Elimina `xl/calcChain.xml` (y sus referencias en `[Content_Types].xml` y
 *   `xl/_rels/workbook.xml.rels`) y activa `fullCalcOnLoad="1"` en `<calcPr>` para que
 *   Microsoft Excel recalcule limpiamente las 23 hojas sin avisos de reparación.
 */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import {
  ADVANTAGES_DATA,
  COMBAT_ARTS_DATA,
  CORE_TABLES,
  KI_TECHNIQUES_DATA,
  METAMAGIC_NODES,
  PSYCHIC_DATA,
  SECONDARY_SKILLS,
} from '@/data';
import { excelTrunc, getCategoryRecord } from '@/engine/helpers';
import {
  KI_STAT_KEYS,
  getCategoryNum,
  normText,
  type CharacterSheet,
  type KiTechnique,
  type StatKey,
} from '@/engine';

export type ExportCellValue = string | number | boolean | null;

export interface XlsmExportReport {
  bytes: Uint8Array;
  writtenCells: number;
  clearedCells: number;
  skippedFormulaCells: number;
  warnings: string[];
  webOnlyFields: string[];
}

const STAT_KEYS: StatKey[] = ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'];

const METAMAGIC_COORDS: ReadonlyArray<[string, string]> = [
  ['D23', '20_3'], ['D31', '28_3'], ['D38', '35_3'], ['D45', '42_3'], ['D53', '50_3'],
  ['G14', '11_6'], ['G23', '20_6'], ['G29', '26_6'], ['G36', '33_6'], ['G47', '44_6'], ['G53', '50_6'], ['G62', '59_6'],
  ['J13', '10_9'], ['J18', '15_9'], ['J23', '20_9'], ['J28', '25_9'], ['J33', '30_9'], ['J43', '40_9'], ['J48', '45_9'], ['J53', '50_9'], ['J58', '55_9'], ['J63', '60_9'],
  ['M14', '11_12'], ['M23', '20_12'], ['M29', '26_12'], ['M40', '37_12'], ['M47', '44_12'], ['M53', '50_12'], ['M62', '59_12'],
  ['P23', '20_15'], ['P53', '50_15'],
  ['S18', '15_18'], ['S23', '20_18'], ['S28', '25_18'], ['S48', '45_18'], ['S53', '50_18'], ['S58', '55_18'],
  ['V23', '20_21'], ['V53', '50_21'],
  ['Y14', '11_24'], ['Y23', '20_24'], ['Y29', '26_24'], ['Y36', '33_24'], ['Y47', '44_24'], ['Y53', '50_24'], ['Y62', '59_24'],
  ['AB13', '10_27'], ['AB18', '15_27'], ['AB23', '20_27'], ['AB28', '25_27'], ['AB33', '30_27'], ['AB43', '40_27'], ['AB48', '45_27'], ['AB53', '50_27'], ['AB58', '55_27'], ['AB63', '60_27'],
  ['AE14', '11_30'], ['AE23', '20_30'], ['AE29', '26_30'], ['AE40', '37_30'], ['AE47', '44_30'], ['AE53', '50_30'], ['AE62', '59_30'],
  ['AH23', '20_33'], ['AH31', '28_33'], ['AH38', '35_33'], ['AH45', '42_33'], ['AH53', '50_33'],
];

const METAMAGIC_CELL_BY_ID = new Map<string, string>(
  METAMAGIC_COORDS.map(([cell, id]) => [id, cell]),
);

const PRIMARY_ROWS: ReadonlyArray<[string, number]> = [
  ['HA', 25], ['HP', 26], ['HE', 27], ['LlevarArmadura', 28],
  ['KiAGI', 30], ['KiCON', 31], ['KiDES', 32], ['KiFUE', 33], ['KiPOD', 34], ['KiVOL', 35],
  ['AcumAGI', 36], ['AcumCON', 37], ['AcumDES', 38], ['AcumFUE', 39], ['AcumPOD', 40], ['AcumVOL', 41],
  ['CM', 42],
  ['Zeon', 93], ['ACT', 94], ['MultReg', 95], ['ProyMag', 96], ['NivelMagia', 97],
  ['Convocar', 98], ['Controlar', 99], ['Atar', 100], ['Desconvocar', 101],
  ['CV', 111], ['ProyPsi', 112],
];

const WEAPON_SLOTS: ReadonlyArray<{
  slot: number;
  nameCell: string;
  handsCell: string;
  sizeCell: string;
  qualCell: string;
  ammoCell?: string;
  ammoQualCell?: string;
}> = [
  { slot: 1, nameCell: 'E28', handsCell: 'C28', sizeCell: 'F29', qualCell: 'J31' },
  { slot: 2, nameCell: 'P28', handsCell: 'N28', sizeCell: 'Q29', qualCell: 'U31' },
  { slot: 3, nameCell: 'E35', handsCell: 'C35', sizeCell: 'F36', qualCell: 'J38' },
  { slot: 4, nameCell: 'P35', handsCell: 'N35', sizeCell: 'Q36', qualCell: 'U38' },
  { slot: 5, nameCell: 'E42', handsCell: 'C42', sizeCell: 'F43', qualCell: 'J45' },
  { slot: 6, nameCell: 'P42', handsCell: 'N42', sizeCell: 'Q43', qualCell: 'U45' },
  { slot: 7, nameCell: 'E49', handsCell: 'C49', sizeCell: 'F51', qualCell: 'J52', ammoCell: 'E50', ammoQualCell: 'J53' },
  { slot: 8, nameCell: 'P49', handsCell: 'N49', sizeCell: 'Q51', qualCell: 'U52', ammoCell: 'P50', ammoQualCell: 'U53' },
];

const SEAL_ROWS: ReadonlyArray<[string, number]> = [
  ['Madera', 11],
  ['Metal', 13],
  ['Aire', 15],
  ['Agua', 17],
  ['Fuego', 19],
];

const EQUIPPED_TECH_CELLS: ReadonlyArray<string> = [
  'V26', 'V34', 'V42', 'V50', 'V58', 'V66',
  'AD26', 'AD34', 'AD42', 'AD50', 'AD58', 'AD66',
];

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

function escapeXmlText(s: string): string {
  // Eliminar caracteres de control ilegales en XML 1.0 (salvo \t, \n, \r)
  const cleaned = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
  return cleaned
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function colToNum(col: string): number {
  let n = 0;
  for (let i = 0; i < col.length; i++) {
    n = n * 26 + (col.charCodeAt(i) - 64);
  }
  return n;
}

function parseCellRef(addr: string): { col: string; colNum: number; row: number } {
  const m = /^([A-Z]+)(\d+)$/.exec(addr);
  if (!m) throw new Error(`Referencia de celda inválida: "${addr}"`);
  return { col: m[1], colNum: colToNum(m[1]), row: parseInt(m[2], 10) };
}

function normalizeZipPath(baseDir: string, target: string): string {
  if (target.startsWith('/')) return target.replace(/^\/+/, '');
  const parts = `${baseDir}/${target}`.split('/');
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return out.join('/');
}

function parseRelsMap(xml: string): Map<string, string> {
  const map = new Map<string, string>();
  const re = /<Relationship\b[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    const tag = m[0];
    const id = /\bId="([^"]+)"/.exec(tag)?.[1];
    const tgt = /\bTarget="([^"]+)"/.exec(tag)?.[1];
    if (id && tgt) map.set(id, decodeXmlEntities(tgt));
  }
  return map;
}

function parseSheetPaths(files: Record<string, Uint8Array>): Map<string, string> {
  const wbBytes = files['xl/workbook.xml'];
  const relsBytes = files['xl/_rels/workbook.xml.rels'];
  if (!wbBytes || !relsBytes) {
    throw new Error('La plantilla no es un libro Excel (.xlsm) válido.');
  }
  const wbXml = strFromU8(wbBytes);
  const relMap = parseRelsMap(strFromU8(relsBytes));
  const out = new Map<string, string>();
  const re = /<sheet\b[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(wbXml)) !== null) {
    const tag = m[0];
    const name = /\bname="([^"]+)"/.exec(tag)?.[1];
    const rid = /\br:id="([^"]+)"/.exec(tag)?.[1];
    if (!name || !rid) continue;
    const tgt = relMap.get(rid);
    if (!tgt) continue;
    const path = normalizeZipPath('xl', tgt);
    if (files[path]) out.set(decodeXmlEntities(name), path);
  }
  return out;
}

/**
 * Tabla mutable de `xl/sharedStrings.xml` que preserva byte a byte todas las entradas
 * existentes y añade al final únicamente las cadenas nuevas necesarias.
 */
class SharedStringsTable {
  private readonly rawPrefix: string;
  private readonly items: string[] = [];
  private readonly indexByText = new Map<string, number>();
  private readonly appended: string[] = [];
  private totalCount = 0;

  constructor(xmlBytes: Uint8Array | undefined) {
    if (!xmlBytes) {
      this.rawPrefix = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="0" uniqueCount="0">';
      return;
    }
    const xml = strFromU8(xmlBytes);
    const closeIdx = xml.lastIndexOf('</sst>');
    this.rawPrefix = closeIdx >= 0 ? xml.slice(0, closeIdx) : xml;

    const countM = /\bcount="(\d+)"/.exec(xml);
    if (countM) this.totalCount = parseInt(countM[1], 10);

    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
    let siMatch: RegExpExecArray | null;
    while ((siMatch = siRe.exec(xml)) !== null) {
      const inner = siMatch[1];
      const noPh = inner.replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '');
      // Solo indexar entradas de texto plano (sin rich text <r> ni fonética) para evitar perder formato
      const isPlain = !/<r\b/.test(noPh) && !/<rPh\b/.test(inner);
      let text = '';
      const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
      let tMatch: RegExpExecArray | null;
      while ((tMatch = tRe.exec(noPh)) !== null) {
        text += decodeXmlEntities(tMatch[1]);
      }
      const idx = this.items.length;
      this.items.push(text);
      if (isPlain && !this.indexByText.has(text)) {
        this.indexByText.set(text, idx);
      }
    }
    if (this.totalCount < this.items.length) this.totalCount = this.items.length;
  }

  getOrAdd(text: string): number {
    const normalized = text.replace(/\r\n/g, '\n');
    const existing = this.indexByText.get(normalized);
    if (existing !== undefined) return existing;
    const idx = this.items.length;
    this.items.push(normalized);
    this.indexByText.set(normalized, idx);
    const needsPreserve =
      normalized.startsWith(' ') ||
      normalized.endsWith(' ') ||
      normalized.includes('\n') ||
      normalized.includes('\t') ||
      normalized.includes('  ');
    const escaped = escapeXmlText(normalized);
    const tag = needsPreserve
      ? `<si><t xml:space="preserve">${escaped}</t></si>`
      : `<si><t>${escaped}</t></si>`;
    this.appended.push(tag);
    this.totalCount += 1;
    return idx;
  }

  toBytes(): Uint8Array | null {
    if (this.appended.length === 0) return null;
    const uniqueCount = this.items.length;
    let prefix = this.rawPrefix;
    if (/\bcount="\d+"/.test(prefix)) {
      prefix = prefix.replace(/\bcount="\d+"/, `count="${this.totalCount}"`);
    } else {
      prefix = prefix.replace(/<sst\b/, `<sst count="${this.totalCount}"`);
    }
    if (/\buniqueCount="\d+"/.test(prefix)) {
      prefix = prefix.replace(/\buniqueCount="\d+"/, `uniqueCount="${uniqueCount}"`);
    } else {
      prefix = prefix.replace(/<sst\b/, `<sst uniqueCount="${uniqueCount}"`);
    }
    return strToU8(`${prefix}${this.appended.join('')}</sst>`);
  }
}

interface PatchStats {
  writtenCells: number;
  clearedCells: number;
  skippedFormulaCells: number;
}

function buildCellElement(
  addr: string,
  styleAttr: string,
  value: ExportCellValue,
  sst: SharedStringsTable,
): string {
  const sPart = styleAttr ? ` s="${styleAttr}"` : '';
  if (value === null || value === '') {
    return `<c r="${addr}"${sPart}/>`;
  }
  if (typeof value === 'boolean') {
    return `<c r="${addr}"${sPart} t="b"><v>${value ? 1 : 0}</v></c>`;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return `<c r="${addr}"${sPart}/>`;
    const numStr = Object.is(value, -0) ? '0' : String(value);
    return `<c r="${addr}"${sPart}><v>${numStr}</v></c>`;
  }
  const idx = sst.getOrAdd(value);
  return `<c r="${addr}"${sPart} t="s"><v>${idx}</v></c>`;
}

/**
 * Parchea un XML de hoja de Excel modificando únicamente las celdas indicadas,
 * sin reserializar ni alterar atributos, estilos, extensiones (`x14`) ni fórmulas.
 */
function patchWorksheetXml(
  xml: string,
  edits: Map<string, ExportCellValue>,
  sst: SharedStringsTable,
  sheetName: string,
  warnings: string[],
  stats: PatchStats,
): string {
  if (edits.size === 0) return xml;

  const dataStartTag = xml.indexOf('<sheetData');
  if (dataStartTag < 0) return xml;
  const openEnd = xml.indexOf('>', dataStartTag);
  if (openEnd < 0) return xml;

  const isEmptySheetData = xml[openEnd - 1] === '/';
  const dataEnd = isEmptySheetData ? openEnd + 1 : xml.indexOf('</sheetData>', openEnd);
  if (dataEnd < 0) return xml;

  const prefix = xml.slice(0, dataStartTag);
  const sheetDataOpen = isEmptySheetData ? '<sheetData>' : xml.slice(dataStartTag, openEnd + 1);
  let sheetDataBody = isEmptySheetData ? '' : xml.slice(openEnd + 1, dataEnd);
  const suffix = isEmptySheetData ? xml.slice(dataEnd) : xml.slice(dataEnd);

  // Agrupar ediciones por fila
  const byRow = new Map<number, Array<{ addr: string; colNum: number; value: ExportCellValue }>>();
  for (const [addr, value] of edits.entries()) {
    const { colNum, row } = parseCellRef(addr);
    const list = byRow.get(row) ?? [];
    list.push({ addr, colNum, value });
    byRow.set(row, list);
  }
  for (const list of byRow.values()) {
    list.sort((a, b) => a.colNum - b.colNum);
  }

  const remainingRows = new Set(byRow.keys());

  const patchRowBody = (rowBody: string, rowEdits: Array<{ addr: string; colNum: number; value: ExportCellValue }>): string => {
    const editMap = new Map(rowEdits.map((e) => [e.addr, e]));
    const matched = new Set<string>();

    const patchedBody = rowBody.replace(
      /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
      (fullMatch, attrs: string, body: string | undefined) => {
        const addrM = /\br="([A-Z]+\d+)"/.exec(attrs);
        if (!addrM) return fullMatch;
        const addr = addrM[1];
        const edit = editMap.get(addr);
        if (!edit) return fullMatch;
        matched.add(addr);

        // REGLA DE ORO OOXML: jamás sobrescribir una celda con fórmula
        if (body && /<f\b/.test(body)) {
          stats.skippedFormulaCells += 1;
          if (edit.value !== null && edit.value !== '') {
            warnings.push(
              `${sheetName}!${addr}: celda protegida con fórmula (<f>), no se sobrescribió.`,
            );
          }
          return fullMatch;
        }

        const styleAttr = /\bs="([^"]+)"/.exec(attrs)?.[1] ?? '';
        if (edit.value === null || edit.value === '') {
          stats.clearedCells += 1;
        } else {
          stats.writtenCells += 1;
        }
        return buildCellElement(addr, styleAttr, edit.value, sst);
      },
    );

    // Insertar celdas nuevas que no existían en la fila, ordenadas por columna
    const missing = rowEdits.filter((e) => !matched.has(e.addr) && e.value !== null && e.value !== '');
    if (missing.length === 0) return patchedBody;

    // Construir lista ordenada de fragmentos existentes y nuevos
    const cellPositions: Array<{ colNum: number; start: number; end: number }> = [];
    const scanRe = /<c\b([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g;
    let sm: RegExpExecArray | null;
    while ((sm = scanRe.exec(patchedBody)) !== null) {
      const am = /\br="([A-Z]+)\d+"/.exec(sm[1]);
      if (!am) continue;
      cellPositions.push({
        colNum: colToNum(am[1]),
        start: sm.index,
        end: sm.index + sm[0].length,
      });
    }

    let out = '';
    let cursor = 0;
    let mi = 0;
    for (const pos of cellPositions) {
      while (mi < missing.length && missing[mi].colNum < pos.colNum) {
        out += patchedBody.slice(cursor, pos.start);
        cursor = pos.start;
        out += buildCellElement(missing[mi].addr, '', missing[mi].value, sst);
        stats.writtenCells += 1;
        mi += 1;
      }
      out += patchedBody.slice(cursor, pos.end);
      cursor = pos.end;
    }
    out += patchedBody.slice(cursor);
    while (mi < missing.length) {
      out += buildCellElement(missing[mi].addr, '', missing[mi].value, sst);
      stats.writtenCells += 1;
      mi += 1;
    }
    return out;
  };

  sheetDataBody = sheetDataBody.replace(
    /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g,
    (fullMatch, attrs: string, body: string | undefined) => {
      const rnM = /\br="(\d+)"/.exec(attrs);
      if (!rnM) return fullMatch;
      const rn = parseInt(rnM[1], 10);
      const rowEdits = byRow.get(rn);
      if (!rowEdits) return fullMatch;
      remainingRows.delete(rn);
      const patched = patchRowBody(body ?? '', rowEdits);
      if (!patched) return `<row${attrs}/>`;
      return `<row${attrs}>${patched}</row>`;
    },
  );

  // Insertar filas nuevas que no existían en sheetData, ordenadas por número de fila
  const newRows = Array.from(remainingRows)
    .sort((a, b) => a - b)
    .map((rn) => {
      const rowEdits = (byRow.get(rn) ?? []).filter((e) => e.value !== null && e.value !== '');
      if (rowEdits.length === 0) return null;
      const cellsXml = rowEdits
        .map((e) => {
          stats.writtenCells += 1;
          return buildCellElement(e.addr, '', e.value, sst);
        })
        .join('');
      return { rn, xml: `<row r="${rn}">${cellsXml}</row>` };
    })
    .filter((x): x is { rn: number; xml: string } => x !== null);

  if (newRows.length > 0) {
    const rowPos: Array<{ rn: number; start: number; end: number }> = [];
    const rScan = /<row\b([^>]*?)(?:\/>|>[\s\S]*?<\/row>)/g;
    let rm: RegExpExecArray | null;
    while ((rm = rScan.exec(sheetDataBody)) !== null) {
      const rnM = /\br="(\d+)"/.exec(rm[1]);
      if (!rnM) continue;
      rowPos.push({ rn: parseInt(rnM[1], 10), start: rm.index, end: rm.index + rm[0].length });
    }
    let out = '';
    let cursor = 0;
    let ni = 0;
    for (const pos of rowPos) {
      while (ni < newRows.length && newRows[ni].rn < pos.rn) {
        out += sheetDataBody.slice(cursor, pos.start);
        cursor = pos.start;
        out += newRows[ni].xml;
        ni += 1;
      }
      out += sheetDataBody.slice(cursor, pos.end);
      cursor = pos.end;
    }
    out += sheetDataBody.slice(cursor);
    while (ni < newRows.length) {
      out += newRows[ni].xml;
      ni += 1;
    }
    sheetDataBody = out;
  }

  return `${prefix}${sheetDataOpen}${sheetDataBody}${suffix}`;
}

function yesNo(val: boolean | undefined, fallback = false): string {
  return (val ?? fallback) ? 'Sí' : 'No';
}

function getSheetEdits(allEdits: Map<string, Map<string, ExportCellValue>>, name: string): Map<string, ExportCellValue> {
  let m = allEdits.get(name);
  if (!m) {
    m = new Map<string, ExportCellValue>();
    allEdits.set(name, m);
  }
  return m;
}

function setCell(map: Map<string, ExportCellValue>, addr: string, value: ExportCellValue): void {
  map.set(addr, value);
}

function writeKiTechniqueBlock(
  ctEdits: Map<string, ExportCellValue>,
  blockStartRow: number,
  tech: KiTechnique,
  warnings: string[],
): void {
  const r = blockStartRow;
  const optCols = ['D', 'J', 'P', 'V', 'AB'];
  const kiActCols: ReadonlyArray<[string, (typeof KI_STAT_KEYS)[number]]> = [
    ['V', 'AGI'], ['X', 'CON'], ['Z', 'DES'], ['AB', 'FUE'], ['AD', 'POD'], ['AF', 'VOL'],
  ];
  const kiMantCols: ReadonlyArray<[string, (typeof KI_STAT_KEYS)[number]]> = [
    ['W', 'AGI'], ['Y', 'CON'], ['AA', 'DES'], ['AC', 'FUE'], ['AE', 'POD'], ['AG', 'VOL'],
  ];

  // Limpiar campos del bloque previamente
  setCell(ctEdits, `D${r}`, tech.nombre);
  setCell(ctEdits, `P${r}`, tech.nivel);
  setCell(ctEdits, `S${r}`, tech.combinable ? 'Sí' : 'No');
  setCell(ctEdits, `D${r + 25}`, tech.descripcion || null);

  for (let eIdx = 0; eIdx < 5; eIdx++) {
    const er = r + 4 + eIdx;
    setCell(ctEdits, `D${er}`, null);
    setCell(ctEdits, `F${er}`, null);
    setCell(ctEdits, `K${er}`, '-');
    for (const [col] of kiActCols) setCell(ctEdits, `${col}${er}`, null);
    for (const [col] of kiMantCols) setCell(ctEdits, `${col}${er}`, null);
    const optCol = optCols[eIdx];
    for (let or = r + 17; or <= r + 23; or++) {
      setCell(ctEdits, `${optCol}${or}`, null);
    }
  }
  for (let dIdx = 0; dIdx < 3; dIdx++) {
    const dr = r + 9 + dIdx;
    setCell(ctEdits, `F${dr}`, null);
    setCell(ctEdits, `K${dr}`, null);
    setCell(ctEdits, `O${dr}`, null);
    setCell(ctEdits, `Q${dr}`, null);
  }
  for (const [col] of kiActCols) setCell(ctEdits, `${col}${r + 11}`, null);
  setCell(ctEdits, `Y${r + 9}`, 0);
  setCell(ctEdits, `AC${r + 9}`, 0);

  if (tech.cmFijo !== undefined && tech.efectos.length === 0) {
    warnings.push(
      `Técnica oficial "${tech.nombre}": no dispone de desglose editable de efectos en la plantilla v8.7.0; se exportaron nombre, nivel y descripción.`,
    );
    return;
  }

  // Agrupar efectos preservando el orden de aparición (máx. 5 efectos distintos, 7 opciones cada uno)
  const grouped: Array<{
    efecto: string;
    esPrimario: boolean;
    mantenimientoTipo: string;
    opciones: string[];
    kiDistribuido?: Record<string, number>;
    kiMantDistribuido?: Record<string, number>;
  }> = [];
  for (const ef of tech.efectos) {
    let g = grouped.find((x) => normText(x.efecto) === normText(ef.efecto));
    if (!g) {
      if (grouped.length >= 5) {
        warnings.push(`Técnica "${tech.nombre}": supera el límite de 5 efectos en la plantilla.`);
        break;
      }
      g = {
        efecto: ef.efecto,
        esPrimario: ef.esPrimario,
        mantenimientoTipo: ef.mantenimientoTipo ?? (tech.mantenida ? 'Mantenido' : '-'),
        opciones: [],
        ...(ef.kiDistribuido ? { kiDistribuido: { ...ef.kiDistribuido } } : {}),
        ...(ef.kiMantDistribuido ? { kiMantDistribuido: { ...ef.kiMantDistribuido } } : {}),
      };
      grouped.push(g);
    } else {
      if (ef.esPrimario) g.esPrimario = true;
      if (ef.kiDistribuido) {
        g.kiDistribuido = g.kiDistribuido ?? {};
        for (const [st, val] of Object.entries(ef.kiDistribuido)) {
          g.kiDistribuido[st] = (g.kiDistribuido[st] ?? 0) + val;
        }
      }
      if (ef.kiMantDistribuido) {
        g.kiMantDistribuido = g.kiMantDistribuido ?? {};
        for (const [st, val] of Object.entries(ef.kiMantDistribuido)) {
          g.kiMantDistribuido[st] = (g.kiMantDistribuido[st] ?? 0) + val;
        }
      }
    }
    if (ef.opcion && g.opciones.length < 7) {
      g.opciones.push(ef.opcion);
    }
  }

  // Fallback inteligente si una técnica fue creada en la web con distribución solo a nivel de técnica
  const hasPerEffectKi = grouped.some(
    (g) =>
      (g.kiDistribuido && Object.values(g.kiDistribuido).some((v) => v > 0)) ||
      (g.kiMantDistribuido && Object.values(g.kiMantDistribuido).some((v) => v > 0)),
  );
  const allocatePool = (
    poolSrc: Record<string, number> | undefined,
    targets: number[],
  ): Array<Record<string, number>> => {
    const out: Array<Record<string, number>> = grouped.map(() => ({}));
    if (!poolSrc) return out;
    const rem: Record<string, number> = {};
    for (const st of KI_STAT_KEYS) {
      const v = poolSrc[st] ?? 0;
      if (v > 0) rem[st] = v;
    }
    grouped.forEach((_, idx) => {
      let need = Math.max(0, targets[idx] ?? 0);
      if (need <= 0) return;
      for (const st of KI_STAT_KEYS) {
        if (need <= 0) break;
        const avail = rem[st] ?? 0;
        if (avail <= 0) continue;
        const take = Math.min(avail, need);
        out[idx][st] = (out[idx][st] ?? 0) + take;
        rem[st] = avail - take;
        need -= take;
      }
    });
    // Cualquier remanente va a la primera fila
    if (out.length > 0) {
      for (const st of KI_STAT_KEYS) {
        if ((rem[st] ?? 0) > 0) out[0][st] = (out[0][st] ?? 0) + rem[st];
      }
    }
    return out;
  };

  let fallbackAct: Array<Record<string, number>> = grouped.map(() => ({}));
  let fallbackMant: Array<Record<string, number>> = grouped.map(() => ({}));
  if (!hasPerEffectKi && grouped.length > 0) {
    const mantTargets = grouped.map((g) => {
      if (g.mantenimientoTipo !== 'Mantenido') return 0;
      return g.opciones.reduce((sum, op) => {
        const def = KI_TECHNIQUES_DATA.efectosOpciones.find(
          (o) => normText(o.efecto) === normText(g.efecto) && normText(o.opcion) === normText(op),
        );
        return sum + (def?.mantenimiento ?? 0);
      }, 0);
    });
    const actTargets = grouped.map((g, idx) => {
      const optsSum = g.opciones.reduce((sum, op) => {
        const def = KI_TECHNIQUES_DATA.efectosOpciones.find(
          (o) => normText(o.efecto) === normText(g.efecto) && normText(o.opcion) === normText(op),
        );
        if (!def) return sum;
        const base = g.esPrimario ? def.costeKi1 : def.costeKi2;
        const sost =
          g.mantenimientoTipo === 'Sostenimiento Menor'
            ? def.sostenimientoMenor
            : g.mantenimientoTipo === 'Sostenimiento Mayor'
              ? def.sostenimientoMayor
              : 0;
        return sum + base + sost;
      }, 0);
      return optsSum + mantTargets[idx];
    });
    fallbackAct = allocatePool(tech.kiDistribuido, actTargets);
    fallbackMant = allocatePool(tech.kiMantDistribuido, mantTargets);
  }

  grouped.forEach((g, eIdx) => {
    const er = r + 4 + eIdx;
    setCell(ctEdits, `D${er}`, g.esPrimario ? 'Primario' : 'Secundario');
    setCell(ctEdits, `F${er}`, g.efecto);
    setCell(ctEdits, `K${er}`, g.mantenimientoTipo || '-');
    const optCol = optCols[eIdx];
    g.opciones.forEach((op, oi) => {
      setCell(ctEdits, `${optCol}${r + 17 + oi}`, op);
    });
    const rowAct = hasPerEffectKi ? g.kiDistribuido : fallbackAct[eIdx];
    const rowMant = hasPerEffectKi ? g.kiMantDistribuido : fallbackMant[eIdx];
    if (rowAct) {
      for (const [col, st] of kiActCols) {
        const val = rowAct[st];
        if (val && val > 0) setCell(ctEdits, `${col}${er}`, val);
      }
    }
    if (rowMant) {
      for (const [col, st] of kiMantCols) {
        const val = rowMant[st];
        if (val && val > 0) setCell(ctEdits, `${col}${er}`, val);
      }
    }
  });

  // Desventajas (máx. 3)
  tech.desventajas.slice(0, 3).forEach((dv, dIdx) => {
    const dr = r + 9 + dIdx;
    setCell(ctEdits, `F${dr}`, dv.desventaja);
    setCell(ctEdits, `K${dr}`, dv.opcion || null);
    if (normText(dv.desventaja).includes('atadura elemental')) {
      const els = tech.elementos.length > 0
        ? tech.elementos
        : tech.ataduraElemental
          ? [tech.ataduraElemental]
          : [];
      if (els[0]) setCell(ctEdits, `O${dr}`, els[0]);
      if (els[1]) setCell(ctEdits, `Q${dr}`, els[1]);
    }
  });

  // Reducciones de Ki y CM
  setCell(ctEdits, `Y${r + 9}`, tech.reduccionKi || 0);
  setCell(ctEdits, `AC${r + 9}`, tech.reduccionCM || 0);

  // Modificadores de distribución de Ki (fila r + 11)
  if (tech.modKiDistribuido) {
    for (const [col, st] of kiActCols) {
      const mv = tech.modKiDistribuido[st];
      if (mv && mv !== 0) setCell(ctEdits, `${col}${r + 11}`, mv);
    }
  }
}

/**
 * Construye el diccionario completo `Hoja -> Celda -> Valor` para escribir en la plantilla.
 */
function buildAllSheetEdits(
  sheet: CharacterSheet,
  warnings: string[],
  webOnlyFields: string[],
): Map<string, Map<string, ExportCellValue>> {
  const all = new Map<string, Map<string, ExportCellValue>>();

  // 0. Resumen (ToggleButtons / opciones de PDF y visualización)
  const wsRes = getSheetEdits(all, 'Resumen');
  setCell(wsRes, 'AS11', yesNo(sheet.preferencias.pdfAhorrarTinta, false));
  setCell(wsRes, 'AP13', yesNo(sheet.preferencias.pdfMostrarNotas, true));
  setCell(wsRes, 'AS13', yesNo(sheet.preferencias.pdfMostrarEquipo, true));
  setCell(wsRes, 'AP15', yesNo(sheet.preferencias.pdfMostrarIdiomas, true));
  setCell(wsRes, 'AS15', yesNo(sheet.preferencias.pdfMostrarSheele, false));
  setCell(wsRes, 'AN29', yesNo(sheet.preferencias.mostrarCombateDesarmado, true));
  setCell(wsRes, 'AP50', yesNo(sheet.preferencias.mostrarLibreAcceso, true));
  setCell(wsRes, 'AP54', yesNo(sheet.preferencias.mostrarConjurosSeleccionados, true));
  setCell(wsRes, 'AP56', yesNo(sheet.preferencias.mostrarMetamagia, true));
  if (sheet.preferencias.ordenSecundarias) {
    setCell(wsRes, 'AN99', sheet.preferencias.ordenSecundarias);
  }
  setCell(wsRes, 'AN102', yesNo(sheet.preferencias.mostrarTodasSecundarias, false));

  // 1. General
  const wsG = getSheetEdits(all, 'General');
  setCell(wsG, 'F22', sheet.general.nombre || null);
  setCell(wsG, 'F23', sheet.general.raza || null);
  setCell(wsG, 'J23', sheet.general.nephilim || null);
  setCell(wsG, 'Q23', sheet.general.etnia || null);
  setCell(wsG, 'F24', sheet.general.sexo || null);
  setCell(wsG, 'I24', sheet.general.altura || null);
  setCell(wsG, 'L24', sheet.general.peso || null);
  setCell(
    wsG,
    'P24',
    sheet.general.aparienciaTexto
      ? sheet.general.aparienciaTexto
      : sheet.general.apariencia,
  );
  setCell(wsG, 'F25', sheet.general.tez || null);
  setCell(wsG, 'I25', sheet.general.ojos || null);
  setCell(wsG, 'N25', sheet.general.pelo || null);
  setCell(wsG, 'F26', sheet.general.edad || null);
  setCell(wsG, 'I26', sheet.general.region || null);
  setCell(wsG, 'N26', sheet.general.claseSocial || 'Media / Baja');
  setCell(wsG, 'X12', sheet.general.experienciaActual || null);
  setCell(wsG, 'AD10', yesNo(sheet.general.expIncremental, true));

  // Dinero y joyas
  setCell(wsG, 'Y59', sheet.general.monedasOroTexto ?? (sheet.general.monedasOro || null));
  setCell(wsG, 'Y61', sheet.general.monedasPlataTexto ?? (sheet.general.monedasPlata || null));
  setCell(wsG, 'Y63', sheet.general.monedasCobreTexto ?? (sheet.general.monedasCobre || null));
  for (let r = 59; r <= 64; r++) setCell(wsG, `AB${r}`, null);
  if (sheet.general.joyasYOtros) {
    sheet.general.joyasYOtros.split(/\r?\n/).slice(0, 6).forEach((line, i) => {
      setCell(wsG, `AB${59 + i}`, line || null);
    });
  }

  // Fama (AF59 es fórmula, jamás tocar)
  setCell(wsG, 'AI58', sheet.general.famaAudacia || null);
  setCell(wsG, 'AL58', sheet.general.famaCobardia || null);
  setCell(wsG, 'AI59', sheet.general.famaHonorabilidad || null);
  setCell(wsG, 'AL59', sheet.general.famaInfamia || null);
  setCell(wsG, 'AI60', sheet.general.famaHabilidad || null);

  // Inventario (limpiar 3 bloques primero)
  for (let r = 11; r <= 30; r++) {
    setCell(wsG, `AF${r}`, null);
    setCell(wsG, `AJ${r}`, null);
    setCell(wsG, `AL${r}`, null);
  }
  for (let r = 16; r <= 24; r++) {
    setCell(wsG, `X${r}`, null);
    setCell(wsG, `AB${r}`, null);
    setCell(wsG, `AD${r}`, null);
  }
  for (let r = 26; r <= 33; r++) {
    setCell(wsG, `X${r}`, null);
    setCell(wsG, `AD${r}`, null);
  }

  const varItems: CharacterSheet['inventario'] = [];
  const combItems: CharacterSheet['inventario'] = [];
  const vestItems: CharacterSheet['inventario'] = [];
  for (const it of sheet.inventario) {
    if (it.id.startsWith('imp_vest_') || normText(it.ubicacion) === 'vestimenta') {
      vestItems.push(it);
    } else if (it.id.startsWith('imp_eqc_') || normText(it.ubicacion) === 'equipo de combate') {
      combItems.push(it);
    } else {
      varItems.push(it);
    }
  }
  // Rellenar manteniendo ranuras libres y avisando si se supera la capacidad física
  const overflow: CharacterSheet['inventario'] = [];
  let varRow = 11;
  for (const it of varItems) {
    if (varRow <= 30) {
      setCell(wsG, `AF${varRow}`, it.nombre);
      setCell(wsG, `AJ${varRow}`, it.ubicacion && it.ubicacion !== 'Mochila' ? it.ubicacion : null);
      setCell(wsG, `AL${varRow}`, it.peso > 0 ? it.peso : null);
      varRow += 1;
    } else {
      overflow.push(it);
    }
  }
  let combRow = 16;
  for (const it of combItems) {
    if (combRow <= 24) {
      setCell(wsG, `X${combRow}`, it.nombre);
      setCell(wsG, `AB${combRow}`, it.ubicacion && it.ubicacion !== 'Equipo de combate' ? it.ubicacion : null);
      setCell(wsG, `AD${combRow}`, it.peso > 0 ? it.peso : null);
      combRow += 1;
    } else {
      overflow.push(it);
    }
  }
  let vestRow = 26;
  for (const it of vestItems) {
    if (vestRow <= 33) {
      setCell(wsG, `X${vestRow}`, it.nombre);
      setCell(wsG, `AD${vestRow}`, it.peso > 0 ? it.peso : null);
      vestRow += 1;
    } else {
      overflow.push(it);
    }
  }
  for (const it of overflow) {
    if (varRow <= 30) {
      setCell(wsG, `AF${varRow}`, it.nombre);
      setCell(wsG, `AJ${varRow}`, it.ubicacion || null);
      setCell(wsG, `AL${varRow}`, it.peso > 0 ? it.peso : null);
      varRow += 1;
    } else {
      warnings.push(`Inventario: "${it.nombre}" excede la capacidad física de la hoja General.`);
    }
  }

  // Artefactos (5 ranuras: filas 35, 37, 39, 41, 43)
  const artRows = [35, 37, 39, 41, 43];
  for (const r of artRows) {
    setCell(wsG, `X${r}`, null);
    setCell(wsG, `AA${r}`, null);
  }
  (sheet.general.artefactos ?? []).slice(0, 5).forEach((art, i) => {
    setCell(wsG, `X${artRows[i]}`, art.nombre || null);
    setCell(wsG, `AA${artRows[i]}`, art.descripcion || null);
  });

  // Títulos y contactos
  for (let r = 47; r <= 54; r++) {
    setCell(wsG, `X${r}`, null);
    setCell(wsG, `AF${r}`, null);
  }
  if (sheet.general.titulos) {
    sheet.general.titulos.split(/\r?\n/).slice(0, 8).forEach((line, i) => {
      setCell(wsG, `X${47 + i}`, line || null);
    });
  }
  if (sheet.general.contactos) {
    sheet.general.contactos.split(/\r?\n/).slice(0, 8).forEach((line, i) => {
      setCell(wsG, `AF${47 + i}`, line || null);
    });
  }

  // Textos libres de General
  setCell(wsG, 'C31', sheet.general.particularidades || null);
  setCell(wsG, 'C36', sheet.general.personalidad || null);
  setCell(wsG, 'C46', sheet.general.suenos || null);
  setCell(wsG, 'C56', sheet.general.historia || null);

  // Notas de campos web sin celda física en plantilla
  if (sheet.general.jugador) webOnlyFields.push('general.jugador');
  if (sheet.general.campana) webOnlyFields.push('general.campana');
  if (sheet.general.retratoDataUrl) webOnlyFields.push('general.retratoDataUrl');
  if (sheet.general.imagenAdicionalDataUrl) webOnlyFields.push('general.imagenAdicionalDataUrl');
  if (sheet.permitirOmitirRequisitos) webOnlyFields.push('permitirOmitirRequisitos');

  // 2. Principal
  const wsP = getSheetEdits(all, 'Principal');
  STAT_KEYS.forEach((st, idx) => {
    const row = 11 + idx;
    setCell(wsP, `E${row}`, sheet.stats[st].base);
    setCell(wsP, `F${row}`, sheet.stats[st].mod || null);
  });
  setCell(wsP, 'H50', sheet.bonosCaractNivel.AGI || null);
  setCell(wsP, 'H51', sheet.bonosCaractNivel.CON || null);
  setCell(wsP, 'H52', sheet.bonosCaractNivel.DES || null);
  setCell(wsP, 'H53', sheet.bonosCaractNivel.FUE || null);
  setCell(wsP, 'J50', sheet.bonosCaractNivel.INT || null);
  setCell(wsP, 'J51', sheet.bonosCaractNivel.PER || null);
  setCell(wsP, 'J52', sheet.bonosCaractNivel.POD || null);
  setCell(wsP, 'J53', sheet.bonosCaractNivel.VOL || null);

  // Ventajas clasificadas en sus secciones oficiales exactas de Principal!C35:J53:
  // - Comunes (C35:C42, 8 ranuras)
  // - Don y Psíquicas (C43:C49, 7 ranuras)
  // - Trasfondo (G35:G40, 6 ranuras)
  // - Legados de Sangre (G41:G47, 7 ranuras)
  // - Desventajas (C51:C53, 3 ranuras)
  for (let r = 35; r <= 49; r++) setCell(wsP, `C${r}`, null);
  for (let r = 35; r <= 47; r++) setCell(wsP, `G${r}`, null);
  for (let r = 51; r <= 53; r++) setCell(wsP, `C${r}`, null);

  const advComunes: string[] = [];
  const advDonPsi: string[] = [];
  const advTrasfondo: string[] = [];
  for (const v of sheet.ventajas) {
    const def = ADVANTAGES_DATA.ventajasYDesventajas.find(
      (item) => normText(item.nombre) === normText(v),
    );
    const tipo = def?.tipo ?? 'Comunes';
    if (tipo === 'Don' || tipo === 'Psiquicos') {
      advDonPsi.push(v);
    } else if (tipo === 'Trasfondo') {
      advTrasfondo.push(v);
    } else {
      advComunes.push(v);
    }
  }

  advComunes.slice(0, 8).forEach((v, i) => setCell(wsP, `C${35 + i}`, v));
  if (advComunes.length > 8) {
    warnings.push(`Principal: solo caben 8 ventajas Comunes en C35:C42 (hay ${advComunes.length}).`);
  }
  advDonPsi.slice(0, 7).forEach((v, i) => setCell(wsP, `C${43 + i}`, v));
  if (advDonPsi.length > 7) {
    warnings.push(`Principal: solo caben 7 ventajas Don/Psíquicas en C43:C49 (hay ${advDonPsi.length}).`);
  }
  advTrasfondo.slice(0, 6).forEach((v, i) => setCell(wsP, `G${35 + i}`, v));
  if (advTrasfondo.length > 6) {
    warnings.push(`Principal: solo caben 6 ventajas de Trasfondo en G35:G40 (hay ${advTrasfondo.length}).`);
  }
  // Tablas!P256 añade automáticamente +P257: si Armas Naturales (2) está presente, no escribir (1) para no duplicar PC en Excel
  const hasArmasNat2 = sheet.legados.some((l) => normText(l) === 'armas naturales (2)');
  const legadosExport = hasArmasNat2
    ? sheet.legados.filter((l) => normText(l) !== 'armas naturales (1)')
    : sheet.legados;
  legadosExport.slice(0, 7).forEach((l, i) => setCell(wsP, `G${41 + i}`, l));
  if (legadosExport.length > 7) {
    warnings.push(`Principal: solo caben 7 Legados de Sangre en G41:G47 (hay ${legadosExport.length}).`);
  }
  sheet.desventajas.slice(0, 3).forEach((d, i) => setCell(wsP, `C${51 + i}`, d));
  if (sheet.desventajas.length > 3) {
    warnings.push(`Principal: solo caben 3 desventajas en C51:C53 (hay ${sheet.desventajas.length}).`);
  }

  // Idiomas y notas (D68:D75, G68:G75)
  for (let r = 68; r <= 75; r++) {
    setCell(wsP, `D${r}`, null);
    setCell(wsP, `G${r}`, null);
  }
  sheet.general.idiomas.slice(0, 8).forEach((lang, i) => setCell(wsP, `D${68 + i}`, lang));
  if (sheet.general.idiomasNotas) {
    sheet.general.idiomasNotas.split(/\r?\n/).slice(0, 8).forEach((note, i) => {
      setCell(wsP, `G${68 + i}`, note || null);
    });
  }

  setCell(wsP, 'F31', sheet.armaDesarrollada || 'Desarmado');
  setCell(wsP, 'D30', sheet.bonoEspecialTurno || null);
  setCell(wsP, 'L13', sheet.bonoEspecialRegen || null);
  setCell(wsP, 'O18', sheet.bonoEspecialCansancio || null);
  setCell(wsP, 'I58', sheet.bonoEspecialResistencias.RF || null);
  setCell(wsP, 'I59', sheet.bonoEspecialResistencias.RE || null);
  setCell(wsP, 'I60', sheet.bonoEspecialResistencias.RV || null);
  setCell(wsP, 'I61', sheet.bonoEspecialResistencias.RM || null);
  setCell(wsP, 'I62', sheet.bonoEspecialResistencias.RP || null);
  setCell(wsP, 'AB13', sheet.general.gnosis ?? null);
  setCell(wsP, 'Y11', sheet.general.tipoCriatura || 'Natural');
  setCell(wsP, 'Y24', sheet.ajusteLegadosComoNivel ? null : 'No');

  // 3. Personalización
  const wsPers = getSheetEdits(all, 'Personalización');
  setCell(wsPers, 'E12', sheet.general.aplicarRaicesCulturales || 'No');
  setCell(wsPers, 'F6', sheet.nivelSobrenatural || 'No aplicar');
  setCell(wsPers, 'F9', sheet.criaturaConPCs ? 'Sí (No oficial)' : 'No');
  setCell(wsPers, 'L7', sheet.sinAjusteLegados ? 'Sin ajuste' : null);
  setCell(wsPers, 'O6', sheet.sinAjusteArtefactos ? 'Sí' : null);
  setCell(wsPers, 'O7', sheet.sinAjustePDs ? 'Sí' : null);

  // Ventajas en habilidades secundarias (L11:P15)
  const ventSecRows: ReadonlyArray<[string, number]> = [
    ['Apto en m. (1)', 11],
    ['Apto en m. (2)', 12],
    ['Apr. innato (1)', 13],
    ['Apr. innato (2)', 14],
    ['Apr. innato (3)', 15],
  ];
  for (const [slotKey, r] of ventSecRows) {
    const vals = sheet.ventajasHabilidades[slotKey] ?? [];
    ['L', 'N', 'P'].forEach((col, ci) => {
      setCell(wsPers, `${col}${r}`, vals[ci] || null);
    });
  }

  const pers = sheet.personalizacion;
  // Ventajas personalizadas (C30:C33, G30:G33, G34)
  for (let r = 30; r <= 33; r++) {
    setCell(wsPers, `C${r}`, null);
    setCell(wsPers, `G${r}`, null);
  }
  (pers?.ventajasPers ?? []).slice(0, 4).forEach((vp, i) => {
    setCell(wsPers, `C${30 + i}`, vp.nombre || null);
    setCell(wsPers, `G${30 + i}`, vp.coste ?? null);
  });
  setCell(wsPers, 'G34', yesNo(pers?.incluirVentajasEspeciales, false));

  // Modificadores Sin Armas (Y7:Y10)
  setCell(wsPers, 'Y7', pers?.modSinArmas?.turno || null);
  setCell(wsPers, 'Y8', pers?.modSinArmas?.ha || null);
  setCell(wsPers, 'Y9', pers?.modSinArmas?.hd || null);
  setCell(wsPers, 'Y10', pers?.modSinArmas?.dano || null);

  // Armaduras personalizadas (Personalización!W31:AC38 y AD31:AJ38)
  const customArmorSpecs = [
    {
      nameCol: 'Y', reqCol: 'X', penCol: 'Z', movCol: 'AC',
      taCols: ['W', 'X', 'Y', 'Z', 'AA', 'AB', 'AC'],
      tipoCol: 'Y', locCol: 'Y', entCol: 'AC', presCol: 'AC',
    },
    {
      nameCol: 'AF', reqCol: 'AE', penCol: 'AG', movCol: 'AJ',
      taCols: ['AD', 'AE', 'AF', 'AG', 'AH', 'AI', 'AJ'],
      tipoCol: 'AF', locCol: 'AF', entCol: 'AJ', presCol: 'AJ',
    },
  ];
  // Primero limpiar ambos slots (sin tocar fórmulas Y32/AF32)
  for (const spec of customArmorSpecs) {
    setCell(wsPers, `${spec.nameCol}31`, null);
    setCell(wsPers, `${spec.reqCol}33`, null);
    setCell(wsPers, `${spec.penCol}33`, null);
    setCell(wsPers, `${spec.movCol}33`, null);
    for (const c of spec.taCols) setCell(wsPers, `${c}35`, null);
    setCell(wsPers, `${spec.tipoCol}37`, null);
    setCell(wsPers, `${spec.locCol}38`, null);
    setCell(wsPers, `${spec.entCol}37`, null);
    setCell(wsPers, `${spec.presCol}38`, null);
  }
  sheet.combate.armadurasPersonalizadas.slice(0, 2).forEach((arm, idx) => {
    const spec = customArmorSpecs[idx];
    setCell(wsPers, `${spec.nameCol}31`, arm.nombre);
    setCell(wsPers, `${spec.reqCol}33`, arm.requerimiento || null);
    setCell(wsPers, `${spec.penCol}33`, arm.penNatural || null);
    setCell(wsPers, `${spec.movCol}33`, arm.restMovimiento || null);
    setCell(wsPers, `${spec.taCols[0]}35`, arm.ta.FIL);
    setCell(wsPers, `${spec.taCols[1]}35`, arm.ta.CON);
    setCell(wsPers, `${spec.taCols[2]}35`, arm.ta.PEN);
    setCell(wsPers, `${spec.taCols[3]}35`, arm.ta.CAL);
    setCell(wsPers, `${spec.taCols[4]}35`, arm.ta.ELE);
    setCell(wsPers, `${spec.taCols[5]}35`, arm.ta.FRI);
    setCell(wsPers, `${spec.taCols[6]}35`, arm.ta.ENE);
    setCell(wsPers, `${spec.tipoCol}37`, arm.clase);
    setCell(wsPers, `${spec.locCol}38`, arm.localizacion || 'Completa');
    setCell(wsPers, `${spec.entCol}37`, arm.entereza || null);
    setCell(wsPers, `${spec.presCol}38`, arm.presencia || null);
  });

  // Armas Personalizadas (Personalización!X18:AJ29 → Tablas!D640:V642, 3 ranuras cada 4 filas)
  for (let i = 0; i < 3; i++) {
    const r = 18 + i * 4;
    setCell(wsPers, `X${r}`, null);
    setCell(wsPers, `X${r + 1}`, null);
    setCell(wsPers, `AC${r}`, null);
    setCell(wsPers, `Z${r + 1}`, null);
    setCell(wsPers, `AC${r + 1}`, null);
    setCell(wsPers, `AE${r + 1}`, null);
    setCell(wsPers, `AJ${r + 1}`, null);
    setCell(wsPers, `W${r + 2}`, null);
    setCell(wsPers, `Z${r + 2}`, null);
    setCell(wsPers, `AJ${r + 2}`, null);
    setCell(wsPers, `W${r + 3}`, null);
    setCell(wsPers, `Z${r + 3}`, null);
    setCell(wsPers, `AA${r + 3}`, null);
    setCell(wsPers, `AB${r + 3}`, null);
    setCell(wsPers, `AC${r + 3}`, null);
    setCell(wsPers, `AD${r + 3}`, null);
    setCell(wsPers, `AE${r + 3}`, null);
  }
  sheet.combate.armasPersonalizadas.slice(0, 3).forEach((w, i) => {
    const r = 18 + i * 4;
    setCell(wsPers, `X${r}`, w.nombre);
    if (w.conocida !== undefined) setCell(wsPers, `X${r + 1}`, w.conocida ? 'Sí' : 'No');
    if (w.especial) setCell(wsPers, `AC${r}`, w.especial);
    setCell(wsPers, `Z${r + 1}`, w.turno !== 0 ? w.turno : null);
    setCell(wsPers, `AC${r + 1}`, w.fueReq !== 0 ? w.fueReq : null);
    setCell(wsPers, `AE${r + 1}`, w.fueReq2M !== 0 ? w.fueReq2M : null);
    if (w.bonusParada !== 0) setCell(wsPers, `AJ${r + 1}`, w.bonusParada);
    if (w.tipologia1 && w.tipologia1 !== '-') setCell(wsPers, `W${r + 2}`, w.tipologia1);
    setCell(wsPers, `Z${r + 2}`, w.dano !== 0 ? w.dano : null);
    if (w.bonusEsquiva !== 0) setCell(wsPers, `AJ${r + 2}`, w.bonusEsquiva);
    if (w.tipologia2 && w.tipologia2 !== '-') setCell(wsPers, `W${r + 3}`, w.tipologia2);
    if (w.atributo) setCell(wsPers, `Z${r + 3}`, w.atributo);
    if (w.critico1 && w.critico1 !== '-') setCell(wsPers, `AA${r + 3}`, w.critico1);
    if (w.critico2 && w.critico2 !== '-') setCell(wsPers, `AB${r + 3}`, w.critico2);
    setCell(wsPers, `AC${r + 3}`, w.entereza !== 0 ? w.entereza : null);
    setCell(wsPers, `AD${r + 3}`, w.rotura !== 0 ? w.rotura : null);
    setCell(wsPers, `AE${r + 3}`, w.presencia !== 0 ? w.presencia : null);
  });

  if (pers) {
    if (pers.armasNaturalesCrit1 && pers.armasNaturalesCrit1 !== '-') {
      setCell(wsPers, 'F36', pers.armasNaturalesCrit1);
    }
    if (pers.armasNaturalesCrit2 && pers.armasNaturalesCrit2 !== '-') {
      setCell(wsPers, 'F37', pers.armasNaturalesCrit2);
    }
    if (pers.vetala.atributoExtasis) setCell(wsPers, 'G45', pers.vetala.atributoExtasis);
    if (pers.vetala.aplicarExtasis) setCell(wsPers, 'G46', 'Sí');
    if (pers.vetala.aplicarNocturno) setCell(wsPers, 'G47', 'Sí');
    if (pers.vetala.aplicarBienAlimentado) setCell(wsPers, 'G48', 'Sí');
    if (pers.ebudan.sueAmanEstado && pers.ebudan.sueAmanEstado !== 'No Cumplido') {
      setCell(wsPers, 'E50', pers.ebudan.sueAmanEstado);
    }
    if (pers.ebudan.trascendido) setCell(wsPers, 'E52', 'Sí');
    if (pers.tuanDalyr.transformado) setCell(wsPers, 'L50', 'Sí');
    if (pers.tuanDalyr.faseLunar && pers.tuanDalyr.faseLunar !== 'Neutra') {
      setCell(wsPers, 'P50', pers.tuanDalyr.faseLunar);
    }
  }

  // 4. PDs
  const wsPDs = getSheetEdits(all, 'PDs');
  const catRows = [7, 9, 11, 13, 15];
  catRows.forEach((r, i) => {
    const cat = sheet.categorias[i];
    setCell(wsPDs, `O${r}`, cat ? cat.nombre : null);
    setCell(wsPDs, `S${r}`, cat ? cat.nivel : null);
  });

  // Coste de cambio de categoría multiclase (PDs!Z7:AA13): todo asignado a Nueva (AA7..AA13) para que
  // PDs!AA194 incluya el coste exacto igual que `development.ts`.
  const hasVersatil = sheet.ventajas.some((v) => normText(v) === 'versátil');
  for (const r of [7, 9, 11, 13]) {
    setCell(wsPDs, `Z${r}`, null);
    setCell(wsPDs, `AA${r}`, null);
  }
  for (let i = 1; i < Math.min(sheet.categorias.length, 5); i++) {
    const prev = getCategoryRecord(sheet.categorias[i - 1].nombre);
    const curr = getCategoryRecord(sheet.categorias[i].nombre);
    let cost = 60;
    if (
      prev &&
      curr &&
      (normText(prev.nombre) === 'novel' ||
        normText(curr.nombre) === 'novel' ||
        normText(prev.arquetipo) === normText(curr.arquetipo))
    ) {
      cost = 20;
    } else if (prev && curr) {
      const p1 = normText(prev.arquetipo1);
      const p2 = normText(prev.arquetipo2);
      const c1 = normText(curr.arquetipo1);
      const c2 = normText(curr.arquetipo2);
      if (p1 === c1 || p1 === c2 || (p2 !== 'sin' && (p2 === c1 || p2 === c2))) cost = 40;
    }
    if (hasVersatil) cost = excelTrunc(cost * 0.5);
    setCell(wsPDs, `AA${catRows[i - 1]}`, cost);
  }

  const pdPrimCols = ['M', 'O', 'Q', 'S', 'U'];
  for (const [key, r] of PRIMARY_ROWS) {
    const vals = sheet.pdPrimarias[key] ?? [];
    pdPrimCols.forEach((col, ci) => {
      const v = vals[ci] ?? 0;
      setCell(wsPDs, `${col}${r}`, v > 0 ? v : null);
    });
    const esp = sheet.bonoEspPrimarias[key] ?? 0;
    setCell(wsPDs, `Z${r}`, esp !== 0 ? esp : null);
  }

  // Múltiplos de vida (PDs!K188:S188 almacenan PD = múltiplos * CosteMultiploPV; U188 es fórmula; X188 bono especial PV)
  ['K', 'M', 'O', 'Q', 'S'].forEach((col, ci) => {
    const cnt = sheet.multiplosVidaComprados[ci] ?? 0;
    const cat = sheet.categorias[ci];
    const cost = cat ? getCategoryNum(cat.nombre, 'CosteMultiploPV') : 0;
    const pds = cnt > 0 && cost > 0 ? cnt * cost : 0;
    setCell(wsPDs, `${col}188`, pds > 0 ? pds : null);
  });
  setCell(wsPDs, 'X188', sheet.bonoEspecialVida || null);

  // Tablas sobrenaturales y patrones mentales (PDs!E102:E103, E113, E114:E119)
  const sobrenatCost = (name: string): number => {
    const norm = name.trim().toLowerCase();
    if (!norm) return 0;
    return CORE_TABLES.tablasSobrenat.find((t) => t.nombre.trim().toLowerCase() === norm)?.coste ?? 0;
  };
  setCell(wsPDs, 'E102', sheet.tablaSobrenatural1 || null);
  setCell(wsPDs, 'M102', sheet.tablaSobrenatural1 ? sobrenatCost(sheet.tablaSobrenatural1) || null : null);
  const dupMagic =
    Boolean(sheet.tablaSobrenatural2) &&
    sheet.tablaSobrenatural2.trim().toLowerCase() === sheet.tablaSobrenatural1.trim().toLowerCase();
  setCell(wsPDs, 'E103', dupMagic ? null : sheet.tablaSobrenatural2 || null);
  setCell(wsPDs, 'M103', !dupMagic && sheet.tablaSobrenatural2 ? sobrenatCost(sheet.tablaSobrenatural2) || null : null);
  setCell(wsPDs, 'E113', sheet.tablaSobrenaturalPsi || null);
  setCell(wsPDs, 'M113', sheet.tablaSobrenaturalPsi ? sobrenatCost(sheet.tablaSobrenaturalPsi) || null : null);
  for (let r = 114; r <= 119; r++) {
    setCell(wsPDs, `E${r}`, null);
    setCell(wsPDs, `M${r}`, null);
  }
  // Ordenar: 1) Cancelación: X, 2) X (cancelado), 3) resto.
  // Evita falsos positivos en PDs!AF115:AF119 (que solo mira filas anteriores $E$114:$E{r-1}).
  const cancelledSet = new Set(
    sheet.psiquicos.patronesMentales
      .map((p) => normText(p))
      .filter((p) => p.startsWith('cancelación:'))
      .map((p) => p.replace(/^cancelación:\s*/, '')),
  );
  const patternRank = (p: string): number => {
    const k = normText(p);
    if (k.startsWith('cancelación:')) return 0;
    if (cancelledSet.has(k)) return 1;
    return 2;
  };
  const sortedPatrones = [...sheet.psiquicos.patronesMentales].sort(
    (a, b) => patternRank(a) - patternRank(b),
  );
  sortedPatrones.slice(0, 6).forEach((pm, i) => {
    setCell(wsPDs, `E${114 + i}`, pm);
    const pmDef = PSYCHIC_DATA.patronesMentales.find((x) => normText(x.nombre) === normText(pm));
    setCell(wsPDs, `M${114 + i}`, pmDef && pmDef.coste > 0 ? pmDef.coste : null);
  });

  // Tablas de Armas (43..48), Estilos (49..58), Artes Marciales (59..80), Ars Magnus (81..85)
  for (let r = 43; r <= 48; r++) {
    setCell(wsPDs, `E${r}`, null);
    setCell(wsPDs, `Y${r}`, null);
    for (const c of pdPrimCols) setCell(wsPDs, `${c}${r}`, null);
  }
  sheet.combate.tablasArmas.slice(0, 6).forEach((tw, i) => {
    const r = 43 + i;
    setCell(wsPDs, `E${r}`, tw.tabla);
    setCell(wsPDs, `Y${r}`, tw.opcion || null);
    if (tw.pdPorCat && tw.pdPorCat.some((v) => v > 0)) {
      pdPrimCols.forEach((c, ci) => setCell(wsPDs, `${c}${r}`, (tw.pdPorCat?.[ci] ?? 0) > 0 ? tw.pdPorCat![ci] : null));
    } else {
      const ci = Math.max(0, Math.min(4, tw.catIdx));
      setCell(wsPDs, `${pdPrimCols[ci]}${r}`, 20);
    }
  });

  for (let r = 49; r <= 58; r++) {
    setCell(wsPDs, `E${r}`, null);
    for (const c of pdPrimCols) setCell(wsPDs, `${c}${r}`, null);
  }
  sheet.combate.tablasEstilo.slice(0, 10).forEach((te, i) => {
    const r = 49 + i;
    setCell(wsPDs, `E${r}`, te.nombre);
    if (te.pdPorCat && te.pdPorCat.some((v) => v > 0)) {
      pdPrimCols.forEach((c, ci) => setCell(wsPDs, `${c}${r}`, (te.pdPorCat?.[ci] ?? 0) > 0 ? te.pdPorCat![ci] : null));
    } else {
      const ci = Math.max(0, Math.min(4, te.catIdx));
      setCell(wsPDs, `${pdPrimCols[ci]}${r}`, 20 * Math.max(1, te.cantidad));
    }
  });

  const isWeaponMaster = sheet.categorias.some((c) => normText(c.nombre) === 'maestro en armas');
  const isTao = sheet.categorias.some((c) => normText(c.nombre) === 'tao');
  for (let r = 59; r <= 80; r++) {
    setCell(wsPDs, `E${r}`, null);
    for (const c of pdPrimCols) setCell(wsPDs, `${c}${r}`, null);
  }
  sheet.combate.artesMarciales.slice(0, 22).forEach((am, i) => {
    setCell(wsPDs, `E${59 + i}`, am);
  });
  for (let r = 81; r <= 85; r++) {
    setCell(wsPDs, `E${r}`, null);
    for (const c of pdPrimCols) setCell(wsPDs, `${c}${r}`, null);
  }
  sheet.combate.arsMagnus.slice(0, 5).forEach((ar, i) => {
    setCell(wsPDs, `E${81 + i}`, ar);
    const arsDef = COMBAT_ARTS_DATA.arsMagnus.find((x) => normText(x.nombre) === normText(ar));
    if (arsDef && arsDef.pd > 0) {
      const half = isWeaponMaster || (isTao && normText(arsDef.nombre) === 'kiai');
      const pdVal = excelTrunc(arsDef.pd * (half ? 0.5 : 1));
      setCell(wsPDs, `M${81 + i}`, pdVal > 0 ? pdVal : null);
    }
  });

  // Habilidades secundarias (PDs!K,M,O,Q,S, W,X,Y,Z, I; y E,H para extra 52..56)
  const pdSecCols = ['K', 'M', 'O', 'Q', 'S'];
  for (const def of SECONDARY_SKILLS) {
    const r = def.filaPDs;
    const vals = sheet.pdSecundarias[def.nombre] ?? [];
    pdSecCols.forEach((col, ci) => {
      const v = vals[ci] ?? 0;
      setCell(wsPDs, `${col}${r}`, v > 0 ? v : null);
    });
    const bNat = sheet.bonoNatSecundarias[def.nombre] ?? 0;
    const hNat = sheet.habNatSecundarias[def.nombre] ?? 0;
    const bNov = sheet.bonoNovelSecundarias[def.nombre] ?? 0;
    const esp = sheet.bonoEspSecundarias[def.nombre] ?? 0;
    setCell(wsPDs, `W${r}`, bNat > 0 ? bNat : null);
    setCell(wsPDs, `X${r}`, hNat > 0 ? hNat : null);
    setCell(wsPDs, `Y${r}`, bNov > 0 ? bNov : null);
    setCell(wsPDs, `Z${r}`, esp !== 0 ? esp : null);
    setCell(wsPDs, `I${r}`, sheet.especialidadesSecundarias[def.nombre] || null);
    if (!def.oficial && def.orden >= 52 && def.orden <= 56) {
      const idx = def.orden - 52;
      const customName = sheet.nombresSecundariasExtra[idx];
      const defaultTag = `#${idx + 1}`;
      setCell(wsPDs, `E${r}`, customName && customName !== defaultTag ? customName : null);
      const customAttr = sheet.atributosSecundariasExtra?.[idx];
      setCell(wsPDs, `H${r}`, customAttr || null);
    }
  }

  // 5. Combate
  const wsC = getSheetEdits(all, 'Combate');
  for (const r of [12, 13, 14]) {
    setCell(wsC, `C${r}`, null);
    setCell(wsC, `H${r}`, null);
  }
  sheet.combate.armaduras.slice(0, 3).forEach((arm, i) => {
    setCell(wsC, `C${12 + i}`, arm.nombre);
    setCell(wsC, `H${12 + i}`, arm.calidad);
  });
  setCell(wsC, 'C15', sheet.combate.yelmo || null);
  setCell(wsC, 'H15', sheet.combate.yelmo || sheet.combate.yelmoCalidad !== 0 ? sheet.combate.yelmoCalidad : null);
  setCell(
    wsC,
    'E20',
    sheet.combate.equipoArtesMarciales && sheet.combate.equipoArtesMarciales !== 'Sin equipo'
      ? sheet.combate.equipoArtesMarciales
      : null,
  );

  // Asignar armas a sus 8 ranuras exactas (respetando slotExcel)
  const slotMap = new Map<number, CharacterSheet['combate']['armas'][number]>();
  const unslotted: CharacterSheet['combate']['armas'] = [];
  for (const w of sheet.combate.armas) {
    if (w.slotExcel && w.slotExcel >= 1 && w.slotExcel <= 8 && !slotMap.has(w.slotExcel)) {
      slotMap.set(w.slotExcel, w);
    } else {
      unslotted.push(w);
    }
  }
  for (const w of unslotted) {
    const free = WEAPON_SLOTS.find((ws) => !slotMap.has(ws.slot));
    if (free) slotMap.set(free.slot, w);
    else warnings.push(`Combate: arma "${w.nombre}" excede los 8 huecos de la plantilla.`);
  }
  for (const ws of WEAPON_SLOTS) {
    const w = slotMap.get(ws.slot);
    if (!w) {
      setCell(wsC, ws.nameCell, null);
      setCell(wsC, ws.handsCell, 'A una mano');
      setCell(wsC, ws.sizeCell, 'Normal');
      setCell(wsC, ws.qualCell, null);
      if (ws.ammoCell) setCell(wsC, ws.ammoCell, null);
      if (ws.ammoQualCell) setCell(wsC, ws.ammoQualCell, null);
      continue;
    }
    setCell(wsC, ws.nameCell, w.nombre);
    setCell(wsC, ws.handsCell, w.manos);
    setCell(wsC, ws.sizeCell, w.tamano);
    setCell(wsC, ws.qualCell, w.calidad !== 0 ? w.calidad : null);
    if (ws.ammoCell) setCell(wsC, ws.ammoCell, w.municion || null);
    if (ws.ammoQualCell) setCell(wsC, ws.ammoQualCell, w.calidadMunicion ? w.calidadMunicion : null);
  }

  for (let r = 22; r <= 25; r++) {
    setCell(wsC, `R${r}`, null);
    setCell(wsC, `U${r}`, null);
  }
  (sheet.combate.combateArmasAdicionales ?? []).slice(0, 4).forEach((row, i) => {
    setCell(wsC, `R${22 + i}`, row.manoHabil || null);
    setCell(wsC, `U${22 + i}`, row.manoTorpe || null);
  });

  setCell(wsC, 'AD14', sheet.combate.modATA !== 0 ? sheet.combate.modATA : null);
  setCell(wsC, 'AF14', sheet.combate.modFisico !== 0 ? sheet.combate.modFisico : null);
  setCell(wsC, 'C67', sheet.notas.equipoCombate || null);
  setCell(wsC, 'AB67', sheet.notas.capacidadesCombate || null);

  // 6. Ki y Creación de Técnicas
  const wsKi = getSheetEdits(all, 'Ki');
  setCell(wsKi, 'I10', sheet.ki.unificacion);

  // Limpiar Q10:Q64 (incluye Q10=40 y Q12=30 por defecto de la plantilla!)
  // Ki!P50 ya deja en 0 CM Ocultación del Ki para D'Anjayni / Nephilim D'Anjayni cuando Q50 es vacío.
  const isDanjayni =
    sheet.general.raza === "D'Anjayni" || sheet.general.nephilim === "Nephilim D'Anjayni";
  const activeKiSet = new Set(sheet.ki.habilidadesActivas.map(normText));
  for (const h of KI_TECHNIQUES_DATA.habilidadesKi) {
    const active = activeKiSet.has(normText(h.nombre));
    const freeOcultacion = isDanjayni && normText(h.nombre) === 'ocultación del ki';
    setCell(wsKi, `Q${h.fila}`, active && !freeOcultacion ? h.costeCM : null);
  }
  // Limpiar I43:I64 y escribir habilidades de Némesis activas
  const activeNemSet = new Set(sheet.ki.nemesisActivas.map(normText));
  for (const h of KI_TECHNIQUES_DATA.habilidadesNemesis) {
    const active = activeNemSet.has(normText(h.nombre));
    setCell(wsKi, `I${h.fila}`, active ? h.costeCM : null);
  }
  if (activeNemSet.has(normText('Uso del Némesis'))) {
    setCell(wsKi, 'I43', 70);
  } else {
    setCell(wsKi, 'I43', null);
  }

  setCell(wsKi, 'C40', sheet.ki.limites[0] || null);
  setCell(wsKi, 'C41', sheet.ki.limites[1] || null);

  for (const [, r] of SEAL_ROWS) {
    setCell(wsKi, `X${r}`, null);
    setCell(wsKi, `Y${r}`, null);
  }
  for (const seal of sheet.ki.sellosDragon) {
    const match = SEAL_ROWS.find(([el]) => normText(el) === normText(seal.elemento));
    if (!match) continue;
    const r = match[1];
    if (seal.nivel === 'Mayor') setCell(wsKi, `Y${r}`, 60);
    else setCell(wsKi, `X${r}`, 30);
  }

  for (const addr of EQUIPPED_TECH_CELLS) setCell(wsKi, addr, null);
  const equippedTechs = sheet.ki.tecnicas.filter((t) => t.equipada !== false);
  equippedTechs.slice(0, EQUIPPED_TECH_CELLS.length).forEach((t, i) => {
    setCell(wsKi, EQUIPPED_TECH_CELLS[i], t.nombre);
  });

  setCell(wsKi, 'E35', sheet.ki.espDeteccionKi !== 0 ? sheet.ki.espDeteccionKi : null);
  setCell(wsKi, 'E36', sheet.ki.espOcultacionKi !== 0 ? sheet.ki.espOcultacionKi : null);
  setCell(wsKi, 'C67', sheet.notas.ki || null);

  // Creación de Técnicas (5 bloques: filas 12, 46, 80, 114, 148)
  const wsCT = getSheetEdits(all, 'Creación de Técnicas');
  const ctStarts = [12, 46, 80, 114, 148];
  sheet.ki.tecnicas.slice(0, 5).forEach((tech, i) => {
    writeKiTechniqueBlock(wsCT, ctStarts[i], tech, warnings);
  });
  if (sheet.ki.tecnicas.length > 5) {
    warnings.push(`Creación de Técnicas: solo caben 5 técnicas personalizadas en los bloques principales (hay ${sheet.ki.tecnicas.length}).`);
  }

  // 7. Místicos y Metamagia
  const wsM = getSheetEdits(all, 'Místicos');
  for (let r = 15; r <= 25; r++) {
    setCell(wsM, `C${r}`, null);
    setCell(wsM, `E${r}`, null);
    setCell(wsM, `G${r}`, null);
  }
  sheet.misticos.vias.slice(0, 11).forEach((v, i) => {
    setCell(wsM, `C${15 + i}`, v.via);
    setCell(wsM, `E${15 + i}`, v.subvia || null);
    setCell(wsM, `G${15 + i}`, v.zeonInvertido > 0 ? v.zeonInvertido : null);
  });

  for (let r = 12; r <= 50; r++) {
    setCell(wsM, `W${r}`, null);
    setCell(wsM, `Y${r}`, null);
    setCell(wsM, `AE${r}`, null);
    setCell(wsM, `AG${r}`, null);
    setCell(wsM, `AK${r}`, null);
  }
  const conjVia =
    sheet.misticos.conjurosViaDetalle && sheet.misticos.conjurosViaDetalle.length > 0
      ? sheet.misticos.conjurosViaDetalle
      : sheet.misticos.conjurosVia.map((nombre) => ({ via: '', nombre, nivel: 0 }));
  conjVia.slice(0, 39).forEach((sp, i) => {
    setCell(wsM, `W${12 + i}`, sp.via || null);
    setCell(wsM, `Y${12 + i}`, sp.nombre);
  });
  sheet.misticos.conjurosLibreAcceso.slice(0, 39).forEach((sp, i) => {
    setCell(wsM, `AE${12 + i}`, sp.via || null);
    setCell(wsM, `AG${12 + i}`, sp.nombre);
    setCell(wsM, `AK${12 + i}`, sp.nivelVia || null);
  });

  for (let r = 33; r <= 60; r++) {
    setCell(wsM, `C${r}`, null);
    setCell(wsM, `H${r}`, null);
    setCell(wsM, `J${r}`, null);
  }
  (sheet.misticos.conjurosActivos ?? []).slice(0, 28).forEach((ca, i) => {
    setCell(wsM, `C${33 + i}`, ca.nombre || null);
    setCell(wsM, `H${33 + i}`, ca.zeonDiario > 0 ? ca.zeonDiario : null);
  });
  const invs =
    sheet.misticos.invocacionesDetalle && sheet.misticos.invocacionesDetalle.length > 0
      ? sheet.misticos.invocacionesDetalle.map((x) => x.nombre)
      : sheet.misticos.invocaciones;
  invs.slice(0, 28).forEach((nm, i) => {
    setCell(wsM, `J${33 + i}`, nm || null);
  });

  setCell(wsM, 'AT10', sheet.misticos.teorema || 'General');
  setCell(wsM, 'AS32', sheet.misticos.especialidadConjurador || null);
  setCell(wsM, 'Q14', sheet.misticos.desequilibrioOfensivo || 0);
  setCell(wsM, 'L20', sheet.misticos.contenedorZeon || null);
  setCell(wsM, 'L21', sheet.misticos.amplificadorZeon || null);
  setCell(wsM, 'L26', sheet.misticos.bonoEspConvocar || null);
  setCell(wsM, 'L27', sheet.misticos.bonoEspControlar || null);
  setCell(wsM, 'L28', sheet.misticos.bonoEspAtar || null);
  setCell(wsM, 'L29', sheet.misticos.bonoEspDesconvocar || null);
  setCell(wsM, 'C67', sheet.notas.misticos || null);

  // Metamagia (68 esferas exactas)
  const wsMeta = getSheetEdits(all, 'Metamagia');
  for (const [cell] of METAMAGIC_COORDS) setCell(wsMeta, cell, null);
  for (const token of sheet.misticos.metamagiaActiva) {
    const node = METAMAGIC_NODES.find(
      (n) => `${n.fila}_${n.col}` === token || normText(n.nombre) === normText(token),
    );
    if (!node) continue;
    const cell = METAMAGIC_CELL_BY_ID.get(`${node.fila}_${node.col}`);
    if (cell) setCell(wsMeta, cell, node.costeNivel);
  }

  // 8. Sheele
  const wsSh = getSheetEdits(all, 'Sheele');
  setCell(wsSh, 'O5', sheet.sheele.vinculada || 'No');
  setCell(wsSh, 'M5', sheet.sheele.tipo || 'Aire');
  STAT_KEYS.forEach((st, i) => {
    const v = sheet.sheele.bonoEspStats[st] ?? 0;
    setCell(wsSh, `F${9 + i}`, v !== 0 ? v : null);
  });
  setCell(wsSh, 'L16', sheet.sheele.bonoEspRegen !== 0 ? sheet.sheele.bonoEspRegen : null);
  setCell(wsSh, 'L25', sheet.sheele.bonoEspMov !== 0 ? sheet.sheele.bonoEspMov : null);
  for (let r = 24; r <= 35; r++) {
    setCell(wsSh, `C${r}`, null);
    setCell(wsSh, `F${r}`, null);
  }
  sheet.sheele.mejorasActivas.slice(0, 24).forEach((mej, i) => {
    const col = i < 12 ? 'C' : 'F';
    const r = 24 + (i % 12);
    setCell(wsSh, `${col}${r}`, mej);
  });

  // 9. Psíquicos
  const wsPsi = getSheetEdits(all, 'Psíquicos');
  for (const r of [25, 27, 29, 31, 33, 35]) setCell(wsPsi, `C${r}`, null);
  sheet.psiquicos.disciplinas.slice(0, 6).forEach((d, i) => {
    setCell(wsPsi, `C${25 + i * 2}`, d);
  });
  setCell(wsPsi, 'M10', sheet.psiquicos.cvPotencial || null);
  setCell(wsPsi, 'M13', sheet.psiquicos.cvInnatos || null);
  setCell(wsPsi, 'J13', sheet.psiquicos.cristalPsi ? sheet.psiquicos.cristalPsi : null);
  for (let r = 11; r <= 63; r += 2) {
    setCell(wsPsi, `V${r}`, null);
    setCell(wsPsi, `AA${r}`, null);
  }
  sheet.psiquicos.poderes.slice(0, 27).forEach((p, i) => {
    const r = 11 + i * 2;
    setCell(wsPsi, `V${r}`, p.nombre);
    setCell(wsPsi, `AA${r}`, p.cvBonus > 0 ? p.cvBonus : null);
  });
  for (let r = 17; r <= 61; r += 2) setCell(wsPsi, `AD${r}`, null);
  sheet.psiquicos.innatosActivos.slice(0, 23).forEach((inn, i) => {
    setCell(wsPsi, `AD${17 + i * 2}`, inn);
  });
  setCell(wsPsi, 'C67', sheet.notas.psiquicos || null);

  // 10. Elan (2 ranuras de deidad + dones)
  const wsEl = getSheetEdits(all, 'Elan');
  const elSlots: ReadonlyArray<[string, string]> = [['C', 'G'], ['U', 'Y']];
  for (const [dCol, vCol] of elSlots) {
    setCell(wsEl, `${dCol}11`, null);
    setCell(wsEl, `${vCol}11`, null);
    for (let r = 13; r <= 24; r++) setCell(wsEl, `${dCol}${r}`, null);
  }
  sheet.elan.entradas.slice(0, 2).forEach((entry, i) => {
    const [dCol, vCol] = elSlots[i];
    setCell(wsEl, `${dCol}11`, entry.deidad);
    setCell(wsEl, `${vCol}11`, entry.valor);
    entry.dones.slice(0, 12).forEach((dn, di) => setCell(wsEl, `${dCol}${13 + di}`, dn));
  });

  // 11. Grimorios
  if (sheet.misticos.grimorioViaSeleccionada) {
    setCell(getSheetEdits(all, 'Grimorio de Vía'), 'J6', sheet.misticos.grimorioViaSeleccionada);
  }
  if (sheet.misticos.grimorioViaSubvia) {
    setCell(getSheetEdits(all, 'Grimorio de Vía'), 'J7', sheet.misticos.grimorioViaSubvia);
  }
  if (sheet.misticos.grimorioViaColores !== undefined) {
    setCell(getSheetEdits(all, 'Grimorio de Vía'), 'P7', yesNo(sheet.misticos.grimorioViaColores, true));
  }
  if (sheet.misticos.grimorioMagiaConjuro) {
    setCell(getSheetEdits(all, 'Grimorio Magia'), 'C11', sheet.misticos.grimorioMagiaConjuro);
  }

  // 12. Restaurar anotaciones extra importadas del Excel original (solo si no son fórmula)
  for (const ex of sheet.notas.extraExcel ?? []) {
    if (!ex.hoja || !ex.celda) continue;
    const rawNum = Number(ex.valor);
    const val: ExportCellValue =
      ex.valor.trim() !== '' && Number.isFinite(rawNum) && !/^0\d+/.test(ex.valor.trim())
        ? rawNum
        : ex.valor;
    setCell(getSheetEdits(all, ex.hoja), ex.celda, val);
  }

  return all;
}

/**
 * Sincroniza los flags `hidden="1"` de las filas de la hoja `Resumen` que controlan
 * los ToggleButtons ActiveX (`BtnKi`, `BtnMagia`, `BtnPsiquica`, `BtnPoderes`).
 */
function patchResumenHiddenRows(xml: string, sheet: CharacterSheet): string {
  const bands: ReadonlyArray<[number, number, boolean]> = [
    [34, 45, !sheet.preferencias.mostrarKi],
    [47, 57, !sheet.preferencias.mostrarMagia],
    [59, 70, !sheet.preferencias.mostrarPsiquica],
    [83, 90, !sheet.preferencias.mostrarPoderes],
  ];
  return xml.replace(/<row\b([^>]*)>/g, (full, attrs: string) => {
    const rnM = /\br="(\d+)"/.exec(attrs);
    if (!rnM) return full;
    const rn = parseInt(rnM[1], 10);
    const band = bands.find(([from, to]) => rn >= from && rn <= to);
    if (!band) return full;
    const shouldHide = band[2];
    const withoutHidden = attrs.replace(/\s*\bhidden="(?:1|0|true|false)"/gi, '');
    return shouldHide ? `<row${withoutHidden} hidden="1">` : `<row${withoutHidden}>`;
  });
}

/**
 * Configura `fullCalcOnLoad="1"` en `xl/workbook.xml` y elimina referencias a
 * `xl/calcChain.xml` para garantizar un recálculo limpio sin avisos de reparación.
 */
function prepareCleanRecalculation(files: Record<string, Uint8Array>): void {
  if (files['xl/calcChain.xml']) {
    delete files['xl/calcChain.xml'];
  }
  if (files['[Content_Types].xml']) {
    const ct = strFromU8(files['[Content_Types].xml']);
    const cleaned = ct.replace(/<Override\b[^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/g, '');
    if (cleaned !== ct) files['[Content_Types].xml'] = strToU8(cleaned);
  }
  if (files['xl/_rels/workbook.xml.rels']) {
    const rels = strFromU8(files['xl/_rels/workbook.xml.rels']);
    const cleaned = rels.replace(/<Relationship\b[^>]*Target="(?:\/xl\/)?calcChain\.xml"[^>]*\/>/g, '');
    if (cleaned !== rels) files['xl/_rels/workbook.xml.rels'] = strToU8(cleaned);
  }
  if (files['xl/workbook.xml']) {
    const wb = strFromU8(files['xl/workbook.xml']);
    let updated = wb;
    if (/<calcPr\b[^>]*\/>/.test(wb)) {
      updated = wb.replace(/<calcPr\b([^>]*)\/>/, (_m, attrs: string) => {
        const noFull = attrs.replace(/\s*fullCalcOnLoad="[^"]*"/g, '');
        return `<calcPr${noFull} fullCalcOnLoad="1"/>`;
      });
    } else if (/<calcPr\b[^>]*>/.test(wb)) {
      updated = wb.replace(/<calcPr\b([^>]*)>/, (_m, attrs: string) => {
        const noFull = attrs.replace(/\s*fullCalcOnLoad="[^"]*"/g, '');
        return `<calcPr${noFull} fullCalcOnLoad="1">`;
      });
    }
    if (updated !== wb) files['xl/workbook.xml'] = strToU8(updated);
  }
}

/**
 * Exporta un `CharacterSheet` parcheando quirúrgicamente la plantilla `Ficha Anima v8.7.0.xlsm`
 * y devuelve un informe detallado (bytes, conteo de celdas, advertencias y campos solo web).
 */
export function exportAnimaXlsmWithReport(
  sheet: CharacterSheet,
  templateBytes: Uint8Array,
): XlsmExportReport {
  const files: Record<string, Uint8Array> = unzipSync(templateBytes);
  const sheetPaths = parseSheetPaths(files);
  const sst = new SharedStringsTable(files['xl/sharedStrings.xml']);

  const warnings: string[] = [];
  const webOnlyFields: string[] = [];
  const stats: PatchStats = {
    writtenCells: 0,
    clearedCells: 0,
    skippedFormulaCells: 0,
  };

  const allEdits = buildAllSheetEdits(sheet, warnings, webOnlyFields);

  for (const [sheetName, edits] of allEdits.entries()) {
    const path = sheetPaths.get(sheetName);
    if (!path || !files[path]) {
      warnings.push(`Hoja "${sheetName}" no encontrada en la plantilla .xlsm.`);
      continue;
    }
    const origXml = strFromU8(files[path]);
    let patchedXml = patchWorksheetXml(origXml, edits, sst, sheetName, warnings, stats);
    if (sheetName === 'Resumen') {
      patchedXml = patchResumenHiddenRows(patchedXml, sheet);
    }
    if (patchedXml !== origXml) {
      files[path] = strToU8(patchedXml);
    }
  }

  const newSstBytes = sst.toBytes();
  if (newSstBytes) {
    files['xl/sharedStrings.xml'] = newSstBytes;
  }

  prepareCleanRecalculation(files);

  const bytes = zipSync(files, { level: 6 });
  return {
    bytes,
    writtenCells: stats.writtenCells,
    clearedCells: stats.clearedCells,
    skippedFormulaCells: stats.skippedFormulaCells,
    warnings,
    webOnlyFields,
  };
}

/**
 * Exporta un `CharacterSheet` a un archivo `.xlsm` binario idéntico en estructura
 * a `Ficha Anima v8.7.0.xlsm`.
 */
export function exportAnimaXlsm(
  sheet: CharacterSheet,
  templateBytes: Uint8Array,
): Uint8Array {
  return exportAnimaXlsmWithReport(sheet, templateBytes).bytes;
}
