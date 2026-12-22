import * as React from 'react';
import { Award, Plus, Search, Star, Trash2 } from 'lucide-react';
import { ADVANTAGES_DATA, CREATURES_DATA, ELAN_DATA } from '@/data';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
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
} from '@/ui/primitives/ui';

export function VentajasElanView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const [query, setQuery] = React.useState('');
  const [newDeity, setNewDeity] = React.useState(ELAN_DATA.deidades[0]?.nombre ?? 'Mikael');
  const [newEss, setNewEss] = React.useState(CREATURES_DATA.habilidadesEsenciales[0]?.nombre ?? '');
  const [newPow, setNewPow] = React.useState(CREATURES_DATA.poderesCriatura[0]?.nombre ?? '');

  const filteredAdvs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return ADVANTAGES_DATA.ventajasYDesventajas
      .filter((a) => !q || `${a.nombre} ${a.tipo} ${a.descripcionPdf ?? ''}`.toLowerCase().includes(q))
      .slice(0, 60);
  }, [query]);

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Award className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Ventajas, Desventajas, Legados, Elan y Criaturas"
        subtitle="292 ventajas/desventajas, 22 legados de sangre, 14 deidades + Elan personalizado y creación de seres"
        actions={
          <Badge variant={computed.pcResumen.libres < 0 ? 'danger' : 'success'}>
            PC Libres: {computed.pcResumen.libres} (Base {computed.pcResumen.base} + Desv {computed.pcResumen.desventajas} - Gast {computed.pcResumen.gastados})
          </Badge>
        }
      />

      {/* Activas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader><CardTitle>Ventajas ({sheet.ventajas.length})</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {sheet.ventajas.length === 0 ? <span className="text-xs text-muted">Ninguna.</span> : sheet.ventajas.map((v, i) => (
              <Badge key={`${v}-${i}`} variant="primary" className="gap-1">
                {v}
                <button
                  type="button"
                  className="cursor-pointer hover:text-danger"
                  onClick={() => updateActive((s) => ({ ...s, ventajas: s.ventajas.filter((_, idx) => idx !== i) }))}
                >
                  ×
                </button>
              </Badge>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Desventajas ({sheet.desventajas.length})</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {sheet.desventajas.length === 0 ? <span className="text-xs text-muted">Ninguna.</span> : sheet.desventajas.map((v, i) => (
              <Badge key={`${v}-${i}`} variant="warning" className="gap-1">
                {v}
                <button
                  type="button"
                  className="cursor-pointer hover:text-danger"
                  onClick={() => updateActive((s) => ({ ...s, desventajas: s.desventajas.filter((_, idx) => idx !== i) }))}
                >
                  ×
                </button>
              </Badge>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Legados de Sangre ({sheet.legados.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Select
              className="h-8 text-xs"
              value=""
              onChange={(e) => {
                const name = e.target.value;
                if (!name || sheet.legados.includes(name)) return;
                updateActive((s) => ({ ...s, legados: [...s.legados, name] }));
              }}
            >
              <option value="">+ Añadir legado de sangre...</option>
              {ADVANTAGES_DATA.legadosDeSangre.map((l) => (
                <option key={l.nombre} value={l.nombre}>{l.nombre} ({l.coste} PC)</option>
              ))}
            </Select>
            <div className="flex flex-wrap gap-1.5">
              {sheet.legados.map((l) => (
                <Badge key={l} variant="danger" className="gap-1">
                  {l}
                  <button
                    type="button"
                    className="cursor-pointer"
                    onClick={() => updateActive((s) => ({ ...s, legados: s.legados.filter((x) => x !== l) }))}
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Catálogo buscable */}
      <Card>
        <CardHeader>
          <CardTitle>Catálogo de Ventajas y Desventajas</CardTitle>
          <div className="relative w-72">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ventaja o desventaja..."
              className="pl-9 h-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="max-h-72 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2">
          {filteredAdvs.map((a) => (
            <div key={`${a.fila}-${a.nombre}`} className="rounded-lg border border-border bg-surface-elevated p-2.5 text-xs flex flex-col justify-between gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <strong>{a.nombre}</strong>
                  <div className="text-[10px] text-muted">{a.tipo} · {a.seccion}</div>
                </div>
                <Button
                  size="sm"
                  variant={a.esDesventaja ? 'outline' : 'secondary'}
                  onClick={() =>
                    updateActive((s) =>
                      a.esDesventaja
                        ? { ...s, desventajas: [...s.desventajas, a.nombre] }
                        : { ...s, ventajas: [...s.ventajas, a.nombre] },
                    )
                  }
                >
                  {a.esDesventaja ? `+${Math.abs(a.coste)}` : `-${a.coste}`} PC
                </Button>
              </div>
              {a.descripcionPdf && <p className="text-[11px] text-muted line-clamp-2">{a.descripcionPdf}</p>}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Elan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" aria-hidden="true" />
            Elan — Deidades y Dones
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select className="h-8 text-xs w-44" value={newDeity} onChange={(e) => setNewDeity(e.target.value)}>
              {ELAN_DATA.deidades.map((d) => (
                <option key={d.nombre} value={d.nombre}>{d.nombre}</option>
              ))}
            </Select>
            <Button
              size="sm"
              onClick={() => {
                if (sheet.elan.entradas.some((e) => e.deidad === newDeity)) return;
                updateActive((s) => ({
                  ...s,
                  elan: { ...s.elan, entradas: [...s.elan.entradas, { deidad: newDeity, valor: 10, dones: [] }] },
                }));
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir deidad
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {sheet.elan.entradas.length === 0 ? (
            <p className="text-xs text-muted">Sin afinidad de Elan registrada.</p>
          ) : (
            sheet.elan.entradas.map((entry, idx) => {
              const deityDef = ELAN_DATA.deidades.find((d) => d.nombre === entry.deidad);
              const comp = computed.elan[idx];
              return (
                <div key={entry.deidad} className="rounded-lg border border-border bg-surface-elevated p-3 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm">{entry.deidad}</strong>
                      <Badge variant={comp?.exceso ? 'danger' : 'primary'}>
                        Gastado {comp?.elanGastado ?? 0} / {entry.valor}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Field label="Valor Elan" className="w-24">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          className="h-7 text-xs"
                          value={entry.valor}
                          onChange={(e) =>
                            updateActive((s) => {
                              const next = [...s.elan.entradas];
                              next[idx] = { ...next[idx], valor: Math.max(0, Math.min(100, Number(e.target.value) || 0)) };
                              return { ...s, elan: { ...s.elan, entradas: next } };
                            })
                          }
                        />
                      </Field>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Quitar deidad ${entry.deidad}`}
                        onClick={() =>
                          updateActive((s) => ({
                            ...s,
                            elan: { ...s.elan, entradas: s.elan.entradas.filter((_, i) => i !== idx) },
                          }))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  {deityDef && (
                    <div className="flex flex-wrap gap-1.5">
                      {deityDef.dones.map((don) => {
                        const active = entry.dones.includes(don.nombre);
                        return (
                          <button
                            key={`${don.fila}-${don.nombre}`}
                            type="button"
                            title={don.descripcion}
                            onClick={() =>
                              updateActive((s) => {
                                const next = [...s.elan.entradas];
                                const cur = next[idx].dones;
                                next[idx] = {
                                  ...next[idx],
                                  dones: active ? cur.filter((x) => x !== don.nombre) : [...cur, don.nombre],
                                };
                                return { ...s, elan: { ...s.elan, entradas: next } };
                              })
                            }
                            className={`px-2 py-1 rounded border text-[11px] cursor-pointer ${
                              active ? 'border-primary bg-primary/15 text-primary font-medium' : 'border-border bg-surface text-muted'
                            }`}
                          >
                            {don.nombre} (min {don.elanMin}, -{don.coste})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Criaturas */}
      <Card>
        <CardHeader>
          <CardTitle>Habilidades Esenciales y Poderes de Criatura</CardTitle>
          <div className="flex gap-2">
            <Badge variant="neutral">PC Esenciales: {computed.creatures.pcEsenciales}</Badge>
            <Badge variant="neutral">PD Poderes: {computed.creatures.pdPoderes}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="space-y-2">
            <div className="flex gap-2">
              <Select className="h-8 text-xs flex-1" value={newEss} onChange={(e) => setNewEss(e.target.value)}>
                {CREATURES_DATA.habilidadesEsenciales.slice(0, 120).map((h) => (
                  <option key={`${h.fila}-${h.nombre}`} value={h.nombre}>{h.nombre} ({h.coste} PC)</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateActive((s) => ({
                    ...s,
                    habilidadesEsenciales: [...s.habilidadesEsenciales, { nombre: newEss, opcion: '' }],
                  }))
                }
              >
                +
              </Button>
            </div>
            <div className="flex flex-wrap gap-1">
              {sheet.habilidadesEsenciales.map((h, i) => (
                <Badge key={i} variant="neutral" className="gap-1">
                  {h.nombre}
                  <button
                    type="button"
                    className="cursor-pointer"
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
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Select className="h-8 text-xs flex-1" value={newPow} onChange={(e) => setNewPow(e.target.value)}>
                {CREATURES_DATA.poderesCriatura.slice(0, 120).map((p) => (
                  <option key={`${p.fila}-${p.nombre}`} value={p.nombre}>{p.nombre} ({p.coste} PD)</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateActive((s) => ({
                    ...s,
                    poderesCriatura: [...s.poderesCriatura, { nombre: newPow, opcion: '' }],
                  }))
                }
              >
                +
              </Button>
            </div>
            <div className="flex flex-wrap gap-1">
              {sheet.poderesCriatura.map((p, i) => (
                <Badge key={i} variant="neutral" className="gap-1">
                  {p.nombre}
                  <button
                    type="button"
                    className="cursor-pointer"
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
