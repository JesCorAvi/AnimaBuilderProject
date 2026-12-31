/**
 * Esquemas Zod 4 estrictos para la Wiki enciclopédica de Anima: Beyond Fantasy.
 * Módulo puro (sin React ni DOM): reutilizable en scripts/build_wiki.ts, frontend y Vitest.
 */
import { z } from 'zod';

export const WikiNamespaceSchema = z.enum(['reglas', 'lore', 'catalogos', 'campana']);
export type WikiNamespace = z.infer<typeof WikiNamespaceSchema>;

export const WikiCategorySchema = z.enum([
  'sistema',
  'combate',
  'magia',
  'ki',
  'psiquicos',
  'creacion',
  'artefactos',
  'bestiario',
  'direccion',
  'gaia',
  'personajes',
  'naciones',
  'organizaciones',
  'lugares',
  'historia',
  'reliquias',
  'faq',
  'campana',
]);
export type WikiCategory = z.infer<typeof WikiCategorySchema>;

export const WikiCoverageSchema = z.enum(['completo', 'breve', 'mencion']);
export type WikiCoverage = z.infer<typeof WikiCoverageSchema>;

export const WikiBookThemeSchema = z.enum(['core', 'dominus', 'arcana', 'psychic', 'elan']);
export type WikiBookTheme = z.infer<typeof WikiBookThemeSchema>;

export const WikiSourceBookSchema = z.enum([
  'Core Exxet',
  'Dominus Exxet',
  'Arcana Exxet',
  'Prometheus Exxet',
  'Bestiario',
  'Los que Caminaron con Nosotros',
  'Gaïa Vol. I',
  'Gaïa Vol. II',
  'Complemento Web Vol. 1',
  'Complemento Web Vol. 2',
  'Complemento Web Vol. 3',
  'Compilación de los Foros',
  'El Círculo de Bardos',
  'Dramatis Personae',
  'Dramatis Personae Vol. II',
  'Dramatis Personae Vol. II (Alt)',
  'Dramatis Personae: Les Jaeger',
  'Pantalla del Director',
]);
export type WikiSourceBook = z.infer<typeof WikiSourceBookSchema>;

export const WikiCitationSchema = z.object({
  book: WikiSourceBookSchema,
  pages: z.string().min(1),
  section: z.string().min(1).optional(),
});
export type WikiCitation = z.infer<typeof WikiCitationSchema>;

export const WikiAuthorFaqImpactSchema = z.enum(['aclara', 'matiza', 'corrige', 'errata']);
export type WikiAuthorFaqImpact = z.infer<typeof WikiAuthorFaqImpactSchema>;

export const WikiAuthorFaqSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  question: z.string().min(1),
  summary: z.string().min(1),
  sourceRef: z.string().min(1),
  sourceType: z.enum(['foros', 'circulo_bardos', 'complemento']).default('foros'),
  impact: WikiAuthorFaqImpactSchema.default('aclara'),
});
export type WikiAuthorFaq = z.infer<typeof WikiAuthorFaqSchema>;

export const WikiQuickTableSchema = z.object({
  caption: z.string().optional(),
  headers: z.array(z.string().min(1)).min(2),
  rows: z.array(z.array(z.string())).min(1),
});
export type WikiQuickTable = z.infer<typeof WikiQuickTableSchema>;

export const WikiInfoboxSchema = z.object({
  tipo: z.string().min(1),
  subsistema: z.string().optional(),
  libroPrincipal: WikiCitationSchema,
  terminosClave: z.array(z.string()).default([]),
  formulasRapidas: z
    .array(
      z.object({
        etiqueta: z.string().min(1),
        formula: z.string().min(1),
      }),
    )
    .default([]),
  // Metadatos enciclopédicos opcionales (personajes, naciones, organizaciones, lugares, reliquias)
  afiliacion: z.string().optional(),
  origen: z.string().optional(),
  estado: z.string().optional(),
  tituloCargo: z.string().optional(),
  raza: z.string().optional(),
  nivel: z.union([z.number().int().min(0), z.string()]).optional(),
  primeraAparicion: z.string().optional(),
  capital: z.string().optional(),
  gobierno: z.string().optional(),
  nivelTecnologico: z.string().optional(),
  nivelSobrenatural: z.string().optional(),
  bloque: z.string().optional(),
  lider: z.string().optional(),
  sede: z.string().optional(),
});
export type WikiInfobox = z.infer<typeof WikiInfoboxSchema>;

export const WikiCatalogEmbedTypeSchema = z.enum([
  'status-effects',
  'weapons',
  'armors',
  'core-table',
  'secondary-skills',
  'advantages',
  'blood-legacies',
  'categories',
  'races',
  'cultural-roots',
  'spells-by-via',
  'magic-vias',
  'magic-invocations',
  'magic-table',
  'metamagic-nodes',
  'sheele-types',
  'ki-schools',
  'ki-abilities',
  'ki-technique-effects',
  'martial-arts',
  'ars-magnus',
  'style-tables',
  'psychic-powers',
  'psychic-disciplines',
  'psychic-patterns',
  'psychic-table',
  'bestiary-group',
  'elan-deities',
]);
export type WikiCatalogEmbedType = z.infer<typeof WikiCatalogEmbedTypeSchema>;

export const WikiFrontmatterSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    aliases: z.array(z.string()).default([]),
    namespace: WikiNamespaceSchema,
    category: WikiCategorySchema,
    bookTheme: WikiBookThemeSchema.default('core'),
    priority: z.number().int().min(1).max(100).default(50),
    tldr: z.string().min(1).max(600),
    tldrSteps: z.array(z.string().min(1)).max(6).default([]),
    quickTable: WikiQuickTableSchema.optional(),
    infobox: WikiInfoboxSchema,
    authorFaqs: z.array(WikiAuthorFaqSchema).default([]),
    references: z.array(WikiCitationSchema).min(1),
    catalogRefs: z.array(z.string()).default([]),
    coverage: WikiCoverageSchema.optional(),
    hasStatblock: z.boolean().optional(),
    statblockRef: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    bestiaryRefId: z.string().min(1).optional(),
    bestiarySection: z.string().min(1).optional(),
    status: z.enum(['borrador', 'revisado', 'canon']).default('revisado'),
    lot: z.string().regex(/^[A-Z0-9-]+$/).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.category === 'campana' && data.namespace !== 'campana') {
      ctx.addIssue({
        code: 'custom',
        path: ['namespace'],
        message: 'Un artículo de categoría "campana" debe usar namespace "campana".',
      });
    }
    if (data.namespace === 'campana' && data.category !== 'campana') {
      ctx.addIssue({
        code: 'custom',
        path: ['category'],
        message: 'Un artículo en namespace "campana" debe usar categoría "campana".',
      });
    }
    const seenFaqIds = new Set<string>();
    for (const faq of data.authorFaqs) {
      if (seenFaqIds.has(faq.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorFaqs'],
          message: `ID de FAQ duplicado: "${faq.id}".`,
        });
      }
      seenFaqIds.add(faq.id);
    }
  });
export type WikiFrontmatter = z.infer<typeof WikiFrontmatterSchema>;

export const WikiInlineTokenSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('text'), value: z.string() }),
  z.object({ kind: z.literal('bold'), value: z.string() }),
  z.object({ kind: z.literal('italic'), value: z.string() }),
  z.object({ kind: z.literal('bold_italic'), value: z.string() }),
  z.object({ kind: z.literal('code'), value: z.string() }),
  z.object({
    kind: z.literal('wikilink'),
    slug: z.string(),
    label: z.string(),
  }),
  z.object({
    kind: z.literal('catalog_link'),
    catalogType: z.string(),
    target: z.string(),
    label: z.string(),
  }),
]);
export type WikiInlineToken = z.infer<typeof WikiInlineTokenSchema>;

export const WikiBlockSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    id: z.string().min(1),
    text: z.string().min(1),
  }),
  z.object({
    kind: z.literal('paragraph'),
    tokens: z.array(WikiInlineTokenSchema),
  }),
  z.object({
    kind: z.literal('list'),
    ordered: z.boolean(),
    items: z.array(z.array(WikiInlineTokenSchema)).min(1),
  }),
  z.object({
    kind: z.literal('table'),
    headers: z.array(z.array(WikiInlineTokenSchema)).min(1),
    rows: z.array(z.array(z.array(WikiInlineTokenSchema))),
  }),
  z.object({
    kind: z.literal('formula'),
    label: z.string().optional(),
    expression: z.string().min(1),
  }),
  z.object({
    kind: z.literal('callout'),
    variant: z.enum(['ejemplo', 'aviso', 'regla_opcional', 'nota']),
    title: z.string().optional(),
    blocks: z.array(z.object({ tokens: z.array(WikiInlineTokenSchema) })).min(1),
  }),
  z.object({
    kind: z.literal('author_faq'),
    faqId: z.string().min(1),
  }),
  z.object({
    kind: z.literal('catalog_embed'),
    embedType: WikiCatalogEmbedTypeSchema,
    filter: z.string().optional(),
    title: z.string().optional(),
    limit: z.number().int().positive().max(200).optional(),
  }),
  z.object({
    kind: z.literal('npc_statblock'),
    statblockId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  }),
  z.object({
    kind: z.literal('separator'),
  }),
]);
export type WikiBlock = z.infer<typeof WikiBlockSchema>;

export const WikiBacklinkSchema = z.object({
  slug: z.string(),
  title: z.string(),
  namespace: WikiNamespaceSchema,
  category: WikiCategorySchema,
  bookTheme: WikiBookThemeSchema,
});
export type WikiBacklink = z.infer<typeof WikiBacklinkSchema>;

export const WikiArticleSchema = WikiFrontmatterSchema.safeExtend({
  toc: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    }),
  ),
  blocks: z.array(WikiBlockSchema),
  linksOut: z.array(z.string()),
  backlinks: z.array(WikiBacklinkSchema),
  hasAuthorFaq: z.boolean(),
});
export type WikiArticle = z.infer<typeof WikiArticleSchema>;

/**
 * Vista previa ligera para `manifest.json` (sin `quickTable`, extraída a `quick-tables.json`
 * para mantener ágil el manifiesto cuando la enciclopedia supere 500–1.000+ artículos).
 */
export const WikiArticlePreviewSchema = z.object({
  slug: z.string(),
  title: z.string(),
  aliases: z.array(z.string()),
  namespace: WikiNamespaceSchema,
  category: WikiCategorySchema,
  bookTheme: WikiBookThemeSchema,
  priority: z.number().int(),
  tldr: z.string(),
  tldrSteps: z.array(z.string()).default([]),
  primaryBook: WikiSourceBookSchema,
  primaryPages: z.string(),
  hasAuthorFaq: z.boolean(),
  authorFaqCount: z.number().int().nonnegative(),
  coverage: WikiCoverageSchema.optional(),
  hasStatblock: z.boolean().default(false),
  statblockOrigin: z.enum(['oficial', 'fanmade']).optional(),
});
export type WikiArticlePreview = z.infer<typeof WikiArticlePreviewSchema>;

export const WikiQuickTablesMapSchema = z.record(z.string(), WikiQuickTableSchema);
export type WikiQuickTablesMap = z.infer<typeof WikiQuickTablesMapSchema>;

export const WikiBacklinksMapSchema = z.record(z.string(), z.array(WikiBacklinkSchema));
export type WikiBacklinksMap = z.infer<typeof WikiBacklinksMapSchema>;

export const WikiStatblockBucketSchema = z.enum(['a-f', 'g-m', 'n-z']);
export type WikiStatblockBucket = z.infer<typeof WikiStatblockBucketSchema>;

export const WikiManifestSchema = z.object({
  version: z.literal(2),
  generatedAt: z.string(),
  totalArticles: z.number().int().nonnegative(),
  chunks: z.record(WikiCategorySchema, z.number().int().nonnegative()),
  chunkFiles: z.array(z.string()).default([]),
  countsByNamespace: z.record(WikiNamespaceSchema, z.number().int().nonnegative()),
  slugToChunk: z.record(z.string(), z.string()),
  statblockSlugToBucket: z.record(z.string(), WikiStatblockBucketSchema).default({}),
  previews: z.record(z.string(), WikiArticlePreviewSchema),
});
export type WikiManifest = z.infer<typeof WikiManifestSchema>;

export const WikiChunkSchema = z.object({
  category: WikiCategorySchema,
  chunkId: z.string().optional(),
  articles: z.array(WikiArticleSchema),
});
export type WikiChunk = z.infer<typeof WikiChunkSchema>;

export const WikiArticleSearchDocSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  aliasesText: z.string(),
  termsText: z.string(),
  tldr: z.string(),
  headingsText: z.string(),
  bodyText: z.string(),
  namespace: WikiNamespaceSchema,
  category: WikiCategorySchema,
  bookTheme: WikiBookThemeSchema,
  primaryBook: WikiSourceBookSchema,
  priority: z.number().int(),
  hasAuthorFaq: z.boolean(),
  hasStatblock: z.boolean().default(false),
});
export type WikiArticleSearchDoc = z.infer<typeof WikiArticleSearchDocSchema>;

export const WIKI_NAMESPACE_LABELS: Record<WikiNamespace, string> = {
  reglas: 'Reglas',
  lore: 'Lore',
  catalogos: 'Catálogos',
  campana: 'Campaña',
};

export const WIKI_CATEGORY_LABELS: Record<WikiCategory, string> = {
  sistema: 'Sistema',
  combate: 'Combate',
  magia: 'Magia',
  ki: 'Ki',
  psiquicos: 'Psíquicos',
  creacion: 'Creación',
  artefactos: 'Artefactos',
  bestiario: 'Bestiario',
  direccion: 'Dirección',
  gaia: 'Gaia',
  personajes: 'Personajes',
  naciones: 'Naciones',
  organizaciones: 'Organizaciones',
  lugares: 'Lugares',
  historia: 'Historia',
  reliquias: 'Reliquias',
  faq: 'FAQ Autor',
  campana: 'Campaña',
};

export const WIKI_COVERAGE_LABELS: Record<WikiCoverage, string> = {
  completo: 'Completo',
  breve: 'Breve',
  mencion: 'Mención',
};

export type WikiAlphaBucket6 = 'a-d' | 'e-h' | 'i-l' | 'm-p' | 'q-t' | 'u-z';

export function getAlphaBucket(slug: string): WikiStatblockBucket {
  const ch = (slug[0] ?? 'a').toLowerCase();
  if (ch <= 'f') return 'a-f';
  if (ch <= 'm') return 'g-m';
  return 'n-z';
}

export function getAlphaBucket6(slug: string): WikiAlphaBucket6 {
  const ch = (slug[0] ?? 'a').toLowerCase();
  if (ch <= 'd') return 'a-d';
  if (ch <= 'h') return 'e-h';
  if (ch <= 'l') return 'i-l';
  if (ch <= 'p') return 'm-p';
  if (ch <= 't') return 'q-t';
  return 'u-z';
}

export const WIKI_MAX_PINS = 5;
export const WIKI_MAX_HISTORY = 16;
