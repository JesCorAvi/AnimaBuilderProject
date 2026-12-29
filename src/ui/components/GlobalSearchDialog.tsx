import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import * as Separator from '@radix-ui/react-separator';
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

const WIKI_FACETS: WikiCategory[] = [
  'combate',
  'magia',
  'ki',
  'psiquicos',
  'creacion',
  'artefactos',
  'bestiario',
  'gaia',
  'personajes',
  'naciones',
  'organizaciones',
  'lugares',
  'historia',
  'reliquias',
  'faq',
  'campana',
];

const CATALOG_FACETS: CatalogSearchKind[] = [
  'conjuros',
  'psiquicos',
  'ki',
  'ventajas',
  'equipo',
  'bestiario',
];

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

  const { results, matchedAliases } = React.useMemo(
    () =>
      searchUnified({
        query,
        scope,
        facet,
        articleIndex: wikiIndex,
        loreArticleIndex: wikiLoreIndex,
        articlePreviews: wikiManifest?.previews ?? {},
        quickTables: wikiQuickTables,
        catalogIndex,
        catalogById,
        allCatalogItems,
        limit: 60,
      }),
    [query, scope, facet, wikiIndex, wikiLoreIndex, wikiManifest, wikiQuickTables, catalogIndex, catalogById, allCatalogItems],
  );

  const safeCursor = Math.min(cursor, Math.max(0, results.length - 1));
  const selected: UnifiedSearchResult | null = results[safeCursor] ?? null;

  const recentQueries = React.useMemo(
    () => history.filter((h) => h.kind === 'query').slice(0, 5),
    [history],
  );

  const openSelected = (item: UnifiedSearchResult) => {
    if (query.trim().length >= 2) recordQuery(query.trim());
    if (item.source === 'wiki' && item.articleSlug) {
      openWikiArticle(item.articleSlug, item.title);
      setActiveTab('wiki');
      onClose();
      return;
    }
    if (item.bestiaryRefId && bestiaryMap.has(item.bestiaryRefId)) {
      setActiveTab('bestiario');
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

  const availableFacets = React.useMemo<Array<{ id: string; label: string }>>(() => {
    if (scope === 'catalogos') {
      return CATALOG_FACETS.map((k) => ({ id: k, label: CATALOG_KIND_META[k].label }));
    }
    if (scope === 'reglas' || scope === 'lore' || scope === 'campana') {
      return WIKI_FACETS.map((c) => ({ id: c, label: WIKI_CATEGORY_LABELS[c] }));
    }
    return [
      ...WIKI_FACETS.filter((c) => c !== 'campana').map((c) => ({ id: c, label: WIKI_CATEGORY_LABELS[c] })),
      ...CATALOG_FACETS.map((k) => ({ id: k, label: CATALOG_KIND_META[k].label })),
    ];
  }, [scope]);

  const totalCount = (wikiManifest?.totalArticles ?? 0) + allCatalogItems.length;
  const selectedBestiaryEntry = selected?.bestiaryRefId ? bestiaryMap.get(selected.bestiaryRefId) : undefined;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/58 backdrop-blur-[1.5px]" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby={undefined}
          className="fixed left-1/2 top-[6dvh] z-50 w-[min(95vw,60rem)] max-h-[88dvh] -translate-x-1/2 flex flex-col rounded-[2px] border border-border-strong bg-surface shadow-2xl text-foreground focus:outline-none overflow-hidden"
        >
          {/* Cabecera del buscador */}
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-border bg-surface-elevated">
            <div className="flex items-center gap-2 min-w-0">
              <Search className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <Dialog.Title className="font-title text-sm sm:text-[15px] font-semibold tracking-[0.03em] text-foreground truncate">
                Buscador Modo Partida · Wiki y Compendio
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Cerrar buscador"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="p-3.5 space-y-2.5 flex-1 min-h-0 flex flex-col">
            {/* Input principal */}
            <div className="relative">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                placeholder="Busca reglas (Presa, TA, HA/HD, Pifia, RF…), FAQs, conjuros, técnicas, equipo o bestiario…"
                className="pl-9 h-10 text-sm"
                aria-label="Buscar en la Wiki y catálogos"
              />
            </div>

            {/* Alias detectados + historial rápido cuando la consulta está vacía */}
            {matchedAliases.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 text-[10.5px] text-muted">
                <span>Alias expandidos:</span>
                {matchedAliases.map((al) => (
                  <span
                    key={al}
                    className="rounded-[2px] border border-primary/35 bg-primary-soft/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary"
                  >
                    {al}
                  </span>
                ))}
              </div>
            )}

            {!query.trim() && recentQueries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 text-[10.5px] text-muted">
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Recientes:</span>
                {recentQueries.map((rq) => (
                  <button
                    key={rq.id}
                    type="button"
                    onClick={() => {
                      setQuery(rq.value);
                      setCursor(0);
                    }}
                    className="rounded-[2px] border border-border bg-surface-elevated px-1.5 py-0.5 text-foreground hover:border-primary cursor-pointer"
                  >
                    {rq.value}
                  </button>
                ))}
              </div>
            )}

            {/* Selector de ámbito (Radix Tabs) */}
            <Tabs.Root
              value={scope}
              onValueChange={(val) => {
                setScope(val as UnifiedSearchScope);
                setFacet('todas');
                setCursor(0);
              }}
              className="space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Tabs.List
                  aria-label="Ámbito de búsqueda"
                  className="flex items-center gap-1 overflow-x-auto pb-0.5"
                >
                  {SCOPE_TABS.map((t) => (
                    <Tabs.Trigger
                      key={t.id}
                      value={t.id}
                      className="min-h-[28px] px-2.5 py-1 rounded-[2px] border border-border-strong/60 bg-surface text-[11px] font-medium text-muted hover:text-foreground whitespace-nowrap shrink-0 cursor-pointer data-[state=active]:border-primary data-[state=active]:bg-primary-solid data-[state=active]:text-primary-foreground data-[state=active]:font-semibold"
                    >
                      {t.label}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
                <span className="text-[10.5px] text-muted whitespace-nowrap">
                  {loadingDynamic ? 'Indexando bestiario y tienda…' : `${totalCount} entradas`}
                </span>
              </div>
            </Tabs.Root>

            {/* Facetas por categoría */}
            <div className="flex items-center gap-1 overflow-x-auto sm:flex-wrap pb-0.5">
              <button
                type="button"
                onClick={() => {
                  setFacet('todas');
                  setCursor(0);
                }}
                className={`px-2 py-0.5 rounded-[2px] border text-[10.5px] whitespace-nowrap shrink-0 cursor-pointer ${
                  facet === 'todas'
                    ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                    : 'border-border bg-surface text-muted hover:text-foreground'
                }`}
              >
                Todas
              </button>
              {availableFacets.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFacet(f.id);
                    setCursor(0);
                  }}
                  className={`px-2 py-0.5 rounded-[2px] border text-[10.5px] whitespace-nowrap shrink-0 cursor-pointer ${
                    facet === f.id
                      ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                      : 'border-border bg-surface text-muted hover:text-foreground'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {pinWarning && (
              <div className="rounded-[2px] border border-warning/50 bg-warning-soft px-2.5 py-1 text-[11px] text-warning flex items-center gap-1.5">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{pinWarning}</span>
              </div>
            )}

            <Separator.Root className="h-px bg-border/80" />

            {/* Panel dual: Resultados (izq.) + Vista previa "En partida" (dcha.) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 min-h-[17rem]">
              <ScrollArea.Root className="md:col-span-6 border border-border rounded-[2px] overflow-hidden max-h-[min(50vh,25rem)]">
                <ScrollArea.Viewport className="h-full w-full [&>div]:!block [&>div]:min-w-0">
                  {results.length === 0 ? (
                    <p className="p-6 text-center text-xs text-muted">
                      {scope === 'campana' && !query.trim()
                        ? 'El espacio Campaña está vacío por ahora. Añade tus artículos en src/content/wiki/campana/.'
                        : `Sin coincidencias para «${query}». Prueba con abreviaturas (TA, HA, HD, PV, RF, CM, ACT, TDA) o cambia el filtro.`}
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70">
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
                          <button
                            key={item.uid}
                            type="button"
                            onClick={() => setCursor(idx)}
                            onDoubleClick={() => openSelected(item)}
                            className={`w-full pl-3 pr-3.5 py-2 text-left flex items-center justify-between gap-2 text-xs cursor-pointer ${
                              active ? 'bg-primary-soft/85' : 'hover:bg-surface-elevated/60'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                              <div className="min-w-0">
                                <div className={`truncate text-foreground flex items-center gap-1.5 ${active ? 'font-semibold' : 'font-medium'}`}>
                                  <span className="truncate">{item.title}</span>
                                  {item.hasStatblock && (
                                    <WikiStatblockBadge
                                      compact
                                      origin={item.statblockOrigin}
                                      className="px-1 py-0 text-[9px]"
                                    />
                                  )}
                                  {item.hasAuthorFaq && <WikiAuthorFaqBadge compact className="px-1 py-0 text-[9px]" />}
                                  {isPinned && <Pin className="h-2.5 w-2.5 text-primary shrink-0" aria-label="Fijado" />}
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
                        );
                      })}
                    </div>
                  )}
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 p-0.5 select-none touch-none">
                  <ScrollArea.Thumb className="flex-1 rounded-full bg-border-strong/60" />
                </ScrollArea.Scrollbar>
              </ScrollArea.Root>

              {/* Vista previa derecha */}
              <div
                className="md:col-span-6 border border-border rounded-[2px] bg-surface-elevated/35 overflow-hidden max-h-[min(50vh,25rem)] flex flex-col"
                data-book={selected?.bookTheme}
              >
                {selected ? (
                  <>
                    {/* Cabecera y acciones principales fijas arriba (visibles sin scroll) */}
                    <div className="shrink-0 px-3 pt-2.5 pb-2 sm:px-3.5 sm:pt-3 sm:pb-2.5 border-b border-border-strong/55 bg-surface-elevated/85 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-title text-[1.08rem] font-semibold text-primary leading-tight">
                            {selected.title}
                          </h3>
                          <p className="text-[11px] text-muted">{selected.subtitle}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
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
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="lg"
                            className="flex-1 min-w-[10.5rem] h-9 sm:h-10 px-4 text-[13px] font-semibold tracking-[0.01em] border-brass/75 shadow-sm hover:opacity-95 hover:border-brass"
                            onClick={() => openSelected(selected)}
                          >
                            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Abrir artículo</span>
                            <span
                              aria-hidden="true"
                              className="ml-auto hidden sm:inline-flex items-center rounded-[2px] bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-primary-foreground/90"
                            >
                              Enter
                            </span>
                          </Button>
                          {selected.articleSlug && (
                            <Button
                              size="lg"
                              variant={pinnedSlugs.includes(selected.articleSlug) ? 'secondary' : 'outline'}
                              className={`w-full sm:w-auto h-9 sm:h-10 px-3 text-xs sm:text-[12.5px] font-medium sm:shrink-0 shadow-xs ${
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
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="lg"
                              className="flex-1 min-w-[9.5rem] h-9 sm:h-10 px-4 text-[13px] font-semibold border-brass/75 shadow-sm hover:opacity-95 hover:border-brass"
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
                              className="w-full sm:w-auto h-9 sm:h-10 px-3 text-xs sm:text-[12.5px] font-medium bg-surface border-border-strong hover:border-primary/65 hover:bg-surface-muted sm:shrink-0 shadow-xs"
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

                    <ScrollArea.Root className="flex-1 min-h-0 overflow-hidden">
                      <ScrollArea.Viewport className="h-full w-full p-3.5">
                        <div className="flex flex-col gap-2.5">
                          {selected.source === 'wiki' ? (
                            <>
                              <div className="rounded-[2px] border border-border-strong/60 bg-surface px-2.5 py-2 space-y-1.5">
                                <div className="text-[10px] font-title font-semibold uppercase tracking-wider text-primary">
                                  En partida
                                </div>
                                <p className="font-display text-[13.5px] leading-snug text-foreground">
                                  {selected.tldr}
                                </p>
                                {selected.tldrSteps.length > 0 && (
                                  <ol className="list-decimal pl-4 space-y-0.5 text-[11.5px] text-foreground/95">
                                    {selected.tldrSteps.map((s, i) => (
                                      <li key={i}>{s}</li>
                                    ))}
                                  </ol>
                                )}
                              </div>

                              {selected.quickTable && (
                                <div className="table-wrapper border border-border rounded-[2px] bg-surface">
                                  <table className="anima-table text-[11px]">
                                    <thead>
                                      <tr>
                                        {selected.quickTable.headers.map((h) => (
                                          <th key={h}>{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {selected.quickTable.rows.map((r, ri) => (
                                        <tr key={ri}>
                                          {r.map((cell, ci) => (
                                            <td key={ci} className="tabular-nums">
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
                                <dl className="grid grid-cols-1 gap-1 text-xs">
                                  {selected.detailLines.map((dl) => (
                                    <div key={dl.label} className="flex justify-between gap-3 border-b border-border/40 pb-0.5">
                                      <dt className="text-muted shrink-0">{dl.label}</dt>
                                      <dd className="text-right text-foreground font-medium tabular-nums">{dl.value}</dd>
                                    </div>
                                  ))}
                                </dl>
                              )}

                              {selected.body && (
                                <p className="font-display text-[13px] leading-relaxed text-foreground/95 whitespace-pre-line">
                                  {selected.body}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </ScrollArea.Viewport>
                      <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 p-0.5 select-none touch-none">
                        <ScrollArea.Thumb className="flex-1 rounded-full bg-border-strong/60" />
                      </ScrollArea.Scrollbar>
                    </ScrollArea.Root>
                  </>
                ) : (
                  <p className="text-xs text-muted px-4 py-12 text-center">
                    Selecciona un resultado para ver su resumen «En partida» y tablas clave sin perder tu contexto.
                  </p>
                )}
              </div>
            </div>

            <p className="text-[10.5px] text-muted hidden sm:block">
              Atajos: <kbd className="font-mono border border-border px-1 rounded-[2px]">Ctrl+K</kbd> /{' '}
              <kbd className="font-mono border border-border px-1 rounded-[2px]">⌘K</kbd> abrir ·{' '}
              <kbd className="font-mono border border-border px-1 rounded-[2px]">↑↓</kbd> navegar vista previa ·{' '}
              <kbd className="font-mono border border-border px-1 rounded-[2px]">Enter</kbd> abrir ·{' '}
              <kbd className="font-mono border border-border px-1 rounded-[2px]">Esc</kbd> cerrar.
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
