/**
 * Tests unitarios de la infraestructura de la Wiki enciclopédica y el buscador "Modo Partida".
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { expandAliasesForTerms, expandSearchQuery, normalizeWikiText } from '@/wiki/aliases';
import {
  getAlphaBucket,
  getAlphaBucket6,
  WikiArticleSearchDocSchema,
  WikiBacklinksMapSchema,
  WikiChunkSchema,
  WikiFrontmatterSchema,
  WikiManifestSchema,
  WikiQuickTablesMapSchema,
  type WikiArticleSearchDoc,
} from '@/wiki/schemas';
import {
  WikiNpcStatblockFileSchema,
  WikiStatblockBucketPayloadSchema,
} from '@/wiki/statblocks';
import {
  createArticleMiniSearch,
  createCatalogMiniSearch,
  loadArticleSearchIndex,
  searchUnified,
  serializeArticleSearchIndex,
  type ArticlePreviewLookup,
  type CatalogSearchItem,
} from '@/wiki/search';
import { computeBacklinks, parseInlineTokens, parseWikiMarkdownBody } from '@/wiki/wikilinks';
import { useWikiStore } from '@/store/useWikiStore';

const GENERATED_DIR = path.resolve(import.meta.dirname, '..', 'src', 'data', 'wiki', 'generated');

describe('Wiki · Esquemas Zod 4 y aislamiento de namespace', () => {
  const validBase = {
    slug: 'maniobra-prueba',
    title: 'Maniobra de prueba',
    aliases: ['Prueba'],
    namespace: 'reglas',
    category: 'combate',
    bookTheme: 'core',
    priority: 80,
    tldr: 'Resumen corto de prueba.',
    infobox: {
      tipo: 'Maniobra',
      libroPrincipal: { book: 'Core Exxet', pages: '90' },
      terminosClave: ['HA', 'HD'],
      formulasRapidas: [{ etiqueta: 'Test', formula: '1d100 + HA' }],
    },
    references: [{ book: 'Core Exxet', pages: '90' }],
  };

  it('acepta un frontmatter válido de reglas y permite citar El Círculo de Bardos', () => {
    const parsed = WikiFrontmatterSchema.safeParse({
      ...validBase,
      authorFaqs: [
        {
          id: 'faq-bardos-1',
          question: '¿Aplica en combate desarmado?',
          summary: 'Sí, según aclaración oficial.',
          sourceRef: 'El Círculo de Bardos, 2019',
          sourceType: 'circulo_bardos',
          impact: 'aclara',
        },
      ],
      references: [
        { book: 'Core Exxet', pages: '90' },
        { book: 'El Círculo de Bardos', pages: '2019' },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it('rechaza categoría "campana" fuera del namespace "campana" y viceversa', () => {
    const bad1 = WikiFrontmatterSchema.safeParse({
      ...validBase,
      namespace: 'reglas',
      category: 'campana',
    });
    expect(bad1.success).toBe(false);

    const bad2 = WikiFrontmatterSchema.safeParse({
      ...validBase,
      namespace: 'campana',
      category: 'combate',
    });
    expect(bad2.success).toBe(false);
  });

  it('rechaza slugs con mayúsculas o espacios e IDs de FAQ duplicados', () => {
    expect(WikiFrontmatterSchema.safeParse({ ...validBase, slug: 'Con Mayusculas' }).success).toBe(false);
    expect(
      WikiFrontmatterSchema.safeParse({
        ...validBase,
        authorFaqs: [
          { id: 'dup', question: 'Q1', summary: 'S1', sourceRef: 'Foros p.1' },
          { id: 'dup', question: 'Q2', summary: 'S2', sourceRef: 'Foros p.2' },
        ],
      }).success,
    ).toBe(false);
  });
});

describe('Wiki · Normalización y diccionario de alias de Anima', () => {
  it('normaliza tildes, mayúsculas y signos de puntuación', () => {
    expect(normalizeWikiText('¡Resistencia Mágica / Crítico!')).toBe('resistencia magica critico');
  });

  it('expande abreviaturas clave (TA, HA, HD, PV, RF..RV, CM, ACT, TDA)', () => {
    for (const abbr of ['TA', 'HA', 'HD', 'PV', 'RF', 'RM', 'RP', 'RE', 'RV', 'CM', 'ACT', 'TDA']) {
      const res = expandSearchQuery(abbr);
      expect(res.matchedAliasLabels.length, `Alias faltante para ${abbr}`).toBeGreaterThan(0);
      expect(res.expandedQueries.length, `Expansión vacía para ${abbr}`).toBeGreaterThan(1);
    }
    expect(expandAliasesForTerms(['TA'])).toContain('tipo de armadura');
    expect(expandAliasesForTerms(['CM'])).toContain('conocimiento marcial');
  });
});

describe('Wiki · Parser de Markdown, [[wikilinks]] y grafo de backlinks', () => {
  it('parsea tokens inline, tablas, fórmulas, callouts, author-faq y catalog_embed', () => {
    const md = `
## Resolución
Usa [[presa|la Presa]] junto a **FUE** y \`1d100\`, o [[cat:spell:Dominar la Vida|Dominar la Vida]].

| Col A | Col B |
| --- | --- |
| [[iniciativa|Iniciativa]] | +20 |

:::formula{label="Ataque"}
1d100 + HA - HD
:::

:::callout{variant="ejemplo" title="Ejemplo"}
Caso de **prueba**.
:::

:::author-faq{id="faq-1"}:::

:::catalog{type="status-effects" filter="presa" limit="5"}:::
`;
    const parsed = parseWikiMarkdownBody(md);
    expect(parsed.toc).toEqual([{ id: 'resolucion', text: 'Resolución', level: 2 }]);
    expect(parsed.linksOut).toEqual(['presa', 'iniciativa']);
    expect(parsed.blocks.some((b) => b.kind === 'table')).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === 'formula')).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === 'callout')).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === 'author_faq' && b.faqId === 'faq-1')).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === 'catalog_embed' && b.embedType === 'status-effects')).toBe(true);

    const tokens = parseInlineTokens('Ver [[cat:spell:Bola de Fuego|Bola]]');
    expect(tokens.some((t) => t.kind === 'catalog_link' && t.target === 'Bola de Fuego')).toBe(true);

    const boldLink = parseInlineTokens('**[[raices-culturales-y-economia|Equipo]]** y **ver [[presa|Presa]]**');
    expect(boldLink.filter((t) => t.kind === 'wikilink').map((t) => t.slug)).toEqual([
      'raices-culturales-y-economia',
      'presa',
    ]);

    const nested = parseInlineTokens(
      '**Otros *Godkillers***, **Compañeros caídos ante *Et Tcher*** y **[[griever|Griever]] y *Tiamat*** · ***Énfasis***',
    );
    expect(nested.some((t) => t.kind === 'bold_italic' && t.value === 'Godkillers')).toBe(true);
    expect(nested.some((t) => t.kind === 'bold_italic' && t.value === 'Et Tcher')).toBe(true);
    expect(nested.some((t) => t.kind === 'bold_italic' && t.value === 'Tiamat')).toBe(true);
    expect(nested.some((t) => t.kind === 'bold_italic' && t.value === 'Énfasis')).toBe(true);
    expect(nested.every((t) => !('value' in t) || !t.value.includes('*'))).toBe(true);
  });

  it('calcula backlinks inversos ignorando auto-enlaces y slugs inexistentes', () => {
    const bl = computeBacklinks([
      { slug: 'a', title: 'Alpha', namespace: 'reglas', category: 'combate', bookTheme: 'core', linksOut: ['b', 'a', 'fantasma'] },
      { slug: 'b', title: 'Beta', namespace: 'reglas', category: 'combate', bookTheme: 'core', linksOut: ['a'] },
    ]);
    expect(bl.b.map((x) => x.slug)).toEqual(['a']);
    expect(bl.a.map((x) => x.slug)).toEqual(['b']);
    expect(bl.fantasma).toBeUndefined();
  });
});

describe('Wiki · Buscador MiniSearch (alias, fuzzy, ranking y filtros)', () => {
  const docs: WikiArticleSearchDoc[] = [
    WikiArticleSearchDocSchema.parse({
      id: 'armaduras-reglas',
      slug: 'armaduras-reglas',
      title: 'Tipos de Armadura',
      aliasesText: expandAliasesForTerms(['Tipo de Armadura', 'TA']).join(' '),
      termsText: 'TA Entereza Rotura',
      tldr: 'Cómo protege cada tipo de armadura frente al daño físico y sobrenatural.',
      headingsText: 'Cálculo de daño y TA',
      bodyText: 'Las armaduras reducen el porcentaje de daño recibido según la TDA.',
      namespace: 'reglas',
      category: 'combate',
      bookTheme: 'core',
      primaryBook: 'Core Exxet',
      priority: 95,
      hasAuthorFaq: true,
    }),
    WikiArticleSearchDocSchema.parse({
      id: 'armaduras-lore',
      slug: 'armaduras-lore',
      title: 'Armaduras ceremoniales del Imperio',
      aliasesText: 'armaduras imperio abel',
      termsText: 'Abel',
      tldr: 'Historia de las armaduras de gala imperiales en Gaïa.',
      headingsText: 'Tradición imperial',
      bodyText: 'Relato de trasfondo sobre armaduras y tipos de armadura de desfile.',
      namespace: 'lore',
      category: 'gaia',
      bookTheme: 'elan',
      primaryBook: 'Gaïa Vol. I',
      priority: 40,
      hasAuthorFaq: false,
    }),
    WikiArticleSearchDocSchema.parse({
      id: 'cronica-norte',
      slug: 'cronica-norte',
      title: 'Orden del Ciervo',
      aliasesText: 'campana norte',
      termsText: 'PNJ',
      tldr: 'Facción propia de mi campaña de mesa.',
      headingsText: 'Historia',
      bodyText: 'Detalle de campaña.',
      namespace: 'campana',
      category: 'campana',
      bookTheme: 'psychic',
      primaryBook: 'Core Exxet',
      priority: 50,
      hasAuthorFaq: false,
    }),
  ];

  const previews: Record<string, ArticlePreviewLookup> = Object.fromEntries(
    docs.map((d) => [
      d.slug,
      {
        slug: d.slug,
        title: d.title,
        aliases: d.slug === 'armaduras-reglas' ? ['TA'] : [],
        namespace: d.namespace,
        category: d.category,
        bookTheme: d.bookTheme,
        priority: d.priority,
        tldr: d.tldr,
        tldrSteps: [],
        primaryBook: d.primaryBook,
        primaryPages: '90',
        hasAuthorFaq: d.hasAuthorFaq,
      },
    ]),
  );

  const catalogItems: CatalogSearchItem[] = [
    {
      id: 'ar::Cuero',
      kind: 'equipo',
      title: 'Cuero',
      subtitle: 'Armadura blanda',
      meta: 'FIL 1',
      aliases: ['armadura', 'TA'],
      detailLines: [{ label: 'Clase', value: 'Blanda' }],
      body: 'Armadura ligera tradicional.',
    },
  ];
  const catalogById = new Map(catalogItems.map((i) => [i.id, i]));
  const catalogIndex = createCatalogMiniSearch(catalogItems);
  const articleIndex = loadArticleSearchIndex(serializeArticleSearchIndex(docs));

  it('encuentra reglas mediante abreviatura TA y prioriza Reglas/Core sobre Lore', () => {
    const res = searchUnified({
      query: 'TA',
      scope: 'todo',
      facet: 'todas',
      articleIndex,
      articlePreviews: previews,
      catalogIndex,
      catalogById,
      allCatalogItems: catalogItems,
    });
    expect(res.matchedAliases).toContain('TA');
    expect(res.results[0]?.articleSlug).toBe('armaduras-reglas');
    expect(res.results[0]?.hasAuthorFaq).toBe(true);
  });

  it('tolera erratas leves (fuzzy matching) y respeta filtros de ámbito y faceta', () => {
    const fuzzy = searchUnified({
      query: 'armadrua',
      scope: 'reglas',
      facet: 'todas',
      articleIndex,
      articlePreviews: previews,
      catalogIndex,
      catalogById,
      allCatalogItems: catalogItems,
    });
    expect(fuzzy.results.length).toBeGreaterThan(0);
    expect(fuzzy.results.every((r) => r.namespace === 'reglas')).toBe(true);

    const campanaOnly = searchUnified({
      query: '',
      scope: 'campana',
      facet: 'todas',
      articleIndex,
      articlePreviews: previews,
      catalogIndex,
      catalogById,
      allCatalogItems: catalogItems,
    });
    expect(campanaOnly.results.map((r) => r.articleSlug)).toEqual(['cronica-norte']);

    const catalogOnly = searchUnified({
      query: 'cuero',
      scope: 'catalogos',
      facet: 'equipo',
      articleIndex,
      articlePreviews: previews,
      catalogIndex,
      catalogById,
      allCatalogItems: catalogItems,
    });
    expect(catalogOnly.results.map((r) => r.catalogItemId)).toEqual(['ar::Cuero']);
  });

  it('serializa y recarga correctamente con MiniSearch', () => {
    const ms = createArticleMiniSearch(docs);
    const reloaded = loadArticleSearchIndex(JSON.stringify(ms.toJSON()));
    expect(reloaded.search('armadura').length).toBeGreaterThan(0);
  });
});

describe('Wiki · Artefactos compilados (scripts/build_wiki.ts)', () => {
  it('genera manifest.json, índices divididos reglas/lore y chunks válidos con backlinks cruzados', () => {
    const manifestPath = path.join(GENERATED_DIR, 'manifest.json');
    const searchIndexReglasPath = path.join(GENERATED_DIR, 'search-index-reglas.json');
    const searchIndexLorePath = path.join(GENERATED_DIR, 'search-index-lore.json');
    const legacyIndexPath = path.join(GENERATED_DIR, 'search-index.json');
    const combateChunkPath = path.join(GENERATED_DIR, 'chunks', 'combate.json');

    expect(fs.existsSync(manifestPath)).toBe(true);
    expect(fs.existsSync(searchIndexReglasPath)).toBe(true);
    expect(fs.existsSync(searchIndexLorePath)).toBe(true);
    expect(fs.existsSync(legacyIndexPath)).toBe(false);
    expect(fs.existsSync(combateChunkPath)).toBe(true);
    expect(fs.statSync(searchIndexReglasPath).size).toBeLessThan(800 * 1024);

    const manifest = WikiManifestSchema.parse(JSON.parse(fs.readFileSync(manifestPath, 'utf-8')));
    const backlinksPath = path.join(GENERATED_DIR, 'backlinks.json');
    expect(fs.existsSync(backlinksPath)).toBe(true);
    const backlinks = WikiBacklinksMapSchema.parse(JSON.parse(fs.readFileSync(backlinksPath, 'utf-8')));
    expect(manifest.version).toBe(2);
    expect(manifest.totalArticles).toBeGreaterThanOrEqual(69);
    expect(manifest.countsByNamespace.campana).toBe(0);
    expect(manifest.countsByNamespace.lore).toBeGreaterThanOrEqual(9);
    expect(manifest.previews.presa?.hasAuthorFaq).toBe(true);
    expect(manifest.previews.kali?.hasStatblock).toBe(true);
    expect(manifest.previews.nascal?.hasStatblock).toBe(true);
    expect((backlinks.presa ?? []).length).toBeGreaterThanOrEqual(1);
    expect((backlinks.kali ?? []).length).toBeGreaterThanOrEqual(1);
    expect((backlinks.nascal ?? []).length).toBeGreaterThanOrEqual(1);
    expect(getAlphaBucket('abel')).toBe('a-f');
    expect(getAlphaBucket('kali')).toBe('g-m');
    expect(getAlphaBucket('nascal')).toBe('n-z');
    expect(getAlphaBucket6('abel')).toBe('a-d');
    expect(getAlphaBucket6('faust')).toBe('e-h');
    expect(getAlphaBucket6('kali')).toBe('i-l');
    expect(getAlphaBucket6('nascal')).toBe('m-p');
    expect(getAlphaBucket6('romeo')).toBe('q-t');
    expect(getAlphaBucket6('zhorne')).toBe('u-z');
    expect(manifest.previews.kali?.statblockOrigin).toBe('oficial');
    expect(manifest.previews.nascal?.statblockOrigin).toBe('oficial');

    // Blindajes Opción A en WikiNpcStatblockFileSchema
    const sampleSb = JSON.parse(
      fs.readFileSync(path.join(import.meta.dirname, '..', 'src', 'content', 'wiki', 'statblocks', 'kali.json'), 'utf-8'),
    );
    expect(
      WikiNpcStatblockFileSchema.safeParse({
        ...sampleSb,
        statblockOrigin: 'fanmade',
        lore: { nombre: 'No permitido' },
        sourceNote: 'Suplemento Fan-Made p. 1',
        authorReview: { source: 'Compilación de los Foros, p. 12', verdict: 'fiel', summary: 'OK' },
      }).success,
    ).toBe(false);
    expect(
      WikiNpcStatblockFileSchema.safeParse({
        ...sampleSb,
        statblockOrigin: 'fanmade',
        sourceNote: '',
        authorReview: { source: 'Compilación de los Foros, p. 12', verdict: 'fiel', summary: 'OK' },
      }).success,
    ).toBe(false);
    expect(
      WikiNpcStatblockFileSchema.safeParse({
        ...sampleSb,
        statblockOrigin: 'fanmade',
        sourceNote: 'Suplemento Fan-Made p. 1',
      }).success,
    ).toBe(false);
    expect(
      WikiNpcStatblockFileSchema.safeParse({
        ...sampleSb,
        statblockOrigin: 'fanmade',
        sourceNote: 'Suplemento Fan-Made p. 1',
        authorReview: {
          source: 'Compilación de los Foros, p. 12',
          verdict: 'parcial',
          summary: 'Verificado por el autor.',
        },
      }).success,
    ).toBe(true);

    // Quick tables extraídas a mini-chunk separado
    const quickTablesPath = path.join(GENERATED_DIR, 'quick-tables.json');
    expect(fs.existsSync(quickTablesPath)).toBe(true);
    const quickTables = WikiQuickTablesMapSchema.parse(
      JSON.parse(fs.readFileSync(quickTablesPath, 'utf-8')),
    );
    expect(Object.keys(quickTables).length).toBeGreaterThanOrEqual(30);

    // Anexos estadísticos compilados en buckets diferidos
    const sbGMPath = path.join(GENERATED_DIR, 'statblocks', 'g-m.json');
    expect(fs.existsSync(sbGMPath)).toBe(true);
    const sbGM = WikiStatblockBucketPayloadSchema.parse(
      JSON.parse(fs.readFileSync(sbGMPath, 'utf-8')),
    );
    expect(sbGM.statblocks.kali?.entry.nombre).toBe('Kali');
    expect(sbGM.statblocks.kali?.entry.nivel).toBe(10);
    expect(manifest.statblockSlugToBucket.kali).toBe('g-m');

    // Chunk de personajes (soporta sub-chunking automático 1 -> 3 -> 6 bloques)
    const kaliChunkId = manifest.slugToChunk.kali;
    const nascalChunkId = manifest.slugToChunk.nascal;
    expect(kaliChunkId).toBeTruthy();
    expect(nascalChunkId).toBeTruthy();
    const kaliChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', `${kaliChunkId}.json`), 'utf-8')),
    );
    const nascalChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', `${nascalChunkId}.json`), 'utf-8')),
    );
    expect(kaliChunk.articles.some((a) => a.slug === 'kali' && a.statblockRef === 'kali')).toBe(true);
    expect(
      nascalChunk.articles.some(
        (a) => a.slug === 'nascal' && a.bestiaryRefId === 'ext-ser-nascal-maestro-marionetista',
      ),
    ).toBe(true);
    expect((backlinks['estados-alterados'] ?? []).length).toBeGreaterThanOrEqual(2);
    expect((backlinks['caracteristicas-y-resistencias'] ?? []).length).toBeGreaterThanOrEqual(3);
    expect((backlinks['fundamentos-de-la-magia'] ?? []).length).toBeGreaterThanOrEqual(3);
    expect((backlinks['fundamentos-del-ki'] ?? []).length).toBeGreaterThanOrEqual(4);
    expect((backlinks['fundamentos-psiquicos'] ?? []).length).toBeGreaterThanOrEqual(2);
    expect((backlinks['fundamentos-de-artefactos'] ?? []).length).toBeGreaterThanOrEqual(2);
    expect((backlinks['gnosis-y-natura'] ?? []).length).toBeGreaterThanOrEqual(3);
    expect((backlinks['cosmologia-y-la-vigilia'] ?? []).length).toBeGreaterThanOrEqual(3);

    const combateChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(combateChunkPath, 'utf-8')),
    );
    expect(combateChunk.articles.length).toBeGreaterThanOrEqual(26);
    expect(combateChunk.articles.some((a) => a.slug === 'presa')).toBe(true);

    const creacionChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'creacion.json'), 'utf-8')),
    );
    expect(creacionChunk.articles.length).toBeGreaterThanOrEqual(14);

    const magiaChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'magia.json'), 'utf-8')),
    );
    expect(magiaChunk.articles.length).toBeGreaterThanOrEqual(28);
    expect(magiaChunk.articles.find((a) => a.slug === 'elan-y-dones')?.bookTheme).toBe('elan');

    const kiChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'ki.json'), 'utf-8')),
    );
    expect(kiChunk.articles.length).toBeGreaterThanOrEqual(23);
    expect(kiChunk.articles.every((a) => a.bookTheme === 'dominus')).toBe(true);

    const psiquicosChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'psiquicos.json'), 'utf-8')),
    );
    expect(psiquicosChunk.articles.length).toBeGreaterThanOrEqual(8);
    expect(psiquicosChunk.articles.every((a) => a.bookTheme === 'psychic')).toBe(true);

    const artefactosChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'artefactos.json'), 'utf-8')),
    );
    expect(artefactosChunk.articles.length).toBeGreaterThanOrEqual(18);
    expect(artefactosChunk.articles.every((a) => a.bookTheme === 'core' || a.bookTheme === 'arcana')).toBe(true);

    const bestiarioChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'bestiario.json'), 'utf-8')),
    );
    expect(bestiarioChunk.articles.length).toBeGreaterThanOrEqual(16);
    expect(bestiarioChunk.articles.every((a) => a.namespace === 'reglas')).toBe(true);

    const gaiaChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'gaia.json'), 'utf-8')),
    );
    expect(gaiaChunk.articles.length).toBeGreaterThanOrEqual(7);
    expect(gaiaChunk.articles.every((a) => a.namespace === 'lore')).toBe(true);

    const faqChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'faq.json'), 'utf-8')),
    );
    expect(faqChunk.articles.length).toBeGreaterThanOrEqual(6);
    const sistemaChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'sistema.json'), 'utf-8')),
    );
    expect(sistemaChunk.category).toBe('sistema');
    expect(sistemaChunk.articles.length).toBeGreaterThanOrEqual(32);
    const direccionChunk = WikiChunkSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'chunks', 'direccion.json'), 'utf-8')),
    );
    expect(direccionChunk.category).toBe('direccion');
    expect(direccionChunk.articles.length).toBeGreaterThanOrEqual(21);

    const searchIndexReglas = loadArticleSearchIndex(fs.readFileSync(searchIndexReglasPath, 'utf-8'));
    const searchIndexLore = loadArticleSearchIndex(fs.readFileSync(searchIndexLorePath, 'utf-8'));
    const hits = searchIndexReglas.search('agarre');
    expect(hits.some((h) => String(h.slug ?? h.id) === 'presa')).toBe(true);
    expect(searchIndexLore.search('wissenschaft').some((h) => String(h.slug ?? h.id) === 'wissenschaft')).toBe(true);
  });

  it('resuelve consultas reales de combate "Modo Partida" en el top 3 con insignias de FAQ', () => {
    const manifest = WikiManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'manifest.json'), 'utf-8')),
    );
    const searchIndexReglas = loadArticleSearchIndex(
      fs.readFileSync(path.join(GENERATED_DIR, 'search-index-reglas.json'), 'utf-8'),
    );
    const searchIndexLore = loadArticleSearchIndex(
      fs.readFileSync(path.join(GENERATED_DIR, 'search-index-lore.json'), 'utf-8'),
    );
    const emptyCatalog = createCatalogMiniSearch([]);
    const emptyById = new Map<string, CatalogSearchItem>();

    const cases: Array<{ query: string; expected: string[]; requireFaq?: boolean }> = [
      { query: 'TDA', expected: ['dano-y-armadura'], requireFaq: true },
      { query: 'TA', expected: ['dano-y-armadura'], requireFaq: true },
      { query: 'HA', expected: ['ataque-y-defensa'], requireFaq: true },
      { query: 'HD', expected: ['ataque-y-defensa'], requireFaq: true },
      { query: 'contraataque', expected: ['ataque-y-defensa'], requireFaq: true },
      { query: 'critico', expected: ['criticos-y-localizaciones'], requireFaq: true },
      { query: 'pifia', expected: ['pifias-y-tiradas-abiertas'], requireFaq: true },
      { query: 'derribo', expected: ['maniobras-de-combate'], requireFaq: true },
      { query: 'flanqueo', expected: ['modificadores-de-situacion'] },
      { query: 'modificadores combate', expected: ['modificadores-de-situacion'] },
      { query: 'desarme desarmar', expected: ['maniobras-de-combate'] },
      { query: 'equipo inicial', expected: ['raices-culturales-y-economia'] },
      { query: 'zeon act', expected: ['fundamentos-de-la-magia'] },
      { query: 'rotura', expected: ['armas-escudos-y-rotura'], requireFaq: true },
      { query: 'cansancio', expected: ['cansancio-y-recuperacion'], requireFaq: true },
      // Erratas tipográficas frecuentes en mesa
      { query: 'critco', expected: ['criticos-y-localizaciones'] },
      { query: 'inicitva', expected: ['iniciativa'] },
      { query: 'cansacio', expected: ['cansancio-y-recuperacion'] },
      // Consultas Lote B (Creación, Habilidades, Resistencias y Peligros)
      { query: 'PD', expected: ['creacion-de-personajes'], requireFaq: true },
      { query: 'PC', expected: ['ventajas-desventajas-y-legados'], requireFaq: true },
      { query: 'PX', expected: ['experiencia-y-subida-de-nivel'], requireFaq: true },
      { query: 'RF', expected: ['caracteristicas-y-resistencias'], requireFaq: true },
      { query: 'RM', expected: ['caracteristicas-y-resistencias'], requireFaq: true },
      { query: 'dificultad', expected: ['habilidades-secundarias-y-dificultades'], requireFaq: true },
      { query: 'zen', expected: ['inhumano-y-zen', 'habilidades-secundarias-y-dificultades'], requireFaq: true },
      { query: 'inhumano', expected: ['inhumano-y-zen'], requireFaq: true },
      { query: 'nephilim', expected: ['razas-y-nephilim'], requireFaq: true },
      { query: 'cambio de categoria', expected: ['categorias-y-arquetipos'], requireFaq: true },
      { query: 'veneno', expected: ['venenos-y-antidotos', 'accidentes-venenos-y-enfermedades'] },
      { query: 'caida', expected: ['caidas', 'accidentes-venenos-y-enfermedades'] },
      // Erratas Lote B
      { query: 'dificutad', expected: ['habilidades-secundarias-y-dificultades'] },
      { query: 'nepilim', expected: ['razas-y-nephilim'] },
      { query: 'vneno', expected: ['venenos-y-antidotos', 'accidentes-venenos-y-enfermedades'] },
      // Consultas Lote C (Magia, Convocación, Elan, Metamagia, Sheele y Rituales)
      { query: 'ACT', expected: ['fundamentos-de-la-magia'], requireFaq: true },
      { query: 'NM', expected: ['fundamentos-de-la-magia'], requireFaq: true },
      { query: 'zeon', expected: ['fundamentos-de-la-magia'], requireFaq: true },
      { query: 'proyeccion magica', expected: ['lanzamiento-y-proyeccion-magica'], requireFaq: true },
      { query: 'escudo magico', expected: ['escudos-y-defensa-magica'], requireFaq: true },
      { query: 'magia innata', expected: ['mantenimiento-y-magia-innata'], requireFaq: true },
      { query: 'mantenimiento', expected: ['mantenimiento-y-magia-innata'], requireFaq: true },
      { query: 'metamagia', expected: ['metamagia-y-esferas'], requireFaq: true },
      { query: 'onmyodo', expected: ['teorema-onmyodo'] },
      { query: 'convocacion', expected: ['convocacion-y-pactos'], requireFaq: true },
      { query: 'familiar', expected: ['familiares-y-vinculos'], requireFaq: true },
      { query: 'sheele', expected: ['sheele-y-espiritus'], requireFaq: true },
      { query: 'elan', expected: ['elan-y-dones'], requireFaq: true },
      { query: 'ritual', expected: ['alta-magia-rituales-y-grimorios', 'rituales-misticos'], requireFaq: true },
      // Erratas Lote C
      { query: 'metmagia', expected: ['metamagia-y-esferas'] },
      { query: 'conbocacion', expected: ['convocacion-y-pactos'] },
      { query: 'innta', expected: ['mantenimiento-y-magia-innata'] },
      // Consultas Lote D (Ki, Artes Marciales, Técnicas, Ars Magnus, Tablas y Némesis)
      { query: 'CM', expected: ['fundamentos-del-ki'], requireFaq: true },
      { query: 'ki', expected: ['fundamentos-del-ki'], requireFaq: true },
      { query: 'reserva unificada', expected: ['fundamentos-del-ki'], requireFaq: true },
      { query: 'tecnica de dominio', expected: ['tecnicas-de-dominio-del-ki'], requireFaq: true },
      { query: 'arte marcial', expected: ['artes-marciales'], requireFaq: true },
      { query: 'ars magnus', expected: ['ars-magnus'] },
      { query: 'arma imposible', expected: ['armas-imposibles'], requireFaq: true },
      { query: 'nemesis', expected: ['nemesis'], requireFaq: true },
      { query: 'armadura de vacio', expected: ['nemesis'], requireFaq: true },
      { query: 'extrusion de aura', expected: ['habilidades-del-ki'], requireFaq: true },
      { query: 'limite', expected: ['limites-y-reglas-avanzadas-del-ki'], requireFaq: true },
      { query: 'modulo de arma', expected: ['modulos-y-tablas-de-combate'], requireFaq: true },
      // Erratas Lote D
      { query: 'nemessis', expected: ['nemesis'] },
      { query: 'arss magnus', expected: ['ars-magnus'] },
      { query: 'tencica', expected: ['tecnicas-de-dominio-del-ki', 'creacion-de-tecnicas-del-ki'] },
      // Consultas Lote E (Psíquicos, Artefactos y Complementos Web)
      { query: 'CV', expected: ['fundamentos-psiquicos'], requireFaq: true },
      { query: 'potencial psiquico', expected: ['fundamentos-psiquicos'], requireFaq: true },
      { query: 'proyeccion psiquica', expected: ['uso-y-proyeccion-psiquica'], requireFaq: true },
      { query: 'patron mental', expected: ['patrones-mentales'], requireFaq: true },
      { query: 'telequinesis', expected: ['disciplinas-y-patrones-mentales'], requireFaq: true },
      { query: 'poder innato', expected: ['mantenimiento-y-poderes-innatos'], requireFaq: true },
      { query: 'artefacto', expected: ['fundamentos-de-artefactos'], requireFaq: true },
      { query: 'forja', expected: ['creacion-y-forja-de-artefactos'], requireFaq: true },
      { query: 'calidad', expected: ['materiales-especiales-y-gemas', 'fundamentos-de-artefactos', 'armas-escudos-y-rotura'], requireFaq: true },
      { query: 'alquimia', expected: ['alquimia-pocimas-y-consumibles'], requireFaq: true },
      { query: 'tecnomagia', expected: ['tecnomagia-logias-y-jurgand'], requireFaq: true },
      { query: 'maldicion', expected: ['objetos-malditos-y-lazos-animicos', 'reliquias-maldiciones-y-complementos'], requireFaq: true },
      // Erratas Lote E
      { query: 'psquico', expected: ['fundamentos-psiquicos', 'uso-y-proyeccion-psiquica'] },
      { query: 'artefcto', expected: ['fundamentos-de-artefactos', 'creacion-y-forja-de-artefactos'] },
      { query: 'telekinesis', expected: ['disciplinas-y-patrones-mentales'] },
      // Consultas Lote F — Bestiario y Metarreglas (Reglas)
      { query: 'gnosis', expected: ['gnosis-y-natura'], requireFaq: true },
      { query: 'natura', expected: ['gnosis-y-natura'], requireFaq: true },
      { query: 'creacion de seres', expected: ['creacion-de-seres-y-monstruos'], requireFaq: true },
      { query: 'poderes de monstruo', expected: ['poderes-y-capacidades-de-monstruo'], requireFaq: true },
      { query: 'dragon', expected: ['entidades-superiores-y-dragones'], requireFaq: true },
      { query: 'gnossis', expected: ['gnosis-y-natura'] },
    ];

    for (const c of cases) {
      const res = searchUnified({
        query: c.query,
        scope: 'reglas',
        facet: 'todas',
        articleIndex: searchIndexReglas,
        loreArticleIndex: null,
        articlePreviews: manifest.previews,
        catalogIndex: emptyCatalog,
        catalogById: emptyById,
        allCatalogItems: [],
        limit: 10,
      });
      const top3 = res.results.slice(0, 3).map((r) => r.articleSlug);
      expect(
        top3.some((slug) => slug && c.expected.includes(slug)),
        `Consulta "${c.query}" devolvió top 3 = [${top3.join(', ')}], esperaba uno de [${c.expected.join(', ')}]`,
      ).toBe(true);
      if (c.requireFaq) {
        const hit = res.results.find((r) => r.articleSlug && c.expected.includes(r.articleSlug));
        expect(hit?.hasAuthorFaq, `Se esperaba hasAuthorFaq=true para "${c.query}"`).toBe(true);
      }
    }

    // Consultas Lote F — Lore de Gaïa (ámbito lore y todo)
    const loreCases: Array<{ query: string; expected: string[] }> = [
      { query: 'vigilia', expected: ['cosmologia-y-la-vigilia'] },
      { query: 'imperio de abel', expected: ['el-imperio-de-abel-y-la-iglesia', 'abel'] },
      { query: 'wissenschaft', expected: ['wissenschaft', 'organizaciones-secretas-de-gaia'] },
      { query: 'samael', expected: ['samael', 'organizaciones-secretas-de-gaia'] },
      { query: 'varja', expected: ['alianza-azur-y-naciones-del-viejo-continente', 'el-culto-a-las-estaciones'] },
      { query: 'eurakia', expected: ['eurakia-y-los-interregnos'] },
      { query: 'wissenshaft', expected: ['wissenschaft', 'organizaciones-secretas-de-gaia'] },
      { query: 'vigila', expected: ['cosmologia-y-la-vigilia'] },
    ];
    for (const c of loreCases) {
      const res = searchUnified({
        query: c.query,
        scope: 'lore',
        facet: 'todas',
        articleIndex: searchIndexReglas,
        loreArticleIndex: searchIndexLore,
        articlePreviews: manifest.previews,
        catalogIndex: emptyCatalog,
        catalogById: emptyById,
        allCatalogItems: [],
        limit: 10,
      });
      const top3 = res.results.slice(0, 3).map((r) => r.articleSlug);
      expect(
        top3.some((slug) => slug && c.expected.includes(slug)),
        `Consulta lore "${c.query}" devolvió top 3 = [${top3.join(', ')}], esperaba uno de [${c.expected.join(', ')}]`,
      ).toBe(true);
    }

    // Ranking: en consultas mixtas en ámbito "todo", Reglas gana a Lore
    for (const mixed of ['elan', 'magia', 'dragon']) {
      const res = searchUnified({
        query: mixed,
        scope: 'todo',
        facet: 'todas',
        articleIndex: searchIndexReglas,
        loreArticleIndex: searchIndexLore,
        articlePreviews: manifest.previews,
        catalogIndex: emptyCatalog,
        catalogById: emptyById,
        allCatalogItems: [],
        limit: 5,
      });
      expect(
        res.results[0]?.namespace,
        `En ámbito "todo", "${mixed}" debería priorizar reglas sobre lore`,
      ).toBe('reglas');
    }

    // Faceta "FAQ Autor" devuelve todos los artículos con hasAuthorFaq=true (no solo category=faq)
    const faqFacetRes = searchUnified({
      query: '',
      scope: 'todo',
      facet: 'faq',
      articleIndex: searchIndexReglas,
      loreArticleIndex: searchIndexLore,
      articlePreviews: manifest.previews,
      catalogIndex: emptyCatalog,
      catalogById: emptyById,
      allCatalogItems: [],
      limit: 100,
    });
    expect(faqFacetRes.results.length).toBeGreaterThanOrEqual(45);
    expect(
      faqFacetRes.results.every(
        (r) => r.category === 'faq' || r.hasAuthorFaq,
      ),
    ).toBe(true);
    expect(faqFacetRes.results.some((r) => r.articleSlug === 'metarreglas-y-erratas-generales')).toBe(true);
  });

  it('valida los 18 anexos fan-made Opción A (G8) con authorReview, sin lore y canon intacto', () => {
    const manifest = WikiManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'manifest.json'), 'utf-8')),
    );
    const fanmadeSlugs = [
      'lilith',
      'morrigan',
      'reinhold',
      'mijhail',
      'kristen',
      'adolf-brunner',
      'eve',
      'hiro',
      'faust-orbatos',
      'vayl',
      'dereck-shezzard',
      'kagami',
      'rah-sith',
      'marchosias-lostaroth',
      'frederick-adler',
      'luther-delacroix',
      'sylvia-ul-del-sylvanus',
      'kerberos',
    ];
    for (const slug of fanmadeSlugs) {
      const preview = manifest.previews[slug];
      expect(preview, `Falta artículo ${slug} en manifest`).toBeTruthy();
      expect(preview?.hasStatblock).toBe(true);
      expect(preview?.statblockOrigin).toBe('fanmade');

      const bucket = manifest.statblockSlugToBucket[slug];
      expect(bucket, `Falta bucket statblock para ${slug}`).toBeTruthy();
      const payload = WikiStatblockBucketPayloadSchema.parse(
        JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, 'statblocks', `${bucket}.json`), 'utf-8')),
      );
      const sb = payload.statblocks[slug];
      expect(sb, `Falta ficha ${slug} en bucket ${bucket}`).toBeTruthy();
      expect(sb?.statblockOrigin).toBe('fanmade');
      expect(sb?.lore).toBeUndefined();
      expect(sb?.authorReview?.summary.length ?? 0).toBeGreaterThan(10);
      expect(sb?.sourceNote?.length ?? 0).toBeGreaterThan(10);
    }

    // El Coronel se mantiene estrictamente oficial (DP1)
    expect(manifest.previews['el-coronel']?.statblockOrigin).toBe('oficial');
    // Kyler y Frey/Freya excluidos del canon
    expect(manifest.previews.kyler).toBeUndefined();
    expect(manifest.previews['frey-y-freya']).toBeUndefined();
    // Sylvia no afirma usar arco Kaithel Real en su lore oficial
    const sylviaMd = fs.readFileSync(
      path.join(process.cwd(), 'src', 'content', 'wiki', 'personajes', 'sylvia-ul-del-sylvanus.md'),
      'utf-8',
    );
    expect(sylviaMd).toContain('POD');
    expect(sylviaMd).toContain('no utiliza arco ni flechas');
    expect(sylviaMd).not.toContain('Kaithel Real');
    // Volumen total de la enciclopedia expandida
    expect(manifest.totalArticles).toBeGreaterThanOrEqual(1150);
  });
});

describe('Wiki · Pila de navegación (Atrás / Adelante / Breadcrumb)', () => {
  it('gestiona openArticle, goToIndex, stepNav, updateNavTitle y applyNavSnapshot sin duplicados', () => {
    useWikiStore.setState({
      activeSlug: null,
      openSlugs: [],
      scopeFilter: 'todo',
      categoryFilter: 'todas',
      navStack: [],
      navIndex: -1,
    });

    const store = useWikiStore.getState();
    store.seedNavEntry({ slug: null, title: 'Índice', scope: 'todo', category: 'todas' });
    expect(useWikiStore.getState().navStack).toHaveLength(1);
    expect(useWikiStore.getState().navIndex).toBe(0);

    // Abrir Presa y evitar duplicado consecutivo
    store.openArticle('presa', 'presa');
    store.openArticle('presa', 'Presa');
    expect(useWikiStore.getState().navStack).toHaveLength(2);
    expect(useWikiStore.getState().navStack[1]?.title).toBe('Presa');

    // Navegar a Maniobras y actualizar título dinámicamente
    store.openArticle('maniobras-de-combate', 'maniobras-de-combate');
    store.updateNavTitle('maniobras-de-combate', 'Maniobras de Combate');
    expect(useWikiStore.getState().navIndex).toBe(2);
    expect(useWikiStore.getState().navStack[2]?.title).toBe('Maniobras de Combate');

    // Retroceder a Presa y avanzar de nuevo
    const back1 = store.stepNav(-1);
    expect(back1?.slug).toBe('presa');
    expect(useWikiStore.getState().activeSlug).toBe('presa');
    expect(useWikiStore.getState().navIndex).toBe(1);

    const fwd1 = store.stepNav(1);
    expect(fwd1?.slug).toBe('maniobras-de-combate');
    expect(useWikiStore.getState().activeSlug).toBe('maniobras-de-combate');

    // Retroceder y abrir nueva rama trunca el historial forward
    store.stepNav(-1);
    store.goToIndex('reglas', 'combate', 'Combate');
    expect(useWikiStore.getState().navStack).toHaveLength(3);
    expect(useWikiStore.getState().activeSlug).toBeNull();
    expect(useWikiStore.getState().scopeFilter).toBe('reglas');
    expect(useWikiStore.getState().categoryFilter).toBe('combate');
    expect(useWikiStore.getState().stepNav(1)).toBeNull();

    // applyNavSnapshot restaura sin empujar duplicado
    store.applyNavSnapshot({ slug: 'presa', title: 'Presa', scope: 'todo', category: 'todas' }, 1);
    expect(useWikiStore.getState().navIndex).toBe(1);
    expect(useWikiStore.getState().activeSlug).toBe('presa');
  });
});
