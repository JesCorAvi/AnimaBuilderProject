import * as React from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  ImagePlus,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { ADVANTAGES_DATA, CATEGORIES_DATA, CORE_TABLES, CREATURES_DATA, RACES, SECONDARY_SKILLS } from '@/data';
import {
  STAT_KEYS,
  getNextLevelExpRequired,
  type CharacterSheet,
  type ComputedCharacter,
  type ResistanceKey,
  type StatKey,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { pluralEs } from '@/ui/lib/formatSource';
import { groupSecondarySkills } from '@/ui/lib/secondaryGroups';
import { AdvantageBrowserPanel } from '@/ui/components/AdvantageBrowserPanel';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { ModalDialog } from '@/ui/primitives/Dialog';
import {
  CatalogPickerModal,
  CollapsibleSection,
  SlideOverDrawer,
  StatCard,
  type CatalogItem,
} from '@/ui/primitives/Layout';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Field,
  Input,
  SectionTitle,
  Select,
  ToggleSwitch,
} from '@/ui/primitives/ui';

const STAT_LABELS: Record<StatKey, string> = {
  AGI: 'Agilidad',
  CON: 'Constitución',
  DES: 'Destreza',
  FUE: 'Fuerza',
  INT: 'Inteligencia',
  PER: 'Percepción',
  POD: 'Poder',
  VOL: 'Voluntad',
};

const RES_LABELS: Record<ResistanceKey, string> = {
  RF: 'Res. Física',
  RE: 'Res. Enfermedades',
  RV: 'Res. Venenos',
  RM: 'Res. Mágica',
  RP: 'Res. Psíquica',
};

export function PrincipalView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const levelUpActive = useCharacterStore((s) => s.levelUpActive);
  const [identityDrawerOpen, setIdentityDrawerOpen] = React.useState(false);
  const [editingStat, setEditingStat] = React.useState<StatKey | null>(null);
  const [vitalsDrawerOpen, setVitalsDrawerOpen] = React.useState(false);
  const [resDrawerOpen, setResDrawerOpen] = React.useState(false);
  const [advPickerOpen, setAdvPickerOpen] = React.useState(false);
  const [legacyPickerOpen, setLegacyPickerOpen] = React.useState(false);
  const [creaturePickerMode, setCreaturePickerMode] = React.useState<'esencial' | 'poder' | null>(null);
  const imgRef = React.useRef<HTMLInputElement>(null);

  const baseRaces = React.useMemo(() => RACES.filter((r) => !r.esNephilim), []);
  const nephilimRaces = React.useMemo(() => RACES.filter((r) => r.esNephilim), []);

  const legacyItems = React.useMemo<CatalogItem[]>(
    () =>
      ADVANTAGES_DATA.legadosDeSangre.map((l) => ({
        id: `${l.fila}-${l.nombre}`,
        title: l.nombre,
        group: 'Legados de Sangre',
        metaBadge: `-${l.coste} PC`,
        metaVariant: 'danger',
        description: l.descripcion || 'Legado de sangre oficial.',
        isAdded: sheet.legados.includes(l.nombre),
      })),
    [sheet.legados],
  );

  const creatureItems = React.useMemo<CatalogItem[]>(() => {
    if (creaturePickerMode === 'esencial') {
      return CREATURES_DATA.habilidadesEsenciales.map((h) => ({
        id: `ess-${h.fila}-${h.nombre}`,
        title: h.nombre,
        group: h.categoria || 'Esenciales',
        subtitle: `Gnosis ${h.gnosis}`,
        metaBadge: `${h.coste} PC`,
        metaVariant: 'neutral',
        description: `Categoría: ${h.categoria}. Gnosis requerida: ${h.gnosis}.`,
      }));
    }
    if (creaturePickerMode === 'poder') {
      return CREATURES_DATA.poderesCriatura.map((p) => ({
        id: `pow-${p.fila}-${p.nombre}`,
        title: p.nombre,
        group: p.categoria || 'Poderes',
        subtitle: `Gnosis ${p.gnosis}`,
        metaBadge: `${p.coste} PD`,
        metaVariant: 'primary',
        description: `Categoría: ${p.categoria}. Gnosis requerida: ${p.gnosis}.`,
      }));
    }
    return [];
  }, [creaturePickerMode]);

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      updateActive((s) => ({ ...s, general: { ...s.general, retratoDataUrl: dataUrl } }));
    };
    reader.readAsDataURL(file);
  };

  const showCreatureSection =
    sheet.general.raza === 'Criatura' ||
    sheet.habilidadesEsenciales.length > 0 ||
    sheet.poderesCriatura.length > 0;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Principal"
        subtitle="Identidad, características, resistencias, vitales, ventajas, desventajas y raíces culturales"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setIdentityDrawerOpen(true)}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar datos generales
            </Button>
            <Button size="sm" onClick={() => levelUpActive()}>
              <ArrowUpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Subir +1 nivel
            </Button>
          </>
        }
      />

      {/* Alertas discretas */}
      {computed.warnings.length > 0 && (
        <div className="rounded-xl border border-warning/35 bg-warning-soft px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-foreground space-y-1 min-w-0">
            <div className="font-semibold text-warning">
              {pluralEs(computed.warnings.length, 'aviso de reglas activo', 'avisos de reglas activos')}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-foreground/85">
              {computed.warnings.slice(0, 4).map((w) => (
                <span key={w.id}>
                  <strong>{w.module}:</strong> {w.message}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cabecera de identidad estilo Nivel20 (lectura limpia) */}
      <Card>
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {sheet.general.retratoDataUrl ? (
              <img
                src={sheet.general.retratoDataUrl}
                alt={`Retrato de ${sheet.general.nombre}`}
                className="h-16 w-16 rounded-xl object-cover shrink-0 bg-surface-elevated"
              />
            ) : (
              <div className="h-16 w-16 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-display text-2xl font-bold shrink-0">
                {(sheet.general.nombre || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-foreground truncate">{computed.resumen.nombre}</h2>
              <p className="text-sm text-muted truncate">
                {sheet.general.raza}
                {sheet.general.nephilim ? ` · ${sheet.general.nephilim}` : ''}
                {sheet.general.region ? ` · ${sheet.general.region}` : ''}
                {sheet.general.claseSocial ? ` (${sheet.general.claseSocial})` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <Badge variant="primary">Nivel {computed.resumen.nivelTexto}</Badge>
                <Badge variant="neutral">{computed.resumen.categoriasTexto}</Badge>
                {sheet.general.aplicarRaicesCulturales !== 'No' && (
                  <Badge variant="success">RC: {sheet.general.aplicarRaicesCulturales}</Badge>
                )}
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-6 text-center sm:text-right shrink-0">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">Gnosis</dt>
              <dd className="text-lg font-bold tabular-nums">{sheet.general.gnosis}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">Presencia</dt>
              <dd className="text-lg font-bold tabular-nums">{computed.char.presencia.total}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">PC Libres</dt>
              <dd
                className={`text-lg font-bold tabular-nums ${
                  computed.pcResumen.libres < 0 ? 'text-danger' : 'text-primary'
                }`}
              >
                {computed.pcResumen.libres}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Spread principal fiel a `05_Principal.png`: Izquierda (Características + Vitales + Turno/Combate + Resistencias), Derecha (Habilidades Secundarias resumidas) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 space-y-5">
          {/* Tabla compacta de Características fiel al Excel (Car. | Base | Mod. | Niv. | Total | Bono) */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated/50">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Características · {computed.char.statPointsUsed} pts invertidos
              </span>
              <span className="text-[11px] text-muted">Pulsa una fila para editar</span>
            </div>
            <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de características">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th>Característica</th>
                    <th className="text-center">Base</th>
                    <th className="text-center">Niv.</th>
                    <th className="text-center">Temp.</th>
                    <th className="text-center">Total</th>
                    <th className="text-center">Bono</th>
                    <th className="w-16 text-right">Det.</th>
                  </tr>
                </thead>
                <tbody>
                  {STAT_KEYS.map((key) => {
                    const st = computed.char.stats[key];
                    return (
                      <tr key={key}>
                        <th scope="row">
                          <button
                            type="button"
                            onClick={() => setEditingStat(key)}
                            aria-label={`Editar ${STAT_LABELS[key]} (${key})`}
                            className="font-semibold text-foreground hover:text-primary cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span className="font-mono text-[10px] px-1 rounded bg-surface-elevated text-muted">{key}</span>
                            <span>{STAT_LABELS[key]}</span>
                          </button>
                        </th>
                        <td className="text-center tabular-nums">{sheet.stats[key].base}</td>
                        <td className="text-center tabular-nums text-muted">{sheet.bonosCaractNivel[key] || '—'}</td>
                        <td className="text-center tabular-nums text-muted">{sheet.stats[key].mod || '—'}</td>
                        <td className="text-center font-bold text-base tabular-nums">{st.final}</td>
                        <td className="text-center font-bold text-sm text-primary tabular-nums">
                          {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                        </td>
                        <td className="text-right">
                          <BreakdownTip title={STAT_LABELS[key]} breakdown={st.breakdown} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Vitales y Estadísticas Derivadas + Habilidades de Combate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Vitales, Turno y Habilidades de Combate
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setVitalsDrawerOpen(true)}>
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Bonos especiales
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                label="Puntos de Vida"
                value={computed.char.pv.total}
                sublabel="Base + CON + Cat."
                breakdown={computed.char.pv}
                tone="danger"
                onClick={() => setVitalsDrawerOpen(true)}
              />
              <StatCard
                label="Regeneración"
                value={computed.char.regeneracion.total}
                sublabel={computed.char.regeneracionTexto}
                breakdown={computed.char.regeneracion}
                onClick={() => setVitalsDrawerOpen(true)}
              />
              <StatCard
                label="Cansancio"
                value={computed.char.cansancio.total}
                sublabel={`Mov. ${computed.char.tipoMovimiento.total} (${computed.char.movimientoTexto})`}
                breakdown={computed.char.cansancio}
                onClick={() => setVitalsDrawerOpen(true)}
              />
              <StatCard
                label="Turno Natural"
                value={computed.char.turnoNatural.total}
                sublabel={`Tam. ${computed.char.tamano.total} · ${computed.char.numAcciones} acc.`}
                breakdown={computed.char.turnoNatural}
                tone="primary"
                onClick={() => setVitalsDrawerOpen(true)}
              />
            </div>

            <Card>
              <CardContent className="p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
                <div>
                  <div className="text-[10px] uppercase font-semibold text-muted">HA</div>
                  <div className="text-lg font-bold text-primary">{computed.dev.primarias.HA?.total ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-muted">HP (Parada)</div>
                  <div className="text-lg font-bold">{computed.dev.primarias.HP?.total ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-muted">HE (Esquiva)</div>
                  <div className="text-lg font-bold">{computed.dev.primarias.HE?.total ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-muted">Ll. Armadura</div>
                  <div className="text-lg font-bold">{computed.dev.primarias.LlevarArmadura?.total ?? 0}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabla de Resistencias fiel a `05_Principal.png` (Res. | Total | Pres. base | Det.) */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated/50">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Resistencias · Presencia base {computed.char.presencia.total}
              </span>
              <Button variant="ghost" size="sm" onClick={() => setResDrawerOpen(true)}>
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Ajustar
              </Button>
            </div>
            <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de resistencias">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th>Resistencia</th>
                    <th className="text-center">Esp.</th>
                    <th className="text-center">Total</th>
                    <th className="w-16 text-right">Det.</th>
                  </tr>
                </thead>
                <tbody>
                  {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
                    <tr key={rk}>
                      <th scope="row">
                        <button
                          type="button"
                          onClick={() => setResDrawerOpen(true)}
                          className="font-semibold text-foreground hover:text-primary cursor-pointer"
                        >
                          {rk} — <span className="font-normal text-muted">{RES_LABELS[rk]}</span>
                        </button>
                      </th>
                      <td className="text-center tabular-nums text-muted">
                        {sheet.bonoEspecialResistencias[rk] || '—'}
                      </td>
                      <td className="text-center font-bold text-base tabular-nums text-primary">
                        {computed.char.resistencias[rk].total}
                      </td>
                      <td className="text-right">
                        <BreakdownTip title={RES_LABELS[rk]} breakdown={computed.char.resistencias[rk]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Columna derecha fiel a `05_Principal.png`: Resumen agrupado de Habilidades Secundarias (Habilidad | Pen. Nat. | Total) */}
        <Card className="xl:col-span-5 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated/50">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Habilidades Secundarias (Resumen)
            </span>
            <span className="text-[10.5px] text-muted">Edición de PDs en hoja PDs</span>
          </div>
          <div className="max-h-[820px] overflow-y-auto table-wrapper" role="region" tabIndex={0} aria-label="Resumen de habilidades secundarias">
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Habilidad</th>
                  <th className="text-center">Pen.</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {groupSecondarySkills(computed.secondary.skills.filter((sk) => sk.oficial)).map(({ group, items }) => (
                  <React.Fragment key={group}>
                    <tr className="bg-surface-elevated/80">
                      <th
                        colSpan={3}
                        scope="colgroup"
                        className="py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-primary"
                      >
                        {group} <span className="font-normal text-muted ml-1">({items.length})</span>
                      </th>
                    </tr>
                    {items.map((sk) => (
                      <tr key={sk.orden}>
                        <th scope="row" className="py-1 font-normal">
                          <span className="text-foreground font-medium">{sk.nombre}</span>{' '}
                          <span className="text-[10px] font-mono text-muted">({sk.caracteristica})</span>
                        </th>
                        <td className="py-1 text-center tabular-nums text-warning text-[11px]">
                          {sk.penalizadorEquipo !== 0 ? sk.penalizadorEquipo : '—'}
                        </td>
                        <td className={`py-1 text-right font-bold tabular-nums ${sk.total > 0 ? 'text-primary' : 'text-muted'}`}>
                          {sk.total}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Ventajas, Desventajas y Legados de Sangre */}
      <CollapsibleSection
        title="Ventajas, Desventajas y Legados de Sangre"
        subtitle={`Base ${computed.pcResumen.base} PC + Desventajas ${computed.pcResumen.desventajas} PC − Gastados ${computed.pcResumen.gastados} PC`}
        badge={
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={computed.pcResumen.libres < 0 ? 'danger' : 'success'}>
              {computed.pcResumen.libres} PC libres
            </Badge>
            <Badge variant={sheet.desventajas.length > 3 ? 'danger' : 'neutral'}>
              Desv. {sheet.desventajas.length}/3
            </Badge>
          </div>
        }
        rightSlot={
          <>
            <Button size="sm" variant="outline" onClick={() => setLegacyPickerOpen(true)}>
              + Legado
            </Button>
            <Button size="sm" onClick={() => setAdvPickerOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir ventaja / desv.
            </Button>
          </>
        }
      >
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Ventajas ({sheet.ventajas.length})
            </div>
            {sheet.ventajas.length === 0 ? (
              <p className="text-sm text-muted">Ninguna ventaja seleccionada.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {sheet.ventajas.map((v, i) => (
                  <li key={`${v}-${i}`} className="py-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{v}</span>
                    <button
                      type="button"
                      aria-label={`Quitar ventaja ${v}`}
                      onClick={() =>
                        updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, idx) => idx !== i) }))
                      }
                      className="text-muted hover:text-danger cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 md:pt-0 md:pl-6 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Desventajas ({sheet.desventajas.length})
            </div>
            {sheet.desventajas.length === 0 ? (
              <p className="text-sm text-muted">Ninguna desventaja seleccionada.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {sheet.desventajas.map((v, i) => (
                  <li key={`${v}-${i}`} className="py-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{v}</span>
                    <button
                      type="button"
                      aria-label={`Quitar desventaja ${v}`}
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          desventajas: s.desventajas.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="text-muted hover:text-danger cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 md:pt-0 md:pl-6 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Legados de Sangre ({sheet.legados.length})
            </div>
            {sheet.legados.length === 0 ? (
              <p className="text-sm text-muted">Sin legados de sangre.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {sheet.legados.map((l) => (
                  <li key={l} className="py-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{l}</span>
                    <button
                      type="button"
                      aria-label={`Quitar legado ${l}`}
                      onClick={() =>
                        updateActive((s) => ({ ...s, legados: s.legados.filter((x) => x !== l) }))
                      }
                      className="text-muted hover:text-danger cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* Criaturas: Habilidades Esenciales y Poderes */}
      <CollapsibleSection
        title="Habilidades Esenciales y Poderes de Criatura"
        subtitle="Solo necesario para seres no naturales, espíritus, elementales o criaturas"
        defaultOpen={showCreatureSection}
        badge={
          <Badge variant="neutral">
            {computed.creatures.pcEsenciales} PC · {computed.creatures.pdPoderes} PD
          </Badge>
        }
        rightSlot={
          <>
            <Button size="sm" variant="outline" onClick={() => setCreaturePickerMode('esencial')}>
              + Esencial
            </Button>
            <Button size="sm" variant="outline" onClick={() => setCreaturePickerMode('poder')}>
              + Poder criatura
            </Button>
          </>
        }
      >
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 divide-y md:divide-y-0 md:divide-x divide-border text-sm">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Habilidades Esenciales ({sheet.habilidadesEsenciales.length})
            </div>
            {sheet.habilidadesEsenciales.length === 0 ? (
              <p className="text-muted">Ninguna asignada.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {sheet.habilidadesEsenciales.map((h, i) => (
                  <Badge key={i} variant="neutral" className="gap-1.5">
                    {h.nombre}
                    <button
                      type="button"
                      className="cursor-pointer hover:text-danger"
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          habilidadesEsenciales: s.habilidadesEsenciales.filter((_, idx) => idx !== i),
                        }))
                      }
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="pt-4 md:pt-0 md:pl-6 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Poderes de Criatura ({sheet.poderesCriatura.length})
            </div>
            {sheet.poderesCriatura.length === 0 ? (
              <p className="text-muted">Ninguno asignado.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {sheet.poderesCriatura.map((p, i) => (
                  <Badge key={i} variant="primary" className="gap-1.5">
                    {p.nombre}
                    <button
                      type="button"
                      className="cursor-pointer hover:text-danger"
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          poderesCriatura: s.poderesCriatura.filter((_, idx) => idx !== i),
                        }))
                      }
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* DRAWER: Edición de datos generales + retrato + reglas opcionales */}
      <SlideOverDrawer
        open={identityDrawerOpen}
        onClose={() => setIdentityDrawerOpen(false)}
        title="Datos generales y origen"
        subtitle="Hoja General / Principal — raza, raíces culturales, retrato y naturaleza del ser"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="h-16 w-16 rounded-xl bg-surface-elevated overflow-hidden flex items-center justify-center shrink-0">
              {sheet.general.retratoDataUrl ? (
                <img src={sheet.general.retratoDataUrl} alt="Retrato" className="h-full w-full object-contain" />
              ) : (
                <ImagePlus className="h-5 w-5 text-muted" aria-hidden="true" />
              )}
            </div>
            <input ref={imgRef} type="file" accept="image/*" onChange={handlePortraitUpload} className="hidden" />
            <div className="flex flex-col gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => imgRef.current?.click()}>
                Subir retrato
              </Button>
              {sheet.general.retratoDataUrl && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => updateActive((s) => ({ ...s, general: { ...s.general, retratoDataUrl: '' } }))}
                >
                  Quitar imagen
                </Button>
              )}
            </div>
          </div>

          <Field label="Nombre">
            <Input
              value={sheet.general.nombre}
              onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, nombre: e.target.value } }))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Jugador">
              <Input
                value={sheet.general.jugador}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, jugador: e.target.value } }))}
              />
            </Field>
            <Field label="Campaña">
              <Input
                value={sheet.general.campana}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, campana: e.target.value } }))}
              />
            </Field>
            <Field label="Raza">
              <Select
                value={sheet.general.raza}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, raza: e.target.value } }))}
              >
                {baseRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Nephilim">
              <Select
                value={sheet.general.nephilim}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, nephilim: e.target.value } }))}
              >
                <option value="">Ninguno</option>
                {nephilimRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Etnia">
              <Select
                value={sheet.general.etnia}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, etnia: e.target.value } }))}
              >
                <option value="">Sin especificar</option>
                {CORE_TABLES.etnias.map((et) => (
                  <option key={et} value={et}>{et}</option>
                ))}
              </Select>
            </Field>
            <Field label="Sexo">
              <Select
                value={sheet.general.sexo}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, sexo: e.target.value } }))}
              >
                {CORE_TABLES.generos.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </Select>
            </Field>
            <Field label="Región">
              <Select
                value={sheet.general.region}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, region: e.target.value } }))}
              >
                <option value="">Sin especificar</option>
                {CORE_TABLES.regiones.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </Field>
            <Field label="Clase social">
              <Select
                value={sheet.general.claseSocial}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, claseSocial: e.target.value } }))}
              >
                {CORE_TABLES.clasesSociales.map((cs) => (
                  <option key={cs} value={cs}>{cs}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Raíces Culturales">
            <Select
              value={sheet.general.aplicarRaicesCulturales}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  general: {
                    ...s.general,
                    aplicarRaicesCulturales: e.target.value as CharacterSheet['general']['aplicarRaicesCulturales'],
                  },
                }))
              }
            >
              <option value="No">No aplicar</option>
              <option value="Como bono Especial">Como bono Especial</option>
              <option value="Como base (No oficial)">Como base (No oficial)</option>
            </Select>
          </Field>

          <div className="grid grid-cols-3 gap-2">
            <Field label="Edad">
              <Input value={sheet.general.edad} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, edad: e.target.value } }))} />
            </Field>
            <Field label="Altura">
              <Input value={sheet.general.altura} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, altura: e.target.value } }))} />
            </Field>
            <Field label="Peso">
              <Input value={sheet.general.peso} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, peso: e.target.value } }))} />
            </Field>
            <Field label="Tez">
              <Input value={sheet.general.tez} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, tez: e.target.value } }))} />
            </Field>
            <Field label="Ojos">
              <Input value={sheet.general.ojos} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, ojos: e.target.value } }))} />
            </Field>
            <Field label="Pelo">
              <Input value={sheet.general.pelo} onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, pelo: e.target.value } }))} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
            <Field label="Tipo de Criatura">
              <Select
                value={sheet.general.tipoCriatura}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, tipoCriatura: e.target.value } }))}
              >
                {CORE_TABLES.tiposSer.map((ts) => (
                  <option key={ts} value={ts}>{ts}</option>
                ))}
              </Select>
            </Field>
            <Field label="Gnosis">
              <Input
                type="number"
                value={sheet.general.gnosis}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, gnosis: Number(e.target.value) || 0 } }))}
              />
            </Field>
            <Field label="Fama" hint={computed.char.famaReconocimiento}>
              <Input
                type="number"
                value={sheet.general.fama}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, fama: Number(e.target.value) || 0 } }))}
              />
            </Field>
            <Field
              label="Experiencia"
              hint={(() => {
                const req = getNextLevelExpRequired(computed);
                return req ? `Sig. nivel: ${req} PX` : undefined;
              })()}
            >
              <Input
                type="number"
                value={sheet.general.experienciaActual}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, experienciaActual: Number(e.target.value) || 0 } }))}
              />
            </Field>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-border">
            <ToggleSwitch
              label="Sue Aman"
              checked={sheet.general.sueAman}
              onChange={(v) => updateActive((s) => ({ ...s, general: { ...s.general, sueAman: v } }))}
            />
            <ToggleSwitch
              label="Usar Gnosis como PD"
              checked={sheet.general.usarGnosisComoPD}
              onChange={(v) => updateActive((s) => ({ ...s, general: { ...s.general, usarGnosisComoPD: v } }))}
            />
            <ToggleSwitch
              label="Sin ajuste de raza"
              checked={sheet.sinAjusteRaza}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteRaza: v }))}
            />
            <ToggleSwitch
              label="Sin ajuste de legados"
              checked={sheet.sinAjusteLegados}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteLegados: v }))}
            />
            <ToggleSwitch
              label="Sin ajuste por Artefactos (Personalización!O6)"
              checked={sheet.sinAjusteArtefactos}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteArtefactos: v }))}
            />
            <ToggleSwitch
              label="Sin ajuste por PDs (Personalización!O7)"
              checked={sheet.sinAjustePDs}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjustePDs: v }))}
            />
            <ToggleSwitch
              label="Criatura con PCs (Personalización!F9)"
              checked={sheet.criaturaConPCs}
              onChange={(v) => updateActive((s) => ({ ...s, criaturaConPCs: v }))}
            />
            <Field label="Nivel sobrenatural de la campaña (Personalización!F6)">
              <Select
                value={sheet.nivelSobrenatural}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    nivelSobrenatural: e.target.value as CharacterSheet['nivelSobrenatural'],
                  }))
                }
              >
                <option value="No aplicar">No aplicar</option>
                <option value="Bajo">Bajo (0 vía, 0% NMag, 25% CM, 0 inv.)</option>
                <option value="Medio">Medio (10 vía, 10% NMag, 50% CM, 1 inv.)</option>
                <option value="Alto">Alto (20 vía, 25% NMag, 100% CM, 1 inv.)</option>
              </Select>
            </Field>
            {sheet.ventajas.some((v) => v.includes('Apto en una materia') || v.includes('Apr. innato')) && (
              <div className="pt-2 border-t border-border space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Habilidades vinculadas (Personalización!I16)
                </div>
                {sheet.ventajas
                  .filter((v) => v.includes('Apto en una materia') || v.includes('Apr. innato'))
                  .map((v, idx) => (
                    <Field key={`${v}-${idx}`} label={v}>
                      <Select
                        value={sheet.ventajasHabilidades[v]?.[0] ?? ''}
                        onChange={(e) =>
                          updateActive((s) => ({
                            ...s,
                            ventajasHabilidades: {
                              ...s.ventajasHabilidades,
                              [v]: e.target.value ? [e.target.value] : [],
                            },
                          }))
                        }
                      >
                        <option value="">Sin asignar</option>
                        {SECONDARY_SKILLS.filter((sk) => sk.oficial).map((sk) => (
                          <option key={sk.nombre} value={sk.nombre}>{sk.nombre}</option>
                        ))}
                      </Select>
                    </Field>
                  ))}
              </div>
            )}
            <ToggleSwitch
              label="Permitir omitir requisitos (regla de DJ)"
              checked={sheet.permitirOmitirRequisitos}
              onChange={(v) => updateActive((s) => ({ ...s, permitirOmitirRequisitos: v }))}
            />
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <div className="text-xs font-semibold text-muted uppercase">Categoría rápida</div>
            <div className="flex gap-2">
              <Select
                value={sheet.categorias[0]?.nombre ?? 'Guerrero'}
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.categorias];
                    next[0] = { ...next[0], nombre: e.target.value };
                    return { ...s, categorias: next };
                  })
                }
              >
                {CATEGORIES_DATA.categorias.map((c) => (
                  <option key={c.nombre} value={c.nombre}>{c.nombre}</option>
                ))}
              </Select>
              <Input
                type="number"
                className="w-20"
                min={0}
                max={25}
                value={sheet.categorias[0]?.nivel ?? 1}
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.categorias];
                    next[0] = { ...next[0], nivel: Math.max(0, Number(e.target.value) || 0) };
                    return { ...s, categorias: next };
                  })
                }
              />
            </div>
            <p className="text-[11px] text-muted">
              Para multiclase (hasta 5 categorías), utiliza la sección <strong>PDs</strong>.
            </p>
          </div>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Edición individual de característica */}
      <SlideOverDrawer
        open={editingStat !== null}
        onClose={() => setEditingStat(null)}
        title={editingStat ? `${STAT_LABELS[editingStat]} (${editingStat})` : ''}
        subtitle="Edición de valor base, bonos por nivel y modificador temporal"
      >
        {editingStat && (
          <div className="space-y-4">
            <div className="rounded-xl bg-surface-elevated p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted uppercase font-semibold">Final / Bono</div>
                <div className="text-3xl font-bold tabular-nums text-primary">
                  {computed.char.stats[editingStat].final}{' '}
                  <span className="text-lg font-semibold text-foreground">
                    ({computed.char.stats[editingStat].bonus >= 0 ? '+' : ''}
                    {computed.char.stats[editingStat].bonus})
                  </span>
                </div>
              </div>
              <BreakdownTip
                title={STAT_LABELS[editingStat]}
                breakdown={computed.char.stats[editingStat].breakdown}
              />
            </div>

            <Field label="Base (1–10 en creación; 10 cuesta +1 extra)">
              <Input
                type="number"
                min={0}
                max={20}
                value={sheet.stats[editingStat].base}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    stats: {
                      ...s.stats,
                      [editingStat]: { ...s.stats[editingStat], base: Number(e.target.value) || 0 },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Bonos +1 por nivel (Principal!H50:J53)">
              <Input
                type="number"
                min={0}
                max={15}
                value={sheet.bonosCaractNivel[editingStat]}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonosCaractNivel: {
                      ...s.bonosCaractNivel,
                      [editingStat]: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
            <Field label="Modificador manual / temporal (Principal!F)">
              <Input
                type="number"
                min={-15}
                max={15}
                value={sheet.stats[editingStat].mod}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    stats: {
                      ...s.stats,
                      [editingStat]: { ...s.stats[editingStat], mod: Number(e.target.value) || 0 },
                    },
                  }))
                }
              />
            </Field>
            <div className="text-xs text-muted pt-2 border-t border-border space-y-1">
              <div>Carga natural / máxima: <strong>{computed.char.pesoNatural} / {computed.char.cargaMaxima} kg</strong></div>
              <div>Salud mental (cordura): <strong>{computed.char.saludMental}</strong> ({computed.char.umbralCordura})</div>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* DRAWER: Bonos especiales de Vitales */}
      <SlideOverDrawer
        open={vitalsDrawerOpen}
        onClose={() => setVitalsDrawerOpen(false)}
        title="Bonos especiales de vitales"
        subtitle="Ajustes manuales para PV, Regeneración, Cansancio y Turno"
      >
        <div className="space-y-4">
          <Field label="Bono especial PV">
            <Input
              type="number"
              value={sheet.bonoEspecialVida}
              onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialVida: Number(e.target.value) || 0 }))}
            />
          </Field>
          <Field label="Bono especial Regeneración">
            <Input
              type="number"
              value={sheet.bonoEspecialRegen}
              onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialRegen: Number(e.target.value) || 0 }))}
            />
          </Field>
          <Field label="Bono especial Cansancio">
            <Input
              type="number"
              value={sheet.bonoEspecialCansancio}
              onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialCansancio: Number(e.target.value) || 0 }))}
            />
          </Field>
          <Field label="Bono especial Turno">
            <Input
              type="number"
              value={sheet.bonoEspecialTurno}
              onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialTurno: Number(e.target.value) || 0 }))}
            />
          </Field>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Bonos especiales de Resistencias */}
      <SlideOverDrawer
        open={resDrawerOpen}
        onClose={() => setResDrawerOpen(false)}
        title="Bonos especiales de Resistencias"
        subtitle="Modificadores manuales o de equipo para RF, RE, RV, RM y RP"
      >
        <div className="space-y-3">
          {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
            <Field key={rk} label={`${RES_LABELS[rk]} (${rk}) — Total ${computed.char.resistencias[rk].total}`}>
              <Input
                type="number"
                value={sheet.bonoEspecialResistencias[rk]}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonoEspecialResistencias: {
                      ...s.bonoEspecialResistencias,
                      [rk]: Number(e.target.value) || 0,
                    },
                  }))
                }
              />
            </Field>
          ))}
        </div>
      </SlideOverDrawer>

      {/* MODAL NIVEL20 / PATHBUILDER: Ventajas y Desventajas */}
      <ModalDialog
        open={advPickerOpen}
        onClose={() => setAdvPickerOpen(false)}
        title="Ventajas y Desventajas (292)"
        className="modal-dialog-wide"
      >
        <AdvantageBrowserPanel
          ventajas={sheet.ventajas}
          desventajas={sheet.desventajas}
          sheet={sheet}
          computed={computed}
          pcBase={computed.pcResumen.base}
          pcVentajas={computed.pcResumen.ventajas}
          pcLegados={computed.pcResumen.legados}
          pcDesventajas={computed.pcResumen.desventajas}
          pcLibres={computed.pcResumen.libres}
          onAddVentaja={(nombre) =>
            updateActive((s) => ({ ...s, ventajas: [...s.ventajas, nombre] }))
          }
          onRemoveVentaja={(idx) =>
            updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, i) => i !== idx) }))
          }
          onAddDesventaja={(nombre) =>
            updateActive((s) => ({ ...s, desventajas: [...s.desventajas, nombre] }))
          }
          onRemoveDesventaja={(idx) =>
            updateActive((s) => ({ ...s, desventajas: s.desventajas.filter((_, i) => i !== idx) }))
          }
        />
      </ModalDialog>

      {/* MODAL PATHBUILDER: Legados */}
      <CatalogPickerModal
        open={legacyPickerOpen}
        onClose={() => setLegacyPickerOpen(false)}
        title="Legados de Sangre (22)"
        items={legacyItems}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            legados: s.legados.includes(item.title)
              ? s.legados.filter((x) => x !== item.title)
              : [...s.legados, item.title],
          }));
        }}
      />

      {/* MODAL PATHBUILDER: Criaturas */}
      <CatalogPickerModal
        open={creaturePickerMode !== null}
        onClose={() => setCreaturePickerMode(null)}
        title={
          creaturePickerMode === 'esencial'
            ? 'Habilidades Esenciales (Criaturas)'
            : 'Poderes de Criatura'
        }
        items={creatureItems}
        groups={Array.from(new Set(creatureItems.map((i) => i.group ?? ''))).filter(Boolean)}
        onPick={(item) => {
          if (creaturePickerMode === 'esencial') {
            updateActive((s) => ({
              ...s,
              habilidadesEsenciales: [...s.habilidadesEsenciales, { nombre: item.title, opcion: '' }],
            }));
          } else if (creaturePickerMode === 'poder') {
            updateActive((s) => ({
              ...s,
              poderesCriatura: [...s.poderesCriatura, { nombre: item.title, opcion: '' }],
            }));
          }
        }}
      />
    </div>
  );
}
