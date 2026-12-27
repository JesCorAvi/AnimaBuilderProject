/**
 * Compilador offline de la Wiki enciclopédica de Anima: Beyond Fantasy.
 *
 * Lee:      src/content/wiki/<categoria>/<slug>.md
 * Valida:   Esquemas Zod 4, unicidad de slugs, IDs de authorFaqs, integridad de [[wikilinks]]
 *           y aislamiento estricto de namespace "campana".
 * Genera:   src/data/wiki/generated/
 *             - manifest.json
 *             - search-index.json (MiniSearch precompilado)
 *             - chunks/<categoria>.json (10 chunks lazy)
 *             - loader.ts (registro tipado con import() dinámico)
 *
 * Uso: npm run build:wiki
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expandAliasesForTerms } from '../src/wiki/aliases';
import {
  WikiArticleSchema,
  WikiCategorySchema,
  WikiFrontmatterSchema,
  WikiManifestSchema,
  type WikiArticle,
  type WikiArticlePreview,
  type WikiArticleSearchDoc,
  type WikiCategory,
  type WikiChunk,
  type WikiManifest,
  type WikiNamespace,
} from '../src/wiki/schemas';
import { serializeArticleSearchIndex } from '../src/wiki/search';
import { computeBacklinks, parseWikiMarkdownBody } from '../src/wiki/wikilinks';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'content', 'wiki');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'wiki', 'generated');
const CHUNKS_DIR = path.join(OUT_DIR, 'chunks');

const ALL_CATEGORIES: WikiCategory[] = [...WikiCategorySchema.options];
const ALL_NAMESPACES: WikiNamespace[] = ['reglas', 'lore', 'catalogos', 'campana'];

function listMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files.sort();
}

function splitFrontmatter(raw: string, filePath: string): { frontmatterRaw: string; bodyRaw: string } {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Falta frontmatter YAML válido (--- ... ---) en ${filePath}`);
  }
  return { frontmatterRaw: match[1], bodyRaw: match[2] };
}

function buildLoaderTs(): string {
  const cases = ALL_CATEGORIES.map(
    (cat) => `    case '${cat}':
      return (await import('./chunks/${cat}.json')).default;`,
  ).join('\n');

  return `/* eslint-disable */
// Archivo generado automáticamente por scripts/build_wiki.ts. NO editar a mano.
import {
  WikiChunkSchema,
  WikiManifestSchema,
  type WikiArticle,
  type WikiCategory,
  type WikiChunk,
  type WikiManifest,
} from '@/wiki/schemas';
import { loadArticleSearchIndex } from '@/wiki/search';
import type MiniSearch from 'minisearch';
import type { WikiArticleSearchDoc } from '@/wiki/schemas';

let manifestCache: WikiManifest | null = null;
let manifestPromise: Promise<WikiManifest> | null = null;

let searchIndexCache: MiniSearch<WikiArticleSearchDoc> | null = null;
let searchIndexPromise: Promise<MiniSearch<WikiArticleSearchDoc>> | null = null;

const chunkCache = new Map<WikiCategory, WikiChunk>();
const chunkPromises = new Map<WikiCategory, Promise<WikiChunk>>();

export async function loadWikiManifest(): Promise<WikiManifest> {
  if (manifestCache) return manifestCache;
  if (!manifestPromise) {
    manifestPromise = import('./manifest.json')
      .then((m) => {
        const parsed = WikiManifestSchema.parse(m.default);
        manifestCache = parsed;
        return parsed;
      })
      .catch((err) => {
        manifestPromise = null;
        throw err;
      });
  }
  return manifestPromise;
}

export async function loadWikiSearchIndex(): Promise<MiniSearch<WikiArticleSearchDoc>> {
  if (searchIndexCache) return searchIndexCache;
  if (!searchIndexPromise) {
    searchIndexPromise = import('./search-index.json')
      .then((m) => {
        const raw: unknown = m.default;
        const serialized = typeof raw === 'string' ? raw : JSON.stringify(raw);
        const index = loadArticleSearchIndex(serialized);
        searchIndexCache = index;
        return index;
      })
      .catch((err) => {
        searchIndexPromise = null;
        throw err;
      });
  }
  return searchIndexPromise;
}

async function importChunkRaw(category: WikiCategory): Promise<unknown> {
  switch (category) {
${cases}
  }
}

export async function loadWikiChunk(category: WikiCategory): Promise<WikiChunk> {
  const cached = chunkCache.get(category);
  if (cached) return cached;
  let promise = chunkPromises.get(category);
  if (!promise) {
    promise = importChunkRaw(category)
      .then((raw) => {
        const parsed = WikiChunkSchema.parse(raw);
        chunkCache.set(category, parsed);
        return parsed;
      })
      .catch((err) => {
        chunkPromises.delete(category);
        throw err;
      });
    chunkPromises.set(category, promise);
  }
  return promise;
}

export async function loadWikiArticle(slug: string): Promise<WikiArticle | null> {
  const manifest = await loadWikiManifest();
  const category = manifest.slugToChunk[slug];
  if (!category) return null;
  const chunk = await loadWikiChunk(category);
  return chunk.articles.find((a) => a.slug === slug) ?? null;
}
`;
}

function main(): void {
  const t0 = performance.now();
  fs.mkdirSync(CHUNKS_DIR, { recursive: true });

  const files = listMarkdownFiles(CONTENT_DIR);
  const rawArticles: Array<{
    filePath: string;
    article: WikiArticle;
    headingsText: string;
    bodyText: string;
  }> = [];
  const slugSet = new Set<string>();

  for (const filePath of files) {
    const rel = path.relative(ROOT, filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    const { frontmatterRaw, bodyRaw } = splitFrontmatter(content, rel);
    const fmObj: unknown = parseYaml(frontmatterRaw);
    const fmParsed = WikiFrontmatterSchema.safeParse(fmObj);
    if (!fmParsed.success) {
      throw new Error(`Frontmatter inválido en ${rel}:\n${fmParsed.error.message}`);
    }
    const fm = fmParsed.data;

    if (slugSet.has(fm.slug)) {
      throw new Error(`Slug duplicado "${fm.slug}" encontrado en ${rel}`);
    }
    slugSet.add(fm.slug);

    const parsedBody = parseWikiMarkdownBody(bodyRaw);
    const faqIds = new Set(fm.authorFaqs.map((f) => f.id));
    for (const b of parsedBody.blocks) {
      if (b.kind === 'author_faq' && !faqIds.has(b.faqId)) {
        throw new Error(
          `Directiva :::author-faq referencia id inexistente "${b.faqId}" en ${rel}`,
        );
      }
    }

    const article: WikiArticle = WikiArticleSchema.parse({
      ...fm,
      toc: parsedBody.toc,
      blocks: parsedBody.blocks,
      linksOut: parsedBody.linksOut,
      backlinks: [],
      hasAuthorFaq: fm.authorFaqs.length > 0,
    });

    rawArticles.push({
      filePath: rel,
      article,
      headingsText: parsedBody.headingsText,
      bodyText: parsedBody.bodyText,
    });
  }

  // Validación estricta de integridad referencial de [[wikilinks]]
  const brokenLinks: string[] = [];
  for (const entry of rawArticles) {
    for (const target of entry.article.linksOut) {
      if (!slugSet.has(target)) {
        brokenLinks.push(`${entry.filePath}: [[${target}]] no existe`);
      }
    }
  }
  if (brokenLinks.length > 0) {
    throw new Error(`Enlaces internos rotos detectados:\n  - ${brokenLinks.join('\n  - ')}`);
  }

  // Calcular grafo inverso de backlinks
  const backlinksMap = computeBacklinks(rawArticles.map((r) => r.article));

  // Adjuntar backlinks a cada artículo y agrupar por categoría
  const articlesByCategory = new Map<WikiCategory, WikiArticle[]>();
  for (const cat of ALL_CATEGORIES) articlesByCategory.set(cat, []);

  const countsByNamespace: Record<WikiNamespace, number> = {
    reglas: 0,
    lore: 0,
    catalogos: 0,
    campana: 0,
  };
  const slugToChunk: Record<string, WikiCategory> = {};
  const previews: Record<string, WikiArticlePreview> = {};
  const searchDocs: WikiArticleSearchDoc[] = [];

  for (const entry of rawArticles) {
    const withBacklinks: WikiArticle = {
      ...entry.article,
      backlinks: backlinksMap[entry.article.slug] ?? [],
    };
    articlesByCategory.get(withBacklinks.category)!.push(withBacklinks);
    countsByNamespace[withBacklinks.namespace] += 1;
    slugToChunk[withBacklinks.slug] = withBacklinks.category;

    previews[withBacklinks.slug] = {
      slug: withBacklinks.slug,
      title: withBacklinks.title,
      aliases: withBacklinks.aliases,
      namespace: withBacklinks.namespace,
      category: withBacklinks.category,
      bookTheme: withBacklinks.bookTheme,
      priority: withBacklinks.priority,
      tldr: withBacklinks.tldr,
      tldrSteps: withBacklinks.tldrSteps,
      ...(withBacklinks.quickTable ? { quickTable: withBacklinks.quickTable } : {}),
      primaryBook: withBacklinks.infobox.libroPrincipal.book,
      primaryPages: withBacklinks.infobox.libroPrincipal.pages,
      hasAuthorFaq: withBacklinks.hasAuthorFaq,
      authorFaqCount: withBacklinks.authorFaqs.length,
    };

    const aliasTerms = expandAliasesForTerms([
      withBacklinks.title,
      ...withBacklinks.aliases,
      ...withBacklinks.infobox.terminosClave,
    ]);
    const faqText = withBacklinks.authorFaqs
      .map((f) => `${f.question} ${f.summary}`)
      .join(' ');

    searchDocs.push({
      id: withBacklinks.slug,
      slug: withBacklinks.slug,
      title: withBacklinks.title,
      aliasesText: aliasTerms.join(' '),
      termsText: withBacklinks.infobox.terminosClave.join(' '),
      tldr: withBacklinks.tldr,
      headingsText: entry.headingsText,
      bodyText: `${entry.bodyText} ${faqText}`.trim(),
      namespace: withBacklinks.namespace,
      category: withBacklinks.category,
      bookTheme: withBacklinks.bookTheme,
      primaryBook: withBacklinks.infobox.libroPrincipal.book,
      priority: withBacklinks.priority,
      hasAuthorFaq: withBacklinks.hasAuthorFaq,
    });
  }

  // Emitir los 10 chunks (incluso vacíos para garantizar import() dinámico seguro)
  const chunkCounts = {} as Record<WikiCategory, number>;
  for (const cat of ALL_CATEGORIES) {
    const list = (articlesByCategory.get(cat) ?? []).sort((a, b) =>
      a.title.localeCompare(b.title, 'es'),
    );
    const chunkPayload: WikiChunk = { category: cat, articles: list };
    chunkCounts[cat] = list.length;
    fs.writeFileSync(
      path.join(CHUNKS_DIR, `${cat}.json`),
      JSON.stringify(chunkPayload),
      'utf-8',
    );
  }

  // Emitir manifest.json
  const manifest: WikiManifest = WikiManifestSchema.parse({
    version: 1,
    generatedAt: new Date().toISOString(),
    totalArticles: rawArticles.length,
    chunks: chunkCounts,
    countsByNamespace: Object.fromEntries(
      ALL_NAMESPACES.map((ns) => [ns, countsByNamespace[ns]]),
    ) as Record<WikiNamespace, number>,
    slugToChunk,
    previews,
    backlinks: backlinksMap,
  });
  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest), 'utf-8');

  // Emitir search-index.json (MiniSearch serializado)
  const serializedIndex = serializeArticleSearchIndex(searchDocs);
  fs.writeFileSync(path.join(OUT_DIR, 'search-index.json'), serializedIndex, 'utf-8');

  // Emitir loader.ts
  fs.writeFileSync(path.join(OUT_DIR, 'loader.ts'), buildLoaderTs(), 'utf-8');

  const elapsed = (performance.now() - t0).toFixed(0);
  console.log(
    `[build:wiki] OK · ${rawArticles.length} artículos, ${Object.keys(backlinksMap).length} destinos con backlinks, índice MiniSearch ${(Buffer.byteLength(serializedIndex) / 1024).toFixed(1)} KB (${elapsed} ms)`,
  );
}

main();
