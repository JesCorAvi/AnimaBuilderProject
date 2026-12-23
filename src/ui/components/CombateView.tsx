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
import {
  CatalogPickerModal,
  CollapsibleSection,
  SlideOverDrawer,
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
    <div className="space-y-6">
      <SectionTitle
        icon={<Swords className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Combate"
        subtitle="Armas, armaduras por zona y tipo de daño, escudos, artes marciales y tablas de combate"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setCustomWeaponDrawer(true)}>
              + Arma personalizada
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Ajustes y modificadores
            </Button>
          </>
        }
      />

      {/* Resumen limpio de estado de combate */}
      <Card>
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              Arma desarrollada
            </div>
            <div className="text-base font-bold text-foreground">
              {sheet.armaDesarrollada || 'Ninguna'}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={combat.penArmaduraFisico < 0 ? 'danger' : 'success'}>
              Pen. Físico: {combat.penArmaduraFisico}
            </Badge>
            <Badge variant={combat.penNaturalTotal < 0 ? 'warning' : 'success'}>
              Pen. Natural: {combat.penNaturalTotal}
            </Badge>
            <Badge variant="neutral">Rest. Mov.: -{combat.restMovimientoFinal}</Badge>
            {(sheet.combate.modATA !== 0 || sheet.combate.modFisico !== 0) && (
              <Badge variant="warning">
                Mod ATA {sheet.combate.modATA} · Fís {sheet.combate.modFisico}
              </Badge>
            )}
            <Badge variant="primary">
              Tablas/Artes: {combat.pdTablasYArtes} PD · {combat.cmArtesYArs} CM
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Armas y Escudos Equipados */}
      <CollapsibleSection
        title="Armas y Escudos Equipados"
        subtitle="Pulsa un arma para editar manos, calidad, tamaño o mano torpe"
        badge={<Badge variant="primary">{sheet.combate.armas.length}</Badge>}
        rightSlot={
          <Button size="sm" onClick={() => setWeaponPickerOpen(true)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Equipar
          </Button>
        }
      >
        {sheet.combate.armas.length === 0 ? (
          <div className="p-6 text-sm text-muted">
            Sin armas equipadas. Pulsa «Equipar» para abrir el catálogo de 173 armas y escudos.
          </div>
        ) : (
          <div className="table-wrapper" role="region" tabIndex={0} aria-label="Armas equipadas">
            <table className="anima-table">
              <thead>
                <tr>
                  <th>Arma</th>
                  <th className="text-right">Turno</th>
                  <th className="text-right">HA</th>
                  <th className="text-right">HD</th>
                  <th className="text-right">Daño</th>
                  <th>Crítico</th>
                  <th className="w-20 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {sheet.combate.armas.map((eq, idx) => {
                  const comp = combat.armas[idx];
                  if (!comp) return null;
                  return (
                    <tr key={eq.id}>
                      <th scope="row">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">{comp.nombre}</span>
                          {eq.calidad > 0 && <Badge variant="neutral">+{eq.calidad}</Badge>}
                          <Badge
                            variant={
                              comp.conocida === 'Conocida'
                                ? 'success'
                                : comp.conocida === 'Distinta'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {comp.conocida}
                          </Badge>
                          {comp.penFUE < 0 && <Badge variant="danger">FUE {comp.penFUE}</Badge>}
                        </div>
                        <div className="text-[11px] text-muted mt-0.5">
                          {eq.manos} · {eq.tamano} · Ent {comp.entereza} / Rot {comp.rotura}
                          {eq.calidad > 0 ? ` · TA def.: -${eq.calidad / 5}` : ''}
                        </div>
                      </th>
                      <td className="text-right font-bold tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {comp.turnoFinal}
                          <BreakdownTip title={`Turno ${comp.nombre}`} breakdown={comp.breakdown.turno} />
                        </span>
                      </td>
                      <td className="text-right font-bold text-primary tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {comp.haFinal}
                          <BreakdownTip title={`HA ${comp.nombre}`} breakdown={comp.breakdown.ha} />
                        </span>
                      </td>
                      <td className="text-right font-bold tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {comp.hdFinal}
                          <span className="text-[10px] font-normal text-muted">({comp.defensaTipo})</span>
                          <BreakdownTip title={`HD ${comp.nombre}`} breakdown={comp.breakdown.hd} />
                        </span>
                      </td>
                      <td className="text-right font-bold text-danger tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {comp.danoFinal}
                          <BreakdownTip title={`Daño ${comp.nombre}`} breakdown={comp.breakdown.dano} />
                        </span>
                      </td>
                      <td className="text-xs text-muted">
                        {comp.critico1}
                        {comp.critico2 !== '-' ? ` / ${comp.critico2}` : ''}
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Editar ${comp.nombre}`}
                            onClick={() => setEditingWeaponId(eq.id)}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Quitar arma ${comp.nombre}`}
                            onClick={() =>
                              updateActive((s) => ({
                                ...s,
                                combate: { ...s.combate, armas: s.combate.armas.filter((w) => w.id !== eq.id) },
                              }))
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CollapsibleSection>

      {/* Armaduras, Yelmo y TA por zonas y tipos de daño */}
      <CollapsibleSection
        title="Armaduras, Yelmo y Tipos de Armadura (TA)"
        subtitle="Regla oficial: máx. 1 Dura + 2 mejores Blandas/Naturales en Cuerpo; Yelmo + Naturales en Cabeza"
        badge={hardArmorCount > 1 ? <Badge variant="danger">{hardArmorCount} Duras (máx. 1)</Badge> : undefined}
        className={hardArmorCount > 1 ? 'border-danger/60' : undefined}
        rightSlot={
          <Button size="sm" variant="outline" onClick={() => setArmorPickerOpen(true)}>
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir armadura
          </Button>
        }
      >
        <div className="p-5 space-y-5">
          <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla TA combinada">
            <table className="anima-table">
              <thead>
                <tr>
                  <th>Zona</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <th key={dt} className="text-center">{dt}</th>
                  ))}
                  <th className="text-right">Req. / Per.</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Cuerpo (combinada)</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <td key={dt} className="text-center text-base font-bold tabular-nums">{combat.taCuerpo[dt]}</td>
                  ))}
                  <td className="text-right text-xs tabular-nums text-muted">Req. {combat.armaduraReqTotal}</td>
                </tr>
                <tr>
                  <th scope="row">Cabeza (yelmo + natural)</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <td key={dt} className="text-center text-base font-bold tabular-nums">{combat.taCabeza[dt]}</td>
                  ))}
                  <td className="text-right text-xs tabular-nums text-muted">Per. {combat.penPercepcionYelmo}</td>
                </tr>
              </tbody>
            </table>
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
