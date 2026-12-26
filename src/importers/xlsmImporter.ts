/**
 * Importador nativo 100 % client-side de archivos `.xlsm` / `.xlsx` de
 * Ficha Anima v8.7.0.xlsm (y variantes v8.x).
 *
 * - Usa `fflate` (ZIP en memoria, sin servidor, compatible con navegador y Node/Vitest).
 * - Parser OOXML propio y determinista (cero dependencias de DOM).
 * - Cubre las 23 hojas del libro: identidad, equipo/artefactos/dinero/fama/textos,
 *   imágenes ancladas (`drawing.xml`), filas ocultas de `Resumen` (ToggleButtons ActiveX),
 *   idiomas y notas, Tablas de Armas/Estilos/AM/Ars Magnus, los 8 slots de armas/escudos
 *   + munición + combate con armas adicionales, Ki/Némesis/Sellos/Técnicas creadas
 *   (`Creación de Técnicas` bloques 1–5), Místicos/Libre Acceso/Metamagia/Grimorios,
 *   Sheele, Psíquicos, Elan y Personalización (`L11:P15`, `C30:G33`, `W31:AC38`, etc.).
 */
import { unzipSync, strFromU8 } from 'fflate';
import { EQUIPMENT_DATA, KI_TECHNIQUES_DATA, SECONDARY_SKILLS } from '@/data';
import {
  DEFAULT_PERSONALIZACION,
  KI_STAT_KEYS,
  computeCharacter,
  createBlankCharacter,
  normText,
  type CharacterSheet,
  type ComputedCharacter,
  type KiTechnique,
  type StatKey,
} from '@/engine';

export type CellScalar = string | number | boolean | null;

export interface ParsedSheet {
  name: string;
  state: 'visible' | 'hidden' | 'veryHidden';
  path: string;
  cells: Map<string, CellScalar>;
  hiddenRows: Set<number>;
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
    nivelMagiaUsado: number | null;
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

function dirnameZip(p: string): string {
  const idx = p.lastIndexOf('/');
  return idx >= 0 ? p.slice(0, idx) : '';
}

function basenameZip(p: string): string {
  const idx = p.lastIndexOf('/');
  return idx >= 0 ? p.slice(idx + 1) : p;
}

function parseSharedStrings(xml: string): string[] {
  const out: string[] = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let siMatch: RegExpExecArray | null;
  while ((siMatch = siRe.exec(xml)) !== null) {
    const inner = siMatch[1];
    // Concatenar todos los <t> dentro de <si> ignorando bloques fonéticos <rPh>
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

function parseSheetCells(xml: string, sharedStrings: string[]): {
  cells: Map<string, CellScalar>;
  hiddenRows: Set<number>;
} {
  const cells = new Map<string, CellScalar>();
  const hiddenRows = new Set<number>();

  const rowRe = /<row\b([^>]*)>/g;
  let rowM: RegExpExecArray | null;
  while ((rowM = rowRe.exec(xml)) !== null) {
    const rattrs = rowM[1];
    const hidM = /\bhidden="(1|true)"/i.exec(rattrs);
    if (hidM) {
      const rnM = /\br="(\d+)"/.exec(rattrs);
      if (rnM) hiddenRows.add(parseInt(rnM[1], 10));
    }
  }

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
        cells.set(addr, num);
      } else {
        cells.set(addr, rawVal);
      }
    }
  }
  return { cells, hiddenRows };
}

function parseRelsXml(xml: string): Map<string, { target: string; type: string }> {
  const relMap = new Map<string, { target: string; type: string }>();
  const relRe = /<Relationship\b[^>]*>/g;
  let rm: RegExpExecArray | null;
  while ((rm = relRe.exec(xml)) !== null) {
    const tag = rm[0];
    const idM = /\bId="([^"]+)"/.exec(tag);
    const tgtM = /\bTarget="([^"]+)"/.exec(tag);
    const typM = /\bType="([^"]+)"/.exec(tag);
    if (idM && tgtM) {
      relMap.set(idM[1], { target: decodeXmlEntities(tgtM[1]), type: typM ? typM[1] : '' });
    }
  }
  return relMap;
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
  const wbRels = parseRelsXml(strFromU8(relsBytes));

  const wbXml = strFromU8(wbBytes);
  const sheetRe = /<sheet\b[^>]*>/g;
  let sm: RegExpExecArray | null;
  while ((sm = sheetRe.exec(wbXml)) !== null) {
    const tag = sm[0];
    const nameM = /\bname="([^"]+)"/.exec(tag);
    const ridM = /\br:id="([^"]+)"/.exec(tag);
    const stM = /\bstate="([^"]+)"/.exec(tag);
    if (!nameM || !ridM) continue;
    const name = decodeXmlEntities(nameM[1]);
    const rel = wbRels.get(ridM[1]);
    if (!rel) continue;
    const path = normalizeZipPath('xl', rel.target);
    if (!files[path]) continue;
    const state =
      stM?.[1] === 'hidden'
        ? 'hidden'
        : stM?.[1] === 'veryHidden'
          ? 'veryHidden'
          : 'visible';
    const { cells, hiddenRows } = parseSheetCells(strFromU8(files[path]), sharedStrings);
    result.set(name, { name, state, path, cells, hiddenRows });
  }
  return result;
}

function getStr(sh: ParsedSheet | undefined, addr: string): string {
  const v = sh?.cells.get(addr);
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  if (s === '#N/A' || s === '#REF!' || s === '#VALUE!' || s === '#DIV/0!' || s === '#NAME?' || s === '#NUM!') {
    return '';
  }
  return s;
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

function getYesNo(sh: ParsedSheet | undefined, addr: string, fallback: boolean): boolean {
  const s = getStr(sh, addr).toLowerCase();
  if (!s) return fallback;
  if (s === 'sí' || s === 'si' || s === 'true' || s === '1') return true;
  if (s === 'no' || s === 'false' || s === '0') return false;
  return fallback;
}

function bytesToDataUrl(fname: string, bytes: Uint8Array): string {
  const lower = fname.toLowerCase();
  const ext = lower.endsWith('.png')
    ? 'image/png'
    : lower.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return `data:${ext};base64,${b64}`;
}

// Tamaños exactos de imágenes/logos de plantilla presentes en toda Ficha Anima v8.x
const TEMPLATE_MEDIA_SIZES = new Set([53248, 52930, 22061, 19417]);

/**
 * Extrae imágenes reales de la hoja `General` respetando sus anclajes en `drawing.xml`:
 * - Zona superior (`row < 20`, alrededor de `M4:R15`) → retrato principal (`retratoDataUrl`).
 * - Zona inferior (`row >= 25`, alrededor de `M30:T52`) → imagen adicional (`imagenAdicionalDataUrl`).
 */
function extractGeneralImages(
  files: Record<string, Uint8Array>,
  generalSheet: ParsedSheet | undefined,
): { retratoDataUrl: string; imagenAdicionalDataUrl: string } {
  let retratoDataUrl = '';
  let imagenAdicionalDataUrl = '';

  if (generalSheet) {
    const sDir = dirnameZip(generalSheet.path);
    const sName = basenameZip(generalSheet.path);
    const sRelsBytes = files[`${sDir}/_rels/${sName}.rels`];
    if (sRelsBytes) {
      const sRels = parseRelsXml(strFromU8(sRelsBytes));
      for (const rel of sRels.values()) {
        if (!rel.type.includes('/drawing')) continue;
        const drPath = normalizeZipPath(sDir, rel.target);
        const drBytes = files[drPath];
        if (!drBytes) continue;
        const drDir = dirnameZip(drPath);
        const drName = basenameZip(drPath);
        const drRelsBytes = files[`${drDir}/_rels/${drName}.rels`];
        if (!drRelsBytes) continue;
        const drRels = parseRelsXml(strFromU8(drRelsBytes));
        const drXml = strFromU8(drBytes);

        const anchorRe = /<xdr:(?:twoCellAnchor|oneCellAnchor)\b[^>]*>([\s\S]*?)<\/xdr:(?:twoCellAnchor|oneCellAnchor)>/g;
        let am: RegExpExecArray | null;
        while ((am = anchorRe.exec(drXml)) !== null) {
          const blk = am[1];
          const embM = /\br:embed="([^"]+)"/.exec(blk);
          if (!embM) continue;
          const irel = drRels.get(embM[1]);
          if (!irel) continue;
          const mp = normalizeZipPath(drDir, irel.target);
          if (!/\.(png|jpe?g|webp)$/i.test(mp)) continue;
          const bytes = files[mp];
          if (!bytes || bytes.byteLength < 4000 || bytes.byteLength > 2_500_000) continue;
          if (TEMPLATE_MEDIA_SIZES.has(bytes.byteLength)) continue;

          const fromM = /<xdr:from>([\s\S]*?)<\/xdr:from>/.exec(blk);
          const fRowM = fromM ? /<xdr:row>(\d+)<\/xdr:row>/.exec(fromM[1]) : null;
          const fRow = fRowM ? parseInt(fRowM[1], 10) : 0;
          const dataUrl = bytesToDataUrl(mp, bytes);

          if (fRow >= 25 && !imagenAdicionalDataUrl) {
            imagenAdicionalDataUrl = dataUrl;
          } else if (!retratoDataUrl) {
            retratoDataUrl = dataUrl;
          } else if (!imagenAdicionalDataUrl) {
            imagenAdicionalDataUrl = dataUrl;
          }
        }
      }
    }
  }

  // Fallback si no hubo XML de anclajes o no se asignó ninguna imagen
  if (!retratoDataUrl && !imagenAdicionalDataUrl) {
    const mediaEntries = Object.entries(files)
      .filter(
        ([k, bytes]) =>
          /^xl\/media\/image\d+\.(png|jpe?g|webp)$/i.test(k) &&
          bytes.byteLength > 4000 &&
          bytes.byteLength < 2_500_000 &&
          !TEMPLATE_MEDIA_SIZES.has(bytes.byteLength),
      )
      .sort((a, b) => b[1].byteLength - a[1].byteLength);
    if (mediaEntries.length > 0) {
      retratoDataUrl = bytesToDataUrl(mediaEntries[0][0], mediaEntries[0][1]);
      if (mediaEntries.length > 1) {
        imagenAdicionalDataUrl = bytesToDataUrl(mediaEntries[1][0], mediaEntries[1][1]);
      }
    }
  }

  return { retratoDataUrl, imagenAdicionalDataUrl };
}

function parseMaintenanceKind(
  raw: string,
): '-' | 'Mantenido' | 'Sostenimiento Menor' | 'Sostenimiento Mayor' {
  const k = normText(raw);
  if (k === 'mantenido') return 'Mantenido';
  if (k.includes('sostenimiento menor')) return 'Sostenimiento Menor';
  if (k.includes('sostenimiento mayor')) return 'Sostenimiento Mayor';
  return '-';
}

/**
 * Parsea los 5 bloques de técnicas personalizadas de `Creación de Técnicas` (stride 34: filas 12, 46, 80, 114, 148).
 */
function parseCreatedKiTechniques(
  wsCT: ParsedSheet | undefined,
  equippedTechNames: Set<string>,
): KiTechnique[] {
  if (!wsCT) return [];
  const results: KiTechnique[] = [];
  const optCols = ['D', 'J', 'P', 'V', 'AB'];
  const kiActCols: Array<[string, (typeof KI_STAT_KEYS)[number]]> = [
    ['V', 'AGI'],
    ['X', 'CON'],
    ['Z', 'DES'],
    ['AB', 'FUE'],
    ['AD', 'POD'],
    ['AF', 'VOL'],
  ];
  const kiMantCols: Array<[string, (typeof KI_STAT_KEYS)[number]]> = [
    ['W', 'AGI'],
    ['Y', 'CON'],
    ['AA', 'DES'],
    ['AC', 'FUE'],
    ['AE', 'POD'],
    ['AG', 'VOL'],
  ];

  // Índices canónicos para normalizar mayúsculas/minúsculas respecto a KI_TECHNIQUES_DATA
  const effectNameCanon = new Map<string, string>();
  for (const e of KI_TECHNIQUES_DATA.efectosOpciones) {
    const k = normText(e.efecto);
    if (!effectNameCanon.has(k)) effectNameCanon.set(k, e.efecto);
  }
  const disadvNameCanon = new Map<string, string>();
  for (const d of KI_TECHNIQUES_DATA.desventajasOpciones) {
    const k = normText(d.desventaja);
    if (!disadvNameCanon.has(k)) disadvNameCanon.set(k, d.desventaja);
  }

  for (const [blockIdx, r] of ([12, 46, 80, 114, 148] as const).entries()) {
    const nombre = getStr(wsCT, `D${r}`);
    if (!nombre || nombre === 'Nombre de la técnica') continue;

    const lvlRaw = Math.round(getNum(wsCT, `P${r}`) || 1);
    const nivel = (lvlRaw >= 3 ? 3 : lvlRaw === 2 ? 2 : 1) as 1 | 2 | 3;
    const combinable = getStr(wsCT, `S${r}`).toLowerCase().startsWith('s');
    const descripcion = getStr(wsCT, `D${r + 25}`);

    const efectos: KiTechnique['efectos'] = [];
    const kiDist: Record<string, number> = {};
    const kiMantDist: Record<string, number> = {};
    let hasMant = false;
    let sostTipo: 'Ninguno' | 'Menor' | 'Mayor' = 'Ninguno';

    for (let eIdx = 0; eIdx < 5; eIdx++) {
      const er = r + 4 + eIdx;
      const effRaw = getStr(wsCT, `F${er}`);
      if (!effRaw) continue;
      const effCanon = effectNameCanon.get(normText(effRaw)) ?? effRaw;
      const esPrimario = normText(getStr(wsCT, `D${er}`)) === 'primario';
      const mantTipo = parseMaintenanceKind(getStr(wsCT, `K${er}`));
      if (mantTipo === 'Mantenido') hasMant = true;
      else if (mantTipo === 'Sostenimiento Mayor') sostTipo = 'Mayor';
      else if (mantTipo === 'Sostenimiento Menor' && sostTipo === 'Ninguno') sostTipo = 'Menor';

      const rowKiAct: Record<string, number> = {};
      for (const [col, st] of kiActCols) {
        const val = getNum(wsCT, `${col}${er}`);
        if (val > 0) {
          rowKiAct[st] = val;
          kiDist[st] = (kiDist[st] ?? 0) + val;
        }
      }
      const rowKiMant: Record<string, number> = {};
      for (const [col, st] of kiMantCols) {
        const val = getNum(wsCT, `${col}${er}`);
        if (val > 0) {
          rowKiMant[st] = val;
          kiMantDist[st] = (kiMantDist[st] ?? 0) + val;
        }
      }
      const rowExtraKi = {
        ...(Object.keys(rowKiAct).length > 0 ? { kiDistribuido: rowKiAct } : {}),
        ...(Object.keys(rowKiMant).length > 0 ? { kiMantDistribuido: rowKiMant } : {}),
      };

      const optCol = optCols[eIdx];
      const opts: string[] = [];
      for (let or = r + 17; or <= r + 23; or++) {
        const ov = getStr(wsCT, `${optCol}${or}`);
        if (ov) opts.push(ov);
      }
      if (opts.length === 0) {
        efectos.push({
          id: `imp_ct_${blockIdx + 1}_e${eIdx + 1}_0`,
          efecto: effCanon,
          opcion: '',
          esPrimario,
          esElementoOpcional: false,
          mantenimientoTipo: mantTipo,
          ...rowExtraKi,
        });
      } else {
        opts.forEach((ov, oi) => {
          const optMatch = KI_TECHNIQUES_DATA.efectosOpciones.find(
            (o) => normText(o.efecto) === normText(effCanon) && normText(o.opcion) === normText(ov),
          );
          efectos.push({
            id: `imp_ct_${blockIdx + 1}_e${eIdx + 1}_${oi}`,
            efecto: effCanon,
            opcion: optMatch?.opcion ?? ov,
            esPrimario: esPrimario && oi === 0,
            esElementoOpcional: false,
            mantenimientoTipo: mantTipo,
            ...(oi === 0 ? rowExtraKi : {}),
          });
        });
      }
    }

    const desventajas: KiTechnique['desventajas'] = [];
    const elementos: string[] = [];
    let ataduraElemental: string | undefined;
    for (let dIdx = 0; dIdx < 3; dIdx++) {
      const dr = r + 9 + dIdx;
      const dRaw = getStr(wsCT, `F${dr}`);
      if (!dRaw) continue;
      const dCanon = disadvNameCanon.get(normText(dRaw)) ?? dRaw;
      const dOpt = getStr(wsCT, `K${dr}`);
      const dOptMatch = KI_TECHNIQUES_DATA.desventajasOpciones.find(
        (o) => normText(o.desventaja) === normText(dCanon) && normText(o.opcion) === normText(dOpt),
      );
      desventajas.push({
        id: `imp_ct_${blockIdx + 1}_d${dIdx + 1}`,
        desventaja: dCanon,
        opcion: dOptMatch?.opcion ?? dOpt,
      });
      if (normText(dCanon).includes('atadura elemental')) {
        const el1 = getStr(wsCT, `O${dr}`);
        const el2 = getStr(wsCT, `Q${dr}`);
        if (el1 && !elementos.includes(el1)) elementos.push(el1);
        if (el2 && !elementos.includes(el2)) elementos.push(el2);
        if (el1 && !ataduraElemental) ataduraElemental = el1;
      }
    }

    const reduccionKi = getNum(wsCT, `Y${r + 9}`);
    const reduccionCM = getNum(wsCT, `AC${r + 9}`);

    const modKiDistribuido: Record<string, number> = {};
    for (const [col, st] of kiActCols) {
      const mv = getNum(wsCT, `${col}${r + 11}`);
      if (mv !== 0) modKiDistribuido[st] = mv;
    }

    const equipped = equippedTechNames.has(normText(nombre));

    results.push({
      id: `imp_tech_${blockIdx + 1}`,
      nombre,
      nivel,
      descripcion,
      mantenida: hasMant,
      sostenimiento: sostTipo,
      combinable,
      ...(ataduraElemental ? { ataduraElemental } : {}),
      efectos,
      desventajas,
      elementos,
      reduccionCM,
      reduccionKi,
      ...(Object.keys(kiDist).length > 0 ? { kiDistribuido: kiDist } : {}),
      ...(Object.keys(kiMantDist).length > 0 ? { kiMantDistribuido: kiMantDist } : {}),
      ...(Object.keys(modKiDistribuido).length > 0 ? { modKiDistribuido } : {}),
      equipada: equipped,
    });
  }

  return results;
}

export function importAnimaXlsm(buffer: ArrayBuffer | Uint8Array): XlsmImportResult {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const files = unzipSync(bytes);
  const sheets = parseWorkbookSheets(files);

  const wsRes = sheets.get('Resumen');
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
  const wsGrimVia = sheets.get('Grimorio de Vía');
  const wsGrimMag = sheets.get('Grimorio Magia');
  const wsD = sheets.get('DISCLAIMER');

  if (!wsP || !wsPDs || !wsG) {
    throw new Error(
      'No se encontraron las hojas principales de Ficha Anima (Principal, PDs, General). Asegúrate de importar una Ficha Anima v8.x.',
    );
  }

  const warnings: string[] = [];
  const extraExcel: Array<{ hoja: string; celda: string; valor: string }> = [];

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

  // 0. Resumen y estado de ToggleButtons ActiveX (Sheet10.cls oculta filas + pestañas)
  const hasHiddenInRange = (s: ParsedSheet | undefined, from: number, to: number): boolean => {
    if (!s) return false;
    for (let r = from; r <= to; r++) {
      if (s.hiddenRows.has(r)) return true;
    }
    return false;
  };
  const preferencias: CharacterSheet['preferencias'] = {
    mostrarKi: !(hasHiddenInRange(wsRes, 34, 45) || wsKi?.state === 'hidden'),
    mostrarMagia: !(hasHiddenInRange(wsRes, 47, 57) || wsM?.state === 'hidden'),
    mostrarPsiquica: !(hasHiddenInRange(wsRes, 59, 70) || wsPsi?.state === 'hidden'),
    mostrarPoderes: !hasHiddenInRange(wsRes, 83, 90),
    pdfAhorrarTinta: getYesNo(wsRes, 'AS11', base.preferencias.pdfAhorrarTinta),
    pdfMostrarNotas: getYesNo(wsRes, 'AP13', base.preferencias.pdfMostrarNotas),
    pdfMostrarEquipo: getYesNo(wsRes, 'AS13', base.preferencias.pdfMostrarEquipo),
    pdfMostrarIdiomas: getYesNo(wsRes, 'AP15', base.preferencias.pdfMostrarIdiomas),
    pdfMostrarSheele: getYesNo(wsRes, 'AS15', base.preferencias.pdfMostrarSheele),
    mostrarCombateDesarmado: getYesNo(wsRes, 'AN29', true),
    mostrarLibreAcceso: getYesNo(wsRes, 'AP50', true),
    mostrarConjurosSeleccionados: getYesNo(wsRes, 'AP54', true),
    mostrarMetamagia: getYesNo(wsRes, 'AP56', true),
    ordenSecundarias: getStr(wsRes, 'AN99') || 'Por Campos',
    mostrarTodasSecundarias: getYesNo(wsRes, 'AN102', false),
  };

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

  const aparienciaRaw = getStr(wsG, 'P24');
  const aparienciaNumParsed = aparienciaRaw ? Number(aparienciaRaw.replace(',', '.')) : NaN;
  const apariencia =
    aparienciaRaw === ''
      ? 5
      : Number.isFinite(aparienciaNumParsed)
        ? Math.max(0, Math.min(10, Math.round(aparienciaNumParsed)))
        : 0;
  const aparienciaTexto =
    aparienciaRaw !== '' && !Number.isFinite(aparienciaNumParsed) ? aparienciaRaw : undefined;

  const tez = getStr(wsG, 'F25');
  const ojos = getStr(wsG, 'I25');
  const pelo = getStr(wsG, 'N25');

  const experienciaActual = getNum(wsG, 'X12');
  const expIncremental = getYesNo(wsG, 'AD10', true);

  // Dinero (con preservación literal si contiene texto/expresión como '35 + (20)')
  const parseCoin = (addr: string, label: string): { num: number; raw?: string } => {
    const raw = wsG.cells.get(addr);
    if (raw === null || raw === undefined || raw === '') return { num: 0 };
    if (typeof raw === 'number' && Number.isFinite(raw)) return { num: raw };
    const s = String(raw).trim();
    const parsed = Number(s.replace(',', '.'));
    if (Number.isFinite(parsed)) return { num: parsed };
    warnings.push(`${label} (${addr}): texto literal "${s}" conservado sin evaluar.`);
    return { num: 0, raw: s };
  };
  const oro = parseCoin('Y59', 'Monedas de Oro');
  const plata = parseCoin('Y61', 'Monedas de Plata');
  const cobre = parseCoin('Y63', 'Monedas de Cobre');

  const joyasLines: string[] = [];
  for (let r = 59; r <= 64; r++) {
    const jv = getStr(wsG, `AB${r}`);
    if (jv) joyasLines.push(jv);
  }
  const joyasYOtros = joyasLines.join('\n') || undefined;

  // Fama y Reconocimiento
  const famaAudacia = getNum(wsG, 'AI58');
  const famaCobardia = getNum(wsG, 'AL58');
  const famaHonorabilidad = getNum(wsG, 'AI59');
  const famaInfamia = getNum(wsG, 'AL59');
  const famaHabilidad = getNum(wsG, 'AI60');
  const fama = getNum(wsG, 'AF59');

  // Imágenes ancladas (`M4` retrato y `M30` imagen adicional)
  const { retratoDataUrl, imagenAdicionalDataUrl } = extractGeneralImages(files, wsG);

  // Inventario REAL (sin cabeceras de sección)
  const inventario: CharacterSheet['inventario'] = [];
  // a) Equipo variado: AF11:AI30, loc AJ11:AK30, peso AL11:AL30
  for (let r = 11; r <= 30; r++) {
    const itemName = getStr(wsG, `AF${r}`);
    if (!itemName) continue;
    inventario.push({
      id: `imp_var_${r}`,
      nombre: itemName,
      cantidad: 1,
      peso: getNum(wsG, `AL${r}`),
      calidad: '',
      ubicacion: getStr(wsG, `AJ${r}`) || 'Mochila',
      notas: '',
    });
  }
  // b) Equipo de combate: X16:AA24, loc AB16:AC24, peso AD16:AD24
  for (let r = 16; r <= 24; r++) {
    const itemName = getStr(wsG, `X${r}`);
    if (!itemName) continue;
    inventario.push({
      id: `imp_eqc_${r}`,
      nombre: itemName,
      cantidad: 1,
      peso: getNum(wsG, `AD${r}`),
      calidad: '',
      ubicacion: getStr(wsG, `AB${r}`) || 'Equipo de combate',
      notas: '',
    });
  }
  // c) Vestimenta / Complementos / Accesorios: X26:AC33, peso AD26:AD33
  for (let r = 26; r <= 33; r++) {
    const itemName = getStr(wsG, `X${r}`);
    if (!itemName) continue;
    inventario.push({
      id: `imp_vest_${r}`,
      nombre: itemName,
      cantidad: 1,
      peso: getNum(wsG, `AD${r}`),
      calidad: '',
      ubicacion: 'Vestimenta',
      notas: '',
    });
  }

  // d) Artefactos: X35:Z44 (filas 35, 37, 39, 41, 43) + descripción AA35:AL44
  const artefactos: Array<{ id: string; nombre: string; descripcion: string }> = [];
  for (const r of [35, 37, 39, 41, 43]) {
    const an = getStr(wsG, `X${r}`);
    const ad = getStr(wsG, `AA${r}`);
    if (!an && !ad) continue;
    artefactos.push({ id: `imp_art_${r}`, nombre: an || `Artefacto ${r}`, descripcion: ad });
  }

  // e) Títulos y Posesiones (X47:AD54) y Contactos (AF47:AL54)
  const titulosLines: string[] = [];
  const contactosLines: string[] = [];
  for (let r = 47; r <= 54; r++) {
    const t = getStr(wsG, `X${r}`);
    if (t) titulosLines.push(t);
    const c = getStr(wsG, `AF${r}`);
    if (c) contactosLines.push(c);
  }
  const titulos = titulosLines.join('\n');
  const contactos = contactosLines.join('\n');

  // f) Cuadros de texto libres de la columna izquierda
  const particularidades = getStr(wsG, 'C31') || undefined;
  const personalidad = getStr(wsG, 'C36') || undefined;
  const suenos = getStr(wsG, 'C46') || undefined;
  const historia = getStr(wsG, 'C56') || undefined;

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

  // Celda libre sin etiqueta junto a PV (p. ej. Emma Principal!P11=165)
  const p11Raw = getStr(wsP, 'P11');
  if (p11Raw) {
    extraExcel.push({ hoja: 'Principal', celda: 'P11', valor: p11Raw });
    warnings.push(`Principal!P11: anotación libre "${p11Raw}" (sin etiqueta en plantilla) conservada en notas extra.`);
  }

  const ventajas: string[] = [];
  // Comunes (C35:C42) + Don y Psíquicas (C43:C49) + Trasfondo (G35:G40)
  for (let r = 35; r <= 49; r++) {
    const v = getStr(wsP, `C${r}`);
    if (v) ventajas.push(v);
  }
  for (let r = 35; r <= 40; r++) {
    const v = getStr(wsP, `G${r}`);
    if (v) ventajas.push(v);
  }
  const legados: string[] = [];
  for (let r = 41; r <= 47; r++) {
    const l = getStr(wsP, `G${r}`);
    if (l) legados.push(l);
  }
  // Tablas!P256 añade automáticamente Armas Naturales (1) cuando está Armas Naturales (2)
  const hasAN2 = legados.some((l) => normText(l) === 'armas naturales (2)');
  const hasAN1 = legados.some((l) => normText(l) === 'armas naturales (1)');
  if (hasAN2 && !hasAN1) {
    const idx2 = legados.findIndex((l) => normText(l) === 'armas naturales (2)');
    legados.splice(idx2, 0, 'Armas Naturales (1)');
  }
  // IMPORTANTE: solo C51:C53 son entradas de desventajas (C55 es el TEXTJOIN concatenado)
  const desventajas: string[] = [];
  for (let r = 51; r <= 53; r++) {
    const d = getStr(wsP, `C${r}`);
    if (d) desventajas.push(d);
  }

  // Lenguas REALES en Principal!D68:D75 y notas en G68:G75 (con fallback O65:P75 solo si D vacío)
  const idiomas: string[] = [];
  const idiomasNotasList: string[] = [];
  for (let r = 68; r <= 75; r++) {
    const lang = getStr(wsP, `D${r}`);
    if (lang && !idiomas.includes(lang)) idiomas.push(lang);
    const note = getStr(wsP, `G${r}`);
    if (note) idiomasNotasList.push(note);
  }
  if (idiomas.length === 0) {
    for (let r = 65; r <= 75; r++) {
      const lang = getStr(wsP, `O${r}`) || getStr(wsP, `P${r}`);
      if (lang && !idiomas.includes(lang)) idiomas.push(lang);
    }
  }
  const idiomasNotas = idiomasNotasList.join('\n');

  const armaDesarrollada = getStr(wsP, 'F31') || 'Desarmado';
  const tipoCriatura = getStr(wsP, 'Y11') || 'Natural';

  // 3. Personalización (leída ANTES de secundarias y armaduras para que computeCharacter sea exacto)
  const rcRaw = getStr(wsPers, 'E12').toLowerCase();
  const aplicarRaicesCulturales: CharacterSheet['general']['aplicarRaicesCulturales'] =
    rcRaw.includes('base')
      ? 'Como base (No oficial)'
      : rcRaw.includes('especial')
        ? 'Como bono Especial'
        : 'No';
  const nsRaw = getStr(wsPers, 'F6');
  const nivelSobrenatural: CharacterSheet['nivelSobrenatural'] =
    nsRaw === 'Bajo' || nsRaw === 'Medio' || nsRaw === 'Alto' ? nsRaw : 'No aplicar';
  const criaturaConPCs = getStr(wsPers, 'F9').toLowerCase().startsWith('s');
  const sinAjusteLegados = getStr(wsPers, 'L7').toLowerCase().includes('sin ajuste');
  const ajusteLegadosComoNivel = getStr(wsP, 'Y24').trim().toLowerCase() !== 'no';
  const sinAjusteArtefactos = getStr(wsPers, 'O6').toLowerCase().startsWith('s') || getBool(wsPers, 'O6');
  const sinAjustePDs = getStr(wsPers, 'O7').toLowerCase().startsWith('s') || getBool(wsPers, 'O7');

  // Ventajas en Secundarias (Personalización!L11:P15)
  const ventajasHabilidades: Record<string, string[]> = {};
  const ventSecRows: Array<[string, number]> = [
    ['Apto en m. (1)', 11],
    ['Apto en m. (2)', 12],
    ['Apr. innato (1)', 13],
    ['Apr. innato (2)', 14],
    ['Apr. innato (3)', 15],
  ];
  for (const [slotKey, r] of ventSecRows) {
    const vals = ['L', 'N', 'P'].map((c) => getStr(wsPers, `${c}${r}`));
    if (vals.some(Boolean)) ventajasHabilidades[slotKey] = vals;
  }

  // Ventajas Personalizadas (Personalización!C30:C33 y G30:G33)
  const ventajasPers: Array<{ nombre: string; coste: number }> = [];
  for (let r = 30; r <= 33; r++) {
    const vn = getStr(wsPers, `C${r}`);
    if (vn) ventajasPers.push({ nombre: vn, coste: getNum(wsPers, `G${r}`) });
  }
  const incluirVentajasEspeciales = getYesNo(wsPers, 'G34', false);

  // Modificadores Sin Armas (Personalización!Y7:Y10)
  const modSinArmas = {
    turno: getNum(wsPers, 'Y7'),
    ha: getNum(wsPers, 'Y8'),
    hd: getNum(wsPers, 'Y9'),
    dano: getNum(wsPers, 'Y10'),
  };

  // Armaduras personalizadas definidas en Personalización!W31:AC38 y AD31:AJ38
  const armadurasPersonalizadas: CharacterSheet['combate']['armadurasPersonalizadas'] = [];
  const customArmorSpecs: Array<{
    id: string;
    nameCol: string;
    reqCol: string;
    penCol: string;
    movCol: string;
    taCols: [string, string, string, string, string, string, string];
    tipoCol: string;
    locCol: string;
    entCol: string;
    presCol: string;
  }> = [
    {
      id: 'imp_pers_arm_1',
      nameCol: 'Y',
      reqCol: 'X',
      penCol: 'Z',
      movCol: 'AC',
      taCols: ['W', 'X', 'Y', 'Z', 'AA', 'AB', 'AC'],
      tipoCol: 'Y',
      locCol: 'Y',
      entCol: 'AC',
      presCol: 'AC',
    },
    {
      id: 'imp_pers_arm_2',
      nameCol: 'AF',
      reqCol: 'AE',
      penCol: 'AG',
      movCol: 'AJ',
      taCols: ['AD', 'AE', 'AF', 'AG', 'AH', 'AI', 'AJ'],
      tipoCol: 'AF',
      locCol: 'AF',
      entCol: 'AJ',
      presCol: 'AJ',
    },
  ];
  for (const spec of customArmorSpecs) {
    const an = getStr(wsPers, `${spec.nameCol}31`);
    if (!an) continue;
    const rawTipo = getStr(wsPers, `${spec.tipoCol}37`);
    const clase: 'Blanda' | 'Dura' | 'Natural' =
      rawTipo === 'Dura' || rawTipo === 'Natural' ? rawTipo : 'Blanda';
    armadurasPersonalizadas.push({
      id: spec.id,
      nombre: an,
      clase,
      localizacion: getStr(wsPers, `${spec.locCol}38`) || 'Completa',
      requerimiento: getNum(wsPers, `${spec.reqCol}33`),
      penNatural: getNum(wsPers, `${spec.penCol}33`),
      restMovimiento: getNum(wsPers, `${spec.movCol}33`),
      entereza: getNum(wsPers, `${spec.entCol}37`),
      presencia: getNum(wsPers, `${spec.presCol}38`),
      ta: {
        FIL: getNum(wsPers, `${spec.taCols[0]}35`),
        CON: getNum(wsPers, `${spec.taCols[1]}35`),
        PEN: getNum(wsPers, `${spec.taCols[2]}35`),
        CAL: getNum(wsPers, `${spec.taCols[3]}35`),
        ELE: getNum(wsPers, `${spec.taCols[4]}35`),
        FRI: getNum(wsPers, `${spec.taCols[5]}35`),
        ENE: getNum(wsPers, `${spec.taCols[6]}35`),
      },
    });
  }

  // Armas Personalizadas (Personalización!X18:AJ29 → Tablas!D640:V642, 3 ranuras cada 4 filas)
  const armasPersonalizadas: CharacterSheet['combate']['armasPersonalizadas'] = [];
  for (let i = 0; i < 3; i++) {
    const r = 18 + i * 4;
    const wn = getStr(wsPers, `X${r}`);
    if (!wn) continue;
    const conocidaRaw = getStr(wsPers, `X${r + 1}`).toLowerCase();
    const atributoRaw = getStr(wsPers, `Z${r + 3}`);
    const crit1 = getStr(wsPers, `AA${r + 3}`) || '-';
    const crit2 = getStr(wsPers, `AB${r + 3}`) || '-';
    const tip1 = getStr(wsPers, `W${r + 2}`) || '-';
    const tip2 = getStr(wsPers, `W${r + 3}`) || '-';
    armasPersonalizadas.push({
      id: `imp_pers_wep_${i + 1}`,
      nombre: wn,
      dano: getNum(wsPers, `Z${r + 2}`),
      turno: getNum(wsPers, `Z${r + 1}`),
      fueReq: getNum(wsPers, `AC${r + 1}`),
      fueReq2M: getNum(wsPers, `AE${r + 1}`),
      critico1: crit1,
      critico2: crit2,
      tipologia1: tip1,
      tipologia2: tip2,
      entereza: getNum(wsPers, `AC${r + 3}`),
      rotura: getNum(wsPers, `AD${r + 3}`),
      presencia: getNum(wsPers, `AE${r + 3}`),
      bonusParada: getNum(wsPers, `AJ${r + 1}`),
      bonusEsquiva: getNum(wsPers, `AJ${r + 2}`),
      especial: getStr(wsPers, `AC${r}`),
      ...(conocidaRaw ? { conocida: conocidaRaw.startsWith('s') } : {}),
      ...(atributoRaw ? { atributo: atributoRaw } : {}),
    });
  }

  const personalizacion = {
    ...DEFAULT_PERSONALIZACION,
    ventajasPers,
    incluirVentajasEspeciales,
    modSinArmas,
    armasNaturalesCrit1: getStr(wsPers, 'F36') || '-',
    armasNaturalesCrit2: getStr(wsPers, 'F37') || '-',
    vetala: {
      atributoExtasis: getStr(wsPers, 'G45'),
      aplicarExtasis: getYesNo(wsPers, 'G46', false),
      aplicarNocturno: getYesNo(wsPers, 'G47', false),
      aplicarBienAlimentado: getYesNo(wsPers, 'G48', false),
    },
    ebudan: {
      sueAmanEstado: getStr(wsPers, 'E50') || 'No Cumplido',
      trascendido: getYesNo(wsPers, 'E52', false),
    },
    tuanDalyr: {
      bonosTransformacion: DEFAULT_PERSONALIZACION.tuanDalyr.bonosTransformacion,
      transformado: getYesNo(wsPers, 'L50', false),
      faseLunar: ((): 'Afín' | 'Neutra' | 'Opuesta' => {
        const fl = getStr(wsPers, 'P50');
        return fl === 'Afín' || fl === 'Opuesta' ? fl : 'Neutra';
      })(),
    },
  };

  // 4. PDs: categorías multiclase + primarias + tablas + secundarias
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
  const tablaSobrenaturalPsi = getStr(wsPDs, 'E113');

  const pdSecCols = ['K', 'M', 'O', 'Q', 'S'];
  const pdSecundarias: Record<string, number[]> = {};
  const bonoNatSecundarias: Record<string, number> = {};
  const habNatSecundarias: Record<string, number> = {};
  const bonoNovelSecundarias: Record<string, number> = {};
  const bonoEspSecundarias: Record<string, number> = {};
  const especialidadesSecundarias: Record<string, string> = {};
  const nombresSecundariasExtra = ['#1', '#2', '#3', '#4', '#5'];
  const atributosSecundariasExtra = ['', '', '', '', ''];

  for (const def of SECONDARY_SKILLS) {
    const r = def.filaPDs;
    pdSecundarias[def.nombre] = pdSecCols.map((c) => getNum(wsPDs, `${c}${r}`));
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
      const customAttr = getStr(wsPDs, `H${r}`).toUpperCase();
      if (customAttr) atributosSecundariasExtra[def.orden - 52] = customAttr;
    }
  }

  // Tablas de Armas (PDs!E43:E48, PDs M..U, opción Y43:Y48)
  const tablasArmas: CharacterSheet['combate']['tablasArmas'] = [];
  for (let r = 43; r <= 48; r++) {
    const nm = getStr(wsPDs, `E${r}`);
    if (!nm) continue;
    const pds = pdPrimCols.map((c) => getNum(wsPDs, `${c}${r}`));
    const firstIdx = Math.max(0, pds.findIndex((v) => v > 0));
    tablasArmas.push({
      tabla: nm,
      opcion: getStr(wsPDs, `Y${r}`),
      catIdx: firstIdx,
      pdPorCat: pds,
    });
  }
  // Tablas de Estilos (PDs!E49:E58, PDs M..U)
  const tablasEstilo: CharacterSheet['combate']['tablasEstilo'] = [];
  for (let r = 49; r <= 58; r++) {
    const nm = getStr(wsPDs, `E${r}`);
    if (!nm) continue;
    const pds = pdPrimCols.map((c) => getNum(wsPDs, `${c}${r}`));
    const firstIdx = Math.max(0, pds.findIndex((v) => v > 0));
    tablasEstilo.push({ nombre: nm, cantidad: 1, catIdx: firstIdx, pdPorCat: pds });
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

  // 5. Combate: armaduras, yelmo, equipo AM, los 8 slots de armas/escudos + munición + armas adicionales
  const armaduras: CharacterSheet['combate']['armaduras'] = [];
  for (const r of [12, 13, 14]) {
    const an = getStr(wsC, `C${r}`);
    if (!an) continue;
    const cal = getNum(wsC, `H${r}`);
    const knownInCatalog = EQUIPMENT_DATA.armaduras.some(
      (a) => a.nombre.toLowerCase() === an.toLowerCase(),
    );
    const knownInCustom = armadurasPersonalizadas.some(
      (a) => a.nombre.toLowerCase() === an.toLowerCase(),
    );
    if (!knownInCatalog && !knownInCustom) {
      const taFIL = getNum(wsC, `I${r}`);
      const taCON = getNum(wsC, `J${r}`);
      const taPEN = getNum(wsC, `K${r}`);
      const taCAL = getNum(wsC, `L${r}`);
      const taELE = getNum(wsC, `M${r}`);
      const taFRI = getNum(wsC, `N${r}`);
      const taENE = getNum(wsC, `O${r}`);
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
  const equipoArtesMarciales = getStr(wsC, 'E20') || 'Sin equipo';

  // Los 8 slots de Combate: izquierda (1,3,5,7) y derecha (2,4,6,8)
  const weaponSlots: Array<{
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
  const armas: CharacterSheet['combate']['armas'] = [];
  for (const ws of weaponSlots) {
    const wn = getStr(wsC, ws.nameCell);
    if (!wn) {
      // Detectar calidad residual sin arma equipada (ej. Emma Combate!J31=10 con E28 vacío)
      const orphanQ = getNumOrNull(wsC, ws.qualCell);
      if (orphanQ !== null && orphanQ !== 0) {
        extraExcel.push({ hoja: 'Combate', celda: ws.qualCell, valor: String(orphanQ) });
        warnings.push(`Combate!${ws.qualCell}: calidad residual (${orphanQ}) sin arma en ${ws.nameCell}, conservada en notas extra.`);
      }
      continue;
    }
    const manosRaw = getStr(wsC, ws.handsCell);
    const manos: 'A una mano' | 'A dos manos' = manosRaw.toLowerCase().includes('dos')
      ? 'A dos manos'
      : 'A una mano';
    const tamRaw = getStr(wsC, ws.sizeCell);
    const tamano: 'Normal' | 'Enorme' | 'Gigante' =
      tamRaw === 'Enorme' || tamRaw === 'Gigante' ? tamRaw : 'Normal';
    const eqDef = EQUIPMENT_DATA.armasYEscudos.find(
      (a) => normText(a.nombre) === normText(wn),
    );
    const esEscudo = eqDef ? normText(eqDef.tipologia1).includes('escudo') : false;
    const municion = ws.ammoCell ? getStr(wsC, ws.ammoCell) : '';
    const calidadMunicion = ws.ammoQualCell ? getNum(wsC, ws.ammoQualCell) : 0;

    armas.push({
      id: `imp_wpn_${ws.slot}`,
      nombre: wn,
      manos,
      calidad: getNum(wsC, ws.qualCell),
      tamano,
      conocidaOverride: 'Auto',
      manoTorpe: false,
      bonoEspecialTurno: 0,
      bonoEspecialHA: 0,
      bonoEspecialHD: 0,
      bonoEspecialDano: 0,
      slotExcel: ws.slot,
      ...(municion ? { municion } : {}),
      ...(calidadMunicion ? { calidadMunicion } : {}),
      ...(esEscudo ? { esEscudo } : {}),
    });
  }

  // Combate con armas adicionales (Combate!R22:U25)
  const combateArmasAdicionales: Array<{ manoHabil: string; manoTorpe: string }> = [];
  for (let r = 22; r <= 25; r++) {
    const mh = getStr(wsC, `R${r}`);
    const mt = getStr(wsC, `U${r}`);
    if (mh || mt) combateArmasAdicionales.push({ manoHabil: mh, manoTorpe: mt });
  }

  const modATA = getNum(wsC, 'AD14');
  const modFisico = getNum(wsC, 'AF14');

  // 6. Ki, Némesis, Sellos del Dragón, Límites y Técnicas de `Creación de Técnicas`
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
  if (getNum(wsKi, 'I43') > 0 || getStr(wsKi, 'H43') === '-') {
    nemesisActivas.push('Uso del Némesis');
  }
  for (const h of KI_TECHNIQUES_DATA.habilidadesNemesis) {
    const flag = getBool(wsKi, `B${h.fila}`) || getStr(wsKi, `H${h.fila}`) === '-';
    if (flag && !nemesisActivas.includes(h.nombre)) {
      nemesisActivas.push(h.nombre);
    }
  }

  const limites: string[] = [];
  for (const r of [40, 41]) {
    const lim = getStr(wsKi, `C${r}`);
    if (lim) limites.push(lim);
  }
  const sellosDragon: CharacterSheet['ki']['sellosDragon'] = [];
  for (const r of [11, 13, 15, 17, 19]) {
    const elem = getStr(wsKi, `V${r}`);
    if (!elem) continue;
    if (getNum(wsKi, `X${r}`) > 0 || getBool(wsKi, `X${r}`)) {
      sellosDragon.push({ elemento: elem, nivel: 'Menor' });
    }
    if (getNum(wsKi, `Y${r}`) > 0 || getBool(wsKi, `Y${r}`)) {
      sellosDragon.push({ elemento: elem, nivel: 'Mayor' });
    }
  }

  const equippedTechNames = new Set<string>();
  for (const col of ['V', 'AD']) {
    for (const r of [26, 34, 42, 50, 58, 66]) {
      const tn = getStr(wsKi, `${col}${r}`);
      if (tn) equippedTechNames.add(normText(tn));
    }
  }
  const tecnicas = parseCreatedKiTechniques(wsCT, equippedTechNames);
  const unequippedCount = tecnicas.filter((t) => t.equipada === false).length;
  if (unequippedCount > 0) {
    const names = tecnicas.filter((t) => t.equipada === false).map((t) => t.nombre).join(', ');
    warnings.push(
      `Creación de Técnicas: ${unequippedCount} técnica(s) importada(s) en reserva (no seleccionadas en Ki!V26:AD66): ${names}.`,
    );
  }

  const espDeteccionKi = getNum(wsKi, 'E35');
  const espOcultacionKi = getNum(wsKi, 'E36');

  // 7. Místicos, Libre Acceso, Metamagia y Grimorios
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
  const conjurosViaDetalle: Array<{ via: string; nombre: string; nivel: number }> = [];
  for (let r = 12; r <= 50; r++) {
    const sp = getStr(wsM, `Y${r}`);
    if (!sp) continue;
    const spVia = getStr(wsM, `W${r}`);
    const spLvl = getNum(wsM, `AC${r}`);
    if (!conjurosVia.includes(sp)) conjurosVia.push(sp);
    conjurosViaDetalle.push({ via: spVia, nombre: sp, nivel: spLvl });
  }
  const conjurosLibreAcceso: CharacterSheet['misticos']['conjurosLibreAcceso'] = [];
  for (let r = 12; r <= 50; r++) {
    const spName = getStr(wsM, `AG${r}`);
    if (!spName) continue;
    conjurosLibreAcceso.push({
      via: getStr(wsM, `AE${r}`),
      nombre: spName,
      nivelVia: getNum(wsM, `AK${r}`),
    });
  }
  const conjurosActivos: Array<{ nombre: string; zeonDiario: number }> = [];
  const invocacionesDetalle: Array<{ nombre: string; zeon: number }> = [];
  for (let r = 33; r <= 60; r++) {
    const ca = getStr(wsM, `C${r}`);
    const hz = getNum(wsM, `H${r}`);
    if (ca || hz > 0) conjurosActivos.push({ nombre: ca, zeonDiario: hz });
    const inv = getStr(wsM, `J${r}`);
    const iz = getNum(wsM, `Q${r}`);
    if (inv || iz > 0) invocacionesDetalle.push({ nombre: inv, zeon: iz });
  }

  const teorema = getStr(wsM, 'AT10') || getStr(wsM, 'AP44') || 'General';
  const especialidadConjurador = getStr(wsM, 'AS32');
  const desequilibrioOfensivo = getNum(wsM, 'Q14');
  const contenedorZeon = getNum(wsM, 'L20');
  const amplificadorZeon = getNum(wsM, 'L21');
  const bonoEspConvocar = getNum(wsM, 'L26');
  const bonoEspControlar = getNum(wsM, 'L27');
  const bonoEspAtar = getNum(wsM, 'L28');
  const bonoEspDesconvocar = getNum(wsM, 'L29');
  const mantenimientosActivos = getNum(wsM, 'H61');

  // Metamagia: 68 celdas referenciadas en Metamagia!T37 (Nota: Metamagia!R6 es solo el filtro visual "Ocultar Nv Inferiores")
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

  const grimorioViaSeleccionada = getStr(wsGrimVia, 'J6') || undefined;
  const grimorioViaSubvia = getStr(wsGrimVia, 'J7') || undefined;
  const grimorioViaColores = getYesNo(wsGrimVia, 'P7', true);
  const grimorioMagiaConjuro = getStr(wsGrimMag, 'C11') || undefined;

  // 8. Sheele
  const shVincRaw = getStr(wsSh, 'O5');
  const vinculada: CharacterSheet['sheele']['vinculada'] =
    shVincRaw === 'Sí (Familiar)' ? 'Sí (Familiar)' : shVincRaw === 'Sí' ? 'Sí' : 'No';
  const sheeleTipo = getStr(wsSh, 'M5') || 'Aire';
  const bonoEspStats: Record<string, number> = {};
  statKeys.forEach((st, i) => {
    const v = getNum(wsSh, `F${9 + i}`);
    if (v !== 0) bonoEspStats[st] = v;
  });
  const bonoEspRegen = getNum(wsSh, 'L16');
  const bonoEspMov = getNum(wsSh, 'L25');
  const mejorasActivas: string[] = [];
  for (const col of ['C', 'F']) {
    for (let r = 24; r <= 35; r++) {
      const mj = getStr(wsSh, `${col}${r}`);
      if (mj) mejorasActivas.push(mj);
    }
  }

  // 9. Psíquicos
  const disciplinas: string[] = [];
  for (const r of [25, 27, 29, 31, 33, 35]) {
    const d = getStr(wsPsi, `C${r}`);
    if (d && !disciplinas.includes(d)) disciplinas.push(d);
  }
  const cvPotencial = Math.max(0, Math.round(getNum(wsPsi, 'M10')));
  const cvInnatos = Math.max(0, Math.round(getNum(wsPsi, 'M13')));
  const cristalPsi = Math.max(0, getNum(wsPsi, 'J13'));
  const poderes: CharacterSheet['psiquicos']['poderes'] = [];
  for (let r = 11; r <= 63; r += 2) {
    const pn = getStr(wsPsi, `V${r}`);
    if (pn) poderes.push({ nombre: pn, cvBonus: getNum(wsPsi, `AA${r}`) });
  }
  const innatosActivos: string[] = [];
  for (let r = 17; r <= 61; r += 2) {
    const inn = getStr(wsPsi, `AD${r}`);
    if (inn) innatosActivos.push(inn);
  }
  const patronesMentales: string[] = [];
  for (let r = 114; r <= 119; r++) {
    const pm = getStr(wsPDs, `E${r}`);
    if (pm) patronesMentales.push(pm);
  }

  // 10. Elan (2 ranuras de deidad + dones)
  const elanEntradas: CharacterSheet['elan']['entradas'] = [];
  for (const [dCol, vCol] of [['C', 'G'], ['U', 'Y']] as Array<[string, string]>) {
    const deidad = getStr(wsEl, `${dCol}11`);
    if (!deidad) continue;
    const dones: string[] = [];
    for (let r = 13; r <= 24; r++) {
      const dn = getStr(wsEl, `${dCol}${r}`);
      if (dn) dones.push(dn);
    }
    elanEntradas.push({ deidad, valor: getNum(wsEl, `${vCol}11`), dones });
  }

  // 11. Notas (sin confundir la etiqueta Principal!C67='Lenguas')
  const notas: CharacterSheet['notas'] = {
    principal: historia || particularidades || '',
    poderes: '',
    pds: '',
    equipoCombate: getStr(wsC, 'C67'),
    capacidadesCombate: getStr(wsC, 'AB67'),
    ki: getStr(wsKi, 'C67'),
    misticos: getStr(wsM, 'C67'),
    sheele: '',
    psiquicos: getStr(wsPsi, 'C67'),
    personalizacion: '',
    ...(extraExcel.length > 0 ? { extraExcel } : {}),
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
      ...(aparienciaTexto ? { aparienciaTexto } : {}),
      tez,
      ojos,
      pelo,
      edad,
      region,
      claseSocial,
      aplicarRaicesCulturales,
      titulos,
      contactos,
      monedasOro: oro.num,
      monedasPlata: plata.num,
      monedasCobre: cobre.num,
      ...(oro.raw ? { monedasOroTexto: oro.raw } : {}),
      ...(plata.raw ? { monedasPlataTexto: plata.raw } : {}),
      ...(cobre.raw ? { monedasCobreTexto: cobre.raw } : {}),
      ...(joyasYOtros ? { joyasYOtros } : {}),
      retratoDataUrl,
      ...(imagenAdicionalDataUrl ? { imagenAdicionalDataUrl } : {}),
      idiomas: idiomas.length > 0 ? idiomas : ['Latín'],
      idiomasNotas,
      experienciaActual,
      expIncremental,
      ...(particularidades ? { particularidades } : {}),
      ...(personalidad ? { personalidad } : {}),
      ...(suenos ? { suenos } : {}),
      ...(historia ? { historia } : {}),
      ...(artefactos.length > 0 ? { artefactos } : {}),
      fama,
      famaAudacia,
      famaCobardia,
      famaHonorabilidad,
      famaInfamia,
      famaHabilidad,
      tipoCriatura,
      gnosis: Math.max(0, Math.round(getNum(wsP, 'AB13') || 10)),
    },
    stats,
    bonosCaractNivel,
    sinAjusteLegados,
    ajusteLegadosComoNivel,
    sinAjusteArtefactos,
    sinAjustePDs,
    nivelSobrenatural,
    criaturaConPCs,
    ventajasHabilidades,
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
    tablaSobrenaturalPsi,
    pdSecundarias,
    bonoNatSecundarias,
    habNatSecundarias,
    bonoNovelSecundarias,
    bonoEspSecundarias,
    especialidadesSecundarias,
    nombresSecundariasExtra,
    atributosSecundariasExtra,
    combate: {
      ...base.combate,
      armaduras,
      armasPersonalizadas,
      armadurasPersonalizadas,
      yelmo,
      yelmoCalidad,
      armas,
      tablasArmas,
      tablasEstilo,
      artesMarciales,
      arsMagnus,
      ...(combateArmasAdicionales.length > 0 ? { combateArmasAdicionales } : {}),
      equipoArtesMarciales,
      modATA,
      modFisico,
    },
    ki: {
      ...base.ki,
      unificacion,
      habilidadesActivas,
      nemesisActivas,
      limites,
      sellosDragon,
      espDeteccionKi,
      espOcultacionKi,
      tecnicas,
    },
    misticos: {
      ...base.misticos,
      vias,
      conjurosVia,
      ...(conjurosViaDetalle.length > 0 ? { conjurosViaDetalle } : {}),
      conjurosLibreAcceso,
      ...(conjurosActivos.length > 0 ? { conjurosActivos } : {}),
      invocaciones: invocacionesDetalle.map((x) => x.nombre).filter(Boolean),
      ...(invocacionesDetalle.length > 0 ? { invocacionesDetalle } : {}),
      teorema,
      especialidadConjurador,
      desequilibrioOfensivo,
      bonoEspConvocar,
      bonoEspControlar,
      bonoEspAtar,
      bonoEspDesconvocar,
      contenedorZeon,
      amplificadorZeon,
      mantenimientosActivos,
      metamagiaActiva,
      ...(grimorioViaSeleccionada ? { grimorioViaSeleccionada } : {}),
      ...(grimorioViaSubvia ? { grimorioViaSubvia } : {}),
      grimorioViaColores,
      ...(grimorioMagiaConjuro ? { grimorioMagiaConjuro } : {}),
    },
    sheele: {
      ...base.sheele,
      vinculada,
      tipo: sheeleTipo,
      mejorasActivas,
      bonoEspStats,
      bonoEspRegen,
      bonoEspMov,
    },
    psiquicos: {
      ...base.psiquicos,
      disciplinas,
      cvPotencial,
      cvInnatos,
      cristalPsi,
      poderes,
      innatosActivos,
      patronesMentales,
    },
    elan: {
      ...base.elan,
      entradas: elanEntradas,
    },
    inventario,
    notas,
    personalizacion,
    preferencias,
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
      nivelMagiaUsado: getNumOrNull(wsM, 'E12'),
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
