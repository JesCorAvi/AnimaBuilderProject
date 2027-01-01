/**
 * Tests unitarios del recuperador RAG local (0 neuronas) en `src/wiki/askWiki.ts`.
 */
import { describe, expect, it } from 'vitest';
import {
  ASK_WIKI_MAX_CONTEXT_CHARS,
  ASK_WIKI_MAX_HISTORY_MESSAGES,
  ASK_WIKI_MAX_HISTORY_MESSAGE_CHARS,
  ASK_WIKI_MAX_HISTORY_TOTAL_CHARS,
  ASK_WIKI_MAX_SOURCES,
  extractQuestionKeywords,
  extractRelevantExcerpt,
  isReferentialFollowUp,
  selectCandidateSlugsWithBacklinks,
  trimHistoryForRequest,
  trimSourcesToBudget,
} from '@/wiki/askWiki';
import type { WikiArticle, WikiArticleSearchDoc, WikiBacklinksMap } from '@/wiki/schemas';
import { createArticleMiniSearch, type ArticlePreviewLookup } from '@/wiki/search';

function makeDoc(
  slug: string,
  title: string,
  tldr: string,
  bodyText: string,
  namespace: 'reglas' | 'lore' = 'lore',
  category: 'personajes' | 'combate' | 'lugares' | 'organizaciones' | 'sistema' = 'personajes',
): { doc: WikiArticleSearchDoc; preview: ArticlePreviewLookup } {
  return {
    doc: {
      id: slug,
      slug,
      title,
      aliasesText: '',
      termsText: '',
      tldr,
      headingsText: '',
      bodyText,
      namespace,
      category,
      bookTheme: 'core',
      primaryBook: 'Gaïa Vol. I',
      priority: 60,
      hasAuthorFaq: false,
      hasStatblock: false,
    },
    preview: {
      slug,
      title,
      aliases: [],
      namespace,
      category,
      bookTheme: 'core',
      priority: 60,
      tldr,
      tldrSteps: [],
      primaryBook: 'Gaïa Vol. I',
      primaryPages: '10',
      hasAuthorFaq: false,
    },
  };
}

describe('askWiki · Extracción de palabras clave', () => {
  it('elimina stopwords en español y tildes conservando siglas de Anima', () => {
    expect(extractQuestionKeywords('¿Cómo se llamaba el guardaespaldas de Romeo Exxet?')).toEqual([
      'guardaespaldas',
      'romeo',
      'exxet',
    ]);
    expect(extractQuestionKeywords('¿Qué diferencia hay entre la TA y la RM con el Ki?')).toEqual([
      'diferencia',
      'ta',
      'rm',
      'ki',
    ]);
  });
});

describe('askWiki · Selección de artículos y expansión por backlinks', () => {
  it('recupera hasta 4 resultados y añade hasta 2 backlinks que coincidan con términos secundarios', () => {
    const entries = [
      makeDoc(
        'lord-valerio',
        'Lord Valerio',
        'Noble gobernante de la ciudad portuaria de Remo.',
        'Dirige el senado local y mantiene alianzas comerciales.',
      ),
      makeDoc(
        'senado-de-remo',
        'Senado de Remo',
        'Asamblea de nobles vinculada a Lord Valerio.',
        'Gestiona leyes y tributos.',
        'lore',
        'organizaciones',
      ),
      makeDoc(
        'ciudad-de-remo',
        'Ciudad de Remo',
        'Capital costera de gran comercio.',
        'Relacionada con Lord Valerio y el mar interior.',
        'lore',
        'lugares',
      ),
      makeDoc(
        'flota-de-remo',
        'Flota de Remo',
        'Escuadra naval de la Alianza Azur.',
        'Protege las rutas de comercio.',
        'lore',
        'organizaciones',
      ),
      makeDoc(
        'tratado-de-remo',
        'Tratado de Remo',
        'Acuerdo diplomático sobre aranceles.',
        'Firmado por varios nobles de Remo.',
        'lore',
        'organizaciones',
      ),
      // Backlink que NO aparece en top 4 pero sí enlaza a lord-valerio y coincide con "guardaespaldas"
      makeDoc(
        'darius-sombra',
        'Darius Sombra',
        'Guardaespaldas personal y espadachín silencioso al servicio de un noble.',
        'Su hoja negra protege siempre la cámara privada.',
      ),
      // Segundo backlink que coincide con "espada"
      makeDoc(
        'espada-jurada',
        'Espada Jurada',
        'Reliquia entregada al protector de confianza.',
        'Acero antiguo de gran entereza.',
      ),
      // Tercer backlink que NO coincide con los términos secundarios
      makeDoc(
        'cocinero-real',
        'Cocinero Real',
        'Encargado de los banquetes del palacio.',
        'Prepara platos de especias orientales.',
      ),
    ];

    const index = createArticleMiniSearch(entries.map((e) => e.doc));
    const previews: Record<string, ArticlePreviewLookup> = {};
    for (const e of entries) previews[e.preview.slug] = e.preview;

    const backlinks: WikiBacklinksMap = {
      'lord-valerio': [
        { slug: 'darius-sombra', title: 'Darius Sombra', namespace: 'lore', category: 'personajes', bookTheme: 'core' },
        { slug: 'espada-jurada', title: 'Espada Jurada', namespace: 'lore', category: 'personajes', bookTheme: 'core' },
        { slug: 'cocinero-real', title: 'Cocinero Real', namespace: 'lore', category: 'personajes', bookTheme: 'core' },
      ],
    };

    const slugs = selectCandidateSlugsWithBacklinks({
      question: '¿Cómo se llamaba el guardaespaldas y la espada de Lord Valerio de Remo?',
      articleIndex: index,
      loreArticleIndex: null,
      articlePreviews: previews,
      backlinksMap: backlinks,
    });

    expect(slugs[0]).toBe('lord-valerio');
    expect(slugs.length).toBeLessThanOrEqual(ASK_WIKI_MAX_SOURCES);
    expect(slugs).toContain('darius-sombra');
    expect(slugs).toContain('espada-jurada');
    expect(slugs).not.toContain('cocinero-real');
  });
});

describe('askWiki · Extracción de extractos y recorte de presupuesto', () => {
  it('incluye el tldr y los bloques con coincidencias respetando maxChars', () => {
    const article: WikiArticle = {
      slug: 'lord-valerio',
      title: 'Lord Valerio',
      aliases: [],
      namespace: 'lore',
      category: 'personajes',
      bookTheme: 'core',
      priority: 60,
      tldr: 'Noble de la ciudad de Remo.',
      tldrSteps: ['Gobierna el consejo comercial.'],
      infobox: {
        tipo: 'Personaje',
        libroPrincipal: { book: 'Gaïa Vol. I', pages: '10' },
        terminosClave: [],
        formulasRapidas: [],
      },
      authorFaqs: [],
      references: [{ book: 'Gaïa Vol. I', pages: '10' }],
      catalogRefs: [],
      status: 'revisado',
      toc: [],
      linksOut: [],
      backlinks: [],
      hasAuthorFaq: false,
      blocks: [
        {
          kind: 'paragraph',
          tokens: [{ kind: 'text', value: 'Párrafo de relleno sobre historia fiscal sin relación alguna.' }],
        },
        {
          kind: 'heading',
          level: 2,
          id: 'sequito',
          text: 'Séquito',
        },
        {
          kind: 'paragraph',
          tokens: [
            { kind: 'text', value: 'Su fiel guardaespaldas es ' },
            { kind: 'wikilink', slug: 'darius-sombra', label: 'Darius Sombra' },
            { kind: 'text', value: ', quien jamás abandona su lado.' },
          ],
        },
      ],
    };

    const excerpt = extractRelevantExcerpt(article, ['guardaespaldas', 'valerio'], 320);
    expect(excerpt.length).toBeLessThanOrEqual(320);
    expect(excerpt).toContain('Noble de la ciudad de Remo.');
    expect(excerpt).toContain('Darius Sombra');
  });

  it('expande bloques catalog_embed de tipo status-effects con penalizadores reales', () => {
    const presaArticle: WikiArticle = {
      slug: 'presa',
      title: 'Presa',
      aliases: [],
      namespace: 'reglas',
      category: 'combate',
      bookTheme: 'core',
      priority: 90,
      tldr: 'Maniobra para inmovilizar al rival.',
      tldrSteps: [],
      infobox: {
        tipo: 'Maniobra',
        libroPrincipal: { book: 'Core Exxet', pages: '90' },
        terminosClave: [],
        formulasRapidas: [],
      },
      authorFaqs: [],
      references: [{ book: 'Core Exxet', pages: '90' }],
      catalogRefs: ['status-effects'],
      status: 'revisado',
      toc: [],
      linksOut: [],
      backlinks: [],
      hasAuthorFaq: false,
      blocks: [
        {
          kind: 'paragraph',
          tokens: [{ kind: 'text', value: 'Mientras mantiene la presa, el atacante sufre Parálisis menor.' }],
        },
        {
          kind: 'catalog_embed',
          embedType: 'status-effects',
          filter: 'paralisis',
          title: 'Grados de Parálisis',
        },
      ],
    };

    const excerpt = extractRelevantExcerpt(presaArticle, ['apreso', 'penalizador'], 1200);
    expect(excerpt).toContain('Grados de Parálisis');
    expect(excerpt).toContain('Parálisis menor');
    expect(excerpt).toContain('HA (Ataque) -20');
    expect(excerpt).toContain('HP (Parada) -20');
    expect(excerpt).toContain('HE (Esquiva) -40');
    expect(excerpt).toContain('Turno -20');
    expect(excerpt).not.toContain('Sorpresa');
  });

  it('recorta el conjunto de fuentes para no superar el límite de 12.000 caracteres', () => {
    const sources = Array.from({ length: 8 }, (_, i) => ({
      slug: `fuente-${i}`,
      title: `Fuente ${i}`,
      category: 'lore',
      excerpt: 'palabra '.repeat(500),
    }));

    const trimmed = trimSourcesToBudget(sources, ASK_WIKI_MAX_CONTEXT_CHARS);
    expect(trimmed.length).toBeLessThanOrEqual(ASK_WIKI_MAX_SOURCES);
    const total = trimmed.reduce((acc, s) => acc + s.excerpt.length, 0);
    expect(total).toBeLessThanOrEqual(ASK_WIKI_MAX_CONTEXT_CHARS);
  });
});

describe('askWiki · Memoria multi-turno y repreguntas cortas', () => {
  it('detecta repreguntas referenciales y recorta historial a 6 mensajes / 800 c/u / 3000 total', () => {
    expect(isReferentialFollowUp('¿y qué arma usa?', ['arma', 'usa'])).toBe(true);
    expect(isReferentialFollowUp('¿en qué nación nació él?', ['nacion', 'nacio', 'el'])).toBe(true);
    expect(
      isReferentialFollowUp('Diferencia entre resistencia física y mágica en combate', [
        'diferencia',
        'resistencia',
        'fisica',
        'magica',
        'combate',
      ]),
    ).toBe(false);

    const longHist = Array.from({ length: 10 }, (_, i) => ({
      role: (i % 2 === 0 ? 'user' : 'assistant') as 'user' | 'assistant',
      content: `msg-${i} ` + 'x'.repeat(1000),
    }));
    const trimmed = trimHistoryForRequest(longHist);
    expect(trimmed.length).toBeLessThanOrEqual(ASK_WIKI_MAX_HISTORY_MESSAGES);
    for (const m of trimmed) {
      expect(m.content.length).toBeLessThanOrEqual(ASK_WIKI_MAX_HISTORY_MESSAGE_CHARS);
    }
    expect(trimmed.reduce((s, m) => s + m.content.length, 0)).toBeLessThanOrEqual(
      ASK_WIKI_MAX_HISTORY_TOTAL_CHARS,
    );
    expect(trimmed[trimmed.length - 1].content.startsWith('msg-9')).toBe(true);
  });

  it('conserva previousSlugs y expande backlinks útiles en una repregunta sin nombre propio', () => {
    const entries = [
      makeDoc(
        'daaku',
        'Daaku',
        'Pantera guardaespaldas personal de Lucanor Giovanni.',
        'Recogida en Nanwe y mejorada con El Proceso.',
      ),
      makeDoc(
        'lucanor-giovanni',
        'Lucanor Giovanni',
        'Señor de Wissenschaft y líder en Lucrecio.',
        'Cuenta con la protección de Daaku.',
      ),
      makeDoc(
        'garras-de-acero',
        'Garras de Acero',
        'Arma equipada habitualmente por Daaku en combate.',
        'Hoja curva de aleación oscura.',
      ),
      makeDoc(
        'nacion-nanwe',
        'Nanwe',
        'Región selvática remota.',
        'Lugar de origen de bestias exóticas.',
        'lore',
        'lugares',
      ),
      makeDoc(
        'otra-arma-aleatoria',
        'Alabarda del Norte',
        'Arma pesada de infantería en Togarini.',
        'Sin relación con Daaku.',
      ),
    ];

    const index = createArticleMiniSearch(entries.map((e) => e.doc));
    const previews: Record<string, ArticlePreviewLookup> = {};
    for (const e of entries) previews[e.preview.slug] = e.preview;

    const backlinks: WikiBacklinksMap = {
      daaku: [
        { slug: 'garras-de-acero', title: 'Garras de Acero', namespace: 'lore', category: 'personajes', bookTheme: 'core' },
        { slug: 'nacion-nanwe', title: 'Nanwe', namespace: 'lore', category: 'lugares', bookTheme: 'core' },
      ],
    };

    const slugs = selectCandidateSlugsWithBacklinks({
      question: '¿y qué arma usa?',
      articleIndex: index,
      loreArticleIndex: null,
      articlePreviews: previews,
      backlinksMap: backlinks,
      history: [
        { role: 'user', content: '¿Quién es el guardaespaldas de Lucanor?' },
        { role: 'assistant', content: 'Es Daaku, una pantera negra.' },
      ],
      previousSlugs: ['daaku', 'lucanor-giovanni'],
    });

    expect(slugs.length).toBeLessThanOrEqual(ASK_WIKI_MAX_SOURCES);
    expect(slugs).toContain('daaku');
    expect(slugs).toContain('lucanor-giovanni');
    expect(slugs).toContain('garras-de-acero');
  });

  it('prioriza coincidencias exactas de términos raros (apresado -> presa) sobre términos genéricos (esquiva)', () => {
    const entries = [
      makeDoc(
        'presa',
        'Presa',
        'Maniobra para inmovilizar; mientras mantiene al rival apresado sufre Parálisis menor.',
        'La esquiva y parada sufren penalizador.',
        'reglas',
        'combate',
      ),
      makeDoc(
        'ataque-y-defensa',
        'Ataque y Defensa',
        'Habilidad de esquiva y parada en combate.',
        'Uso opuesto de esquiva y parada con penalizador.',
        'reglas',
        'combate',
      ),
      makeDoc(
        'otra-esquiva',
        'Defensa con Esquiva',
        'Detalles de esquiva y penalizador de armadura.',
        'Esquiva ante proyectiles.',
        'reglas',
        'combate',
      ),
      makeDoc(
        'tercera-esquiva',
        'Regla de Esquiva',
        'Esquiva frente a ataques de área con penalizador.',
        'Esquiva básica.',
        'reglas',
        'combate',
      ),
    ];

    const index = createArticleMiniSearch(entries.map((e) => e.doc));
    const previews: Record<string, ArticlePreviewLookup> = {};
    for (const e of entries) previews[e.preview.slug] = e.preview;

    const slugs = selectCandidateSlugsWithBacklinks({
      question: 'Si me defiendo con esquiva mientras tengo a alguien apresado, qué penalizador tengo?',
      articleIndex: index,
      loreArticleIndex: null,
      articlePreviews: previews,
      backlinksMap: {},
    });

    expect(slugs[0]).toBe('presa');
  });

  it('atenúa falsos hits de cuerpo en Lore ante señal mecánica sin penalizar PNJs cuyo título coincide', () => {
    const entries = [
      makeDoc(
        'presa',
        'Presa',
        'Maniobra para inmovilizar; mientras mantiene al rival apresado sufre Parálisis menor.',
        'La esquiva y parada sufren penalizador.',
        'reglas',
        'combate',
      ),
      makeDoc(
        'estados-alterados',
        'Estados Alterados',
        'Tabla viva de penalizador en combate para esquiva y parada.',
        'Parálisis menor aplica esquiva -40.',
        'reglas',
        'sistema',
      ),
      makeDoc(
        'el-albatros',
        'El Albatros',
        'Carguero atrapado en el hielo.',
        'Su tripulación quedó apresado bajo la tormenta.',
        'lore',
        'lugares',
      ),
      makeDoc(
        'alystaire-fardelys',
        'Alystaire Fardelys',
        'Guerrero legendario de Gaïa.',
        'Empuña una espada ancestral en combate.',
        'lore',
        'personajes',
      ),
    ];

    const index = createArticleMiniSearch(entries.map((e) => e.doc));
    const previews: Record<string, ArticlePreviewLookup> = {};
    for (const e of entries) previews[e.preview.slug] = e.preview;

    // Q1 mecánica: presa #1 y estados-alterados por delante de el-albatros
    const mechSlugs = selectCandidateSlugsWithBacklinks({
      question: 'Si me defiendo con esquiva mientras tengo a alguien apresado, qué penalizador tengo?',
      articleIndex: index,
      loreArticleIndex: null,
      articlePreviews: previews,
      backlinksMap: {},
    });
    expect(mechSlugs[0]).toBe('presa');
    expect(mechSlugs.indexOf('estados-alterados')).toBeLessThan(
      mechSlugs.indexOf('el-albatros') === -1 ? 99 : mechSlugs.indexOf('el-albatros'),
    );

    // Lore con palabra mecánica ("arma"): Alystaire sigue #1
    const loreSlugs = selectCandidateSlugsWithBacklinks({
      question: '¿Qué arma usa Alystaire Fardelys?',
      articleIndex: index,
      loreArticleIndex: null,
      articlePreviews: previews,
      backlinksMap: {},
    });
    expect(loreSlugs[0]).toBe('alystaire-fardelys');
  });
});
