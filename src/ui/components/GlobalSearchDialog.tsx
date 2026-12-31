import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Clock,
  Flame,
  Pin,
  PinOff,
  ScrollText,
  Search,
  Sparkles,
  Swords,
  Wand2,
  X,
} from 'lucide-react';
import {
  ADVANTAGES_DATA,
  EQUIPMENT_DATA,
  MAGIC_DATA,
  PRESET_KI_TECHNIQUES,
  PSYCHIC_DATA,
} from '@/data';
import { loadBestiarySection } from '@/data/bestiary';
import { loadShopCatalog } from '@/data/shop';
import {
  loadWikiManifest,
  loadWikiQuickTables,
  loadWikiSearchIndexLore,
  loadWikiSearchIndexReglas,
} from '@/data/wiki/generated/loader';
import { listHomebrewCreatures } from '@/db/charactersDb';
import {
  buildBestiaryCharacterSheet,
  formatCopperPrice,
  type BestiaryEntry,
  type BestiarySectionId,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { useWikiStore } from '@/store/useWikiStore';
import { openWikiQuickViewFresh } from '@/ui/lib/wikiBridge';
import {
  WIKI_CATEGORY_LABELS,
  WIKI_MAX_PINS,
  type WikiArticleSearchDoc,
  type WikiCategory,
  type WikiManifest,
  type WikiQuickTable,
} from '@/wiki/schemas';
import {
  createCatalogMiniSearch,
  searchUnified,
  type CatalogSearchItem,
  type CatalogSearchKind,
  type InternalCatalogDoc,
  type UnifiedSearchResult,
  type UnifiedSearchScope,
} from '@/wiki/search';
import type MiniSearch from 'minisearch';
import { Badge, Button, Input } from '@/ui/primitives/ui';
import { WikiAuthorFaqBadge, WikiNamespaceBadge, WikiStatblockBadge } from './wiki/WikiBadge';

const ALL_SECTIONS: BestiarySectionId[] = [
  'seres_core',
  'seres_lqc',
  'seres_web',
  'seres_extra',
  'arquetipos_core',
  'arquetipos_gaia1',
  'arquetipos_gaia2',
  'animales',
];

const CATALOG_KIND_META: Record<
  CatalogSearchKind,
  { label: string; icon: React.ComponentType<{ className?: string }>; badge: 'magic' | 'psychic' | 'ki' | 'primary' | 'neutral' | 'warning' }
> = {
  conjuros: { label: 'Conjuro', icon: Wand2, badge: 'magic' },
  psiquicos: { label: 'Psíquico', icon: Brain, badge: 'psychic' },
  ki: { label: 'Técnica Ki', icon: Flame, badge: 'ki' },
  ventajas: { label: 'Vent./Desv.', icon: Sparkles, badge: 'primary' },
  equipo: { label: 'Equipo', icon: Swords, badge: 'neutral' },
  bestiario: { label: 'Bestiario', icon: BookOpen, badge: 'warning' },
};

const SCOPE_TABS: Array<{ id: UnifiedSearchScope; label: string }> = [
  { id: 'todo', label: 'Todo' },
  { id: 'reglas', label: 'Reglas' },
  { id: 'lore', label: 'Lore' },
  { id: 'catalogos', label: 'Catálogos' },
  { id: 'campana', label: 'Campaña' },
];

const REGLAS_FACETS: WikiCategory[] = [
  'creacion',
  'sistema',
  'combate',
  'magia',
  'ki',
  'psiquicos',
  'artefactos',
  'bestiario',
  'direccion',
  'faq',
];

const LORE_FACETS: WikiCategory[] = [
  'gaia',
  'personajes',
  'naciones',
  'organizaciones',
  'lugares',
  'historia',
  'reliquias',
];

const CATALOG_FACETS: CatalogSearchKind[] = [
  'conjuros',
  'psiquicos',
  'ki',
  'ventajas',
  'equipo',
  'bestiario',
];

const THIN_SCROLLBAR =
  '[scrollbar-width:thin] [scrollbar-color:var(--border-strong-col)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-strong/55 [&::-webkit-scrollbar-thumb:hover]:bg-border-strong [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-button]:hidden';

const HIDDEN_SCROLLBAR =
  '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

let staticCatalogCache: {
  items: CatalogSearchItem[];
  byId: Map<string, CatalogSearchItem>;
  bestiaryMap: Map<string, BestiaryEntry>;
} | null = null;

function getStaticCatalogItems(): {
  items: CatalogSearchItem[];
  byId: Map<string, CatalogSearchItem>;
  bestiaryMap: Map<string, BestiaryEntry>;
} {
  if (staticCatalogCache) return staticCatalogCache;
  const items: CatalogSearchItem[] = [];

  for (const sp of MAGIC_DATA.conjuros) {
    items.push({
      id: `sp::${sp.via}::${sp.fila}::${sp.nombre}`,
      kind: 'conjuros',
      title: sp.nombre,
      subtitle: `${sp.via} · Nv ${sp.nivel}`,
      meta: `${sp.accion} · ${sp.tipo}`,
      bookTheme: 'arcana',
      aliases: [sp.via, 'conjuro', 'hechizo', 'zeon'],
      detailLines: [
        { label: 'Vía / Nivel', value: `${sp.via} · Nivel ${sp.nivel}` },
        { label: 'Acción / Tipo', value: `${sp.accion} · ${sp.tipo}` },
        { label: 'Zeón (B/I/Av/Ar)', value: `${sp.zeon.base} / ${sp.zeon.intermedio} / ${sp.zeon.avanzado} / ${sp.zeon.arcano}` },
        { label: 'Mantenimiento', value: sp.mantenimiento.base || 'No' },
      ],
      body: [
        sp.efecto,
        sp.grados.base ? `Base: ${sp.grados.base}` : '',
        sp.grados.intermedio ? `Intermedio: ${sp.grados.intermedio}` : '',
        sp.grados.avanzado ? `Avanzado: ${sp.grados.avanzado}` : '',
        sp.grados.arcano ? `Arcano: ${sp.grados.arcano}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
  }

  for (const p of PSYCHIC_DATA.poderes) {
    items.push({
      id: `psi::${p.disciplina}::${p.nombre}`,
      kind: 'psiquicos',
      title: p.nombre,
      subtitle: `${p.disciplina} · Nv ${p.nivel}`,
      meta: p.accion || 'Poder',
      bookTheme: 'psychic',
      aliases: [p.disciplina, 'psiquico', 'poder mental'],
      detailLines: [
        { label: 'Disciplina / Nivel', value: `${p.disciplina} · Nivel ${p.nivel}` },
        { label: 'Acción / Mantenido', value: `${p.accion || '—'} · ${p.mantenido || '—'}` },
        ...Object.entries(p.efectos)
          .slice(0, 6)
          .map(([k, v]) => ({ label: `Dif. ${k}`, value: String(v) })),
      ],
      body: p.descripcionPdf || 'Sin descripción adicional.',
    });
  }

  for (const t of PRESET_KI_TECHNIQUES.tecnicas) {
    const kiText = Object.entries(t.kiPorStat)
      .filter(([, v]) => (v ?? 0) > 0)
      .map(([k, v]) => `${k} ${v}`)
      .join(' · ');
    const kiCostLabel = t.kiEstimado !== null ? `${t.kiEstimado} Ki` : t.kiTexto || 'Ki';
    items.push({
      id: `ki::${t.escuela}::${t.nombre}`,
      kind: 'ki',
      title: t.nombre,
      subtitle: `${t.escuela} · Nv ${t.nivel}`,
      meta: `${t.cm} CM · ${kiCostLabel}`,
      bookTheme: 'dominus',
      aliases: [t.escuela, 'ki', 'tecnica', 'cm'],
      detailLines: [
        { label: 'Escuela', value: t.escuela },
        { label: 'Nivel / CM', value: `Nivel ${t.nivel} · ${t.cm} CM` },
        { label: 'Coste Ki', value: `${kiCostLabel}${kiText ? ` (${kiText})` : ''}` },
      ],
      body: t.descripcion || 'Técnica oficial de dominio del Ki.',
    });
  }

  for (const v of ADVANTAGES_DATA.ventajasYDesventajas) {
    items.push({
      id: `adv::${v.esDesventaja ? 'd' : 'v'}::${v.nombre}`,
      kind: 'ventajas',
      title: v.nombre,
      subtitle: `${v.esDesventaja ? 'Desventaja' : 'Ventaja'} · ${v.tipo}`,
      meta: `${v.coste} PC`,
      bookTheme: 'core',
      aliases: [v.esDesventaja ? 'desventaja' : 'ventaja', v.tipo, 'pc'],
      detailLines: [
        { label: 'Tipo', value: `${v.esDesventaja ? 'Desventaja' : 'Ventaja'} (${v.tipo})` },
        { label: 'Coste (PC)', value: `${v.coste} PC` },
        { label: 'Sección', value: v.seccion || '—' },
      ],
      body: v.descripcionPdf || '',
    });
  }

  for (const l of ADVANTAGES_DATA.legadosDeSangre) {
    items.push({
      id: `leg::${l.nombre}`,
      kind: 'ventajas',
      title: l.nombre,
      subtitle: 'Legado de Sangre',
      meta: `${l.coste ?? 1} PC`,
      bookTheme: 'dominus',
      aliases: ['legado de sangre', 'sangre'],
      detailLines: [
        { label: 'Tipo', value: 'Legado de Sangre' },
        { label: 'Resumen', value: l.resumenEfectos || '—' },
      ],
      body: l.descripcion || '',
    });
  }

  for (const w of EQUIPMENT_DATA.armasYEscudos) {
    items.push({
      id: `wp::${w.fila}::${w.nombre}`,
      kind: 'equipo',
      title: w.nombre,
      subtitle: w.tipologia1 || w.categoria || 'Arma',
      meta: `Daño ${w.dano} · Turno ${w.turno}`,
      bookTheme: 'core',
      aliases: ['arma', w.tipologia1, w.categoria],
      detailLines: [
        { label: 'Daño / Crítico', value: `${w.dano} (${w.critico1}${w.critico2 !== '-' ? `/${w.critico2}` : ''})` },
        { label: 'Turno / FUE', value: `${w.turno} · FUE req ${w.fueReq}` },
        { label: 'Ent. / Rot.', value: `${w.entereza} / ${w.rotura}` },
      ],
      body: w.especial || '',
    });
  }

  for (const a of EQUIPMENT_DATA.armaduras) {
    items.push({
      id: `ar::${a.nombre}`,
      kind: 'equipo',
      title: a.nombre,
      subtitle: `Armadura ${a.clase}`,
      meta: `FIL ${a.ta.FIL} · CON ${a.ta.CON}`,
      bookTheme: 'core',
      aliases: ['armadura', 'ta', 'tipo de armadura', a.clase],
      detailLines: [
        { label: 'Clase / Req.', value: `${a.clase} · Llevar armadura ${a.requerimiento}` },
        { label: 'TA (FIL..ENE)', value: `${a.ta.FIL}/${a.ta.CON}/${a.ta.PEN}/${a.ta.CAL}/${a.ta.ELE}/${a.ta.FRI}/${a.ta.ENE}` },
        { label: 'Pen. nat. / Entereza', value: `${a.penNatural} · ${a.entereza}` },
      ],
      body: '',
    });
  }

  const byId = new Map<string, CatalogSearchItem>();
  for (const it of items) byId.set(it.id, it);
  staticCatalogCache = { items, byId, bestiaryMap: new Map() };
  return staticCatalogCache;
}

export function GlobalSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const createCharacter = useCharacterStore((s) => s.createCharacter);

  const hydrated = useWikiStore((s) => s.hydrated);
  const hydrateWiki = useWikiStore((s) => s.hydrate);
  const openWikiArticle = useWikiStore((s) => s.openArticle);
  const pinnedSlugs = useWikiStore((s) => s.pinnedSlugs);
  const togglePin = useWikiStore((s) => s.togglePin);
  const history = useWikiStore((s) => s.history);
  const recordQuery = useWikiStore((s) => s.recordQuery);

  const [query, setQuery] = React.useState('');
  const [scope, setScope] = React.useState<UnifiedSearchScope>('todo');
  const [facet, setFacet] = React.useState<string>('todas');
  const [facetSource, setFacetSource] = React.useState<'all' | 'wiki' | 'catalog'>('all');
  const [cursor, setCursor] = React.useState(0);
  const [pinWarning, setPinWarning] = React.useState<string | null>(null);

  // Estado lazy de Wiki (manifest + índice reglas prioritario + índice lore diferido + quickTables)
  const [wikiManifest, setWikiManifest] = React.useState<WikiManifest | null>(null);
  const [wikiIndex, setWikiIndex] = React.useState<MiniSearch<WikiArticleSearchDoc> | null>(null);
  const [wikiLoreIndex, setWikiLoreIndex] = React.useState<MiniSearch<WikiArticleSearchDoc> | null>(null);
  const [wikiQuickTables, setWikiQuickTables] = React.useState<Record<string, WikiQuickTable>>({});
  const loadedWikiRef = React.useRef(false);
  const loadedWikiLoreRef = React.useRef(false);

  // Estado lazy de catálogos dinámicos (bestiario + homebrew + tienda)
  const [allCatalogItems, setAllCatalogItems] = React.useState<CatalogSearchItem[]>(() => getStaticCatalogItems().items);
  const [catalogById, setCatalogById] = React.useState<Map<string, CatalogSearchItem>>(() => getStaticCatalogItems().byId);
  const [catalogIndex, setCatalogIndex] = React.useState<MiniSearch<InternalCatalogDoc> | null>(null);
  const [bestiaryMap, setBestiaryMap] = React.useState<Map<string, BestiaryEntry>>(() => new Map());
  const [loadingDynamic, setLoadingDynamic] = React.useState(false);
  const loadedDynamicRef = React.useRef(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const activeRowRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    if (!hydrated) void hydrateWiki();
    setCursor(0);
    setPinWarning(null);
    setTimeout(() => inputRef.current?.focus(), 20);

    // 1) Cargar manifest + índice reglas (rápido) + quickTables; índice lore en paralelo sin bloquear reglas
    if (!loadedWikiRef.current) {
      loadedWikiRef.current = true;
      void Promise.all([loadWikiManifest(), loadWikiSearchIndexReglas(), loadWikiQuickTables()])
        .then(([manifest, idx, quickTables]) => {
          setWikiManifest(manifest);
          setWikiIndex(idx);
          setWikiQuickTables(quickTables);
        })
        .catch(() => {
          loadedWikiRef.current = false;
        });
    }
    if (!loadedWikiLoreRef.current) {
      loadedWikiLoreRef.current = true;
      void loadWikiSearchIndexLore()
        .then((loreIdx) => {
          setWikiLoreIndex(loreIdx);
        })
        .catch(() => {
          loadedWikiLoreRef.current = false;
        });
    }

    // 2) Construir índice MiniSearch de catálogos + bestiario + tienda (lazy)
    if (!loadedDynamicRef.current) {
      loadedDynamicRef.current = true;
      setLoadingDynamic(true);
      const base = getStaticCatalogItems();
      // Indexar primero lo estático para respuesta instantánea
      setCatalogIndex(createCatalogMiniSearch(base.items));

      Promise.all([
        Promise.all(ALL_SECTIONS.map((s) => loadBestiarySection(s).catch(() => []))).then((c) => c.flat()),
        listHomebrewCreatures().catch(() => []),
        loadShopCatalog().catch(() => []),
      ])
        .then(([officialBestiary, homebrew, shop]) => {
          const extra: CatalogSearchItem[] = [];
          const bMap = new Map<string, BestiaryEntry>();

          for (const r of homebrew) {
            const e = r.entry;
            const id = `hb::${e.id}`;
            bMap.set(id, e);
            extra.push({
              id,
              kind: 'bestiario',
              title: e.nombre,
              subtitle: `Propio · Nv ${e.nivel} · ${e.categoria}`,
              meta: `PV ${e.pv.toLocaleString('es-ES')}`,
              bookTheme: 'elan',
              aliases: ['homebrew', 'propio', e.categoria, e.tipoCriatura],
              detailLines: [
                { label: 'Clase / Nivel', value: `${e.tipoCriatura} ${e.gnosis || ''} · Nv ${e.nivel}` },
                { label: 'PV / TA', value: `${e.pvTexto || e.pv} · ${e.taTexto || 'Ninguna'}` },
                { label: 'Ataque / Defensa', value: `${e.haTexto || e.ha} / ${e.hdTexto || e.hd || e.hdTipo}` },
              ],
              body: e.notaMecanica || '',
              bestiaryRefId: id,
            });
          }

          for (const e of officialBestiary) {
            const id = `be::${e.id}`;
            bMap.set(id, e);
            extra.push({
              id,
              kind: 'bestiario',
              title: e.nombre,
              subtitle: `Nv ${e.nivel} · ${e.categoria}`,
              meta: `PV ${e.pv.toLocaleString('es-ES')}`,
              bookTheme: 'elan',
              aliases: [e.subtitulo, e.categoria, e.tipoCriatura, 'criatura'],
              extraSearchText: `${e.habilidadesEsenciales.join(' ')} ${e.poderes.join(' ')}`,
              detailLines: [
                { label: 'Clase / Nivel', value: `${e.tipoCriatura} ${e.gnosis || ''} · Nv ${e.nivel}` },
                { label: 'PV / TA', value: `${e.pvTexto || e.pv} · ${e.taTexto || 'Ninguna'}` },
                { label: 'Ataque / Defensa', value: `${e.haTexto || e.ha} / ${e.hdTexto || e.hd || e.hdTipo}` },
                { label: 'Daño', value: e.danoTexto || '—' },
              ],
              body: [
                e.habilidadesEsenciales.length ? `Esenciales: ${e.habilidadesEsenciales.join(', ')}` : '',
                e.poderes.length ? `Poderes: ${e.poderes.join(', ')}` : '',
                e.especial || '',
              ]
                .filter(Boolean)
                .join('\n'),
              bestiaryRefId: id,
            });
          }

          for (const it of shop) {
            if (it.tipoRef === 'arma' || it.tipoRef === 'armadura') continue;
            extra.push({
              id: `sh::${it.id}`,
              kind: 'equipo',
              title: it.nombre,
              subtitle: `Tienda · ${it.categoria}`,
              meta: formatCopperPrice(it.precioMC),
              bookTheme: 'core',
              aliases: ['tienda', 'equipo', it.categoria],
              detailLines: [
                { label: 'Categoría', value: it.categoria },
                { label: 'Precio / Disp.', value: `${formatCopperPrice(it.precioMC)} (${it.disponibilidad})` },
                { label: 'Peso', value: it.peso > 0 ? `${it.peso} kg` : '—' },
              ],
              body: it.resumen || '',
            });
          }

          const merged = [...base.items, ...extra];
          const mergedMap = new Map<string, CatalogSearchItem>(base.byId);
          for (const it of extra) mergedMap.set(it.id, it);

          setAllCatalogItems(merged);
          setCatalogById(mergedMap);
          setBestiaryMap(bMap);
          setCatalogIndex(createCatalogMiniSearch(merged));
        })
        .finally(() => setLoadingDynamic(false));
    }
  }, [open, hydrated, hydrateWiki]);

  const hasQuery = Boolean(query.trim());

  const {
    results,
    matchedAliases,
    scopeCounts,
    wikiFacetCounts,
    catalogFacetCounts,
    totalMatchesInScope,
  } = React.useMemo(() => {
    const sc: Record<UnifiedSearchScope, number> = {
      todo: 0,
      reglas: 0,
      lore: 0,
      catalogos: 0,
      campana: 0,
    };
    const wfc: Record<string, number> = {};
    const cfc: Record<string, number> = {};

    const countWikiItem = (cat: string, hasAuthorFaq: boolean) => {
      wfc[cat] = (wfc[cat] ?? 0) + 1;
      if (hasAuthorFaq && cat !== 'faq') {
        wfc.faq = (wfc.faq ?? 0) + 1;
      }
    };

    if (!hasQuery) {
      const previewsList = Object.values(wikiManifest?.previews ?? {});
      for (const a of previewsList) {
        sc.todo += 1;
        sc[a.namespace] += 1;
        if (scope === 'todo' || a.namespace === scope) {
          countWikiItem(a.category, a.hasAuthorFaq);
        }
      }
      for (const c of allCatalogItems) {
        sc.todo += 1;
        sc.catalogos += 1;
        if (scope === 'todo' || scope === 'catalogos') {
          cfc[c.kind] = (cfc[c.kind] ?? 0) + 1;
        }
      }

      const empty = searchUnified({
        query: '',
        scope,
        facet,
        articleIndex: wikiIndex,
        loreArticleIndex: wikiLoreIndex,
        articlePreviews: wikiManifest?.previews ?? {},
        quickTables: wikiQuickTables,
        catalogIndex,
        catalogById,
        allCatalogItems,
        limit: 120,
      });

      const filteredEmpty =
        facet === 'todas' || facetSource === 'all'
          ? empty.results
          : empty.results.filter((it) => it.source === facetSource);

      return {
        results: filteredEmpty.slice(0, 60),
        matchedAliases: [] as string[],
        scopeCounts: sc,
        wikiFacetCounts: wfc,
        catalogFacetCounts: cfc,
        totalMatchesInScope: sc[scope],
      };
    }

    const full = searchUnified({
      query,
      scope: 'todo',
      facet: 'todas',
      articleIndex: wikiIndex,
      loreArticleIndex: wikiLoreIndex,
      articlePreviews: wikiManifest?.previews ?? {},
      quickTables: wikiQuickTables,
      catalogIndex,
      catalogById,
      allCatalogItems,
      limit: 5000,
    });

    const filtered: UnifiedSearchResult[] = [];
    for (const item of full.results) {
      sc.todo += 1;
      sc[item.namespace] += 1;
      const inScope = scope === 'todo' || item.namespace === scope;
      if (inScope) {
        if (item.source === 'wiki') {
          countWikiItem(item.category, item.hasAuthorFaq);
        } else if (item.catalogKind) {
          cfc[item.catalogKind] = (cfc[item.catalogKind] ?? 0) + 1;
        }

        const matchesSource = facet === 'todas' || facetSource === 'all' || item.source === facetSource;
        const matchesFacet =
          facet === 'todas'
            ? true
            : item.source === 'wiki' && facet === 'faq'
              ? item.category === 'faq' || item.hasAuthorFaq
              : item.category === facet;
        if (matchesSource && matchesFacet) {
          filtered.push(item);
        }
      }
    }

    return {
      results: filtered.slice(0, 60),
      matchedAliases: full.matchedAliases,
      scopeCounts: sc,
      wikiFacetCounts: wfc,
      catalogFacetCounts: cfc,
      totalMatchesInScope: sc[scope],
    };
  }, [
    query,
    hasQuery,
    scope,
    facet,
    facetSource,
    wikiIndex,
    wikiLoreIndex,
    wikiManifest,
    wikiQuickTables,
    catalogIndex,
    catalogById,
    allCatalogItems,
  ]);

  const safeCursor = Math.min(cursor, Math.max(0, results.length - 1));
  const selected: UnifiedSearchResult | null = results[safeCursor] ?? null;

  React.useEffect(() => {
    activeRowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [safeCursor, open]);

  const handleRowClick = (item: UnifiedSearchResult, idx: number) => {
    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    if (!isDesktop) {
      openSelected(item);
      return;
    }
    setCursor(idx);
  };

  const recentQueries = React.useMemo(
    () => history.filter((h) => h.kind === 'query').slice(0, 5),
    [history],
  );

  const openSelected = (item: UnifiedSearchResult) => {
    if (query.trim().length >= 2) recordQuery(query.trim());
    if (item.source === 'wiki' && item.articleSlug) {
      const charState = useCharacterStore.getState();
      const hasModalOpen =
        typeof document !== 'undefined' &&
        document.querySelectorAll('[data-slot="modal-dialog"]').length > 0;
      if (charState.activeTab !== 'wiki' || hasModalOpen) {
        openWikiQuickViewFresh(item.articleSlug, item.title);
        onClose();
        return;
      }
      openWikiArticle(item.articleSlug, item.title);
      setActiveTab('wiki');
      onClose();
      return;
    }
    if (item.bestiaryRefId && bestiaryMap.has(item.bestiaryRefId)) {
      useCharacterStore.getState().openBestiaryEntry(item.bestiaryRefId);
      onClose();
    }
  };

  const handleTogglePin = (slug: string) => {
    const res = togglePin(slug);
    if (res.limitReached) {
      setPinWarning(`Máximo ${WIKI_MAX_PINS} reglas fijadas. Desfija una para añadir otra.`);
      setTimeout(() => setPinWarning(null), 3200);
    } else {
      setPinWarning(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(Math.max(0, results.length - 1), c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && selected) {
      e.preventDefault();
      openSelected(selected);
    }
  };

  const selectFacet = (nextFacet: string, nextSource: 'all' | 'wiki' | 'catalog') => {
    setFacet(nextFacet);
    setFacetSource(nextSource);
    setCursor(0);
  };

  type SidebarGroup = {
    label: string;
    source: 'wiki' | 'catalog';
    items: Array<{ id: string; label: string; count: number }>;
  };

  const sidebarGroups = React.useMemo<SidebarGroup[]>(() => {
    const buildWikiItems = (cats: WikiCategory[]) =>
      cats
        .map((c) => ({ id: c, label: WIKI_CATEGORY_LABELS[c], count: wikiFacetCounts[c] ?? 0 }))
        .filter((it) => (hasQuery ? it.count > 0 : true));
    const buildCatalogItems = () =>
      CATALOG_FACETS
        .map((k) => ({ id: k, label: CATALOG_KIND_META[k].label, count: catalogFacetCounts[k] ?? 0 }))
        .filter((it) => (hasQuery ? it.count > 0 : true));

    const groups: SidebarGroup[] = [];
    if (scope === 'todo' || scope === 'reglas') {
      const items = buildWikiItems(REGLAS_FACETS);
      if (items.length > 0) groups.push({ label: 'Reglas', source: 'wiki', items });
    }
    if (scope === 'todo' || scope === 'lore') {
      const loreList: WikiCategory[] =
        scope === 'lore' ? [...LORE_FACETS, 'faq'] : LORE_FACETS;
      const items = buildWikiItems(loreList).filter((it) =>
        scope === 'lore' && it.id === 'faq' ? it.count > 0 : true,
      );
      if (items.length > 0) groups.push({ label: 'Lore', source: 'wiki', items });
    }
    if (scope === 'todo' || scope === 'catalogos') {
      const items = buildCatalogItems();
      if (items.length > 0) groups.push({ label: 'Catálogos', source: 'catalog', items });
    }
    if (scope === 'campana') {
      const items = buildWikiItems(['campana']);
      if (items.length > 0) groups.push({ label: 'Campaña', source: 'wiki', items });
    }
    return groups;
  }, [scope, hasQuery, wikiFacetCounts, catalogFacetCounts]);

  const mobileChips = React.useMemo(
    () =>
      sidebarGroups.flatMap((g) =>
        g.items.map((it) => ({ ...it, source: g.source, key: `${g.source}::${it.id}` })),
      ),
    [sidebarGroups],
  );

  const selectedBestiaryEntry = selected?.bestiaryRefId ? bestiaryMap.get(selected.bestiaryRefId) : undefined;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/58 backdrop-blur-[1.5px]" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby={undefined}
          data-slot="global-search-dialog"
          className="fixed left-1/2 top-[3dvh] lg:top-[5dvh] z-[60] w-[96vw] lg:w-[96vw] max-w-7xl h-[92dvh] lg:h-[86vh] lg:max-h-[900px] -translate-x-1/2 flex flex-col min-h-0 rounded-[2px] border border-border-strong bg-surface shadow-2xl text-foreground focus:outline-none overflow-hidden"
        >
          {/* Fila 1: cabecera unificada con el campo de búsqueda */}
          <div className="shrink-0 flex items-center gap-2 px-3 py-2 border-b border-border bg-surface-elevated">
            <Dialog.Title className="sr-only">
              Buscador Modo Partida · Wiki y Compendio
            </Dialog.Title>
            <div className="hidden sm:inline-flex items-center gap-1.5 pr-2.5 border-r border-border-strong/55 font-title text-[11.5px] font-semibold uppercase tracking-[0.04em] text-primary shrink-0">
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Modo Partida</span>
            </div>
            <div className="relative flex-1 min-w-0">
              <Search className="h-4 w-4 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none sm:hidden" />
              <Input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                placeholder="Busca reglas (Presa, TA, HA/HD, Pifia, RF…), FAQs, conjuros, técnicas, equipo o bestiario…"
                className="pl-8 sm:pl-2.5 h-9 text-sm bg-surface"
                aria-label="Buscar en la Wiki y catálogos"
              />
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Cerrar buscador"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {/* Fila 2: ámbitos con contadores en vivo + Recientes/Alias alineados a la derecha en escritorio */}
          <div className="shrink-0 px-3 py-1.5 border-b border-border/80 bg-surface-elevated/45 flex items-center justify-between gap-3">
            <Tabs.Root
              value={scope}
              onValueChange={(val) => {
                setScope(val as UnifiedSearchScope);
                setFacet('todas');
                setFacetSource('all');
                setCursor(0);
              }}
              className="min-w-0 max-w-full"
            >
              <Tabs.List
                aria-label="Ámbito de búsqueda"
                className={`flex items-center gap-1 overflow-x-auto ${HIDDEN_SCROLLBAR}`}
              >
                {SCOPE_TABS.map((t) => {
                  const cnt = scopeCounts[t.id];
                  const isActive = scope === t.id;
                  return (
                    <Tabs.Trigger
                      key={t.id}
                      value={t.id}
                      title={
                        t.id === 'catalogos'
                          ? '6 índices buscables (conjuros, psíquicos, Ki, ventajas/desventajas, equipo/tienda y bestiario). Los 14 catálogos completos están en Wiki → Catálogos.'
                          : undefined
                      }
                      className="h-7 px-2.5 rounded-[2px] border border-border-strong/60 bg-surface text-[11px] font-medium text-muted hover:text-foreground whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 data-[state=active]:border-primary data-[state=active]:bg-primary-solid data-[state=active]:text-primary-foreground data-[state=active]:font-semibold"
                    >
                      <span>{t.id === 'catalogos' ? 'Cat. buscables' : t.label}</span>
                      <span
                        className={`text-[10px] font-mono tabular-nums px-1 py-px rounded-[2px] leading-tight ${
                          isActive
                            ? 'bg-black/20 text-primary-foreground/95'
                            : 'bg-surface-elevated text-muted'
                        }`}
                      >
                        {cnt}
                      </span>
                    </Tabs.Trigger>
                  );
                })}
              </Tabs.List>
            </Tabs.Root>

            {/* Zona derecha de la fila 2 en escritorio: Alias, Recientes (solo vacío) o estado/coincidencias */}
            <div className="hidden lg:flex items-center justify-end gap-1.5 min-w-0 shrink overflow-hidden text-[10.5px] text-muted">
              {matchedAliases.length > 0 ? (
                <>
                  <span className="shrink-0">Alias expandidos:</span>
                  {matchedAliases.slice(0, 4).map((al) => (
                    <span
                      key={al}
                      className="rounded-[2px] border border-primary/35 bg-primary-soft/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary whitespace-nowrap shrink-0"
                    >
                      {al}
                    </span>
                  ))}
                </>
              ) : !hasQuery && recentQueries.length > 0 ? (
                <>
                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="shrink-0">Recientes:</span>
                  {recentQueries.map((rq) => (
                    <button
                      key={rq.id}
                      type="button"
                      onClick={() => {
                        setQuery(rq.value);
                        setCursor(0);
                      }}
                      className="rounded-[2px] border border-border bg-surface px-1.5 py-0.5 text-foreground hover:border-primary whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {rq.value}
                    </button>
                  ))}
                </>
              ) : loadingDynamic ? (
                <span className="whitespace-nowrap">Indexando bestiario y tienda…</span>
              ) : (
                <span className="whitespace-nowrap tabular-nums">
                  {hasQuery
                    ? `${totalMatchesInScope} coincidencia${totalMatchesInScope === 1 ? '' : 's'}`
                    : `${scopeCounts.todo} entradas`}
                </span>
              )}
            </div>
          </div>

          {/* Móvil (< lg): tira horizontal de chips de categoría con contador (sin <select> nativo) */}
          <div
            aria-label="Filtrar por categoría"
            className={`lg:hidden shrink-0 px-3 py-1.5 border-b border-border/70 bg-surface flex items-center gap-1 overflow-x-auto ${HIDDEN_SCROLLBAR}`}
          >
            <button
              type="button"
              onClick={() => selectFacet('todas', 'all')}
              className={`h-6 px-2 rounded-[2px] border text-[10.5px] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                facet === 'todas'
                  ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                  : 'border-border bg-surface-elevated/40 text-muted hover:text-foreground'
              }`}
            >
              <span>Todas</span>
              <span className="font-mono text-[9.5px] tabular-nums opacity-80">
                {totalMatchesInScope}
              </span>
            </button>
            {mobileChips.map((chip) => {
              const isSelected = facet === chip.id && facetSource === chip.source;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => selectFacet(chip.id, chip.source)}
                  className={`h-6 px-2 rounded-[2px] border text-[10.5px] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                    isSelected
                      ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                      : 'border-border bg-surface-elevated/40 text-muted hover:text-foreground'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span className="font-mono text-[9.5px] tabular-nums opacity-80">
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Móvil (< lg): alias o recientes en franja fina opcional */}
          {(matchedAliases.length > 0 || (!hasQuery && recentQueries.length > 0)) && (
            <div
              className={`lg:hidden shrink-0 px-3 py-1 border-b border-border/70 bg-surface flex items-center gap-1.5 overflow-x-auto text-[10.5px] text-muted ${HIDDEN_SCROLLBAR}`}
            >
              {matchedAliases.length > 0 ? (
                <>
                  <span className="shrink-0">Alias:</span>
                  {matchedAliases.map((al) => (
                    <span
                      key={al}
                      className="rounded-[2px] border border-primary/35 bg-primary-soft/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary whitespace-nowrap shrink-0"
                    >
                      {al}
                    </span>
                  ))}
                </>
              ) : (
                <>
                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="shrink-0">Recientes:</span>
                  {recentQueries.map((rq) => (
                    <button
                      key={rq.id}
                      type="button"
                      onClick={() => {
                        setQuery(rq.value);
                        setCursor(0);
                      }}
                      className="rounded-[2px] border border-border bg-surface-elevated px-1.5 py-0.5 text-foreground hover:border-primary whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {rq.value}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}

          {pinWarning && (
            <div className="shrink-0 mx-3 mt-2 rounded-[2px] border border-warning/50 bg-warning-soft px-2.5 py-1 text-[11px] text-warning flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{pinWarning}</span>
            </div>
          )}

          {/* Panel principal: móvil = lista a pantalla completa; escritorio (lg+) = 3 columnas (Sub-apartados | Resultados | Vista previa) */}
          <div className="grid grid-cols-1 lg:grid-cols-[202px_minmax(300px,33%)_1fr] flex-1 min-h-0 overflow-hidden lg:divide-x lg:divide-border/80">
            {/* Columna 1 (solo escritorio lg+): Sub-apartados con contadores */}
            <aside
              data-testid="search-sidebar"
              aria-label="Sub-apartados"
              className="hidden lg:flex flex-col min-h-0 overflow-hidden bg-surface-elevated/35"
            >
              <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-0.5 ${THIN_SCROLLBAR}`}>
                <button
                  type="button"
                  onClick={() => selectFacet('todas', 'all')}
                  className={`w-full px-2.5 py-1.5 rounded-[2px] text-[11.5px] flex items-center justify-between gap-2 cursor-pointer ${
                    facet === 'todas'
                      ? 'bg-primary-soft text-primary font-semibold border border-primary/35'
                      : 'text-foreground/90 hover:bg-surface-muted/70 border border-transparent'
                  }`}
                >
                  <span className="truncate">Todas</span>
                  <span className="font-mono text-[10.5px] tabular-nums opacity-80 shrink-0">
                    {totalMatchesInScope}
                  </span>
                </button>

                {sidebarGroups.map((group) => (
                  <div key={group.label} className="pt-2 space-y-0.5">
                    <div className="px-2.5 pb-0.5 font-title text-[9.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const isSelected = facet === item.id && facetSource === group.source;
                      return (
                        <button
                          key={`${group.source}::${item.id}`}
                          type="button"
                          onClick={() => selectFacet(item.id, group.source)}
                          className={`w-full px-2.5 py-1 rounded-[2px] text-[11.5px] flex items-center justify-between gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-primary-soft text-primary font-semibold border border-primary/35'
                              : item.count === 0
                                ? 'text-muted/60 hover:bg-surface-muted/50 border border-transparent'
                                : 'text-foreground/90 hover:bg-surface-muted/70 border border-transparent'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="font-mono text-[10px] tabular-nums opacity-75 shrink-0">
                            {item.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}

                {hasQuery && sidebarGroups.length === 0 && (
                  <p className="px-2.5 py-4 text-[11px] text-muted">
                    Sin sub-apartados con coincidencias.
                  </p>
                )}
              </div>
            </aside>

            {/* Columna 2: Lista de resultados */}
            <div className="flex flex-col min-h-0 overflow-hidden">
              <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${THIN_SCROLLBAR}`}>
                {results.length === 0 ? (
                  <p className="p-6 text-center text-xs text-muted">
                    {scope === 'campana' && !hasQuery
                      ? 'El espacio Campaña está vacío por ahora. Añade tus artículos en src/content/wiki/campana/.'
                      : `Sin coincidencias para «${query}». Prueba con abreviaturas (TA, HA, HD, PV, RF, CM, ACT, TDA) o cambia el filtro.`}
                  </p>
                ) : (
                  <div
                    role="listbox"
                    aria-label="Resultados de búsqueda"
                    className="divide-y divide-border/70"
                  >
                    {results.map((item, idx) => {
                      const active = idx === safeCursor;
                      const Icon =
                        item.source === 'wiki'
                          ? ScrollText
                          : CATALOG_KIND_META[item.catalogKind!].icon;
                      const isPinned = Boolean(
                        item.articleSlug && pinnedSlugs.includes(item.articleSlug),
                      );
                      return (
                        <div
                          key={item.uid}
                          className={`flex items-stretch ${
                            active ? 'lg:bg-primary-soft/85 bg-surface' : 'hover:bg-surface-elevated/60'
                          }`}
                        >
                          <button
                            ref={active ? activeRowRef : undefined}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => handleRowClick(item, idx)}
                            onDoubleClick={() => openSelected(item)}
                            className="flex-1 min-w-0 pl-3 pr-2.5 py-2.5 lg:py-2 text-left flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                              <div className="min-w-0">
                                <div
                                  className={`truncate text-foreground flex items-center gap-1.5 ${
                                    active ? 'lg:font-semibold font-medium' : 'font-medium'
                                  }`}
                                >
                                  <span className="truncate">{item.title}</span>
                                  {item.hasStatblock && (
                                    <WikiStatblockBadge
                                      compact
                                      origin={item.statblockOrigin}
                                      className="px-1 py-0 text-[9px] shrink-0"
                                    />
                                  )}
                                  {item.hasAuthorFaq && (
                                    <WikiAuthorFaqBadge compact className="px-1 py-0 text-[9px] shrink-0" />
                                  )}
                                  {isPinned && (
                                    <Pin className="hidden lg:inline h-2.5 w-2.5 text-primary shrink-0" aria-label="Fijado" />
                                  )}
                                </div>
                                <div className="text-[10.5px] font-normal text-muted truncate">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-muted shrink-0 uppercase">
                              {item.source === 'wiki'
                                ? WIKI_CATEGORY_LABELS[item.category as WikiCategory]
                                : item.meta}
                            </span>
                          </button>
                          {item.source === 'wiki' && item.articleSlug && (
                            <button
                              type="button"
                              aria-label={isPinned ? `Desfijar ${item.title}` : `Fijar ${item.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTogglePin(item.articleSlug!);
                              }}
                              className={`lg:hidden px-2.5 border-l border-border/50 flex items-center justify-center shrink-0 cursor-pointer ${
                                isPinned
                                  ? 'text-primary bg-primary-soft/60'
                                  : 'text-muted hover:text-foreground'
                              }`}
                            >
                              {isPinned ? (
                                <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Columna 3 (solo escritorio lg+): Vista previa */}
            <div
              data-testid="search-preview-pane"
              className="hidden lg:flex flex-col min-h-0 overflow-hidden bg-surface-elevated/30"
              data-book={selected?.bookTheme}
            >
              {selected ? (
                <>
                  {/* Cabecera fija compacta (sin recorte) */}
                  <div className="shrink-0 px-4 py-3 border-b border-border-strong/55 bg-surface-elevated/85 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-title text-[1.15rem] font-semibold text-primary leading-snug break-words">
                          {selected.title}
                        </h3>
                        <p className="text-[11px] text-muted mt-0.5">{selected.subtitle}</p>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1 shrink-0 pt-0.5">
                        {selected.source === 'wiki' ? (
                          <WikiNamespaceBadge namespace={selected.namespace} />
                        ) : (
                          <Badge variant={CATALOG_KIND_META[selected.catalogKind!].badge}>
                            {CATALOG_KIND_META[selected.catalogKind!].label}
                          </Badge>
                        )}
                        {selected.hasStatblock && (
                          <WikiStatblockBadge compact origin={selected.statblockOrigin} />
                        )}
                        {selected.hasAuthorFaq && <WikiAuthorFaqBadge compact />}
                      </div>
                    </div>

                    {selected.source === 'wiki' ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="lg"
                          className="h-9 px-4 flex-1 max-w-[16rem] text-[13px] font-semibold tracking-[0.01em] border-brass/75 shadow-sm hover:opacity-95 hover:border-brass"
                          onClick={() => openSelected(selected)}
                        >
                          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Abrir artículo</span>
                          <span
                            aria-hidden="true"
                            className="ml-auto inline-flex items-center rounded-[2px] bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-primary-foreground/90"
                          >
                            Enter
                          </span>
                        </Button>
                        {selected.articleSlug && (
                          <Button
                            size="lg"
                            variant={pinnedSlugs.includes(selected.articleSlug) ? 'secondary' : 'outline'}
                            className={`h-9 px-3 text-xs font-medium shrink-0 shadow-xs ${
                              pinnedSlugs.includes(selected.articleSlug)
                                ? 'border-primary/60 bg-primary-soft text-primary hover:bg-primary-soft/85'
                                : 'bg-surface border-border-strong text-foreground hover:border-primary/65 hover:bg-surface-muted'
                            }`}
                            onClick={() => handleTogglePin(selected.articleSlug!)}
                          >
                            {pinnedSlugs.includes(selected.articleSlug) ? (
                              <>
                                <PinOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                Desfijar
                              </>
                            ) : (
                              <>
                                <Pin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                Fijar en barra de partida
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    ) : (
                      selectedBestiaryEntry && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="lg"
                            className="h-9 px-4 flex-1 max-w-[14rem] text-[13px] font-semibold border-brass/75 shadow-sm hover:opacity-95 hover:border-brass"
                            onClick={() => {
                              setActiveTab('bestiario');
                              onClose();
                            }}
                          >
                            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Ir al Bestiario
                          </Button>
                          <Button
                            size="lg"
                            variant="outline"
                            className="h-9 px-3 text-xs font-medium bg-surface border-border-strong hover:border-primary/65 hover:bg-surface-muted shrink-0 shadow-xs"
                            onClick={() => {
                              void createCharacter(
                                buildBestiaryCharacterSheet(selectedBestiaryEntry),
                                'principal',
                              );
                              onClose();
                            }}
                          >
                            Abrir como ficha
                          </Button>
                        </div>
                      )
                    )}
                  </div>

                  {/* Cuerpo scrollable con scrollbar fino */}
                  <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3 ${THIN_SCROLLBAR}`}>
                    {selected.source === 'wiki' ? (
                      <>
                        <div className="rounded-[2px] border border-border-strong/60 bg-surface px-3 py-2.5 space-y-1.5">
                          <div className="text-[10.5px] font-title font-semibold uppercase tracking-wider text-primary">
                            En partida
                          </div>
                          <p className="font-display text-[14px] leading-relaxed text-foreground">
                            {selected.tldr}
                          </p>
                          {selected.tldrSteps.length > 0 && (
                            <ol className="list-decimal pl-4 space-y-1 text-[12px] leading-snug text-foreground/95">
                              {selected.tldrSteps.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ol>
                          )}
                        </div>

                        {selected.quickTable && (
                          <div className={`w-full overflow-x-auto border border-border rounded-[2px] bg-surface ${THIN_SCROLLBAR}`}>
                            <table className="anima-table w-full text-[11.5px] table-auto">
                              <thead>
                                <tr>
                                  {selected.quickTable.headers.map((h) => (
                                    <th key={h} className="whitespace-normal break-words px-2.5 py-1.5 text-left align-bottom">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {selected.quickTable.rows.map((r, ri) => (
                                  <tr key={ri}>
                                    {r.map((cell, ci) => (
                                      <td key={ci} className="tabular-nums whitespace-normal break-words px-2.5 py-1.5 align-top">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {selected.detailLines && selected.detailLines.length > 0 && (
                          <dl className="grid grid-cols-1 gap-1.5 text-xs">
                            {selected.detailLines.map((dl) => (
                              <div key={dl.label} className="flex justify-between gap-3 border-b border-border/40 pb-1">
                                <dt className="text-muted shrink-0">{dl.label}</dt>
                                <dd className="text-right text-foreground font-medium tabular-nums break-words">
                                  {dl.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}

                        {selected.body && (
                          <p className="font-display text-[13.5px] leading-relaxed text-foreground/95 whitespace-pre-line">
                            {selected.body}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted px-6 py-12 text-center">
                  Selecciona un resultado para ver su resumen «En partida» y tablas clave sin perder tu contexto.
                </p>
              )}
            </div>
          </div>

          <p className="shrink-0 px-3 py-1.5 border-t border-border/75 bg-surface-elevated/55 text-xs text-muted hidden lg:flex items-center gap-1.5">
            <span>Atajos:</span>
            <kbd className="font-mono text-[10.5px] border border-border px-1 rounded-[2px] bg-surface">Ctrl+K</kbd>
            <span>/</span>
            <kbd className="font-mono text-[10.5px] border border-border px-1 rounded-[2px] bg-surface">⌘K</kbd>
            <span>abrir ·</span>
            <kbd className="font-mono text-[10.5px] border border-border px-1 rounded-[2px] bg-surface">↑↓</kbd>
            <span>navegar ·</span>
            <kbd className="font-mono text-[10.5px] border border-border px-1 rounded-[2px] bg-surface">Enter</kbd>
            <span>abrir ·</span>
            <kbd className="font-mono text-[10.5px] border border-border px-1 rounded-[2px] bg-surface">Esc</kbd>
            <span>cerrar.</span>
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
