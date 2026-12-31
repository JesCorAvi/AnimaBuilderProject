import * as React from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { ELAN_DATA } from '@/data';
import { checkElanGiftEligibility, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { CatalogPickerModal, type CatalogItem } from '@/ui/primitives/Layout';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Field, Input, SectionTitle } from '@/ui/primitives/ui';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';

const ELAN_DEITY_WIKI_SLUGS: Record<string, string> = {
  Mikael: 'mikael',
  Zemial: 'zemial',
  Uriel: 'uriel',
  Jedah: 'jedah',
  Gabriel: 'gabriel-beryl',
  Noah: 'noah',
  Rafael: 'rafael',
  Erebus: 'erebus',
  Azrael: 'azrael',
  Abbadon: 'abbadon',
  Barakiel: 'barakiel',
  Eriol: 'eriol',
  Edamiel: 'edamiel',
  Meseguis: 'meseguis',
};

function cleanEvents(list: Array<{ evento: string; valor: number }>) {
  return list.filter((it) => it.evento && it.evento !== '0' && it.evento !== 'Elan Personalizado');
}

export function VentajasElanView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const [deityPickerOpen, setDeityPickerOpen] = React.useState(false);

  const deityItems = React.useMemo<CatalogItem[]>(
    () =>
      ELAN_DATA.deidades.map((d) => ({
        id: d.nombre,
        title: d.nombre,
        subtitle: `${d.dones.length} don(es) disponibles`,
        group: d.nombre === 'Personalizado' ? 'Personalizado' : 'Beryls / Shajads',
        metaBadge: `${d.dones.length} dones`,
        metaVariant: 'primary',
        description: d.dones.map((dn) => `• ${dn.nombre} (Elan ${dn.elanMin}, coste ${dn.coste})`).join('\n'),
        isAdded: sheet.elan.entradas.some((e) => e.deidad === d.nombre),
        actionLabel: sheet.elan.entradas.some((e) => e.deidad === d.nombre) ? 'Ya añadida' : 'Añadir afinidad',
      })),
    [sheet.elan.entradas],
  );

  // Lista plana de todos los dones adquiridos para la tabla inferior a ancho completo (`14_Elan.png`)
  const acquiredGifts = sheet.elan.entradas.flatMap((entry) => {
    const deityDef = ELAN_DATA.deidades.find((d) => d.nombre === entry.deidad);
    return entry.dones.map((donName) => {
      const def = deityDef?.dones.find((d) => d.nombre === donName);
      return {
        deidad: entry.deidad === 'Personalizado' && sheet.elan.personalizadoNombre ? sheet.elan.personalizadoNombre : entry.deidad,
        nombre: donName,
        elanMin: def?.elanMin ?? 0,
        coste: def?.coste ?? 0,
        descripcion: def?.descripcion ?? '',
      };
    });
  });

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<Star className="h-4 w-4 text-brass" aria-hidden="true" />}
        title="Elan"
        meta={`${sheet.elan.entradas.length} afinidad${sheet.elan.entradas.length === 1 ? '' : 'es'} · ${acquiredGifts.length} dones`}
        actions={
          <div className="flex items-center gap-1.5">
            <WikiHelpButton slug="elan-y-dones" label="Elan, Beryls, Shajads y Dones" />
            <Button size="sm" onClick={() => setDeityPickerOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir deidad
            </Button>
          </div>
        }
      />

      {sheet.elan.entradas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm text-muted">
              Este personaje no tiene registrado ningún vínculo de Elan.
            </p>
            <Button variant="outline" size="sm" onClick={() => setDeityPickerOpen(true)}>
              Elegir una deidad o Elan personalizado
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Paneles duales lado a lado fieles a `14_Elan.png` */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {sheet.elan.entradas.map((entry, idx) => {
              const deityDef = ELAN_DATA.deidades.find((d) => d.nombre === entry.deidad);
              const modDef = ELAN_DATA.modificadores.find((m) => m.deidad === entry.deidad);
              const comp = computed.elan[idx];
              const m50 = cleanEvents(modDef?.menor50 ?? []);
              const p50 = cleanEvents(modDef?.mayor50 ?? []);
              const pen = cleanEvents(modDef?.penalizadores ?? []);
              const displayName =
                entry.deidad === 'Personalizado' && sheet.elan.personalizadoNombre
                  ? sheet.elan.personalizadoNombre
                  : entry.deidad;

              return (
                <Card key={entry.deidad} className="overflow-hidden">
                  <CardHeader className="py-3 bg-surface-elevated/40">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base font-display">{displayName}</CardTitle>
                      {ELAN_DEITY_WIKI_SLUGS[entry.deidad] && (
                        <WikiHelpButton
                          slug={ELAN_DEITY_WIKI_SLUGS[entry.deidad]}
                          label={`Historia de ${entry.deidad}`}
                        />
                      )}
                      <Badge variant={comp?.exceso ? 'danger' : 'primary'} className="font-mono">
                        {comp?.elanGastado ?? 0} / {entry.valor}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">Elan</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        aria-label={`Elan de ${displayName}`}
                        className="inline-num-input w-14 text-sm font-bold text-foreground bg-surface border border-border rounded"
                        value={entry.valor}
                        onChange={(e) =>
                          updateActive((s) => {
                            const next = [...s.elan.entradas];
                            next[idx] = {
                              ...next[idx],
                              valor: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                            };
                            return { ...s, elan: { ...s.elan, entradas: next } };
                          })
                        }
                      />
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
                  </CardHeader>

                  <CardContent className="p-4 space-y-4">
                    {comp?.exceso && (
                      <div className="rounded-[2px] border border-danger/40 bg-danger-soft/60 px-3 py-1.5 text-center">
                        <InlineAlert align="center" source={idx === 0 ? 'Elan!C26' : 'Elan!U26'} testId={`inline-alert-elan-${idx}`}>
                          Exceso de Elán utilizado ({comp.elanGastado} / {entry.valor})
                        </InlineAlert>
                      </div>
                    )}
                    {entry.deidad === 'Personalizado' && (
                      <Field label="Nombre de la deidad personalizada">
                        <Input
                          value={sheet.elan.personalizadoNombre}
                          onChange={(e) =>
                            updateActive((s) => ({ ...s, elan: { ...s.elan, personalizadoNombre: e.target.value } }))
                          }
                        />
                      </Field>
                    )}

                    {/* Modificadores Elan: <50 | >50 | Penalizadores (`14_Elan.png`) */}
                    {(m50.length > 0 || p50.length > 0 || pen.length > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                        <div className="rounded-[3px] border border-border p-2 space-y-1">
                          <div className="font-bold uppercase tracking-wide text-success text-[10px]">Elan &lt; 50</div>
                          {m50.map((it, i) => (
                            <div key={i} className="flex justify-between gap-1.5 border-b border-border/50 pb-0.5 last:border-b-0">
                              <span className="text-muted leading-tight">{it.evento}</span>
                              <span className="font-mono font-semibold text-success shrink-0">+{it.valor}</span>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-[3px] border border-border p-2 space-y-1">
                          <div className="font-bold uppercase tracking-wide text-primary text-[10px]">Elan &gt; 50</div>
                          {p50.map((it, i) => (
                            <div key={i} className="flex justify-between gap-1.5 border-b border-border/50 pb-0.5 last:border-b-0">
                              <span className="text-muted leading-tight">{it.evento}</span>
                              <span className="font-mono font-semibold text-primary shrink-0">+{it.valor}</span>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-[3px] border border-border p-2 space-y-1">
                          <div className="font-bold uppercase tracking-wide text-danger text-[10px]">Penalizadores</div>
                          {pen.map((it, i) => (
                            <div key={i} className="flex justify-between gap-1.5 border-b border-border/50 pb-0.5 last:border-b-0">
                              <span className="text-muted leading-tight">{it.evento}</span>
                              <span className="font-mono font-semibold text-danger shrink-0">{it.valor}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Progresión de Dones */}
                    {deityDef && (
                      <div className="divide-y divide-border border-t border-border">
                        {deityDef.dones.map((don) => {
                          const active = entry.dones.includes(don.nombre);
                          const elig = checkElanGiftEligibility(entry.deidad, don.nombre, sheet);
                          const unlocked = entry.valor >= don.elanMin;
                          const canClick = active || elig.available || sheet.permitirOmitirRequisitos;
                          return (
                            <div key={`${don.fila}-${don.nombre}`} className="py-2.5 flex items-start justify-between gap-3">
                              <div className="space-y-0.5 min-w-0">
                                <h4 className="font-display text-[13.5px] font-semibold text-foreground leading-tight" style={{ fontVariantCaps: 'small-caps', color: 'var(--book-accent)' }}>
                                  {don.nombre}
                                </h4>
                                <div className="flex flex-wrap items-center gap-x-4 text-[11.5px] tabular-nums">
                                  <span>
                                    <strong>Elan mín.:</strong>{' '}
                                    <span className={unlocked ? 'text-foreground' : 'text-danger font-semibold'}>{don.elanMin}</span>
                                  </span>
                                  <span><strong>Coste:</strong> {don.coste}</span>
                                </div>
                                {!active && !elig.available && (
                                  <p className="text-[10.5px] text-danger">{elig.reasons.join(' · ')}</p>
                                )}
                                {don.descripcion && (
                                  <p className="font-display text-[12.5px] text-foreground/90 leading-snug">{don.descripcion}</p>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={active ? 'default' : 'outline'}
                                disabled={!canClick}
                                className="shrink-0 h-7 text-[11px] px-2.5"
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
                              >
                                {active ? 'Activo' : 'Elegir'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Tabla inferior a ancho completo: Poderes de Elan adquiridos (`14_Elan.png`) */}
          <Card className="overflow-hidden">
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Poderes de Elan adquiridos ({acquiredGifts.length})</CardTitle>
            </CardHeader>
            <div className="table-wrapper" role="region" tabIndex={0} aria-label="Poderes de Elan adquiridos">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th>Deidad</th>
                    <th>Don / Poder</th>
                    <th className="text-center">Umbral</th>
                    <th className="text-center">Coste</th>
                    <th>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {acquiredGifts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-6">
                        Aún no has activado ningún don de Elan.
                      </td>
                    </tr>
                  ) : (
                    acquiredGifts.map((g, i) => (
                      <tr key={`${g.deidad}-${g.nombre}-${i}`}>
                        <td className="font-medium whitespace-nowrap">{g.deidad}</td>
                        <th scope="row" className="font-semibold">{g.nombre}</th>
                        <td className="text-center tabular-nums">{g.elanMin}</td>
                        <td className="text-center tabular-nums">{g.coste}</td>
                        <td className="text-muted">{g.descripcion || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <CatalogPickerModal
        open={deityPickerOpen}
        onClose={() => setDeityPickerOpen(false)}
        title="Añadir afinidad de Elan"
        items={deityItems}
        onPick={(item) => {
          if (sheet.elan.entradas.some((e) => e.deidad === item.title)) {
            setDeityPickerOpen(false);
            return;
          }
          updateActive((s) => ({
            ...s,
            elan: { ...s.elan, entradas: [...s.elan.entradas, { deidad: item.title, valor: 10, dones: [] }] },
          }));
          setDeityPickerOpen(false);
        }}
      />
    </div>
  );
}
