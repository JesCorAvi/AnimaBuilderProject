import * as React from 'react';
import { Check, List, Lock, Network, Search } from 'lucide-react';
import { KI_TECHNIQUES_DATA, PREREQUISITES_RULES } from '@/data';
import {
  checkKiAbilityEligibility,
  checkNemesisAbilityEligibility,
  type CharacterSheet,
  type ComputedCharacter,
  type EligibilityResult,
} from '@/engine';
import { InteractiveTreeCanvas, type InteractiveTreeCanvasHandle } from '@/ui/primitives/InteractiveTreeCanvas';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Badge, Button, Input } from '@/ui/primitives/ui';

interface TreeNodePos {
  nombre: string;
  costeCM: number;
  descripcionPdf: string;
  depth: number;
  rowIndex: number;
  parent: string | null;
  x: number;
  y: number;
  isSpecialState?: boolean;
}

const NODE_W = 216;
const NODE_H = 30;
const ROW_STEP = 38;
const DEPTH_STEP = 236;
const PAD_X = 18;
const PAD_Y = 18;

function buildOrderedTree(
  variant: 'ki' | 'nemesis',
): { nodes: TreeNodePos[]; edges: Array<{ from: TreeNodePos; to: TreeNodePos }>; width: number; height: number } {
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

  const nodes: TreeNodePos[] = source.map((item, idx) => {
    const parents = parentMap[item.nombre] ?? [];
    return {
      ...item,
      rowIndex: idx,
      parent: parents[0] ?? null,
      x: PAD_X + item.depth * DEPTH_STEP,
      y: PAD_Y + idx * ROW_STEP,
    };
  });

  const byName = new Map(nodes.map((n) => [n.nombre, n]));
  const edges: Array<{ from: TreeNodePos; to: TreeNodePos }> = [];
  for (const n of nodes) {
    if (n.parent) {
      const p = byName.get(n.parent);
      if (p) edges.push({ from: p, to: n });
    }
  }

  const maxDepth = Math.max(...nodes.map((n) => n.depth), 1);
  return {
    nodes,
    edges,
    width: PAD_X * 2 + maxDepth * DEPTH_STEP + NODE_W,
    height: PAD_Y * 2 + nodes.length * ROW_STEP,
  };
}

const KI_TREE = buildOrderedTree('ki');
const NEM_TREE = buildOrderedTree('nemesis');

/**
 * Árbol interactivo en SVG fiel a las columnas de la hoja `Ki` de Ficha Anima v8.7.0.xlsm
 * (`Uso del Ki`: 52 habilidades; `Uso del Némesis`: 19 habilidades + estados `Inhumanidad`/`Zen`).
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
  const tree = variant === 'ki' ? KI_TREE : NEM_TREE;
  const activeSet = React.useMemo(
    () => new Set(variant === 'ki' ? sheet.ki.habilidadesActivas : sheet.ki.nemesisActivas),
    [variant, sheet.ki.habilidadesActivas, sheet.ki.nemesisActivas],
  );

  const canvasRef = React.useRef<InteractiveTreeCanvasHandle>(null);
  const [viewMode, setViewMode] = React.useState<'tree' | 'list'>('tree');
  const [query, setQuery] = React.useState('');
  const [selectedName, setSelectedName] = React.useState<string>(tree.nodes[0]?.nombre ?? '');

  const eligMap = React.useMemo(() => {
    const map = new Map<string, EligibilityResult>();
    for (const n of tree.nodes) {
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
  }, [tree.nodes, variant, sheet, computed, activeSet]);

  const selectedNode = tree.nodes.find((n) => n.nombre === selectedName) ?? tree.nodes[0];
  const selectedElig = selectedNode ? eligMap.get(selectedNode.nombre) : undefined;
  const selectedActive = selectedNode ? activeSet.has(selectedNode.nombre) : false;

  const deferredQuery = React.useDeferredValue(query);
  const q = deferredQuery.trim().toLowerCase();
  const matches = (name: string) => !q || name.toLowerCase().includes(q);

  const accentVar = variant === 'ki' ? 'var(--ki-col)' : 'var(--danger)';
  const accentSoftVar = variant === 'ki' ? 'var(--warning-soft)' : 'var(--danger-soft)';
  const activeCount = tree.nodes.filter((n) => activeSet.has(n.nombre) && !n.isSpecialState).length;
  const totalCount = variant === 'ki' ? KI_TECHNIQUES_DATA.habilidadesKi.length : KI_TECHNIQUES_DATA.habilidadesNemesis.length;

  const handleSearchEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !q) return;
    const hit = tree.nodes.find((n) => n.nombre.toLowerCase().includes(q));
    if (hit) {
      setSelectedName(hit.nombre);
      canvasRef.current?.focusPoint(hit.x + NODE_W / 2, hit.y + NODE_H / 2, 1.0);
    }
  };

  return (
    <div className="space-y-3">
      {/* Cabecera compacta + filtro + modo lista */}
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

        <div className="flex items-center gap-2">
          <div className="relative w-44 sm:w-52">
            <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchEnter}
              placeholder={variant === 'ki' ? 'Buscar habilidad Ki...' : 'Buscar Némesis...'}
              className="h-8 pl-8 text-xs"
            />
          </div>
          <div className="inline-flex rounded-[2px] border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              aria-pressed={viewMode === 'tree'}
              className={`h-6 px-2 rounded-[2px] text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'tree' ? 'bg-primary-soft text-primary font-medium' : 'text-muted hover:text-foreground'
              }`}
              title="Vista Árbol SVG"
            >
              <Network className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Árbol</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`h-6 px-2 rounded-[2px] text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'list' ? 'bg-primary-soft text-primary font-medium' : 'text-muted hover:text-foreground'
              }`}
              title="Vista Lista"
            >
              <List className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Lista</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cuerpo maestro-detalle: Árbol/Lista + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-8 min-w-0">
          {viewMode === 'tree' ? (
            <InteractiveTreeCanvas
              ref={canvasRef}
              width={tree.width}
              height={tree.height}
              fitMode="width"
              ariaLabel={variant === 'ki' ? 'Árbol interactivo de Habilidades del Ki' : 'Árbol interactivo de Némesis'}
              className={variant === 'ki' ? 'h-[480px] sm:h-[600px]' : 'h-[440px] sm:h-[520px]'}
              toolbarLeft={
                <span className="font-title text-[11.5px] font-semibold tracking-[0.04em] text-[var(--band-fg)]">
                  {variant === 'ki' ? 'Uso del Ki (40 CM) — Jerarquía Excel' : 'Uso del Némesis (70 CM) — Jerarquía Excel'}
                </span>
              }
            >
              {/* Líneas ortogonales en SVG (grabado en tinta/bronce) */}
              <svg
                width={tree.width}
                height={tree.height}
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                {tree.edges.map(({ from, to }) => {
                  const fromActive = activeSet.has(from.nombre);
                  const toActive = activeSet.has(to.nombre);
                  const x1 = from.x + 18;
                  const y1 = from.y + NODE_H;
                  const x2 = to.x;
                  const y2 = to.y + NODE_H / 2;
                  const stroke =
                    fromActive && toActive
                      ? accentVar
                      : fromActive
                        ? 'var(--brass)'
                        : 'var(--border-strong-col)';
                  return (
                    <path
                      key={`${from.nombre}->${to.nombre}`}
                      d={`M ${x1} ${y1} L ${x1} ${y2} L ${x2} ${y2}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={fromActive && toActive ? 2.2 : fromActive ? 1.8 : 1.25}
                      strokeDasharray={to.isSpecialState ? '4 3' : undefined}
                      strokeLinejoin="round"
                    />
                  );
                })}
              </svg>

              {/* Nodos clicables — placas secas tipo grabado */}
              {tree.nodes.map((node) => {
                const isActive = activeSet.has(node.nombre);
                const elig = eligMap.get(node.nombre);
                const isAvail = Boolean(elig?.available);
                const isSelected = selectedNode?.nombre === node.nombre;
                const dimmed = Boolean(q && !matches(node.nombre));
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
                    style={{
                      left: node.x,
                      top: node.y,
                      width: NODE_W,
                      height: NODE_H,
                      borderColor: isActive
                        ? accentVar
                        : isSelected
                          ? 'var(--brass)'
                          : isAvail
                            ? 'var(--success)'
                            : 'var(--border-col)',
                      backgroundColor: isActive
                        ? accentSoftVar
                        : isAvail
                          ? 'var(--surface)'
                          : 'var(--surface-elevated)',
                    }}
                    className={`absolute rounded-[2px] border px-2 flex items-center justify-between gap-1.5 text-left text-[11px] cursor-pointer transition-[border-color,background-color] duration-120 ${
                      isSelected ? 'ring-1 ring-brass z-10' : ''
                    } ${dimmed ? 'opacity-25' : ''} ${node.isSpecialState ? 'border-dashed' : ''}`}
                    title={`${node.nombre} (${node.costeCM} CM)`}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      {isActive ? (
                        <Check className="h-3 w-3 shrink-0" style={{ color: accentVar }} aria-hidden="true" />
                      ) : !isAvail ? (
                        <Lock className="h-2.5 w-2.5 shrink-0 text-muted" aria-hidden="true" />
                      ) : null}
                      <span
                        className={`truncate ${
                          isActive ? 'font-semibold text-foreground' : isAvail ? 'font-medium text-foreground' : 'text-foreground/75'
                        }`}
                      >
                        {node.nombre}
                      </span>
                    </span>
                    <span
                      className="shrink-0 font-mono text-[10px] font-semibold px-1 rounded-[1px] bg-background/80 border border-border/70 tabular-nums"
                      style={isActive ? { color: accentVar } : undefined}
                    >
                      {node.costeCM}
                    </span>
                  </button>
                );
              })}
            </InteractiveTreeCanvas>
          ) : (
            <div className="rounded-[3px] border border-border bg-surface divide-y divide-border max-h-[540px] overflow-y-auto">
              {tree.nodes
                .filter((n) => matches(n.nombre))
                .map((node) => {
                  const isActive = activeSet.has(node.nombre);
                  const elig = eligMap.get(node.nombre);
                  const isAvail = Boolean(elig?.available);
                  return (
                    <button
                      key={node.nombre}
                      type="button"
                      onClick={() => setSelectedName(node.nombre)}
                      style={{ paddingLeft: `${12 + node.depth * 18}px` }}
                      className={`content-auto w-full pr-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs cursor-pointer transition-[background-color,color] duration-120 ${
                        selectedNode?.nombre === node.nombre ? 'bg-primary-soft' : 'hover:bg-surface-elevated'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {isActive ? (
                          <Check className="h-3.5 w-3.5 shrink-0" style={{ color: accentVar }} />
                        ) : !isAvail ? (
                          <Lock className="h-3 w-3 shrink-0 text-muted" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                        )}
                        <span className={`truncate ${isActive ? 'font-semibold text-foreground' : 'text-foreground/90'}`}>
                          {node.nombre}
                        </span>
                      </span>
                      <Badge variant={isActive ? (variant === 'ki' ? 'ki' : 'danger') : 'neutral'} className="font-mono">
                        {node.costeCM} CM
                      </Badge>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {/* Inspector lateral */}
        <div className="xl:col-span-4 rounded-[3px] border border-border bg-surface p-4 space-y-3">
          {selectedNode ? (
            <>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-medium text-foreground">{selectedNode.nombre}</h3>
                  <Badge variant={variant === 'ki' ? 'ki' : 'danger'} className="font-mono">
                    {selectedNode.costeCM} CM
                  </Badge>
                </div>
                <div className="text-[11px] text-muted">
                  {selectedNode.parent ? `Rama de: ${selectedNode.parent}` : 'Nodo raíz del árbol'}
                  {selectedNode.isSpecialState ? ' · Estado especial (sin CM directo)' : ''}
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
                    Este nodo refleja la casilla <em>Inhumanidad / Zen</em> de la hoja <code>Ki</code> / <code>Personalización</code>.
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    variant={selectedActive ? 'secondary' : 'default'}
                    disabled={!selectedActive && !selectedElig?.available && !sheet.permitirOmitirRequisitos}
                    onClick={() => onToggle(selectedNode.nombre)}
                  >
                    {selectedActive ? `Quitar ${selectedNode.nombre}` : `Añadir ${selectedNode.nombre} (${selectedNode.costeCM} CM)`}
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-muted">Selecciona un nodo del árbol para ver su detalle.</p>
          )}
        </div>
      </div>
    </div>
  );
}
