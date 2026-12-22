import * as React from 'react';
import { BookOpen, Plus, Search, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { MAGIC_DATA, METAMAGIC_NODES, SHEELE_DATA } from '@/data';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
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
  ToggleSwitch,
} from '@/ui/primitives/ui';

export function MagiaView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { magic, sheele } = computed;

  const [newVia, setNewVia] = React.useState(MAGIC_DATA.vias[0]?.nombre ?? 'Fuego');
  const [spellQuery, setSpellQuery] = React.useState('');
  const [spellVia, setSpellVia] = React.useState('Todas');
  const [spellMaxLvl, setSpellMaxLvl] = React.useState(100);
  const [expandedSpell, setExpandedSpell] = React.useState<string | null>(null);

  const uniqueSpellVias = React.useMemo(
    () => ['Todas', ...Array.from(new Set(MAGIC_DATA.conjuros.map((c) => c.via).filter(Boolean)))],
    [],
  );

  const filteredSpells = React.useMemo(() => {
    const q = spellQuery.trim().toLowerCase();
    return MAGIC_DATA.conjuros
      .filter((sp) => {
        if (spellVia !== 'Todas' && sp.via !== spellVia) return false;
        if (sp.nivel > spellMaxLvl) return false;
        if (!q) return true;
        return `${sp.nombre} ${sp.via} ${sp.tipo} ${sp.efecto} ${sp.descripcionPdf ?? ''}`.toLowerCase().includes(q);
      })
      .slice(0, 60);
  }, [spellQuery, spellVia, spellMaxLvl]);

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Wand2 className="h-5 w-5 text-magic" aria-hidden="true" />}
        title="Magia, Convocación, Metamagia, Sheele y Grimorios"
        subtitle="Hojas Místicos, Metamagia, Sheele, Grimorio Magia y Grimorio de Vía — buscador instantáneo de los 640 conjuros"
      />

      {/* KPIs místicos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Zeón Máx.</span>
              <BreakdownTip title="Zeón" breakdown={magic.breakdown.zeonMax} />
            </div>
            <div className="text-2xl font-bold text-magic tabular-nums">{magic.zeonMax}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Reg. Zeón / ACT</span>
              <BreakdownTip title="Regeneración de Zeón" breakdown={magic.breakdown.regZeon} />
            </div>
            <div className="text-2xl font-bold tabular-nums">
              {magic.regZeonFinal} <span className="text-sm font-normal text-muted">/ {magic.actFinal}</span>
            </div>
            <div className="text-[11px] text-muted">Magia innata: {magic.magiaInnata}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Nivel de Magia</span>
              <BreakdownTip title="Nivel de Magia Usado" breakdown={magic.breakdown.nivelMagiaUsado} />
            </div>
            <div className={`text-lg font-bold tabular-nums ${magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'text-danger' : ''}`}>
              {magic.nivelMagiaUsado} / {magic.nivelMagiaMax}
            </div>
            <ProgressBar
              value={magic.nivelMagiaUsado}
              max={magic.nivelMagiaMax}
              tone={magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'danger' : 'magic'}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Proy. Mágica (Of / Def)</div>
            <div className="text-2xl font-bold tabular-nums">
              {magic.proyMagOfensiva} <span className="text-sm font-normal text-muted">/ {magic.proyMagDefensiva}</span>
            </div>
            <div className="text-[11px] text-muted">Desequilibrio: {sheet.misticos.desequilibrioOfensivo}</div>
          </CardContent>
        </Card>
      </div>

      {/* Teorema, Desequilibrio y Convocación */}
      <Card>
        <CardHeader>
          <CardTitle>Teorema, Desequilibrio Elemental y Convocación</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <Field label="Teorema" className="lg:col-span-2">
            <Select
              value={sheet.misticos.teorema}
              onChange={(e) => updateActive((s) => ({ ...s, misticos: { ...s.misticos, teorema: e.target.value } }))}
            >
              {MAGIC_DATA.teoremas.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Convocar">
            <div className="h-9 flex items-center px-2.5 rounded-lg bg-surface-elevated border border-border font-bold tabular-nums">
              {magic.convocar}
            </div>
          </Field>
          <Field label="Controlar">
            <div className="h-9 flex items-center px-2.5 rounded-lg bg-surface-elevated border border-border font-bold tabular-nums">
              {magic.controlar}
            </div>
          </Field>
          <Field label="Atar">
            <div className="h-9 flex items-center px-2.5 rounded-lg bg-surface-elevated border border-border font-bold tabular-nums">
              {magic.atar}
            </div>
          </Field>
          <Field label="Desconvocar">
            <div className="h-9 flex items-center px-2.5 rounded-lg bg-surface-elevated border border-border font-bold tabular-nums">
              {magic.desconvocar}
            </div>
          </Field>
          <Field label="Desequilibrio Of. (-30 a +30)" className="lg:col-span-2">
            <Input
              type="number"
              min={-30}
              max={30}
              step={5}
              value={sheet.misticos.desequilibrioOfensivo}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  misticos: { ...s.misticos, desequilibrioOfensivo: Number(e.target.value) || 0 },
                }))
              }
            />
          </Field>
          <Field label="Mantenimientos activos">
            <Input
              type="number"
              min={0}
              value={sheet.misticos.mantenimientosActivos}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  misticos: { ...s.misticos, mantenimientosActivos: Math.max(0, Number(e.target.value) || 0) },
                }))
              }
            />
          </Field>
          <Field label="Especialidad Conjurador" className="lg:col-span-2">
            <Select
              value={sheet.misticos.especialidadConjurador}
              onChange={(e) =>
                updateActive((s) => ({ ...s, misticos: { ...s.misticos, especialidadConjurador: e.target.value } }))
              }
            >
              <option value="">Ninguna</option>
              {MAGIC_DATA.especialidadesConjurador.map((ec) => (
                <option key={ec} value={ec}>{ec}</option>
              ))}
            </Select>
          </Field>
          <Field label="Cupo Libre Acceso">
            <div className="h-9 flex items-center px-2.5 rounded-lg bg-surface-elevated border border-border font-semibold tabular-nums text-xs">
              {magic.conjurosLAUsados} / {magic.cupoConjurosLA}
            </div>
          </Field>
        </CardContent>
      </Card>

      {/* Vías de Magia */}
      <Card>
        <CardHeader>
          <CardTitle>Vías de Magia ({sheet.misticos.vias.length})</CardTitle>
          <div className="flex items-center gap-2">
            <Select className="h-8 text-xs w-44" value={newVia} onChange={(e) => setNewVia(e.target.value)}>
              {MAGIC_DATA.vias.map((v) => (
                <option key={v.nombre} value={v.nombre}>{v.nombre} ({v.tipo})</option>
              ))}
            </Select>
            <Button
              size="sm"
              onClick={() => {
                if (sheet.misticos.vias.some((v) => v.via === newVia)) return;
                updateActive((s) => ({
                  ...s,
                  misticos: { ...s.misticos, vias: [...s.misticos.vias, { via: newVia, subvia: '', zeonInvertido: 0 }] },
                }));
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir vía
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {sheet.misticos.vias.length === 0 ? (
            <p className="text-xs text-muted">No hay vías de magia seleccionadas.</p>
          ) : (
            sheet.misticos.vias.map((entry, idx) => {
              const comp = magic.vias[idx];
              return (
                <div key={entry.via} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-elevated p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm">{entry.via}</strong>
                    <Badge variant="magic">{comp?.tipo ?? 'Mayor'}</Badge>
                    <Badge variant="neutral">Nv vía: {comp?.nivelVia ?? 0}</Badge>
                    <Badge variant="primary">LA: {comp?.conjurosLibreAcceso ?? 0}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted">Nv. invertidos</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      className="w-20 h-7 text-xs text-center"
                      value={entry.zeonInvertido}
                      onChange={(e) =>
                        updateActive((s) => {
                          const next = [...s.misticos.vias];
                          next[idx] = { ...next[idx], zeonInvertido: Math.max(0, Number(e.target.value) || 0) };
                          return { ...s, misticos: { ...s.misticos, vias: next } };
                        })
                      }
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Quitar vía ${entry.via}`}
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          misticos: { ...s.misticos, vias: s.misticos.vias.filter((_, i) => i !== idx) },
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Metamagia y Sheele */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Metamagia ({magic.nivelMagiaMetamagia} Niv.)</CardTitle>
            <ToggleSwitch
              label="Activa"
              checked={sheet.misticos.usarMetamagia}
              onChange={(v) => updateActive((s) => ({ ...s, misticos: { ...s.misticos, usarMetamagia: v } }))}
            />
          </CardHeader>
          <CardContent className="max-h-72 overflow-y-auto flex flex-wrap gap-1.5">
            {METAMAGIC_NODES.map((node) => {
              const active = sheet.misticos.metamagiaActiva.includes(node.nombre);
              return (
                <button
                  key={`${node.fila}-${node.col}-${node.nombre}`}
                  type="button"
                  onClick={() =>
                    updateActive((s) => ({
                      ...s,
                      misticos: {
                        ...s.misticos,
                        metamagiaActiva: active
                          ? s.misticos.metamagiaActiva.filter((n) => n !== node.nombre)
                          : [...s.misticos.metamagiaActiva, node.nombre],
                      },
                    }))
                  }
                  className={`px-2.5 py-1 rounded-full border text-[11px] cursor-pointer transition-colors ${
                    active ? 'border-magic bg-magic/15 text-magic font-semibold' : 'border-border bg-surface-elevated text-muted hover:text-foreground'
                  }`}
                >
                  {node.nombre} ({node.costeNivel})
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-magic" aria-hidden="true" />
              Sheele (Arcana Exxet)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Field label="Vinculada">
                <Select
                  value={sheet.sheele.vinculada}
                  onChange={(e) =>
                    updateActive((s) => ({
                      ...s,
                      sheele: { ...s.sheele, vinculada: e.target.value as CharacterSheet['sheele']['vinculada'] },
                    }))
                  }
                >
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                  <option value="Sí (Familiar)">Sí (Familiar)</option>
                </Select>
              </Field>
              <Field label="Tipo">
                <Select
                  value={sheet.sheele.tipo}
                  onChange={(e) => updateActive((s) => ({ ...s, sheele: { ...s.sheele, tipo: e.target.value } }))}
                >
                  {SHEELE_DATA.tipos.map((t) => (
                    <option key={t.tipo} value={t.tipo}>{t.tipo}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Nombre">
                <Input
                  value={sheet.sheele.nombre}
                  onChange={(e) => updateActive((s) => ({ ...s, sheele: { ...s.sheele, nombre: e.target.value } }))}
                />
              </Field>
            </div>
            {sheet.sheele.vinculada !== 'No' && (
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded bg-surface-elevated border border-border p-2">
                  <div className="text-[10px] text-muted">Zeón</div>
                  <div className="font-bold text-magic tabular-nums">{sheele.zeonMax}</div>
                </div>
                <div className="rounded bg-surface-elevated border border-border p-2">
                  <div className="text-[10px] text-muted">PV</div>
                  <div className="font-bold tabular-nums">{sheele.pv}</div>
                </div>
                <div className="rounded bg-surface-elevated border border-border p-2">
                  <div className="text-[10px] text-muted">Regen.</div>
                  <div className="font-bold tabular-nums">{sheele.regeneracion}</div>
                </div>
                <div className="rounded bg-surface-elevated border border-border p-2">
                  <div className="text-[10px] text-muted">Mejoras libres</div>
                  <div className="font-bold tabular-nums">{sheele.puntosMejoraLibres}</div>
                </div>
              </div>
            )}
            <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1">
              {SHEELE_DATA.mejoras.slice(0, 35).map((m) => {
                const active = sheet.sheele.mejorasActivas.includes(m.nombre);
                return (
                  <button
                    key={`${m.fila}-${m.nombre}`}
                    type="button"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        sheele: {
                          ...s.sheele,
                          mejorasActivas: active
                            ? s.sheele.mejorasActivas.filter((x) => x !== m.nombre)
                            : [...s.sheele.mejorasActivas, m.nombre],
                        },
                      }))
                    }
                    className={`px-2 py-0.5 rounded border text-[11px] cursor-pointer ${
                      active ? 'border-magic bg-magic/15 text-magic' : 'border-border bg-surface-elevated text-muted'
                    }`}
                  >
                    {m.nombre}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Buscador instantáneo de Grimorio (640 conjuros) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-magic" aria-hidden="true" />
            Grimorio de Conjuros ({MAGIC_DATA.conjuros.length} oficiales)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-52">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <Input
                type="search"
                value={spellQuery}
                onChange={(e) => setSpellQuery(e.target.value)}
                placeholder="Buscar conjuro por nombre, efecto o vía..."
                className="pl-9"
              />
            </div>
            <Select className="w-44" value={spellVia} onChange={(e) => setSpellVia(e.target.value)}>
              {uniqueSpellVias.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </Select>
            <Input
              type="number"
              min={1}
              max={100}
              className="w-24"
              value={spellMaxLvl}
              aria-label="Nivel máximo de conjuro"
              onChange={(e) => setSpellMaxLvl(Math.max(1, Number(e.target.value) || 100))}
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
            {filteredSpells.map((sp) => {
              const isKnown = sheet.misticos.conjurosVia.includes(sp.nombre);
              const isOpen = expandedSpell === sp.id;
              return (
                <div key={sp.id} className="rounded-lg border border-border bg-surface-elevated p-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedSpell(isOpen ? null : sp.id)}
                      className="text-left font-semibold text-foreground hover:text-magic cursor-pointer"
                    >
                      {sp.nombre}{' '}
                      <span className="text-muted font-normal">({sp.via} · Nv {sp.nivel} · {sp.tipo})</span>
                    </button>
                    <Button
                      size="sm"
                      variant={isKnown ? 'secondary' : 'outline'}
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          misticos: {
                            ...s.misticos,
                            conjurosVia: isKnown
                              ? s.misticos.conjurosVia.filter((n) => n !== sp.nombre)
                              : [...s.misticos.conjurosVia, sp.nombre],
                          },
                        }))
                      }
                    >
                      {isKnown ? 'En grimorio' : '+ Añadir'}
                    </Button>
                  </div>
                  <p className="text-muted">{sp.efecto || sp.descripcionPdf || 'Sin resumen corto.'}</p>
                  {isOpen && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border/60 text-[11px]">
                      <div><strong>Base (INT {sp.intReq.base}, Z {sp.zeon.base}):</strong> {sp.grados.base || '—'}</div>
                      <div><strong>Intermedio (INT {sp.intReq.intermedio}, Z {sp.zeon.intermedio}):</strong> {sp.grados.intermedio || '—'}</div>
                      <div><strong>Avanzado (INT {sp.intReq.avanzado}, Z {sp.zeon.avanzado}):</strong> {sp.grados.avanzado || '—'}</div>
                      <div><strong>Arcano (INT {sp.intReq.arcano}, Z {sp.zeon.arcano}):</strong> {sp.grados.arcano || '—'}</div>
                      {sp.descripcionPdf && (
                        <div className="sm:col-span-2 text-muted pt-1">{sp.descripcionPdf}</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
