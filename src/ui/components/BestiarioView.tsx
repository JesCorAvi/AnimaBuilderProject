import * as React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Copy,
  Download,
  FileSpreadsheet,
  Search,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { loadBestiaryLore, loadBestiarySection } from '@/data/bestiary';
import {
  buildBestiaryCharacterSheet,
  CREATURE_GROUPS,
  exportCharacterJson,
  formatBestiaryNote,
  formatBestiarySubsection,
  getCreatureGroupId,
  getCreatureGroupLabel,
  STAT_KEYS,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type BestiaryLoreMap,
  type BestiarySectionId,
  type BestiaryTopTabId,
  type CreatureGroupId,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import {
  AnimaBand,
  AnimaPlate,
  AnimaRuleHeader,
  DiamondGlyph,
} from '@/ui/primitives/AnimaOrnament';
import { Button, Input } from '@/ui/primitives/ui';

type SortKey = 'nombre' | 'nivel_asc' | 'nivel_desc' | 'gnosis_desc' | 'pv_desc';
type AnimaBookTheme = 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';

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

  const [topTab, setTopTab] = React.useState<BestiaryTopTabId>('criaturas');
  const [groupFilter, setGroupFilter] = React.useState<string>('todas');
  const [entries, setEntries] = React.useState<BestiaryEntry[]>([]);
  const [loreMap, setLoreMap] = React.useState<BestiaryLoreMap | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [query, setQuery] = React.useState('');
  const [subFilter, setSubFilter] = React.useState('Todas');
  const [catFilter, setCatFilter] = React.useState('Todas');
  const [sortBy, setSortBy] = React.useState<SortKey>('nombre');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const [exportBusy, setExportBusy] = React.useState(false);
  const [openingSheet, setOpeningSheet] = React.useState(false);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    entry: BestiaryEntry;
    outcome: XlsmExportOutcome | null;
  } | null>(null);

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
  }, [topMeta]);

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
    if (groupFilter === 'todas') return entries;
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
    () => TOP_TABS.reduce((acc, s) => acc + s.count, 0),
    [],
  );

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
        right={<span className="whitespace-nowrap">{totalCatalogCount} fichas</span>}
      >
        <div className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p className="max-w-3xl leading-relaxed">
            Compendio de criaturas, arquetipos genéricos y fauna organizados por tipo.
            Cada entrada genera una ficha calibrada lista para exportar a{' '}
            <code>.xlsm</code>, <code>JSON</code> o abrir en el editor.
          </p>
        </div>

        {/* Pestañas principales: Criaturas / Arquetipos / Animales */}
        <div
          role="tablist"
          aria-label="Categorías del bestiario"
          className="flex items-end gap-1 overflow-x-auto px-2 pt-1 border-t border-border"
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
                className={`sheet-tab flex items-center gap-1.5 px-4 py-1.5 text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer ${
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
        </div>

        {/* Sub-pestañas temáticas según categoría (Elementales, No Muertos, Demonios, Dragones…) */}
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
          <label className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="whitespace-nowrap">
              {topTab === 'criaturas' ? 'Tipo:' : 'Subsección:'}
            </span>
            <select
              value={subFilter}
              onChange={(e) => setSubFilter(e.target.value)}
              className="h-8 rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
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

        <label className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="whitespace-nowrap">Categoría:</span>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
          >
            <option value="Todas">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="whitespace-nowrap">Orden:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-8 rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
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
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,36%)_1fr] gap-3 items-start">
          {/* Columna izquierda: índice tabular */}
          <div className="anima-plate overflow-hidden lg:sticky lg:top-[56px]">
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
                          onClick={() => setSelectedId(entry.id)}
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
          <div className="min-w-0">
            {activeEntry ? (
              <BestiaryStatCard
                entry={activeEntry}
                lore={loreMap?.[activeEntry.id] ?? null}
                bookTheme={activeBookTheme}
                exportBusy={exportBusy}
                openingSheet={openingSheet}
                onExportXlsm={() => void handleExportXlsm(activeEntry)}
                onExportJson={() => handleExportJson(activeEntry)}
                onOpenAsSheet={() => void handleOpenAsSheet(activeEntry)}
              />
            ) : (
              <div className="anima-plate p-8 text-center text-sm text-muted">
                Selecciona una entrada de la lista para ver sus estadísticas completas.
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
    </div>
  );
}

function BestiaryStatCard({
  entry,
  lore,
  bookTheme,
  exportBusy,
  openingSheet,
  onExportXlsm,
  onExportJson,
  onOpenAsSheet,
}: {
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
  bookTheme: AnimaBookTheme;
  exportBusy: boolean;
  openingSheet: boolean;
  onExportXlsm: () => void;
  onExportJson: () => void;
  onOpenAsSheet: () => void;
}) {
  const isCreature = entry.formatoOrigen === 'completo';
  const groupTag = isCreature ? getCreatureGroupLabel(entry) : formatBestiarySubsection(entry.subseccion);

  return (
    <article className="anima-plate overflow-hidden" data-book={bookTheme}>
      <AnimaBand
        title={entry.nombre}
        book={bookTheme}
        right={
          <span className="tabular-nums opacity-95">
            Nv {entry.nivel} · {groupTag || entry.categoria}
          </span>
        }
      />

      {/* Subtítulo + metadatos + acciones */}
      <div className="px-4 py-3 border-b border-border flex flex-wrap items-start justify-between gap-3 bg-surface/50">
        <div className="min-w-0 space-y-0.5">
          <h2 className="font-display text-2xl font-semibold text-primary leading-tight">
            {entry.nombre}
          </h2>
          <p className="text-xs text-muted italic">
            {[
              isCreature ? getCreatureGroupLabel(entry) : '',
              entry.subtitulo && entry.subtitulo !== entry.nombre && entry.subtitulo !== '1' ? entry.subtitulo : '',
              !isCreature && groupTag && groupTag !== entry.subtitulo ? groupTag : '',
              entry.categoria,
              entry.claseTexto ? `Clase: ${entry.claseTexto}` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <Button size="sm" onClick={onExportXlsm} disabled={exportBusy}>
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            {exportBusy ? 'Exportando…' : 'Exportar .xlsm'}
          </Button>
          <Button size="sm" variant="outline" onClick={onExportJson}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </Button>
          <Button size="sm" variant="outline" onClick={onOpenAsSheet} disabled={openingSheet}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {openingSheet ? 'Creando…' : 'Abrir como ficha'}
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Resumen rápido */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="border border-border rounded-[2px] px-2.5 py-1.5 bg-surface-elevated/40">
            <div className="text-[10px] uppercase tracking-wider text-muted">Puntos de Vida</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-foreground">
              {entry.pvTexto || entry.pv.toLocaleString('es-ES')}
            </div>
          </div>
          <div className="border border-border rounded-[2px] px-2.5 py-1.5 bg-surface-elevated/40">
            <div className="text-[10px] uppercase tracking-wider text-muted">Categoría · Nivel</div>
            <div className="font-semibold text-[12.5px] text-foreground truncate">
              {entry.categoria} · Nv {entry.nivel}
            </div>
          </div>
          <div className="border border-border rounded-[2px] px-2.5 py-1.5 bg-surface-elevated/40">
            <div className="text-[10px] uppercase tracking-wider text-muted">Tipo · Gnosis</div>
            <div className="font-semibold text-[12.5px] text-foreground tabular-nums truncate">
              {entry.tipoCriatura} · Gn {entry.gnosis}
            </div>
          </div>
          <div className="border border-border rounded-[2px] px-2.5 py-1.5 bg-surface-elevated/40">
            <div className="text-[10px] uppercase tracking-wider text-muted">Turno</div>
            <div className="font-mono font-semibold text-sm tabular-nums text-foreground">
              {entry.turnoTexto || (entry.turno !== null ? entry.turno : '—')}
            </div>
          </div>
        </div>

        {/* Características */}
        <div>
          <AnimaRuleHeader title="Características" italic className="mb-1.5" />
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 text-center">
            {STAT_KEYS.map((st) => {
              const val = entry.stats[st];
              return (
                <div
                  key={st}
                  className="border border-border rounded-[2px] py-1.5 px-1 bg-surface-elevated/30"
                >
                  <div className="text-[10px] font-semibold tracking-wider text-primary">{st}</div>
                  <div className="font-mono text-base font-bold tabular-nums text-foreground leading-tight">
                    {val === null ? '—' : val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resistencias */}
        <div>
          <AnimaRuleHeader title="Resistencias" italic className="mb-1.5" />
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {(['RF', 'RE', 'RV', 'RM', 'RP'] as const).map((rk) => (
              <div
                key={rk}
                className="border border-border rounded-[2px] py-1 px-1.5 bg-surface-elevated/30"
              >
                <div className="text-[10px] font-semibold text-muted">{rk}</div>
                <div className="font-mono text-sm font-bold tabular-nums text-foreground">
                  {entry.resistencias[rk]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Combate y atributos físicos */}
        <div>
          <AnimaRuleHeader
            title={
              <span className="inline-flex items-center gap-1.5">
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Combate y Equipo
              </span>
            }
            className="mb-1.5"
          />
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
            <StatRow label="Habilidad de ataque" value={entry.haTexto || (entry.ha !== null ? String(entry.ha) : 'Ninguna')} />
            <StatRow
              label={entry.hdTipo === 'HE' ? 'Habilidad de esquiva' : entry.hdTipo === 'HP' ? 'Habilidad de parada' : 'Habilidad de defensa'}
              value={entry.hdTexto || (entry.hd !== null ? String(entry.hd) : entry.hdTipo || 'Ninguna')}
            />
            <StatRow label="Daño" value={entry.danoTexto || '—'} />
            <StatRow label="Tipo de Armadura (TA)" value={entry.taTexto || 'Ninguna'} />
            {entry.armasTexto && <StatRow label="Armas / Equipo" value={entry.armasTexto} />}
            {(entry.tamanoTexto || entry.regeneracionTexto || entry.movimientoTexto || entry.cansancioTexto) && (
              <>
                {entry.tamanoTexto && <StatRow label="Tamaño" value={entry.tamanoTexto} />}
                {entry.regeneracionTexto && <StatRow label="Regeneración" value={entry.regeneracionTexto} />}
                {entry.movimientoTexto && <StatRow label="Movimiento" value={entry.movimientoTexto} />}
                {entry.cansancioTexto && <StatRow label="Cansancio" value={entry.cansancioTexto} />}
              </>
            )}
          </dl>
        </div>

        {/* Magia / Convocatoria */}
        {entry.magia && (
          <div>
            <AnimaRuleHeader
              title={
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Mística y Convocatoria
                </span>
              }
              book="arcana"
              className="mb-1.5"
            />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              {entry.magia.zeon !== null && (
                <StatRow label="Zeon" value={entry.magia.zeon.toLocaleString('es-ES')} />
              )}
              {entry.magia.actTexto && <StatRow label="ACT" value={entry.magia.actTexto} />}
              {entry.magia.proyeccionMagicaTexto && (
                <StatRow label="Proyección mágica" value={entry.magia.proyeccionMagicaTexto} />
              )}
              {entry.magia.nivelMagiaTexto && (
                <StatRow label="Nivel de magia / vía" value={entry.magia.nivelMagiaTexto} />
              )}
              {Object.keys(entry.magia.convocatoria).length > 0 && (
                <StatRow
                  label="Convocatoria"
                  value={Object.entries(entry.magia.convocatoria)
                    .map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)} ${v}`)
                    .join(' · ')}
                />
              )}
            </dl>
          </div>
        )}

        {/* Psíquicos */}
        {entry.psiquicos && (
          <div>
            <AnimaRuleHeader
              title={
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Poderes Psíquicos
                </span>
              }
              book="psychic"
              className="mb-1.5"
            />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              {entry.psiquicos.potencialTexto && (
                <StatRow label="Potencial psíquico" value={entry.psiquicos.potencialTexto} />
              )}
              {entry.psiquicos.cvLibresTexto && (
                <StatRow label="CV libres" value={entry.psiquicos.cvLibresTexto} />
              )}
              {entry.psiquicos.proyeccionPsiquicaTexto && (
                <StatRow label="Proyección psíquica" value={entry.psiquicos.proyeccionPsiquicaTexto} />
              )}
              {entry.psiquicos.disciplinasTexto && (
                <StatRow label="Disciplinas" value={entry.psiquicos.disciplinasTexto} />
              )}
              {entry.psiquicos.innatosTexto && (
                <StatRow label="Poderes innatos" value={entry.psiquicos.innatosTexto} />
              )}
            </dl>
          </div>
        )}

        {/* Ki */}
        {entry.ki && (
          <div>
            <AnimaRuleHeader
              title={
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  Dominios del Ki
                </span>
              }
              book="dominus"
              className="mb-1.5"
            />
            <dl className="grid grid-cols-1 gap-y-1.5 text-xs">
              {entry.ki.kiTexto && <StatRow label="Puntos de Ki" value={entry.ki.kiTexto} />}
              {entry.ki.acumulacionesTexto && (
                <StatRow label="Acumulaciones" value={entry.ki.acumulacionesTexto} />
              )}
              {entry.ki.habilidadesTexto && (
                <StatRow label="Habilidades del Ki" value={entry.ki.habilidadesTexto} />
              )}
              {entry.ki.tecnicasTexto && <StatRow label="Técnicas" value={entry.ki.tecnicasTexto} />}
            </dl>
          </div>
        )}

        {/* Habilidades esenciales y poderes */}
        {(entry.habilidadesEsenciales.length > 0 ||
          entry.poderes.length > 0 ||
          entry.especial ||
          (lore && lore.habilidades.length > 0)) && (
          <div className="space-y-2.5">
            {entry.habilidadesEsenciales.length > 0 && (
              <div>
                <AnimaRuleHeader title="Habilidades Esenciales" italic className="mb-1.5" />
                <div className="flex flex-wrap gap-1.5">
                  {entry.habilidadesEsenciales.map((h, i) => (
                    <span
                      key={`${h}-${i}`}
                      className="text-[11px] px-2 py-0.5 rounded-[2px] border border-border-strong/60 bg-surface-elevated/60 text-foreground"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {entry.poderes.length > 0 && (
              <div>
                <AnimaRuleHeader title="Poderes" italic className="mb-1.5" />
                <div className="flex flex-wrap gap-1.5">
                  {entry.poderes.map((p, i) => (
                    <span
                      key={`${p}-${i}`}
                      className="text-[11px] px-2 py-0.5 rounded-[2px] border border-brass/50 bg-primary-soft/35 text-foreground"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {entry.especial && (
              <div>
                <AnimaRuleHeader title={isCreature ? 'Habilidades naturales y notas' : 'Especial'} italic className="mb-1" />
                <p className="text-xs text-foreground/90 leading-relaxed">{entry.especial}</p>
              </div>
            )}
            {lore && lore.habilidades.length > 0 && (
              <div>
                <AnimaRuleHeader title="Descripción de Habilidades y Poderes" italic className="mb-1.5" />
                <div className="space-y-2 rounded-[2px] border border-border/70 bg-surface-elevated/30 px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground/95">
                  {lore.habilidades.map((hab, i) => (
                    <p key={`${hab.titulo}-${i}`} className="whitespace-pre-line">
                      <strong className="font-display font-semibold text-primary">
                        {hab.titulo}:
                      </strong>{' '}
                      {hab.texto}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Habilidades secundarias */}
        <div>
          <AnimaRuleHeader
            title={
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Habilidades Secundarias
              </span>
            }
            right={<span className="tabular-nums text-muted">{entry.habilidadesSecundarias.length}</span>}
            className="mb-1.5"
          />
          {entry.habilidadesSecundarias.length === 0 ? (
            <p className="text-xs text-muted italic">Variables / sin listar en el bloque de referencia.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
              {entry.habilidadesSecundarias.map((sk, idx) => (
                <div
                  key={`${sk.nombre}-${idx}`}
                  className="flex items-baseline justify-between gap-1.5 border border-border rounded-[2px] px-2 py-1 text-xs bg-surface-elevated/25"
                >
                  <span className="truncate text-foreground/90" title={sk.nombreOriginal}>
                    {sk.nombre}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground shrink-0">
                    {sk.valor}
                    {sk.nota && (
                      <span className="text-[10px] font-normal text-muted ml-0.5">{sk.nota}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lore y Modus Operandi (solo si la criatura tiene texto) */}
        {lore && (lore.descripcion || lore.modusOperandi) && (
          <div className="space-y-3 pt-1">
            {lore.descripcion && (
              <div>
                <AnimaRuleHeader title="Descripción y Trasfondo" book={bookTheme} className="mb-1.5" />
                <div className="space-y-2 text-[12.5px] leading-relaxed text-foreground/92">
                  {lore.descripcion.split(/\n\n+/).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            )}
            {lore.modusOperandi && (
              <div>
                <AnimaRuleHeader title="Modus Operandi" italic book={bookTheme} className="mb-1.5" />
                <div className="space-y-2 text-[12.5px] leading-relaxed text-foreground/92">
                  {lore.modusOperandi.split(/\n\n+/).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Nota de adaptación */}
        {entry.notaMecanica && (
          <div className="flex items-start gap-2 rounded-[2px] border border-warning/40 bg-surface-elevated/60 px-3 py-2 text-[11.5px] text-foreground/90">
            <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Nota de adaptación:</strong> {formatBestiaryNote(entry.notaMecanica)}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border/50 pb-1 flex flex-col gap-0.5">
      <dt className="text-[10px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="text-foreground/95 leading-snug break-words">{value}</dd>
    </div>
  );
}
