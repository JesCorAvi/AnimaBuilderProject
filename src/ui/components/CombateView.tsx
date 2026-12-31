import * as React from 'react';
import { Pencil, Plus, Shield, SlidersHorizontal, Swords, Trash2 } from 'lucide-react';
import { COMBAT_ARTS_DATA, CORE_TABLES, EQUIPMENT_DATA } from '@/data';
import {
  DAMAGE_TYPE_KEYS,
  checkArsMagnusEligibility,
  checkMartialArtEligibility,
  checkMartialArtWeaponTableEligibility,
  checkWeaponEligibility,
  getMaxMartialArtsAllowed,
  normText,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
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
  SectionTitle,
  Select,
  Textarea,
  ToggleSwitch,
} from '@/ui/primitives/ui';

export function CombateView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { combat } = computed;

  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [weaponPickerOpen, setWeaponPickerOpen] = React.useState(false);
  const [armorPickerOpen, setArmorPickerOpen] = React.useState(false);
  const [artPickerOpen, setArtPickerOpen] = React.useState(false);
  const [arsPickerOpen, setArsPickerOpen] = React.useState(false);
  const [amWpnPickerOpen, setAmWpnPickerOpen] = React.useState(false);
  const [editingWeaponId, setEditingWeaponId] = React.useState<string | null>(null);
  const [customWeaponDrawer, setCustomWeaponDrawer] = React.useState(false);
  const [calcDmg, setCalcDmg] = React.useState<number>(60);
  const [calcPct, setCalcPct] = React.useState<number>(50);

  const [newTablaArma, setNewTablaArma] = React.useState(CORE_TABLES.tablasArmas[0]?.nombre ?? '');
  const [newTablaOpcion, setNewTablaOpcion] = React.useState('');
  const [newEstilo, setNewEstilo] = React.useState(COMBAT_ARTS_DATA.tablasEstilo[0]?.nombre ?? '');

  const [cwName, setCwName] = React.useState('');
  const [cwDmg, setCwDmg] = React.useState(40);
  const [cwTurn, setCwTurn] = React.useState(0);

  const weaponCatalog = React.useMemo<CatalogItem[]>(() => {
    const official = EQUIPMENT_DATA.armasYEscudos.map((w) => ({
      id: `std-${w.nombre}`,
      title: w.nombre,
      group: w.categoria || 'Armas',
      subtitle: `${w.tipologia1}${w.tipologia2 && w.tipologia2 !== '-' ? ` / ${w.tipologia2}` : ''}`,
      metaBadge: `Daño ${w.dano}`,
      metaVariant: 'primary' as const,
      details: [
        { label: 'Daño base', value: String(w.dano) },
        { label: 'Turno', value: String(w.turno) },
        { label: 'FUE req.', value: `${w.fueReq}${w.fueReq2M ? ` (${w.fueReq2M} 2M)` : ''}` },
        { label: 'Crítico', value: `${w.critico1}${w.critico2 !== '-' ? `/${w.critico2}` : ''}` },
        { label: 'Entereza', value: String(w.entereza) },
        { label: 'Rotura', value: String(w.rotura) },
      ],
      description: w.especial || 'Sin propiedades especiales.',
      actionLabel: 'Equipar arma / escudo',
      eligibility: checkWeaponEligibility(w.nombre, sheet, computed),
    }));
    const custom = sheet.combate.armasPersonalizadas.map((w) => ({
      id: `cus-${w.nombre}`,
      title: w.nombre,
      group: 'Personalizadas',
      subtitle: `${w.tipologia1}`,
      metaBadge: `Daño ${w.dano}`,
      metaVariant: 'success' as const,
      description: w.especial || 'Arma personalizada.',
      actionLabel: 'Equipar arma personalizada',
    }));
    return [...custom, ...official];
  }, [sheet, computed]);

  const armorCatalog = React.useMemo<CatalogItem[]>(() => {
    const official = EQUIPMENT_DATA.armaduras.map((a) => ({
      id: `arm-${a.nombre}`,
      title: a.nombre,
      group: a.clase || 'Armadura',
      subtitle: `${a.localizacion} · Req. ${a.requerimiento}`,
      metaBadge: a.clase,
      metaVariant: a.clase === 'Dura' ? ('warning' as const) : ('neutral' as const),
      details: [
        { label: 'FIL', value: String(a.ta.FIL) },
        { label: 'CON', value: String(a.ta.CON) },
        { label: 'PEN', value: String(a.ta.PEN) },
        { label: 'CAL', value: String(a.ta.CAL) },
        { label: 'ELE', value: String(a.ta.ELE) },
        { label: 'FRI / ENE', value: `${a.ta.FRI} / ${a.ta.ENE}` },
        { label: 'Req.', value: String(a.requerimiento) },
        { label: 'Pen. Nat.', value: String(a.penNatural) },
        { label: 'Rest. Mov.', value: String(a.restMovimiento) },
      ],
      description: `Entereza ${a.entereza} · Presencia ${a.presencia}.`,
      actionLabel: 'Equipar armadura',
    }));
    return official;
  }, []);

  const artCatalog = React.useMemo<CatalogItem[]>(
    () =>
      COMBAT_ARTS_DATA.artesMarciales.map((a) => ({
        id: `am-${a.fila}-${a.nombre}`,
        title: a.nombre,
        group: a.categoria || 'Artes Marciales',
        subtitle: `HA ${a.ha} · HP ${a.hp} · HE ${a.he}`,
        metaBadge: `${a.cmTotal} CM`,
        metaVariant: 'ki',
        description: a.descripcionPdf || a.especial || 'Arte marcial oficial.',
        isAdded: sheet.combate.artesMarciales.includes(a.nombre),
        eligibility: checkMartialArtEligibility(a.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const arsCatalog = React.useMemo<CatalogItem[]>(
    () =>
      COMBAT_ARTS_DATA.arsMagnus.map((a) => ({
        id: `ars-${a.fila}-${a.nombre}`,
        title: a.nombre,
        group: a.categoria || 'Ars Magnus',
        subtitle: `${a.pd} PD · ${a.cm} CM`,
        metaBadge: `${a.cm} CM`,
        metaVariant: 'danger',
        description: a.descripcionPdf || a.descripcion || 'Técnica Ars Magnus.',
        isAdded: sheet.combate.arsMagnus.includes(a.nombre),
        eligibility: checkArsMagnusEligibility(a.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const amWpnCatalog = React.useMemo<CatalogItem[]>(
    () =>
      COMBAT_ARTS_DATA.tablasArmasAM.map((t) => ({
        id: `amw-${t.nombre}`,
        title: t.nombre,
        group: t.categoria || 'Armas AM',
        subtitle: `${t.arteMarcial || 'General'} · ${t.coste} PD`,
        metaBadge: `${t.coste} PD`,
        metaVariant: 'ki',
        description: t.descripcion || `Tabla de arma de Artes Marciales. Requiere: ${t.arteMarcial || '—'}.`,
        isAdded: sheet.combate.tablasArmasAM.includes(t.nombre),
        eligibility: checkMartialArtWeaponTableEligibility(t.nombre, sheet),
      })),
    [sheet],
  );

  const maxMA = getMaxMartialArtsAllowed(computed);
  const hardArmorCount = combat.armaduras.filter((a) => a.clase === 'Dura').length;

  const editingWeaponIdx = sheet.combate.armas.findIndex((w) => w.id === editingWeaponId);
  const editingWeapon = editingWeaponIdx >= 0 ? sheet.combate.armas[editingWeaponIdx] : null;
  const editingWeaponComp = editingWeaponIdx >= 0 ? combat.armas[editingWeaponIdx] : null;

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<Swords className="h-4 w-4 text-primary" aria-hidden="true" />}
        title="Combate"
        meta={`Arma desarrollada: ${sheet.armaDesarrollada || 'Ninguna'}`}
        actions={
          <>
            <WikiHelpButton slug="ataque-y-defensa" label="Ataque y Defensa" />
            <Button variant="outline" size="sm" onClick={() => setCustomWeaponDrawer(true)}>
              + Arma personalizada
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              Ajustes
            </Button>
          </>
        }
      />

      {/* Resumen tipográfico compacto de penalizadores y estado */}
      <div className="rounded-[3px] border border-border bg-surface px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
        <span>
          <span className="text-muted">Pen. Físico </span>
          <strong className={combat.penArmaduraFisico < 0 ? 'text-danger' : 'text-success'}>
            {combat.penArmaduraFisico}
          </strong>
        </span>
        <span className="h-3 w-px bg-border hidden sm:inline" aria-hidden="true" />
        <span>
          <span className="text-muted">Pen. Natural </span>
          <strong className={combat.penNaturalTotal < 0 ? 'text-warning' : 'text-success'}>
            {combat.penNaturalTotal}
          </strong>
        </span>
        <span className="h-3 w-px bg-border hidden sm:inline" aria-hidden="true" />
        <span>
          <span className="text-muted">Rest. Mov. </span>
          <strong className="text-foreground">-{combat.restMovimientoFinal}</strong>
        </span>
        {(sheet.combate.modATA !== 0 || sheet.combate.modFisico !== 0) && (
          <>
            <span className="h-3 w-px bg-border hidden sm:inline" aria-hidden="true" />
            <Badge variant="warning">
              Mod ATA {sheet.combate.modATA} · Fís {sheet.combate.modFisico}
            </Badge>
          </>
        )}
        <span className="ml-auto text-muted">
          Tablas y Artes <strong className="text-primary">{combat.pdTablasYArtes} PD</strong> ·{' '}
          <strong className="text-foreground">{combat.cmArtesYArs} CM</strong>
        </span>
      </div>

      {/* Armas y Escudos Equipados — Cuadrícula 2 columnas de tarjetas fiel a `07_Combate.png` */}
      <CollapsibleSection
        title="Armas y Escudos Equipados"
        badge={<Badge variant="primary">{sheet.combate.armas.length}</Badge>}
        rightSlot={
          <span className="inline-flex items-center gap-1.5">
            <WikiHelpButton slug="armas-escudos-y-rotura" label="Armas, Escudos y Rotura" />
            <Button size="sm" onClick={() => setWeaponPickerOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Equipar
            </Button>
          </span>
        }
      >
        {sheet.combate.armas.length === 0 ? (
          <div className="p-6 text-sm text-muted">
            Sin armas equipadas. Pulsa «Equipar» para abrir el catálogo de 173 armas y escudos.
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {sheet.combate.armas.map((eq, idx) => {
              const comp = combat.armas[idx];
              if (!comp) return null;
              return (
                <div
                  key={eq.id}
                  className="anima-plate overflow-hidden flex flex-col justify-between"
                >
                  <div className="anima-band !py-1.5">
                    <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                      <strong className="font-title text-[12px] font-semibold tracking-[0.04em] text-[var(--band-fg)] truncate">
                        {comp.nombre}
                      </strong>
                      {eq.calidad > 0 && <span className="font-mono text-[11px] text-brass font-semibold">+{eq.calidad}</span>}
                      <span className="text-[10px] px-1.5 py-0.5 rounded-[2px] border border-brass/40 bg-surface/15 text-[var(--band-fg)]">
                        {comp.conocida}
                      </span>
                      {comp.penFUE < 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-[2px] bg-danger text-primary-foreground">
                          FUE {comp.penFUE}
                        </span>
                      )}
                      {combat.warnings.some((w) => w.id === `weapon-size-${eq.id}`) && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-[2px] bg-danger text-primary-foreground italic">
                          Tam. excesivo
                        </span>
                      )}
                    </div>
                    <div className="inline-flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Editar ${comp.nombre}`}
                        onClick={() => setEditingWeaponId(eq.id)}
                        className="h-6 w-6 inline-flex items-center justify-center rounded-[2px] text-[var(--band-fg)]/80 hover:text-[var(--band-fg)] hover:bg-surface/15 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Quitar arma ${comp.nombre}`}
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            combate: { ...s.combate, armas: s.combate.armas.filter((w) => w.id !== eq.id) },
                          }))
                        }
                        className="h-6 w-6 inline-flex items-center justify-center rounded-[2px] text-[var(--band-fg)]/80 hover:text-[var(--band-fg)] hover:bg-surface/15 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="p-2.5 space-y-2">
                    <div className="text-[11px] text-muted flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>
                        {eq.manos} · Tam. {eq.tamano} · Crít.: {comp.critico1}
                        {comp.critico2 !== '-' ? `/${comp.critico2}` : ''}
                      </span>
                      {eq.esEscudo && (
                        <Badge variant="neutral" className="text-[9.5px] py-0 px-1.5">Escudo</Badge>
                      )}
                      {eq.municion && (
                        <span className="text-foreground/85 font-medium">
                          · Munición: {eq.municion}
                          {eq.calidadMunicion ? ` +${eq.calidadMunicion}` : ''}
                        </span>
                      )}
                    </div>

                  {/* Fila de stats principales — el número dispara BreakdownTip */}
                  <div className="grid grid-cols-4 divide-x divide-border text-center rounded-[2px] border border-border-strong/50 bg-zebra py-1.5 tabular-nums">
                    <div>
                      <div className="text-[10px] text-muted">Turno</div>
                      <BreakdownTip title={`Turno ${comp.nombre}`} breakdown={comp.breakdown.turno} buttonClassName="text-lg font-bold leading-tight">
                        {comp.turnoFinal}
                      </BreakdownTip>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted">Ataque</div>
                      <BreakdownTip title={`HA ${comp.nombre}`} breakdown={comp.breakdown.ha} buttonClassName="text-lg font-bold text-foreground leading-tight">
                        {comp.haFinal}
                      </BreakdownTip>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted">{comp.defensaTipo}</div>
                      <BreakdownTip title={`HD ${comp.nombre}`} breakdown={comp.breakdown.hd} buttonClassName="text-lg font-bold leading-tight">
                        {comp.hdFinal}
                      </BreakdownTip>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted">Daño</div>
                      <BreakdownTip title={`Daño ${comp.nombre}`} breakdown={comp.breakdown.dano} buttonClassName="text-lg font-bold text-foreground leading-tight">
                        {comp.danoFinal}
                      </BreakdownTip>
                    </div>
                  </div>

                  {/* Fila inferior fiel al Excel: Ent | Rot | Pres | FUE min | TA def. */}
                  <div className="grid grid-cols-5 gap-1 text-center text-[10px] text-muted tabular-nums">
                    <div><span className="block text-[9px] uppercase">Ent</span><strong className="text-foreground">{comp.entereza}</strong></div>
                    <div><span className="block text-[9px] uppercase">Rot</span><strong className="text-foreground">{comp.rotura}</strong></div>
                    <div><span className="block text-[9px] uppercase">Pres</span><strong className="text-foreground">{comp.presencia}</strong></div>
                    <div><span className="block text-[9px] uppercase">FUE min</span><strong className="text-foreground">{comp.fueRequerida}</strong></div>
                    <div><span className="block text-[9px] uppercase">TA def</span><strong className="text-foreground">{eq.calidad > 0 ? `-${eq.calidad / 5}` : '0'}</strong></div>
                  </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {(sheet.combate.combateArmasAdicionales?.length ?? 0) > 0 && (
          <div className="px-4 pb-3 pt-2 border-t border-border/70 text-xs flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-muted uppercase text-[10px] tracking-wide">
              Combate con armas adicionales
            </span>
            {sheet.combate.combateArmasAdicionales?.map((pair, i) => (
              <span key={i} className="text-foreground">
                <strong>Hábil:</strong> {pair.manoHabil || '—'} · <strong>Torpe:</strong> {pair.manoTorpe || '—'}
              </span>
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* Armaduras, TA por zona/capa + Calculadora de Daño lado a lado (`07_Combate.png`) */}
      <CollapsibleSection
        title="Armaduras, Yelmo y Tipos de Armadura (TA)"
        badge={hardArmorCount > 1 ? <Badge variant="danger">{hardArmorCount} Duras (máx. 1)</Badge> : undefined}
        className={hardArmorCount > 1 ? 'border-danger/60' : undefined}
        rightSlot={
          <span className="inline-flex items-center gap-1.5">
            <WikiHelpButton slug="dano-y-armadura" label="Daño y Armadura" />
            <Button size="sm" variant="outline" onClick={() => setArmorPickerOpen(true)}>
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir armadura
            </Button>
          </span>
        }
      >
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-9 table-wrapper border-y border-border" role="region" tabIndex={0} aria-label="Tabla TA combinada">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th>Zona / Capa</th>
                    {DAMAGE_TYPE_KEYS.map((dt) => (
                      <th key={dt} className="text-center">{dt}</th>
                    ))}
                    <th className="text-right">Req. / Per.</th>
                  </tr>
                </thead>
                <tbody>
                  {combat.armaduras.map((arm) => (
                    <tr key={arm.id} className="text-muted">
                      <th scope="row" className="font-normal">
                        <span className="text-foreground font-medium">{arm.nombre}</span>{' '}
                        <span className="text-[10px]">({arm.clase}{arm.calidad > 0 ? ` +${arm.calidad}` : ''})</span>
                      </th>
                      {DAMAGE_TYPE_KEYS.map((dt) => (
                        <td key={dt} className="text-center tabular-nums">{arm.ta[dt]}</td>
                      ))}
                      <td className="text-right tabular-nums">{arm.requerimiento}</td>
                    </tr>
                  ))}
                  <tr className="bg-surface-elevated/60 font-semibold">
                    <th scope="row">Cabeza (yelmo + natural)</th>
                    {DAMAGE_TYPE_KEYS.map((dt) => (
                      <td key={dt} className="text-center text-sm font-bold tabular-nums">{combat.taCabeza[dt]}</td>
                    ))}
                    <td className="text-right text-xs tabular-nums text-muted">Per. {combat.penPercepcionYelmo}</td>
                  </tr>
                  <tr className="bg-surface-elevated font-bold border-t border-border-strong/60">
                    <th scope="row" className="text-foreground">TOTAL Cuerpo</th>
                    {DAMAGE_TYPE_KEYS.map((dt) => (
                      <td key={dt} className="text-center text-base font-bold text-foreground tabular-nums">{combat.taCuerpo[dt]}</td>
                    ))}
                    <td className="text-right text-xs tabular-nums text-foreground">Req. {combat.armaduraReqTotal}</td>
                  </tr>
                </tbody>
              </table>
              {combat.armaduras.filter((a) => normText(a.clase) === 'dura').length > 1 && (
                <div className="px-3 py-1 border-t border-danger/35 bg-danger-soft/60 text-right">
                  <InlineAlert align="right" source="Combate!C12:C14" testId="inline-alert-combate-dura">
                    Más de 1 armadura Dura equipada (solo aplica la mejor)
                  </InlineAlert>
                </div>
              )}
            </div>

            {/* Calculadora de daño (`Combate!AY:BE` en `07_Combate.png`) */}
            <div className="xl:col-span-3 rounded-[3px] border border-border bg-surface-elevated/45 p-3 space-y-2.5">
              <div className="text-xs font-semibold text-foreground">
                Calculadora de daño
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Daño base">
                  <Input
                    type="number"
                    min={0}
                    className="h-8 text-xs tabular-nums"
                    value={calcDmg}
                    onChange={(e) => setCalcDmg(Math.max(0, Number(e.target.value) || 0))}
                  />
                </Field>
                <Field label="% Daño">
                  <Input
                    type="number"
                    min={0}
                    step={10}
                    className="h-8 text-xs tabular-nums"
                    value={calcPct}
                    onChange={(e) => setCalcPct(Math.max(0, Number(e.target.value) || 0))}
                  />
                </Field>
              </div>
              <div className="rounded-[2px] bg-surface border border-border px-3 py-1.5 flex items-center justify-between">
                <span className="text-xs text-muted">Final</span>
                <span className="text-lg font-semibold text-danger tabular-nums">
                  {Math.floor((calcDmg * calcPct) / 100)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border">
            <Field label="Yelmo equipado">
              <Select
                value={sheet.combate.yelmo}
                onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, yelmo: e.target.value } }))}
              >
                <option value="">Sin yelmo</option>
                {EQUIPMENT_DATA.yelmos.map((y) => (
                  <option key={y.nombre} value={y.nombre}>{y.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Calidad del yelmo">
              <Select
                value={sheet.combate.yelmoCalidad}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    combate: { ...s.combate, yelmoCalidad: Number(e.target.value) || 0 },
                  }))
                }
              >
                {[0, 5, 10, 15, 20, 25, 30].map((q) => (
                  <option key={q} value={q}>+{q}</option>
                ))}
              </Select>
            </Field>
          </div>

          {sheet.combate.armaduras.length > 0 && (
            <ul className="divide-y divide-border pt-2 border-t border-border">
              {sheet.combate.armaduras.map((eq, idx) => {
                const comp = combat.armaduras[idx];
                return (
                  <li key={eq.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <strong className="text-foreground">{eq.nombre}</strong>
                      {comp && (
                        <span className="text-xs text-muted ml-2">
                          {comp.clase} · Req {comp.requerimiento} · Pen {comp.penNatural} · Ent {comp.entereza}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        className="h-8 text-xs w-20"
                        value={eq.calidad}
                        onChange={(e) =>
                          updateActive((s) => {
                            const next = [...s.combate.armaduras];
                            next[idx] = { ...next[idx], calidad: Number(e.target.value) || 0 };
                            return { ...s, combate: { ...s.combate, armaduras: next } };
                          })
                        }
                      >
                        {[0, 5, 10, 15, 20, 25, 30].map((q) => (
                          <option key={q} value={q}>+{q}</option>
                        ))}
                      </Select>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Quitar armadura ${eq.nombre}`}
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            combate: {
                              ...s.combate,
                              armaduras: s.combate.armaduras.filter((a) => a.id !== eq.id),
                            },
                          }))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CollapsibleSection>

      {/* Combate Sin Armas y Artes Marciales / Ars Magnus */}
      <CollapsibleSection
        title={`Sin Armas (${combat.sinArmas.modo}), Artes Marciales y Ars Magnus`}
        subtitle={`Equipo AM: ${sheet.combate.equipoArtesMarciales}`}
        rightSlot={
          <>
            <WikiHelpButton slug="artes-marciales" label="Artes Marciales" />
            <WikiHelpButton slug="ars-magnus" label="Ars Magnus" />
            <Button size="sm" variant="outline" onClick={() => setArtPickerOpen(true)}>
              + Arte marcial
            </Button>
            <Button size="sm" variant="outline" onClick={() => setArsPickerOpen(true)}>
              + Ars Magnus
            </Button>
            <Button size="sm" variant="outline" onClick={() => setAmWpnPickerOpen(true)}>
              + Arma AM
            </Button>
          </>
        }
      >
        <div className="p-5 space-y-5">
          <dl className="grid grid-cols-3 sm:grid-cols-6 gap-4 text-center pb-4 border-b border-border">
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">Turno</dt>
              <dd className="text-xl font-bold tabular-nums mt-0.5">{combat.sinArmas.turno}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">HA</dt>
              <dd className="text-xl font-bold text-primary tabular-nums mt-0.5">{combat.sinArmas.ha}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">HD ({combat.sinArmas.tipoDef})</dt>
              <dd className="text-xl font-bold tabular-nums mt-0.5">{combat.sinArmas.hd}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">Daño</dt>
              <dd className="text-xl font-bold text-danger tabular-nums mt-0.5">{combat.sinArmas.dano}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">Críticos</dt>
              <dd className="text-sm font-semibold mt-1">{combat.sinArmas.critico1}/{combat.sinArmas.critico2}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase text-muted">Ent / Rot</dt>
              <dd className="text-xl font-bold tabular-nums mt-0.5">{combat.sinArmas.entereza}/{combat.sinArmas.rotura}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Artes Marciales ({sheet.combate.artesMarciales.length} / {maxMA} máx.)
                </div>
                {sheet.combate.artesMarciales.length > maxMA && (
                  <Badge variant="danger">Exceso límite</Badge>
                )}
              </div>
              {sheet.combate.artesMarciales.length === 0 ? (
                <p className="text-muted text-xs">Ninguna adquirida.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {sheet.combate.artesMarciales.map((n) => (
                    <Badge key={n} variant="ki" className="gap-1">
                      {n}
                      <button
                        type="button"
                        className="cursor-pointer hover:text-danger"
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            combate: {
                              ...s.combate,
                              artesMarciales: s.combate.artesMarciales.filter((x) => x !== n),
                            },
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
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted">
                Ars Magnus ({sheet.combate.arsMagnus.length})
              </div>
              {sheet.combate.arsMagnus.length === 0 ? (
                <p className="text-muted text-xs">Ninguno adquirido.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {sheet.combate.arsMagnus.map((n) => (
                    <Badge key={n} variant="danger" className="gap-1">
                      {n}
                      <button
                        type="button"
                        className="cursor-pointer hover:text-danger"
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            combate: { ...s.combate, arsMagnus: s.combate.arsMagnus.filter((x) => x !== n) },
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
          {sheet.combate.tablasArmasAM.length > 0 && (
            <div className="pt-3 border-t border-border space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted">
                Tablas de Armas de Artes Marciales ({sheet.combate.tablasArmasAM.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sheet.combate.tablasArmasAM.map((n) => (
                  <Badge key={n} variant="neutral" className="gap-1">
                    {n}
                    <button
                      type="button"
                      className="cursor-pointer hover:text-danger"
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          combate: {
                            ...s.combate,
                            tablasArmasAM: s.combate.tablasArmasAM.filter((x) => x !== n),
                          },
                        }))
                      }
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Tablas de Armas y Estilo + Notas */}
      <CollapsibleSection
        title="Tablas de Armas, Estilo y Notas de Combate"
        defaultOpen={sheet.combate.tablasArmas.length > 0 || sheet.combate.tablasEstilo.length > 0}
      >
        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Select className="h-8 text-xs flex-1 min-w-36" value={newTablaArma} onChange={(e) => setNewTablaArma(e.target.value)}>
                {CORE_TABLES.tablasArmas.map((t) => (
                  <option key={t.nombre} value={t.nombre}>{t.nombre} ({t.coste} PD)</option>
                ))}
              </Select>
              <Input
                className="h-8 text-xs w-36"
                placeholder="Arma / Tipología"
                value={newTablaOpcion}
                onChange={(e) => setNewTablaOpcion(e.target.value)}
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  updateActive((s) => ({
                    ...s,
                    combate: {
                      ...s.combate,
                      tablasArmas: [...s.combate.tablasArmas, { tabla: newTablaArma, opcion: newTablaOpcion, catIdx: 0 }],
                    },
                  }));
                  setNewTablaOpcion('');
                }}
              >
                Añadir
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sheet.combate.tablasArmas.map((t, i) => (
                <Badge key={i} variant="neutral" className="gap-1">
                  {t.tabla}{t.opcion ? `: ${t.opcion}` : ''}
                  <button
                    type="button"
                    className="cursor-pointer hover:text-danger"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: { ...s.combate, tablasArmas: s.combate.tablasArmas.filter((_, idx) => idx !== i) },
                      }))
                    }
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>

            <div className="flex gap-2 pt-3 border-t border-border">
              <Select className="h-8 text-xs flex-1" value={newEstilo} onChange={(e) => setNewEstilo(e.target.value)}>
                {COMBAT_ARTS_DATA.tablasEstilo.map((t) => (
                  <option key={t.nombre} value={t.nombre}>{t.nombre} ({t.coste} PD)</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateActive((s) => ({
                    ...s,
                    combate: {
                      ...s.combate,
                      tablasEstilo: [...s.combate.tablasEstilo, { nombre: newEstilo, cantidad: 1, catIdx: 0 }],
                    },
                  }))
                }
              >
                Añadir
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sheet.combate.tablasEstilo.map((t, i) => (
                <Badge key={i} variant="primary" className="gap-1">
                  {t.nombre}
                  <button
                    type="button"
                    className="cursor-pointer hover:text-danger"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: { ...s.combate, tablasEstilo: s.combate.tablasEstilo.filter((_, idx) => idx !== i) },
                      }))
                    }
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <Field label="Notas de combate y tácticas">
            <Textarea
              rows={4}
              value={sheet.notas.capacidadesCombate}
              onChange={(e) =>
                updateActive((s) => ({ ...s, notas: { ...s.notas, capacidadesCombate: e.target.value } }))
              }
              placeholder="Municiones, propiedades especiales, estilos..."
            />
          </Field>
        </div>
      </CollapsibleSection>

      {/* DRAWERS */}
      <SlideOverDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Ajustes y modificadores de combate"
        subtitle="Arma desarrollada, equipo de artes marciales y penalizadores situacionales"
      >
        <div className="space-y-4">
          <Field label="Arma desarrollada">
            <Select
              value={sheet.armaDesarrollada}
              onChange={(e) => updateActive((s) => ({ ...s, armaDesarrollada: e.target.value }))}
            >
              <option value="Desarmado">Desarmado</option>
              {EQUIPMENT_DATA.armasYEscudos.map((w) => (
                <option key={w.nombre} value={w.nombre}>{w.nombre}</option>
              ))}
              {sheet.combate.armasPersonalizadas.map((cw) => (
                <option key={cw.id} value={cw.nombre}>{cw.nombre} (Pers.)</option>
              ))}
            </Select>
          </Field>
          <Field label="Modificador a Toda Acción (ATA)">
            <Input
              type="number"
              value={sheet.combate.modATA}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, modATA: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Modificador a Acción Física">
            <Input
              type="number"
              value={sheet.combate.modFisico}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, modFisico: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Equipo de Artes Marciales">
            <Select
              value={sheet.combate.equipoArtesMarciales}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, equipoArtesMarciales: e.target.value } }))}
            >
              {CORE_TABLES.equipoArtesMarciales.map((eq) => (
                <option key={eq.nombre} value={eq.nombre}>{eq.nombre}</option>
              ))}
            </Select>
          </Field>
        </div>
      </SlideOverDrawer>

      <SlideOverDrawer
        open={editingWeapon !== null}
        onClose={() => setEditingWeaponId(null)}
        title={editingWeaponComp?.nombre ?? 'Editar arma'}
        subtitle="Configuración de empuñadura, calidad, tamaño y bonos especiales"
      >
        {editingWeapon && editingWeaponIdx >= 0 && (
          <div className="space-y-4">
            <Field label="Empuñadura">
              <Select
                value={editingWeapon.manos}
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.combate.armas];
                    next[editingWeaponIdx] = {
                      ...next[editingWeaponIdx],
                      manos: e.target.value as 'A una mano' | 'A dos manos',
                    };
                    return { ...s, combate: { ...s.combate, armas: next } };
                  })
                }
              >
                <option value="A una mano">A una mano</option>
                <option value="A dos manos">A dos manos</option>
              </Select>
            </Field>
            <Field
              label="Calidad"
              hint={
                normText(editingWeapon.nombre).includes('natural') ||
                normText(editingWeapon.nombre).includes('desarmado')
                  ? 'No aplicable a armas naturales'
                  : undefined
              }
            >
              <Select
                disabled={
                  normText(editingWeapon.nombre).includes('natural') ||
                  normText(editingWeapon.nombre).includes('desarmado')
                }
                value={editingWeapon.calidad}
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.combate.armas];
                    next[editingWeaponIdx] = {
                      ...next[editingWeaponIdx],
                      calidad: Number(e.target.value) || 0,
                    };
                    return { ...s, combate: { ...s.combate, armas: next } };
                  })
                }
              >
                {[0, 5, 10, 15, 20, 25, 30].map((q) => (
                  <option key={q} value={q}>+{q}</option>
                ))}
              </Select>
            </Field>
            <Field label="Tamaño">
              <Select
                value={editingWeapon.tamano}
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.combate.armas];
                    next[editingWeaponIdx] = {
                      ...next[editingWeaponIdx],
                      tamano: e.target.value as 'Normal' | 'Enorme' | 'Gigante',
                    };
                    return { ...s, combate: { ...s.combate, armas: next } };
                  })
                }
              >
                <option value="Normal">Normal</option>
                <option value="Enorme">Enorme</option>
                <option value="Gigante">Gigante</option>
              </Select>
            </Field>
            <ToggleSwitch
              label="Empuñada con mano torpe"
              checked={editingWeapon.manoTorpe}
              onChange={(v) =>
                updateActive((s) => {
                  const next = [...s.combate.armas];
                  next[editingWeaponIdx] = { ...next[editingWeaponIdx], manoTorpe: v };
                  return { ...s, combate: { ...s.combate, armas: next } };
                })
              }
            />
          </div>
        )}
      </SlideOverDrawer>

      <SlideOverDrawer
        open={customWeaponDrawer}
        onClose={() => setCustomWeaponDrawer(false)}
        title="Crear arma personalizada"
        subtitle="Hoja Personalización — queda disponible para equipar"
      >
        <div className="space-y-4">
          <Field label="Nombre del arma">
            <Input value={cwName} onChange={(e) => setCwName(e.target.value)} placeholder="Ej. Hoja Rúnica" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Daño base">
              <Input type="number" value={cwDmg} onChange={(e) => setCwDmg(Number(e.target.value) || 0)} />
            </Field>
            <Field label="Turno base">
              <Input type="number" value={cwTurn} onChange={(e) => setCwTurn(Number(e.target.value) || 0)} />
            </Field>
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (!cwName.trim()) return;
              updateActive((s) => ({
                ...s,
                combate: {
                  ...s.combate,
                  armasPersonalizadas: [
                    ...s.combate.armasPersonalizadas,
                    {
                      id: `cw_${Date.now()}`,
                      nombre: cwName.trim(),
                      dano: cwDmg,
                      turno: cwTurn,
                      fueReq: 5,
                      fueReq2M: 3,
                      critico1: 'FIL',
                      critico2: '-',
                      tipologia1: 'Espada',
                      tipologia2: '-',
                      entereza: 12,
                      rotura: 4,
                      presencia: 30,
                      bonusParada: 0,
                      bonusEsquiva: 0,
                      especial: '',
                    },
                  ],
                },
              }));
              setCwName('');
              setCustomWeaponDrawer(false);
            }}
          >
            Guardar arma personalizada
          </Button>
        </div>
      </SlideOverDrawer>

      {/* CATALOG PICKERS */}
      <CatalogPickerModal
        open={weaponPickerOpen}
        onClose={() => setWeaponPickerOpen(false)}
        title="Equipar arma o escudo (173)"
        items={weaponCatalog}
        groups={Array.from(new Set(weaponCatalog.map((w) => w.group ?? 'Armas')))}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            combate: {
              ...s.combate,
              armas: [
                ...s.combate.armas,
                {
                  id: `wpn_${Date.now()}`,
                  nombre: item.title,
                  manos: 'A una mano',
                  calidad: 0,
                  tamano: 'Normal',
                  conocidaOverride: 'Auto',
                  manoTorpe: false,
                  bonoEspecialTurno: 0,
                  bonoEspecialHA: 0,
                  bonoEspecialHD: 0,
                  bonoEspecialDano: 0,
                },
              ],
            },
          }));
          setWeaponPickerOpen(false);
        }}
      />

      <CatalogPickerModal
        open={armorPickerOpen}
        onClose={() => setArmorPickerOpen(false)}
        title="Añadir armadura"
        items={armorCatalog}
        groups={Array.from(new Set(armorCatalog.map((a) => a.group ?? 'Armadura')))}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            combate: {
              ...s.combate,
              armaduras: [
                ...s.combate.armaduras,
                { id: `arm_${Date.now()}`, nombre: item.title, calidad: 0 },
              ],
            },
          }));
          setArmorPickerOpen(false);
        }}
      />

      <CatalogPickerModal
        open={artPickerOpen}
        onClose={() => setArtPickerOpen(false)}
        title="Artes Marciales (88)"
        items={artCatalog}
        groups={Array.from(new Set(artCatalog.map((a) => a.group ?? 'Artes')))}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            combate: {
              ...s.combate,
              artesMarciales: s.combate.artesMarciales.includes(item.title)
                ? s.combate.artesMarciales.filter((x) => x !== item.title)
                : [...s.combate.artesMarciales, item.title],
            },
          }));
        }}
      />

      <CatalogPickerModal
        open={arsPickerOpen}
        onClose={() => setArsPickerOpen(false)}
        title="Ars Magnus (42)"
        items={arsCatalog}
        groups={Array.from(new Set(arsCatalog.map((a) => a.group ?? 'Ars Magnus')))}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            combate: {
              ...s.combate,
              arsMagnus: s.combate.arsMagnus.includes(item.title)
                ? s.combate.arsMagnus.filter((x) => x !== item.title)
                : [...s.combate.arsMagnus, item.title],
            },
          }));
        }}
      />

      <CatalogPickerModal
        open={amWpnPickerOpen}
        onClose={() => setAmWpnPickerOpen(false)}
        title={`Tablas de Armas de Artes Marciales (${COMBAT_ARTS_DATA.tablasArmasAM.length})`}
        items={amWpnCatalog}
        groups={Array.from(new Set(amWpnCatalog.map((a) => a.group ?? 'Armas AM')))}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            combate: {
              ...s.combate,
              tablasArmasAM: s.combate.tablasArmasAM.includes(item.title)
                ? s.combate.tablasArmasAM.filter((x) => x !== item.title)
                : [...s.combate.tablasArmasAM, item.title],
            },
          }));
        }}
      />
    </div>
  );
}
