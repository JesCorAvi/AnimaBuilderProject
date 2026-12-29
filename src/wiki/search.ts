/**
 * Motor de búsqueda "Modo Partida" basado en MiniSearch con:
 * - Normalización sin tildes/mayúsculas
 * - Diccionario bidireccional de alias/abreviaturas de Anima (TA, HA, HD, PV, RF..RV, CM, ACT, TDA…)
 * - Fuzzy matching tolerante a erratas en mesa
 * - Ranking inteligente (Reglas / Core Exxet > Catálogos > Lore > Campaña)
 * - Soporte unificado para artículos de Wiki y catálogos existentes (conjuros, psíquicos, ki, ventajas, equipo, bestiario, tienda)
 *
 * Módulo puro (sin React ni DOM).
 */
import MiniSearch, { type Options as MiniSearchOptions } from 'minisearch';
import { expandAliasesForTerms, expandSearchQuery, normalizeWikiText } from './aliases';
import type {
  WikiArticleSearchDoc,
  WikiBookTheme,
  WikiCategory,
  WikiCoverage,
  WikiNamespace,
  WikiQuickTable,
  WikiSourceBook,
} from './schemas';

export type CatalogSearchKind = 'conjuros' | 'psiquicos' | 'ki' | 'ventajas' | 'equipo' | 'bestiario';

export type UnifiedSearchScope = 'todo' | WikiNamespace;

export interface CatalogSearchItem {
  id: string;
  kind: CatalogSearchKind;
  title: string;
  subtitle: string;
  meta: string;
  detailLines: Array<{ label: string; value: string }>;
  body: string;
  bookTheme?: WikiBookTheme;
  aliases?: string[];
  extraSearchText?: string;
  bestiaryRefId?: string;
}

export interface UnifiedSearchResult {
  uid: string;
  source: 'wiki' | 'catalog';
  title: string;
  subtitle: string;
  meta: string;
  namespace: WikiNamespace;
  category: WikiCategory | CatalogSearchKind;
  bookTheme: WikiBookTheme;
  score: number;
  hasAuthorFaq: boolean;
  hasStatblock?: boolean;
  statblockOrigin?: 'oficial' | 'fanmade';
  coverage?: WikiCoverage;
  // Preview "En partida"
  tldr: string;
  tldrSteps: string[];
  quickTable?: WikiQuickTable;
  detailLines?: Array<{ label: string; value: string }>;
  body?: string;
  // Referencia de acción
  articleSlug?: string;
  catalogKind?: CatalogSearchKind;
  catalogItemId?: string;
  bestiaryRefId?: string;
}

function tokenizeNormalized(str: string): string[] {
  const norm = normalizeWikiText(str);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

function processNormalizedTerm(term: string): string {
  return normalizeWikiText(term);
}

export const ARTICLE_SEARCH_OPTIONS: MiniSearchOptions<WikiArticleSearchDoc> = {
  idField: 'id',
  fields: ['title', 'aliasesText', 'termsText', 'tldr', 'headingsText', 'bodyText'],
  // storeFields vacío: todos los metadatos viven en manifest.json (evita ~455 KB duplicados).
  storeFields: [],
  tokenize: tokenizeNormalized,
  processTerm: processNormalizedTerm,
  searchOptions: {
    boost: {
      title: 6,
      aliasesText: 5,
      termsText: 3,
      tldr: 2,
      headingsText: 1.5,
      bodyText: 1,
    },
    prefix: true,
    fuzzy: 0.2,
  },
};

export interface InternalCatalogDoc {
  id: string;
  title: string;
  aliasesText: string;
  subtitle: string;
  body: string;
  kind: CatalogSearchKind;
}

export const CATALOG_SEARCH_OPTIONS: MiniSearchOptions<InternalCatalogDoc> = {
  idField: 'id',
  fields: ['title', 'aliasesText', 'subtitle', 'body'],
  storeFields: ['id', 'kind'],
  tokenize: tokenizeNormalized,
  processTerm: processNormalizedTerm,
  searchOptions: {
    boost: {
      title: 6,
      aliasesText: 4.5,
      subtitle: 2.5,
      body: 1,
    },
    prefix: true,
    fuzzy: 0.2,
  },
};

export function createArticleMiniSearch(docs: WikiArticleSearchDoc[]): MiniSearch<WikiArticleSearchDoc> {
  const ms = new MiniSearch<WikiArticleSearchDoc>(ARTICLE_SEARCH_OPTIONS);
  ms.addAll(docs);
  return ms;
}

export function serializeArticleSearchIndex(docs: WikiArticleSearchDoc[]): string {
  const ms = createArticleMiniSearch(docs);
  return JSON.stringify(ms.toJSON());
}

export function loadArticleSearchIndex(serializedJson: string): MiniSearch<WikiArticleSearchDoc> {
  return MiniSearch.loadJSON<WikiArticleSearchDoc>(serializedJson, ARTICLE_SEARCH_OPTIONS);
}

export function createCatalogMiniSearch(items: CatalogSearchItem[]): MiniSearch<InternalCatalogDoc> {
  const ms = new MiniSearch<InternalCatalogDoc>(CATALOG_SEARCH_OPTIONS);
  const docs: InternalCatalogDoc[] = items.map((it) => ({
    id: it.id,
    title: it.title,
    aliasesText: expandAliasesForTerms([it.title, ...(it.aliases ?? [])]).join(' '),
    subtitle: it.subtitle,
    body: `${it.body} ${it.extraSearchText ?? ''}`.trim(),
    kind: it.kind,
  }));
  ms.addAll(docs);
  return ms;
}

const NAMESPACE_RANK_BOOST: Record<WikiNamespace, number> = {
  reglas: 1.48,
  catalogos: 1.12,
  lore: 0.92,
  campana: 0.85,
};

function computePrimaryBookBoost(book?: WikiSourceBook): number {
  if (!book) return 1;
  if (book === 'Core Exxet') return 1.14;
  if (
    book === 'Dominus Exxet' ||
    book === 'Arcana Exxet' ||
    book === 'Prometheus Exxet'
  ) {
    return 1.07;
  }
  return 1;
}

function getKindBookTheme(kind: CatalogSearchKind): WikiBookTheme {
  switch (kind) {
    case 'conjuros':
      return 'arcana';
    case 'psiquicos':
      return 'psychic';
    case 'ki':
      return 'dominus';
    case 'bestiario':
      return 'elan';
    case 'ventajas':
    case 'equipo':
      return 'core';
  }
}

export interface ArticlePreviewLookup {
  slug: string;
  title: string;
  aliases: string[];
  namespace: WikiNamespace;
  category: WikiCategory;
  bookTheme: WikiBookTheme;
  priority: number;
  tldr: string;
  tldrSteps: string[];
  quickTable?: WikiQuickTable;
  primaryBook: WikiSourceBook;
  primaryPages: string;
  hasAuthorFaq: boolean;
  hasStatblock?: boolean;
  statblockOrigin?: 'oficial' | 'fanmade';
  coverage?: WikiCoverage;
}

export interface UnifiedSearchParams {
  query: string;
  scope: UnifiedSearchScope;
  facet: string; // 'todas' | WikiCategory | CatalogSearchKind
  articleIndex: MiniSearch<WikiArticleSearchDoc> | null;
  /** Índice separado de namespaces no-reglas (lore/campaña). Si se omite (`undefined`), cae al `articleIndex` unificado. */
  loreArticleIndex?: MiniSearch<WikiArticleSearchDoc> | null;
  articlePreviews: Record<string, ArticlePreviewLookup>;
  quickTables?: Record<string, WikiQuickTable>;
  catalogIndex: MiniSearch<InternalCatalogDoc> | null;
  catalogById: Map<string, CatalogSearchItem>;
  allCatalogItems: CatalogSearchItem[];
  limit?: number;
}

export function searchUnified(params: UnifiedSearchParams): {
  results: UnifiedSearchResult[];
  matchedAliases: string[];
} {
  const {
    query,
    scope,
    facet,
    articleIndex,
    loreArticleIndex,
    articlePreviews,
    quickTables,
    catalogIndex,
    catalogById,
    allCatalogItems,
    limit = 60,
  } = params;

  const trimmed = query.trim();
  const expanded = expandSearchQuery(trimmed);

  // Sin consulta: listado útil priorizando Reglas y Core Exxet
  if (!expanded.normalized) {
    const emptyResults: UnifiedSearchResult[] = [];

    if (scope !== 'catalogos') {
      const arts = Object.values(articlePreviews)
        .filter((a) => (scope === 'todo' ? true : a.namespace === scope))
        .filter((a) =>
          facet === 'todas'
            ? true
            : facet === 'faq'
              ? a.category === 'faq' || a.hasAuthorFaq
              : a.category === facet,
        )
        .sort((a, b) => {
          const nsDiff = NAMESPACE_RANK_BOOST[b.namespace] - NAMESPACE_RANK_BOOST[a.namespace];
          if (Math.abs(nsDiff) > 0.01) return nsDiff;
          if (b.priority !== a.priority) return b.priority - a.priority;
          return a.title.localeCompare(b.title, 'es');
        });
      for (const a of arts.slice(0, limit)) {
        emptyResults.push({
          uid: `wiki::${a.slug}`,
          source: 'wiki',
          title: a.title,
          subtitle: `${a.primaryBook} · p. ${a.primaryPages}`,
          meta: a.category,
          namespace: a.namespace,
          category: a.category,
          bookTheme: a.bookTheme,
          score: a.priority * NAMESPACE_RANK_BOOST[a.namespace],
          hasAuthorFaq: a.hasAuthorFaq,
          hasStatblock: Boolean(a.hasStatblock),
          ...(a.statblockOrigin ? { statblockOrigin: a.statblockOrigin } : {}),
          coverage: a.coverage,
          tldr: a.tldr,
          tldrSteps: a.tldrSteps,
          quickTable: quickTables?.[a.slug] ?? a.quickTable,
          articleSlug: a.slug,
        });
      }
    }

    if ((scope === 'todo' || scope === 'catalogos') && emptyResults.length < limit) {
      const remaining = limit - emptyResults.length;
      const cats = allCatalogItems
        .filter((it) => (facet === 'todas' ? true : it.kind === facet))
        .slice(0, remaining);
      for (const c of cats) {
        emptyResults.push({
          uid: `cat::${c.id}`,
          source: 'catalog',
          title: c.title,
          subtitle: c.subtitle,
          meta: c.meta,
          namespace: 'catalogos',
          category: c.kind,
          bookTheme: c.bookTheme ?? getKindBookTheme(c.kind),
          score: 20,
          hasAuthorFaq: false,
          tldr: c.body ? c.body.slice(0, 260) : c.subtitle,
          tldrSteps: [],
          detailLines: c.detailLines,
          body: c.body,
          catalogKind: c.kind,
          catalogItemId: c.id,
          bestiaryRefId: c.bestiaryRefId,
        });
      }
    }

    return { results: emptyResults.slice(0, limit), matchedAliases: [] };
  }

  const scoredWiki = new Map<string, UnifiedSearchResult>();
  const scoredCatalog = new Map<string, UnifiedSearchResult>();

  // 1) Búsqueda en artículos Wiki (MiniSearch dividido reglas/lore + expansión de alias + fuzzy)
  const targetArticleIndices: Array<MiniSearch<WikiArticleSearchDoc>> = [];
  if (scope === 'reglas') {
    if (articleIndex) targetArticleIndices.push(articleIndex);
  } else if (scope === 'lore' || scope === 'campana') {
    if (loreArticleIndex === undefined) {
      if (articleIndex) targetArticleIndices.push(articleIndex);
    } else if (loreArticleIndex) {
      targetArticleIndices.push(loreArticleIndex);
    }
  } else if (scope !== 'catalogos') {
    if (articleIndex) targetArticleIndices.push(articleIndex);
    if (loreArticleIndex && loreArticleIndex !== articleIndex) {
      targetArticleIndices.push(loreArticleIndex);
    }
  }

  if (scope !== 'catalogos' && targetArticleIndices.length > 0) {
    const runArticlePass = (fuzzy: number) => {
      for (const activeIndex of targetArticleIndices) {
        for (let qi = 0; qi < expanded.expandedQueries.length; qi++) {
          const qVariant = expanded.expandedQueries[qi];
          const variantWeight = qi === 0 ? 1 : 0.72;
          const hits = activeIndex.search(qVariant, {
            fuzzy: qVariant.length >= 4 ? fuzzy : 0.1,
            prefix: true,
            combineWith: 'OR',
          });

          for (const hit of hits) {
            const slug = String(hit.slug ?? hit.id);
            const preview = articlePreviews[slug];
            if (!preview) continue;
            if (scope !== 'todo' && preview.namespace !== scope) continue;
            if (
              facet !== 'todas' &&
              (facet === 'faq'
                ? !(preview.category === 'faq' || preview.hasAuthorFaq)
                : preview.category !== facet)
            ) {
              continue;
            }

            const normTitle = normalizeWikiText(preview.title);
            const normAliases = preview.aliases.map(normalizeWikiText);
            let exactBonus = 1;
            if (normTitle === expanded.normalized || normAliases.includes(expanded.normalized)) {
              exactBonus = 2.4;
            } else if (
              normTitle.startsWith(expanded.normalized) ||
              normAliases.some((al) => al.startsWith(expanded.normalized))
            ) {
              exactBonus = 1.65;
            }

            const priorityBoost = 0.75 + preview.priority / 100;
            const bookBoost = computePrimaryBookBoost(preview.primaryBook);
            const coverageBoost =
              preview.coverage === 'mencion'
                ? 0.84
                : preview.coverage === 'breve'
                  ? 0.92
                  : 1;
            const finalScore =
              hit.score *
              variantWeight *
              exactBonus *
              NAMESPACE_RANK_BOOST[preview.namespace] *
              priorityBoost *
              bookBoost *
              coverageBoost;

            const prev = scoredWiki.get(slug);
            if (!prev || finalScore > prev.score) {
              scoredWiki.set(slug, {
                uid: `wiki::${slug}`,
                source: 'wiki',
                title: preview.title,
                subtitle: `${preview.primaryBook} · p. ${preview.primaryPages}`,
                meta: preview.category,
                namespace: preview.namespace,
                category: preview.category,
                bookTheme: preview.bookTheme,
                score: finalScore,
                hasAuthorFaq: preview.hasAuthorFaq,
                hasStatblock: Boolean(preview.hasStatblock),
                ...(preview.statblockOrigin ? { statblockOrigin: preview.statblockOrigin } : {}),
                coverage: preview.coverage,
                tldr: preview.tldr,
                tldrSteps: preview.tldrSteps,
                quickTable: quickTables?.[slug] ?? preview.quickTable,
                articleSlug: slug,
              });
            }
          }
        }
      }
    };

    runArticlePass(0.2);
    // Fallback para transposiciones de letras (distancia Levenshtein 2 en palabras ≥ 6 letras, ej. "tencica" ↔ "tecnica")
    if (scoredWiki.size === 0 && expanded.normalized.length >= 6) {
      runArticlePass(0.34);
    }
  }

  // 2) Búsqueda en catálogos existentes (conjuros, psíquicos, ki, ventajas, equipo, bestiario, tienda)
  if ((scope === 'todo' || scope === 'catalogos') && catalogIndex) {
    const queriesForCatalog = expanded.expandedQueries.slice(0, 5);
    for (let qi = 0; qi < queriesForCatalog.length; qi++) {
      const qVariant = queriesForCatalog[qi];
      const variantWeight = qi === 0 ? 1 : 0.65;
      const hits = catalogIndex.search(qVariant, {
        fuzzy: qVariant.length >= 4 ? 0.2 : 0.1,
        prefix: true,
        combineWith: 'AND',
      });
      // Si AND estricto no devolvió nada en la consulta principal, relajar con OR
      const effectiveHits =
        hits.length === 0 && qi === 0 && qVariant.includes(' ')
          ? catalogIndex.search(qVariant, { fuzzy: 0.2, prefix: true, combineWith: 'OR' })
          : hits;

      for (const hit of effectiveHits) {
        const id = String(hit.id);
        const item = catalogById.get(id);
        if (!item) continue;
        if (facet !== 'todas' && item.kind !== facet) continue;

        const normTitle = normalizeWikiText(item.title);
        let exactBonus = 1;
        if (normTitle === expanded.normalized) exactBonus = 2.1;
        else if (normTitle.startsWith(expanded.normalized)) exactBonus = 1.5;

        const finalScore =
          hit.score * variantWeight * exactBonus * NAMESPACE_RANK_BOOST.catalogos;

        const prev = scoredCatalog.get(id);
        if (!prev || finalScore > prev.score) {
          scoredCatalog.set(id, {
            uid: `cat::${id}`,
            source: 'catalog',
            title: item.title,
            subtitle: item.subtitle,
            meta: item.meta,
            namespace: 'catalogos',
            category: item.kind,
            bookTheme: item.bookTheme ?? getKindBookTheme(item.kind),
            score: finalScore,
            hasAuthorFaq: false,
            tldr: item.body ? item.body.slice(0, 260) : item.subtitle,
            tldrSteps: [],
            detailLines: item.detailLines,
            body: item.body,
            catalogKind: item.kind,
            catalogItemId: item.id,
            bestiaryRefId: item.bestiaryRefId,
          });
        }
      }
    }
  }

  const combined = [...scoredWiki.values(), ...scoredCatalog.values()].sort(
    (a, b) => b.score - a.score || a.title.localeCompare(b.title, 'es'),
  );

  return {
    results: combined.slice(0, limit),
    matchedAliases: expanded.matchedAliasLabels,
  };
}
