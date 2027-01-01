/**
 * Recuperador RAG 100 % local (0 neuronas) y cliente HTTP para `POST /api/wiki-ask`.
 *
 * Flujo:
 * 1. Limpia la pregunta eliminando stopwords en español.
 * 2. Busca en `src/wiki/search.ts` los 4 mejores artículos de la Wiki.
 * 3. Expande por `backlinks` de los 2 resultados principales añadiendo hasta 2 artículos
 *    enlazados cuyos títulos, alias o resumen coincidan con términos de la pregunta.
 * 4. Carga los ≤ 6 artículos mediante el loader lazy y extrae `tldr` + ventanas relevantes
 *    respetando el presupuesto total de caracteres (~12.000).
 * 5. Envía la consulta autenticada a `/api/wiki-ask` (`credentials: 'same-origin'`).
 */
import type MiniSearch from 'minisearch';
import { normalizeWikiText } from './aliases';
import type {
  WikiArticle,
  WikiArticleSearchDoc,
  WikiBacklinksMap,
  WikiBlock,
  WikiInlineToken,
} from './schemas';
import { searchUnified, type ArticlePreviewLookup } from './search';

export const ASK_WIKI_MAX_QUESTION_CHARS = 300;
export const ASK_WIKI_TOP_RESULTS = 4;
export const ASK_WIKI_BACKLINK_SEEDS = 2;
export const ASK_WIKI_MAX_BACKLINK_EXPANSIONS = 2;
export const ASK_WIKI_MAX_SOURCES = ASK_WIKI_TOP_RESULTS + ASK_WIKI_MAX_BACKLINK_EXPANSIONS; // 6
export const ASK_WIKI_MAX_CONTEXT_CHARS = 12_000;
export const ASK_WIKI_MAX_PER_SOURCE_CHARS = 2_400;

export interface WikiAskSourcePayload {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
}

export type AskWikiResult =
  | {
      ok: true;
      answer: string;
      usedSlugs: string[];
      sources: WikiAskSourcePayload[];
    }
  | {
      ok: false;
      kind: 'unauthorized' | 'rate_limited' | 'offline' | 'no_sources' | 'validation' | 'error';
      message: string;
    };

const SPANISH_STOPWORDS = new Set<string>([
  'a', 'aca', 'ahi', 'al', 'algo', 'alguien', 'algun', 'alguna', 'algunas', 'alguno', 'algunos',
  'alla', 'alli', 'ante', 'antes', 'aquel', 'aquella', 'aquellas', 'aquello', 'aquellos', 'aqui',
  'asi', 'aun', 'aunque', 'bajo', 'bien', 'cada', 'casi', 'como', 'con', 'conmigo', 'contigo',
  'contra', 'cual', 'cuales', 'cuando', 'cuanta', 'cuantas', 'cuanto', 'cuantos', 'de', 'del',
  'demas', 'desde', 'donde', 'durante', 'e', 'el', 'ella', 'ellas', 'ello', 'ellos', 'en',
  'encima', 'entonces', 'entre', 'era', 'erais', 'eran', 'eras', 'eres', 'es', 'esa', 'esas',
  'ese', 'eso', 'esos', 'esta', 'estaba', 'estabais', 'estaban', 'estabas', 'estad', 'estada',
  'estamos', 'estan', 'estar', 'estas', 'este', 'esto', 'estos', 'estoy', 'fue', 'fueron', 'fui',
  'fuimos', 'funciona', 'funcionan', 'ha', 'habeis', 'habia', 'habian', 'habido', 'habra',
  'hace', 'hacen', 'hacer', 'hacia', 'han', 'has', 'hasta', 'hay', 'he', 'hemos', 'hizo', 'iba',
  'la', 'las', 'le', 'les', 'llamaba', 'llamaban', 'llama', 'llaman', 'llamar', 'lo', 'los',
  'mas', 'me', 'mediante', 'mi', 'mientras', 'mis', 'misma', 'mismas', 'mismo', 'mismos', 'muy',
  'nada', 'ni', 'ningun', 'ninguna', 'ninguno', 'no', 'nombre', 'nombres', 'nos', 'nosotros',
  'nuestra', 'nuestras', 'nuestro', 'nuestros', 'nunca', 'o', 'os', 'otra', 'otras', 'otro',
  'otros', 'para', 'parte', 'pero', 'poco', 'puede', 'pueden', 'puedo', 'pues', 'que', 'quien',
  'quienes', 'quizas', 'se', 'segun', 'ser', 'sera', 'seran', 'si', 'sido', 'siempre', 'sin',
  'sino', 'sobre', 'solo', 'somos', 'son', 'soy', 'su', 'sus', 'suya', 'suyas', 'suyo', 'suyos',
  'tal', 'tambien', 'tampoco', 'tan', 'tanto', 'te', 'tendra', 'tendran', 'tenemos', 'tener',
  'tengo', 'tenia', 'tenian', 'ti', 'tiene', 'tienen', 'tipo', 'toda', 'todas', 'todavia', 'todo',
  'todos', 'tu', 'tus', 'tuya', 'tuyas', 'tuyo', 'tuyos', 'u', 'un', 'una', 'unas', 'uno', 'unos',
  'usted', 'ustedes', 'va', 'vais', 'vamos', 'van', 'varias', 'varios', 'veces', 'vez', 'vos',
  'vosotros', 'vuestra', 'vuestras', 'vuestro', 'vuestros', 'y', 'ya', 'yo',
  'dice', 'dicen', 'dime', 'puedes', 'decir', 'explica', 'explicame', 'cualquiera', 'acerca',
]);

/**
 * Extrae palabras clave únicas y normalizadas (sin tildes ni stopwords).
 * Conserva siglas clave de 2 letras de Anima (TA, HA, HD, PV, Ki, CM, RM, RF…).
 */
export function extractQuestionKeywords(question: string): string[] {
  const norm = normalizeWikiText(question);
  if (!norm) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const tok of norm.split(' ')) {
    if (!tok || tok.length < 2) continue;
    if (SPANISH_STOPWORDS.has(tok)) continue;
    if (!seen.has(tok)) {
      seen.add(tok);
      out.push(tok);
    }
  }
  return out;
}

export interface CandidateSelectionParams {
  question: string;
  articleIndex: MiniSearch<WikiArticleSearchDoc>;
  loreArticleIndex?: MiniSearch<WikiArticleSearchDoc> | null;
  articlePreviews: Record<string, ArticlePreviewLookup>;
  backlinksMap: WikiBacklinksMap;
  topLimit?: number;
  backlinkSeeds?: number;
  maxBacklinkExpansions?: number;
}

function tokenMatchesText(term: string, normalizedText: string, words: Set<string>): boolean {
  if (!term) return false;
  if (words.has(term)) return true;
  if (term.length >= 5) {
    // Coincidencia por raíz simple (ej. "guardaespalda"/"guardaespaldas", "espada"/"espadas")
    const stem = term.endsWith('es') && term.length > 6 ? term.slice(0, -2) : term.endsWith('s') ? term.slice(0, -1) : term;
    if (stem.length >= 4 && normalizedText.includes(stem)) return true;
  }
  return false;
}

/**
 * Selecciona hasta 4 artículos principales vía `searchUnified` y expande con hasta 2
 * artículos procedentes de los `backlinks` de los 2 resultados principales cuando sus
 * títulos, alias o resumen coincidan con términos de la pregunta.
 */
export function selectCandidateSlugsWithBacklinks(params: CandidateSelectionParams): string[] {
  const {
    question,
    articleIndex,
    loreArticleIndex,
    articlePreviews,
    backlinksMap,
    topLimit = ASK_WIKI_TOP_RESULTS,
    backlinkSeeds = ASK_WIKI_BACKLINK_SEEDS,
    maxBacklinkExpansions = ASK_WIKI_MAX_BACKLINK_EXPANSIONS,
  } = params;

  const keywords = extractQuestionKeywords(question);
  const cleanedQuery = keywords.length > 0 ? keywords.join(' ') : question.trim();
  if (!cleanedQuery) return [];

  const { results } = searchUnified({
    query: cleanedQuery,
    scope: 'todo',
    facet: 'todas',
    articleIndex,
    loreArticleIndex,
    articlePreviews,
    catalogIndex: null,
    catalogById: new Map(),
    allCatalogItems: [],
    limit: Math.max(topLimit + 6, 10),
  });

  const wikiSlugs: string[] = [];
  for (const r of results) {
    if (r.source === 'wiki' && r.articleSlug && !wikiSlugs.includes(r.articleSlug)) {
      wikiSlugs.push(r.articleSlug);
      if (wikiSlugs.length >= topLimit) break;
    }
  }

  if (wikiSlugs.length === 0 || keywords.length === 0 || maxBacklinkExpansions <= 0) {
    return wikiSlugs;
  }

  const chosenSet = new Set(wikiSlugs);
  const seedSlugs = wikiSlugs.slice(0, backlinkSeeds);

  // Términos presentes en el título del primer/segundo resultado (para priorizar términos secundarios como "guardaespaldas")
  const seedTitleWords = new Set<string>();
  for (const seed of seedSlugs) {
    const pv = articlePreviews[seed];
    if (!pv) continue;
    for (const w of normalizeWikiText(`${pv.title} ${pv.aliases.join(' ')}`).split(' ')) {
      if (w.length >= 2) seedTitleWords.add(w);
    }
  }

  const candidateScores = new Map<string, { score: number; title: string }>();

  for (const seed of seedSlugs) {
    const links = backlinksMap[seed] ?? [];
    for (const bl of links) {
      if (chosenSet.has(bl.slug)) continue;
      const pv = articlePreviews[bl.slug];
      if (!pv) continue;

      const normTitle = normalizeWikiText(`${pv.title} ${pv.aliases.join(' ')}`);
      const normTldr = normalizeWikiText(pv.tldr);
      const titleWords = new Set(normTitle.split(' ').filter(Boolean));
      const tldrWords = new Set(normTldr.split(' ').filter(Boolean));

      let score = 0;
      for (const kw of keywords) {
        const isSecondaryTerm = !seedTitleWords.has(kw);
        const weight = isSecondaryTerm ? 3 : 1;
        if (tokenMatchesText(kw, normTitle, titleWords)) {
          score += 3 * weight;
        } else if (tokenMatchesText(kw, normTldr, tldrWords)) {
          score += 1.5 * weight;
        }
      }

      if (score > 0) {
        const prev = candidateScores.get(bl.slug);
        if (!prev || score > prev.score) {
          candidateScores.set(bl.slug, { score, title: pv.title });
        }
      }
    }
  }

  const extras = Array.from(candidateScores.entries())
    .sort((a, b) => b[1].score - a[1].score || a[1].title.localeCompare(b[1].title, 'es'))
    .slice(0, maxBacklinkExpansions)
    .map(([slug]) => slug);

  return [...wikiSlugs, ...extras];
}

function tokensToPlain(tokens: WikiInlineToken[]): string {
  return tokens
    .map((t) => {
      if (t.kind === 'wikilink' || t.kind === 'catalog_link') return t.label;
      return t.value;
    })
    .join('');
}

function articleToSegments(article: WikiArticle): string[] {
  const segments: string[] = [];
  let pendingHeading = '';

  const pushSegment = (text: string) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (pendingHeading) {
      segments.push(`${pendingHeading}: ${clean}`);
      pendingHeading = '';
    } else {
      segments.push(clean);
    }
  };

  for (const block of article.blocks as WikiBlock[]) {
    switch (block.kind) {
      case 'heading':
        pendingHeading = block.text.trim();
        break;
      case 'paragraph':
        pushSegment(tokensToPlain(block.tokens));
        break;
      case 'list': {
        for (const item of block.items) {
          pushSegment(`• ${tokensToPlain(item)}`);
        }
        break;
      }
      case 'table': {
        const headers = block.headers.map((h) => tokensToPlain(h).trim());
        for (const row of block.rows) {
          const line = row
            .map((cell, idx) => {
              const val = tokensToPlain(cell).trim();
              const hdr = headers[idx];
              return hdr ? `${hdr}: ${val}` : val;
            })
            .filter(Boolean)
            .join(' | ');
          pushSegment(line);
        }
        break;
      }
      case 'formula':
        pushSegment(`${block.label ? `${block.label}: ` : ''}${block.expression}`);
        break;
      case 'callout': {
        const body = block.blocks.map((p) => tokensToPlain(p.tokens)).join(' ');
        pushSegment(`${block.title ? `${block.title}: ` : ''}${body}`);
        break;
      }
      case 'author_faq':
      case 'catalog_embed':
      case 'npc_statblock':
      case 'separator':
        break;
    }
  }

  for (const faq of article.authorFaqs) {
    pushSegment(`FAQ Autor (${faq.question}): ${faq.summary}`);
  }

  return segments;
}

function truncateCleanly(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  if (maxChars <= 1) return text.slice(0, maxChars);
  const slice = text.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace >= Math.floor(maxChars * 0.65) ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

/**
 * Extrae el fragmento más relevante de un artículo (`tldr` + bloques/oraciones donde
 * coinciden las palabras clave de la pregunta), respetando `maxChars`.
 */
export function extractRelevantExcerpt(
  article: WikiArticle,
  keywords: string[],
  maxChars = ASK_WIKI_MAX_PER_SOURCE_CHARS,
): string {
  const parts: string[] = [];
  let currentLen = 0;

  const appendPart = (text: string): boolean => {
    const clean = text.trim();
    if (!clean) return true;
    const sep = parts.length > 0 ? '\n' : '';
    const needed = sep.length + clean.length;
    if (currentLen + needed <= maxChars) {
      parts.push(clean);
      currentLen += needed;
      return true;
    }
    const available = maxChars - currentLen - sep.length;
    if (available >= 80) {
      parts.push(truncateCleanly(clean, available));
      currentLen = maxChars;
    }
    return false;
  };

  if (article.tldr.trim()) {
    appendPart(article.tldr);
  }
  if (article.tldrSteps.length > 0 && currentLen < maxChars - 100) {
    appendPart(`Pasos: ${article.tldrSteps.join(' ')}`);
  }

  const segments = articleToSegments(article);
  if (segments.length > 0 && currentLen < maxChars - 80) {
    const normTldr = normalizeWikiText(article.tldr);
    const scored = segments.map((seg, idx) => {
      const normSeg = normalizeWikiText(seg);
      const words = new Set(normSeg.split(' ').filter(Boolean));
      let distinctHits = 0;
      let totalHits = 0;
      for (const kw of keywords) {
        if (tokenMatchesText(kw, normSeg, words)) {
          distinctHits += 1;
          // Peso extra por términos específicos largos
          totalHits += kw.length >= 6 ? 2 : 1;
        }
      }
      const isDuplicateOfTldr = normTldr.length > 20 && normSeg === normTldr;
      return {
        idx,
        text: seg,
        score: isDuplicateOfTldr ? -1 : distinctHits * 5 + totalHits,
      };
    });

    const ranked = scored
      .filter((s) => s.score >= 0)
      .sort((a, b) => b.score - a.score || a.idx - b.idx);

    const selected: Array<{ idx: number; text: string }> = [];
    let budget = maxChars - currentLen - 2;

    // Primero los bloques con coincidencias de palabras clave; si sobra espacio, contexto inicial
    for (const item of ranked) {
      if (budget < 80) break;
      const chunkText = item.text.length > 620 ? truncateCleanly(item.text, Math.min(620, budget)) : item.text;
      if (chunkText.length + 1 <= budget) {
        selected.push({ idx: item.idx, text: chunkText });
        budget -= chunkText.length + 1;
      } else if (item.score > 0 && budget >= 120) {
        selected.push({ idx: item.idx, text: truncateCleanly(item.text, budget) });
        budget = 0;
      }
    }

    selected.sort((a, b) => a.idx - b.idx);
    for (const item of selected) {
      if (!appendPart(item.text)) break;
    }
  }

  return truncateCleanly(parts.join('\n'), maxChars);
}

/**
 * Recorta los extractos de las fuentes para garantizar que la suma total de caracteres
 * no supere `maxTotalChars` (por defecto 12.000).
 */
export function trimSourcesToBudget(
  sources: WikiAskSourcePayload[],
  maxTotalChars = ASK_WIKI_MAX_CONTEXT_CHARS,
): WikiAskSourcePayload[] {
  const capped = sources.slice(0, ASK_WIKI_MAX_SOURCES);
  const total = capped.reduce((sum, s) => sum + s.excerpt.length, 0);
  if (total <= maxTotalChars) return capped;

  let used = 0;
  const out: WikiAskSourcePayload[] = [];
  for (let i = 0; i < capped.length; i += 1) {
    const src = capped[i];
    const remainingSources = capped.length - i;
    const remainingBudget = maxTotalChars - used;
    if (remainingBudget <= 0) break;

    const fairShare = Math.max(120, Math.floor(remainingBudget / remainingSources));
    const allowed = Math.min(src.excerpt.length, fairShare, remainingBudget);
    const trimmed = truncateCleanly(src.excerpt, allowed);
    if (trimmed) {
      out.push({ ...src, excerpt: trimmed });
      used += trimmed.length;
    }
  }
  return out;
}

/**
 * Ejecuta el pipeline completo: recuperación local en navegador + llamada autenticada
 * a `POST /api/wiki-ask`. Nunca registra `console.error` si el endpoint no existe.
 */
export async function askWikiQuestion(
  rawQuestion: string,
  options?: { signal?: AbortSignal },
): Promise<AskWikiResult> {
  const question = rawQuestion.trim();
  if (question.length < 2) {
    return {
      ok: false,
      kind: 'validation',
      message: 'Escribe una pregunta un poco más concreta.',
    };
  }
  if (question.length > ASK_WIKI_MAX_QUESTION_CHARS) {
    return {
      ok: false,
      kind: 'validation',
      message: `La pregunta no puede superar los ${ASK_WIKI_MAX_QUESTION_CHARS} caracteres.`,
    };
  }

  const {
    loadWikiArticle,
    loadWikiBacklinks,
    loadWikiManifest,
    loadWikiSearchIndexLore,
    loadWikiSearchIndexReglas,
  } = await import('@/data/wiki/generated/loader');

  const [manifest, backlinksMap, reglasIndex, loreIndex] = await Promise.all([
    loadWikiManifest(),
    loadWikiBacklinks(),
    loadWikiSearchIndexReglas(),
    loadWikiSearchIndexLore(),
  ]);

  const keywords = extractQuestionKeywords(question);
  const candidateSlugs = selectCandidateSlugsWithBacklinks({
    question,
    articleIndex: reglasIndex,
    loreArticleIndex: loreIndex,
    articlePreviews: manifest.previews,
    backlinksMap,
  });

  if (candidateSlugs.length === 0) {
    return {
      ok: false,
      kind: 'no_sources',
      message: 'No he encontrado artículos en la Wiki relacionados con esa pregunta.',
    };
  }

  const loadedArticles = await Promise.all(candidateSlugs.map((slug) => loadWikiArticle(slug)));
  const rawSources: WikiAskSourcePayload[] = [];
  const perSourceBudget = Math.min(
    ASK_WIKI_MAX_PER_SOURCE_CHARS,
    Math.floor(ASK_WIKI_MAX_CONTEXT_CHARS / Math.max(1, candidateSlugs.length)) + 400,
  );

  for (const art of loadedArticles) {
    if (!art) continue;
    const excerpt = extractRelevantExcerpt(art, keywords, perSourceBudget);
    if (!excerpt) continue;
    rawSources.push({
      slug: art.slug,
      title: art.title,
      category: art.category,
      excerpt,
    });
  }

  const sources = trimSourcesToBudget(rawSources, ASK_WIKI_MAX_CONTEXT_CHARS);
  if (sources.length === 0) {
    return {
      ok: false,
      kind: 'no_sources',
      message: 'No he podido extraer contenido útil de los artículos encontrados.',
    };
  }

  let res: Response;
  try {
    res = await fetch('/api/wiki-ask', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ question, sources }),
      signal: options?.signal,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      ok: false,
      kind: 'offline',
      message:
        'El asistente IA no está disponible sin conexión o fuera de Cloudflare Workers.',
    };
  }

  const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      kind: 'offline',
      message:
        'El asistente IA no está disponible en este entorno (requiere el Worker de Cloudflare activo).',
    };
  }

  let data: { answer?: string; usedSlugs?: string[]; error?: string } | null = null;
  try {
    data = (await res.json()) as { answer?: string; usedSlugs?: string[]; error?: string };
  } catch {
    return {
      ok: false,
      kind: 'offline',
      message: 'No se pudo leer la respuesta del asistente IA en este entorno.',
    };
  }

  if (res.status === 401) {
    return {
      ok: false,
      kind: 'unauthorized',
      message: data?.error ?? 'Tu sesión ha caducado. Inicia sesión de nuevo para usar el asistente.',
    };
  }

  if (res.status === 429) {
    return {
      ok: false,
      kind: 'rate_limited',
      message:
        data?.error ??
        'Has alcanzado el límite de consultas por ahora. Espera un poco antes de volver a preguntar.',
    };
  }

  if (res.status === 404) {
    return {
      ok: false,
      kind: 'offline',
      message:
        'El asistente IA no está disponible en este despliegue (solo funciona con Cloudflare Workers).',
    };
  }

  if (!res.ok || !data?.answer) {
    return {
      ok: false,
      kind: 'error',
      message:
        data?.error ?? 'El asistente de la Wiki no pudo responder ahora mismo. Inténtalo de nuevo.',
    };
  }

  return {
    ok: true,
    answer: data.answer,
    usedSlugs: Array.isArray(data.usedSlugs) ? data.usedSlugs : [],
    sources,
  };
}
