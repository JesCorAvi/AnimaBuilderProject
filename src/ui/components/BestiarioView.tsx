import * as React from 'react';
import {
  AlertTriangle,
  ArrowUp,
  Copy,
  Download,
  FileSpreadsheet,
  Pencil,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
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
  formatBestiaryNote,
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
        setSelectedId(merged[0]?.id ?? null);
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

const BOOK_STAT_ORDER = ['FUE', 'DES', 'AGI', 'CON', 'POD', 'INT', 'VOL', 'PER'] as const;
const BOOK_STAT_LABEL: Record<(typeof BOOK_STAT_ORDER)[number], string> = {
  FUE: 'Fue',
  DES: 'Des',
  AGI: 'Agi',
  CON: 'Con',
  POD: 'Pod',
  INT: 'Int',
  VOL: 'Vol',
  PER: 'Per',
};
const BOOK_RES_ORDER = ['RF', 'RM', 'RP', 'RV', 'RE'] as const;

function BestiaryStatCard({
  entry,
  lore,
  bookTheme,
  exportBusy,
  openingSheet,
  isHomebrew = false,
  onBackToList,
  onClone,
  onEdit,
  onDelete,
  onExportXlsm,
  onExportJson,
  onOpenAsSheet,
}: {
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
  bookTheme: AnimaBookTheme;
  exportBusy: boolean;
  openingSheet: boolean;
  isHomebrew?: boolean;
  onBackToList?: () => void;
  onClone?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onExportXlsm: () => void;
  onExportJson: () => void;
  onOpenAsSheet: () => void;
}) {
  const isCreature = entry.formatoOrigen === 'completo';
  const groupTag = isCreature ? getCreatureGroupLabel(entry) : formatBestiarySubsection(entry.subseccion);
  const subtitleParts = [
    entry.subtitulo && entry.subtitulo !== entry.nombre && entry.subtitulo !== '1' ? entry.subtitulo : '',
    groupTag && groupTag !== entry.subtitulo ? groupTag : '',
  ].filter(Boolean);

  const hasAbilities = Boolean(lore && lore.habilidades.length > 0);
  const hasDesc = Boolean(lore && lore.descripcion);
  const hasModus = Boolean(lore && lore.modusOperandi);
  const hasLoreBlock = hasDesc || hasModus;
  const twoColSpread = hasAbilities || hasLoreBlock;

  const defensaLabel =
    entry.hdTipo === 'HE'
      ? 'Habilidad de esquiva'
      : entry.hdTipo === 'HP'
        ? 'Habilidad de parada'
        : 'Habilidad de defensa';

  const secondaryText = entry.habilidadesSecundarias
    .map((sk) => `${sk.nombre} ${sk.valor}${sk.nota ? ` ${sk.nota}` : ''}`)
    .join(', ');

  const hasPhysicals = Boolean(
    entry.tamanoTexto || entry.regeneracionTexto || entry.movimientoTexto || entry.cansancioTexto,
  );

  const claseValue =
    entry.claseTexto ||
    `${entry.tipoCriatura}${entry.gnosis > 0 ? ` ${entry.gnosis}` : ''}`;

  const loreContent = hasLoreBlock ? (
    <div className={hasAbilities ? 'mt-5 pt-4 border-t border-border/50 space-y-4' : 'space-y-4'}>
      {hasDesc && (
        <div className="space-y-2.5 font-display text-[13.5px] leading-[1.6] text-foreground/95">
          {lore!.descripcion.split(/\n\n+/).map((para, i) => (
            <p key={i} className={i > 0 || !para.startsWith('“') ? 'indent-4' : ''}>
              {para}
            </p>
          ))}
        </div>
      )}
      {hasModus && (
        <div className="space-y-2">
          <h3 className="font-title text-[12px] font-semibold uppercase tracking-[0.14em] text-primary border-b border-border/60 pb-0.5">
            Modus Operandi
          </h3>
          <div className="space-y-2 font-display text-[13.5px] leading-[1.6] text-foreground/95">
            {lore!.modusOperandi.split(/\n\n+/).map((para, i) => (
              <p key={i} className={i > 0 ? 'indent-4' : ''}>
                {para}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  ) : null;

  return (
    <article className="anima-plate overflow-hidden" data-book={bookTheme}>
      {/* Cabecera editorial estilo página de libro */}
      <header className="px-5 sm:px-6 pt-4 pb-3 border-b border-border-strong/65 flex flex-wrap items-end justify-between gap-3 bg-surface/40">
        <div className="min-w-0">
          {onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              className="lg:hidden inline-flex items-center gap-1 text-[11px] text-primary hover:underline mb-1 cursor-pointer"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              Volver a la lista
            </button>
          )}
          <h2 className="font-title text-[22px] sm:text-[26px] font-semibold tracking-wide text-primary leading-tight">
            {entry.nombre}
          </h2>
          {subtitleParts.length > 0 && (
            <p className="font-title text-[11px] uppercase tracking-[0.13em] text-muted mt-0.5">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {isHomebrew && onEdit && (
            <Button size="sm" variant="secondary" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </Button>
          )}
          {onClone && (
            <Button size="sm" variant="outline" onClick={onClone}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Clonar
            </Button>
          )}
          <Button size="sm" onClick={onExportXlsm} disabled={exportBusy}>
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            {exportBusy ? 'Exportando…' : 'Exportar .xlsm'}
          </Button>
          <Button size="sm" variant="outline" onClick={onExportJson}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </Button>
          <Button size="sm" variant="outline" onClick={onOpenAsSheet} disabled={openingSheet}>
            {openingSheet ? 'Creando…' : 'Abrir como ficha'}
          </Button>
          {isHomebrew && onDelete && (
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Eliminar ${entry.nombre}`}
              onClick={onDelete}
              className="text-danger hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>

      {/* Cuerpo editorial: 2 columnas en escritorio cuando hay texto (como la página del bestiario) */}
      <div className="px-5 sm:px-6 py-5">
        <div
          className={
            twoColSpread
              ? 'grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-y-6 xl:gap-x-8 items-start'
              : 'max-w-3xl'
          }
        >
          {/* COLUMNA IZQUIERDA: Bloque de estadísticas tipográfico + Trasfondo + Modus Operandi */}
          <div className={twoColSpread ? 'xl:border-r xl:border-border/55 xl:pr-8 min-w-0' : 'min-w-0'}>
            <div className="space-y-3 text-[12.5px] leading-[1.48] text-foreground">
              {/* Identidad, atributos y resistencias */}
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p>
                    <strong className="font-semibold">Nivel:</strong>{' '}
                    <span className="tabular-nums">{entry.nivel}</span>
                  </p>
                  <p>
                    <strong className="font-semibold">Clase:</strong> {claseValue}
                  </p>
                </div>
                <p>
                  <strong className="font-semibold">Puntos de Vida:</strong>{' '}
                  <span className="tabular-nums">
                    {entry.pvTexto || entry.pv.toLocaleString('es-ES')}
                  </span>
                </p>
                <p>
                  <strong className="font-semibold">Categoría:</strong> {entry.categoria}
                </p>
                <p className="flex flex-wrap gap-x-2 gap-y-0.5 pt-0.5 text-[12px]">
                  {BOOK_STAT_ORDER.map((st) => {
                    const val = entry.stats[st];
                    return (
                      <span key={st} className="whitespace-nowrap">
                        <strong className="font-semibold">{BOOK_STAT_LABEL[st]}:</strong>{' '}
                        <span className="tabular-nums">{val === null ? '—' : val}</span>
                      </span>
                    );
                  })}
                </p>
                <p className="flex flex-wrap gap-x-3 gap-y-0.5">
                  {BOOK_RES_ORDER.map((rk) => (
                    <span key={rk} className="whitespace-nowrap">
                      <strong className="font-semibold">{rk}</strong>{' '}
                      <span className="tabular-nums">{entry.resistencias[rk]}</span>
                    </span>
                  ))}
                </p>
              </div>

              {/* Combate y equipo */}
              <div className="space-y-0.5">
                <p>
                  <strong className="font-semibold">Turno:</strong>{' '}
                  <span className="tabular-nums">
                    {entry.turnoTexto || (entry.turno !== null ? entry.turno : '—')}
                  </span>
                </p>
                <p>
                  <strong className="font-semibold">Habilidad de ataque:</strong>{' '}
                  {entry.haTexto || (entry.ha !== null ? String(entry.ha) : 'Ninguna')}
                </p>
                <p>
                  <strong className="font-semibold">{defensaLabel}:</strong>{' '}
                  {entry.hdTexto || (entry.hd !== null ? String(entry.hd) : entry.hdTipo || 'Ninguna')}
                </p>
                <p>
                  <strong className="font-semibold">Daño:</strong> {entry.danoTexto || '—'}
                </p>
                <p>
                  <strong className="font-semibold">TA:</strong> {entry.taTexto || 'Ninguna'}
                </p>
                {entry.armasTexto && (
                  <p>
                    <strong className="font-semibold">Armas / Equipo:</strong> {entry.armasTexto}
                  </p>
                )}
              </div>

              {/* Magia / Convocatoria */}
              {entry.magia && (
                <div className="space-y-0.5">
                  {(entry.magia.zeon !== null || entry.magia.actTexto) && (
                    <p className="flex flex-wrap gap-x-4 gap-y-0.5">
                      {entry.magia.actTexto && (
                        <span>
                          <strong className="font-semibold">ACT:</strong> {entry.magia.actTexto}
                        </span>
                      )}
                      {entry.magia.zeon !== null && (
                        <span>
                          <strong className="font-semibold">Zeon:</strong>{' '}
                          <span className="tabular-nums">
                            {entry.magia.zeon.toLocaleString('es-ES')}
                          </span>
                        </span>
                      )}
                    </p>
                  )}
                  {entry.magia.proyeccionMagicaTexto && (
                    <p>
                      <strong className="font-semibold">Proyección mágica:</strong>{' '}
                      {entry.magia.proyeccionMagicaTexto}
                    </p>
                  )}
                  {entry.magia.nivelMagiaTexto && (
                    <p>
                      <strong className="font-semibold">Nivel de magia / vía:</strong>{' '}
                      {entry.magia.nivelMagiaTexto}
                    </p>
                  )}
                  {Object.keys(entry.magia.convocatoria).length > 0 && (
                    <p>
                      <strong className="font-semibold">Convocatoria:</strong>{' '}
                      {Object.entries(entry.magia.convocatoria)
                        .map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)} ${v}`)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}

              {/* Poderes Psíquicos */}
              {entry.psiquicos && (
                <div className="space-y-0.5">
                  {(entry.psiquicos.potencialTexto || entry.psiquicos.cvLibresTexto) && (
                    <p className="flex flex-wrap gap-x-4 gap-y-0.5">
                      {entry.psiquicos.potencialTexto && (
                        <span>
                          <strong className="font-semibold">Potencial psíquico:</strong>{' '}
                          {entry.psiquicos.potencialTexto}
                        </span>
                      )}
                      {entry.psiquicos.cvLibresTexto && (
                        <span>
                          <strong className="font-semibold">CV libres:</strong>{' '}
                          {entry.psiquicos.cvLibresTexto}
                        </span>
                      )}
                    </p>
                  )}
                  {entry.psiquicos.proyeccionPsiquicaTexto && (
                    <p>
                      <strong className="font-semibold">Proyección psíquica:</strong>{' '}
                      {entry.psiquicos.proyeccionPsiquicaTexto}
                    </p>
                  )}
                  {entry.psiquicos.disciplinasTexto && (
                    <p>
                      <strong className="font-semibold">Disciplinas:</strong>{' '}
                      {entry.psiquicos.disciplinasTexto}
                    </p>
                  )}
                  {entry.psiquicos.innatosTexto && (
                    <p>
                      <strong className="font-semibold">Poderes innatos:</strong>{' '}
                      {entry.psiquicos.innatosTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Dominios del Ki */}
              {entry.ki && (
                <div className="space-y-0.5">
                  {entry.ki.kiTexto && (
                    <p>
                      <strong className="font-semibold">Puntos de Ki:</strong> {entry.ki.kiTexto}
                    </p>
                  )}
                  {entry.ki.acumulacionesTexto && (
                    <p>
                      <strong className="font-semibold">Acumulaciones:</strong>{' '}
                      {entry.ki.acumulacionesTexto}
                    </p>
                  )}
                  {entry.ki.habilidadesTexto && (
                    <p>
                      <strong className="font-semibold">Habilidades del Ki:</strong>{' '}
                      {entry.ki.habilidadesTexto}
                    </p>
                  )}
                  {entry.ki.tecnicasTexto && (
                    <p>
                      <strong className="font-semibold">Técnicas:</strong> {entry.ki.tecnicasTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Habilidades esenciales, Poderes y Notas naturales */}
              {(entry.habilidadesEsenciales.length > 0 || entry.poderes.length > 0 || entry.especial) && (
                <div className="space-y-0.5">
                  {entry.habilidadesEsenciales.length > 0 && (
                    <p>
                      <strong className="font-semibold">Habilidades esenciales:</strong>{' '}
                      {entry.habilidadesEsenciales.join(', ')}.
                    </p>
                  )}
                  {entry.poderes.length > 0 && (
                    <p>
                      <strong className="font-semibold">Poderes:</strong>{' '}
                      {entry.poderes.join(', ')}.
                    </p>
                  )}
                  {entry.especial && (
                    <p>
                      <strong className="font-semibold">
                        {isCreature ? 'Habilidades naturales' : 'Especial'}:
                      </strong>{' '}
                      {entry.especial}
                    </p>
                  )}
                </div>
              )}

              {/* Atributos físicos 2x2 */}
              {hasPhysicals && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  {entry.tamanoTexto && (
                    <p>
                      <strong className="font-semibold">Tamaño:</strong> {entry.tamanoTexto}
                    </p>
                  )}
                  {entry.regeneracionTexto && (
                    <p>
                      <strong className="font-semibold">Regeneración:</strong>{' '}
                      {entry.regeneracionTexto}
                    </p>
                  )}
                  {entry.movimientoTexto && (
                    <p>
                      <strong className="font-semibold">Tipo de movimiento:</strong>{' '}
                      {entry.movimientoTexto}
                    </p>
                  )}
                  {entry.cansancioTexto && (
                    <p>
                      <strong className="font-semibold">Cansancio:</strong> {entry.cansancioTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Habilidades Secundarias en línea */}
              <p>
                <strong className="font-semibold">Habilidades Secundarias:</strong>{' '}
                {entry.habilidadesSecundarias.length === 0 ? (
                  <span className="italic text-muted">
                    Variables / sin listar en el bloque de referencia.
                  </span>
                ) : (
                  <span className="tabular-nums">{secondaryText}.</span>
                )}
              </p>
            </div>

            {/* Si hay habilidades en la columna derecha, el trasfondo y Modus Operandi van aquí abajo (idéntico al libro) */}
            {hasAbilities && loreContent}
          </div>

          {/* COLUMNA DERECHA: Habilidades y poderes (o trasfondo si no hay habilidades) */}
          {twoColSpread && (
            <div className="min-w-0">
              {hasAbilities ? (
                <div className="space-y-3 font-display text-[13.5px] leading-[1.58] text-foreground/95">
                  {lore!.habilidades.map((hab, i) => (
                    <p key={`${hab.titulo}-${i}`} className="whitespace-pre-line">
                      <strong className="font-semibold text-foreground">{hab.titulo}:</strong>{' '}
                      {hab.texto}
                    </p>
                  ))}
                </div>
              ) : (
                loreContent
              )}
            </div>
          )}
        </div>

        {/* Nota de adaptación */}
        {entry.notaMecanica && (
          <div className="mt-5 flex items-start gap-2 border-t border-border/55 pt-3 text-[11.5px] text-muted">
            <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-foreground/85">Nota de adaptación:</strong>{' '}
              {formatBestiaryNote(entry.notaMecanica)}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
