import * as React from 'react';
import { Plus, Shield, Swords, Trash2 } from 'lucide-react';
import { COMBAT_ARTS_DATA, CORE_TABLES, EQUIPMENT_DATA } from '@/data';
import { DAMAGE_TYPE_KEYS, type CharacterSheet, type ComputedCharacter } from '@/engine';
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
  const [newArmor, setNewArmor] = React.useState(EQUIPMENT_DATA.armaduras[0]?.nombre ?? '');
  const [newWeapon, setNewWeapon] = React.useState(EQUIPMENT_DATA.armasYEscudos[0]?.nombre ?? '');
  const [newArt, setNewArt] = React.useState(COMBAT_ARTS_DATA.artesMarciales[0]?.nombre ?? '');
  const [newArs, setNewArs] = React.useState(COMBAT_ARTS_DATA.arsMagnus[0]?.nombre ?? '');
  const [newTablaArma, setNewTablaArma] = React.useState(CORE_TABLES.tablasArmas[0]?.nombre ?? '');
  const [newTablaOpcion, setNewTablaOpcion] = React.useState('');
  const [newEstilo, setNewEstilo] = React.useState(COMBAT_ARTS_DATA.tablasEstilo[0]?.nombre ?? '');

  // Custom weapon form
  const [cwName, setCwName] = React.useState('');
  const [cwDmg, setCwDmg] = React.useState(40);
  const [cwTurn, setCwTurn] = React.useState(0);

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Swords className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Combate, Armas, Armaduras y Artes Marciales"
        subtitle="Hojas Combate y Personalización — apilamiento oficial (1 dura + 2 blandas/naturales), familiaridad y fatiga"
      />

      {/* Modificadores situacionales y arma desarrollada */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
          <Field label="Mod. Toda Acción (ATA)">
            <Input
              type="number"
              value={sheet.combate.modATA}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, modATA: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Mod. Acción Física">
            <Input
              type="number"
              value={sheet.combate.modFisico}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, modFisico: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Equipo Artes Marciales">
            <Select
              value={sheet.combate.equipoArtesMarciales}
              onChange={(e) => updateActive((s) => ({ ...s, combate: { ...s.combate, equipoArtesMarciales: e.target.value } }))}
            >
              {CORE_TABLES.equipoArtesMarciales.map((eq) => (
                <option key={eq.nombre} value={eq.nombre}>{eq.nombre}</option>
              ))}
            </Select>
          </Field>
          <Field label="Resumen penalizadores">
            <div className="h-9 flex items-center gap-2 text-xs">
              <Badge variant={combat.penArmaduraFisico < 0 ? 'danger' : 'success'}>
                Fís {combat.penArmaduraFisico}
              </Badge>
              <Badge variant={combat.penNaturalTotal < 0 ? 'warning' : 'success'}>
                Nat {combat.penNaturalTotal}
              </Badge>
              <Badge variant="neutral">Mov -{combat.restMovimientoFinal}</Badge>
            </div>
          </Field>
        </CardContent>
      </Card>

      {/* Combate sin armas */}
      <Card>
        <CardHeader>
          <CardTitle>Combate Desarmado / Artes Marciales ({combat.sinArmas.modo})</CardTitle>
          <Badge variant="primary">PD Tablas/Artes: {combat.pdTablasYArtes} · CM: {combat.cmArtesYArs}</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">Turno</div>
            <div className="font-bold tabular-nums">{combat.sinArmas.turno}</div>
          </div>
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">HA</div>
            <div className="font-bold tabular-nums">{combat.sinArmas.ha}</div>
          </div>
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">HD ({combat.sinArmas.tipoDef})</div>
            <div className="font-bold tabular-nums">{combat.sinArmas.hd}</div>
          </div>
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">Daño</div>
            <div className="font-bold tabular-nums">{combat.sinArmas.dano}</div>
          </div>
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">Críticos</div>
            <div className="font-semibold text-xs">{combat.sinArmas.critico1}/{combat.sinArmas.critico2}</div>
          </div>
          <div className="rounded-lg bg-surface-elevated p-2 border border-border">
            <div className="text-[10px] text-muted uppercase">Ent / Rot</div>
            <div className="font-bold tabular-nums">{combat.sinArmas.entereza}/{combat.sinArmas.rotura}</div>
          </div>
        </CardContent>
      </Card>

      {/* Armaduras y Yelmo con TA combinado */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
            Armaduras, Yelmo y Tipos de Armadura (TA)
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select className="h-8 text-xs w-48" value={newArmor} onChange={(e) => setNewArmor(e.target.value)}>
              {EQUIPMENT_DATA.armaduras.map((a) => (
                <option key={a.nombre} value={a.nombre}>{a.nombre} ({a.clase})</option>
              ))}
              {sheet.combate.armadurasPersonalizadas.map((a) => (
                <option key={a.id} value={a.nombre}>{a.nombre} (Pers.)</option>
              ))}
            </Select>
            <Button
              size="sm"
              onClick={() =>
                updateActive((s) => ({
                  ...s,
                  combate: {
                    ...s.combate,
                    armaduras: [
                      ...s.combate.armaduras,
                      { id: `arm_${Date.now()}`, nombre: newArmor, calidad: 0 },
                    ],
                  },
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Tabla resumen TA Cuerpo / Cabeza */}
          <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla TA combinada">
            <table className="anima-table">
              <thead>
                <tr>
                  <th>Zona</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <th key={dt} className="text-center">{dt}</th>
                  ))}
                  <th>Req. Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Cuerpo (combinada)</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <td key={dt} className="text-center font-bold tabular-nums">{combat.taCuerpo[dt]}</td>
                  ))}
                  <td className="tabular-nums">{combat.armaduraReqTotal}</td>
                </tr>
                <tr>
                  <th scope="row">Cabeza (yelmo + natural)</th>
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <td key={dt} className="text-center font-bold tabular-nums">{combat.taCabeza[dt]}</td>
                  ))}
                  <td className="tabular-nums text-muted">Per {combat.penPercepcionYelmo}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Yelmo">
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
                  updateActive((s) => ({ ...s, combate: { ...s.combate, yelmoCalidad: Number(e.target.value) || 0 } }))
                }
              >
                {[0, 5, 10, 15, 20, 25, 30].map((q) => (
                  <option key={q} value={q}>+{q}</option>
                ))}
              </Select>
            </Field>
          </div>

          {sheet.combate.armaduras.length > 0 && (
            <div className="space-y-2">
              {sheet.combate.armaduras.map((eq, idx) => {
                const comp = combat.armaduras[idx];
                return (
                  <div
                    key={eq.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-elevated p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <strong className="text-foreground">{eq.nombre}</strong>
                      {comp && (
                        <span className="text-muted ml-2">
                          ({comp.clase} · Req {comp.requerimiento} · Pen {comp.penNatural} · Ent {comp.entereza})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        className="h-7 text-xs w-20"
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
                            combate: { ...s.combate, armaduras: s.combate.armaduras.filter((a) => a.id !== eq.id) },
                          }))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Armas equipadas */}
      <Card>
        <CardHeader>
          <CardTitle>Armas y Escudos Equipados</CardTitle>
          <div className="flex items-center gap-2">
            <Select className="h-8 text-xs w-52" value={newWeapon} onChange={(e) => setNewWeapon(e.target.value)}>
              {EQUIPMENT_DATA.armasYEscudos.map((w) => (
                <option key={w.nombre} value={w.nombre}>{w.nombre}</option>
              ))}
              {sheet.combate.armasPersonalizadas.map((w) => (
                <option key={w.id} value={w.nombre}>{w.nombre} (Pers.)</option>
              ))}
            </Select>
            <Button
              size="sm"
              onClick={() =>
                updateActive((s) => ({
                  ...s,
                  combate: {
                    ...s.combate,
                    armas: [
                      ...s.combate.armas,
                      {
                        id: `wpn_${Date.now()}`,
                        nombre: newWeapon,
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
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Equipar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {sheet.combate.armas.length === 0 ? (
            <p className="text-xs text-muted">Sin armas equipadas.</p>
          ) : (
            sheet.combate.armas.map((eq, idx) => {
              const comp = combat.armas[idx];
              if (!comp) return null;
              return (
                <div key={eq.id} className="rounded-lg border border-border bg-surface-elevated p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm">{comp.nombre}</strong>
                      <Badge variant={comp.conocida === 'Conocida' ? 'success' : comp.conocida === 'Distinta' ? 'danger' : 'warning'}>
                        {comp.conocida}
                      </Badge>
                      <Badge variant="neutral">{comp.critico1}{comp.critico2 !== '-' ? ` / ${comp.critico2}` : ''}</Badge>
                      {comp.penFUE < 0 && <Badge variant="danger">Pen FUE {comp.penFUE}</Badge>}
                    </div>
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

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase flex justify-center items-center gap-1">
                        Turno <BreakdownTip title={`Turno ${comp.nombre}`} breakdown={comp.breakdown.turno} />
                      </div>
                      <div className="font-bold tabular-nums">{comp.turnoFinal}</div>
                    </div>
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase flex justify-center items-center gap-1">
                        HA <BreakdownTip title={`HA ${comp.nombre}`} breakdown={comp.breakdown.ha} />
                      </div>
                      <div className="font-bold tabular-nums text-primary">{comp.haFinal}</div>
                    </div>
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase flex justify-center items-center gap-1">
                        HD ({comp.defensaTipo}) <BreakdownTip title={`HD ${comp.nombre}`} breakdown={comp.breakdown.hd} />
                      </div>
                      <div className="font-bold tabular-nums">{comp.hdFinal}</div>
                    </div>
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase flex justify-center items-center gap-1">
                        Daño <BreakdownTip title={`Daño ${comp.nombre}`} breakdown={comp.breakdown.dano} />
                      </div>
                      <div className="font-bold tabular-nums text-danger">{comp.danoFinal}</div>
                    </div>
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase">Ent / Rot</div>
                      <div className="font-bold tabular-nums">{comp.entereza}/{comp.rotura}</div>
                    </div>
                    <div className="rounded bg-surface border border-border p-1.5">
                      <div className="text-[10px] text-muted uppercase">Presencia</div>
                      <div className="font-bold tabular-nums">{comp.presencia}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Select
                      className="h-7 text-xs w-32"
                      value={eq.manos}
                      onChange={(e) =>
                        updateActive((s) => {
                          const next = [...s.combate.armas];
                          next[idx] = { ...next[idx], manos: e.target.value as 'A una mano' | 'A dos manos' };
                          return { ...s, combate: { ...s.combate, armas: next } };
                        })
                      }
                    >
                      <option value="A una mano">A una mano</option>
                      <option value="A dos manos">A dos manos</option>
                    </Select>
                    <Select
                      className="h-7 text-xs w-20"
                      value={eq.calidad}
                      onChange={(e) =>
                        updateActive((s) => {
                          const next = [...s.combate.armas];
                          next[idx] = { ...next[idx], calidad: Number(e.target.value) || 0 };
                          return { ...s, combate: { ...s.combate, armas: next } };
                        })
                      }
                    >
                      {[0, 5, 10, 15, 20, 25, 30].map((q) => (
                        <option key={q} value={q}>+{q}</option>
                      ))}
                    </Select>
                    <Select
                      className="h-7 text-xs w-28"
                      value={eq.tamano}
                      onChange={(e) =>
                        updateActive((s) => {
                          const next = [...s.combate.armas];
                          next[idx] = { ...next[idx], tamano: e.target.value as 'Normal' | 'Enorme' | 'Gigante' };
                          return { ...s, combate: { ...s.combate, armas: next } };
                        })
                      }
                    >
                      <option value="Normal">Normal</option>
                      <option value="Enorme">Enorme</option>
                      <option value="Gigante">Gigante</option>
                    </Select>
                    <ToggleSwitch
                      label="Mano torpe"
                      checked={eq.manoTorpe}
                      onChange={(v) =>
                        updateActive((s) => {
                          const next = [...s.combate.armas];
                          next[idx] = { ...next[idx], manoTorpe: v };
                          return { ...s, combate: { ...s.combate, armas: next } };
                        })
                      }
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Tablas de armas, Estilo, Artes Marciales, Ars Magnus */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Tablas de Armas y de Estilo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Select className="h-8 text-xs flex-1" value={newTablaArma} onChange={(e) => setNewTablaArma(e.target.value)}>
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

            <div className="flex gap-2 pt-2 border-t border-border">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Artes Marciales y Ars Magnus</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Select className="h-8 text-xs flex-1" value={newArt} onChange={(e) => setNewArt(e.target.value)}>
                {COMBAT_ARTS_DATA.artesMarciales.map((a) => (
                  <option key={a.nombre} value={a.nombre}>{a.nombre} ({a.cmTotal} CM)</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (sheet.combate.artesMarciales.includes(newArt)) return;
                  updateActive((s) => ({
                    ...s,
                    combate: { ...s.combate, artesMarciales: [...s.combate.artesMarciales, newArt] },
                  }));
                }}
              >
                Añadir
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sheet.combate.artesMarciales.map((name) => (
                <Badge key={name} variant="ki" className="gap-1">
                  {name}
                  <button
                    type="button"
                    className="cursor-pointer hover:text-danger"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: { ...s.combate, artesMarciales: s.combate.artesMarciales.filter((x) => x !== name) },
                      }))
                    }
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>

            <div className="flex gap-2 pt-2 border-t border-border">
              <Select className="h-8 text-xs flex-1" value={newArs} onChange={(e) => setNewArs(e.target.value)}>
                {COMBAT_ARTS_DATA.arsMagnus.map((a) => (
                  <option key={a.nombre} value={a.nombre}>{a.nombre} ({a.pd} PD / {a.cm} CM)</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (sheet.combate.arsMagnus.includes(newArs)) return;
                  updateActive((s) => ({
                    ...s,
                    combate: { ...s.combate, arsMagnus: [...s.combate.arsMagnus, newArs] },
                  }));
                }}
              >
                Añadir
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sheet.combate.arsMagnus.map((name) => (
                <Badge key={name} variant="danger" className="gap-1">
                  {name}
                  <button
                    type="button"
                    className="cursor-pointer hover:text-danger"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: { ...s.combate, arsMagnus: s.combate.arsMagnus.filter((x) => x !== name) },
                      }))
                    }
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Arma personalizada (Personalización) + Notas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Crear Arma Personalizada (Personalización)</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
            <Field label="Nombre" className="col-span-2">
              <Input value={cwName} onChange={(e) => setCwName(e.target.value)} placeholder="Ej. Hoja Rúnica" />
            </Field>
            <Field label="Daño">
              <Input type="number" value={cwDmg} onChange={(e) => setCwDmg(Number(e.target.value) || 0)} />
            </Field>
            <Field label="Turno">
              <Input type="number" value={cwTurn} onChange={(e) => setCwTurn(Number(e.target.value) || 0)} />
            </Field>
            <Button
              size="sm"
              className="col-span-2 sm:col-span-4"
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
              }}
            >
              Guardar arma personalizada
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notas de combate</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={3}
              value={sheet.notas.capacidadesCombate}
              onChange={(e) =>
                updateActive((s) => ({ ...s, notas: { ...s.notas, capacidadesCombate: e.target.value } }))
              }
              placeholder="Tácticas, municiones, propiedades de equipo..."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
