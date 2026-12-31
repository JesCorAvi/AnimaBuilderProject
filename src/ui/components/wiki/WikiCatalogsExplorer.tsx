import * as React from 'react';
import {
  BookOpen,
  Brain,
  Database,
  Flame,
  Search,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wand2,
} from 'lucide-react';
import {
  ADVANTAGES_DATA,
  CATEGORIES_DATA,
  COMBAT_ARTS_DATA,
  ELAN_DATA,
  EQUIPMENT_DATA,
  MAGIC_DATA,
  PRESET_KI_TECHNIQUES,
  PSYCHIC_DATA,
  RACES,
  SHEELE_DATA,
} from '@/data';
import { useCharacterStore } from '@/store/useCharacterStore';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { Button, Input } from '@/ui/primitives/ui';
import { WikiCatalogEmbed } from './WikiCatalogEmbed';
import type { WikiCatalogEmbedType } from '@/wiki/schemas';

export interface WikiLiveCatalogDef {
  id: string;
  label: string;
  embedType: WikiCatalogEmbedType;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  bookTheme: 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';
  description: string;
  defaultFilter?: string;
}

export const WIKI_LIVE_CATALOGS: WikiLiveCatalogDef[] = [
  {
    id: 'conjuros',
    label: 'Conjuros',
    embedType: 'spells-by-via',
    count: MAGIC_DATA.conjuros.length,
    icon: Wand2,
    bookTheme: 'arcana',
    description: 'Conjuros de las 11 vías principales, sub-vías y Libre Acceso.',
  },
  {
    id: 'invocaciones',
    label: 'Invocaciones',
    embedType: 'magic-invocations',
    count: MAGIC_DATA.invocaciones.filter((i) => i.categoria !== 'INVOCACIONES PERSONALIZADAS').length,
    icon: Sparkles,
    bookTheme: 'arcana',
    description: 'Arcanos, Grandes Bestias y Encarnaciones oficiales.',
  },
  {
    id: 'psiquicos',
    label: 'Poderes Psíquicos',
    embedType: 'psychic-powers',
    count: PSYCHIC_DATA.poderes.length,
    icon: Brain,
    bookTheme: 'psychic',
    description: 'Poderes de las 13 disciplinas psíquicas y poderes matriciales.',
  },
  {
    id: 'ki',
    label: 'Técnicas de Ki',
    embedType: 'ki-schools',
    count: PRESET_KI_TECHNIQUES.tecnicas.length,
    icon: Flame,
    bookTheme: 'dominus',
    description: 'Técnicas oficiales predeterminadas en 22 escuelas.',
  },
  {
    id: 'artes-marciales',
    label: 'Artes Marciales',
    embedType: 'martial-arts',
    count: COMBAT_ARTS_DATA.artesMarciales.length,
    icon: Swords,
    bookTheme: 'dominus',
    description: 'Estilos básicos y avanzados con grados, requisitos y daño.',
  },
  {
    id: 'ars-magnus',
    label: 'Ars Magnus',
    embedType: 'ars-magnus',
    count: COMBAT_ARTS_DATA.arsMagnus.filter((m) => m.categoria !== 'ARS MAGNUS PERSONALIZADOS').length,
    icon: Shield,
    bookTheme: 'dominus',
    description: 'Ars Magnus menores, mayores y Armas Imposibles.',
  },
  {
    id: 'ventajas',
    label: 'Ventajas y Legados',
    embedType: 'advantages',
    count: ADVANTAGES_DATA.ventajasYDesventajas.length + ADVANTAGES_DATA.legadosDeSangre.length,
    icon: Sparkles,
    bookTheme: 'core',
    description: 'Ventajas, desventajas y los 27 Legados de Sangre.',
  },
  {
    id: 'armas',
    label: 'Armas y Escudos',
    embedType: 'weapons',
    count: EQUIPMENT_DATA.armasYEscudos.length,
    icon: Swords,
    bookTheme: 'core',
    description: 'Catálogo completo de armas, escudos, daño, turno y rotura.',
  },
  {
    id: 'armaduras',
    label: 'Armaduras y Yelmos',
    embedType: 'armors',
    count: EQUIPMENT_DATA.armaduras.length,
    icon: Shield,
    bookTheme: 'core',
    description: 'Tipos de armadura (TA), penalizador natural y requerimientos.',
  },
  {
    id: 'razas',
    label: 'Razas y Nephilim',
    embedType: 'races',
    count: RACES.length,
    icon: Users,
    bookTheme: 'elan',
    description: 'Humanos, Nephilim y razas jugables con ajuste de nivel y Natura.',
  },
  {
    id: 'categorias',
    label: 'Categorías',
    embedType: 'categories',
    count: CATEGORIES_DATA.categorias.length,
    icon: Database,
    bookTheme: 'core',
    description: 'Las 22 categorías y arquetipos oficiales.',
  },
  {
    id: 'elan',
    label: 'Elan (Deidades)',
    embedType: 'elan-deities',
    count: ELAN_DATA.deidades.filter((d) => d.nombre !== 'Elan Personalizado' && d.nombre !== '0').length,
    icon: Sparkles,
    bookTheme: 'elan',
    description: 'Beryls y Shajads oficiales y número de dones.',
  },
  {
    id: 'sheele',
    label: 'Sheele',
    embedType: 'sheele-types',
    count: SHEELE_DATA.tipos.length,
    icon: Wand2,
    bookTheme: 'arcana',
    description: 'Los 8 tipos de Sheele y sus atributos base.',
  },
  {
    id: 'bestiario',
    label: 'Bestiario (Índice)',
    embedType: 'bestiary-group',
    count: 364,
    icon: BookOpen,
    bookTheme: 'elan',
    description: 'Las 8 secciones oficiales (carga diferida sin seres_lore.json).',
  },
];

export const WIKI_TOTAL_CATALOG_ENTRIES = WIKI_LIVE_CATALOGS.reduce((sum, c) => sum + c.count, 0);

/**
 * Explorador integrado de los catálogos vivos de `src/data/` dentro del ámbito `Catálogos`
 * de `WikiView`, sin duplicar JSONs.
 */
export function WikiCatalogsExplorer() {
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const activeId = useCharacterStore((s) => s.activeId);
  const [selectedId, setSelectedId] = React.useState<string>('conjuros');
  const [filterText, setFilterText] = React.useState<string>('');
  const [limit, setLimit] = React.useState<number>(60);

  const active = WIKI_LIVE_CATALOGS.find((c) => c.id === selectedId) ?? WIKI_LIVE_CATALOGS[0];

  const appTarget = React.useMemo<{ label: string; tab: 'bestiario' | 'misticos' | 'psiquicos' | 'ki' | 'combate' | 'principal' | 'elan' } | null>(() => {
    if (active.id === 'bestiario') return { label: 'Abrir Bestiario completo', tab: 'bestiario' };
    if (!activeId) return null;
    switch (active.id) {
      case 'conjuros':
      case 'invocaciones':
      case 'sheele':
        return { label: 'Abrir en Místicos', tab: 'misticos' };
      case 'psiquicos':
        return { label: 'Abrir en Psíquicos', tab: 'psiquicos' };
      case 'ki':
        return { label: 'Abrir en Ki', tab: 'ki' };
      case 'artes-marciales':
      case 'ars-magnus':
      case 'armas':
      case 'armaduras':
        return { label: 'Abrir en Combate', tab: 'combate' };
      case 'ventajas':
      case 'razas':
      case 'categorias':
        return { label: 'Abrir en Principal', tab: 'principal' };
      case 'elan':
        return { label: 'Abrir en Elan', tab: 'elan' };
      default:
        return null;
    }
  }, [active.id, activeId]);

  return (
    <div className="space-y-3" data-book={active.bookTheme}>
      {/* Selector de catálogos vivos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {WIKI_LIVE_CATALOGS.map((cat) => {
          const Icon = cat.icon;
          const isSelected = cat.id === selectedId;
          return (
            <button
              key={cat.id}
              type="button"
              data-book={cat.bookTheme}
              onClick={() => {
                setSelectedId(cat.id);
                setFilterText(cat.defaultFilter ?? '');
                setLimit(60);
              }}
              className={`text-left rounded-[2px] border px-2.5 py-2 cursor-pointer transition-colors ${
                isSelected
                  ? 'border-primary bg-primary-soft/80 text-foreground'
                  : 'border-border-strong/60 bg-surface hover:bg-surface-elevated text-foreground'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[10.5px] font-mono tabular-nums text-muted">
                  {cat.count}
                </span>
              </div>
              <div className="mt-1 text-xs font-semibold leading-tight truncate">{cat.label}</div>
            </button>
          );
        })}
      </div>

      {/* Filtro rápido + tabla viva */}
      <AnimaPlate
        title={`${active.label} (${active.count})`}
        headerVariant="rule"
        book={active.bookTheme}
        right={
          appTarget ? (
            <Button size="sm" variant="outline" onClick={() => setActiveTab(appTarget.tab)}>
              {appTarget.label}
            </Button>
          ) : undefined
        }
      >
        <div className="p-3 space-y-2.5">
          <p className="text-xs text-muted">{active.description}</p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={`Filtrar en ${active.label}…`}
                className="pl-8 h-8 text-xs"
                aria-label={`Filtrar en ${active.label}`}
              />
            </div>
            <label className="text-[11px] text-muted inline-flex items-center gap-1.5">
              <span>Mostrar:</span>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="h-8 rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
              >
                <option value={30}>30</option>
                <option value={60}>60</option>
                <option value={120}>120</option>
                <option value={200}>200</option>
              </select>
            </label>
          </div>
        </div>
        <div className="px-3 pb-3">
          <WikiCatalogEmbed
            embedType={active.embedType}
            filter={filterText.trim() || undefined}
            title={active.label}
            limit={limit}
          />
        </div>
      </AnimaPlate>
    </div>
  );
}
