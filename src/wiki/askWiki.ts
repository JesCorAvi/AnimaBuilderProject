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
import { STATUS_EFFECT_DEFS } from '@/engine/statusEffects';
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
export const ASK_WIKI_MAX_PER_SOURCE_CHARS = 3_200;
export const ASK_WIKI_MAX_HISTORY_MESSAGES = 6;
export const ASK_WIKI_MAX_HISTORY_MESSAGE_CHARS = 800;
export const ASK_WIKI_MAX_HISTORY_TOTAL_CHARS = 3_000;
export const ASK_WIKI_MAX_PREVIOUS_SLUGS = 2;

export interface WikiAskHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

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

const REFERENTIAL_FOLLOWUP_TERMS = new Set<string>([
  'el', 'ella', 'ellos', 'ellas', 'su', 'sus', 'eso', 'esa', 'ese', 'esos', 'esas',
  'esto', 'esta', 'este', 'estos', 'estas', 'tambien', 'mas', 'otro', 'otra', 'otros',
  'arma', 'armas', 'espada', 'nivel', 'origen', 'nacion', 'pais', 'ciudad', 'raza',
  'clase', 'edad', 'poder', 'poderes', 'tecnica', 'tecnicas', 'estilo', 'padre', 'madre',
  'hermano', 'hermana', 'maestro', 'discipulo', 'guardaespaldas', 'afiliacion',
  'usa', 'utiliza', 'lleva', 'tiene', 'nacio', 'vive', 'murio', 'pertenece', 'trabaja',
]);

/**
 * Detecta si una nueva pregunta es una repregunta corta o referencial que depende
 * del turno anterior (0 neuronas).
 */
export function isReferentialFollowUp(question: string, keywords: string[]): boolean {
  if (keywords.length <= 3) return true;
  const rawTokens = normalizeWikiText(question).split(' ').filter(Boolean);
  return rawTokens.some((tok) => REFERENTIAL_FOLLOWUP_TERMS.has(tok));
}

/**
 * Prepara el historial conversacional para enviarlo al Worker:
 * últimos 6 mensajes, máx. 800 chars c/u y presupuesto total ≤ 3.000 chars.
 */
export function trimHistoryForRequest(
  history: WikiAskHistoryMessage[] | undefined,
): WikiAskHistoryMessage[] {
  if (!history || history.length === 0) return [];
  const recent = history.slice(-ASK_WIKI_MAX_HISTORY_MESSAGES);
  const kept: WikiAskHistoryMessage[] = [];
  let used = 0;

  for (let i = recent.length - 1; i >= 0; i -= 1) {
    const item = recent[i];
    const clean = item.content.trim();
    if (!clean) continue;
    const perMsg =
      clean.length <= ASK_WIKI_MAX_HISTORY_MESSAGE_CHARS
        ? clean
        : truncateCleanly(clean, ASK_WIKI_MAX_HISTORY_MESSAGE_CHARS);
    const remaining = ASK_WIKI_MAX_HISTORY_TOTAL_CHARS - used;
    if (remaining <= 0) break;
    const finalText = perMsg.length <= remaining ? perMsg : truncateCleanly(perMsg, remaining);
    if (finalText) {
      kept.unshift({ role: item.role, content: finalText });
      used += finalText.length;
    }
  }
  return kept;
}

export interface CandidateSelectionParams {
  question: string;
  articleIndex: MiniSearch<WikiArticleSearchDoc>;
  loreArticleIndex?: MiniSearch<WikiArticleSearchDoc> | null;
  articlePreviews: Record<string, ArticlePreviewLookup>;
  backlinksMap: WikiBacklinksMap;
  history?: WikiAskHistoryMessage[];
  previousSlugs?: string[];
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

const MECHANICAL_SIGNAL_TERMS = new Set<string>([
  'penalizador', 'penalizadores', 'bono', 'bonos', 'regla', 'reglas',
  'esquiva', 'esquivar', 'parada', 'parar', 'tirada', 'tiradas',
  'dificultad', 'coste', 'pd', 'pds', 'pc', 'pcs', 'ta', 'ha', 'hp',
  'he', 'hd', 'cm', 'turno', 'iniciativa', 'presa', 'apresado',
  'derribado', 'cordura', 'shock', 'ventaja', 'ventajas',
  'desventaja', 'desventajas', 'ataque', 'defensa', 'defiendo',
  'iguales', 'lucho', 'escudo', 'escudos',
]);

function hasTitleOrAliasMatch(pv: ArticlePreviewLookup, terms: string[]): boolean {
  const normTitle = normalizeWikiText(`${pv.title} ${pv.aliases.join(' ')}`);
  const titleWords = normTitle.split(' ').filter(Boolean);
  for (const term of terms) {
    if (term.length < 3) continue;
    if (titleWords.some((w) => w === term || (term.length >= 4 && w.startsWith(term)))) {
      return true;
    }
  }
  return false;
}

/**
 * Selecciona hasta 4 artículos principales vía `searchUnified` (reforzando la búsqueda con
 * títulos de `previousSlugs` o la última pregunta en repreguntas cortas/referenciales),
 * conserva hasta 2 artículos de `previousSlugs` y expande sus `backlinks` + los de los
 * resultados principales hasta el tope total de 6 fuentes.
 */
export function selectCandidateSlugsWithBacklinks(params: CandidateSelectionParams): string[] {
  const {
    question,
    articleIndex,
    loreArticleIndex,
    articlePreviews,
    backlinksMap,
    history,
    previousSlugs,
    topLimit = ASK_WIKI_TOP_RESULTS,
    backlinkSeeds = ASK_WIKI_BACKLINK_SEEDS,
    maxBacklinkExpansions = ASK_WIKI_MAX_BACKLINK_EXPANSIONS,
  } = params;

  const keywords = extractQuestionKeywords(question);
  const validPrevSlugs = (previousSlugs ?? [])
    .filter((slug, idx, arr) => Boolean(articlePreviews[slug]) && arr.indexOf(slug) === idx)
    .slice(0, ASK_WIKI_MAX_PREVIOUS_SLUGS);

  const hasContext = validPrevSlugs.length > 0 || Boolean(history?.some((m) => m.role === 'user'));
  const followUp = hasContext && isReferentialFollowUp(question, keywords);

  // Términos de contexto (títulos de previousSlugs o palabras clave de la última pregunta de usuario)
  const contextKeywords: string[] = [];
  if (followUp) {
    for (const prevSlug of validPrevSlugs) {
      const pv = articlePreviews[prevSlug];
      if (!pv) continue;
      for (const kw of extractQuestionKeywords(pv.title)) {
        if (!contextKeywords.includes(kw) && !keywords.includes(kw)) {
          contextKeywords.push(kw);
        }
      }
    }
    if (contextKeywords.length === 0 && history && history.length > 0) {
      for (let i = history.length - 1; i >= 0; i -= 1) {
        if (history[i].role === 'user') {
          for (const kw of extractQuestionKeywords(history[i].content)) {
            if (!contextKeywords.includes(kw) && !keywords.includes(kw)) {
              contextKeywords.push(kw);
            }
          }
          break;
        }
      }
    }
  }

  const combinedKeywords = [...keywords, ...contextKeywords];
  const cleanedQuery =
    combinedKeywords.length > 0 ? combinedKeywords.join(' ') : question.trim();
  if (!cleanedQuery) return validPrevSlugs.slice(0, ASK_WIKI_MAX_SOURCES);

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
    limit: Math.max(topLimit + 6, 12),
  });

  // Ranking RAG complementario por término (0 neuronas): evita que la expansión de alias de
  // palabras genéricas ("esquiva" -> "he", "penalizador" -> "miedo") entierre términos raros y
  // decisivos como "apresado" -> `presa` o nombres propios de lore.
  const hasMechanicalSignal = combinedKeywords.some((kw) => MECHANICAL_SIGNAL_TERMS.has(kw));
  const perTermScores = new Map<string, number>();
  const exactTermCounts = new Map<string, number>();
  const activeIndices: Array<MiniSearch<WikiArticleSearchDoc>> = [articleIndex];
  if (loreArticleIndex && loreArticleIndex !== articleIndex) {
    activeIndices.push(loreArticleIndex);
  }
  const scoredTerms = combinedKeywords.filter((kw) => kw.length >= 3).slice(0, 8);
  for (const term of scoredTerms) {
    const isContextTerm = contextKeywords.includes(term);
    const termHits = new Map<string, number>();
    let usedFuzzyFallback = false;

    // 1) Pasada exacta/prefijo (sin fuzzy): evita que "apresado" o "penalizador"
    //    se mezclen con "analizador" / "apresurado" / erratas en 30 artículos de lore.
    for (const idx of activeIndices) {
      const hits = idx.search(term, {
        fuzzy: 0,
        prefix: term.length >= 4,
        combineWith: 'AND',
      });
      for (const hit of hits.slice(0, 12)) {
        const slug = String(hit.slug ?? hit.id);
        const pv = articlePreviews[slug];
        if (!pv) continue;
        const nsBoost =
          pv.namespace === 'reglas'
            ? hasMechanicalSignal
              ? 1.55
              : 1.2
            : 1.0;
        const val = hit.score * nsBoost;
        const prev = termHits.get(slug) ?? 0;
        if (val > prev) termHits.set(slug, val);
      }
    }

    // 2) Fallback fuzzy suave solo si no hubo coincidencias exactas
    if (termHits.size === 0 && term.length >= 5) {
      usedFuzzyFallback = true;
      for (const idx of activeIndices) {
        const hits = idx.search(term, {
          fuzzy: 0.2,
          prefix: true,
          combineWith: 'AND',
        });
        for (const hit of hits.slice(0, 6)) {
          const slug = String(hit.slug ?? hit.id);
          const pv = articlePreviews[slug];
          if (!pv) continue;
          const nsBoost =
            pv.namespace === 'reglas'
              ? hasMechanicalSignal
                ? 1.55
                : 1.2
              : 1.0;
          const val = hit.score * nsBoost;
          const prev = termHits.get(slug) ?? 0;
          if (val > prev) termHits.set(slug, val);
        }
      }
    }

    if (termHits.size === 0) continue;
    // Peso IDF: un término exacto que aparece en 1-4 artículos pesa mucho más que uno en 20+
    const matchQuality = usedFuzzyFallback ? 0.25 : 1.0;
    const idfWeight =
      Math.log(1 + 20 / termHits.size) * (isContextTerm ? 0.75 : 1) * matchQuality;
    const rankedHits = Array.from(termHits.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    const maxHitScore = rankedHits[0]?.[1] || 1;
    for (const [slug, rawScore] of rankedHits) {
      const normScore = rawScore / maxHitScore;
      perTermScores.set(slug, (perTermScores.get(slug) ?? 0) + normScore * idfWeight * 10);
      if (!usedFuzzyFallback) {
        exactTermCounts.set(slug, (exactTermCounts.get(slug) ?? 0) + 1);
      }
    }
  }

  // Fusión ponderada + bono por cobertura multitérmino + protección segura contra falsos hits de Lore:
  // Si hay señal mecánica clara y un artículo de `lore` NO coincide en su título ni alias,
  // se atenúa para que un único término raro en prosa de lore (p. ej. "apresado" en "El Albatros")
  // no desplace a los artículos de reglas que coinciden en varios términos.
  const fusedScores = new Map<string, number>();
  for (const [slug, score] of perTermScores.entries()) {
    fusedScores.set(slug, score);
  }
  const maxUnified = results[0]?.score || 1;
  for (let i = 0; i < results.length; i += 1) {
    const r = results[i];
    if (r.source !== 'wiki' || !r.articleSlug) continue;
    const normUni = (r.score / maxUnified) * 6;
    fusedScores.set(r.articleSlug, (fusedScores.get(r.articleSlug) ?? 0) + normUni);
  }

  for (const [slug, baseScore] of fusedScores.entries()) {
    const pv = articlePreviews[slug];
    if (!pv) continue;
    const exactCount = exactTermCounts.get(slug) ?? 0;
    const titleMatched = hasTitleOrAliasMatch(pv, combinedKeywords);

    let adjusted = baseScore;
    // Cobertura multitérmino: recompensa clara por coincidir con >= 2 términos exactos
    if (exactCount >= 2) {
      adjusted += (exactCount - 1) * 14;
    }
    // Bono suave cuando el propio título o alias coincide con la pregunta (sin dejar que una
    // palabra genérica como "regla"/"esquiva" tape una coincidencia rara y exacta como "apresado")
    if (titleMatched) {
      adjusted *= 1.12;
    }
    // Atenuar falsos hits de cuerpo en Lore solo ante señal mecánica clara y sin match en título/alias
    if (hasMechanicalSignal && pv.namespace === 'lore' && !titleMatched) {
      adjusted *= exactCount <= 1 ? 0.35 : 0.65;
    }
    // Refuerzo suave a reglas cuando hay señal mecánica clara
    if (hasMechanicalSignal && pv.namespace === 'reglas') {
      adjusted *= 1.35;
    }
    fusedScores.set(slug, adjusted);
  }
  const rankedSlugs = Array.from(fusedScores.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([slug]) => slug);

  // Conserva hasta 2 artículos de previousSlugs (priorizados en repreguntas) y añade nuevos resultados
  const wikiSlugs: string[] = [];
  if (followUp) {
    for (const prevSlug of validPrevSlugs) {
      if (!wikiSlugs.includes(prevSlug)) wikiSlugs.push(prevSlug);
    }
  }

  const maxPrimary = followUp
    ? Math.max(topLimit, Math.min(ASK_WIKI_MAX_SOURCES, validPrevSlugs.length + 2))
    : topLimit;

  for (const slug of rankedSlugs) {
    if (!wikiSlugs.includes(slug)) {
      wikiSlugs.push(slug);
      if (wikiSlugs.length >= maxPrimary) break;
    }
  }

  // Si no era repregunta referencial pero aún caben previousSlugs y hay sitio, no exceder 6
  if (!followUp && validPrevSlugs.length > 0) {
    for (const prevSlug of validPrevSlugs) {
      if (!wikiSlugs.includes(prevSlug) && wikiSlugs.length < ASK_WIKI_MAX_SOURCES) {
        wikiSlugs.push(prevSlug);
      }
    }
  }

  const cappedPrimary = wikiSlugs.slice(0, ASK_WIKI_MAX_SOURCES);
  const remainingSlots = ASK_WIKI_MAX_SOURCES - cappedPrimary.length;
  if (
    cappedPrimary.length === 0 ||
    keywords.length === 0 ||
    maxBacklinkExpansions <= 0 ||
    remainingSlots <= 0
  ) {
    return cappedPrimary;
  }

  const chosenSet = new Set(cappedPrimary);
  const seedSlugs = Array.from(
    new Set([...validPrevSlugs, ...cappedPrimary.slice(0, backlinkSeeds)]),
  );

  // Términos presentes en el título de los artículos semilla (prioriza términos secundarios como "guardaespaldas", "arma", "espada")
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

  const extrasLimit = Math.min(maxBacklinkExpansions, remainingSlots);
  const extras = Array.from(candidateScores.entries())
    .sort((a, b) => b[1].score - a[1].score || a[1].title.localeCompare(b[1].title, 'es'))
    .slice(0, extrasLimit)
    .map(([slug]) => slug);

  return [...cappedPrimary, ...extras].slice(0, ASK_WIKI_MAX_SOURCES);
}

function tokensToPlain(tokens: WikiInlineToken[]): string {
  return tokens
    .map((t) => {
      if (t.kind === 'wikilink' || t.kind === 'catalog_link') return t.label;
      return t.value;
    })
    .join('');
}

function formatSignedMod(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

function matchesWordFilter(text: string, fNorm: string): boolean {
  if (!fNorm) return true;
  const escaped = fNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(normalizeWikiText(text));
}

function expandStatusEffectsEmbed(filter?: string, limit = 30): string[] {
  const fNorm = normalizeWikiText(filter ?? '');
  const rows = STATUS_EFFECT_DEFS.filter(
    (e) =>
      !fNorm ||
      matchesWordFilter(e.id.replace(/_/g, ' '), fNorm) ||
      matchesWordFilter(e.nombre, fNorm) ||
      matchesWordFilter(e.categoria, fNorm),
  ).slice(0, limit);

  return rows.map((eff) => {
    const flags = [
      eff.afectaProyeccion ? 'afecta Proy.' : 'no afecta Proy.',
      eff.impideAccionesActivas ? 'impide acc. activas' : '',
    ]
      .filter(Boolean)
      .join(', ');
    return `${eff.nombre} (${eff.categoria}): HA (Ataque) ${formatSignedMod(eff.ataque)}, HP (Parada) ${formatSignedMod(eff.parada)}, HE (Esquiva) ${formatSignedMod(eff.esquiva)}, Turno ${formatSignedMod(eff.turno)}, Física ${formatSignedMod(eff.accionFisica)} (${flags}).`;
  });
}

function articleToSegments(article: WikiArticle): {
  segments: string[];
  pinnedStatusLines: string[];
} {
  const pinnedStatusLines: string[] = [];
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
      case 'catalog_embed': {
        if (block.embedType === 'status-effects') {
          const lines = expandStatusEffectsEmbed(block.filter, block.limit ?? 30);
          const heading = block.title || pendingHeading;
          if (lines.length > 0) {
            pendingHeading = '';
            for (const line of lines) {
              const formatted = heading ? `${heading} — ${line}` : line;
              if (block.filter) {
                pinnedStatusLines.push(formatted);
              } else {
                segments.push(formatted);
              }
            }
          }
        }
        break;
      }
      case 'author_faq':
      case 'npc_statblock':
      case 'separator':
        break;
    }
  }

  for (const faq of article.authorFaqs) {
    segments.push(`FAQ Autor (${faq.question}): ${faq.summary}`);
  }

  return { segments, pinnedStatusLines };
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

  const { segments, pinnedStatusLines } = articleToSegments(article);

  // Fijar siempre bloques filtrados de `status-effects` (p. ej. Presa / Parálisis: HP -20, HE -40)
  // justo después del resumen para que ningún recorte de prosa los pierda.
  if (pinnedStatusLines.length > 0 && currentLen < maxChars - 80) {
    const pinCap = Math.min(maxChars - currentLen, 750);
    let pinUsed = 0;
    for (const line of pinnedStatusLines) {
      if (pinUsed + line.length + 1 > pinCap) break;
      if (!appendPart(line)) break;
      pinUsed += line.length + 1;
    }
  }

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
 * Cuando el total excede el presupuesto, prioriza las fuentes mejor puntuadas (top 2).
 */
export function trimSourcesToBudget(
  sources: WikiAskSourcePayload[],
  maxTotalChars = ASK_WIKI_MAX_CONTEXT_CHARS,
): WikiAskSourcePayload[] {
  const capped = sources.slice(0, ASK_WIKI_MAX_SOURCES);
  const total = capped.reduce((sum, s) => sum + s.excerpt.length, 0);
  if (total <= maxTotalChars) return capped;

  const weights = capped.map((_, idx) => (idx < 2 ? 1.6 : idx < 4 ? 1.0 : 0.7));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const rawShares = weights.map((w) => Math.max(120, Math.floor((maxTotalChars * w) / totalWeight)));

  let used = 0;
  const out: WikiAskSourcePayload[] = [];
  for (let i = 0; i < capped.length; i += 1) {
    const src = capped[i];
    const remainingBudget = maxTotalChars - used;
    if (remainingBudget <= 0) break;

    const remainingMinReserve = (capped.length - i - 1) * 120;
    const targetShare = Math.max(120, Math.min(rawShares[i], remainingBudget - remainingMinReserve));
    const allowed = Math.min(src.excerpt.length, targetShare, remainingBudget);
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
  options?: {
    signal?: AbortSignal;
    history?: WikiAskHistoryMessage[];
    previousSlugs?: string[];
  },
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

  const trimmedHistory = trimHistoryForRequest(options?.history);
  const keywords = extractQuestionKeywords(question);
  const candidateSlugs = selectCandidateSlugsWithBacklinks({
    question,
    articleIndex: reglasIndex,
    loreArticleIndex: loreIndex,
    articlePreviews: manifest.previews,
    backlinksMap,
    history: trimmedHistory,
    previousSlugs: options?.previousSlugs,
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

  // En repreguntas cortas/referenciales, añadir palabras clave del último intercambio
  // para que el extractor priorice los párrafos/estados mencionados antes ("Parálisis parcial", etc.).
  const excerptKeywords = [...keywords];
  if (trimmedHistory.length > 0 && isReferentialFollowUp(question, keywords)) {
    for (const prevMsg of trimmedHistory.slice(-2)) {
      for (const kw of extractQuestionKeywords(prevMsg.content)) {
        if (!excerptKeywords.includes(kw)) {
          excerptKeywords.push(kw);
        }
      }
    }
  }

  for (let idx = 0; idx < loadedArticles.length; idx += 1) {
    const art = loadedArticles[idx];
    if (!art) continue;
    const perSourceBudget =
      idx < 2 ? ASK_WIKI_MAX_PER_SOURCE_CHARS : idx < 4 ? 1_800 : 1_000;
    const excerpt = extractRelevantExcerpt(art, excerptKeywords, perSourceBudget);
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
      body: JSON.stringify({
        question,
        sources,
        ...(trimmedHistory.length > 0 ? { history: trimmedHistory } : {}),
      }),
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
