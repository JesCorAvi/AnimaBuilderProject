import * as React from 'react';
import { Check, Lock, Search } from 'lucide-react';
import {
  METAMAGIC_BY_ID,
  METAMAGIC_GRAPH,
  checkMetamagicNodeEligibility,
  countAdv,
  getActiveMetamagicNodeIds,
  type CharacterSheet,
  type ComputedCharacter,
  type MetamagicNodeEntry,
} from '@/engine';
import { METAMAGIC_INFO } from '@/ui/lib/metamagicDescriptions';
import { InteractiveTreeCanvas, type InteractiveTreeCanvasHandle } from '@/ui/primitives/InteractiveTreeCanvas';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Button, Input, ToggleSwitch } from '@/ui/primitives/ui';

// Rejilla exacta de la hoja `Metamagia!C10:AG60` (11 columnas: col 3,6,9,...,33; filas 10..60)
const NODE_W = 136;
const NODE_H = 46;
const COL_STEP = 156;
const ROW_STEP = 13.5;
const PAD_X = 18;
const PAD_Y = 18;
const MIN_COL = 3;
const MIN_ROW = 10;

function nodePos(n: Pick<MetamagicNodeEntry, 'fila' | 'col'>) {
  const cIdx = (n.col - MIN_COL) / 3;
  const x = PAD_X + cIdx * COL_STEP;
  const y = PAD_Y + (n.fila - MIN_ROW) * ROW_STEP;
  return { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 };
}

const CANVAS_W = PAD_X * 2 + 10 * COL_STEP + NODE_W; // 1894
const CANVAS_H = PAD_Y * 2 + (60 - MIN_ROW) * ROW_STEP + NODE_H; // 845

// Precomputar aristas únicas no dirigidas
const UNIQUE_EDGES: Array<{ key: string; a: MetamagicNodeEntry; b: MetamagicNodeEntry }> = [];
{
  const seen = new Set<string>();
  for (const node of METAMAGIC_GRAPH) {
    for (const nbId of node.neighbors) {
      const k = node.nodeId < nbId ? `${node.nodeId}|${nbId}` : `${nbId}|${node.nodeId}`;
      if (seen.has(k)) continue;
      const nb = METAMAGIC_BY_ID.get(nbId);
      if (!nb) continue;
      seen.add(k);
      UNIQUE_EDGES.push({ key: k, a: node, b: nb });
    }
  }
}

// Rectángulo central exacto para "Nivel de Magia [Máx|Usado|Meta]" (col 15..21, fila 32..38 en Excel)
const CENTER_BOX = {
  x: PAD_X + ((15 - MIN_COL) / 3) * COL_STEP + 20,
  y: PAD_Y + (32.5 - MIN_ROW) * ROW_STEP,
  w: 2 * COL_STEP + NODE_W - 40,
  h: 72,
};

/**
 * Árbol SVG completo de Metamagia (Arcana Shephirah) — 68 esferas en las 11 columnas
 * y coordenadas exactas de `Metamagia!C10:AG60` de Ficha Anima v8.7.0.xlsm.
 */
export function MetamagiaTreeSvg({
  sheet,
  computed,
  onToggle,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
  onToggle: (nodeId: string) => void;
}) {
  const { magic } = computed;
  const canvasRef = React.useRef<InteractiveTreeCanvasHandle>(null);
  const [query, setQuery] = React.useState('');
  const [hideLowerLvl, setHideLowerLvl] = React.useState(true); // Metamagia!R6
  const [onlyAvail, setOnlyAvail] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string>('10_9');

  const activeIds = React.useMemo(
    () => getActiveMetamagicNodeIds(sheet.misticos.metamagiaActiva),
    [sheet.misticos.metamagiaActiva],
  );
  const versatilityCount = countAdv(sheet.ventajas, 'Versatilidad metamágica');
  const maxEntryRoots = 1 + versatilityCount;

  const eligMap = React.useMemo(() => {
    const m = new Map<string, ReturnType<typeof checkMetamagicNodeEligibility>>();
    for (const node of METAMAGIC_GRAPH) {
      m.set(node.nodeId, checkMetamagicNodeEligibility(node.nodeId, sheet, computed));
    }
    return m;
  }, [sheet, computed]);

  const selectedNode = METAMAGIC_BY_ID.get(selectedId) ?? METAMAGIC_GRAPH[0];
  const selectedElig = selectedNode ? eligMap.get(selectedNode.nodeId) : undefined;
  const selectedActive = selectedNode ? activeIds.has(selectedNode.nodeId) : false;

  const deferredQuery = React.useDeferredValue(query);
  const q = deferredQuery.trim().toLowerCase();
  const focusSearchHit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const liveQ = e.currentTarget.value.trim().toLowerCase();
    if (e.key !== 'Enter' || !liveQ) return;
    const hit = METAMAGIC_GRAPH.find((n) => n.nombre.toLowerCase().includes(liveQ));
    if (hit) {
      setSelectedId(hit.nodeId);
      const p = nodePos(hit);
      canvasRef.current?.focusPoint(p.cx, p.cy, 0.95);
    }
  };

  return (
    <div className="space-y-3">
      {/* Barra superior: búsqueda, toggles y leyenda */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-52 sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={focusSearchEnter(focusSearchHit)}
              placeholder="Buscar esfera (Enter centra)..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <ToggleSwitch label="Ocultar Nv Inferiores" checked={hideLowerLvl} onChange={setHideLowerLvl} />
          <ToggleSwitch label="Solo alcanzables" checked={onlyAvail} onChange={setOnlyAvail} />
          {versatilityCount > 0 && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-[2px] border border-primary/35 bg-primary-soft text-primary">
              Versatilidad metamágica: {maxEntryRoots} puntos de inicio
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-magic" /> Comprada ({activeIds.size})
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-success bg-success-soft" /> Alcanzable
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-border bg-surface-elevated" /> Bloqueada
          </span>
        </div>
      </div>

      {/* Lienzo + Inspector lateral */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-9 min-w-0">
          <InteractiveTreeCanvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            ariaLabel="Árbol de Metamagia Arcana Shephirah (68 esferas)"
            className="h-[320px] sm:h-[560px]"
            toolbarLeft={
              <span className="font-title text-[11.5px] font-semibold tracking-[0.04em] text-[var(--band-fg)]">
                Arcana Shephirah — 68 esferas (geometría exacta Excel 11 columnas)
              </span>
            }
          >
            {/* Conectores SVG tipo grabado de grimorio (tinta / bronce / rama) */}
            <svg width={CANVAS_W} height={CANVAS_H} className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {UNIQUE_EDGES.map(({ key, a, b }) => {
                const pa = nodePos(a);
                const pb = nodePos(b);
                const aOn = activeIds.has(a.nodeId);
                const bOn = activeIds.has(b.nodeId);
                const reach = aOn || bOn;
                const stroke = aOn && bOn ? 'var(--primary)' : reach ? 'var(--brass)' : 'var(--border-strong-col)';
                const strokeOpacity = aOn && bOn ? 0.95 : reach ? 0.8 : 0.55;
                const d =
                  Math.abs(pa.cx - pb.cx) < 2 || Math.abs(pa.cy - pb.cy) < 2
                    ? `M ${pa.cx} ${pa.cy} L ${pb.cx} ${pb.cy}`
                    : `M ${pa.cx} ${pa.cy} L ${(pa.cx + pb.cx) / 2} ${pa.cy} L ${(pa.cx + pb.cx) / 2} ${pb.cy} L ${pb.cx} ${pb.cy}`;
                return (
                  <path
                    key={key}
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeOpacity={strokeOpacity}
                    strokeWidth={aOn && bOn ? 2.8 : reach ? 1.9 : 1.25}
                    strokeLinejoin="round"
                  />
                );
              })}
            </svg>

            {/* Bloque central de Nivel de Magia — cartucho dorado Arcana Shephirah */}
            <div
              style={{ left: CENTER_BOX.x, top: CENTER_BOX.y, width: CENTER_BOX.w, height: CENTER_BOX.h }}
              className="absolute anima-plate overflow-hidden flex flex-col"
            >
              <div className="anima-band !py-0.5 justify-center" data-book="arcana">
                <span className="font-title text-[10px] font-semibold tracking-[0.06em] text-[var(--band-fg)]">
                  Nivel de Magia
                </span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-border flex-1 items-center text-center text-xs tabular-nums bg-surface">
                <div>
                  <div className="text-[9.5px] text-muted">Máximo</div>
                  <div className="font-bold text-foreground">{magic.nivelMagiaMax}</div>
                </div>
                <div>
                  <div className="text-[9.5px] text-muted">Usado</div>
                  <div className={`font-bold ${magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'text-danger' : 'text-foreground'}`}>
                    {magic.nivelMagiaUsado}
                  </div>
                </div>
                <div>
                  <div className="text-[9.5px] text-muted">Metamagia</div>
                  <div className="font-bold text-magic">{magic.nivelMagiaMetamagia}</div>
                </div>
              </div>
            </div>

            {/* 68 esferas con `data-meta-id` conservado */}
            {METAMAGIC_GRAPH.map((node) => {
              const { x, y } = nodePos(node);
              const isActive = activeIds.has(node.nodeId);
              const elig = eligMap.get(node.nodeId);
              const isAvail = Boolean(elig?.available);
              const isSelected = selectedNode?.nodeId === node.nodeId;
              const matchSearch = !q || node.nombre.toLowerCase().includes(q);
              const dimForAvail = onlyAvail && !isActive && !isAvail;
              const showLvlBadge =
                node.nivelArquetipo !== null &&
                !(hideLowerLvl && computed.dev.nivelTotal >= node.nivelArquetipo);

              const borderCol = isActive
                ? 'var(--magic-col)'
                : isSelected
                  ? 'var(--brass)'
                  : isAvail
                    ? 'var(--success)'
                    : 'var(--border-strong-col)';

              return (
                <button
                  key={node.nodeId}
                  type="button"
                  data-meta-id={node.nodeId}
                  disabled={!isActive && !isAvail && !sheet.permitirOmitirRequisitos}
                  onClick={() => {
                    setSelectedId(node.nodeId);
                    onToggle(node.nodeId);
                  }}
                  onMouseEnter={() => setSelectedId(node.nodeId)}
                  onFocus={() => setSelectedId(node.nodeId)}
                  style={{
                    left: x,
                    top: y,
                    width: NODE_W,
                    height: NODE_H,
                    borderColor: borderCol,
                    boxShadow: isActive ? 'inset 0 0 0 1px var(--brass)' : 'inset 0 0 0 1px var(--inner-frame)',
                  }}
                  className={`absolute rounded-[2px] border px-2 py-1 text-left flex flex-col justify-between transition-[border-color,background-color] duration-120 ${
                    isActive
                      ? 'bg-primary-soft text-foreground'
                      : isAvail
                        ? 'bg-surface hover:bg-success-soft/60 text-foreground cursor-pointer'
                        : 'bg-zebra text-muted cursor-not-allowed'
                  } ${isSelected ? 'ring-1 ring-brass z-10' : ''} ${
                    !matchSearch || dimForAvail ? 'opacity-20' : ''
                  }`}
                  title={`${node.nombre} · ${node.costeNivel} NM${node.nivelArquetipo ? ` · Nv ${node.nivelArquetipo}` : ' · Inicio'}`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-display text-[10.5px] font-semibold leading-tight line-clamp-2 min-w-0 text-foreground">
                      {node.nombre}
                    </span>
                    <span className="shrink-0 font-mono text-[9.5px] font-semibold px-1 rounded-[1px] border border-brass/50 bg-surface text-magic tabular-nums">
                      {node.costeNivel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="inline-flex items-center gap-0.5 text-muted">
                      {isActive ? (
                        <span className="text-magic font-semibold inline-flex items-center gap-0.5">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" /> Activa
                        </span>
                      ) : !isAvail ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" /> Bloq.
                        </span>
                      ) : (
                        <span className="text-success font-medium">
                          {node.isEntry ? 'Entrada' : 'Disponible'}
                        </span>
                      )}
                    </span>
                    {showLvlBadge && (
                      <span
                        className="px-1 rounded-[1px] font-semibold tabular-nums"
                        style={{ backgroundColor: 'var(--band-arcana)', color: 'var(--band-fg)' }}
                      >
                        Nv {node.nivelArquetipo}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </InteractiveTreeCanvas>
        </div>

        {/* Inspector lateral editorial */}
        <div className="xl:col-span-3 anima-plate p-4 space-y-2.5">
          {selectedNode ? (
            <>
              <div>
                <h3 className="anima-entry-title !text-[1.08rem]">{selectedNode.nombre}</h3>
                <div className="flex flex-wrap items-center gap-x-3 text-[12px] pt-1 tabular-nums">
                  <span><strong>Coste:</strong> {selectedNode.costeNivel} NM</span>
                  <span className="text-muted italic">
                    {selectedNode.isEntry ? 'Entrada' : `Nv mín. ${selectedNode.nivelArquetipo}`}
                  </span>
                </div>
              </div>

              {selectedElig && selectedElig.checks.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Requisitos
                  </div>
                  <RequirementBadges checks={selectedElig.checks} />
                </div>
              )}

              {(() => {
                const info = METAMAGIC_INFO[selectedNode.nombre];
                if (!info) return null;
                const count = magic.metamagicEffects.activeCounts[selectedNode.nombre.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')] ?? 0;
                return (
                  <div className="pt-2 border-t border-border space-y-1">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-magic">{info.rama} Archanum</span>
                      {count > 0 && <span className="font-mono text-success font-semibold">×{count} activa{count > 1 ? 's' : ''}</span>}
                    </div>
                    <p className="font-display text-[12.5px] leading-snug text-foreground">
                      {info.resumen}
                    </p>
                  </div>
                );
              })()}

              <div className="pt-2 border-t border-border text-[11px] text-muted">
                <strong className="text-foreground">Conectada con ({selectedNode.neighbors.length}):</strong>{' '}
                {selectedNode.neighbors
                  .map((id) => METAMAGIC_BY_ID.get(id)?.nombre ?? id)
                  .join(', ')}
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  size="sm"
                  className="w-full"
                  variant={selectedActive ? 'secondary' : 'default'}
                  disabled={!selectedActive && !selectedElig?.available && !sheet.permitirOmitirRequisitos}
                  onClick={() => onToggle(selectedNode.nodeId)}
                >
                  {selectedActive ? 'Desactivar esfera' : `Activar esfera (${selectedNode.costeNivel} NM)`}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted">Selecciona una esfera para inspeccionarla.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function focusSearchEnter(fn: (e: React.KeyboardEvent<HTMLInputElement>) => void) {
  return fn;
}
