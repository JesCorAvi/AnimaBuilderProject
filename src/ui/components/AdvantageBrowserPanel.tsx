import * as React from 'react';
import { AlertTriangle, BookOpen, Check, Lock, Plus, Search, Trash2 } from 'lucide-react';
import { ADVANTAGES_DATA, type AdvantageItem } from '@/data';
import {
  checkAdvantageEligibility,
  type CharacterSheet,
  type ComputedCharacter,
  type EligibilityResult,
} from '@/engine';
import { cn } from '@/lib/utils';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Badge, Button, Input } from '@/ui/primitives/ui';

interface AdvantageGroup {
  key: string;
  baseName: string;
  tipo: string;
  seccion: string;
  esDesventaja: boolean;
  variants: AdvantageItem[];
  minCost: number;
  maxCost: number;
  description: string;
  sourceLabel: string;
}

const TIPO_LABELS: Record<string, string> = {
  Comunes: 'Comunes',
  Trasfondo: 'Trasfondo',
  Don: 'Místicas / Con Don',
  Psiquicos: 'Psíquicas',
};

function getBaseName(nombre: string): string {
  // Agrupar variantes tipo "Difícil de matar (1)" -> "Difícil de matar"
  // y "+1 a característica: AGI" -> "+1 a característica"
  if (nombre.includes(': ')) {
    const [prefix] = nombre.split(': ');
    if (['+1 a característica', 'Apr. innato (2)', 'Apto en una materia'].some((p) => prefix.startsWith(p))) {
      return prefix;
    }
  }
  const paren = /^(.*?)\s*\(([^)]+)\)(.*)$/.exec(nombre);
  if (paren && /^[\d]+$/.test(paren[2].trim())) {
    return paren[1].trim();
  }
  return nombre;
}

function getVariantLabel(item: AdvantageItem, baseName: string): string {
  if (item.nombre === baseName) return 'Estándar';
  if (item.nombre.includes(': ')) {
    return item.nombre.split(': ').slice(1).join(': ');
  }
  const rest = item.nombre.replace(baseName, '').trim();
  return rest || item.nombre;
}

function formatSource(item: AdvantageItem | undefined): string {
  if (!item?.fuentePdf) return '';
  const f = item.fuentePdf;
  let book = 'Manual oficial';
  if (f.includes('core-exxet')) book = 'Core Exxet';
  else if (f.includes('arcana-exxet')) book = 'Arcana Exxet';
  else if (f.includes('Dominus Exxet')) book = 'Dominus Exxet';
  else if (f.includes('prometheus')) book = 'Prometheus Exxet';
  else if (f.includes('Vol_1')) book = 'Complemento Web Vol. 1';
  else if (f.includes('Vol_2')) book = 'Complemento Web Vol. 2';
  else if (f.includes('vol3')) book = 'Complemento Web Vol. 3';
  else if (f.includes('Caminaron')) book = 'Los que Caminaron con Nosotros';
  else if (f.includes('Gaia_Volumen_I')) book = 'Gaia Vol. I';
  else if (f.includes('Gaia_Volumen_II')) book = 'Gaia Vol. II';
  return item.paginaPdf ? `${book} · pág. ${item.paginaPdf}` : book;
}

export function AdvantageBrowserPanel({
  ventajas,
  desventajas,
  pcBase,
  pcVentajas,
  pcLegados,
  pcDesventajas,
  pcLibres,
  onAddVentaja,
  onRemoveVentaja,
  onAddDesventaja,
  onRemoveDesventaja,
  sheet,
  computed,
  compact = false,
}: {
  ventajas: string[];
  desventajas: string[];
  pcBase: number;
  pcVentajas: number;
  pcLegados: number;
  pcDesventajas: number;
  pcLibres: number;
  onAddVentaja: (nombre: string) => void;
  onRemoveVentaja: (index: number) => void;
  onAddDesventaja: (nombre: string) => void;
  onRemoveDesventaja: (index: number) => void;
  sheet?: CharacterSheet;
  computed?: ComputedCharacter;
  compact?: boolean;
}) {
  const [mode, setMode] = React.useState<'ventajas' | 'desventajas'>('ventajas');
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('Todas');
  const [onlyAffordable, setOnlyAffordable] = React.useState(false);
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [costFilter, setCostFilter] = React.useState<'all' | '1' | '2' | '3+'>('all');
  const [selectedGroupKey, setSelectedGroupKey] = React.useState<string | null>(null);
  const [selectedVariantName, setSelectedVariantName] = React.useState<string | null>(null);

  const allowOverride = Boolean(sheet?.permitirOmitirRequisitos);

  const getEligibility = React.useCallback(
    (nombre: string): EligibilityResult | null => {
      if (!sheet || !computed) return null;
      return checkAdvantageEligibility(nombre, sheet, computed);
    },
    [sheet, computed],
  );

  const allGroups = React.useMemo<AdvantageGroup[]>(() => {
    const map = new Map<string, AdvantageGroup>();
    for (const item of ADVANTAGES_DATA.ventajasYDesventajas) {
      const base = getBaseName(item.nombre);
      const key = `${item.esDesventaja ? 'D' : 'V'}|${item.tipo}|${base}`;
      const existing = map.get(key);
      const absCost = Math.abs(item.coste);
      if (existing) {
        existing.variants.push(item);
        existing.minCost = Math.min(existing.minCost, absCost);
        existing.maxCost = Math.max(existing.maxCost, absCost);
        if (!existing.description && item.descripcionPdf) {
          existing.description = item.descripcionPdf;
          existing.sourceLabel = formatSource(item);
        }
      } else {
        map.set(key, {
          key,
          baseName: base,
          tipo: item.tipo || 'Comunes',
          seccion: item.seccion,
          esDesventaja: item.esDesventaja,
          variants: [item],
          minCost: absCost,
          maxCost: absCost,
          description: item.descripcionPdf || '',
          sourceLabel: formatSource(item),
        });
      }
    }
    return Array.from(map.values()).map((g) => ({
      ...g,
      variants: [...g.variants].sort((a, b) => Math.abs(a.coste) - Math.abs(b.coste)),
    }));
  }, []);

  const advCountGroups = React.useMemo(() => allGroups.filter((g) => !g.esDesventaja), [allGroups]);
  const disadvCountGroups = React.useMemo(() => allGroups.filter((g) => g.esDesventaja), [allGroups]);

  const categories = React.useMemo(() => {
    const pool = mode === 'ventajas' ? advCountGroups : disadvCountGroups;
    return ['Todas', ...Array.from(new Set(pool.map((g) => g.tipo)))];
  }, [mode, advCountGroups, disadvCountGroups]);

  React.useEffect(() => {
    setCategory('Todas');
    setSelectedGroupKey(null);
    setSelectedVariantName(null);
  }, [mode]);

  const filtered = React.useMemo(() => {
    const pool = mode === 'ventajas' ? advCountGroups : disadvCountGroups;
    const q = query.trim().toLowerCase();
    return pool.filter((g) => {
      if (category !== 'Todas' && g.tipo !== category) return false;
      if (mode === 'ventajas' && onlyAffordable && g.minCost > pcLibres) return false;
      if (onlyAvailable && sheet && computed) {
        const anyAvail = g.variants.some((v) => {
          const el = getEligibility(v.nombre);
          const already = (v.esDesventaja ? desventajas : ventajas).includes(v.nombre);
          return already || !el || el.available;
        });
        if (!anyAvail) return false;
      }
      if (costFilter === '1' && !g.variants.some((v) => Math.abs(v.coste) === 1)) return false;
      if (costFilter === '2' && !g.variants.some((v) => Math.abs(v.coste) === 2)) return false;
      if (costFilter === '3+' && !g.variants.some((v) => Math.abs(v.coste) >= 3)) return false;
      if (!q) return true;
      return `${g.baseName} ${g.description} ${g.variants.map((v) => v.nombre).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [mode, advCountGroups, disadvCountGroups, query, category, onlyAffordable, onlyAvailable, costFilter, pcLibres, sheet, computed, getEligibility, ventajas, desventajas]);

  const selectedGroup = filtered.find((g) => g.key === selectedGroupKey) ?? filtered[0] ?? null;
  const activeVariant =
    selectedGroup?.variants.find((v) => v.nombre === selectedVariantName) ??
    selectedGroup?.variants[0] ??
    null;

  const isDisLimitReached = desventajas.length >= 3;

  const handleToggleItem = (item: AdvantageItem) => {
    if (item.esDesventaja) {
      const idx = desventajas.indexOf(item.nombre);
      if (idx >= 0) onRemoveDesventaja(idx);
      else onAddDesventaja(item.nombre);
    } else {
      const idx = ventajas.indexOf(item.nombre);
      if (idx >= 0 && !item.nombre.startsWith('+1 a característica')) onRemoveVentaja(idx);
      else onAddVentaja(item.nombre);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub-pestañas prominentes Ventajas / Desventajas */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div role="tablist" aria-label="Tipo de rasgo" className="inline-flex rounded-xl bg-surface-elevated p-1 gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'ventajas'}
            onClick={() => setMode('ventajas')}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2',
              mode === 'ventajas'
                ? 'bg-surface text-primary shadow-sm'
                : 'text-muted hover:text-foreground',
            )}
          >
            <span>Ventajas</span>
            <Badge variant={mode === 'ventajas' ? 'primary' : 'neutral'}>{ventajas.length}</Badge>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'desventajas'}
            onClick={() => setMode('desventajas')}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2',
              mode === 'desventajas'
                ? 'bg-surface text-warning shadow-sm'
                : 'text-muted hover:text-foreground',
            )}
          >
            <span>Desventajas</span>
            <Badge variant={desventajas.length > 3 ? 'danger' : mode === 'desventajas' ? 'warning' : 'neutral'}>
              {desventajas.length} / 3
            </Badge>
          </button>
        </div>

        {/* Balance de PC compacto */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">
            Base <strong>{pcBase}</strong>
            {pcDesventajas > 0 && <span className="text-success"> + Desv. {pcDesventajas}</span>}
            <span className="text-primary"> − Vent. {pcVentajas + pcLegados}</span> =
          </span>
          <Badge variant={pcLibres < 0 ? 'danger' : 'success'} className="text-xs font-bold">
            {pcLibres} PC libres
          </Badge>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-52">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'ventajas'
                  ? 'Buscar ventaja (ej. Don, Difícil de matar, Ambidestría)...'
                  : 'Buscar desventaja (ej. Endeble, Mala suerte, Exhausto)...'
              }
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-0.5 text-xs">
            {(['all', '1', '2', '3+'] as const).map((cf) => (
              <button
                key={cf}
                type="button"
                onClick={() => setCostFilter(cf)}
                className={cn(
                  'px-2.5 py-1 rounded-md cursor-pointer transition-colors font-medium',
                  costFilter === cf ? 'bg-primary-soft text-primary' : 'text-muted hover:text-foreground',
                )}
              >
                {cf === 'all' ? 'Todos' : `${cf} PC`}
              </button>
            ))}
          </div>
          {mode === 'ventajas' && (
            <button
              type="button"
              onClick={() => setOnlyAffordable((v) => !v)}
              className={cn(
                'px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors',
                onlyAffordable
                  ? 'border-success bg-success-soft text-success'
                  : 'border-border bg-surface text-muted hover:text-foreground',
              )}
            >
              Solo asequibles
            </button>
          )}
          {sheet && computed && (
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              aria-pressed={onlyAvailable}
              className={cn(
                'px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors',
                onlyAvailable
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-surface text-muted hover:text-foreground',
              )}
            >
              Solo disponibles
            </button>
          )}
        </div>

        {/* Chips de categoría oficial */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors',
                category === cat
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-surface text-muted hover:text-foreground',
              )}
            >
              {cat === 'Todas' ? 'Todas' : TIPO_LABELS[cat] ?? cat}
            </button>
          ))}
          <span className="text-[11px] text-muted ml-auto tabular-nums">
            {filtered.length} rasgo(s)
          </span>
        </div>
      </div>

      {/* Layout maestro-detalle */}
      <div className={cn('grid grid-cols-1 lg:grid-cols-12 gap-4', compact ? 'min-h-[22rem]' : 'min-h-[26rem]')}>
        {/* Panel izquierdo: Catálogo limpio */}
        <div className="lg:col-span-7 rounded-xl border border-border bg-surface overflow-y-auto max-h-[26rem] divide-y divide-border/70">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              No hay {mode} que coincidan con el filtro actual.
            </div>
          ) : (
            filtered.map((g) => {
              const firstVariant = g.variants[0];
              const isAddedSingle =
                g.variants.length === 1 && firstVariant
                  ? (firstVariant.esDesventaja ? desventajas : ventajas).includes(firstVariant.nombre)
                  : false;
              const isSelected = selectedGroup?.key === g.key;
              const activeCount = g.variants.reduce((acc, v) => {
                const pool = v.esDesventaja ? desventajas : ventajas;
                return acc + pool.filter((x) => x === v.nombre).length;
              }, 0);
              const costLabel =
                g.minCost === g.maxCost
                  ? `${g.esDesventaja ? '+' : '-'}${g.minCost} PC`
                  : `${g.esDesventaja ? '+' : '-'}${g.minCost}..${g.maxCost} PC`;
              const firstElig = firstVariant ? getEligibility(firstVariant.nombre) : null;
              // Bloquear solo incompatibilidades / requisitos (no coste PC para permitir planificar con desventajas)
              const firstHardReasons = firstElig
                ? firstElig.reasons.filter((r) => !r.startsWith('PC suficientes'))
                : [];
              const firstLocked = Boolean(!isAddedSingle && firstHardReasons.length > 0);
              const unaffordable = !g.esDesventaja && g.minCost > pcLibres && activeCount === 0;

              return (
                <div
                  key={g.key}
                  className={cn(
                    'flex items-center justify-between gap-3 px-4 py-2.5 transition-colors',
                    isSelected ? 'bg-primary-soft/70' : 'hover:bg-surface-elevated',
                    (unaffordable || firstLocked) && 'opacity-70',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGroupKey(g.key);
                      setSelectedVariantName(g.variants[0]?.nombre ?? null);
                    }}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {firstLocked && <Lock className="h-3 w-3 text-danger shrink-0" aria-label="Requisitos pendientes" />}
                      <span className={cn('text-sm font-semibold truncate', isSelected ? 'text-primary' : 'text-foreground')}>
                        {g.baseName}
                      </span>
                      {g.variants.length > 1 && (
                        <span className="text-[11px] text-muted">{g.variants.length} opciones</span>
                      )}
                      {activeCount > 0 && (
                        <Badge variant="success">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {activeCount > 1 ? `×${activeCount}` : 'Elegida'}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="text-[11px] text-muted">{TIPO_LABELS[g.tipo] ?? g.tipo}</span>
                      {firstLocked && firstHardReasons[0] ? (
                        <span className="text-[11px] text-danger truncate max-w-xs">
                          · {firstHardReasons[0]}
                        </span>
                      ) : g.description ? (
                        <span className="text-[11px] text-muted/80 truncate max-w-xs">
                          · {g.description.slice(0, 72)}
                        </span>
                      ) : null}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={g.esDesventaja ? 'warning' : unaffordable ? 'danger' : 'primary'}>
                      {costLabel}
                    </Badge>
                    {g.variants.length === 1 && firstVariant ? (
                      <Button
                        size="sm"
                        variant={isAddedSingle ? 'secondary' : 'outline'}
                        disabled={firstLocked && !allowOverride}
                        aria-label={`${isAddedSingle ? 'Quitar' : 'Añadir'} ${firstVariant.nombre}`}
                        onClick={() => handleToggleItem(firstVariant)}
                      >
                        {isAddedSingle ? 'Quitar' : <><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Añadir</>}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedGroupKey(g.key);
                          setSelectedVariantName(g.variants[0]?.nombre ?? null);
                        }}
                      >
                        Elegir →
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Panel derecho: Selección actual + Inspector de detalle */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Selección actual */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted">
              <span>Selección actual</span>
              <span className={desventajas.length > 3 ? 'text-danger' : 'text-muted'}>
                Desv.: {desventajas.length}/3
              </span>
            </div>

            {desventajas.length > 3 && (
              <div className="flex items-center gap-1.5 text-[11px] text-danger bg-danger-soft rounded-lg px-2.5 py-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Límite oficial recomendado: máximo 3 desventajas.</span>
              </div>
            )}

            {ventajas.length === 0 && desventajas.length === 0 ? (
              <p className="text-xs text-muted">Aún no has seleccionado ventajas ni desventajas.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {ventajas.map((v, i) => (
                  <Badge key={`v-${v}-${i}`} variant="primary" className="gap-1 pr-1">
                    <span className="truncate max-w-44">{v}</span>
                    <button
                      type="button"
                      aria-label={`Quitar ventaja ${v}`}
                      onClick={() => onRemoveVentaja(i)}
                      className="cursor-pointer hover:text-danger p-0.5"
                    >
                      <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                    </button>
                  </Badge>
                ))}
                {desventajas.map((d, i) => (
                  <Badge key={`d-${d}-${i}`} variant="warning" className="gap-1 pr-1">
                    <span className="truncate max-w-44">{d}</span>
                    <button
                      type="button"
                      aria-label={`Quitar desventaja ${d}`}
                      onClick={() => onRemoveDesventaja(i)}
                      className="cursor-pointer hover:text-danger p-0.5"
                    >
                      <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Inspector de detalle */}
          <div className="flex-1 rounded-xl border border-border bg-surface p-4 space-y-3 overflow-y-auto max-h-72">
            {selectedGroup && activeVariant ? (
              <>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground leading-tight">
                      {activeVariant.nombre}
                    </h3>
                    <Badge variant={activeVariant.esDesventaja ? 'warning' : 'primary'}>
                      {activeVariant.esDesventaja ? `+${Math.abs(activeVariant.coste)}` : `-${activeVariant.coste}`} PC
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <span>{TIPO_LABELS[selectedGroup.tipo] ?? selectedGroup.tipo}</span>
                    {(formatSource(activeVariant) || selectedGroup.sourceLabel) && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        {formatSource(activeVariant) || selectedGroup.sourceLabel}
                      </span>
                    )}
                  </div>
                </div>

                {/* Selector limpio de variantes/rangos */}
                {selectedGroup.variants.length > 1 && (
                  <div className="space-y-1.5 pt-2 border-t border-border">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Elige rango / variante
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedGroup.variants.map((v) => {
                        const chosen = v.nombre === activeVariant.nombre;
                        const label = getVariantLabel(v, selectedGroup.baseName);
                        return (
                          <button
                            key={`${v.fila}-${v.nombre}`}
                            type="button"
                            onClick={() => setSelectedVariantName(v.nombre)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg border text-xs cursor-pointer transition-colors',
                              chosen
                                ? 'border-primary bg-primary-soft text-primary font-semibold'
                                : 'border-border bg-surface-elevated text-foreground hover:border-border-strong',
                            )}
                          >
                            {label} ({v.esDesventaja ? `+${Math.abs(v.coste)}` : `-${v.coste}`})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-foreground/90 pt-2 border-t border-border">
                  {activeVariant.descripcionPdf ||
                    selectedGroup.description ||
                    'Este rasgo oficial se aplica directamente en la hoja; consulta el manual para el texto narrativo completo.'}
                </p>

                {(() => {
                  const elig = getEligibility(activeVariant.nombre);
                  if (!elig || elig.checks.length === 0) return null;
                  return (
                    <div className="pt-2 border-t border-border space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Requisitos e incompatibilidades
                      </div>
                      <RequirementBadges checks={elig.checks} compact />
                    </div>
                  );
                })()}

                {selectedGroup.esDesventaja && isDisLimitReached && !desventajas.includes(activeVariant.nombre) && (
                  <div className="text-[11px] text-warning flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Ya tienes 3 desventajas elegidas (el reglamento limita a 3).
                  </div>
                )}

                {(() => {
                  const alreadyIn = (activeVariant.esDesventaja ? desventajas : ventajas).includes(activeVariant.nombre);
                  const elig = getEligibility(activeVariant.nombre);
                  const hardBlocked = Boolean(
                    !alreadyIn &&
                      elig &&
                      elig.reasons.some((r) => !r.startsWith('PC suficientes')) &&
                      !allowOverride,
                  );
                  return (
                    <div className="pt-2 flex justify-end">
                      <Button size="sm" disabled={hardBlocked} onClick={() => handleToggleItem(activeVariant)}>
                        {alreadyIn && !activeVariant.nombre.startsWith('+1 a característica')
                          ? `Quitar ${activeVariant.nombre}`
                          : `Añadir ${activeVariant.nombre}`}
                      </Button>
                    </div>
                  );
                })()}
              </>
            ) : (
              <div className="text-xs text-muted py-6 text-center">
                Selecciona una ventaja o desventaja para ver sus detalles, variantes y descripción oficial.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
