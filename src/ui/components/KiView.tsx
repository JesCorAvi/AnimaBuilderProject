import * as React from 'react';
import { Check, Flame, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { CORE_TABLES, KI_TECHNIQUES_DATA } from '@/data';
import {
  KI_STAT_KEYS,
  checkDragonSealEligibility,
  checkKiAbilityEligibility,
  checkKiTechniqueRules,
  checkNemesisAbilityEligibility,
  evaluateKiTechnique,
  type CharacterSheet,
  type ComputedCharacter,
  type KiTechnique,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import {
  CatalogPickerModal,
  CollapsibleSection,
  StatCard,
  SubTabs,
  type CatalogItem,
} from '@/ui/primitives/Layout';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  ProgressBar,
  SectionTitle,
  Select,
  Textarea,
  ToggleSwitch,
} from '@/ui/primitives/ui';

export function KiView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { ki } = computed;
  const [subTab, setSubTab] = React.useState<'resumen' | 'tecnicas'>('resumen');
  const [kiPickerOpen, setKiPickerOpen] = React.useState(false);
  const [nemPickerOpen, setNemPickerOpen] = React.useState(false);

  const [techName, setTechName] = React.useState('');
  const [techLevel, setTechLevel] = React.useState<1 | 2 | 3>(1);
  const [techDesc, setTechDesc] = React.useState('');
  const [techMantenida, setTechMantenida] = React.useState(false);
  const [techSostenimiento, setTechSostenimiento] = React.useState<'Ninguno' | 'Menor' | 'Mayor'>('Ninguno');
  const [techCombinable, setTechCombinable] = React.useState(false);
  const [techAtadura, setTechAtadura] = React.useState('');
  const [techRedCM, setTechRedCM] = React.useState(0);
  const [techRedKi, setTechRedKi] = React.useState(0);
  const [selectedEffect, setSelectedEffect] = React.useState(
    KI_TECHNIQUES_DATA.efectosOpciones[0]?.efecto ?? '',
  );
  const [selectedEffectOpt, setSelectedEffectOpt] = React.useState(
    KI_TECHNIQUES_DATA.efectosOpciones[0]?.opcion ?? '',
  );
  const [draftEffects, setDraftEffects] = React.useState<KiTechnique['efectos']>([]);
  const [selectedDisadv, setSelectedDisadv] = React.useState(
    KI_TECHNIQUES_DATA.desventajasOpciones[0]?.desventaja ?? '',
  );
  const [selectedDisadvOpt, setSelectedDisadvOpt] = React.useState(
    KI_TECHNIQUES_DATA.desventajasOpciones[0]?.opcion ?? '',
  );
  const [draftDisadvs, setDraftDisadvs] = React.useState<KiTechnique['desventajas']>([]);
  const [sealElem, setSealElem] = React.useState('Fuego');
  const [sealLvl, setSealLvl] = React.useState<'Menor' | 'Mayor'>('Menor');

  const uniqueEffects = React.useMemo(
    () => Array.from(new Set(KI_TECHNIQUES_DATA.efectosOpciones.map((e) => e.efecto))),
    [],
  );
  const effectOptionsForSelected = React.useMemo(
    () => KI_TECHNIQUES_DATA.efectosOpciones.filter((e) => e.efecto === selectedEffect),
    [selectedEffect],
  );
  const uniqueDisadvs = React.useMemo(
    () => Array.from(new Set(KI_TECHNIQUES_DATA.desventajasOpciones.map((d) => d.desventaja))),
    [],
  );
  const disadvOptionsForSelected = React.useMemo(
    () => KI_TECHNIQUES_DATA.desventajasOpciones.filter((d) => d.desventaja === selectedDisadv),
    [selectedDisadv],
  );

  const draftTech: KiTechnique = React.useMemo(
    () => ({
      id: 'draft',
      nombre: techName || 'Técnica sin nombre',
      nivel: techLevel,
      descripcion: techDesc,
      mantenida: techMantenida,
      sostenimiento: techSostenimiento,
      combinable: techCombinable,
      ataduraElemental: techAtadura,
      efectos: draftEffects,
      desventajas: draftDisadvs,
      elementos: techAtadura ? [techAtadura] : [],
      reduccionCM: techRedCM,
      reduccionKi: techRedKi,
      kiDistribuido: {},
    }),
    [
      techName,
      techLevel,
      techDesc,
      techMantenida,
      techSostenimiento,
      techCombinable,
      techAtadura,
      draftEffects,
      draftDisadvs,
      techRedCM,
      techRedKi,
    ],
  );
  const draftEval = React.useMemo(() => evaluateKiTechnique(draftTech), [draftTech]);
  const draftRules = React.useMemo(() => checkKiTechniqueRules(draftTech), [draftTech]);

  const kiCatalog = React.useMemo<CatalogItem[]>(
    () =>
      KI_TECHNIQUES_DATA.habilidadesKi.map((h) => ({
        id: `ki-${h.fila}-${h.nombre}`,
        title: h.nombre,
        group: 'Habilidades del Ki',
        metaBadge: `${h.costeCM} CM`,
        metaVariant: 'ki',
        description: h.descripcionPdf || 'Habilidad oficial de los Dominios del Ki.',
        isAdded: sheet.ki.habilidadesActivas.includes(h.nombre),
        eligibility: checkKiAbilityEligibility(h.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const nemCatalog = React.useMemo<CatalogItem[]>(
    () =>
      KI_TECHNIQUES_DATA.habilidadesNemesis.map((h) => ({
        id: `nem-${h.fila}-${h.nombre}`,
        title: h.nombre,
        group: 'Némesis',
        metaBadge: `${h.costeCM} CM`,
        metaVariant: 'danger',
        description: h.descripcionPdf || 'Habilidad oficial de Némesis.',
        isAdded: sheet.ki.nemesisActivas.includes(h.nombre),
        eligibility: checkNemesisAbilityEligibility(h.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const sealElig = React.useMemo(
    () => checkDragonSealEligibility(sealElem, sealLvl, sheet),
    [sealElem, sealLvl, sheet],
  );

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Flame className="h-5 w-5 text-ki" aria-hidden="true" />}
        title="Ki"
        subtitle="Dominios del Ki, Némesis, Sellos del Dragón y Creación de Técnicas"
        actions={
          <ToggleSwitch
            label="Unificación del Ki"
            checked={sheet.ki.unificacion === 'Sí'}
            onChange={(v) => updateActive((s) => ({ ...s, ki: { ...s.ki, unificacion: v ? 'Sí' : 'No' } }))}
          />
        }
      />

      <SubTabs
        ariaLabel="Secciones de Ki"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'resumen', label: 'Resumen y Árboles', count: sheet.ki.habilidadesActivas.length + sheet.ki.nemesisActivas.length },
          { id: 'tecnicas', label: 'Creación de Técnicas', count: ki.tecnicas.length },
        ]}
      />

      {subTab === 'resumen' ? (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Reserva de Ki"
              value={ki.kiTotal}
              sublabel={sheet.ki.unificacion === 'Sí' ? 'Unificado' : 'Por característica'}
              breakdown={ki.breakdown.kiTotal}
              tone="ki"
            />
            <StatCard label="Acumulación Total" value={ki.acumTotal} sublabel="Por turno" />
            <div className="rounded-xl border border-border bg-surface p-4 card-shadow space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Conocimiento Marcial
              </div>
              <div className={`text-2xl font-bold tabular-nums ${ki.excesoCM ? 'text-danger' : 'text-foreground'}`}>
                {ki.cmUsado} / {ki.cmTotal}
              </div>
              <ProgressBar value={ki.cmUsado} max={ki.cmTotal} tone={ki.excesoCM ? 'danger' : 'ki'} />
            </div>
            <StatCard
              label="Detección / Ocultación"
              value={`${ki.deteccionKi ?? '—'} / ${ki.ocultacionKi ?? '—'}`}
              sublabel="Según habilidades"
            />
          </div>

          {/* Tabla Ki / Acum por característica */}
          <Card>
            {sheet.ki.unificacion === 'Sí' && (
              <div className="px-4 py-2 border-b border-border text-[11px] text-muted">
                Nota (Ki!G24): Con Unificación del Ki no se unifican las acumulaciones.
              </div>
            )}
            <CardContent className="p-0">
              <div className="table-wrapper" role="region" tabIndex={0} aria-label="Ki y Acumulaciones por característica">
                <table className="anima-table">
                  <thead>
                    <tr>
                      <th>Característica</th>
                      {KI_STAT_KEYS.map((st) => (
                        <th key={st} className="text-center">{st}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Puntos de Ki</th>
                      {KI_STAT_KEYS.map((st) => (
                        <td key={st} className="text-center font-bold tabular-nums text-ki">
                          {ki.kiPorStat[st] ?? 'Unif.'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row">Acumulación (½)</th>
                      {KI_STAT_KEYS.map((st) => (
                        <td key={st} className="text-center tabular-nums">
                          <strong>{ki.acumPorStat[st]}</strong>{' '}
                          <span className="text-xs text-muted">({ki.acumMitadPorStat[st]})</span>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Habilidades del Ki */}
          <CollapsibleSection
            title="Habilidades del Ki"
            badge={<Badge variant="ki">{sheet.ki.habilidadesActivas.length} / {KI_TECHNIQUES_DATA.habilidadesKi.length}</Badge>}
            rightSlot={
              <Button size="sm" onClick={() => setKiPickerOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Añadir / gestionar
              </Button>
            }
          >
            <div className="p-5">
              {sheet.ki.habilidadesActivas.length === 0 ? (
                <p className="text-sm text-muted">Ninguna habilidad de Ki activa.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {sheet.ki.habilidadesActivas.map((name) => {
                    const def = KI_TECHNIQUES_DATA.habilidadesKi.find((h) => h.nombre === name);
                    return (
                      <li key={name} className="py-2.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-foreground flex items-center gap-2">
                            {name}
                            {def && <Badge variant="ki">{def.costeCM} CM</Badge>}
                          </div>
                          {def?.descripcionPdf && (
                            <p className="text-xs text-muted mt-0.5 line-clamp-2">{def.descripcionPdf}</p>
                          )}
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Quitar ${name}`}
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              ki: { ...s.ki, habilidadesActivas: s.ki.habilidadesActivas.filter((h) => h !== name) },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </CollapsibleSection>

          {/* Némesis */}
          <CollapsibleSection
            title="Habilidades de Némesis"
            defaultOpen={sheet.ki.nemesisActivas.length > 0}
            badge={<Badge variant="danger">{sheet.ki.nemesisActivas.length} / {KI_TECHNIQUES_DATA.habilidadesNemesis.length}</Badge>}
            rightSlot={
              <Button size="sm" variant="outline" onClick={() => setNemPickerOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Añadir Némesis
              </Button>
            }
          >
            <div className="p-5">
              {sheet.ki.nemesisActivas.length === 0 ? (
                <p className="text-sm text-muted">Ninguna habilidad de Némesis adquirida.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {sheet.ki.nemesisActivas.map((name) => (
                    <Badge key={name} variant="danger" className="gap-1.5">
                      {name}
                      <button
                        type="button"
                        className="cursor-pointer"
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            ki: { ...s.ki, nemesisActivas: s.ki.nemesisActivas.filter((h) => h !== name) },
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
          </CollapsibleSection>

          {/* Sellos del Dragón */}
          <CollapsibleSection
            title="Sellos del Dragón y Límites"
            defaultOpen={sheet.ki.sellosDragon.length > 0}
            badge={<Badge variant="neutral">{sheet.ki.sellosDragon.length}</Badge>}
          >
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Select className="h-8 text-xs w-32" value={sealElem} onChange={(e) => setSealElem(e.target.value)}>
                  {CORE_TABLES.elementosKi.map((el) => (
                    <option key={el.elemento} value={el.elemento}>{el.elemento}</option>
                  ))}
                </Select>
                <Select className="h-8 text-xs w-36" value={sealLvl} onChange={(e) => setSealLvl(e.target.value as 'Menor' | 'Mayor')}>
                  <option value="Menor">Menor (30 CM)</option>
                  <option value="Mayor">Mayor (60 CM)</option>
                </Select>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!sealElig.available && !sheet.permitirOmitirRequisitos}
                  onClick={() =>
                    updateActive((s) => ({
                      ...s,
                      ki: { ...s.ki, sellosDragon: [...s.ki.sellosDragon, { elemento: sealElem, nivel: sealLvl }] },
                    }))
                  }
                >
                  + Añadir sello
                </Button>
                {!sealElig.available && (
                  <span className="text-[11px] text-danger">{sealElig.reasons[0]}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sheet.ki.sellosDragon.length === 0 ? (
                  <span className="text-sm text-muted">Sin sellos del Dragón activos.</span>
                ) : (
                  sheet.ki.sellosDragon.map((seal, i) => (
                    <Badge key={i} variant="ki" className="gap-1.5">
                      {seal.elemento} ({seal.nivel})
                      <button
                        type="button"
                        className="cursor-pointer hover:text-danger"
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            ki: { ...s.ki, sellosDragon: s.ki.sellosDragon.filter((_, idx) => idx !== i) },
                          }))
                        }
                      >
                        ×
                      </button>
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </CollapsibleSection>
        </div>
      ) : (
        /* SUB-PESTAÑA: Creación de Técnicas */
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-ki" aria-hidden="true" />
                Creador de Técnicas de Ki
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={draftEval.esValida ? 'success' : 'danger'}>
                  CM: {draftEval.cmFinal} (base {draftEval.cmBase})
                </Badge>
                <Badge variant="ki">Coste Ki: {draftEval.costeKiTotal}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <Field label="Nombre de la técnica" className="sm:col-span-2">
                  <Input
                    value={techName}
                    onChange={(e) => setTechName(e.target.value)}
                    placeholder="Ej. Corte Carmesí"
                  />
                </Field>
                <Field label="Nivel">
                  <Select value={techLevel} onChange={(e) => setTechLevel(Number(e.target.value) as 1 | 2 | 3)}>
                    <option value={1}>Nivel 1 (20–50 CM)</option>
                    <option value={2}>Nivel 2 (40–100 CM)</option>
                    <option value={3}>Nivel 3 (60–200 CM)</option>
                  </Select>
                </Field>
                <Button
                  className="w-full"
                  disabled={!draftRules.valid && !sheet.permitirOmitirRequisitos}
                  onClick={() => {
                    const next: KiTechnique = {
                      ...draftTech,
                      id: `tech_${Date.now()}`,
                      nombre: techName.trim() || 'Nueva Técnica',
                    };
                    updateActive((s) => ({ ...s, ki: { ...s.ki, tecnicas: [...s.ki.tecnicas, next] } }));
                    setTechName('');
                    setTechDesc('');
                    setDraftEffects([]);
                    setDraftDisadvs([]);
                    setTechMantenida(false);
                    setTechSostenimiento('Ninguno');
                    setTechCombinable(false);
                    setTechAtadura('');
                    setTechRedCM(0);
                    setTechRedKi(0);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Guardar técnica
                </Button>
              </div>

              {/* Opciones avanzadas de Creación de Técnicas (Creación de Técnicas!AM33:AM43) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-border items-end">
                <div className="space-y-2">
                  <ToggleSwitch label="Mantenida" checked={techMantenida} onChange={setTechMantenida} />
                  <ToggleSwitch label="Combinable" checked={techCombinable} onChange={setTechCombinable} />
                </div>
                <Field label="Sostenimiento">
                  <Select
                    className="h-8 text-xs"
                    value={techSostenimiento}
                    onChange={(e) => setTechSostenimiento(e.target.value as 'Ninguno' | 'Menor' | 'Mayor')}
                  >
                    <option value="Ninguno">Ninguno</option>
                    <option value="Menor">Menor</option>
                    <option value="Mayor">Mayor</option>
                  </Select>
                </Field>
                <Field label="Atadura elemental">
                  <Select className="h-8 text-xs" value={techAtadura} onChange={(e) => setTechAtadura(e.target.value)}>
                    <option value="">Ninguna</option>
                    {CORE_TABLES.elementosKi.map((el) => (
                      <option key={el.elemento} value={el.elemento}>{el.elemento}</option>
                    ))}
                  </Select>
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Red. CM">
                    <Select className="h-8 text-xs" value={techRedCM} onChange={(e) => setTechRedCM(Number(e.target.value))}>
                      {KI_TECHNIQUES_DATA.reduccionCM.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Red. Ki">
                    <Select className="h-8 text-xs" value={techRedKi} onChange={(e) => setTechRedKi(Number(e.target.value))}>
                      {KI_TECHNIQUES_DATA.reduccionKi.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-border">
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted">Efectos</div>
                  <div className="flex flex-wrap gap-2">
                    <Select
                      className="h-8 text-xs flex-1 min-w-40"
                      value={selectedEffect}
                      onChange={(e) => {
                        const ef = e.target.value;
                        setSelectedEffect(ef);
                        const first = KI_TECHNIQUES_DATA.efectosOpciones.find((o) => o.efecto === ef);
                        setSelectedEffectOpt(first?.opcion ?? '');
                      }}
                    >
                      {uniqueEffects.map((e) => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </Select>
                    <Select
                      className="h-8 text-xs w-36"
                      value={selectedEffectOpt}
                      onChange={(e) => setSelectedEffectOpt(e.target.value)}
                    >
                      {effectOptionsForSelected.map((o) => (
                        <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                          {o.opcion} ({o.cm} CM)
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setDraftEffects((prev) => [
                          ...prev,
                          {
                            id: `ef_${Date.now()}_${prev.length}`,
                            efecto: selectedEffect,
                            opcion: selectedEffectOpt,
                            esPrimario: prev.length === 0,
                            esElementoOpcional: false,
                          },
                        ])
                      }
                    >
                      Añadir
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {draftEffects.map((e) => (
                      <Badge key={e.id} variant={e.esPrimario ? 'ki' : 'primary'} className="gap-1.5">
                        <button
                          type="button"
                          title="Alternar efecto Primario (solo 1 permitido)"
                          onClick={() =>
                            setDraftEffects((prev) =>
                              prev.map((x) => (x.id === e.id ? { ...x, esPrimario: !x.esPrimario } : x)),
                            )
                          }
                          className="cursor-pointer underline decoration-dotted text-[10px] font-bold"
                        >
                          {e.esPrimario ? 'PRIM' : 'sec'}
                        </button>
                        <span>{e.efecto} ({e.opcion})</span>
                        <button
                          type="button"
                          className="cursor-pointer hover:text-danger"
                          onClick={() => setDraftEffects((prev) => prev.filter((x) => x.id !== e.id))}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted">Desventajas</div>
                  <div className="flex flex-wrap gap-2">
                    <Select
                      className="h-8 text-xs flex-1 min-w-40"
                      value={selectedDisadv}
                      onChange={(e) => {
                        const dv = e.target.value;
                        setSelectedDisadv(dv);
                        const first = KI_TECHNIQUES_DATA.desventajasOpciones.find((o) => o.desventaja === dv);
                        setSelectedDisadvOpt(first?.opcion ?? '');
                      }}
                    >
                      {uniqueDisadvs.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </Select>
                    <Select
                      className="h-8 text-xs w-36"
                      value={selectedDisadvOpt}
                      onChange={(e) => setSelectedDisadvOpt(e.target.value)}
                    >
                      {disadvOptionsForSelected.map((o) => (
                        <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                          {o.opcion} ({o.cm} CM)
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setDraftDisadvs((prev) => [
                          ...prev,
                          {
                            id: `dv_${Date.now()}_${prev.length}`,
                            desventaja: selectedDisadv,
                            opcion: selectedDisadvOpt,
                          },
                        ])
                      }
                    >
                      Añadir
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {draftDisadvs.map((d) => (
                      <Badge key={d.id} variant="warning" className="gap-1">
                        {d.desventaja} ({d.opcion})
                        <button
                          type="button"
                          className="cursor-pointer hover:text-danger"
                          onClick={() => setDraftDisadvs((prev) => prev.filter((x) => x.id !== d.id))}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Field label="Descripción de la técnica">
                <Textarea rows={2} value={techDesc} onChange={(e) => setTechDesc(e.target.value)} />
              </Field>

              {/* Checklist en vivo de las 11 reglas oficiales (Creación de Técnicas!AM33:AM43) */}
              <div className="pt-3 border-t border-border space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wide text-muted">
                    Validaciones de Creación de Técnicas (11 reglas Excel AM33:AM43)
                  </span>
                  <Badge variant={draftRules.valid ? 'success' : 'danger'}>
                    {draftRules.rules.filter((r) => r.passed).length} / 11 OK
                  </Badge>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[11px]">
                  {draftRules.rules.map((r) => (
                    <li
                      key={r.code}
                      className={`flex items-start gap-1.5 rounded-md px-2.5 py-1.5 ${
                        r.passed ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
                      }`}
                    >
                      {r.passed ? (
                        <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <X className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span>
                        <strong className="font-mono">{r.code}:</strong> {r.label}
                        {r.detail ? ` — ${r.detail}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              {!draftEval.esValida && (
                <ul className="text-xs text-danger list-disc pl-5 space-y-0.5">
                  {draftEval.errores.map((er, i) => (
                    <li key={i}>{er}</li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Técnicas guardadas ({ki.tecnicas.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {ki.tecnicas.length === 0 ? (
                <p className="text-sm text-muted">Aún no has creado ninguna técnica de Ki.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {ki.tecnicas.map((t, idx) => (
                    <li key={t.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm">{t.nombre}</strong>
                          <Badge variant="ki">Nv {t.nivel}</Badge>
                          <Badge variant="neutral">{t.cmFinal} CM</Badge>
                          <Badge variant="primary">{t.costeKiTotal} Ki</Badge>
                        </div>
                        {sheet.ki.tecnicas[idx]?.descripcion && (
                          <p className="text-xs text-muted">{sheet.ki.tecnicas[idx].descripcion}</p>
                        )}
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Eliminar técnica ${t.nombre}`}
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            ki: { ...s.ki, tecnicas: s.ki.tecnicas.filter((x) => x.id !== t.id) },
                          }))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <CatalogPickerModal
        open={kiPickerOpen}
        onClose={() => setKiPickerOpen(false)}
        title={`Habilidades del Ki (${KI_TECHNIQUES_DATA.habilidadesKi.length})`}
        items={kiCatalog}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            ki: {
              ...s.ki,
              habilidadesActivas: s.ki.habilidadesActivas.includes(item.title)
                ? s.ki.habilidadesActivas.filter((h) => h !== item.title)
                : [...s.ki.habilidadesActivas, item.title],
            },
          }));
        }}
      />

      <CatalogPickerModal
        open={nemPickerOpen}
        onClose={() => setNemPickerOpen(false)}
        title={`Habilidades de Némesis (${KI_TECHNIQUES_DATA.habilidadesNemesis.length})`}
        items={nemCatalog}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            ki: {
              ...s.ki,
              nemesisActivas: s.ki.nemesisActivas.includes(item.title)
                ? s.ki.nemesisActivas.filter((h) => h !== item.title)
                : [...s.ki.nemesisActivas, item.title],
            },
          }));
        }}
      />
    </div>
  );
}
