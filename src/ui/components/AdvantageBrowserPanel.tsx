import * as React from 'react';
import { AlertTriangle, BookOpen, Check, Droplets, Lock, Plus, Search, Trash2 } from 'lucide-react';
import { ADVANTAGES_DATA, type AdvantageItem, type BloodLegacy } from '@/data';
import {
  checkAdvantageEligibility,
  checkBloodLegacyEligibility,
  hasDon,
  hasPsychicAccess,
  type CharacterSheet,
  type ComputedCharacter,
  type EligibilityResult,
} from '@/engine';
import { cn } from '@/lib/utils';
import { formatSourceBook, pluralEs } from '@/ui/lib/formatSource';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { Badge, Button, Input, ToggleSwitch } from '@/ui/primitives/ui';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import { openWikiQuickViewFresh } from '@/ui/lib/wikiBridge';

export type AdvantageBrowserTab = 'ventajas' | 'desventajas';
export type AdvantageSubSection = 'Comunes' | 'Don' | 'Psiquicos' | 'Trasfondo' | 'Legados';
export type DisadvantageSubSection = 'Todas' | 'Comunes' | 'Don' | 'Psiquicos' | 'Trasfondo';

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

interface LegacyDisplayItem extends BloodLegacy {
  isCustom?: boolean;
  costeEfectivo: number;
}

const VENTAJAS_SECTIONS: Array<{ id: AdvantageSubSection; label: string; shortLabel: string }> = [
  { id: 'Comunes', label: 'Comunes', shortLabel: 'Comunes' },
  { id: 'Don', label: 'Con Don', shortLabel: 'Don' },
  { id: 'Psiquicos', label: 'Psíquicas', shortLabel: 'Psíquicas' },
  { id: 'Trasfondo', label: 'Trasfondo', shortLabel: 'Trasfondo' },
  { id: 'Legados', label: 'Legados de Sangre', shortLabel: 'Legados' },
];

const DESVENTAJAS_SECTIONS: Array<{ id: DisadvantageSubSection; label: string }> = [
  { id: 'Todas', label: 'Todas' },
  { id: 'Comunes', label: 'Comunes' },
  { id: 'Don', label: 'Con Don' },
  { id: 'Psiquicos', label: 'Psíquicas' },
  { id: 'Trasfondo', label: 'Trasfondo' },
];

const TIPO_LABELS: Record<string, string> = {
  Comunes: 'Comunes',
  Trasfondo: 'Trasfondo',
  Don: 'Con Don',
  Psiquicos: 'Psíquicas',
};

function getBaseName(nombre: string): string {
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

function formatSource(item: { fuentePdf?: string; paginaPdf?: number } | undefined): string {
  return formatSourceBook(item?.fuentePdf, item?.paginaPdf);
}

function getAdvantageTipoByName(nombre: string): string {
  const def = ADVANTAGES_DATA.ventajasYDesventajas.find(
    (v) => !v.esDesventaja && v.nombre.trim().toLowerCase() === nombre.trim().toLowerCase(),
  );
  return def?.tipo || 'Comunes';
}

export function AdvantageBrowserPanel({
  ventajas,
  desventajas,
  legados,
  pcBase,
  pcVentajas,
  pcLegados,
  pcDesventajas,
  pcLibres,
  onAddVentaja,
  onRemoveVentaja,
  onAddDesventaja,
  onRemoveDesventaja,
  onToggleLegado,
  ajusteLegadosComoNivel,
  onChangeAjusteLegadosComoNivel,
  initialTab = 'ventajas',
  initialSection = 'Comunes',
  sheet,
  computed,
  compact = false,
}: {
  ventajas: string[];
  desventajas: string[];
  legados?: string[];
  pcBase: number;
  pcVentajas: number;
  pcLegados: number;
  pcDesventajas: number;
  pcLibres: number;
  onAddVentaja: (nombre: string) => void;
  onRemoveVentaja: (index: number) => void;
  onAddDesventaja: (nombre: string) => void;
  onRemoveDesventaja: (index: number) => void;
  onToggleLegado?: (nombre: string) => void;
  ajusteLegadosComoNivel?: boolean;
  onChangeAjusteLegadosComoNivel?: (val: boolean) => void;
  initialTab?: AdvantageBrowserTab;
  initialSection?: AdvantageSubSection;
  sheet?: CharacterSheet;
  computed?: ComputedCharacter;
  compact?: boolean;
}) {
  const activeLegados = legados ?? sheet?.legados ?? [];
  const hasLegadosSupport = Boolean(onToggleLegado);
  const effectiveAjusteComoNivel = ajusteLegadosComoNivel ?? sheet?.ajusteLegadosComoNivel ?? true;
  const sinAjusteLegados = Boolean(sheet?.sinAjusteLegados);

  const [mode, setMode] = React.useState<AdvantageBrowserTab>(initialTab);
  const [advSection, setAdvSection] = React.useState<AdvantageSubSection>(
    initialSection === 'Legados' && !hasLegadosSupport ? 'Comunes' : initialSection,
  );
  const [disSection, setDisSection] = React.useState<DisadvantageSubSection>('Todas');
  const [query, setQuery] = React.useState('');
  const [onlyAffordable, setOnlyAffordable] = React.useState(false);
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [costFilter, setCostFilter] = React.useState<'all' | '1' | '2' | '3+'>('all');
  const [selectedGroupKey, setSelectedGroupKey] = React.useState<string | null>(null);
  const [selectedVariantName, setSelectedVariantName] = React.useState<string | null>(null);
  const [selectedLegacyName, setSelectedLegacyName] = React.useState<string | null>(null);

  React.useEffect(() => {
    setMode(initialTab);
  }, [initialTab]);

  React.useEffect(() => {
    setAdvSection(initialSection === 'Legados' && !hasLegadosSupport ? 'Comunes' : initialSection);
  }, [initialSection, hasLegadosSupport]);

  const allowOverride = Boolean(sheet?.permitirOmitirRequisitos);
  const charHasDon = sheet ? hasDon(sheet) : true;
  const charHasPsi = sheet ? hasPsychicAccess(sheet) : true;

  const isLegacyView = mode === 'ventajas' && advSection === 'Legados';

  const getEligibility = React.useCallback(
    (nombre: string): EligibilityResult | null => {
      if (!sheet || !computed) return null;
      return checkAdvantageEligibility(nombre, sheet, computed);
    },
    [sheet, computed],
  );

  const getLegacyEligibility = React.useCallback(
    (nombre: string): EligibilityResult | null => {
      if (!sheet || !computed) return null;
      return checkBloodLegacyEligibility(nombre, sheet, computed);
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

  const allLegacies = React.useMemo<LegacyDisplayItem[]>(() => {
    const noLevelAdj = !effectiveAjusteComoNivel;
    const official: LegacyDisplayItem[] = ADVANTAGES_DATA.legadosDeSangre.map((l) => ({
      ...l,
      costeEfectivo: l.coste + (noLevelAdj && !l.sinRecargoPC ? 1 : 0),
    }));
    const customList = (sheet?.personalizacion?.legadosPers ?? [])
      .filter((c) => c.nombre.trim().length > 0)
      .map<LegacyDisplayItem>((c, idx) => ({
        fila: 264 + idx,
        nombre: c.nombre.trim(),
        coste: c.coste,
        costeEfectivo: c.coste + (noLevelAdj ? 1 : 0),
        descripcion: 'Legado de sangre personalizado (Personalización!V80:AB82).',
        resumenEfectos: 'Legado personalizado definido por el grupo / DJ.',
        poderes: [c.nombre.trim()],
        isCustom: true,
      }));
    return [...official, ...customList];
  }, [effectiveAjusteComoNivel, sheet?.personalizacion?.legadosPers]);

  const advGroups = React.useMemo(() => allGroups.filter((g) => !g.esDesventaja), [allGroups]);
  const disadvGroups = React.useMemo(() => allGroups.filter((g) => g.esDesventaja), [allGroups]);

  // Conteos de seleccionados por sub-apartado (para badges exactos como la ficha Excel)
  const selectedCountsBySection = React.useMemo(() => {
    const counts: Record<AdvantageSubSection, number> = {
      Comunes: 0,
      Don: 0,
      Psiquicos: 0,
      Trasfondo: 0,
      Legados: activeLegados.length,
    };
    for (const v of ventajas) {
      const t = getAdvantageTipoByName(v);
      if (t === 'Don') counts.Don += 1;
      else if (t === 'Psiquicos') counts.Psiquicos += 1;
      else if (t === 'Trasfondo') counts.Trasfondo += 1;
      else counts.Comunes += 1;
    }
    return counts;
  }, [ventajas, activeLegados.length]);

  const visibleVentajasSections = React.useMemo(
    () => (hasLegadosSupport ? VENTAJAS_SECTIONS : VENTAJAS_SECTIONS.filter((s) => s.id !== 'Legados')),
    [hasLegadosSupport],
  );

  React.useEffect(() => {
    setSelectedGroupKey(null);
    setSelectedVariantName(null);
  }, [mode, advSection, disSection]);

  const deferredQuery = React.useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();

  const matchesAdvGroup = React.useCallback(
    (g: AdvantageGroup, q: string) => {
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
    },
    [mode, onlyAffordable, pcLibres, onlyAvailable, sheet, computed, getEligibility, desventajas, ventajas, costFilter],
  );

  const filtered = React.useMemo(() => {
    if (isLegacyView) return [];
    const pool =
      mode === 'ventajas'
        ? advGroups.filter((g) => g.tipo === advSection)
        : disSection === 'Todas'
          ? disadvGroups
          : disadvGroups.filter((g) => g.tipo === disSection);
    return pool.filter((g) => matchesAdvGroup(g, normalizedQuery));
  }, [isLegacyView, mode, advGroups, disadvGroups, advSection, disSection, matchesAdvGroup, normalizedQuery]);

  const filteredLegacies = React.useMemo(() => {
    if (!isLegacyView) return [];
    return allLegacies.filter((l) => {
      if (onlyAffordable && !activeLegados.includes(l.nombre) && l.costeEfectivo > pcLibres) return false;
      if (onlyAvailable && sheet && computed) {
        const el = getLegacyEligibility(l.nombre);
        const already = activeLegados.includes(l.nombre);
        if (!already && el && el.reasons.some((r) => !r.startsWith('PC suficientes'))) return false;
      }
      if (costFilter === '1' && l.costeEfectivo !== 1) return false;
      if (costFilter === '2' && l.costeEfectivo !== 2) return false;
      if (costFilter === '3+' && l.costeEfectivo < 3) return false;
      if (!normalizedQuery) return true;
      return `${l.nombre} ${l.descripcion} ${l.resumenEfectos ?? ''} ${l.descripcionPdf ?? ''} ${(l.poderes ?? []).join(' ')}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [isLegacyView, allLegacies, normalizedQuery, onlyAffordable, onlyAvailable, costFilter, pcLibres, activeLegados, sheet, computed, getLegacyEligibility]);

  // Coincidencias en otros sub-apartados al buscar (mantiene la separación estricta pero facilita saltar al apartado correcto)
  const otherSectionHits = React.useMemo(() => {
    if (!normalizedQuery || mode !== 'ventajas') return [];
    const hits: Array<{ section: AdvantageSubSection; label: string; count: number }> = [];
    for (const sec of visibleVentajasSections) {
      if (sec.id === advSection) continue;
      if (sec.id === 'Legados') {
        const count = allLegacies.filter((l) =>
          `${l.nombre} ${l.descripcion} ${l.resumenEfectos ?? ''} ${(l.poderes ?? []).join(' ')}`
            .toLowerCase()
            .includes(normalizedQuery),
        ).length;
        if (count > 0) hits.push({ section: sec.id, label: sec.label, count });
      } else {
        const count = advGroups
          .filter((g) => g.tipo === sec.id)
          .filter((g) => matchesAdvGroup(g, normalizedQuery)).length;
        if (count > 0) hits.push({ section: sec.id, label: sec.label, count });
      }
    }
    return hits;
  }, [normalizedQuery, mode, visibleVentajasSections, advSection, allLegacies, advGroups, matchesAdvGroup]);

  const selectedGroup = filtered.find((g) => g.key === selectedGroupKey) ?? filtered[0] ?? null;
  const activeVariant =
    selectedGroup?.variants.find((v) => v.nombre === selectedVariantName) ??
    selectedGroup?.variants[0] ??
    null;

  const selectedLegacy =
    filteredLegacies.find((l) => l.nombre === selectedLegacyName) ??
    filteredLegacies[0] ??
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

  // Agrupación visual de "Selección actual" fiel a la ficha (Comunes | Don/Psíquicas | Trasfondo | Legados | Desventajas)
  const selectedVentajasGrouped = React.useMemo(() => {
    const out: Record<'Comunes' | 'DonPsi' | 'Trasfondo', Array<{ name: string; idx: number }>> = {
      Comunes: [],
      DonPsi: [],
      Trasfondo: [],
    };
    ventajas.forEach((v, idx) => {
      const t = getAdvantageTipoByName(v);
      if (t === 'Don' || t === 'Psiquicos') out.DonPsi.push({ name: v, idx });
      else if (t === 'Trasfondo') out.Trasfondo.push({ name: v, idx });
      else out.Comunes.push({ name: v, idx });
    });
    return out;
  }, [ventajas]);

  return (
    <div className="space-y-3">
      {/* Pestañas principales: SOLO Ventajas (incluye Legados y tipos separados) y Desventajas */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-2.5">
        <div role="tablist" aria-label="Tipo de rasgo" className="inline-flex rounded-[3px] bg-surface-elevated p-1 gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'ventajas'}
            onClick={() => setMode('ventajas')}
            className={cn(
              'px-4 py-1.5 rounded-[3px] text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2',
              mode === 'ventajas' ? 'bg-surface text-primary' : 'text-muted hover:text-foreground',
            )}
          >
            <span>Ventajas</span>
            <Badge variant={mode === 'ventajas' ? 'primary' : 'neutral'}>
              {ventajas.length + activeLegados.length}
            </Badge>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'desventajas'}
            onClick={() => setMode('desventajas')}
            className={cn(
              'px-4 py-1.5 rounded-[3px] text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2',
              mode === 'desventajas' ? 'bg-surface text-warning' : 'text-muted hover:text-foreground',
            )}
          >
            <span>Desventajas</span>
            <Badge variant={desventajas.length > 3 ? 'danger' : mode === 'desventajas' ? 'warning' : 'neutral'}>
              {desventajas.length} / 3
            </Badge>
          </button>
        </div>

        {/* Balance de PC compacto */}
        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="text-muted">
            Base <strong>{pcBase}</strong>
            {pcDesventajas > 0 && <span className="text-success"> + Desv. {pcDesventajas}</span>}
            <span className="text-primary"> − Vent. {pcVentajas}</span>
            {pcLegados > 0 && <span className="text-danger"> − Leg. {pcLegados}</span>} =
          </span>
          <Badge variant={pcLibres < 0 ? 'danger' : 'success'} className="text-xs font-bold">
            {pcLibres} PC libres
          </Badge>
        </div>
      </div>

      {/* Sub-apartados internos fieles a `Principal!C35:J53` (cada tipo en su propio apartado) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {mode === 'ventajas' ? (
          visibleVentajasSections.map((sec) => {
            const active = advSection === sec.id;
            const cnt = selectedCountsBySection[sec.id];
            const needsLock =
              (sec.id === 'Don' && !charHasDon) ||
              (sec.id === 'Psiquicos' && !charHasPsi);
            return (
              <button
                key={sec.id}
                type="button"
                aria-pressed={active}
                onClick={() => setAdvSection(sec.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] text-xs font-medium border cursor-pointer transition-colors',
                  active
                    ? sec.id === 'Legados'
                      ? 'border-danger bg-danger-soft text-danger font-semibold'
                      : 'border-primary bg-primary-soft text-primary font-semibold'
                    : 'border-border bg-surface text-muted hover:text-foreground hover:border-border-strong',
                )}
              >
                {sec.id === 'Legados' && <Droplets className="h-3 w-3 shrink-0" aria-hidden="true" />}
                {needsLock && <Lock className="h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />}
                <span>{sec.label}</span>
                {cnt > 0 && (
                  <span className="font-mono text-[10px] px-1 rounded-[2px] bg-surface border border-border/70 text-foreground tabular-nums">
                    {cnt}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          DESVENTAJAS_SECTIONS.map((sec) => {
            const active = disSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDisSection(sec.id)}
                className={cn(
                  'px-3 py-1 rounded-[2px] text-xs font-medium border cursor-pointer transition-colors',
                  active
                    ? 'border-warning bg-surface-elevated text-warning font-semibold'
                    : 'border-border bg-surface text-muted hover:text-foreground hover:border-border-strong',
                )}
              >
                {sec.label}
              </button>
            );
          })
        )}

        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted ml-auto tabular-nums">
          <button
            type="button"
            onClick={() =>
              openWikiQuickViewFresh(
                isLegacyView ? 'legados-de-sangre' : 'ventajas-desventajas-y-legados',
                isLegacyView ? 'Legados de Sangre' : 'Ventajas, Desventajas y Legados',
              )
            }
            className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer"
          >
            Ver guía
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              openWikiQuickViewFresh('ventajas-de-arcana-y-dominus', 'Ventajas de Arcana y Dominus')
            }
            className="text-[10.5px] text-muted hover:text-primary hover:underline cursor-pointer"
          >
            Arc./Dom.
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              openWikiQuickViewFresh('ventajas-pantalla-del-director', 'Ventajas Pantalla del Director')
            }
            className="text-[10.5px] text-muted hover:text-primary hover:underline cursor-pointer"
          >
            Pantalla
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              openWikiQuickViewFresh(
                'liberalizacion-de-puntos-de-creacion',
                'Liberalización de PC',
              )
            }
            className="text-[10.5px] text-muted hover:text-primary hover:underline cursor-pointer"
          >
            PC
          </button>
          <WikiHelpButton
            slug={isLegacyView ? 'legados-de-sangre' : 'ventajas-desventajas-y-legados'}
            label={isLegacyView ? 'Legados de Sangre' : 'Ventajas, Desventajas y Legados'}
          />
          <span>
            {isLegacyView
              ? pluralEs(filteredLegacies.length, 'legado', 'legados')
              : pluralEs(filtered.length, 'rasgo', 'rasgos')}
          </span>
        </span>
      </div>

      {/* Avisos contextuales de apartado (Don, Psíquicas, Legados de Sangre) */}
      {mode === 'ventajas' && advSection === 'Don' && !charHasDon && (
        <div className="flex items-center gap-2 rounded-[3px] border border-border-strong/50 bg-surface-elevated/60 px-3 py-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5 text-danger shrink-0" aria-hidden="true" />
          <span>
            Apartado de <strong className="text-foreground">Ventajas de Don</strong> (Principal!C43:F49): para elegirlas debes adquirir primero la ventaja <strong className="text-foreground">«Don»</strong> en el apartado <em>Comunes</em>.
          </span>
        </div>
      )}
      {mode === 'ventajas' && advSection === 'Psiquicos' && !charHasPsi && (
        <div className="flex items-center gap-2 rounded-[3px] border border-border-strong/50 bg-surface-elevated/60 px-3 py-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5 text-danger shrink-0" aria-hidden="true" />
          <span>
            Apartado de <strong className="text-foreground">Ventajas Psíquicas</strong> (Principal!C43:F49): requiere <strong className="text-foreground">Acceso libre / 1 disciplina psíquica</strong> (en <em>Comunes</em>) o ser Mentalista.
          </span>
        </div>
      )}
      {isLegacyView && (
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 rounded-[3px] border border-border-strong/60 bg-surface-elevated/65 px-3 py-2 text-xs">
          <p className="text-foreground/90 leading-snug">
            <strong className="font-semibold">Legados de Sangre (Principal!G41:J47 · Dominus Exxet pág. 074):</strong>{' '}
            {sinAjusteLegados
              ? 'Ajuste desactivado por regla de campaña (Personalización!L7).'
              : effectiveAjusteComoNivel
                ? 'Adquirir 1 o más Legados aplica +1 Modificador de Nivel (una sola vez). Sin Liberalización de PC (salvo Sangre Latente).'
                : 'Regla opcional (Principal!Y24 = «No»): sin ajuste de nivel; cada Legado cuesta +1 PC adicional (salvo Armas Naturales 2).'}
          </p>
          {onChangeAjusteLegadosComoNivel && !sinAjusteLegados && (
            <div className="shrink-0">
              <ToggleSwitch
                label="+1 Ajuste Nivel (No = +1 PC c/u)"
                checked={effectiveAjusteComoNivel}
                onChange={onChangeAjusteLegadosComoNivel}
              />
            </div>
          )}
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-52">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'desventajas'
                ? 'Buscar desventaja (ej. Endeble, Mala suerte, Exhausto)...'
                : advSection === 'Legados'
                  ? 'Buscar legado (ej. Aeon, Toa, Ran, Orochi, Eterna, Armas Naturales)...'
                  : advSection === 'Trasfondo'
                    ? 'Buscar ventaja de trasfondo (ej. Sangre Antigua, Nobleza, Riqueza)...'
                    : advSection === 'Don'
                      ? 'Buscar ventaja de Don (ej. Zeón, Elan, Magia natural)...'
                      : advSection === 'Psiquicos'
                        ? 'Buscar ventaja psíquica (ej. Potencial, Calibre, Fatiga)...'
                        : 'Buscar ventaja común (ej. Don, Difícil de matar, Ambidestría)...'
            }
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-[3px] border border-border bg-surface p-0.5 text-xs">
          {(['all', '1', '2', '3+'] as const).map((cf) => (
            <button
              key={cf}
              type="button"
              onClick={() => setCostFilter(cf)}
              className={cn(
                'px-2.5 py-1 rounded-[2px] cursor-pointer transition-colors font-medium',
                costFilter === cf ? 'bg-primary-soft text-primary' : 'text-muted hover:text-foreground',
              )}
            >
              {cf === 'all' ? 'Todos' : `${cf} PC`}
            </button>
          ))}
        </div>
        {mode !== 'desventajas' && (
          <button
            type="button"
            onClick={() => setOnlyAffordable((v) => !v)}
            className={cn(
              'px-3 py-1.5 rounded-[3px] border text-xs font-medium cursor-pointer transition-colors',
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
              'px-3 py-1.5 rounded-[3px] border text-xs font-medium cursor-pointer transition-colors',
              onlyAvailable
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-border bg-surface text-muted hover:text-foreground',
            )}
          >
            Solo disponibles
          </button>
        )}
      </div>

      {/* Sugerencias rápidas de coincidencias en otros sub-apartados */}
      {otherSectionHits.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
          <span>También hay coincidencias en:</span>
          {otherSectionHits.map((h) => (
            <button
              key={h.section}
              type="button"
              onClick={() => setAdvSection(h.section)}
              className="px-2 py-0.5 rounded-[2px] border border-border-strong/60 bg-surface hover:border-primary hover:text-primary cursor-pointer font-medium transition-colors"
            >
              {h.label} ({h.count})
            </button>
          ))}
        </div>
      )}

      {/* Layout maestro-detalle en una sola superficie */}
      <div className={cn('grid grid-cols-1 lg:grid-cols-12 rounded-[3px] border border-border bg-surface overflow-hidden', compact ? 'lg:h-[26rem]' : 'lg:h-[30rem]')}>
        {/* Panel izquierdo: Catálogo del apartado actual */}
        <div className="lg:col-span-7 overflow-y-auto max-h-[26rem] lg:max-h-none lg:h-full border-b lg:border-b-0 lg:border-r border-border divide-y divide-border/70">
          {isLegacyView ? (
            filteredLegacies.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted">
                No hay legados de sangre que coincidan con el filtro actual.
              </div>
            ) : (
              filteredLegacies.map((leg) => {
                const isAdded = activeLegados.includes(leg.nombre);
                const isSelected = selectedLegacy?.nombre === leg.nombre;
                const elig = getLegacyEligibility(leg.nombre);
                const hardReasons = elig ? elig.reasons.filter((r) => !r.startsWith('PC suficientes')) : [];
                const locked = Boolean(!isAdded && hardReasons.length > 0);
                const unaffordable = !isAdded && leg.costeEfectivo > pcLibres;

                return (
                  <div
                    key={`${leg.fila}-${leg.nombre}`}
                    className={cn(
                      'content-auto flex items-center justify-between gap-3 px-4 py-2.5 transition-[background-color,color] duration-120',
                      isSelected ? 'bg-primary-soft/70' : 'hover:bg-surface-elevated',
                      (unaffordable || locked) && 'opacity-75',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLegacyName(leg.nombre)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {locked && <Lock className="h-3 w-3 text-danger shrink-0" aria-label="Requisitos pendientes" />}
                        <span className={cn('text-sm font-semibold truncate', isSelected ? 'text-primary' : 'text-foreground')}>
                          {leg.nombre}
                        </span>
                        {leg.isCustom && <Badge variant="neutral">Pers.</Badge>}
                        {isAdded && (
                          <Badge variant="success">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Elegido
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] mt-0.5 line-clamp-2 leading-snug text-muted">
                        {locked && hardReasons[0] ? (
                          <span className="text-danger">{hardReasons[0]}</span>
                        ) : (
                          leg.resumenEfectos || leg.descripcion
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={unaffordable ? 'danger' : 'primary'} className="tabular-nums">
                        -{leg.costeEfectivo} PC
                      </Badge>
                      <Button
                        size="sm"
                        variant={isAdded ? 'secondary' : 'outline'}
                        disabled={locked && !allowOverride}
                        aria-label={`${isAdded ? 'Quitar' : 'Añadir'} ${leg.nombre}`}
                        onClick={() => onToggleLegado?.(leg.nombre)}
                      >
                        {isAdded ? 'Quitar' : <><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Añadir</>}
                      </Button>
                    </div>
                  </div>
                );
              })
            )
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              No hay rasgos en este apartado que coincidan con el filtro actual.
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
              const firstHardReasons = firstElig
                ? firstElig.reasons.filter((r) => !r.startsWith('PC suficientes'))
                : [];
              const firstLocked = Boolean(!isAddedSingle && firstHardReasons.length > 0);
              const unaffordable = !g.esDesventaja && g.minCost > pcLibres && activeCount === 0;

              return (
                <div
                  key={g.key}
                  className={cn(
                    'content-auto flex items-center justify-between gap-3 px-4 py-2.5 transition-[background-color,color] duration-120',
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

        {/* Panel derecho: Selección actual agrupada + Inspector con pie fijo */}
        <div className="lg:col-span-5 flex flex-col min-h-0 lg:h-full divide-y divide-border">
          {/* Selección actual separada por apartados */}
          <div className="bg-surface-elevated/45 p-3 space-y-1.5 shrink-0 max-h-36 overflow-y-auto">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted">
              <span>Selección actual</span>
              <span className={desventajas.length > 3 ? 'text-danger' : 'text-muted'}>
                Desv.: {desventajas.length}/3 · Leg.: {activeLegados.length}
              </span>
            </div>

            {desventajas.length > 3 && (
              <div className="flex items-center gap-1.5 text-[11px] text-danger bg-danger-soft rounded-[3px] px-2 py-1">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Límite oficial recomendado: máximo 3 desventajas.</span>
              </div>
            )}

            {ventajas.length === 0 && desventajas.length === 0 && activeLegados.length === 0 ? (
              <p className="text-xs text-muted">Aún no has seleccionado ventajas, desventajas ni legados.</p>
            ) : (
              <div className="space-y-1 text-[11px]">
                {selectedVentajasGrouped.Comunes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-semibold text-muted mr-0.5">Com.:</span>
                    {selectedVentajasGrouped.Comunes.map(({ name, idx }) => (
                      <Badge key={`vc-${name}-${idx}`} variant="primary" className="gap-1 pr-1 text-[10.5px]">
                        <span className="truncate max-w-36">{name}</span>
                        <button type="button" aria-label={`Quitar ventaja ${name}`} onClick={() => onRemoveVentaja(idx)} className="cursor-pointer hover:text-danger">
                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                {selectedVentajasGrouped.DonPsi.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-semibold text-muted mr-0.5">Don/Psi:</span>
                    {selectedVentajasGrouped.DonPsi.map(({ name, idx }) => (
                      <Badge key={`vd-${name}-${idx}`} variant="primary" className="gap-1 pr-1 text-[10.5px]">
                        <span className="truncate max-w-36">{name}</span>
                        <button type="button" aria-label={`Quitar ventaja ${name}`} onClick={() => onRemoveVentaja(idx)} className="cursor-pointer hover:text-danger">
                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                {selectedVentajasGrouped.Trasfondo.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-semibold text-muted mr-0.5">Trasf.:</span>
                    {selectedVentajasGrouped.Trasfondo.map(({ name, idx }) => (
                      <Badge key={`vt-${name}-${idx}`} variant="neutral" className="gap-1 pr-1 text-[10.5px]">
                        <span className="truncate max-w-36">{name}</span>
                        <button type="button" aria-label={`Quitar ventaja ${name}`} onClick={() => onRemoveVentaja(idx)} className="cursor-pointer hover:text-danger">
                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                {activeLegados.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-semibold text-danger mr-0.5">Leg.:</span>
                    {activeLegados.map((l) => (
                      <Badge key={`leg-${l}`} variant="danger" className="gap-1 pr-1 italic text-[10.5px]">
                        <span className="truncate max-w-36">{l}</span>
                        {onToggleLegado && (
                          <button type="button" aria-label={`Quitar legado ${l}`} onClick={() => onToggleLegado(l)} className="cursor-pointer hover:opacity-70 not-italic">
                            <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        )}
                      </Badge>
                    ))}
                  </div>
                )}
                {desventajas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-semibold text-warning mr-0.5">Desv.:</span>
                    {desventajas.map((d, i) => (
                      <Badge key={`d-${d}-${i}`} variant="warning" className="gap-1 pr-1 text-[10.5px]">
                        <span className="truncate max-w-36">{d}</span>
                        <button type="button" aria-label={`Quitar desventaja ${d}`} onClick={() => onRemoveDesventaja(i)} className="cursor-pointer hover:text-danger">
                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Inspector de detalle con CTA fijo al pie */}
          <div className="flex-1 min-h-0 flex flex-col">
            {isLegacyView ? (
              selectedLegacy ? (
                <>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    <div>
                      <h3 className="anima-entry-title !text-[1.12rem]">
                        {selectedLegacy.nombre}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[12px] pt-1.5">
                        <span>
                          <strong>Coste:</strong>{' '}
                          <span className="tabular-nums font-semibold text-foreground">
                            −{selectedLegacy.costeEfectivo} PC
                          </span>
                          {!effectiveAjusteComoNivel && !selectedLegacy.sinRecargoPC && (
                            <span className="text-[11px] text-muted"> ({selectedLegacy.coste} base +1 sin ajuste Nv)</span>
                          )}
                        </span>
                        {!sinAjusteLegados && effectiveAjusteComoNivel && (
                          <span className="text-danger font-medium">+1 Mod. Nivel (global)</span>
                        )}
                        {formatSource(selectedLegacy) && (
                          <span className="inline-flex items-center gap-1 text-muted italic">
                            <BookOpen className="h-3 w-3" aria-hidden="true" />
                            {formatSource(selectedLegacy)}
                          </span>
                        )}
                      </div>
                    </div>

                    {selectedLegacy.poderes && selectedLegacy.poderes.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-border/70">
                        <div className="text-[11px] font-bold">Poderes otorgados:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedLegacy.poderes.map((pod) => (
                            <Badge key={pod} variant="neutral" className="text-[11px]">
                              {pod}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedLegacy.notaCoste && (
                      <p className="text-[11.5px] italic text-muted border-l-2 border-brass pl-2.5">
                        {selectedLegacy.notaCoste}
                      </p>
                    )}

                    <div className="font-display text-[13.5px] leading-[1.52] text-foreground whitespace-pre-wrap pt-1">
                      {selectedLegacy.descripcionPdf || selectedLegacy.descripcion}
                    </div>

                    {selectedLegacy.tablaOpciones?.map((tbl) => (
                      <div key={tbl.titulo} className="space-y-1 pt-2">
                        <div className="text-[11.5px] font-bold text-foreground">{tbl.titulo}</div>
                        <div className="table-wrapper">
                          <table className="anima-table text-[11px]">
                            <thead>
                              <tr>
                                <th className="!py-1 !text-[10.5px]">{tbl.columnas[0]}</th>
                                <th className="!py-1 !text-[10.5px]">{tbl.columnas[1]}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tbl.filas.map(([c1, c2]) => (
                                <tr key={c1}>
                                  <td className="!py-1 font-medium whitespace-nowrap">{c1}</td>
                                  <td className="!py-1">{c2}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}

                    {(() => {
                      const elig = getLegacyEligibility(selectedLegacy.nombre);
                      if (!elig || elig.checks.length === 0) return null;
                      return (
                        <div className="pt-2 border-t border-border/70 space-y-1">
                          <div className="text-[11px] font-bold">Requisitos:</div>
                          <RequirementBadges checks={elig.checks} compact />
                        </div>
                      );
                    })()}
                  </div>

                  {(() => {
                    const alreadyIn = activeLegados.includes(selectedLegacy.nombre);
                    const elig = getLegacyEligibility(selectedLegacy.nombre);
                    const hardBlocked = Boolean(
                      !alreadyIn &&
                        elig &&
                        elig.reasons.some((r) => !r.startsWith('PC suficientes')) &&
                        !allowOverride,
                    );
                    return (
                      <div className="shrink-0 px-4 py-2.5 border-t border-border bg-surface flex justify-end">
                        <Button
                          size="sm"
                          variant={alreadyIn ? 'secondary' : 'default'}
                          disabled={hardBlocked}
                          onClick={() => onToggleLegado?.(selectedLegacy.nombre)}
                        >
                          {alreadyIn ? `Quitar ${selectedLegacy.nombre}` : `Añadir ${selectedLegacy.nombre}`}
                        </Button>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="text-xs text-muted py-6 text-center px-4">
                  Selecciona un legado de sangre para ver sus poderes, tablas y efectos oficiales.
                </div>
              )
            ) : selectedGroup && activeVariant ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                  <div>
                    <h3 className="anima-entry-title !text-[1.12rem]">
                      {activeVariant.nombre}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[12px] pt-1.5">
                      <span>
                        <strong>Coste:</strong>{' '}
                        <span className={`tabular-nums font-semibold ${activeVariant.esDesventaja ? 'text-warning' : 'text-foreground'}`}>
                          {activeVariant.esDesventaja ? `+${Math.abs(activeVariant.coste)}` : `-${activeVariant.coste}`} PC
                        </span>
                      </span>
                      <span>
                        <strong>Apartado:</strong> {TIPO_LABELS[selectedGroup.tipo] ?? selectedGroup.tipo}
                      </span>
                      {(formatSource(activeVariant) || selectedGroup.sourceLabel) && (
                        <span className="inline-flex items-center gap-1 text-muted italic">
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                          {formatSource(activeVariant) || selectedGroup.sourceLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedGroup.variants.length > 1 && (
                    <div className="space-y-1.5 pt-2 border-t border-border/70">
                      <div className="text-[11px] font-bold">Rango / variante:</div>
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
                                'px-2.5 py-0.5 rounded-[2px] border text-xs cursor-pointer transition-[background-color,border-color,color] duration-120',
                                chosen
                                  ? 'border-primary bg-primary-soft text-primary font-semibold'
                                  : 'border-border bg-surface text-foreground hover:border-border-strong',
                              )}
                            >
                              {label} ({v.esDesventaja ? `+${Math.abs(v.coste)}` : `-${v.coste}`})
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="font-display text-[13.5px] leading-[1.52] text-foreground whitespace-pre-wrap pt-1">
                    <strong className="font-sans font-bold text-[12.5px]">Beneficio / Efecto:</strong>{' '}
                    {activeVariant.descripcionPdf ||
                      selectedGroup.description ||
                      'Este rasgo oficial se aplica directamente en la hoja; consulta el manual para el texto narrativo completo.'}
                  </div>

                  {(() => {
                    const elig = getEligibility(activeVariant.nombre);
                    if (!elig || elig.checks.length === 0) return null;
                    return (
                      <div className="pt-2 border-t border-border/70 space-y-1">
                        <div className="text-[11px] font-bold">Requisitos:</div>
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
                </div>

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
                    <div className="shrink-0 px-4 py-2.5 border-t border-border bg-surface flex justify-end">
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
              <div className="text-xs text-muted py-6 text-center px-4">
                Selecciona una ventaja o desventaja para ver sus detalles, variantes y descripción oficial.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
