/**
 * Gestión y caché local de la plantilla `Ficha Anima v8.7.0.xlsm` para exportación
 * `.xlsm` 100 % en el navegador:
 * 1. Primero intenta cargar `/templates/Ficha_Anima_v8.7.0.xlsm` (copiada en local por
 *    `scripts/setup_template.mjs`, excluida de Git por `DEC-004`).
 * 2. Si no está disponible (ej. despliegue público sin el binario protegido), busca una
 *    copia guardada previamente por el usuario en IndexedDB (Dexie).
 * 3. Si tampoco existe, la UI solicita una única vez su copia local vacía y la persiste.
 */
import Dexie, { type Table } from 'dexie';

export const DEFAULT_TEMPLATE_URL = '/templates/Ficha_Anima_v8.7.0.xlsm';
const TEMPLATE_RECORD_ID = 'anima_v8_7_0_template';

interface StoredTemplateRecord {
  id: string;
  filename: string;
  bytes: Uint8Array;
  savedAt: string;
}

class TemplateCacheDb extends Dexie {
  templates!: Table<StoredTemplateRecord, string>;

  constructor() {
    super('AnimaXlsmTemplateCacheDB');
    this.version(1).stores({
      templates: 'id',
    });
  }
}

const templateDb = new TemplateCacheDb();

let memoryTemplate: Uint8Array | null = null;

function looksLikeXlsmZip(bytes: Uint8Array): boolean {
  return bytes.byteLength > 10000 && bytes[0] === 0x50 && bytes[1] === 0x4b;
}

export async function getCachedXlsmTemplate(): Promise<Uint8Array | null> {
  if (memoryTemplate && looksLikeXlsmZip(memoryTemplate)) return memoryTemplate;

  // 1) Intentar plantilla local servida desde public/templates/
  try {
    const resp = await fetch(DEFAULT_TEMPLATE_URL, { cache: 'no-store' });
    if (resp.ok) {
      const contentType = resp.headers.get('content-type') ?? '';
      // Evitar confundir el index.html SPA fallback con un ZIP válido
      if (!contentType.includes('text/html')) {
        const buf = new Uint8Array(await resp.arrayBuffer());
        if (looksLikeXlsmZip(buf)) {
          memoryTemplate = buf;
          return buf;
        }
      }
    }
  } catch {
    // Continuar con fallback en IndexedDB
  }

  // 2) Fallback: copia subida previamente por el usuario en IndexedDB
  try {
    const rec = await templateDb.templates.get(TEMPLATE_RECORD_ID);
    if (rec?.bytes && looksLikeXlsmZip(rec.bytes)) {
      memoryTemplate = rec.bytes;
      return rec.bytes;
    }
  } catch {
    // IndexedDB no disponible
  }

  return null;
}

export async function saveUserXlsmTemplate(
  filename: string,
  bytes: Uint8Array,
): Promise<void> {
  if (!looksLikeXlsmZip(bytes)) {
    throw new Error('El archivo seleccionado no parece ser un libro Excel (.xlsm) válido.');
  }
  memoryTemplate = bytes;
  await templateDb.templates.put({
    id: TEMPLATE_RECORD_ID,
    filename,
    bytes,
    savedAt: new Date().toISOString(),
  });
}

export async function clearUserXlsmTemplate(): Promise<void> {
  memoryTemplate = null;
  await templateDb.templates.delete(TEMPLATE_RECORD_ID);
}
