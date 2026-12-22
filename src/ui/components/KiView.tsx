import * as React from 'react';
import { Flame, Plus, Sparkles, Trash2 } from 'lucide-react';
import { CORE_TABLES, KI_TECHNIQUES_DATA } from '@/data';
import {
  KI_STAT_KEYS,
  evaluateKiTechnique,
  type CharacterSheet,
  type ComputedCharacter,
  type KiTechnique,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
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

  const [techName, setTechName] = React.useState('');
  const [techLevel, setTechLevel] = React.useState<1 | 2 | 3>(1);
  const [techDesc, setTechDesc] = React.useState('');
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
      mantenida: false,
      combinable: false,
      efectos: draftEffects,
      desventajas: draftDisadvs,
      elementos: [],
      reduccionCM: 0,
      reduccionKi: 0,
    }),
    [techName, techLevel, techDesc, draftEffects, draftDisadvs],
  );
  const draftEval = React.useMemo(() => evaluateKiTechnique(draftTech), [draftTech]);

  const toggleKiHab = (name: string) => {
    updateActive((s) => ({
      ...s,
      ki: {
        ...s.ki,
        habilidadesActivas: s.ki.habilidadesActivas.includes(name)
          ? s.ki.habilidadesActivas.filter((h) => h !== name)
          : [...s.ki.habilidadesActivas, name],
      },
    }));
  };

  const toggleNemesis = (name: string) => {
    updateActive((s) => ({
      ...s,
      ki: {
        ...s.ki,
        nemesisActivas: s.ki.nemesisActivas.includes(name)
          ? s.ki.nemesisActivas.filter((h) => h !== name)
          : [...s.ki.nemesisActivas, name],
      },
    }));
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Flame className="h-5 w-5 text-ki" aria-hidden="true" />}
        title="Dominios del Ki, Némesis y Creación de Técnicas"
        subtitle="Hojas Ki y Creación de Técnicas (Dominus Exxet) — 52 habilidades de Ki, 19 de Némesis y creador completo"
        actions={
          <ToggleSwitch
            label="Unificación del Ki"
            checked={sheet.ki.unificacion === 'Sí'}
            onChange={(v) => updateActive((s) => ({ ...s, ki: { ...s.ki, unificacion: v ? 'Sí' : 'No' } }))}
          />
        }
      />

      {/* KPIs de Ki y CM */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Reserva de Ki</span>
              <BreakdownTip title="Puntos de Ki" breakdown={ki.breakdown.kiTotal} />
            </div>
            <div className="text-2xl font-bold text-ki tabular-nums">{ki.kiTotal}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Acumulación Total</div>
            <div className="text-2xl font-bold tabular-nums">{ki.acumTotal}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>CM Usado / Total</span>
              <BreakdownTip title="CM Usado" breakdown={ki.breakdown.cmUsado} />
            </div>
            <div className={`text-lg font-bold tabular-nums ${ki.excesoCM ? 'text-danger' : 'text-foreground'}`}>
              {ki.cmUsado} / {ki.cmTotal}
            </div>
            <ProgressBar value={ki.cmUsado} max={ki.cmTotal} tone={ki.excesoCM ? 'danger' : 'ki'} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Detección / Ocultación Ki</div>
            <div className="text-xl font-bold tabular-nums">
              {ki.deteccionKi ?? '—'} <span className="text-muted text-sm font-normal">/</span> {ki.ocultacionKi ?? '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla por característica */}
      <Card>
        <CardContent className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
          {KI_STAT_KEYS.map((st) => (
            <div key={st} className="rounded-lg border border-border bg-surface-elevated p-2.5">
              <div className="text-xs font-semibold text-ki">{st}</div>
              <div className="text-xs text-muted mt-1">
                Ki: <strong className="text-foreground tabular-nums">{ki.kiPorStat[st] ?? 'Unif.'}</strong>
              </div>
              <div className="text-xs text-muted">
                Acum: <strong className="text-foreground tabular-nums">{ki.acumPorStat[st]}</strong>{' '}
                <span className="text-[10px]">(½: {ki.acumMitadPorStat[st]})</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sellos del Dragón */}
      <Card>
        <CardHeader>
          <CardTitle>Sellos del Dragón y Límites</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Select className="h-8 text-xs w-28" value={sealElem} onChange={(e) => setSealElem(e.target.value)}>
              {CORE_TABLES.elementosKi.map((el) => (
                <option key={el.elemento} value={el.elemento}>{el.elemento}</option>
              ))}
            </Select>
            <Select
              className="h-8 text-xs w-28"
              value={sealLvl}
              onChange={(e) => setSealLvl(e.target.value as 'Menor' | 'Mayor')}
            >
              <option value="Menor">Menor (30 CM)</option>
              <option value="Mayor">Mayor (60 CM)</option>
            </Select>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                updateActive((s) => ({
                  ...s,
                  ki: { ...s.ki, sellosDragon: [...s.ki.sellosDragon, { elemento: sealElem, nivel: sealLvl }] },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir sello
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {sheet.ki.sellosDragon.length === 0 ? (
            <span className="text-xs text-muted">Sin sellos del Dragón activos.</span>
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
        </CardContent>
      </Card>

      {/* Creador de Técnicas de Ki */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ki" aria-hidden="true" />
            Creador de Técnicas de Ki
          </CardTitle>
          <div className="flex items-center gap-2 text-xs">
            <Badge variant={draftEval.esValida ? 'success' : 'danger'}>
              CM: {draftEval.cmFinal} (base {draftEval.cmBase})
            </Badge>
            <Badge variant="ki">Coste Ki: {draftEval.costeKiTotal}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Field label="Nombre de la técnica" className="sm:col-span-2">
              <Input
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder="Ej. Corte Carmesí"
              />
            </Field>
            <Field label="Nivel">
              <Select
                value={techLevel}
                onChange={(e) => setTechLevel(Number(e.target.value) as 1 | 2 | 3)}
              >
                <option value={1}>Nivel 1 (20–50 CM)</option>
                <option value={2}>Nivel 2 (40–100 CM)</option>
                <option value={3}>Nivel 3 (60–200 CM)</option>
              </Select>
            </Field>
            <div className="flex items-end">
              <Button
                className="w-full"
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
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Guardar técnica
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="space-y-2 rounded-lg border border-border bg-surface-elevated p-3">
              <div className="text-xs font-semibold">Añadir efecto</div>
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
                  +
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {draftEffects.map((e) => (
                  <Badge key={e.id} variant="primary" className="gap-1">
                    {e.efecto} ({e.opcion})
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

            <div className="space-y-2 rounded-lg border border-border bg-surface-elevated p-3">
              <div className="text-xs font-semibold">Añadir desventaja</div>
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
                  +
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

          {!draftEval.esValida && (
            <ul className="text-xs text-danger list-disc pl-5 space-y-0.5">
              {draftEval.errores.map((er, i) => (
                <li key={i}>{er}</li>
              ))}
            </ul>
          )}

          {ki.tecnicas.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="text-xs font-semibold text-muted">Técnicas guardadas ({ki.tecnicas.length})</div>
              {ki.tecnicas.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-elevated p-2.5 text-xs">
                  <div>
                    <strong>{t.nombre}</strong> <Badge variant="ki">Nv {t.nivel}</Badge>{' '}
                    <Badge variant="neutral">{t.cmFinal} CM</Badge>{' '}
                    <Badge variant="primary">{t.costeKiTotal} Ki</Badge>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Eliminar técnica ${t.nombre}`}
                    onClick={() =>
                      updateActive((s) => ({ ...s, ki: { ...s.ki, tecnicas: s.ki.tecnicas.filter((x) => x.id !== t.id) } }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Árboles de habilidades Ki y Némesis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Habilidades del Ki ({sheet.ki.habilidadesActivas.length} / {KI_TECHNIQUES_DATA.habilidadesKi.length})</CardTitle>
          </CardHeader>
          <CardContent className="max-h-96 overflow-y-auto space-y-1.5">
            {KI_TECHNIQUES_DATA.habilidadesKi.map((hab) => {
              const active = sheet.ki.habilidadesActivas.includes(hab.nombre);
              return (
                <button
                  key={`${hab.fila}-${hab.nombre}`}
                  type="button"
                  onClick={() => toggleKiHab(hab.nombre)}
                  className={`w-full text-left rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                    active ? 'border-ki bg-ki/10' : 'border-border bg-surface-elevated hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{hab.nombre}</span>
                    <Badge variant={active ? 'ki' : 'neutral'}>{hab.costeCM} CM</Badge>
                  </div>
                  {hab.descripcionPdf && (
                    <p className="text-[11px] text-muted mt-1 line-clamp-2">{hab.descripcionPdf}</p>
                  )}
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Habilidades de Némesis ({sheet.ki.nemesisActivas.length} / {KI_TECHNIQUES_DATA.habilidadesNemesis.length})</CardTitle>
          </CardHeader>
          <CardContent className="max-h-96 overflow-y-auto space-y-1.5">
            {KI_TECHNIQUES_DATA.habilidadesNemesis.map((hab) => {
              const active = sheet.ki.nemesisActivas.includes(hab.nombre);
              return (
                <button
                  key={`${hab.fila}-${hab.nombre}`}
                  type="button"
                  onClick={() => toggleNemesis(hab.nombre)}
                  className={`w-full text-left rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                    active ? 'border-accent bg-accent/10' : 'border-border bg-surface-elevated hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{hab.nombre}</span>
                    <Badge variant={active ? 'primary' : 'neutral'}>{hab.costeCM} CM</Badge>
                  </div>
                  {hab.descripcionPdf && (
                    <p className="text-[11px] text-muted mt-1 line-clamp-2">{hab.descripcionPdf}</p>
                  )}
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
