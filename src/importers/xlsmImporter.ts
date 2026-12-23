/**
 * Importador nativo 100 % client-side de archivos `.xlsm` / `.xlsx` de
 * Ficha Anima v8.7.0.xlsm (y variantes v8.x).
 *
 * - Usa `fflate` (ZIP en memoria, sin servidor, compatible con navegador y Node/Vitest).
 * - Parser OOXML propio y determinista (cero dependencias de DOM).
 * - Extrae tanto entradas (inputs) hacia `CharacterSheet` como salidas cacheadas
 *   para mostrar verificación instantánea de coincidencia al importar.
 */
import { unzipSync, strFromU8 } from 'fflate';
import { EQUIPMENT_DATA, KI_TECHNIQUES_DATA, SECONDARY_SKILLS } from '@/data';
import {
  computeCharacter,
  createBlankCharacter,
  type CharacterSheet,
  type ComputedCharacter,
  type StatKey,
} from '@/engine';

export type CellScalar = string | number | boolean | null;

export interface ParsedSheet {
  name: string;
  cells: Map<string, CellScalar>;
}

export interface XlsmCachedOutputs {
  nivelTotal: number | null;
  pdTotales: number | null;
  pvFinal: number | null;
  regeneracionFinal: number | null;
  cansancio: number | null;
  tamano: number | null;
  tipoMovimiento: number | null;
  numAcciones: number | null;
  presenciaFinal: number | null;
  turnoNatFinal: number | null;
  stats: Partial<Record<StatKey, { final: number | null; bonus: number | null }>>;
  resistencias: Partial<Record<'RF' | 'RE' | 'RV' | 'RM' | 'RP', number | null>>;
  primarias: Record<string, { comprado: number | null; total: number | null }>;
  secundarias: Array<{ nombre: string; total: number | null }>;
  combate: {
    taCuerpo: number[];
    taCabeza: number[];
    armaduraReqTotal: number | null;
    penArmaduraFisico: number | null;
    penNaturalTotal: number | null;
  };
  ki: {
    cmTotal: number | null;
    cmUsado: number | null;
    kiFinal: number | null;
    acumTotal: number | null;
  };
  misticos: {
    zeonMax: number | null;
    regZeonFinal: number | null;
    actFinal: number | null;
    nivelMagiaMax: number | null;
    proyMagOf: number | null;
    proyMagDef: number | null;
  };
  psiquicos: {
    cvFinal: number | null;
    cvGastados: number | null;
    potencialPsi: number | null;
    proyPsiOf: number | null;
    proyPsiDef: number | null;
  };
}

export interface ImportCheckItem {
  field: string;
  excelValue: number;
  appValue: number;
  match: boolean;
}

export interface XlsmImportResult {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
  detectedVersion: string;
  warnings: string[];
  cached: XlsmCachedOutputs;
  checks: ImportCheckItem[];
  matchedChecks: number;
  totalChecks: number;
}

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

function parseSharedStrings(xml: string): string[] {
  const out: string[] = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let siMatch: RegExpExecArray | null;
  while ((siMatch = siRe.exec(xml)) !== null) {
    const inner = siMatch[1];
    // Concat all <t> elements inside <si> (ignore phonetic <rPh> blocks)
    const noPh = inner.replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '');
    let text = '';
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tMatch: RegExpExecArray | null;
    while ((tMatch = tRe.exec(noPh)) !== null) {
      text += decodeXmlEntities(tMatch[1]);
    }
    out.push(text);
  }
  return out;
}

function parseSheetCells(xml: string, sharedStrings: string[]): Map<string, CellScalar> {
  const cells = new Map<string, CellScalar>();
  const cRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cMatch: RegExpExecArray | null;

  while ((cMatch = cRe.exec(xml)) !== null) {
    const attrs = cMatch[1];
    const body = cMatch[2] ?? '';
    if (!body) continue;

    const rMatch = /\br="([A-Z]+\d+)"/.exec(attrs);
    if (!rMatch) continue;
    const addr = rMatch[1];

    const tMatch = /\bt="([^"]+)"/.exec(attrs);
    const cellType = tMatch ? tMatch[1] : 'n';

    if (cellType === 'inlineStr') {
      const textParts: string[] = [];
      const itRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
      let im: RegExpExecArray | null;
      while ((im = itRe.exec(body)) !== null) textParts.push(decodeXmlEntities(im[1]));
      cells.set(addr, textParts.join(''));
      continue;
    }

    const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body);
    if (!vMatch) continue;
    const rawVal = decodeXmlEntities(vMatch[1]);

    if (cellType === 's') {
      const idx = parseInt(rawVal, 10);
      cells.set(addr, Number.isFinite(idx) && idx >= 0 && idx < sharedStrings.length ? sharedStrings[idx] : '');
    } else if (cellType === 'b') {
      cells.set(addr, rawVal === '1' || rawVal.toLowerCase() === 'true');
    } else if (cellType === 'str' || cellType === 'e') {
      cells.set(addr, rawVal);
    } else {
      const num = Number(rawVal);
      if (Number.isFinite(num)) {
        cells.set(addr, Number.isInteger(num) ? num : num);
      } else {
        cells.set(addr, rawVal);
      }
    }
  }
  return cells;
}

function parseWorkbookSheets(files: Record<string, Uint8Array>): Map<string, ParsedSheet> {
  const result = new Map<string, ParsedSheet>();
  const wbBytes = files['xl/workbook.xml'];
  const relsBytes = files['xl/_rels/workbook.xml.rels'];
  if (!wbBytes || !relsBytes) {
    throw new Error('El archivo no es un libro Excel (.xlsm / .xlsx) válido.');
  }

  const sharedBytes = files['xl/sharedStrings.xml'];
  const sharedStrings = sharedBytes ? parseSharedStrings(strFromU8(sharedBytes)) : [];

  const relMap = new Map<string, string>();
  const relsXml = strFromU8(relsBytes);
  const relRe = /<Relationship\b[^>]*>/g;
  let rm: RegExpExecArray | null;
  while ((rm = relRe.exec(relsXml)) !== null) {
    const tag = rm[0];
    const idM = /\bId="([^"]+)"/.exec(tag);
    const tgtM = /\bTarget="([^"]+)"/.exec(tag);
    if (idM && tgtM) {
      let target = tgtM[1].replace(/^\/+/, '');
      if (!target.startsWith('xl/')) target = `xl/${target}`;
      relMap.set(idM[1], target);
    }
  }

  const wbXml = strFromU8(wbBytes);
  const sheetRe = /<sheet\b[^>]*>/g;
  let sm: RegExpExecArray | null;
  while ((sm = sheetRe.exec(wbXml)) !== null) {
    const tag = sm[0];
    const nameM = /\bname="([^"]+)"/.exec(tag);
    const ridM = /\br:id="([^"]+)"/.exec(tag);
    if (!nameM || !ridM) continue;
    const name = decodeXmlEntities(nameM[1]);
    const path = relMap.get(ridM[1]);
    if (!path || !files[path]) continue;
    const cells = parseSheetCells(strFromU8(files[path]), sharedStrings);
    result.set(name, { name, cells });
  }
  return result;
}

function getStr(sh: ParsedSheet | undefined, addr: string): string {
  const v = sh?.cells.get(addr);
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

function getNum(sh: ParsedSheet | undefined, addr: string, warnings?: string[], label?: string): number {
  const v = sh?.cells.get(addr);
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const s = String(v).trim();
  const parsed = Number(s.replace(',', '.'));
  if (Number.isFinite(parsed)) return parsed;
  if (warnings && label && s !== '-' && !s.startsWith('#')) {
    warnings.push(`${label} (${addr}): valor no numérico "${s}", se tomó 0.`);
  }
  return 0;
}

function getNumOrNull(sh: ParsedSheet | undefined, addr: string): number | null {
  const v = sh?.cells.get(addr);
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const s = String(v).trim();
  if (s === '-' || s.startsWith('#')) return null;
  const parsed = Number(s.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function getBool(sh: ParsedSheet | undefined, addr: string): boolean {
  const v = sh?.cells.get(addr);
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') {
    const lo = v.trim().toLowerCase();
    return lo === 'true' || lo === '1' || lo === 'sí' || lo === 'si' || lo === '-';
  }
  return false;
}

// Tamaños exactos de imágenes/logos de plantilla presentes en toda Ficha Anima v8.x
const TEMPLATE_MEDIA_SIZES = new Set([53248, 52930, 22061, 19417]);

function tryExtractPortrait(files: Record<string, Uint8Array>): string {
  // Buscar retrato personalizado del personaje incrustado en xl/media (excluyendo logos de plantilla)
  const mediaEntries = Object.entries(files)
    .filter(
      ([k, bytes]) =>
        /^xl\/media\/image\d+\.(png|jpe?g|webp)$/i.test(k) &&
        bytes.byteLength > 4000 &&
        bytes.byteLength < 1_500_000 &&
        !TEMPLATE_MEDIA_SIZES.has(bytes.byteLength),
    )
    .sort((a, b) => b[1].byteLength - a[1].byteLength);
  if (mediaEntries.length === 0) return '';
  const chosen = mediaEntries[0];
  const [fname, bytes] = chosen;
  const ext = fname.toLowerCase().endsWith('.png')
    ? 'image/png'
    : fname.toLowerCase().endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
  // Base64 compatible con navegador y Node
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return `data:${ext};base64,${b64}`;
}

export function importAnimaXlsm(buffer: ArrayBuffer | Uint8Array): XlsmImportResult {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const files = unzipSync(bytes);
  const sheets = parseWorkbookSheets(files);

  const wsG = sheets.get('General');
  const wsP = sheets.get('Principal');
  const wsPDs = sheets.get('PDs');
  const wsC = sheets.get('Combate');
  const wsKi = sheets.get('Ki');
  const wsM = sheets.get('Místicos');
  const wsSh = sheets.get('Sheele');
  const wsPsi = sheets.get('Psíquicos');
  const wsEl = sheets.get('Elan');
  const wsPers = sheets.get('Personalización');
  const wsCT = sheets.get('Creación de Técnicas');
  const wsMeta = sheets.get('Metamagia');
  const wsTablas = sheets.get('Tablas');
  const wsD = sheets.get('DISCLAIMER');

  if (!wsP || !wsPDs || !wsG) {
    throw new Error(
      'No se encontraron las hojas principales de Ficha Anima (Principal, PDs, General). Asegúrate de importar una Ficha Anima v8.x.',
    );
  }

  const warnings: string[] = [];

  // Detectar versión aproximada desde DISCLAIMER o metadata
  let detectedVersion = '8.x';
  if (wsD) {
    for (const v of wsD.cells.values()) {
      const m = /v?\s*(8\.\d+(?:\.\d+)?)/i.exec(String(v ?? ''));
      if (m) {
        detectedVersion = `v${m[1]}`;
        break;
      }
    }
  }
  if (detectedVersion === '8.x') {
    const versionEq = getStr(wsG, 'AM66');
    detectedVersion = versionEq ? `v8.x (${versionEq})` : 'v8.7.0 / v8.x';
  }

  const base = createBlankCharacter();

  // 1. General
  const nombre = getStr(wsG, 'F22') || 'Personaje Importado';
  const raza = getStr(wsG, 'F23') || 'Humano';
  const nephilim = getStr(wsG, 'J23');
  const sexo = getStr(wsG, 'F24') || 'Hombre';
  const etnia = getStr(wsG, 'Q23');
  const region = getStr(wsG, 'I26');
  const claseSocial = getStr(wsG, 'N26') || 'Media / Baja';
  const edad = getStr(wsG, 'F26');
  const altura = getStr(wsG, 'I24');
  const peso = getStr(wsG, 'L24');
  const apariencia = Math.max(0, Math.min(10, Math.round(getNum(wsG, 'P24') || 5)));
  const tez = getStr(wsG, 'F25');
  const ojos = getStr(wsG, 'I25');
  const pelo = getStr(wsG, 'N25');
  const titulos = getStr(wsG, 'X56');
  const contactos = getStr(wsG, 'AF56');
  const monedasOro = getNum(wsG, 'Y59', warnings, 'Monedas de Oro');
  const monedasPlata = getNum(wsG, 'Y61', warnings, 'Monedas de Plata');
  const monedasCobre = getNum(wsG, 'Y63', warnings, 'Monedas de Cobre');
  const retratoDataUrl = tryExtractPortrait(files);

  // Inventario en General!X4:AL54 (si tiene filas rellenas)
  const inventario: CharacterSheet['inventario'] = [];
  for (let r = 4; r <= 54; r++) {
    const itemName = getStr(wsG, `X${r}`);
    if (!itemName) continue;
    inventario.push({
      id: `imp_it_${r}`,
      nombre: itemName,
      cantidad: getNum(wsG, `AF${r}`) || 1,
      peso: getNum(wsG, `AI${r}`),
      calidad: getStr(wsG, `AK${r}`),
      ubicacion: 'Mochila',
      notas: '',
    });
  }

  // 2. Principal: Stats, bonos nivel, ventajas, legados, desventajas, especiales, idiomas
  const statKeys: StatKey[] = ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'];
  const stats = { ...base.stats };
  statKeys.forEach((st, idx) => {
    const row = 11 + idx;
    stats[st] = {
      base: getNum(wsP, `E${row}`),
      mod: getNum(wsP, `F${row}`),
    };
  });
  const bonosCaractNivel: Record<StatKey, number> = {
    AGI: Math.max(0, Math.round(getNum(wsP, 'H50'))),
    CON: Math.max(0, Math.round(getNum(wsP, 'H51'))),
    DES: Math.max(0, Math.round(getNum(wsP, 'H52'))),
    FUE: Math.max(0, Math.round(getNum(wsP, 'H53'))),
    INT: Math.max(0, Math.round(getNum(wsP, 'J50'))),
    PER: Math.max(0, Math.round(getNum(wsP, 'J51'))),
    POD: Math.max(0, Math.round(getNum(wsP, 'J52'))),
    VOL: Math.max(0, Math.round(getNum(wsP, 'J53'))),
  };

  const ventajas: string[] = [];
  for (let r = 35; r <= 49; r++) {
    const v = getStr(wsP, `C${r}`);
    if (v) ventajas.push(v);
  }
  const legados: string[] = [];
  for (let r = 41; r <= 45; r++) {
    const l = getStr(wsP, `G${r}`);
    if (l) legados.push(l);
  }
  // IMPORTANTE: solo C51:C53 son celdas de entrada de desventajas (C55 es el texto resumen concatenado)
  const desventajas: string[] = [];
  for (let r = 51; r <= 53; r++) {
    const d = getStr(wsP, `C${r}`);
    if (d) desventajas.push(d);
  }

  const idiomas: string[] = [];
  for (let r = 65; r <= 75; r++) {
    const lang = getStr(wsP, `O${r}`) || getStr(wsP, `P${r}`);
    if (lang && !idiomas.includes(lang)) idiomas.push(lang);
  }

  const armaDesarrollada = getStr(wsP, 'F31') || 'Desarmado';
  const tipoCriatura = getStr(wsP, 'Y11') || 'Natural';

  // Personalización!E12: Raíces Culturales ('No' | 'Como bono Especial' | 'Como base (No oficial)')
  const rcRaw = getStr(wsPers, 'E12').toLowerCase();
  const aplicarRaicesCulturales: CharacterSheet['general']['aplicarRaicesCulturales'] =
    rcRaw.includes('base')
      ? 'Como base (No oficial)'
      : rcRaw.includes('especial')
        ? 'Como bono Especial'
        : 'No';
  // Personalización!F6 / F9 / O6 / O7
  const nsRaw = getStr(wsPers, 'F6');
  const nivelSobrenatural: CharacterSheet['nivelSobrenatural'] =
    nsRaw === 'Bajo' || nsRaw === 'Medio' || nsRaw === 'Alto' ? nsRaw : 'No aplicar';
  const criaturaConPCs = getStr(wsPers, 'F9').toLowerCase().startsWith('s');
  const sinAjusteArtefactos = getStr(wsPers, 'O6').toLowerCase().startsWith('s') || getBool(wsPers, 'O6');
  const sinAjustePDs = getStr(wsPers, 'O7').toLowerCase().startsWith('s') || getBool(wsPers, 'O7');

  // 3. PDs: categorías multiclase + primarias + secundarias
  const categorias: CharacterSheet['categorias'] = [];
  for (const row of [7, 9, 11, 13, 15]) {
    const cName = getStr(wsPDs, `O${row}`);
    const cLvl = Math.max(0, Math.round(getNum(wsPDs, `S${row}`)));
    if (cName) categorias.push({ nombre: cName, nivel: cLvl });
  }
  if (categorias.length === 0) categorias.push({ nombre: 'Novel', nivel: 0 });

  const primaryRows: Array<[string, number]> = [
    ['HA', 25], ['HP', 26], ['HE', 27], ['LlevarArmadura', 28],
    ['KiAGI', 30], ['KiCON', 31], ['KiDES', 32], ['KiFUE', 33], ['KiPOD', 34], ['KiVOL', 35],
    ['AcumAGI', 36], ['AcumCON', 37], ['AcumDES', 38], ['AcumFUE', 39], ['AcumPOD', 40], ['AcumVOL', 41],
    ['CM', 42],
    ['Zeon', 93], ['ACT', 94], ['MultReg', 95], ['ProyMag', 96], ['NivelMagia', 97],
    ['Convocar', 98], ['Controlar', 99], ['Atar', 100], ['Desconvocar', 101],
    ['CV', 111], ['ProyPsi', 112],
  ];
  const pdPrimCols = ['M', 'O', 'Q', 'S', 'U'];
  const pdPrimarias: Record<string, number[]> = {};
  const bonoEspPrimarias: Record<string, number> = {};
  for (const [key, r] of primaryRows) {
    pdPrimarias[key] = pdPrimCols.map((c) => getNum(wsPDs, `${c}${r}`));
    const esp = getNum(wsPDs, `Z${r}`);
    if (esp !== 0) bonoEspPrimarias[key] = esp;
  }

  const multiplosVidaComprados = ['K', 'M', 'O', 'Q', 'S'].map((c) =>
    Math.max(0, Math.round(getNum(wsPDs, `${c}188`))),
  );
  const tablaSobrenatural1 = getStr(wsPDs, 'E102');
  const tablaSobrenatural2 = getStr(wsPDs, 'E103');

  const pdSecCols = ['K', 'M', 'O', 'Q', 'S'];
  const pdSecundarias: Record<string, number[]> = {};
  const bonoNatSecundarias: Record<string, number> = {};
  const habNatSecundarias: Record<string, number> = {};
  const bonoNovelSecundarias: Record<string, number> = {};
  const bonoEspSecundarias: Record<string, number> = {};
  const especialidadesSecundarias: Record<string, string> = {};
  const nombresSecundariasExtra = ['#1', '#2', '#3', '#4', '#5'];

  for (const def of SECONDARY_SKILLS) {
    const r = def.filaPDs;
    pdSecundarias[def.nombre] = pdSecCols.map((c) => getNum(wsPDs, `${c}${r}`));
    // Fórmula exacta v8.7.0 PDs!U129/V129/AA129:
    //   W = Bono Natural (multiplica bono característica)
    //   X = Habilidades Naturales (+10 cada una, dentro del tope 100)
    //   Y = Bono de Novel (+10 cada una)
    //   Z = Bono Especial, AD = Bono Especial adicional/equipo
    const bonNat = Math.max(0, Math.round(getNum(wsPDs, `W${r}`)));
    if (bonNat > 0) bonoNatSecundarias[def.nombre] = bonNat;
    const habNat = Math.max(0, Math.round(getNum(wsPDs, `X${r}`)));
    if (habNat > 0) habNatSecundarias[def.nombre] = habNat;
    const bonNov = Math.max(0, Math.round(getNum(wsPDs, `Y${r}`)));
    if (bonNov > 0) bonoNovelSecundarias[def.nombre] = bonNov;
    const esp = getNum(wsPDs, `Z${r}`) + getNum(wsPDs, `AD${r}`);
    if (esp !== 0) bonoEspSecundarias[def.nombre] = esp;
    const spec = getStr(wsPDs, `I${r}`);
    if (spec) especialidadesSecundarias[def.nombre] = spec;
    if (!def.oficial && def.orden >= 52 && def.orden <= 56) {
      const customName = getStr(wsPDs, `E${r}`);
      if (customName) nombresSecundariasExtra[def.orden - 52] = customName;
      const customAttr = getStr(wsPDs, `H${r}`);
      if (customName && customAttr) {
        warnings.push(
          `PDs!H${r} (${customName}): característica personalizada "${customAttr}" detectada (revisa su bono en Secundarias).`,
        );
      }
    }
    // Detectar asignaciones de Apto en una materia / Aprendizaje innato en Tablas!O/Q/X(281..336)
    const tabRow = 281 + (def.orden - 1);
    const apto1 = getNum(wsTablas, `O${tabRow}`);
    const apto2 = getNum(wsTablas, `Q${tabRow}`);
    const aprInnato = getNum(wsTablas, `X${tabRow}`);
    if (apto1 > 0 || apto2 > 0 || aprInnato > 0) {
      const parts: string[] = [];
      if (apto1 > 0) parts.push(`Apto (${apto1})`);
      if (apto2 > 0) parts.push(`Apto+ (${apto2})`);
      if (aprInnato > 0) parts.push(`Aprendizaje innato +${aprInnato}/nv`);
      warnings.push(
        `Tablas!${tabRow} (${def.nombre}): ventaja asignada [${parts.join(', ')}]; puedes reflejarla como bono especial si aplica.`,
      );
    }
  }

  // Tablas de Estilos (PDs!E49:E58), Artes Marciales (PDs!E59:E80) y Ars Magnus (PDs!E81:E85)
  const tablasEstilo: CharacterSheet['combate']['tablasEstilo'] = [];
  for (let r = 49; r <= 58; r++) {
    const nm = getStr(wsPDs, `E${r}`);
    if (nm) tablasEstilo.push({ nombre: nm, cantidad: 1, catIdx: 0 });
  }
  const artesMarciales: string[] = [];
  for (let r = 59; r <= 80; r++) {
    const nm = getStr(wsPDs, `E${r}`);
    if (nm && !artesMarciales.includes(nm)) artesMarciales.push(nm);
  }
  const arsMagnus: string[] = [];
  for (let r = 81; r <= 85; r++) {
    const nm = getStr(wsPDs, `E${r}`);
    if (nm && !arsMagnus.includes(nm)) arsMagnus.push(nm);
  }

  // 4. Combate: armaduras (incl. personalizadas añadidas en la ficha), yelmo, armas y mods
  const armaduras: CharacterSheet['combate']['armaduras'] = [];
  const armadurasPersonalizadas: CharacterSheet['combate']['armadurasPersonalizadas'] = [];
  for (const r of [12, 13, 14]) {
    const an = getStr(wsC, `C${r}`);
    if (!an) continue;
    const cal = getNum(wsC, `H${r}`);
    const knownInCatalog = EQUIPMENT_DATA.armaduras.some(
      (a) => a.nombre.toLowerCase() === an.toLowerCase(),
    );
    if (!knownInCatalog) {
      const taFIL = getNum(wsC, `I${r}`);
      const taCON = getNum(wsC, `J${r}`);
      const taPEN = getNum(wsC, `K${r}`);
      const taCAL = getNum(wsC, `L${r}`);
      const taELE = getNum(wsC, `M${r}`);
      const taFRI = getNum(wsC, `N${r}`);
      const taENE = getNum(wsC, `O${r}`);
      // Si el Excel también aplica esta TA a la cabeza con yelmo vacío, se comporta como Natural
      const headMatches =
        !getStr(wsC, 'C15') &&
        taFIL > 0 &&
        getNum(wsC, 'I15') === taFIL &&
        getNum(wsC, 'J15') === taCON;
      const clase: 'Natural' | 'Blanda' = headMatches ? 'Natural' : 'Blanda';
      armadurasPersonalizadas.push({
        id: `imp_carm_${r}`,
        nombre: an,
        clase,
        localizacion: getStr(wsC, `F${r}`) || 'Completa',
        requerimiento: 0,
        penNatural: 0,
        restMovimiento: getNum(wsC, `R${r}`),
        entereza: getNum(wsC, `P${r}`),
        presencia: getNum(wsC, `Q${r}`),
        ta: {
          FIL: taFIL,
          CON: taCON,
          PEN: taPEN,
          CAL: taCAL,
          ELE: taELE,
          FRI: taFRI,
          ENE: taENE,
        },
      });
      warnings.push(
        `Combate!C${r}: armadura personalizada "${an}" importada como ${clase} con TA ${taFIL}/${taCON}/${taPEN}/${taCAL}/${taELE}/${taFRI}/${taENE}.`,
      );
    }
    armaduras.push({ id: `imp_arm_${r}`, nombre: an, calidad: cal });
  }
  const yelmo = getStr(wsC, 'C15');
  const yelmoCalidad = getNum(wsC, 'H15');

  const armas: CharacterSheet['combate']['armas'] = [];
  // Slots cuerpo a cuerpo: 28, 35, 42; Slot distancia: 49
  for (const [r, qRow] of [[28, 31], [35, 38], [42, 45], [49, 53]] as Array<[number, number]>) {
    const wn = getStr(wsC, `E${r}`);
    if (!wn) continue;
    const manosRaw = getStr(wsC, `C${r}`);
    const manos: 'A una mano' | 'A dos manos' = manosRaw.toLowerCase().includes('dos')
      ? 'A dos manos'
      : 'A una mano';
    const tamRaw = getStr(wsC, `F${r === 49 ? 51 : r + 1}`);
    const tamano: 'Normal' | 'Enorme' | 'Gigante' =
      tamRaw === 'Enorme' || tamRaw === 'Gigante' ? tamRaw : 'Normal';
    armas.push({
      id: `imp_wpn_${r}`,
      nombre: wn,
      manos,
      calidad: getNum(wsC, `J${qRow}`),
      tamano,
      conocidaOverride: 'Auto',
      manoTorpe: false,
      bonoEspecialTurno: 0,
      bonoEspecialHA: 0,
      bonoEspecialHD: 0,
      bonoEspecialDano: 0,
    });
  }

  const modATA = getNum(wsC, 'AD14');
  const modFisico = getNum(wsC, 'AF14');

  // 5. Ki y Némesis
  const unificacion: 'Sí' | 'No' = getStr(wsKi, 'I10').toLowerCase() === 'no' ? 'No' : 'Sí';
  const habilidadesActivas: string[] = [];
  for (const h of KI_TECHNIQUES_DATA.habilidadesKi) {
    const flag = getBool(wsKi, `R${h.fila}`) || getStr(wsKi, `P${h.fila}`) === '-';
    if (flag && !habilidadesActivas.includes(h.nombre)) {
      const rawQ = wsKi?.cells.get(`Q${h.fila}`);
      if (typeof rawQ === 'string' && rawQ.trim() && /^\d+$/.test(rawQ.trim())) {
        warnings.push(
          `Ki!Q${h.fila} (${h.nombre}): coste guardado como texto "${rawQ}" (el Excel lo ignora en SUM(Q10:Q64), pero la app sí contabiliza su CM real).`,
        );
      }
      habilidadesActivas.push(h.nombre);
    }
  }
  const nemesisActivas: string[] = [];
  // Uso del Némesis está en Ki!I43 (70 CM) o H43 === '-'
  if (getNum(wsKi, 'I43') > 0 || getStr(wsKi, 'H43') === '-') {
    nemesisActivas.push('Uso del Némesis');
  }
  for (const h of KI_TECHNIQUES_DATA.habilidadesNemesis) {
    const flag = getBool(wsKi, `B${h.fila}`) || getStr(wsKi, `H${h.fila}`) === '-';
    if (flag && !nemesisActivas.includes(h.nombre)) {
      nemesisActivas.push(h.nombre);
    }
  }
  // Advertir sobre Técnicas creadas en la hoja 'Creación de Técnicas' (si existen nombres reales)
  if (wsCT) {
    const techNames: string[] = [];
    for (const r of [12, 46, 80, 114, 148, 182]) {
      const tn = getStr(wsCT, `D${r}`);
      if (tn && tn !== 'Nombre de la técnica') techNames.push(tn);
    }
    if (techNames.length > 0) {
      warnings.push(
        `Creación de Técnicas: se detectaron ${techNames.length} técnica(s) personalizada(s) (${techNames.join(', ')}). Revisa sus efectos en la pestaña Ki para reflejar su CM exacto.`,
      );
    }
  }
  const espDeteccionKi = getNum(wsKi, 'E35');
  const espOcultacionKi = getNum(wsKi, 'E36');

  // 6. Místicos & Metamagia
  const vias: CharacterSheet['misticos']['vias'] = [];
  for (let r = 15; r <= 25; r++) {
    const vn = getStr(wsM, `C${r}`);
    if (!vn) continue;
    vias.push({
      via: vn,
      subvia: getStr(wsM, `E${r}`),
      zeonInvertido: getNum(wsM, `G${r}`),
    });
  }
  const conjurosVia: string[] = [];
  for (let r = 12; r <= 50; r++) {
    const sp = getStr(wsM, `Y${r}`);
    if (sp && !conjurosVia.includes(sp)) conjurosVia.push(sp);
  }
  const teorema = getStr(wsM, 'AP44') || getStr(wsM, 'AT10') || 'General';
  const especialidadConjurador = getStr(wsM, 'AS32');
  const desequilibrioOfensivo = getNum(wsM, 'Q14');
  const mantenimientosActivos = getNum(wsM, 'H61');
  // Metamagia: comprobar las 68 celdas de entrada referenciadas en Metamagia!T37
  const metamagiaActiva: string[] = [];
  if (wsMeta) {
    const metaCoords: Array<[string, string]> = [
      ['D23','20_3'],['D31','28_3'],['D38','35_3'],['D45','42_3'],['D53','50_3'],
      ['G14','11_6'],['G23','20_6'],['G29','26_6'],['G36','33_6'],['G47','44_6'],['G53','50_6'],['G62','59_6'],
      ['J13','10_9'],['J18','15_9'],['J23','20_9'],['J28','25_9'],['J33','30_9'],['J43','40_9'],['J48','45_9'],['J53','50_9'],['J58','55_9'],['J63','60_9'],
      ['M14','11_12'],['M23','20_12'],['M29','26_12'],['M40','37_12'],['M47','44_12'],['M53','50_12'],['M62','59_12'],
      ['P23','20_15'],['P53','50_15'],
      ['S18','15_18'],['S23','20_18'],['S28','25_18'],['S48','45_18'],['S53','50_18'],['S58','55_18'],
      ['V23','20_21'],['V53','50_21'],
      ['Y14','11_24'],['Y23','20_24'],['Y29','26_24'],['Y36','33_24'],['Y47','44_24'],['Y53','50_24'],['Y62','59_24'],
      ['AB13','10_27'],['AB18','15_27'],['AB23','20_27'],['AB28','25_27'],['AB33','30_27'],['AB43','40_27'],['AB48','45_27'],['AB53','50_27'],['AB58','55_27'],['AB63','60_27'],
      ['AE14','11_30'],['AE23','20_30'],['AE29','26_30'],['AE40','37_30'],['AE47','44_30'],['AE53','50_30'],['AE62','59_30'],
      ['AH23','20_33'],['AH31','28_33'],['AH38','35_33'],['AH45','42_33'],['AH53','50_33'],
    ];
    for (const [cell, nodeId] of metaCoords) {
      if (getNum(wsMeta, cell) > 0) metamagiaActiva.push(nodeId);
    }
  }

  // 7. Sheele
  const shVincRaw = getStr(wsSh, 'O5');
  const vinculada: CharacterSheet['sheele']['vinculada'] =
    shVincRaw === 'Sí (Familiar)' ? 'Sí (Familiar)' : shVincRaw === 'Sí' ? 'Sí' : 'No';
  const sheeleTipo = getStr(wsSh, 'M5') || 'Aire';

  // 8. Psíquicos
  const disciplinas: string[] = [];
  for (const r of [25, 27, 29, 31, 33, 35]) {
    const d = getStr(wsPsi, `C${r}`);
    if (d && !disciplinas.includes(d)) disciplinas.push(d);
  }
  const cvPotencial = Math.max(0, Math.round(getNum(wsPsi, 'M10')));
  const cvInnatos = Math.max(0, Math.round(getNum(wsPsi, 'M13')));
  const poderes: CharacterSheet['psiquicos']['poderes'] = [];
  for (let r = 11; r <= 63; r += 2) {
    const pn = getStr(wsPsi, `V${r}`);
    if (pn) poderes.push({ nombre: pn, cvBonus: getNum(wsPsi, `AA${r}`) });
  }

  // 9. Elan
  const elanEntradas: CharacterSheet['elan']['entradas'] = [];
  const elanDeidad1 = getStr(wsEl, 'C11');
  if (elanDeidad1) {
    elanEntradas.push({ deidad: elanDeidad1, valor: getNum(wsEl, 'G11'), dones: [] });
  }

  // 10. Notas
  const notas: CharacterSheet['notas'] = {
    principal: getStr(wsG, 'C56') || getStr(wsG, 'C31'),
    poderes: getStr(wsP, 'C67'),
    pds: '',
    equipoCombate: getStr(wsC, 'C67'),
    capacidadesCombate: getStr(wsC, 'AB67'),
    ki: getStr(wsKi, 'C67'),
    misticos: getStr(wsM, 'C67'),
    sheele: '',
    psiquicos: getStr(wsPsi, 'C67'),
    personalizacion: '',
  };

  const sheet: CharacterSheet = {
    ...base,
    general: {
      ...base.general,
      nombre,
      raza,
      nephilim,
      etnia,
      sexo,
      altura,
      peso,
      apariencia,
      tez,
      ojos,
      pelo,
      edad,
      region,
      claseSocial,
      aplicarRaicesCulturales,
      titulos,
      contactos,
      monedasOro,
      monedasPlata,
      monedasCobre,
      retratoDataUrl,
      idiomas: idiomas.length > 0 ? idiomas : ['Latín'],
      tipoCriatura,
      gnosis: 10,
    },
    stats,
    bonosCaractNivel,
    sinAjusteArtefactos,
    sinAjustePDs,
    nivelSobrenatural,
    criaturaConPCs,
    armaDesarrollada,
    categorias,
    ventajas,
    desventajas,
    legados,
    pdPrimarias,
    bonoEspPrimarias,
    multiplosVidaComprados,
    tablaSobrenatural1,
    tablaSobrenatural2,
    pdSecundarias,
    bonoNatSecundarias,
    habNatSecundarias,
    bonoNovelSecundarias,
    bonoEspSecundarias,
    especialidadesSecundarias,
    nombresSecundariasExtra,
    combate: {
      ...base.combate,
      armaduras,
      armadurasPersonalizadas,
      yelmo,
      yelmoCalidad,
      armas,
      tablasEstilo,
      artesMarciales,
      arsMagnus,
      modATA,
      modFisico,
    },
    ki: {
      ...base.ki,
      unificacion,
      habilidadesActivas,
      nemesisActivas,
      espDeteccionKi,
      espOcultacionKi,
    },
    misticos: {
      ...base.misticos,
      vias,
      conjurosVia,
      teorema,
      especialidadConjurador,
      desequilibrioOfensivo,
      mantenimientosActivos,
      metamagiaActiva,
    },
    sheele: {
      ...base.sheele,
      vinculada,
      tipo: sheeleTipo,
    },
    psiquicos: {
      ...base.psiquicos,
      disciplinas,
      cvPotencial,
      cvInnatos,
      poderes,
    },
    elan: {
      ...base.elan,
      entradas: elanEntradas,
    },
    inventario,
    notas,
  };

  // Extraer salidas cacheadas del Excel para verificación instantánea
  const cached: XlsmCachedOutputs = {
    nivelTotal: getNumOrNull(wsPDs, 'R17'),
    pdTotales: getNumOrNull(wsPDs, 'T17'),
    pvFinal: getNumOrNull(wsP, 'N11'),
    regeneracionFinal: getNumOrNull(wsP, 'J11'),
    cansancio: getNumOrNull(wsP, 'N16'),
    tamano: getNumOrNull(wsP, 'K6'),
    tipoMovimiento: getNumOrNull(wsP, 'J16'),
    numAcciones: getNumOrNull(wsP, 'J32'),
    presenciaFinal: getNumOrNull(wsP, 'J57'),
    turnoNatFinal: getNumOrNull(wsP, 'D31'),
    stats: {},
    resistencias: {
      RF: getNumOrNull(wsP, 'J58'),
      RE: getNumOrNull(wsP, 'J59'),
      RV: getNumOrNull(wsP, 'J60'),
      RM: getNumOrNull(wsP, 'J61'),
      RP: getNumOrNull(wsP, 'J62'),
    },
    primarias: {},
    secundarias: [],
    combate: {
      taCuerpo: ['I', 'J', 'K', 'L', 'M', 'N', 'O'].map((c) => getNumOrNull(wsC, `${c}16`) ?? 0),
      taCabeza: ['I', 'J', 'K', 'L', 'M', 'N', 'O'].map((c) => getNumOrNull(wsC, `${c}15`) ?? 0),
      armaduraReqTotal: getNumOrNull(wsC, 'H16'),
      penArmaduraFisico: getNumOrNull(wsC, 'S16'),
      penNaturalTotal: getNumOrNull(wsC, 'S17'),
    },
    ki: {
      cmTotal: getNumOrNull(wsKi, 'C29'),
      cmUsado: getNumOrNull(wsKi, 'E29'),
      kiFinal: getNumOrNull(wsKi, 'F24'),
      acumTotal: getNumOrNull(wsKi, 'D24'),
    },
    misticos: {
      zeonMax: getNumOrNull(wsM, 'K18'),
      regZeonFinal: getNumOrNull(wsM, 'J9'),
      actFinal: getNumOrNull(wsM, 'L12'),
      nivelMagiaMax: getNumOrNull(wsM, 'C12'),
      proyMagOf: getNumOrNull(wsM, 'P12'),
      proyMagDef: getNumOrNull(wsM, 'Q12'),
    },
    psiquicos: {
      cvFinal: getNumOrNull(wsPsi, 'C12'),
      cvGastados: getNumOrNull(wsPsi, 'E12'),
      potencialPsi: getNumOrNull(wsPsi, 'H11'),
      proyPsiOf: getNumOrNull(wsPsi, 'P12'),
      proyPsiDef: getNumOrNull(wsPsi, 'Q12'),
    },
  };

  statKeys.forEach((st, idx) => {
    const r = 11 + idx;
    cached.stats[st] = {
      final: getNumOrNull(wsP, `G${r}`),
      bonus: getNumOrNull(wsP, `H${r}`),
    };
  });
  for (const [key, r] of primaryRows) {
    cached.primarias[key] = {
      comprado: getNumOrNull(wsPDs, `V${r}`),
      total: getNumOrNull(wsPDs, `AA${r}`),
    };
  }
  for (const def of SECONDARY_SKILLS) {
    cached.secundarias.push({
      nombre: def.nombre,
      total: getNumOrNull(wsPDs, `AA${def.filaPDs}`),
    });
  }

  const computed = computeCharacter(sheet);

  // Comparativa rápida contra valores cacheados
  const checks: ImportCheckItem[] = [];
  const pushCheck = (field: string, excelVal: number | null | undefined, appVal: number) => {
    if (excelVal === null || excelVal === undefined || !Number.isFinite(excelVal)) return;
    checks.push({ field, excelValue: excelVal, appValue: appVal, match: excelVal === appVal });
  };
  pushCheck('Nivel', cached.nivelTotal, computed.dev.nivelTotal);
  pushCheck('PD Totales', cached.pdTotales, computed.dev.pdTotales);
  pushCheck('PV', cached.pvFinal, computed.char.pv.total);
  pushCheck('Regeneración', cached.regeneracionFinal, computed.char.regeneracion.total);
  pushCheck('Cansancio', cached.cansancio, computed.char.cansancio.total);
  pushCheck('Tamaño', cached.tamano, computed.char.tamano.total);
  pushCheck('Movimiento', cached.tipoMovimiento, computed.char.tipoMovimiento.total);
  pushCheck('Presencia', cached.presenciaFinal, computed.char.presencia.total);
  for (const st of statKeys) {
    pushCheck(`${st} Final`, cached.stats[st]?.final, computed.char.stats[st].final);
  }
  for (const rk of ['RF', 'RE', 'RV', 'RM', 'RP'] as const) {
    pushCheck(rk, cached.resistencias[rk], computed.char.resistencias[rk].total);
  }
  pushCheck('HA (comprado)', cached.primarias.HA?.comprado, computed.dev.primarias.HA.comprado);
  pushCheck('HP (comprado)', cached.primarias.HP?.comprado, computed.dev.primarias.HP.comprado);
  pushCheck('HE (comprado)', cached.primarias.HE?.comprado, computed.dev.primarias.HE.comprado);

  const matchedChecks = checks.filter((c) => c.match).length;

  return {
    sheet,
    computed,
    detectedVersion,
    warnings,
    cached,
    checks,
    matchedChecks,
    totalChecks: checks.length,
  };
}
