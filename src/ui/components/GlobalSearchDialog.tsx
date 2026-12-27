import * as React from 'react';
import {
  BookOpen,
  Brain,
  Flame,
  Search,
  Sparkles,
  Swords,
  Wand2,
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
import { listHomebrewCreatures } from '@/db/charactersDb';
import {
  buildBestiaryCharacterSheet,
  formatCopperPrice,
  type BestiaryEntry,
  type BestiarySectionId,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Input } from '@/ui/primitives/ui';

type SearchKind = 'todo' | 'conjuros' | 'psiquicos' | 'ki' | 'ventajas' | 'equipo' | 'bestiario';

interface GlobalSearchItem {
  id: string;
  kind: Exclude<SearchKind, 'todo'>;
  title: string;
  subtitle: string;
  meta: string;
  detailLines: Array<{ label: string; value: string }>;
  body: string;
  searchKey: string;
  bestiaryEntry?: BestiaryEntry;
}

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

const KIND_META: Record<Exclude<SearchKind, 'todo'>, { label: string; icon: React.ComponentType<{ className?: string }>; badge: 'magic' | 'psychic' | 'ki' | 'primary' | 'neutral' | 'warning' }> = {
  conjuros: { label: 'Conjuro', icon: Wand2, badge: 'magic' },
  psiquicos: { label: 'Psíquico', icon: Brain, badge: 'psychic' },
  ki: { label: 'Técnica Ki', icon: Flame, badge: 'ki' },
  ventajas: { label: 'Vent./Desv.', icon: Sparkles, badge: 'primary' },
  equipo: { label: 'Equipo', icon: Swords, badge: 'neutral' },
  bestiario: { label: 'Bestiario', icon: BookOpen, badge: 'warning' },
};

function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

let staticIndexCache: GlobalSearchItem[] | null = null;
function getStaticIndex(): GlobalSearchItem[] {
  if (staticIndexCache) return staticIndexCache;
  const items: GlobalSearchItem[] = [];

  for (const sp of MAGIC_DATA.conjuros) {
    items.push({
      id: `sp::${sp.via}::${sp.fila}::${sp.nombre}`,
      kind: 'conjuros',
      title: sp.nombre,
      subtitle: `${sp.via} · Nv ${sp.nivel}`,
      meta: `${sp.accion} · ${sp.tipo}`,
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
      searchKey: norm(`${sp.nombre} ${sp.via} ${sp.tipo} ${sp.efecto}`),
    });
  }

  for (const p of PSYCHIC_DATA.poderes) {
    items.push({
      id: `psi::${p.disciplina}::${p.nombre}`,
      kind: 'psiquicos',
      title: p.nombre,
      subtitle: `${p.disciplina} · Nv ${p.nivel}`,
      meta: p.accion || 'Poder',
      detailLines: [
        { label: 'Disciplina / Nivel', value: `${p.disciplina} · Nivel ${p.nivel}` },
        { label: 'Acción / Mantenido', value: `${p.accion || '—'} · ${p.mantenido || '—'}` },
        ...Object.entries(p.efectos)
          .slice(0, 6)
          .map(([k, v]) => ({ label: `Dif. ${k}`, value: String(v) })),
      ],
      body: p.descripcionPdf || 'Sin descripción adicional.',
      searchKey: norm(`${p.nombre} ${p.disciplina} ${p.descripcionPdf ?? ''}`),
    });
  }

  for (const t of PRESET_KI_TECHNIQUES.tecnicas) {
    const kiText = Object.entries(t.kiPorStat)
      .filter(([, v]) => (v ?? 0) > 0)
      .map(([k, v]) => `${k} ${v}`)
      .join(' · ');
    const kiCostLabel = t.kiEstimado !== null ? `${t.kiEstimado} Ki` : (t.kiTexto || 'Ki');
    items.push({
      id: `ki::${t.escuela}::${t.nombre}`,
      kind: 'ki',
      title: t.nombre,
      subtitle: `${t.escuela} · Nv ${t.nivel}`,
      meta: `${t.cm} CM · ${kiCostLabel}`,
      detailLines: [
        { label: 'Escuela', value: t.escuela },
        { label: 'Nivel / CM', value: `Nivel ${t.nivel} · ${t.cm} CM` },
        { label: 'Coste Ki', value: `${kiCostLabel}${kiText ? ` (${kiText})` : ''}` },
      ],
      body: t.descripcion || 'Técnica oficial de dominio del Ki.',
      searchKey: norm(`${t.nombre} ${t.escuela} ${t.descripcion ?? ''}`),
    });
  }

  for (const v of ADVANTAGES_DATA.ventajasYDesventajas) {
    items.push({
      id: `adv::${v.esDesventaja ? 'd' : 'v'}::${v.nombre}`,
      kind: 'ventajas',
      title: v.nombre,
      subtitle: `${v.esDesventaja ? 'Desventaja' : 'Ventaja'} · ${v.tipo}`,
      meta: `${v.coste} PC`,
      detailLines: [
        { label: 'Tipo', value: `${v.esDesventaja ? 'Desventaja' : 'Ventaja'} (${v.tipo})` },
        { label: 'Coste (PC)', value: `${v.coste} PC` },
        { label: 'Sección', value: v.seccion || '—' },
      ],
      body: v.descripcionPdf || '',
      searchKey: norm(`${v.nombre} ${v.tipo} ${v.seccion} ${v.descripcionPdf ?? ''}`),
    });
  }

  for (const l of ADVANTAGES_DATA.legadosDeSangre) {
    items.push({
      id: `leg::${l.nombre}`,
      kind: 'ventajas',
      title: l.nombre,
      subtitle: 'Legado de Sangre',
      meta: `${l.coste ?? 1} PC`,
      detailLines: [
        { label: 'Tipo', value: 'Legado de Sangre' },
        { label: 'Resumen', value: l.resumenEfectos || '—' },
      ],
      body: l.descripcion || '',
      searchKey: norm(`${l.nombre} legado sangre ${l.resumenEfectos ?? ''} ${l.descripcion ?? ''}`),
    });
  }

  for (const w of EQUIPMENT_DATA.armasYEscudos) {
    items.push({
      id: `wp::${w.fila}::${w.nombre}`,
      kind: 'equipo',
      title: w.nombre,
      subtitle: w.tipologia1 || w.categoria || 'Arma',
      meta: `Daño ${w.dano} · Turno ${w.turno}`,
      detailLines: [
        { label: 'Daño / Crítico', value: `${w.dano} (${w.critico1}${w.critico2 !== '-' ? `/${w.critico2}` : ''})` },
        { label: 'Turno / FUE', value: `${w.turno} · FUE req ${w.fueReq}` },
        { label: 'Ent. / Rot.', value: `${w.entereza} / ${w.rotura}` },
      ],
      body: w.especial || '',
      searchKey: norm(`${w.nombre} arma ${w.tipologia1} ${w.categoria} ${w.especial ?? ''}`),
    });
  }

  for (const a of EQUIPMENT_DATA.armaduras) {
    items.push({
      id: `ar::${a.nombre}`,
      kind: 'equipo',
      title: a.nombre,
      subtitle: `Armadura ${a.clase}`,
      meta: `FIL ${a.ta.FIL} · CON ${a.ta.CON}`,
      detailLines: [
        { label: 'Clase / Req.', value: `${a.clase} · Llevar armadura ${a.requerimiento}` },
        { label: 'TA (FIL..ENE)', value: `${a.ta.FIL}/${a.ta.CON}/${a.ta.PEN}/${a.ta.CAL}/${a.ta.ELE}/${a.ta.FRI}/${a.ta.ENE}` },
        { label: 'Pen. nat. / Entereza', value: `${a.penNatural} · ${a.entereza}` },
      ],
      body: '',
      searchKey: norm(`${a.nombre} armadura ${a.clase}`),
    });
  }

  staticIndexCache = items;
  return items;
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

  const [query, setQuery] = React.useState('');
  const [kind, setKind] = React.useState<SearchKind>('todo');
  const [cursor, setCursor] = React.useState(0);
  const [dynamicItems, setDynamicItems] = React.useState<GlobalSearchItem[]>([]);
  const [loadingDynamic, setLoadingDynamic] = React.useState(false);
  const loadedDynamicRef = React.useRef(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setCursor(0);
    setTimeout(() => inputRef.current?.focus(), 20);
    if (loadedDynamicRef.current) return;
    loadedDynamicRef.current = true;
    setLoadingDynamic(true);

    Promise.all([
      Promise.all(ALL_SECTIONS.map((s) => loadBestiarySection(s).catch(() => []))).then((c) => c.flat()),
      listHomebrewCreatures().catch(() => []),
      loadShopCatalog().catch(() => []),
    ])
      .then(([officialBestiary, homebrew, shop]) => {
        const extra: GlobalSearchItem[] = [];
        for (const r of homebrew) {
          const e = r.entry;
          extra.push({
            id: `hb::${e.id}`,
            kind: 'bestiario',
            title: e.nombre,
            subtitle: `Propio · Nv ${e.nivel} · ${e.categoria}`,
            meta: `PV ${e.pv.toLocaleString('es-ES')}`,
            detailLines: [
              { label: 'Clase / Nivel', value: `${e.tipoCriatura} ${e.gnosis || ''} · Nv ${e.nivel}` },
              { label: 'PV / TA', value: `${e.pvTexto || e.pv} · ${e.taTexto || 'Ninguna'}` },
              { label: 'Ataque / Defensa', value: `${e.haTexto || e.ha} / ${e.hdTexto || e.hd || e.hdTipo}` },
            ],
            body: e.notaMecanica || '',
            searchKey: norm(`${e.nombre} propio homebrew ${e.categoria} ${e.tipoCriatura}`),
            bestiaryEntry: e,
          });
        }
        for (const e of officialBestiary) {
          extra.push({
            id: `be::${e.id}`,
            kind: 'bestiario',
            title: e.nombre,
            subtitle: `Nv ${e.nivel} · ${e.categoria}`,
            meta: `PV ${e.pv.toLocaleString('es-ES')}`,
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
            searchKey: norm(`${e.nombre} ${e.subtitulo} ${e.categoria} ${e.tipoCriatura} ${e.poderes.join(' ')}`),
            bestiaryEntry: e,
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
            detailLines: [
              { label: 'Categoría', value: it.categoria },
              { label: 'Precio / Disp.', value: `${formatCopperPrice(it.precioMC)} (${it.disponibilidad})` },
              { label: 'Peso', value: it.peso > 0 ? `${it.peso} kg` : '—' },
            ],
            body: it.resumen || '',
            searchKey: norm(`${it.nombre} ${it.categoria} tienda ${it.resumen ?? ''}`),
          });
        }
        setDynamicItems(extra);
      })
      .finally(() => setLoadingDynamic(false));
  }, [open]);

  const allItems = React.useMemo(
    () => [...getStaticIndex(), ...dynamicItems],
    [dynamicItems],
  );

  const results = React.useMemo(() => {
    const q = norm(query.trim());
    const pool = kind === 'todo' ? allItems : allItems.filter((x) => x.kind === kind);
    if (!q) return pool.slice(0, 40);
    const exactPrefix: GlobalSearchItem[] = [];
    const contains: GlobalSearchItem[] = [];
    for (const item of pool) {
      if (norm(item.title).startsWith(q)) {
        exactPrefix.push(item);
      } else if (item.searchKey.includes(q)) {
        contains.push(item);
      }
      if (exactPrefix.length + contains.length >= 80) break;
    }
    return [...exactPrefix, ...contains].slice(0, 60);
  }, [allItems, kind, query]);

  const safeCursor = Math.min(cursor, Math.max(0, results.length - 1));
  const selected = results[safeCursor] ?? null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && selected?.bestiaryEntry) {
      e.preventDefault();
      setActiveTab('bestiario');
      onClose();
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Buscador global del compendio"
      className="max-w-4xl"
    >
      <div className="space-y-3" onKeyDown={handleKeyDown}>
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
            placeholder="Busca conjuros, poderes psíquicos, técnicas de Ki, ventajas, equipo o bestiario…"
            className="pl-9 h-10 text-sm"
            aria-label="Buscar en todo el compendio"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto sm:flex-wrap pb-0.5">
          {(
            [
              ['todo', 'Todo'],
              ['conjuros', 'Conjuros'],
              ['psiquicos', 'Psíquicos'],
              ['ki', 'Ki'],
              ['ventajas', 'Ventajas'],
              ['equipo', 'Equipo'],
              ['bestiario', 'Bestiario'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setKind(id);
                setCursor(0);
              }}
              className={`min-h-[30px] px-2.5 py-1 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                kind === id
                  ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                  : 'border-border-strong/60 bg-surface text-muted hover:text-foreground'
              }`}
            >
              {lbl}
            </button>
          ))}
          <span className="ml-auto text-[10.5px] text-muted whitespace-nowrap pl-2">
            {loadingDynamic ? 'Cargando bestiario y tienda…' : `${allItems.length} entradas`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[18rem]">
          {/* Lista de resultados */}
          <div className="md:col-span-6 border border-border rounded-[2px] max-h-[min(52vh,26rem)] overflow-y-auto divide-y divide-border/70">
            {results.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted">
                Sin coincidencias para «{query}».
              </p>
            ) : (
              results.map((item, idx) => {
                const km = KIND_META[item.kind];
                const Icon = km.icon;
                const active = idx === safeCursor;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCursor(idx)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs cursor-pointer ${
                      active ? 'bg-primary-soft/85 font-semibold' : 'hover:bg-surface-elevated/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="truncate text-foreground">{item.title}</div>
                        <div className="text-[10.5px] font-normal text-muted truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-muted shrink-0">{item.meta}</span>
                  </button>
                );
              })
            )}
          </div>

          {/* Vista previa */}
          <div className="md:col-span-6 border border-border rounded-[2px] bg-surface-elevated/35 p-3.5 flex flex-col gap-2.5 max-h-[min(52vh,26rem)] overflow-y-auto">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-2 border-b border-border/70 pb-2">
                  <div>
                    <h3 className="font-title text-lg font-semibold text-primary leading-tight">
                      {selected.title}
                    </h3>
                    <p className="text-[11px] text-muted">{selected.subtitle}</p>
                  </div>
                  <Badge variant={KIND_META[selected.kind].badge}>
                    {KIND_META[selected.kind].label}
                  </Badge>
                </div>

                <dl className="grid grid-cols-1 gap-1 text-xs">
                  {selected.detailLines.map((dl) => (
                    <div key={dl.label} className="flex justify-between gap-3 border-b border-border/40 pb-0.5">
                      <dt className="text-muted shrink-0">{dl.label}</dt>
                      <dd className="text-right text-foreground font-medium tabular-nums">{dl.value}</dd>
                    </div>
                  ))}
                </dl>

                {selected.body && (
                  <p className="font-display text-[13px] leading-relaxed text-foreground/95 whitespace-pre-line">
                    {selected.body}
                  </p>
                )}

                {selected.bestiaryEntry && (
                  <div className="mt-auto pt-2 border-t border-border/60 flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      onClick={() => {
                        setActiveTab('bestiario');
                        onClose();
                      }}
                    >
                      Ir al Bestiario
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void createCharacter(buildBestiaryCharacterSheet(selected.bestiaryEntry!), 'principal');
                        onClose();
                      }}
                    >
                      Abrir como ficha
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-muted my-auto text-center">
                Selecciona un resultado para ver su ficha detallada sin perder lo que estás editando.
              </p>
            )}
          </div>
        </div>

        <p className="text-[10.5px] text-muted hidden sm:block">
          Atajos: <kbd className="font-mono border border-border px-1 rounded-[2px]">Ctrl+K</kbd> /{' '}
          <kbd className="font-mono border border-border px-1 rounded-[2px]">⌘K</kbd> abrir ·{' '}
          <kbd className="font-mono border border-border px-1 rounded-[2px]">↑↓</kbd> navegar ·{' '}
          <kbd className="font-mono border border-border px-1 rounded-[2px]">Esc</kbd> cerrar.
        </p>
      </div>
    </ModalDialog>
  );
}
