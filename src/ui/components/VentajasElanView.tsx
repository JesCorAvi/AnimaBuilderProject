import * as React from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { ELAN_DATA } from '@/data';
import { checkElanGiftEligibility, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { CatalogPickerModal, CollapsibleSection, type CatalogItem } from '@/ui/primitives/Layout';
import { Badge, Button, Card, CardContent, Field, Input, SectionTitle } from '@/ui/primitives/ui';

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

  return (
    <div className="space-y-6">
      <SectionTitle
        icon={<Star className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Elan"
        subtitle="Hoja Elan — afinidad con las 14 deidades (Beryls y Shajads) y Elan personalizado"
        actions={
          <Button size="sm" onClick={() => setDeityPickerOpen(true)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir deidad
          </Button>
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
        <div className="space-y-4">
          {sheet.elan.entradas.map((entry, idx) => {
            const deityDef = ELAN_DATA.deidades.find((d) => d.nombre === entry.deidad);
            const comp = computed.elan[idx];
            return (
              <CollapsibleSection
                key={entry.deidad}
                title={entry.deidad === 'Personalizado' && sheet.elan.personalizadoNombre ? sheet.elan.personalizadoNombre : entry.deidad}
                badge={
                  <Badge variant={comp?.exceso ? 'danger' : 'primary'}>
                    Gastado {comp?.elanGastado ?? 0} / {entry.valor}
                  </Badge>
                }
                rightSlot={
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <span>Elan</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className="inline-num-input w-16 text-sm font-semibold text-foreground"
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
                    </div>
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
                }
              >
                <div className="p-5 space-y-4">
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
                  {deityDef && (
                    <ul className="divide-y divide-border">
                      {deityDef.dones.map((don) => {
                        const active = entry.dones.includes(don.nombre);
                        const elig = checkElanGiftEligibility(entry.deidad, don.nombre, sheet);
                        const unlocked = entry.valor >= don.elanMin;
                        const canClick = active || elig.available || sheet.permitirOmitirRequisitos;
                        return (
                          <li key={`${don.fila}-${don.nombre}`} className="py-3 flex items-start justify-between gap-4">
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <strong className="text-sm text-foreground">{don.nombre}</strong>
                                <Badge variant={unlocked ? 'success' : 'danger'}>
                                  Req. Elan {don.elanMin}
                                </Badge>
                                <Badge variant="neutral">Coste {don.coste}</Badge>
                              </div>
                              {!active && !elig.available && (
                                <p className="text-[11px] text-danger">{elig.reasons.join(' · ')}</p>
                              )}
                              {don.descripcion && (
                                <p className="text-xs text-muted leading-relaxed">{don.descripcion}</p>
                              )}
                            </div>
                            <Button
                              size="sm"
                              variant={active ? 'default' : 'outline'}
                              disabled={!canClick}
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
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </CollapsibleSection>
            );
          })}
        </div>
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
