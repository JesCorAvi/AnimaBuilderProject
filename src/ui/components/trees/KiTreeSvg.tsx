import * as React from 'react';
import { Check, Lock, Search } from 'lucide-react';
import { KI_TECHNIQUES_DATA, PREREQUISITES_RULES } from '@/data';
import {
  checkKiAbilityEligibility,
  checkNemesisAbilityEligibility,
  type CharacterSheet,
  type ComputedCharacter,
  type EligibilityResult,
} from '@/engine';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Badge, Button, Input } from '@/ui/primitives/ui';

interface KiAbilityListItem {
  nombre: string;
  costeCM: number;
  descripcionPdf: string;
  depth: number;
  parent: string | null;
  isSpecialState?: boolean;
}

function buildOrderedList(variant: 'ki' | 'nemesis'): KiAbilityListItem[] {
  const source =
    variant === 'ki'
      ? KI_TECHNIQUES_DATA.habilidadesKi.map((h) => ({
          nombre: h.nombre,
          costeCM: h.costeCM,
          depth: h.profundidad ?? 0,
          descripcionPdf: h.descripcionPdf ?? '',
          isSpecialState: false,
        }))
      : [
          ...KI_TECHNIQUES_DATA.habilidadesNemesis.map((h) => ({
            nombre: h.nombre,
            costeCM: h.costeCM,
            depth: h.profundidad ?? 0,
            descripcionPdf: h.descripcionPdf ?? '',
            isSpecialState: false,
          })),
          {
            nombre: 'Inhumanidad',
            costeCM: 20,
            depth: 1,
            descripcionPdf:
              'Estado de la hoja Ki/Némesis (Ki!C63 / Personalización). Permite ignorar los límites humanos en pruebas y combate; consultar Dominus Exxet.',
            isSpecialState: true,
          },
          {
            nombre: 'Zen',
            costeCM: 40,
            depth: 2,
            descripcionPdf:
              'Estado de la hoja Ki/Némesis (Ki!D64 / Personalización). Requiere Inhumanidad; libera al personaje de los límites naturales de Gaia.',
            isSpecialState: true,
          },
        ];

  const parentMap: Record<string, string[]> =
    variant === 'ki' ? PREREQUISITES_RULES.kiParents : PREREQUISITES_RULES.nemesisParents;

  return source.map((item) => ({
    ...item,
    parent: (parentMap[item.nombre] ?? [])[0] ?? null,
  }));
}

const KI_LIST = buildOrderedList('ki');
const NEM_LIST = buildOrderedList('nemesis');

/**
 * Lista interactiva de Habilidades del Ki (`Uso del Ki`: 52) y del Némesis
 * (`Uso del Némesis`: 19 + estados `Inhumanidad`/`Zen`).
 */
export function KiTreeSvg({
  variant,
  sheet,
  computed,
  onToggle,
}: {
  variant: 'ki' | 'nemesis';
  sheet: CharacterSheet;
  computed: ComputedCharacter;
  onToggle: (name: string) => void;
}) {
  const items = variant === 'ki' ? KI_LIST : NEM_LIST;
  const activeSet = React.useMemo(
    () => new Set(variant === 'ki' ? sheet.ki.habilidadesActivas : sheet.ki.nemesisActivas),
    [variant, sheet.ki.habilidadesActivas, sheet.ki.nemesisActivas],
  );

  const [query, setQuery] = React.useState('');
  const [selectedName, setSelectedName] = React.useState<string>(items[0]?.nombre ?? '');

  const eligMap = React.useMemo(() => {
    const map = new Map<string, EligibilityResult>();
    for (const n of items) {
      if (n.isSpecialState) {
        const parentMet = n.parent === 'Inhumanidad' ? activeSet.has('Inhumanidad') : activeSet.has('Uso del Némesis');
        map.set(n.nombre, {
          available: parentMet,
          checks: [
            {
              label: `Requiere ${n.parent ?? 'Uso del Némesis'}`,
              met: parentMet,
            },
          ],
          reasons: parentMet ? [] : [`Requiere ${n.parent ?? 'Uso del Némesis'}`],
        });
      } else {
        map.set(
          n.nombre,
          variant === 'ki'
            ? checkKiAbilityEligibility(n.nombre, sheet, computed)
            : checkNemesisAbilityEligibility(n.nombre, sheet, computed),
        );
      }
    }
    return map;
  }, [items, variant, sheet, computed, activeSet]);

  const selectedNode = items.find((n) => n.nombre === selectedName) ?? items[0];
  const selectedElig = selectedNode ? eligMap.get(selectedNode.nombre) : undefined;
  const selectedActive = selectedNode ? activeSet.has(selectedNode.nombre) : false;

  const deferredQuery = React.useDeferredValue(query);
  const q = deferredQuery.trim().toLowerCase();
  const visibleItems = items.filter((n) => !q || n.nombre.toLowerCase().includes(q));

  const accentVar = variant === 'ki' ? 'var(--ki-col)' : 'var(--danger)';
  const activeCount = items.filter((n) => activeSet.has(n.nombre) && !n.isSpecialState).length;
  const totalCount =
    variant === 'ki' ? KI_TECHNIQUES_DATA.habilidadesKi.length : KI_TECHNIQUES_DATA.habilidadesNemesis.length;

  const handleSearchEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !q) return;
    if (visibleItems[0]) setSelectedName(visibleItems[0].nombre);
  };

  return (
    <div className="space-y-3">
      {/* Cabecera compacta + leyenda + buscador */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant={variant === 'ki' ? 'ki' : 'danger'}>
            {activeCount} / {totalCount} adquiridas
          </Badge>
          <span className="inline-flex items-center gap-1 text-muted">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: accentVar }} /> Adquirida
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <span className="h-2.5 w-2.5 rounded-sm border border-success bg-success-soft" /> Disponible
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <span className="h-2.5 w-2.5 rounded-sm border border-border bg-surface-elevated" /> Bloqueada
          </span>
        </div>

        <div className="relative w-full sm:w-56">
          <Search
            className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearchEnter}
            placeholder={variant === 'ki' ? 'Buscar habilidad Ki...' : 'Buscar Némesis...'}
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      {/* Cuerpo maestro-detalle: Lista + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-8 min-w-0">
          <div className="rounded-[3px] border border-border bg-surface divide-y divide-border max-h-[560px] overflow-y-auto">
            {visibleItems.length === 0 ? (
              <p className="p-4 text-xs text-muted text-center">Sin habilidades que coincidan con «{query}».</p>
            ) : (
              visibleItems.map((node) => {
                const isActive = activeSet.has(node.nombre);
                const elig = eligMap.get(node.nombre);
                const isAvail = Boolean(elig?.available);
                return (
                  <button
                    key={node.nombre}
                    type="button"
                    data-tree-node={`${variant}:${node.nombre}`}
                    onClick={() => setSelectedName(node.nombre)}
                    onDoubleClick={() => {
                      if (!node.isSpecialState && (isActive || isAvail || sheet.permitirOmitirRequisitos)) {
                        onToggle(node.nombre);
                      }
                    }}
                    style={{ paddingLeft: `${12 + node.depth * 18}px` }}
                    className={`content-auto w-full pr-3 py-2 flex items-center justify-between gap-2 text-left text-xs cursor-pointer transition-[background-color,color] duration-120 ${
                      selectedNode?.nombre === node.nombre ? 'bg-primary-soft' : 'hover:bg-surface-elevated'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {isActive ? (
                        <Check className="h-3.5 w-3.5 shrink-0" style={{ color: accentVar }} aria-hidden="true" />
                      ) : !isAvail ? (
                        <Lock className="h-3 w-3 shrink-0 text-muted" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" aria-hidden="true" />
                      )}
                      <span className={`truncate ${isActive ? 'font-semibold text-foreground' : 'text-foreground/90'}`}>
                        {node.nombre}
                      </span>
                    </span>
                    <Badge
                      variant={isActive ? (variant === 'ki' ? 'ki' : 'danger') : 'neutral'}
                      className="font-mono shrink-0"
                    >
                      {node.costeCM} CM
                    </Badge>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Inspector lateral editorial */}
        <div className="xl:col-span-4 anima-plate p-4 space-y-2.5">
          {selectedNode ? (
            <>
              <div>
                <h3 className="anima-entry-title !text-[1.08rem]">{selectedNode.nombre}</h3>
                <div className="flex flex-wrap items-center gap-x-4 text-[12px] pt-1 tabular-nums">
                  <span>
                    <strong>Coste:</strong> {selectedNode.costeCM} CM
                  </span>
                  <span className="text-muted italic">
                    {selectedNode.parent ? `Rama de ${selectedNode.parent}` : 'Nodo raíz'}
                  </span>
                </div>
              </div>

              {selectedElig && selectedElig.checks.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Prerrequisitos
                  </div>
                  <RequirementBadges checks={selectedElig.checks} />
                </div>
              )}

              <p className="text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap pt-2 border-t border-border max-h-56 overflow-y-auto">
                {selectedNode.descripcionPdf || 'Sin descripción adicional disponible.'}
              </p>

              <div className="pt-2 border-t border-border">
                {selectedNode.isSpecialState ? (
                  <div className="text-[11px] text-muted">
                    Este elemento refleja la casilla <em>Inhumanidad / Zen</em> de la hoja <code>Ki</code> /{' '}
                    <code>Personalización</code>.
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    variant={selectedActive ? 'secondary' : 'default'}
                    disabled={!selectedActive && !selectedElig?.available && !sheet.permitirOmitirRequisitos}
                    onClick={() => onToggle(selectedNode.nombre)}
                  >
                    {selectedActive
                      ? `Quitar ${selectedNode.nombre}`
                      : `Añadir ${selectedNode.nombre} (${selectedNode.costeCM} CM)`}
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-muted">Selecciona una habilidad de la lista para ver su detalle.</p>
          )}
        </div>
      </div>
    </div>
  );
}
