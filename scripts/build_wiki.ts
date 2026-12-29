/**
 * Compilador offline de la Wiki enciclopédica de Anima: Beyond Fantasy (v2 escalable).
 *
 * Lee:      src/content/wiki/<categoria>/<slug>.md
 *           src/content/wiki/statblocks/<slug>.json (anexos estadísticos opcionales)
 * Valida:   Esquemas Zod 4, unicidad de slugs, IDs de authorFaqs, statblockRefs,
 *           integridad de [[wikilinks]] y aislamiento estricto de namespace "campana".
 * Genera:   src/data/wiki/generated/
 *             - manifest.json (ligero, SIN quickTable)
 *             - quick-tables.json (mapa slug -> quickTable, cargado al abrir Ctrl+K)
 *             - search-index.json (MiniSearch precompilado)
 *             - chunks/<chunkId>.json (sub-chunking automático A-F / G-M / N-Z si > 60 entradas)
 *             - statblocks/{a-f,g-m,n-z}.json (anexos de fichas en carga diferida)
 *             - loader.ts (registro tipado con import() dinámico)
 *
 * Uso: npm run build:wiki
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expandAliasesForTerms } from '../src/wiki/aliases';
import {
  getAlphaBucket,
  getAlphaBucket6,
  WikiArticleSchema,
  WikiCategorySchema,
  WikiFrontmatterSchema,
  WikiManifestSchema,
  WikiQuickTablesMapSchema,
  type WikiAlphaBucket6,
  type WikiArticle,
  type WikiArticlePreview,
  type WikiArticleSearchDoc,
  type WikiCategory,
  type WikiChunk,
  type WikiManifest,
  type WikiNamespace,
  type WikiQuickTable,
  type WikiStatblockBucket,
} from '../src/wiki/schemas';
import { serializeArticleSearchIndex } from '../src/wiki/search';
import {
  WikiNpcStatblockFileSchema,
  WikiStatblockBucketPayloadSchema,
  type WikiNpcStatblockFile,
} from '../src/wiki/statblocks';
import { computeBacklinks, parseWikiMarkdownBody } from '../src/wiki/wikilinks';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'content', 'wiki');
const STATBLOCKS_DIR = path.join(CONTENT_DIR, 'statblocks');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'wiki', 'generated');
const CHUNKS_DIR = path.join(OUT_DIR, 'chunks');
const OUT_STATBLOCKS_DIR = path.join(OUT_DIR, 'statblocks');

const ALL_CATEGORIES: WikiCategory[] = [...WikiCategorySchema.options];
const ALL_NAMESPACES: WikiNamespace[] = ['reglas', 'lore', 'catalogos', 'campana'];
const ALL_BUCKETS: WikiStatblockBucket[] = ['a-f', 'g-m', 'n-z'];
const ALL_BUCKETS_6: WikiAlphaBucket6[] = ['a-d', 'e-h', 'i-l', 'm-p', 'q-t', 'u-z'];
const SUBCHUNK_THRESHOLD = 60;
const SUBCHUNK_6_THRESHOLD = 180;

function listMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path.resolve(full) === path.resolve(STATBLOCKS_DIR)) continue;
      files.push(...listMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files.sort();
}

function listStatblockFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.json'))
    .map((e) => path.join(dir, e.name))
    .sort();
}

function splitFrontmatter(raw: string, filePath: string): { frontmatterRaw: string; bodyRaw: string } {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Falta frontmatter YAML válido (--- ... ---) en ${filePath}`);
  }
  return { frontmatterRaw: match[1], bodyRaw: match[2] };
}

function buildLoaderTs(chunkIds: string[]): string {
  const chunkCases = chunkIds
    .sort()
    .map(
      (cid) => `    case '${cid}':
      return (await import('./chunks/${cid}.json')).default;`,
    )
    .join('\n');

  const bucketCases = ALL_BUCKETS.map(
    (b) => `    case '${b}':
      return (await import('./statblocks/${b}.json')).default;`,
  ).join('\n');

  return `/* eslint-disable */
// Archivo generado automáticamente por scripts/build_wiki.ts. NO editar a mano.
import {
  WikiBacklinksMapSchema,
  WikiChunkSchema,
  WikiManifestSchema,
  WikiQuickTablesMapSchema,
  type WikiArticle,
  type WikiArticleSearchDoc,
  type WikiBacklinksMap,
  type WikiChunk,
  type WikiManifest,
  type WikiQuickTablesMap,
  type WikiStatblockBucket,
} from '@/wiki/schemas';
import {
  WikiStatblockBucketPayloadSchema,
  type WikiNpcStatblockFile,
  type WikiStatblockBucketPayload,
} from '@/wiki/statblocks';
import { loadArticleSearchIndex } from '@/wiki/search';
import type MiniSearch from 'minisearch';

let manifestCache: WikiManifest | null = null;
let manifestPromise: Promise<WikiManifest> | null = null;

let quickTablesCache: WikiQuickTablesMap | null = null;
let quickTablesPromise: Promise<WikiQuickTablesMap> | null = null;

let backlinksCache: WikiBacklinksMap | null = null;
let backlinksPromise: Promise<WikiBacklinksMap> | null = null;

let searchIndexReglasCache: MiniSearch<WikiArticleSearchDoc> | null = null;
let searchIndexReglasPromise: Promise<MiniSearch<WikiArticleSearchDoc>> | null = null;

let searchIndexLoreCache: MiniSearch<WikiArticleSearchDoc> | null = null;
let searchIndexLorePromise: Promise<MiniSearch<WikiArticleSearchDoc>> | null = null;

const chunkCache = new Map<string, WikiChunk>();
const chunkPromises = new Map<string, Promise<WikiChunk>>();

const statblockBucketCache = new Map<WikiStatblockBucket, WikiStatblockBucketPayload>();
const statblockBucketPromises = new Map<WikiStatblockBucket, Promise<WikiStatblockBucketPayload>>();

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

export async function loadWikiQuickTables(): Promise<WikiQuickTablesMap> {
  if (quickTablesCache) return quickTablesCache;
  if (!quickTablesPromise) {
    quickTablesPromise = import('./quick-tables.json')
      .then((m) => {
        const parsed = WikiQuickTablesMapSchema.parse(m.default);
        quickTablesCache = parsed;
        return parsed;
      })
      .catch((err) => {
        quickTablesPromise = null;
        throw err;
      });
  }
  return quickTablesPromise;
}

export async function loadWikiBacklinks(): Promise<WikiBacklinksMap> {
  if (backlinksCache) return backlinksCache;
  if (!backlinksPromise) {
    backlinksPromise = import('./backlinks.json')
      .then((m) => {
        const parsed = WikiBacklinksMapSchema.parse(m.default);
        backlinksCache = parsed;
        return parsed;
      })
      .catch((err) => {
        backlinksPromise = null;
        throw err;
      });
  }
  return backlinksPromise;
}

export async function loadWikiSearchIndexReglas(): Promise<MiniSearch<WikiArticleSearchDoc>> {
  if (searchIndexReglasCache) return searchIndexReglasCache;
  if (!searchIndexReglasPromise) {
    searchIndexReglasPromise = import('./search-index-reglas.json')
      .then((m) => {
        const raw: unknown = m.default;
        const serialized = typeof raw === 'string' ? raw : JSON.stringify(raw);
        const index = loadArticleSearchIndex(serialized);
        searchIndexReglasCache = index;
        return index;
      })
      .catch((err) => {
        searchIndexReglasPromise = null;
        throw err;
      });
  }
  return searchIndexReglasPromise;
}

export async function loadWikiSearchIndexLore(): Promise<MiniSearch<WikiArticleSearchDoc>> {
  if (searchIndexLoreCache) return searchIndexLoreCache;
  if (!searchIndexLorePromise) {
    searchIndexLorePromise = import('./search-index-lore.json')
      .then((m) => {
        const raw: unknown = m.default;
        const serialized = typeof raw === 'string' ? raw : JSON.stringify(raw);
        const index = loadArticleSearchIndex(serialized);
        searchIndexLoreCache = index;
        return index;
      })
      .catch((err) => {
        searchIndexLorePromise = null;
        throw err;
      });
  }
  return searchIndexLorePromise;
}

async function importChunkRaw(chunkId: string): Promise<unknown> {
  switch (chunkId) {
${chunkCases}
    default:
      throw new Error(\`Chunk Wiki desconocido: \${chunkId}\`);
  }
}

export async function loadWikiChunk(chunkId: string): Promise<WikiChunk> {
  const cached = chunkCache.get(chunkId);
  if (cached) return cached;
  let promise = chunkPromises.get(chunkId);
  if (!promise) {
    promise = importChunkRaw(chunkId)
      .then((raw) => {
        const parsed = WikiChunkSchema.parse(raw);
        chunkCache.set(chunkId, parsed);
        return parsed;
      })
      .catch((err) => {
        chunkPromises.delete(chunkId);
        throw err;
      });
    chunkPromises.set(chunkId, promise);
  }
  return promise;
}

export async function loadWikiArticle(slug: string): Promise<WikiArticle | null> {
  const manifest = await loadWikiManifest();
  const chunkId = manifest.slugToChunk[slug];
  if (!chunkId) return null;
  const chunk = await loadWikiChunk(chunkId);
  return chunk.articles.find((a) => a.slug === slug) ?? null;
}

async function importStatblockBucketRaw(bucket: WikiStatblockBucket): Promise<unknown> {
  switch (bucket) {
${bucketCases}
  }
}

export async function loadWikiStatblock(statblockId: string): Promise<WikiNpcStatblockFile | null> {
  const manifest = await loadWikiManifest();
  const bucket = manifest.statblockSlugToBucket[statblockId];
  if (!bucket) return null;
  let cached = statblockBucketCache.get(bucket);
  if (!cached) {
    let promise = statblockBucketPromises.get(bucket);
    if (!promise) {
      promise = importStatblockBucketRaw(bucket)
        .then((raw) => {
          const parsed = WikiStatblockBucketPayloadSchema.parse(raw);
          statblockBucketCache.set(bucket, parsed);
          return parsed;
        })
        .catch((err) => {
          statblockBucketPromises.delete(bucket);
          throw err;
        });
      statblockBucketPromises.set(bucket, promise);
    }
    cached = await promise;
  }
  return cached.statblocks[statblockId] ?? null;
}
`;
}

function cleanStaleFiles(dir: string, keepNames: Set<string>): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    if (entry.endsWith('.json') && !keepNames.has(entry)) {
      fs.unlinkSync(path.join(dir, entry));
    }
  }
}

function main(): void {
  const t0 = performance.now();
  fs.mkdirSync(CHUNKS_DIR, { recursive: true });
  fs.mkdirSync(OUT_STATBLOCKS_DIR, { recursive: true });

  // 1) Cargar y validar anexos estadísticos (src/content/wiki/statblocks/*.json)
  const statblocksByBucket: Record<WikiStatblockBucket, Record<string, WikiNpcStatblockFile>> = {
    'a-f': {},
    'g-m': {},
    'n-z': {},
  };
  const statblockSlugToBucket: Record<string, WikiStatblockBucket> = {};
  const statblockOriginBySlug: Record<string, 'oficial' | 'fanmade'> = {};
  const statblockFiles = listStatblockFiles(STATBLOCKS_DIR);
  for (const filePath of statblockFiles) {
    const rel = path.relative(ROOT, filePath);
    const raw: unknown = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const parsed = WikiNpcStatblockFileSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Statblock inválido en ${rel}:\n${parsed.error.message}`);
    }
    const sb = parsed.data;
    if (statblockSlugToBucket[sb.slug]) {
      throw new Error(`Statblock duplicado "${sb.slug}" en ${rel}`);
    }
    const bucket = getAlphaBucket(sb.slug);
    statblocksByBucket[bucket][sb.slug] = sb;
    statblockSlugToBucket[sb.slug] = bucket;
    statblockOriginBySlug[sb.slug] = sb.statblockOrigin ?? 'oficial';
  }

  for (const bucket of ALL_BUCKETS) {
    const payload = WikiStatblockBucketPayloadSchema.parse({
      bucket,
      statblocks: statblocksByBucket[bucket],
    });
    fs.writeFileSync(
      path.join(OUT_STATBLOCKS_DIR, `${bucket}.json`),
      JSON.stringify(payload),
      'utf-8',
    );
  }

  // 2) Leer y validar artículos Markdown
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

    if (fm.statblockRef && !statblockSlugToBucket[fm.statblockRef]) {
      throw new Error(
        `statblockRef "${fm.statblockRef}" en ${rel} no existe en src/content/wiki/statblocks/`,
      );
    }

    const parsedBody = parseWikiMarkdownBody(bodyRaw);
    const faqIds = new Set(fm.authorFaqs.map((f) => f.id));
    let hasDirectiveStatblock = false;
    for (const b of parsedBody.blocks) {
      if (b.kind === 'author_faq' && !faqIds.has(b.faqId)) {
        throw new Error(
          `Directiva :::author-faq referencia id inexistente "${b.faqId}" en ${rel}`,
        );
      }
      if (b.kind === 'npc_statblock') {
        if (!statblockSlugToBucket[b.statblockId]) {
          throw new Error(
            `Directiva :::npc-statblock referencia id inexistente "${b.statblockId}" en ${rel}`,
          );
        }
        hasDirectiveStatblock = true;
      }
    }

    const hasStatblock = Boolean(
      fm.hasStatblock || fm.statblockRef || fm.bestiaryRefId || hasDirectiveStatblock,
    );

    const article: WikiArticle = WikiArticleSchema.parse({
      ...fm,
      hasStatblock,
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

  // 3) Validación estricta de integridad referencial de [[wikilinks]]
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

  // 4) Calcular grafo inverso de backlinks
  const backlinksMap = computeBacklinks(rawArticles.map((r) => r.article));

  // 5) Agrupar artículos y aplicar sub-chunking automático por letra si una categoría supera SUBCHUNK_THRESHOLD
  const articlesByCategory = new Map<WikiCategory, WikiArticle[]>();
  for (const cat of ALL_CATEGORIES) articlesByCategory.set(cat, []);

  const countsByNamespace: Record<WikiNamespace, number> = {
    reglas: 0,
    lore: 0,
    catalogos: 0,
    campana: 0,
  };
  const previews: Record<string, WikiArticlePreview> = {};
  const quickTables: Record<string, WikiQuickTable> = {};
  const searchDocs: WikiArticleSearchDoc[] = [];

  for (const entry of rawArticles) {
    const withBacklinks: WikiArticle = {
      ...entry.article,
      backlinks: backlinksMap[entry.article.slug] ?? [],
    };
    articlesByCategory.get(withBacklinks.category)!.push(withBacklinks);
    countsByNamespace[withBacklinks.namespace] += 1;

    if (withBacklinks.quickTable) {
      quickTables[withBacklinks.slug] = withBacklinks.quickTable;
    }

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
      primaryBook: withBacklinks.infobox.libroPrincipal.book,
      primaryPages: withBacklinks.infobox.libroPrincipal.pages,
      hasAuthorFaq: withBacklinks.hasAuthorFaq,
      authorFaqCount: withBacklinks.authorFaqs.length,
      ...(withBacklinks.coverage ? { coverage: withBacklinks.coverage } : {}),
      hasStatblock: Boolean(withBacklinks.hasStatblock),
      ...(withBacklinks.hasStatblock
        ? {
            statblockOrigin: withBacklinks.statblockRef
              ? (statblockOriginBySlug[withBacklinks.statblockRef] ?? 'oficial')
              : 'oficial',
          }
        : {}),
    };

    const infoExtras = [
      withBacklinks.infobox.afiliacion,
      withBacklinks.infobox.origen,
      withBacklinks.infobox.tituloCargo,
      withBacklinks.infobox.raza,
      withBacklinks.infobox.capital,
      withBacklinks.infobox.bloque,
      withBacklinks.infobox.lider,
    ]
      .filter((x): x is string => Boolean(x))
      .join(' ');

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
      termsText: `${withBacklinks.infobox.terminosClave.join(' ')} ${infoExtras}`.trim(),
      tldr: withBacklinks.tldr,
      headingsText: entry.headingsText,
      bodyText: `${entry.bodyText} ${faqText}`.trim(),
      namespace: withBacklinks.namespace,
      category: withBacklinks.category,
      bookTheme: withBacklinks.bookTheme,
      primaryBook: withBacklinks.infobox.libroPrincipal.book,
      priority: withBacklinks.priority,
      hasAuthorFaq: withBacklinks.hasAuthorFaq,
      hasStatblock: Boolean(withBacklinks.hasStatblock),
    });
  }

  const chunkCounts = {} as Record<WikiCategory, number>;
  const slugToChunk: Record<string, string> = {};
  const chunkIds: string[] = [];
  const emittedFiles = new Set<string>();

  for (const cat of ALL_CATEGORIES) {
    const list = (articlesByCategory.get(cat) ?? []).sort((a, b) =>
      a.title.localeCompare(b.title, 'es'),
    );
    chunkCounts[cat] = list.length;

    if (list.length > SUBCHUNK_6_THRESHOLD) {
      for (const bucket of ALL_BUCKETS_6) {
        const sub = list.filter((a) => getAlphaBucket6(a.slug) === bucket);
        const chunkId = `${cat}-${bucket}`;
        const chunkPayload: WikiChunk = { category: cat, chunkId, articles: sub };
        const filename = `${chunkId}.json`;
        fs.writeFileSync(path.join(CHUNKS_DIR, filename), JSON.stringify(chunkPayload), 'utf-8');
        chunkIds.push(chunkId);
        emittedFiles.add(filename);
        for (const a of sub) slugToChunk[a.slug] = chunkId;
      }
    } else if (list.length > SUBCHUNK_THRESHOLD) {
      for (const bucket of ALL_BUCKETS) {
        const sub = list.filter((a) => getAlphaBucket(a.slug) === bucket);
        const chunkId = `${cat}-${bucket}`;
        const chunkPayload: WikiChunk = { category: cat, chunkId, articles: sub };
        const filename = `${chunkId}.json`;
        fs.writeFileSync(path.join(CHUNKS_DIR, filename), JSON.stringify(chunkPayload), 'utf-8');
        chunkIds.push(chunkId);
        emittedFiles.add(filename);
        for (const a of sub) slugToChunk[a.slug] = chunkId;
      }
    } else {
      const chunkPayload: WikiChunk = { category: cat, chunkId: cat, articles: list };
      const filename = `${cat}.json`;
      fs.writeFileSync(path.join(CHUNKS_DIR, filename), JSON.stringify(chunkPayload), 'utf-8');
      chunkIds.push(cat);
      emittedFiles.add(filename);
      for (const a of list) slugToChunk[a.slug] = cat;
    }
  }
  cleanStaleFiles(CHUNKS_DIR, emittedFiles);

  // 6) Emitir manifest.json ligero + quick-tables.json + backlinks.json separados
  const manifest: WikiManifest = WikiManifestSchema.parse({
    version: 2,
    generatedAt: new Date().toISOString(),
    totalArticles: rawArticles.length,
    chunks: chunkCounts,
    chunkFiles: chunkIds.sort(),
    countsByNamespace: Object.fromEntries(
      ALL_NAMESPACES.map((ns) => [ns, countsByNamespace[ns]]),
    ) as Record<WikiNamespace, number>,
    slugToChunk,
    statblockSlugToBucket,
    previews,
  });
  const manifestStr = JSON.stringify(manifest);
  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), manifestStr, 'utf-8');

  const backlinksStr = JSON.stringify(backlinksMap);
  fs.writeFileSync(path.join(OUT_DIR, 'backlinks.json'), backlinksStr, 'utf-8');

  const quickTablesValidated = WikiQuickTablesMapSchema.parse(quickTables);
  const quickTablesStr = JSON.stringify(quickTablesValidated);
  fs.writeFileSync(path.join(OUT_DIR, 'quick-tables.json'), quickTablesStr, 'utf-8');

  // 7) Emitir índices divididos: search-index-reglas.json (prioritario) + search-index-lore.json (diferido)
  const reglasDocs = searchDocs.filter((d) => d.namespace === 'reglas');
  const loreDocs = searchDocs.filter((d) => d.namespace !== 'reglas');
  const serializedReglasIndex = serializeArticleSearchIndex(reglasDocs);
  const serializedLoreIndex = serializeArticleSearchIndex(loreDocs);
  fs.writeFileSync(path.join(OUT_DIR, 'search-index-reglas.json'), serializedReglasIndex, 'utf-8');
  fs.writeFileSync(path.join(OUT_DIR, 'search-index-lore.json'), serializedLoreIndex, 'utf-8');
  fs.rmSync(path.join(OUT_DIR, 'search-index.json'), { force: true });

  // 8) Emitir loader.ts
  fs.writeFileSync(path.join(OUT_DIR, 'loader.ts'), buildLoaderTs(chunkIds), 'utf-8');

  const elapsed = (performance.now() - t0).toFixed(0);
  const manifestKb = Buffer.byteLength(manifestStr) / 1024;
  const reglasKb = Buffer.byteLength(serializedReglasIndex) / 1024;
  const loreKb = Buffer.byteLength(serializedLoreIndex) / 1024;
  console.log(
    `[build:wiki] OK · ${rawArticles.length} artículos, ${statblockFiles.length} fichas NPC, ${Object.keys(backlinksMap).length} destinos con backlinks, manifest ${manifestKb.toFixed(1)} KB, quick-tables ${(Buffer.byteLength(quickTablesStr) / 1024).toFixed(1)} KB, índice reglas ${reglasKb.toFixed(1)} KB, índice lore ${loreKb.toFixed(1)} KB (${elapsed} ms)`,
  );
  if (manifestKb > 350) {
    console.warn(
      `[build:wiki] AVISO · manifest.json supera 350 KB (${manifestKb.toFixed(1)} KB); considerar extraer tldr/backlinks a chunk diferido.`,
    );
  }
}

main();
