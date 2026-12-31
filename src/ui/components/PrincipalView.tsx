import * as React from 'react';
import {
  ArrowUpCircle,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { ADVANTAGES_DATA, CATEGORIES_DATA, CORE_TABLES, CREATURES_DATA, RACES, SECONDARY_SKILLS } from '@/data';
import {
  STAT_KEYS,
  getNextLevelExpRequired,
  hasAdv,
  normText,
  type CharacterSheet,
  type ComputedCharacter,
  type ResistanceKey,
  type StatKey,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { groupSecondarySkills } from '@/ui/lib/secondaryGroups';
import { PortraitAvatar, PortraitUrlField } from '@/ui/primitives/PortraitAvatar';
import { AdvantageBrowserPanel, type AdvantageBrowserTab, type AdvantageSubSection } from '@/ui/components/AdvantageBrowserPanel';
import { LevelUpDialog } from '@/ui/components/LevelUpDialog';
import { AnimaDiamondRule, AnimaPlate, AnimaSheetHeader } from '@/ui/primitives/AnimaOrnament';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import {
  CatalogPickerModal,
  CollapsibleSection,
  SlideOverDrawer,
  type CatalogItem,
} from '@/ui/primitives/Layout';
import {
  Badge,
  Button,
  Field,
  Input,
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
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const [identityDrawerOpen, setIdentityDrawerOpen] = React.useState(false);
  const [levelUpOpen, setLevelUpOpen] = React.useState(false);
  const [editingStat, setEditingStat] = React.useState<StatKey | null>(null);
  const [vitalsDrawerOpen, setVitalsDrawerOpen] = React.useState(false);
  const [resDrawerOpen, setResDrawerOpen] = React.useState(false);
  const [advPickerOpen, setAdvPickerOpen] = React.useState(false);
  const [advInitialTab, setAdvInitialTab] = React.useState<AdvantageBrowserTab>('ventajas');
  const [advInitialSection, setAdvInitialSection] = React.useState<AdvantageSubSection>('Comunes');
  const [creaturePickerMode, setCreaturePickerMode] = React.useState<'esencial' | 'poder' | null>(null);

  const openAdvantagesAt = (tab: AdvantageBrowserTab, section: AdvantageSubSection = 'Comunes') => {
    setAdvInitialTab(tab);
    setAdvInitialSection(section);
    setAdvPickerOpen(true);
  };

  // Agrupación exacta fiel a `Principal!C35:J53` (Comunes, Don/Psíquicas, Trasfondo, Legados, Desventajas)
  const categorizedVentajas = React.useMemo(() => {
    const comunes: Array<{ name: string; idx: number }> = [];
    const donPsi: Array<{ name: string; idx: number; tipo: string }> = [];
    const trasfondo: Array<{ name: string; idx: number }> = [];
    sheet.ventajas.forEach((name, idx) => {
      const def = ADVANTAGES_DATA.ventajasYDesventajas.find(
        (v) => !v.esDesventaja && v.nombre.trim().toLowerCase() === name.trim().toLowerCase(),
      );
      const tipo = def?.tipo ?? 'Comunes';
      if (tipo === 'Don' || tipo === 'Psiquicos') donPsi.push({ name, idx, tipo });
      else if (tipo === 'Trasfondo') trasfondo.push({ name, idx });
      else comunes.push({ name, idx });
    });
    return { comunes, donPsi, trasfondo };
  }, [sheet.ventajas]);

  const baseRaces = React.useMemo(() => RACES.filter((r) => !r.esNephilim), []);
  const nephilimRaces = React.useMemo(() => RACES.filter((r) => r.esNephilim), []);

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

  const showCreatureSection =
    sheet.general.raza === 'Criatura' ||
    sheet.habilidadesEsenciales.length > 0 ||
    sheet.poderesCriatura.length > 0;

  const bonoCaractTotal = STAT_KEYS.reduce((acc, k) => acc + (sheet.bonosCaractNivel[k] || 0), 0);
  const resPresBase = computed.char.presencia.total;
  const excessInitialStat = STAT_KEYS.find((k) => sheet.stats[k].base > 10) ?? null;
  const nextLevelExp = getNextLevelExpRequired(computed);
  const canLevelUp = nextLevelExp !== null && nextLevelExp > 0 && sheet.general.experienciaActual >= nextLevelExp;
  const hasCurtido = sheet.ventajas.some((v) => normText(v).startsWith('curtido'));
  const firstCatName = sheet.categorias[0]?.nombre ?? '';
  const armaExclusivaInvalid =
    hasAdv(sheet.desventajas, 'Arma exclusiva') &&
    ['hechicero', 'conjurador', 'mentalista', 'hechicero mentalista'].includes(normText(firstCatName));
  const creaturePowersOver = computed.creatures.pdPoderes > computed.dev.pdTotales / 2;

  return (
    <div className="space-y-3" data-book="core">
      {/* Cabecera exacta tipo `drago_Principal.png` (Emblema ANIMA + Datos de personaje + Retrato + Acciones) */}
      <AnimaSheetHeader
        sheetTitle="Principal"
        book="core"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setIdentityDrawerOpen(true)}>
              <Pencil className="h-3 w-3" aria-hidden="true" />
              Editar datos
            </Button>
            <Button size="sm" onClick={() => setLevelUpOpen(true)}>
              <ArrowUpCircle className="h-3 w-3" aria-hidden="true" />
              Subir de nivel
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3 min-w-0">
          <PortraitAvatar
            url={sheet.general.retratoDataUrl}
            name={sheet.general.nombre}
            className="h-11 w-11"
          />
          <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_auto] gap-x-5 gap-y-0.5 items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <h2 className="font-display text-[1.25rem] font-semibold text-foreground leading-tight truncate">
                  {computed.resumen.nombre}
                </h2>
                <h1 className="text-[11px] font-title tracking-[0.06em] text-primary border-l border-border-strong/50 pl-2">
                  Principal
                </h1>
              </div>
              <div className="text-[11px] text-muted truncate">
                <strong className="text-foreground/80">Categoría:</strong> {computed.resumen.categoriasTexto}
                <span className="mx-1.5 text-brass">·</span>
                <strong className="text-foreground/80">Clase:</strong> {sheet.general.raza}
                {sheet.general.nephilim ? ` (${sheet.general.nephilim})` : ''}
                {sheet.general.region ? ` · ${sheet.general.region}` : ''}
                {sheet.general.aplicarRaicesCulturales !== 'No' ? ` · RC: ${sheet.general.aplicarRaicesCulturales}` : ''}
              </div>
            </div>
            <dl className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] tabular-nums">
              <div><dt className="text-muted inline mr-1">Nivel:</dt><dd className="font-semibold text-foreground inline">{computed.resumen.nivelTexto}</dd></div>
              <div><dt className="text-muted inline mr-1">Tamaño:</dt><dd className="font-semibold text-foreground inline">{computed.char.tamano.total}</dd></div>
              <div><dt className="text-muted inline mr-1">Gnosis:</dt><dd className="font-semibold text-foreground inline">{sheet.general.gnosis}</dd></div>
              <div><dt className="text-muted inline mr-1">Pres.:</dt><dd className="font-semibold text-foreground inline">{resPresBase}</dd></div>
              {sheet.general.aparienciaTexto && (
                <div className="hidden sm:block max-w-44 truncate" title={sheet.general.aparienciaTexto}>
                  <dt className="text-muted inline mr-1">Apar.:</dt>
                  <dd className="italic text-foreground inline">{sheet.general.aparienciaTexto}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </AnimaSheetHeader>

      {/* ========================================================================
          SPREAD 1:1 DE `drago_Principal.png` (3 columnas: Izq | Centro | Dcha)
          ======================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-[292px_minmax(0,1fr)_336px] gap-3 items-start">
        {/* COLUMNA 1 (IZQUIERDA): Características -> Turno -> Resistencias -> Lenguas */}
        <div className="lg:col-span-4 xl:col-span-1 space-y-2.5 min-w-0">
          {/* Características */}
          <AnimaPlate
            title={`Características`}
            right={
              <span className="inline-flex items-center gap-1.5">
                <span className="font-mono text-[10.5px] opacity-90 tabular-nums">
                  {computed.char.statPointsUsed} pts
                </span>
                <WikiHelpButton
                  slug="generacion-de-caracteristicas-y-limites-humanos"
                  label="Generación de Características"
                  tone="band"
                />
              </span>
            }
          >
            <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de características">
              <table className="anima-table text-xs">
                <thead>
                  <tr className="!bg-surface-elevated">
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10.5px] !py-1 !border-border">Car.</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10.5px] !py-1 !border-border text-right">Base</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10.5px] !py-1 !border-border text-right">Temp</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10.5px] !py-1 !border-border text-right">Total</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10.5px] !py-1 !border-border text-right">Bono</th>
                  </tr>
                </thead>
                <tbody>
                  {STAT_KEYS.map((key) => {
                    const st = computed.char.stats[key];
                    const temp = (sheet.bonosCaractNivel[key] || 0) + (sheet.stats[key].mod || 0);
                    return (
                      <tr key={key}>
                        <th scope="row" className="!py-1 !px-2">
                          <button
                            type="button"
                            onClick={() => setEditingStat(key)}
                            aria-label={`Editar ${STAT_LABELS[key]} (${key})`}
                            className="inline-flex items-center gap-1.5 cursor-pointer hover:text-primary"
                          >
                            <span className="font-mono text-[11px] font-bold text-foreground w-7 text-left">{key}</span>
                            <span className="text-[11px] text-muted hidden sm:inline xl:hidden">{STAT_LABELS[key]}</span>
                          </button>
                        </th>
                        <td className="!py-1 !px-1.5 text-right tabular-nums text-muted">{sheet.stats[key].base}</td>
                        <td className="!py-1 !px-1.5 text-right tabular-nums text-muted">
                          {temp !== 0 ? (temp > 0 ? `+${temp}` : temp) : '—'}
                        </td>
                        <td className="!py-1 !px-1.5 text-right font-bold text-[13.5px] tabular-nums">
                          <BreakdownTip title={STAT_LABELS[key]} breakdown={st.breakdown}>
                            {st.final}
                          </BreakdownTip>
                        </td>
                        <td className="!py-1 !px-2 text-right font-semibold text-xs tabular-nums">
                          <span className={st.bonus < 0 ? 'text-danger' : 'text-foreground'}>
                            {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {excessInitialStat && (
              <div className="px-2.5 py-1 border-t border-danger/30 bg-danger-soft/60 text-right">
                <InlineAlert align="right" source="Principal!C19" testId="inline-alert-principal-stat">
                  Exceso de {excessInitialStat} inicial
                </InlineAlert>
              </div>
            )}
          </AnimaPlate>

          {/* Turno (título con filete fino de manual para aliviar fatiga visual) */}
          <AnimaPlate
            title="Turno"
            headerVariant="rule"
            right={
              <span className="inline-flex items-center gap-1">
                <WikiHelpButton slug="iniciativa" label="Iniciativa y Turno" />
                <button
                  type="button"
                  onClick={() => setVitalsDrawerOpen(true)}
                  className="text-[10.5px] text-muted hover:text-primary cursor-pointer"
                  title="Ajustar bonos especiales"
                >
                  <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            }
          >
            <div className="divide-y divide-border/70 text-xs tabular-nums">
              {computed.char.turnoNatural.items.map((it, idx) => (
                <div
                  key={`${it.label}-${idx}`}
                  className={`flex items-center justify-between px-2.5 py-1 ${idx % 2 === 1 ? 'bg-zebra' : ''}`}
                >
                  <span className="text-muted truncate pr-2">{it.label}</span>
                  <span className={`font-medium shrink-0 ${it.value < 0 ? 'text-danger' : 'text-foreground'}`}>
                    {it.value > 0 && idx > 0 ? `+${it.value}` : it.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-surface-elevated/80 border-t border-border-strong/60">
                <span className="font-title text-[11px] font-semibold text-foreground tracking-[0.04em]">Total</span>
                <BreakdownTip
                  title="Turno Natural"
                  breakdown={computed.char.turnoNatural}
                  buttonClassName="text-lg font-bold text-foreground leading-none"
                >
                  {computed.char.turnoNatural.total}
                </BreakdownTip>
              </div>
            </div>
          </AnimaPlate>

          {/* Resistencias (Pres. Base + RF..RP) */}
          <AnimaPlate
            title="Resistencias"
            headerVariant="rule"
            right={
              <span className="inline-flex items-center gap-1">
                <WikiHelpButton slug="caracteristicas-y-resistencias" label="Resistencias y Presencia" />
                <button
                  type="button"
                  onClick={() => setResDrawerOpen(true)}
                  className="text-[10.5px] text-muted hover:text-primary cursor-pointer inline-flex items-center gap-1"
                >
                  Ajustar
                </button>
              </span>
            }
          >
            <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de resistencias">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border w-14">Res.</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border text-right">Base</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border text-right">Esp.</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border text-right w-16">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => {
                    const esp = sheet.bonoEspecialResistencias[rk] || 0;
                    const tot = computed.char.resistencias[rk].total;
                    return (
                      <tr key={rk}>
                        <th scope="row" className="!py-1 !px-2">
                          <button
                            type="button"
                            onClick={() => setResDrawerOpen(true)}
                            className="font-mono font-bold text-foreground hover:text-primary cursor-pointer"
                            title={RES_LABELS[rk]}
                          >
                            {rk}
                          </button>
                        </th>
                        <td className="!py-1 !px-1.5 text-right tabular-nums text-muted">{resPresBase}</td>
                        <td className="!py-1 !px-1.5 text-right tabular-nums text-muted">{esp || '—'}</td>
                        <td className="!py-1 !px-2 text-right font-bold text-sm text-foreground tabular-nums">
                          <BreakdownTip title={RES_LABELS[rk]} breakdown={computed.char.resistencias[rk]}>
                            {tot}
                          </BreakdownTip>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AnimaPlate>

          {/* Lenguas */}
          <AnimaPlate
            title="Lenguas"
            headerVariant="italic"
            right={
              <span className="font-mono text-[10.5px] text-muted tabular-nums">
                {sheet.general.idiomas.length}/{computed.char.idiomasMax}
              </span>
            }
          >
            <div className="p-2 text-xs">
              {sheet.general.idiomas.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('resumen')}
                  className="text-muted hover:text-primary cursor-pointer"
                >
                  Sin idiomas registrados · editar en Resumen →
                </button>
              ) : (
                <p className="text-foreground leading-snug">
                  {sheet.general.idiomas.join(', ')}
                </p>
              )}
              {sheet.general.idiomasNotas && (
                <p className="text-[11px] text-muted italic mt-1 whitespace-pre-line">
                  {sheet.general.idiomasNotas}
                </p>
              )}
            </div>
          </AnimaPlate>
        </div>

        {/* COLUMNA 2 (CENTRO): Vitales 2×2 + Habilidades de Combate + Puntos de Creación + Notas/Destino */}
        <div className="lg:col-span-4 xl:col-span-1 space-y-2.5 min-w-0">
          {/* Fila superior central fiel a `drago_Principal.png` con encabezados finos de manual */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <AnimaPlate title="Puntos de Vida" headerVariant="rule" className="text-center">
              <div className="py-2 px-2">
                <BreakdownTip
                  title="Puntos de Vida"
                  breakdown={computed.char.pv}
                  buttonClassName="text-2xl font-bold text-foreground tabular-nums leading-tight"
                >
                  {computed.char.pv.total}
                </BreakdownTip>
                <div className="text-[10px] text-muted truncate mt-0.5">Base + CON + Cat.</div>
              </div>
            </AnimaPlate>
            <AnimaPlate title="Regeneración" headerVariant="rule" className="text-center">
              <div className="py-2 px-2">
                <BreakdownTip
                  title="Regeneración"
                  breakdown={computed.char.regeneracion}
                  buttonClassName="text-2xl font-bold text-foreground tabular-nums leading-tight"
                >
                  {computed.char.regeneracion.total}
                </BreakdownTip>
                <div className="text-[10px] text-muted truncate mt-0.5">{computed.char.regeneracionTexto}</div>
              </div>
            </AnimaPlate>
            <AnimaPlate
              title="Movimiento"
              headerVariant="rule"
              className="text-center"
              right={<WikiHelpButton slug="tipo-de-movimiento-e-indice-de-peso" label="Movimiento y Carga" />}
            >
              <div className="py-2 px-2">
                <div className="text-2xl font-bold text-foreground tabular-nums leading-tight">
                  {computed.char.tipoMovimiento.total}
                </div>
                <div className="text-[10px] text-muted truncate mt-0.5">{computed.char.movimientoTexto}</div>
              </div>
            </AnimaPlate>
            <AnimaPlate
              title="Cansancio"
              headerVariant="rule"
              className="text-center"
              right={<WikiHelpButton slug="cansancio-y-recuperacion" label="Cansancio y Recuperación" />}
            >
              <div className="py-2 px-2">
                <BreakdownTip
                  title="Cansancio"
                  breakdown={computed.char.cansancio}
                  buttonClassName="text-2xl font-bold text-foreground tabular-nums leading-tight"
                >
                  {computed.char.cansancio.total}
                </BreakdownTip>
                <div className="text-[10px] text-muted truncate mt-0.5">{computed.char.numAcciones} acc. / turno</div>
              </div>
            </AnimaPlate>
          </div>

          {/* Habilidades de Combate (título con filete fino + cifras unificadas en tinta) */}
          <AnimaPlate
            title="Habilidades de Combate"
            headerVariant="rule"
            right={
              <button
                type="button"
                onClick={() => setActiveTab('combate')}
                className="text-[10.5px] text-muted hover:text-primary cursor-pointer"
              >
                Combate →
              </button>
            }
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border tabular-nums">
              <div className="px-3 py-2 text-center">
                <div className="text-[10.5px] text-muted">H. Ataque</div>
                <div className="text-xl font-bold text-foreground leading-tight mt-0.5">{computed.dev.primarias.HA?.total ?? 0}</div>
              </div>
              <div className="px-3 py-2 text-center">
                <div className="text-[10.5px] text-muted">H. Parada</div>
                <div className="text-xl font-bold text-foreground leading-tight mt-0.5">{computed.dev.primarias.HP?.total ?? 0}</div>
              </div>
              <div className="px-3 py-2 text-center">
                <div className="text-[10.5px] text-muted">H. Esquiva</div>
                <div className="text-xl font-bold text-foreground leading-tight mt-0.5">{computed.dev.primarias.HE?.total ?? 0}</div>
              </div>
              <div className="px-3 py-2 text-center">
                <div className="text-[10.5px] text-muted">Ll. Armadura</div>
                <div className="text-xl font-bold text-foreground leading-tight mt-0.5">{computed.dev.primarias.LlevarArmadura?.total ?? 0}</div>
              </div>
            </div>
            <div className="border-t border-border bg-surface-elevated/55 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                <span className="text-muted">Arma desarrollada:</span>{' '}
                <strong className="font-display font-semibold text-foreground">
                  {sheet.armaDesarrollada || 'Desarmado'}
                </strong>
              </span>
              <span className="text-muted tabular-nums">
                Acciones por turno: <strong className="text-foreground">{computed.char.numAcciones}</strong>
              </span>
            </div>
          </AnimaPlate>

          {/* Puntos de Creación — calco exacto de `Principal!C34:J53` */}
          <AnimaPlate
            title="Puntos de Creación"
            right={
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <WikiHelpButton
                  slug="ventajas-desventajas-y-legados"
                  label="Ventajas, Desventajas y Legados"
                  tone="band"
                />
                <span
                  className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-[2px] tabular-nums ${
                    computed.pcResumen.libres < 0
                      ? 'bg-danger text-primary-foreground'
                      : 'bg-surface/15 text-[var(--band-fg)] border border-brass/50'
                  }`}
                >
                  {computed.pcResumen.libres} PC libres
                </span>
                <button
                  type="button"
                  onClick={() => openAdvantagesAt('ventajas', 'Comunes')}
                  aria-label="Añadir ventaja / desv."
                  title="Elegir ventajas, desventajas y legados de sangre"
                  className="text-[11px] font-semibold bg-surface text-foreground px-2.5 py-0.5 rounded-[2px] border border-brass cursor-pointer hover:opacity-90"
                >
                  + Añadir
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
              {/* COLUMNA IZQUIERDA: Comunes (C35:F42) -> Don/Psíquicas (C43:F49) -> Desventajas (C50:F53) */}
              <div className="flex flex-col divide-y divide-border">
                {/* 1. Ventajas Comunes */}
                <div className="p-2.5 space-y-1 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted border-b border-border/70 pb-0.5">
                    <span>Ventajas Comunes ({categorizedVentajas.comunes.length})</span>
                    <button
                      type="button"
                      onClick={() => openAdvantagesAt('ventajas', 'Comunes')}
                      className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      + Comunes
                    </button>
                  </div>
                  {categorizedVentajas.comunes.length === 0 ? (
                    <p className="text-[11px] text-muted/80 py-0.5 italic">Ninguna ventaja común.</p>
                  ) : (
                    <ul className="divide-y divide-border/45">
                      {categorizedVentajas.comunes.map(({ name, idx }) => (
                        <li key={`vc-${name}-${idx}`} className="py-0.5 flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-foreground">{name}</span>
                          <button
                            type="button"
                            aria-label={`Quitar ventaja ${name}`}
                            onClick={() =>
                              updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, i) => i !== idx) }))
                            }
                            className="text-muted hover:text-danger cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* 2. Ventajas de Don / Psíquicas */}
                <div className="p-2.5 space-y-1 flex-1 bg-surface-elevated/25">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted border-b border-border/70 pb-0.5">
                    <span>Ventajas: Don / Psíquicas ({categorizedVentajas.donPsi.length})</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openAdvantagesAt('ventajas', 'Don')}
                        className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer"
                      >
                        + Don
                      </button>
                      <span className="text-border-strong">·</span>
                      <button
                        type="button"
                        onClick={() => openAdvantagesAt('ventajas', 'Psiquicos')}
                        className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer"
                      >
                        + Psi
                      </button>
                    </div>
                  </div>
                  {categorizedVentajas.donPsi.length === 0 ? (
                    <p className="text-[11px] text-muted/80 py-0.5 italic">
                      Sin ventajas sobrenaturales.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border/45">
                      {categorizedVentajas.donPsi.map(({ name, idx, tipo }) => (
                        <li key={`vd-${name}-${idx}`} className="py-0.5 flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-foreground">
                            {name}{' '}
                            <span className="text-[10px] font-normal text-muted">({tipo === 'Don' ? 'Don' : 'Psi'})</span>
                          </span>
                          <button
                            type="button"
                            aria-label={`Quitar ventaja ${name}`}
                            onClick={() =>
                              updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, i) => i !== idx) }))
                            }
                            className="text-muted hover:text-danger cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* 3. Desventajas (C50:F53 — cabecera oscura como el Excel) */}
                <div>
                  <div className="flex items-center justify-between px-2.5 py-1 bg-surface-elevated border-b border-border/80 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => openAdvantagesAt('desventajas')}
                      className="text-foreground hover:text-primary cursor-pointer"
                    >
                      Desventajas
                    </button>
                    <span className={`tabular-nums ${sheet.desventajas.length > 3 ? 'text-danger' : 'text-muted'}`}>
                      {sheet.desventajas.length}/3 (+{computed.pcResumen.desventajas} PC)
                    </span>
                  </div>
                  <div className="p-2.5">
                    {sheet.desventajas.length === 0 ? (
                      <p className="text-[11px] text-muted/80 italic">Ninguna desventaja.</p>
                    ) : (
                      <ul className="divide-y divide-border/45">
                        {sheet.desventajas.map((v, i) => (
                          <li key={`${v}-${i}`} className="py-0.5 flex items-center justify-between gap-2 text-xs">
                            <span className="truncate text-foreground">{v}</span>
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
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {(sheet.desventajas.length > 3 || armaExclusivaInvalid) && (
                      <div className="mt-1.5 pt-1 border-t border-danger/30 flex flex-col gap-0.5">
                        {sheet.desventajas.length > 3 && (
                          <InlineAlert source="Principal!C51:C53" testId="inline-alert-principal-desv">
                            Máximo 3 desventajas permitidas ({sheet.desventajas.length}/3)
                          </InlineAlert>
                        )}
                        {armaExclusivaInvalid && (
                          <InlineAlert source="Principal!C51:C53" testId="inline-alert-principal-arma-excl">
                            Arma exclusiva no permitida para {firstCatName}
                          </InlineAlert>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* COLUMNA DERECHA: Trasfondo (G35:J40) -> Legados de Sangre (G41:J47) -> Bonos / PCs lib. / AGI..VOL (G48:J53) */}
              <div className="flex flex-col divide-y divide-border">
                {/* 1. Ventajas de Trasfondo */}
                <div className="p-2.5 space-y-1 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted border-b border-border/70 pb-0.5">
                    <span>Ventajas de Trasfondo ({categorizedVentajas.trasfondo.length})</span>
                    <button
                      type="button"
                      onClick={() => openAdvantagesAt('ventajas', 'Trasfondo')}
                      className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      + Trasfondo
                    </button>
                  </div>
                  {categorizedVentajas.trasfondo.length === 0 ? (
                    <p className="text-[11px] text-muted/80 py-0.5 italic">Sin ventajas de trasfondo.</p>
                  ) : (
                    <ul className="divide-y divide-border/45">
                      {categorizedVentajas.trasfondo.map(({ name, idx }) => (
                        <li key={`vt-${name}-${idx}`} className="py-0.5 flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-foreground">{name}</span>
                          <button
                            type="button"
                            aria-label={`Quitar ventaja ${name}`}
                            onClick={() =>
                              updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, i) => i !== idx) }))
                            }
                            className="text-muted hover:text-danger cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* 2. Legados de Sangre (dentro del bloque de Puntos de Creación) */}
                <div className="p-2.5 space-y-1 flex-1 bg-surface-elevated/25">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted border-b border-border/70 pb-0.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span>Legados de Sangre ({sheet.legados.length})</span>
                      {sheet.legados.length > 0 && !sheet.sinAjusteLegados && (
                        <span className="tabular-nums font-medium text-danger text-[10.5px]">
                          {sheet.ajusteLegadosComoNivel ? '+1 Nv' : '+1 PC c/u'}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => openAdvantagesAt('ventajas', 'Legados')}
                      className="text-[10.5px] font-medium text-danger hover:underline cursor-pointer"
                    >
                      + Legado
                    </button>
                  </div>
                  {sheet.legados.length === 0 ? (
                    <p className="text-[11px] text-muted/80 py-0.5 italic">Sin legados.</p>
                  ) : (
                    <ul className="divide-y divide-border/45">
                      {sheet.legados.map((l) => {
                        const def = ADVANTAGES_DATA.legadosDeSangre.find((x) => x.nombre === l);
                        return (
                          <li key={l} className="py-1 flex items-start justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="italic font-medium text-foreground/95 truncate">{l}</div>
                              {(def?.resumenEfectos || def?.descripcion) && (
                                <div className="text-[10.5px] text-muted leading-snug line-clamp-2">
                                  {def.resumenEfectos || def.descripcion}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label={`Quitar legado ${l}`}
                              onClick={() =>
                                updateActive((s) => ({ ...s, legados: s.legados.filter((x) => x !== l) }))
                              }
                              className="text-muted hover:text-danger cursor-pointer shrink-0 mt-0.5"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {computed.char.recordatorioAfinidadElemental && (
                    <div className="mt-1 text-[10.5px] italic text-danger border-t border-border/50 pt-1">
                      {computed.char.recordatorioAfinidadElemental}
                    </div>
                  )}
                </div>

                {/* 3. Bonos a Características (J48), PCs liberalizados (J49) y AGI..VOL (G50:J53) */}
                <div>
                  <div className="flex items-center justify-between px-2.5 py-1 bg-surface-elevated border-b border-border/70 text-[11px] font-semibold">
                    <span>Bonos a Características</span>
                    <span
                      className={`font-mono tabular-nums ${computed.char.bonosCaractDisponibles < 0 ? 'text-danger' : 'text-foreground'}`}
                      title={`Asignados: ${bonoCaractTotal} · Disponibles (Principal!J48): ${computed.char.bonosCaractDisponibles}`}
                    >
                      {computed.char.bonosCaractDisponibles}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-2.5 py-1 bg-surface-elevated/60 border-b border-border/70 text-[11px] font-semibold">
                    <label htmlFor="pcs-liberalizados-input" className="cursor-pointer">
                      PCs liberalizados
                    </label>
                    <input
                      id="pcs-liberalizados-input"
                      type="number"
                      className="w-14 h-5 px-1 text-right font-mono text-[11px] tabular-nums bg-surface border border-border rounded-[2px] text-foreground"
                      value={sheet.pcExtraManual}
                      onChange={(e) =>
                        updateActive((s) => ({ ...s, pcExtraManual: Number(e.target.value) || 0 }))
                      }
                    />
                  </div>
                  <div className="px-2.5 py-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px] font-mono tabular-nums">
                    {(['AGI', 'INT', 'CON', 'PER', 'DES', 'POD', 'FUE', 'VOL'] as StatKey[]).map((k) => (
                      <div key={k} className="flex items-center justify-between border-b border-border/40">
                        <span className="font-semibold text-foreground">{k}</span>
                        <span className={sheet.bonosCaractNivel[k] ? 'font-bold text-foreground' : 'text-muted/60'}>
                          {sheet.bonosCaractNivel[k] || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {computed.pcResumen.libres < 0 && (
              <div className="px-3 py-1 border-t border-danger/40 bg-danger-soft/60 text-right">
                <InlineAlert align="right" source="Principal!J34" testId="inline-alert-principal-pc">
                  Exceso de Puntos de Creación ({computed.pcResumen.gastados} / {computed.pcResumen.base + computed.pcResumen.desventajas} PC)
                </InlineAlert>
              </div>
            )}
          </AnimaPlate>

          {/* Notas Principal y Experiencia / Fama */}
          <AnimaPlate
            title="Notas Principal"
            headerVariant="italic"
            right={
              <span className="inline-flex items-center gap-2 font-mono text-[10.5px] text-muted">
                {canLevelUp ? (
                  <InlineAlert tone="success" source="General!X14" testId="inline-alert-general-xp">
                    ¡Subida de Nivel!
                  </InlineAlert>
                ) : hasCurtido && sheet.general.experienciaActual === 0 ? (
                  <InlineAlert tone="danger" source="General!X14" testId="inline-alert-general-xp">
                    Suma experiencia de Curtido (50 por PC)
                  </InlineAlert>
                ) : null}
                <span>PX {sheet.general.experienciaActual}</span>
              </span>
            }
          >
            <div className="p-2.5 flex flex-col gap-2 text-xs">
              <textarea
                rows={2}
                value={sheet.notas.principal}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, notas: { ...s.notas, principal: e.target.value } }))
                }
                placeholder="Anotaciones de la hoja Principal…"
                className="w-full bg-surface-elevated/40 border border-border rounded-[2px] px-2 py-1 text-xs text-foreground placeholder:text-muted/70 focus-visible:outline-1 focus-visible:outline-primary"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted border-t border-border/70 pt-1.5 tabular-nums">
                <span>Fama: <strong className="text-foreground">{sheet.general.fama}</strong> ({computed.char.famaReconocimiento})</span>
                <span className="inline-flex items-center gap-1">
                  Salud mental: <strong className="text-foreground">{computed.char.saludMental}</strong> ({computed.char.umbralCordura})
                  <WikiHelpButton slug="cordura-y-locura" label="Salud Mental y Cordura" />
                </span>
              </div>
            </div>
          </AnimaPlate>
        </div>

        {/* COLUMNA 3 (DERECHA): Habilidades Secundarias completas (exacto a `drago_Principal.png`!) */}
        <AnimaPlate
          title="Habilidades Secundarias"
          className="lg:col-span-4 xl:col-span-1"
          right={
            <span className="inline-flex items-center gap-1.5">
              <WikiHelpButton
                slug="habilidades-secundarias-y-dificultades"
                label="Habilidades Secundarias"
                tone="band"
              />
              <button
                type="button"
                onClick={() => setActiveTab('pds')}
                className="text-[10.5px] opacity-85 hover:opacity-100 cursor-pointer"
              >
                Editar en PDs →
              </button>
            </span>
          }
        >
          <div
            className="max-h-[588px] overflow-y-auto table-wrapper"
            role="region"
            tabIndex={0}
            aria-label="Resumen de habilidades secundarias"
          >
            <table className="anima-table text-[11.5px]">
              <thead>
                <tr>
                  <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border">Habilidad</th>
                  <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border text-right w-11">Pen.</th>
                  <th className="!bg-none !bg-surface-elevated !text-muted !font-sans !text-[10px] !py-1 !border-border text-right w-12">Total</th>
                </tr>
              </thead>
              <tbody>
                {groupSecondarySkills(computed.secondary.skills.filter((sk) => sk.oficial)).map(({ group, items }) => (
                  <React.Fragment key={group}>
                    <tr className="!bg-surface-muted/80">
                      <th
                        colSpan={3}
                        scope="colgroup"
                        className="!py-0.5 !px-2.5 !bg-surface-muted/80 font-display text-[11px] font-semibold italic text-primary border-y border-border"
                      >
                        {group} <span className="font-sans not-italic font-normal text-muted ml-1 text-[10px]">({items.length})</span>
                      </th>
                    </tr>
                    {items.map((sk) => (
                      <tr key={sk.orden}>
                        <th scope="row" className="!py-[2.5px] !px-2.5 font-normal">
                          <span className="text-foreground">{sk.nombre}</span>{' '}
                          <span className="text-[9.5px] font-mono text-muted">{sk.caracteristica}</span>
                        </th>
                        <td className="!py-[2.5px] !px-1.5 text-right tabular-nums text-danger text-[10.5px]">
                          {sk.penalizadorEquipo !== 0 ? sk.penalizadorEquipo : ''}
                        </td>
                        <td className={`!py-[2.5px] !px-2.5 text-right font-semibold tabular-nums ${sk.total < 0 ? 'text-danger' : sk.total > 0 ? 'text-foreground' : 'text-muted'}`}>
                          {sk.total}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </AnimaPlate>
      </div>

      {/* Separador de capítulo estilo Anima hacia Página 2: Capacidades Innatas */}
      <AnimaDiamondRule className="pt-1" />

      <CollapsibleSection
        title="Capacidades Innatas y Criaturas (Página 2)"
        subtitle={`Tipo: ${sheet.general.tipoCriatura || 'Natural'} · Gnosis ${sheet.general.gnosis}`}
        defaultOpen={showCreatureSection}
        badge={
          <Badge variant="neutral" className="tabular-nums bg-surface/15 text-[var(--band-fg)] border-brass/40">
            {computed.creatures.pcEsenciales} PC · {computed.creatures.pdPoderes} PD
          </Badge>
        }
        rightSlot={
          <>
            <Button size="sm" variant="secondary" onClick={() => setCreaturePickerMode('esencial')}>
              <Plus className="h-3 w-3" aria-hidden="true" />
              Esencial
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setCreaturePickerMode('poder')}>
              <Plus className="h-3 w-3" aria-hidden="true" />
              Poder criatura
            </Button>
          </>
        }
      >
        <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-border text-xs">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-muted">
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
          <div className="pt-3 md:pt-0 md:pl-4 space-y-1.5">
            <div className="text-[11px] font-semibold text-muted">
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
        {creaturePowersOver && (
          <div className="px-3.5 py-1.5 border-t border-danger/40 bg-danger-soft/60 text-right">
            <InlineAlert align="right" source="Principal!V70" testId="inline-alert-principal-powers">
              Exceso de PDs en Poderes ({computed.creatures.pdPoderes} / {Math.floor(computed.dev.pdTotales / 2)} PD)
            </InlineAlert>
          </div>
        )}
      </CollapsibleSection>

      {/* DRAWER: Edición de datos generales + retrato + reglas opcionales */}
      <SlideOverDrawer
        open={identityDrawerOpen}
        onClose={() => setIdentityDrawerOpen(false)}
        title="Datos generales y origen"
        subtitle="Hoja General / Principal — raza, raíces culturales, retrato y naturaleza del ser"
      >
        <div className="space-y-4">
          <PortraitUrlField
            value={sheet.general.retratoDataUrl}
            name={sheet.general.nombre}
            onChange={(url) => updateActive((s) => ({ ...s, general: { ...s.general, retratoDataUrl: url } }))}
          />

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
              <div className="flex items-center gap-1.5">
                <Select
                  className="flex-1"
                  value={sheet.general.raza}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, raza: e.target.value } }))}
                >
                  {baseRaces.map((r) => (
                    <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                  ))}
                </Select>
                <WikiHelpButton slug="razas-y-nephilim" label="Razas y Nephilim" />
              </div>
            </Field>
            <Field label="Nephilim">
              <div className="flex items-center gap-1.5">
                <Select
                  className="flex-1"
                  value={sheet.general.nephilim}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, nephilim: e.target.value } }))}
                >
                  <option value="">Ninguno</option>
                  {nephilimRaces.map((r) => (
                    <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                  ))}
                </Select>
                <WikiHelpButton slug="razas-perdidas-devah-vetala-tuan-dalyr" label="Razas Perdidas" />
              </div>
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
              label="Sin ajuste de legados (Personalización!L7)"
              checked={sheet.sinAjusteLegados}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteLegados: v }))}
            />
            <ToggleSwitch
              label="Legados: +1 Ajuste Nivel (No = +1 PC c/u, Y24)"
              checked={sheet.ajusteLegadosComoNivel}
              onChange={(v) => updateActive((s) => ({ ...s, ajusteLegadosComoNivel: v }))}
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
            <div className="rounded-[3px] border border-border bg-surface-elevated px-3.5 py-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-muted">Final / Bono</div>
                <div className="text-2xl font-semibold tabular-nums text-primary">
                  <BreakdownTip
                    title={STAT_LABELS[editingStat]}
                    breakdown={computed.char.stats[editingStat].breakdown}
                  >
                    {computed.char.stats[editingStat].final}
                  </BreakdownTip>{' '}
                  <span className="text-base font-medium text-foreground">
                    ({computed.char.stats[editingStat].bonus >= 0 ? '+' : ''}
                    {computed.char.stats[editingStat].bonus})
                  </span>
                </div>
              </div>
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

      {/* MODAL UNIFICADO: Ventajas (Comunes, Con Don, Psíquicas, Trasfondo, Legados) y Desventajas */}
      <ModalDialog
        open={advPickerOpen}
        onClose={() => setAdvPickerOpen(false)}
        title="Ventajas y Desventajas"
        className="modal-dialog-wide"
      >
        <AdvantageBrowserPanel
          ventajas={sheet.ventajas}
          desventajas={sheet.desventajas}
          legados={sheet.legados}
          initialTab={advInitialTab}
          initialSection={advInitialSection}
          ajusteLegadosComoNivel={sheet.ajusteLegadosComoNivel}
          onChangeAjusteLegadosComoNivel={(val) =>
            updateActive((s) => ({ ...s, ajusteLegadosComoNivel: val }))
          }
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
          onToggleLegado={(nombre) =>
            updateActive((s) => ({
              ...s,
              legados: s.legados.includes(nombre)
                ? s.legados.filter((x) => x !== nombre)
                : [...s.legados, nombre],
            }))
          }
        />
      </ModalDialog>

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
      <LevelUpDialog
        open={levelUpOpen}
        onClose={() => setLevelUpOpen(false)}
        sheet={sheet}
        computed={computed}
      />
    </div>
  );
}
