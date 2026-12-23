import * as React from 'react';
import { ChevronDown, Lock, Search, X } from 'lucide-react';
import type { EligibilityResult, StatBreakdown } from '@/engine';
import { cn } from '@/lib/utils';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Badge, Button, Input } from '@/ui/primitives/ui';

/**
 * Helper hook for native <dialog> light-dismiss & ESC handling.
 */
function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCloseEvt = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', onCloseEvt);

    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
      pressedOutside = false;
    };
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
    }
    return () => {
      dialog.removeEventListener('close', onCloseEvt);
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  return ref;
}

/**
 * Slide-over Drawer lateral derecho para editar bonos especiales, modificadores y ajustes avanzados
 * sin saturar la vista principal de lectura limpia.
 */
export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const ref = useNativeDialog(open, onClose);
  const titleId = React.useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="slide-drawer"
    >
      <div className="flex flex-col h-full">
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-border bg-surface">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-foreground truncate">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Cerrar panel"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">{children}</div>
        <div className="px-6 py-3.5 border-t border-border bg-surface flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => ref.current?.close()}>
            Listo
          </Button>
        </div>
      </div>
    </dialog>
  );
}

/**
 * Tarjeta limpia de estadística (lectura primero, edición opcional al pulsar).
 */
export function StatCard({
  label,
  value,
  sublabel,
  breakdown,
  onClick,
  tone = 'default',
  className,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  breakdown?: StatBreakdown;
  onClick?: () => void;
  tone?: 'default' | 'primary' | 'danger' | 'success' | 'ki' | 'magic' | 'psychic';
  className?: string;
}) {
  const valueTone: Record<typeof tone, string> = {
    default: 'text-foreground',
    primary: 'text-primary',
    danger: 'text-danger',
    success: 'text-success',
    ki: 'text-ki',
    magic: 'text-magic',
    psychic: 'text-psychic',
  };

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-4 card-shadow transition-[border-color,background-color] duration-150 flex flex-col justify-between gap-1',
        onClick && 'hover:border-border-strong',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted truncate">
          {label}
        </span>
        {breakdown && <BreakdownTip title={label} breakdown={breakdown} />}
      </div>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="text-left w-full cursor-pointer rounded active:scale-[0.99] transition-transform duration-120 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div className={cn('text-2xl font-bold tabular-nums leading-tight', valueTone[tone])}>
            {value}
          </div>
          {sublabel && <div className="text-xs text-muted truncate mt-0.5">{sublabel}</div>}
        </button>
      ) : (
        <>
          <div className={cn('text-2xl font-bold tabular-nums leading-tight', valueTone[tone])}>
            {value}
          </div>
          {sublabel && <div className="text-xs text-muted truncate">{sublabel}</div>}
        </>
      )}
    </div>
  );
}

/**
 * Sección plegable respirable con divisor fino y sin cajas anidadas pesadas.
 */
export function CollapsibleSection({
  id,
  title,
  subtitle,
  badge,
  rightSlot,
  defaultOpen = true,
  children,
  className,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <section
      id={id}
      className={cn('rounded-xl border border-border bg-surface card-shadow scroll-anchor', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-2.5 text-left min-w-44 flex-1 cursor-pointer group"
        >
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-150 shrink-0',
              !open && '-rotate-90',
            )}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                {title}
              </h2>
              {badge}
            </div>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
        </button>
        {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
      </div>
      {open && <div className="border-t border-border">{children}</div>}
    </section>
  );
}

/**
 * Barra limpia de sub-pestañas con indicador inferior geométrico.
 */
export function SubTabs<T extends string>({
  items,
  active,
  onChange,
  ariaLabel,
}: {
  items: Array<{ id: T; label: string; count?: number }>;
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1 border-b border-border overflow-x-auto"
    >
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className="sub-tab px-3.5 py-2.5 text-sm font-medium text-muted hover:text-foreground whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className={cn('text-[11px] tabular-nums', selected ? 'text-primary' : 'text-muted/80')}>
                ({item.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface CatalogItem {
  id: string;
  title: string;
  subtitle?: string;
  metaBadge?: string;
  metaVariant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'ki' | 'magic' | 'psychic';
  group?: string;
  description?: string;
  details?: Array<{ label: string; value: string }>;
  isAdded?: boolean;
  actionLabel?: string;
  eligibility?: EligibilityResult;
}

/**
 * Selector maestro-detalle estilo Pathbuilder en modal nativo <dialog>:
 * buscador arriba, filtro opcional, lista limpia a la izquierda y ficha descriptiva a la derecha.
 */
export function CatalogPickerModal({
  open,
  onClose,
  title,
  searchPlaceholder = 'Buscar en el catálogo...',
  items,
  groups,
  showOnlyAvailableToggle = false,
  allowOverride = false,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  searchPlaceholder?: string;
  items: CatalogItem[];
  groups?: string[];
  showOnlyAvailableToggle?: boolean;
  allowOverride?: boolean;
  onPick: (item: CatalogItem) => void;
}) {
  const ref = useNativeDialog(open, onClose);
  const titleId = React.useId();
  const [query, setQuery] = React.useState('');
  const [group, setGroup] = React.useState('Todos');
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setQuery('');
      setGroup('Todos');
      setOnlyAvailable(false);
      setSelectedId(null);
    }
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((it) => {
        if (group !== 'Todos' && it.group !== group) return false;
        if (onlyAvailable && it.eligibility && !it.eligibility.available && !it.isAdded) return false;
        if (!q) return true;
        return `${it.title} ${it.subtitle ?? ''} ${it.group ?? ''} ${it.description ?? ''}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 120);
  }, [items, query, group, onlyAvailable]);

  const selected = filtered.find((f) => f.id === selectedId) ?? filtered[0] ?? null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="modal-dialog"
    >
      <div className="flex flex-col h-[min(86dvh,42rem)]">
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-surface">
          <h1 id={titleId} className="text-base font-semibold text-foreground">
            {title}
          </h1>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Cerrar selector"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Barra de búsqueda y filtro */}
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-3 border-b border-border bg-surface-elevated/50">
          <div className="relative flex-1 min-w-52">
            <Search
              className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9"
              autoFocus
            />
          </div>
          {groups && groups.length > 0 && (
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              aria-label="Filtrar categoría"
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              <option value="Todos">Todos ({items.length})</option>
              {groups.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          )}
          {showOnlyAvailableToggle && (
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              aria-pressed={onlyAvailable}
              className={cn(
                'h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap',
                onlyAvailable
                  ? 'border-success bg-success-soft text-success'
                  : 'border-border bg-surface text-muted hover:text-foreground',
              )}
            >
              Solo disponibles
            </button>
          )}
        </div>

        {/* Panel maestro-detalle */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Lista izquierda */}
          <div className="md:col-span-5 overflow-y-auto border-b md:border-b-0 md:border-r border-border divide-y divide-border/70">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted">Sin resultados para «{query}».</div>
            ) : (
              filtered.map((item) => {
                const isActive = selected?.id === item.id;
                const locked = Boolean(item.eligibility && !item.eligibility.available && !item.isAdded);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      'content-auto w-full text-left px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-[background-color,color] duration-120',
                      isActive ? 'bg-primary-soft' : 'hover:bg-surface-elevated',
                      locked && 'opacity-70',
                    )}
                  >
                    <div className="min-w-0">
                      <div className={cn('text-sm font-medium truncate flex items-center gap-1.5', isActive ? 'text-primary' : 'text-foreground')}>
                        {locked && <Lock className="h-3 w-3 text-danger shrink-0" aria-label="Requisitos pendientes" />}
                        <span className="truncate">{item.title}</span>
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-muted truncate">{item.subtitle}</div>
                      )}
                      {locked && item.eligibility && item.eligibility.reasons[0] && (
                        <div className="text-[11px] text-danger truncate mt-0.5">
                          {item.eligibility.reasons[0]}
                        </div>
                      )}
                    </div>
                    {item.metaBadge && (
                      <Badge variant={item.isAdded ? 'success' : item.metaVariant ?? 'neutral'} className="shrink-0">
                        {item.metaBadge}
                      </Badge>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Detalle derecha */}
          <div className="md:col-span-7 overflow-y-auto p-5 flex flex-col justify-between gap-5">
            {selected ? (
              <>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-foreground">{selected.title}</h2>
                      {selected.metaBadge && (
                        <Badge variant={selected.metaVariant ?? 'primary'}>{selected.metaBadge}</Badge>
                      )}
                    </div>
                    {selected.subtitle && <p className="text-xs text-muted">{selected.subtitle}</p>}
                  </div>

                  {selected.details && selected.details.length > 0 && (
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 py-3 border-y border-border text-xs">
                      {selected.details.map((d) => (
                        <div key={d.label}>
                          <dt className="text-muted">{d.label}</dt>
                          <dd className="font-semibold text-foreground tabular-nums mt-0.5">{d.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {selected.eligibility && selected.eligibility.checks.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Prerrequisitos
                      </div>
                      <RequirementBadges checks={selected.eligibility.checks} />
                    </div>
                  )}

                  <div className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                    {selected.description || 'Sin descripción adicional disponible en los manuales.'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
                  {selected.eligibility && !selected.eligibility.available && !selected.isAdded && (
                    <span className="text-[11px] text-danger">
                      {allowOverride
                        ? 'Requisitos pendientes (omitido por regla de DJ).'
                        : 'Cumple los requisitos o activa la regla de DJ en Validación.'}
                    </span>
                  )}
                  <Button
                    className="ml-auto"
                    variant={selected.isAdded ? 'secondary' : 'default'}
                    disabled={Boolean(selected.eligibility && !selected.eligibility.available && !selected.isAdded && !allowOverride)}
                    onClick={() => onPick(selected)}
                  >
                    {selected.actionLabel ?? (selected.isAdded ? 'Quitar / Toggle' : 'Añadir a la ficha')}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-muted">
                Selecciona un elemento de la lista para ver su detalle.
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
