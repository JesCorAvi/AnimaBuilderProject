/**
 * Utilidades puras para contenido enriquecido Tiptap JSON (sin DOM ni React).
 * Reutilizable entre frontend, Cloudflare Worker y tests Vitest.
 */

export const MAX_NOTEBOOK_PAGE_BYTES = 100 * 1024; // 100 KB por página

export interface TiptapNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  content?: TiptapNode[];
}

export interface TiptapDoc {
  type: 'doc';
  content: TiptapNode[];
}

export const EMPTY_TIPTAP_DOC: TiptapDoc = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
};

export const EMPTY_TIPTAP_JSON = JSON.stringify(EMPTY_TIPTAP_DOC);

export function isForbiddenRichTextPayload(raw: string): boolean {
  return /data:image\//i.test(raw) || /"blob:/i.test(raw) || /\bblob:https?:/i.test(raw) || /javascript:/i.test(raw);
}

/**
 * Convierte texto plano antiguo (ej. notas previas de Handouts) a un documento Tiptap JSON válido.
 */
export function plainTextToTiptapDoc(text: string): TiptapDoc {
  const clean = (text ?? '').replace(/\r\n/g, '\n');
  if (!clean.trim()) {
    return { type: 'doc', content: [{ type: 'paragraph' }] };
  }
  const paragraphs = clean.split('\n').map((line): TiptapNode => {
    if (!line) return { type: 'paragraph' };
    return {
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    };
  });
  return { type: 'doc', content: paragraphs };
}

export function isTiptapDocObject(value: unknown): value is TiptapDoc {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (candidate.type !== 'doc') return false;
  if (candidate.content !== undefined && !Array.isArray(candidate.content)) return false;
  return true;
}

/**
 * Parsea contenido que puede venir en formato Tiptap JSON string o texto plano legado.
 */
export function parseTiptapContent(raw: string | null | undefined): TiptapDoc {
  if (!raw || !raw.trim()) {
    return { type: 'doc', content: [{ type: 'paragraph' }] };
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (isTiptapDocObject(parsed)) {
        return {
          type: 'doc',
          content: Array.isArray(parsed.content) && parsed.content.length > 0 ? parsed.content : [{ type: 'paragraph' }],
        };
      }
    } catch {
      // Fallback a texto plano
    }
  }
  return plainTextToTiptapDoc(raw);
}

/**
 * Valida estrictamente una cadena JSON de Tiptap para persistencia en D1 / IndexedDB.
 */
export function validateTiptapJsonString(
  raw: string,
): { valid: true; json: string } | { valid: false; reason: string } {
  if (typeof raw !== 'string') {
    return { valid: false, reason: 'El contenido debe ser una cadena JSON válida.' };
  }
  const byteLength = new TextEncoder().encode(raw).byteLength;
  if (byteLength > MAX_NOTEBOOK_PAGE_BYTES) {
    return {
      valid: false,
      reason: `La página supera el límite de ${Math.round(MAX_NOTEBOOK_PAGE_BYTES / 1024)} KB.`,
    };
  }
  if (isForbiddenRichTextPayload(raw)) {
    return {
      valid: false,
      reason: 'No se permiten imágenes incrustadas (data:image/, blob:) ni javascript: en el cuaderno.',
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { valid: false, reason: 'El contenido enriquecido no es JSON válido.' };
  }
  if (!isTiptapDocObject(parsed)) {
    return { valid: false, reason: 'El documento debe tener estructura Tiptap (`type: "doc"`).' };
  }
  return { valid: true, json: JSON.stringify(parsed) };
}

/**
 * Extrae texto plano legible de un documento Tiptap JSON o texto plano legado.
 */
export function extractPlainTextPreview(raw: string | null | undefined, maxLen = 160): string {
  const doc = parseTiptapContent(raw);
  const parts: string[] = [];
  const walk = (node: TiptapNode) => {
    if (typeof node.text === 'string') {
      parts.push(node.text);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child);
      if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'listItem' || node.type === 'taskItem') {
        parts.push(' ');
      }
    }
  };
  walk(doc);
  const joined = parts.join('').replace(/\s+/g, ' ').trim();
  if (joined.length <= maxLen) return joined;
  return `${joined.slice(0, maxLen).trimEnd()}…`;
}
