import * as React from 'react';
import { Search, Sparkles } from 'lucide-react';
import { loadBestiaryLore, loadBestiarySection } from '@/data/bestiary';
import {
  deleteHomebrewCreature,
  listHomebrewCreatures,
  type HomebrewCreatureRecord,
} from '@/db/charactersDb';
import {
  buildBestiaryCharacterSheet,
  CREATURE_GROUPS,
  exportCharacterJson,
  formatBestiarySubsection,
  getCreatureGroupId,
  getCreatureGroupLabel,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type BestiaryLoreMap,
  type BestiarySectionId,
  type BestiaryTopTabId,
  type CreatureGroupId,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BestiaryStatCard } from '@/ui/components/BestiaryStatCard';
import { CreatureBuilderDialog } from '@/ui/components/CreatureBuilderDialog';
import { HomebrewEditorDialog } from '@/ui/components/HomebrewEditorDialog';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import {
  AnimaBand,
  AnimaPlate,
  DiamondGlyph,
} from '@/ui/primitives/AnimaOrnament';
import { Button, Input } from '@/ui/primitives/ui';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';

type SortKey = 'nombre' | 'nivel_asc' | 'nivel_desc' | 'gnosis_desc' | 'pv_desc';
type AnimaBookTheme = 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';
type ExtendedTopTabId = BestiaryTopTabId | 'propios';

interface TopTabMeta {
  id: BestiaryTopTabId;
  label: string;
  count: number;
  bookTheme: AnimaBookTheme;
  sections: BestiarySectionId[];
}

const TOP_TABS: TopTabMeta[] = [
  {
    id: 'criaturas',
    label: 'Criaturas',
    count: 166,
    bookTheme: 'core',
    sections: ['seres_core', 'seres_lqc', 'seres_web', 'seres_extra'],
  },
  {
    id: 'arquetipos',
    label: 'Arquetipos',
    count: 165,
    bookTheme: 'elan',
    sections: ['arquetipos_core', 'arquetipos_gaia1', 'arquetipos_gaia2'],
  },
  {
    id: 'animales',
    label: 'Animales',
    count: 33,
    bookTheme: 'psychic',
    sections: ['animales'],
  },
];

const ARCHETYPE_GROUPS: Array<{ id: string; label: string; count: number; bookTheme: AnimaBookTheme }> = [
  { id: 'arquetipos_core', label: 'Comunes', count: 41, bookTheme: 'core' },
  { id: 'arquetipos_gaia1', label: 'Viejo Continente', count: 80, bookTheme: 'elan' },
  { id: 'arquetipos_gaia2', label: 'Tierras Lejanas', count: 44, bookTheme: 'psychic' },
];

const ANIMAL_GROUPS: Array<{ id: string; label: string; count: number; bookTheme: AnimaBookTheme }> = [
  { id: 'domesticos', label: 'Domésticos y comunes', count: 8, bookTheme: 'core' },
  { id: 'salvajes', label: 'Salvajes y antiguos', count: 21, bookTheme: 'elan' },
  { id: 'lejanos', label: 'Tierras Lejanas', count: 4, bookTheme: 'psychic' },
];

function getAnimalGroupId(entry: BestiaryEntry): string {
  const sub = formatBestiarySubsection(entry.subseccion);
  if (sub === 'Fauna doméstica y común') return 'domesticos';
  if (sub === 'Fauna salvaje y antigua') return 'salvajes';
  return 'lejanos';
}

function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function downloadJson(filename: string, raw: string) {
  const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function safeSlug(name: string): string {
  return (name || 'criatura').trim().replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_');
}

export function BestiarioView() {
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const pendingBestiaryTargetId = useCharacterStore((s) => s.pendingBestiaryTargetId);
  const clearPendingBestiaryTarget = useCharacterStore((s) => s.clearPendingBestiaryTarget);

  React.useEffect(() => {
    if (!pendingBestiaryTargetId) return;
    const targetId = pendingBestiaryTargetId;
    clearPendingBestiaryTarget();
    let alive = true;
    const lookup = async () => {
      for (const tab of TOP_TABS) {
        const chunks = await Promise.all(tab.sections.map((sec) => loadBestiarySection(sec)));
        const found = chunks.flat().find((e) => e.id === targetId);
        if (found && alive) {
          setTopTab(tab.id);
          setQuery('');
          setGroupFilter('todas');
          setSubFilter('Todas');
          setCatFilter('Todas');
          setSelectedId(found.id);
          return;
        }
      }
      const hb = await listHomebrewCreatures().catch(() => []);
      const foundHb = hb.find((r) => r.entry.id === targetId);
      if (foundHb && alive) {
        setTopTab('propios');
        setSelectedId(foundHb.entry.id);
      }
    };
    void lookup();
    return () => {
      alive = false;
    };
  }, [pendingBestiaryTargetId, clearPendingBestiaryTarget]);

  const [topTab, setTopTab] = React.useState<ExtendedTopTabId>('criaturas');
  const [groupFilter, setGroupFilter] = React.useState<string>('todas');
  const [entries, setEntries] = React.useState<BestiaryEntry[]>([]);
  const [homebrewRecords, setHomebrewRecords] = React.useState<HomebrewCreatureRecord[]>([]);
  const [loreMap, setLoreMap] = React.useState<BestiaryLoreMap | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [query, setQuery] = React.useState('');
  const [subFilter, setSubFilter] = React.useState('Todas');
  const [catFilter, setCatFilter] = React.useState('Todas');
  const [sortBy, setSortBy] = React.useState<SortKey>('nombre');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const [builderOpen, setBuilderOpen] = React.useState(false);
  const [editorState, setEditorState] = React.useState<{
    entry: BestiaryEntry;
    lore: BestiaryLoreEntry | null;
    isClone: boolean;
  } | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const detailRef = React.useRef<HTMLDivElement>(null);

  const [exportBusy, setExportBusy] = React.useState(false);
  const [openingSheet, setOpeningSheet] = React.useState(false);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    entry: BestiaryEntry;
    outcome: XlsmExportOutcome | null;
  } | null>(null);

  const refreshHomebrew = React.useCallback(async () => {
    const list = await listHomebrewCreatures().catch(() => []);
    setHomebrewRecords(list);
    return list;
  }, []);

  React.useEffect(() => {
    void refreshHomebrew();
  }, [refreshHomebrew]);

  const topMeta = React.useMemo(
    () => TOP_TABS.find((t) => t.id === topTab) ?? TOP_TABS[0],
    [topTab],
  );

  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError(null);
    setGroupFilter('todas');
    setSubFilter('Todas');
    setCatFilter('Todas');
    if (topTab === 'propios') {
      refreshHomebrew()
        .then((list) => {
          if (!alive) return;
          const mapped = list.map((r) => r.entry);
          setEntries(mapped);
          setSelectedId((prev) => (prev && mapped.some((m) => m.id === prev) ? prev : mapped[0]?.id ?? null));
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
      return () => {
        alive = false;
      };
    }
    Promise.all(topMeta.sections.map((sec) => loadBestiarySection(sec)))
      .then((chunks) => {
        if (!alive) return;
        const merged = chunks.flat();
        setEntries(merged);
        setSelectedId((prev) =>
          prev && merged.some((m) => m.id === prev) ? prev : (merged[0]?.id ?? null),
        );
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : 'No se pudo cargar esta sección del bestiario.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [topTab, topMeta, refreshHomebrew]);

  React.useEffect(() => {
    if (topTab !== 'criaturas' || loreMap !== null) return;
    let alive = true;
    loadBestiaryLore()
      .then((map) => {
        if (alive) setLoreMap(map);
      })
      .catch(() => {
        // El lore es complementario: si falla la carga opcional, las estadísticas siguen disponibles.
      });
    return () => {
      alive = false;
    };
  }, [topTab, loreMap]);

  const activeBookTheme: AnimaBookTheme = React.useMemo(() => {
    if (topTab === 'propios') return 'dominus';
    if (groupFilter === 'todas') return topMeta.bookTheme;
    if (topTab === 'criaturas') {
      return CREATURE_GROUPS.find((g) => g.id === groupFilter)?.bookTheme ?? topMeta.bookTheme;
    }
    if (topTab === 'arquetipos') {
      return ARCHETYPE_GROUPS.find((g) => g.id === groupFilter)?.bookTheme ?? topMeta.bookTheme;
    }
    return ANIMAL_GROUPS.find((g) => g.id === groupFilter)?.bookTheme ?? topMeta.bookTheme;
  }, [topTab, groupFilter, topMeta.bookTheme]);

  const groupScopedEntries = React.useMemo(() => {
    if (topTab === 'propios' || groupFilter === 'todas') return entries;
    if (topTab === 'criaturas') {
      return entries.filter((e) => getCreatureGroupId(e) === (groupFilter as CreatureGroupId));
    }
    if (topTab === 'arquetipos') {
      return entries.filter((e) => e.seccion === groupFilter);
    }
    return entries.filter((e) => getAnimalGroupId(e) === groupFilter);
  }, [entries, topTab, groupFilter]);

  const subsections = React.useMemo(() => {
    const vals = new Set<string>();
    for (const e of groupScopedEntries) {
      if (e.subseccion) vals.add(formatBestiarySubsection(e.subseccion));
    }
    return Array.from(vals).sort((a, b) => a.localeCompare(b, 'es'));
  }, [groupScopedEntries]);

  const categories = React.useMemo(() => {
    const vals = new Set<string>();
    for (const e of groupScopedEntries) {
      if (e.categoria) vals.add(e.categoria);
    }
    return Array.from(vals).sort((a, b) => a.localeCompare(b, 'es'));
  }, [groupScopedEntries]);

  const filtered = React.useMemo(() => {
    const q = normalizeSearch(query.trim());
    const list = groupScopedEntries.filter((e) => {
      if (subFilter !== 'Todas' && formatBestiarySubsection(e.subseccion) !== subFilter) return false;
      if (catFilter !== 'Todas' && e.categoria !== catFilter) return false;
      if (!q) return true;
      const haystack = normalizeSearch(
        [
          e.nombre,
          e.subtitulo,
          topTab === 'criaturas' ? getCreatureGroupLabel(e) : '',
          formatBestiarySubsection(e.subseccion),
          e.categoria,
          e.tipoCriatura,
          e.armasTexto,
          e.especial,
          e.habilidadesEsenciales.join(' '),
          e.poderes.join(' '),
        ].join(' '),
      );
      return haystack.includes(q);
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'nivel_asc':
          return a.nivel - b.nivel || a.nombre.localeCompare(b.nombre, 'es');
        case 'nivel_desc':
          return b.nivel - a.nivel || a.nombre.localeCompare(b.nombre, 'es');
        case 'gnosis_desc':
          return b.gnosis - a.gnosis || b.nivel - a.nivel || a.nombre.localeCompare(b.nombre, 'es');
        case 'pv_desc':
          return b.pv - a.pv || a.nombre.localeCompare(b.nombre, 'es');
        case 'nombre':
        default:
          return a.nombre.localeCompare(b.nombre, 'es');
      }
    });
    return sorted;
  }, [groupScopedEntries, topTab, query, subFilter, catFilter, sortBy]);

  const activeEntry = React.useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((e) => e.id === selectedId) ?? filtered[0];
  }, [filtered, selectedId]);

  const listBandTitle = React.useMemo(() => {
    if (topTab === 'propios') return 'Bestiario propio';
    if (groupFilter === 'todas') return topMeta.label;
    if (topTab === 'criaturas') {
      return CREATURE_GROUPS.find((g) => g.id === groupFilter)?.label ?? topMeta.label;
    }
    if (topTab === 'arquetipos') {
      return ARCHETYPE_GROUPS.find((g) => g.id === groupFilter)?.label ?? topMeta.label;
    }
    return ANIMAL_GROUPS.find((g) => g.id === groupFilter)?.label ?? topMeta.label;
  }, [topTab, groupFilter, topMeta.label]);

  const groupTabs = React.useMemo(() => {
    if (topTab === 'propios') return [];
    if (topTab === 'criaturas') {
      return CREATURE_GROUPS.map((g) => ({
        id: g.id,
        label: g.label,
        count: g.expectedCount,
        bookTheme: g.bookTheme,
      }));
    }
    if (topTab === 'arquetipos') return ARCHETYPE_GROUPS;
    return ANIMAL_GROUPS;
  }, [topTab]);

  const totalCatalogCount = React.useMemo(
    () => TOP_TABS.reduce((acc, s) => acc + s.count, 0) + homebrewRecords.length,
    [homebrewRecords.length],
  );

  const activeLore: BestiaryLoreEntry | null = React.useMemo(() => {
    if (!activeEntry) return null;
    if (topTab === 'propios') {
      return homebrewRecords.find((r) => r.id === activeEntry.id)?.lore ?? null;
    }
    return loreMap?.[activeEntry.id] ?? null;
  }, [activeEntry, topTab, homebrewRecords, loreMap]);

  const handleSelectEntry = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const handleDeleteHomebrew = async (id: string) => {
    await deleteHomebrewCreature(id);
    const updated = await refreshHomebrew();
    if (topTab === 'propios') {
      const mapped = updated.map((r) => r.entry);
      setEntries(mapped);
      setSelectedId(mapped[0]?.id ?? null);
    }
  };

  const handleGroupChange = (nextGroup: string) => {
    setGroupFilter(nextGroup);
    setSubFilter('Todas');
    setCatFilter('Todas');
  };

  const handleExportXlsm = async (entry: BestiaryEntry) => {
    if (exportBusy) return;
    setExportBusy(true);
    try {
      const sheet = buildBestiaryCharacterSheet(entry);
      const outcome = await runXlsmExport(sheet);
      if (!outcome) {
        setXlsmModal({ mode: 'missing-template', entry, outcome: null });
      } else {
        setXlsmModal({ mode: 'done', entry, outcome });
      }
    } finally {
      setExportBusy(false);
    }
  };

  const handleExportJson = (entry: BestiaryEntry) => {
    const sheet = buildBestiaryCharacterSheet(entry);
    downloadJson(`${safeSlug(entry.nombre)}.anima.json`, exportCharacterJson(sheet));
  };

  const handleOpenAsSheet = async (entry: BestiaryEntry) => {
    if (openingSheet) return;
    setOpeningSheet(true);
    try {
      const sheet = buildBestiaryCharacterSheet(entry);
      await createCharacter(sheet, 'principal');
    } finally {
      setOpeningSheet(false);
    }
  };

  return (
    <div className="space-y-3" data-book={activeBookTheme}>
      {/* Cabecera editorial */}
      <AnimaPlate
        headerVariant="rule"
        title="Bestiario y Arquetipos"
        right={
          <div className="flex items-center gap-2">
            <WikiHelpButton
              slug="poderes-y-capacidades-de-monstruo"
              label="Poderes y Capacidades de Monstruo"
            />
            <span className="whitespace-nowrap hidden sm:inline">{totalCatalogCount} fichas</span>
            <Button size="sm" onClick={() => setBuilderOpen(true)}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Crear ser
            </Button>
          </div>
        }
      >
        {/* Pestañas principales: Criaturas / Arquetipos / Animales / Propios */}
        <div
          role="tablist"
          aria-label="Categorías del bestiario"
          className="flex items-end gap-1 overflow-x-auto px-2 pt-1.5"
          style={{ backgroundColor: 'var(--tab-bar)' }}
        >
          {TOP_TABS.map((tab) => {
            const selected = tab.id === topTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-book={tab.bookTheme}
                aria-selected={selected}
                onClick={() => setTopTab(tab.id)}
                className={`sheet-tab flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'text-foreground font-semibold'
                    : 'text-muted hover:text-foreground hover:bg-surface/45 font-medium'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10.5px] tabular-nums opacity-75">({tab.count})</span>
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            data-book="dominus"
            aria-selected={topTab === 'propios'}
            onClick={() => setTopTab('propios')}
            className={`sheet-tab flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer ${
              topTab === 'propios'
                ? 'text-foreground font-semibold'
                : 'text-muted hover:text-foreground hover:bg-surface/45 font-medium'
            }`}
          >
            <span>Propios</span>
            <span className="text-[10.5px] tabular-nums opacity-75">({homebrewRecords.length})</span>
          </button>
        </div>

        {/* Sub-pestañas temáticas según categoría (Elementales, No Muertos, Demonios, Dragones…) */}
        {groupTabs.length > 0 && (
        <div
          role="tablist"
          aria-label={topTab === 'criaturas' ? 'Tipos de criatura' : topTab === 'arquetipos' ? 'Regiones de arquetipos' : 'Grupos de animales'}
          className="flex items-center gap-1 overflow-x-auto sm:flex-wrap px-2.5 py-2 border-t border-border/70 bg-surface-elevated/35"
        >
          <button
            type="button"
            role="tab"
            aria-selected={groupFilter === 'todas'}
            onClick={() => handleGroupChange('todas')}
            className={`px-2 py-1 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              groupFilter === 'todas'
                ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                : 'border-border-strong/60 bg-surface text-muted hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            {topTab === 'criaturas' ? 'Todas' : 'Todos'}{' '}
            <span className="tabular-nums opacity-80">({topMeta.count})</span>
          </button>
          {groupTabs.map((g) => {
            const active = groupFilter === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-book={g.bookTheme}
                onClick={() => handleGroupChange(g.id)}
                className={`px-2 py-1 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                    : 'border-border-strong/60 bg-surface text-muted hover:text-foreground hover:bg-surface-elevated'
                }`}
              >
                {g.label} <span className="tabular-nums opacity-80">({g.count})</span>
              </button>
            );
          })}
        </div>
        )}
      </AnimaPlate>

      {/* Filtros de la lista activa */}
      <div className="anima-plate px-3 py-2 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="h-3.5 w-3.5 text-muted pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar en ${listBandTitle} (nombre, poder, región, categoría…)`}
            aria-label="Buscar en el bestiario"
            className="pl-8 h-8 text-xs"
          />
        </div>

        {subsections.length > 1 && (
          <label className="flex items-center justify-between gap-1.5 text-[11px] text-muted w-full sm:w-auto">
            <span className="whitespace-nowrap">
              {topTab === 'criaturas' ? 'Tipo:' : 'Subsección:'}
            </span>
            <select
              value={subFilter}
              onChange={(e) => setSubFilter(e.target.value)}
              className="h-8 flex-1 sm:flex-none rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
            >
              <option value="Todas">Todas ({subsections.length})</option>
              {subsections.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex items-center justify-between gap-1.5 text-[11px] text-muted w-full sm:w-auto">
          <span className="whitespace-nowrap">Categoría:</span>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 flex-1 sm:flex-none rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
          >
            <option value="Todas">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center justify-between gap-1.5 text-[11px] text-muted w-full sm:w-auto">
          <span className="whitespace-nowrap">Orden:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-8 flex-1 sm:flex-none rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
          >
            <option value="nombre">Nombre (A–Z)</option>
            <option value="nivel_asc">Nivel (menor a mayor)</option>
            <option value="nivel_desc">Nivel (mayor a menor)</option>
            <option value="gnosis_desc">Gnosis (mayor a menor)</option>
            <option value="pv_desc">PV (mayor a menor)</option>
          </select>
        </label>

        <span className="text-[11px] tabular-nums text-muted ml-auto">
          {filtered.length} de {groupScopedEntries.length}
        </span>
      </div>

      {/* Layout maestro-detalle */}
      {loading ? (
        <div className="anima-plate p-8 text-center text-sm text-muted font-display">
          Cargando {topMeta.label}…
        </div>
      ) : loadError ? (
        <div className="anima-plate p-6 text-center text-sm text-danger">
          {loadError}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(265px,26%)_1fr] gap-3 items-start">
          {/* Columna izquierda: índice tabular */}
          <div ref={listRef} className="anima-plate overflow-hidden lg:sticky lg:top-[56px]">
            <AnimaBand
              title={listBandTitle}
              book={activeBookTheme}
              right={<span className="tabular-nums opacity-90">{filtered.length}</span>}
            />
            <div className="max-h-[min(72vh,46rem)] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted">
                  Ninguna entrada coincide con el filtro actual.
                </div>
              ) : (
                <table className="anima-table w-full text-xs">
                  <thead>
                    <tr>
                      <th className="text-left">Nombre</th>
                      <th className="text-center w-10">Nv</th>
                      <th className="text-center w-10">Gn</th>
                      <th className="text-right w-16">PV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((entry) => {
                      const isSel = activeEntry?.id === entry.id;
                      const subtitleLine =
                        topTab === 'criaturas'
                          ? `${getCreatureGroupLabel(entry)} · ${entry.tipoCriatura}`
                          : formatBestiarySubsection(entry.subseccion) || entry.subtitulo || entry.categoria;
                      return (
                        <tr
                          key={entry.id}
                          onClick={() => handleSelectEntry(entry.id)}
                          className={`cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-primary-soft/85 font-semibold text-foreground'
                              : 'hover:bg-surface-elevated/70'
                          }`}
                          aria-selected={isSel}
                        >
                          <td className="py-1.5 px-2">
                            <div className="flex items-start gap-1.5">
                              {isSel && (
                                <DiamondGlyph className="h-2 w-2 mt-1 text-primary shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="leading-tight truncate">{entry.nombre}</div>
                                <div className="text-[10.5px] font-normal text-muted truncate">
                                  {subtitleLine}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="text-center tabular-nums">{entry.nivel}</td>
                          <td className="text-center tabular-nums text-muted">
                            {entry.gnosis > 0 ? entry.gnosis : '—'}
                          </td>
                          <td className="text-right tabular-nums pr-2">
                            {entry.pv.toLocaleString('es-ES')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Columna derecha: ficha editorial completa */}
          <div ref={detailRef} className="min-w-0 scroll-mt-14">
            {activeEntry ? (
              <BestiaryStatCard
                entry={activeEntry}
                lore={activeLore}
                bookTheme={activeBookTheme}
                exportBusy={exportBusy}
                openingSheet={openingSheet}
                isHomebrew={topTab === 'propios'}
                onBackToList={() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                onClone={() => setEditorState({ entry: activeEntry, lore: activeLore, isClone: true })}
                onEdit={() => setEditorState({ entry: activeEntry, lore: activeLore, isClone: false })}
                onDelete={() => void handleDeleteHomebrew(activeEntry.id)}
                onExportXlsm={() => void handleExportXlsm(activeEntry)}
                onExportJson={() => handleExportJson(activeEntry)}
                onOpenAsSheet={() => void handleOpenAsSheet(activeEntry)}
              />
            ) : (
              <div className="anima-plate p-8 text-center text-sm text-muted space-y-2">
                <p>
                  {topTab === 'propios'
                    ? 'Aún no has creado ninguna criatura propia. Pulsa «Crear ser» o clona cualquier entrada del Bestiario.'
                    : 'Selecciona una entrada de la lista para ver sus estadísticas completas.'}
                </p>
                {topTab === 'propios' && (
                  <Button size="sm" onClick={() => setBuilderOpen(true)}>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Crear ser / invocación
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {xlsmModal && (
        <XlsmExportDialog
          open
          mode={xlsmModal.mode}
          characterName={xlsmModal.entry.nombre}
          outcome={xlsmModal.outcome}
          onClose={() => setXlsmModal(null)}
          onTemplateSelected={async (file) => {
            const sheet = buildBestiaryCharacterSheet(xlsmModal.entry);
            const outcome = await saveTemplateAndExport(file, sheet);
            setXlsmModal({ mode: 'done', entry: xlsmModal.entry, outcome });
          }}
        />
      )}

      <CreatureBuilderDialog
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        onExportXlsm={(entry) => void handleExportXlsm(entry)}
        onSaved={({ entry }) => {
          void refreshHomebrew().then((list) => {
            if (topTab === 'propios') {
              setEntries(list.map((r) => r.entry));
            }
            setTopTab('propios');
            setSelectedId(entry.id);
          });
        }}
      />

      <HomebrewEditorDialog
        open={Boolean(editorState)}
        onClose={() => setEditorState(null)}
        entry={editorState?.entry ?? null}
        lore={editorState?.lore ?? null}
        isClone={editorState?.isClone ?? false}
        onSaved={({ entry }) => {
          void refreshHomebrew().then((list) => {
            setTopTab('propios');
            setEntries(list.map((r) => r.entry));
            setSelectedId(entry.id);
          });
        }}
      />
    </div>
  );
}
