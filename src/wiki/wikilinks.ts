/**
 * Parser puro de Markdown editorial restringido, tokens inline (`[[slug|Etiqueta]]`,
 * `[[cat:tipo:id|Etiqueta]]`, `**negrita**`, `*cursiva*`, `` `código` ``) y cálculo
 * automático del grafo de backlinks ("Qué enlaza aquí").
 *
 * Cero HTML crudo, cero `dangerouslySetInnerHTML`, 100 % compatible con Node/Vitest y navegador.
 */
import type {
  WikiArticle,
  WikiBacklink,
  WikiBlock,
  WikiCatalogEmbedType,
  WikiInlineToken,
} from './schemas';
import { WikiCatalogEmbedTypeSchema } from './schemas';

export function slugifyHeading(text: string): string {
  const base = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base || 'seccion';
}

/**
 * Tokeniza texto inline seguro hacia `WikiInlineToken[]`.
 * Crea una instancia local de RegExp en cada llamada para permitir recursión segura
 * cuando un wikilink aparece dentro de `**negrita**` o `*cursiva*`.
 */
export function parseInlineTokens(raw: string): WikiInlineToken[] {
  const inlinePattern = /(\[\[[^[\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const tokens: WikiInlineToken[] = [];
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = inlinePattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: raw.slice(lastIndex, match.index) });
    }
    const seg = match[0];
    if (seg.startsWith('[[') && seg.endsWith(']]')) {
      const inner = seg.slice(2, -2).trim();
      const [rawTarget, ...labelParts] = inner.split('|');
      const target = rawTarget.trim();
      const explicitLabel = labelParts.join('|').trim();
      if (target.startsWith('cat:')) {
        const parts = target.split(':');
        const catalogType = parts[1] ?? '';
        const itemTarget = parts.slice(2).join(':').trim();
        tokens.push({
          kind: 'catalog_link',
          catalogType,
          target: itemTarget,
          label: explicitLabel || itemTarget,
        });
      } else {
        tokens.push({
          kind: 'wikilink',
          slug: target,
          label: explicitLabel || target.replace(/-/g, ' '),
        });
      }
    } else if (seg.startsWith('`') && seg.endsWith('`')) {
      tokens.push({ kind: 'code', value: seg.slice(1, -1) });
    } else if (seg.startsWith('**') && seg.endsWith('**')) {
      const inner = seg.slice(2, -2);
      if (inner.includes('[[')) {
        for (const sub of parseInlineTokens(inner)) {
          if (sub.kind === 'text') {
            if (sub.value) tokens.push({ kind: 'bold', value: sub.value });
          } else {
            tokens.push(sub);
          }
        }
      } else {
        tokens.push({ kind: 'bold', value: inner });
      }
    } else if (seg.startsWith('*') && seg.endsWith('*')) {
      const inner = seg.slice(1, -1);
      if (inner.includes('[[')) {
        for (const sub of parseInlineTokens(inner)) {
          if (sub.kind === 'text') {
            if (sub.value) tokens.push({ kind: 'italic', value: sub.value });
          } else {
            tokens.push(sub);
          }
        }
      } else {
        tokens.push({ kind: 'italic', value: inner });
      }
    }
    lastIndex = inlinePattern.lastIndex;
  }

  if (lastIndex < raw.length) {
    tokens.push({ kind: 'text', value: raw.slice(lastIndex) });
  }
  return tokens.length > 0 ? tokens : [{ kind: 'text', value: '' }];
}

function parseDirectiveAttrs(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  let wikiDepth = 0;

  for (let idx = 0; idx < trimmed.length; idx += 1) {
    const ch = trimmed[idx];
    const next = trimmed[idx + 1];
    if (ch === '\\' && next === '|') {
      current += '|';
      idx += 1;
      continue;
    }
    if (ch === '[' && next === '[') {
      wikiDepth += 1;
      current += '[[';
      idx += 1;
      continue;
    }
    if (ch === ']' && next === ']' && wikiDepth > 0) {
      wikiDepth -= 1;
      current += ']]';
      idx += 1;
      continue;
    }
    if (ch === '|' && wikiDepth === 0) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

export interface ParsedMarkdownBody {
  blocks: WikiBlock[];
  toc: Array<{ id: string; text: string; level: 2 | 3 | 4 }>;
  linksOut: string[];
  headingsText: string;
  bodyText: string;
}

/**
 * Convierte el cuerpo Markdown editorial de un artículo en AST JSON tipado.
 * Directivas soportadas:
 *   - `:::author-faq{id="faq-id"}:::`
 *   - `:::catalog{type="status-effects" filter="presa" title="..." limit="20"}:::`
 *   - `:::formula{label="..."}` ... `:::`
 *   - `:::callout{variant="ejemplo|aviso|regla_opcional" title="..."}` ... `:::`
 */
export function parseWikiMarkdownBody(markdown: string): ParsedMarkdownBody {
  const lines = markdown.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const blocks: WikiBlock[] = [];
  const toc: Array<{ id: string; text: string; level: 2 | 3 | 4 }> = [];
  const headingIdCounts = new Map<string, number>();

  const uniqueHeadingId = (text: string): string => {
    const base = slugifyHeading(text);
    const count = headingIdCounts.get(base) ?? 0;
    headingIdCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Separador horizontal
    if (/^---+$/.test(trimmed)) {
      blocks.push({ kind: 'separator' });
      i += 1;
      continue;
    }

    // Directiva inline de una línea: :::author-faq{...}:::, :::catalog{...}::: o :::npc-statblock{...}:::
    const singleDir = trimmed.match(/^:::(author-faq|catalog|npc-statblock)\{([^}]*)\}(?::::)?$/);
    if (singleDir) {
      const kind = singleDir[1];
      const attrs = parseDirectiveAttrs(singleDir[2]);
      if (kind === 'author-faq') {
        if (!attrs.id) {
          throw new Error(`Directiva :::author-faq sin atributo id en línea ${i + 1}`);
        }
        blocks.push({ kind: 'author_faq', faqId: attrs.id });
      } else if (kind === 'npc-statblock') {
        if (!attrs.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(attrs.id)) {
          throw new Error(`Directiva :::npc-statblock requiere un id válido en línea ${i + 1}`);
        }
        blocks.push({ kind: 'npc_statblock', statblockId: attrs.id });
      } else {
        const parsedType = WikiCatalogEmbedTypeSchema.safeParse(attrs.type);
        if (!parsedType.success) {
          throw new Error(
            `Tipo de catálogo inválido "${attrs.type ?? ''}" en directiva :::catalog línea ${i + 1}`,
          );
        }
        const limitVal = attrs.limit ? Number.parseInt(attrs.limit, 10) : undefined;
        blocks.push({
          kind: 'catalog_embed',
          embedType: parsedType.data as WikiCatalogEmbedType,
          ...(attrs.filter ? { filter: attrs.filter } : {}),
          ...(attrs.title ? { title: attrs.title } : {}),
          ...(Number.isFinite(limitVal) && (limitVal ?? 0) > 0 ? { limit: limitVal } : {}),
        });
      }
      i += 1;
      continue;
    }

    // Directiva multilínea: :::formula{...} o :::callout{...}
    const blockDir = trimmed.match(/^:::(formula|callout)\{([^}]*)\}$/);
    if (blockDir) {
      const kind = blockDir[1];
      const attrs = parseDirectiveAttrs(blockDir[2]);
      const innerLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        innerLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === ':::') {
        i += 1;
      }
      if (kind === 'formula') {
        const expression = innerLines.join('\n').trim();
        if (!expression) {
          throw new Error(`Bloque :::formula vacío cerca de la línea ${i}`);
        }
        blocks.push({
          kind: 'formula',
          ...(attrs.label ? { label: attrs.label } : {}),
          expression,
        });
      } else {
        const variant =
          attrs.variant === 'aviso' || attrs.variant === 'regla_opcional'
            ? attrs.variant
            : 'ejemplo';
        const paragraphs = innerLines
          .join('\n')
          .split(/\n{2,}/)
          .map((p) => p.replace(/\n/g, ' ').trim())
          .filter(Boolean)
          .map((p) => ({ tokens: parseInlineTokens(p) }));
        if (paragraphs.length > 0) {
          blocks.push({
            kind: 'callout',
            variant,
            ...(attrs.title ? { title: attrs.title } : {}),
            blocks: paragraphs,
          });
        }
      }
      continue;
    }

    // Bloque cercado de fórmula ```formula
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const expr = codeLines.join('\n').trim();
      if (expr) {
        blocks.push({
          kind: 'formula',
          ...(lang && lang !== 'formula' ? { label: lang } : {}),
          expression: expr,
        });
      }
      continue;
    }

    // Encabezados ## / ### / ####
    const headingMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 2 | 3 | 4;
      const text = headingMatch[2].trim();
      const id = uniqueHeadingId(text);
      blocks.push({ kind: 'heading', level, id, text });
      toc.push({ id, text, level });
      i += 1;
      continue;
    }

    // Tablas Markdown (cabecera + separador + filas)
    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headerCells = splitTableRow(trimmed).map(parseInlineTokens);
      i += 2;
      const rows: WikiInlineToken[][][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowCells = splitTableRow(lines[i]).map(parseInlineTokens);
        while (rowCells.length < headerCells.length) {
          rowCells.push([{ kind: 'text', value: '' }]);
        }
        rows.push(rowCells.slice(0, headerCells.length));
        i += 1;
      }
      blocks.push({ kind: 'table', headers: headerCells, rows });
      continue;
    }

    // Listas desordenadas (- / *) u ordenadas (1. )
    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (ulMatch || olMatch) {
      const ordered = Boolean(olMatch);
      const items: WikiInlineToken[][] = [];
      while (i < lines.length) {
        const lt = lines[i].trim();
        const m = ordered ? lt.match(/^\d+\.\s+(.+)$/) : lt.match(/^[-*]\s+(.+)$/);
        if (!m) break;
        items.push(parseInlineTokens(m[1].trim()));
        i += 1;
      }
      blocks.push({ kind: 'list', ordered, items });
      continue;
    }

    // Párrafo normal (une líneas consecutivas)
    const pLines: string[] = [];
    while (i < lines.length) {
      const lt = lines[i].trim();
      if (
        !lt ||
        /^---+$/.test(lt) ||
        /^:::(author-faq|catalog|npc-statblock|formula|callout)\{/.test(lt) ||
        /^```/.test(lt) ||
        /^#{2,4}\s+/.test(lt) ||
        /^[-*]\s+/.test(lt) ||
        /^\d+\.\s+/.test(lt) ||
        (lt.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      pLines.push(lt);
      i += 1;
    }
    const paragraphText = pLines.join(' ').trim();
    if (paragraphText) {
      blocks.push({ kind: 'paragraph', tokens: parseInlineTokens(paragraphText) });
    }
  }

  const linksOut = extractWikilinkSlugs(blocks);
  const headingsText = toc.map((t) => t.text).join(' ');
  const bodyText = extractPlainTextFromBlocks(blocks);

  return { blocks, toc, linksOut, headingsText, bodyText };
}

function collectTokenSlugs(tokens: WikiInlineToken[], out: Set<string>): void {
  for (const tok of tokens) {
    if (tok.kind === 'wikilink') {
      out.add(tok.slug);
    }
  }
}

export function extractWikilinkSlugs(blocks: WikiBlock[]): string[] {
  const out = new Set<string>();
  for (const block of blocks) {
    switch (block.kind) {
      case 'paragraph':
        collectTokenSlugs(block.tokens, out);
        break;
      case 'list':
        for (const item of block.items) collectTokenSlugs(item, out);
        break;
      case 'table':
        for (const h of block.headers) collectTokenSlugs(h, out);
        for (const row of block.rows) {
          for (const cell of row) collectTokenSlugs(cell, out);
        }
        break;
      case 'callout':
        for (const p of block.blocks) collectTokenSlugs(p.tokens, out);
        break;
      case 'heading':
      case 'formula':
      case 'author_faq':
      case 'catalog_embed':
      case 'npc_statblock':
      case 'separator':
        break;
    }
  }
  return Array.from(out);
}

function tokensToPlain(tokens: WikiInlineToken[]): string {
  return tokens
    .map((t) => {
      if (t.kind === 'wikilink' || t.kind === 'catalog_link') return t.label;
      return t.value;
    })
    .join('');
}

export function extractPlainTextFromBlocks(blocks: WikiBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    switch (block.kind) {
      case 'heading':
        parts.push(block.text);
        break;
      case 'paragraph':
        parts.push(tokensToPlain(block.tokens));
        break;
      case 'list':
        for (const item of block.items) parts.push(tokensToPlain(item));
        break;
      case 'table':
        for (const h of block.headers) parts.push(tokensToPlain(h));
        for (const row of block.rows) {
          for (const cell of row) parts.push(tokensToPlain(cell));
        }
        break;
      case 'formula':
        if (block.label) parts.push(block.label);
        parts.push(block.expression);
        break;
      case 'callout':
        if (block.title) parts.push(block.title);
        for (const p of block.blocks) parts.push(tokensToPlain(p.tokens));
        break;
      case 'author_faq':
      case 'catalog_embed':
      case 'npc_statblock':
      case 'separator':
        break;
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Construye el mapa inverso de backlinks ("Qué enlaza aquí") a partir de todos los artículos.
 */
export function computeBacklinks(
  articles: Array<
    Pick<WikiArticle, 'slug' | 'title' | 'namespace' | 'category' | 'bookTheme' | 'linksOut'>
  >,
): Record<string, WikiBacklink[]> {
  const map = new Map<string, WikiBacklink[]>();
  const validSlugs = new Set(articles.map((a) => a.slug));

  for (const src of articles) {
    const seenTargets = new Set<string>();
    for (const target of src.linksOut) {
      if (target === src.slug || !validSlugs.has(target) || seenTargets.has(target)) continue;
      seenTargets.add(target);
      const list = map.get(target) ?? [];
      list.push({
        slug: src.slug,
        title: src.title,
        namespace: src.namespace,
        category: src.category,
        bookTheme: src.bookTheme,
      });
      map.set(target, list);
    }
  }

  const out: Record<string, WikiBacklink[]> = {};
  for (const [slug, list] of map.entries()) {
    out[slug] = [...list].sort((a, b) => a.title.localeCompare(b.title, 'es'));
  }
  return out;
}
