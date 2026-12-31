import * as React from 'react';
import { BookOpen, Lock, Plus, Search, SlidersHorizontal, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { MAGIC_DATA, PREREQUISITES_RULES, SHEELE_DATA } from '@/data';
import {
  checkMagicPathEligibility,
  checkSpellEligibility,
  hasDon,
  normText,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { formatSourceBook } from '@/ui/lib/formatSource';
import { CreatureBuilderDialog } from '@/ui/components/CreatureBuilderDialog';
import { MetamagiaTreeSvg } from '@/ui/components/trees/MetamagiaTreeSvg';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import {
  CatalogPickerModal,
  SlideOverDrawer,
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
  ToggleSwitch,
} from '@/ui/primitives/ui';

const PROY_DIF_REF = [
  { dif: '40', label: 'Rutina' },
  { dif: '80', label: 'Fácil' },
  { dif: '120', label: 'Media' },
  { dif: '140', label: 'Difícil' },
  { dif: '180', label: 'Muy Difícil' },
  { dif: '240', label: 'Absurda' },
  { dif: '280', label: 'Casi Imp.' },
  { dif: '320', label: 'Imposible' },
];

export function MagiaView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { magic, sheele } = computed;
  const [subTab, setSubTab] = React.useState<'esfera' | 'metamagia' | 'sheele' | 'grimorio'>('esfera');
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [viaPickerOpen, setViaPickerOpen] = React.useState(false);
  const [spellQuery, setSpellQuery] = React.useState('');
  const [spellVia, setSpellVia] = React.useState('Todas');
  const [spellNivelRango, setSpellNivelRango] = React.useState('Todos');
  const [spellTipo, setSpellTipo] = React.useState('Todos');
  const [onlyAvailSpells, setOnlyAvailSpells] = React.useState(false);
  const [onlyMyVias, setOnlyMyVias] = React.useState(false);
  const [selectedSpellId, setSelectedSpellId] = React.useState<string | null>(null);
  const [newInvocacion, setNewInvocacion] = React.useState(MAGIC_DATA.invocaciones[0]?.nombre ?? '');
  const [creatureBuilderOpen, setCreatureBuilderOpen] = React.useState(false);

  // Identificador único garantizado (evita las 110 colisiones `Libre acceso2/12/...` de magic.json)
  const spellUid = React.useCallback(
    (sp: (typeof MAGIC_DATA.conjuros)[number]) => `${sp.via}::${sp.fila}::${sp.nombre}`,
    [],
  );

  const uniqueSpellVias = React.useMemo(
    () => ['Todas', ...Array.from(new Set(MAGIC_DATA.conjuros.map((c) => c.via).filter(Boolean)))],
    [],
  );
  const uniqueSpellTipos = React.useMemo(
    () => ['Todos', ...Array.from(new Set(MAGIC_DATA.conjuros.map((c) => c.tipo).filter(Boolean)))],
    [],
  );

  const deferredSpellQuery = React.useDeferredValue(spellQuery);
  const filteredSpells = React.useMemo(() => {
    const q = deferredSpellQuery.trim().toLowerCase();
    const myViaSet = new Set<string>();
    for (const v of sheet.misticos.vias) {
      if (v.via) myViaSet.add(normText(v.via));
      if (v.subvia) myViaSet.add(normText(v.subvia));
    }
    return MAGIC_DATA.conjuros.filter((sp) => {
      if (spellVia !== 'Todas' && sp.via !== spellVia) return false;
      if (spellTipo !== 'Todos' && sp.tipo !== spellTipo) return false;
      if (spellNivelRango !== 'Todos') {
        const [minS, maxS] = spellNivelRango.split('-').map(Number);
        if (sp.nivel < minS || sp.nivel > maxS) return false;
      }
      if (onlyMyVias) {
        const isKnown = sheet.misticos.conjurosVia.includes(sp.nombre);
        const inVia = myViaSet.has(normText(sp.via)) || normText(sp.via) === 'libre acceso';
        if (!isKnown && !inVia) return false;
      }
      if (onlyAvailSpells && !sheet.misticos.conjurosVia.includes(sp.nombre)) {
        if (!checkSpellEligibility(sp.nombre, sheet, computed).available) return false;
      }
      if (!q) return true;
      return `${sp.nombre} ${sp.via} ${sp.seccion} ${sp.tipo} ${sp.efecto}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredSpellQuery, spellVia, spellTipo, spellNivelRango, onlyMyVias, onlyAvailSpells, sheet, computed]);

  const selectedSpell =
    filteredSpells.find((s) => spellUid(s) === selectedSpellId) ?? filteredSpells[0] ?? null;

  const donActive = hasDon(sheet);
  const subviaNames = React.useMemo(
    () => Object.keys(PREREQUISITES_RULES.subviaForbiddenParents),
    [],
  );

  const viaCatalog = React.useMemo<CatalogItem[]>(
    () =>
      MAGIC_DATA.vias.map((v) => ({
        id: `via-${v.nombre}`,
        title: v.nombre,
        group: v.tipo,
        subtitle: v.opuestas.length > 0 ? `Opuestas: ${v.opuestas.join(', ')}` : 'Sin vía opuesta',
        metaBadge: v.tipo,
        metaVariant: 'magic',
        description: `Vía de magia ${v.tipo}.${v.opuestas.length > 0 ? ` Vías opuestas: ${v.opuestas.join(', ')}.` : ''}`,
        isAdded: sheet.misticos.vias.some((x) => x.via === v.nombre),
        eligibility: checkMagicPathEligibility(v.nombre, '', sheet),
      })),
    [sheet],
  );

  const toggleMetamagicNode = (nodeId: string) => {
    updateActive((s) => {
      const prev = s.misticos.metamagiaActiva;
      const exists = prev.includes(nodeId);
      const next = exists ? prev.filter((tok) => tok !== nodeId) : [...prev, nodeId];
      return { ...s, misticos: { ...s.misticos, metamagiaActiva: next } };
    });
  };

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<Wand2 className="h-4 w-4 text-magic" aria-hidden="true" />}
        title="Místicos"
        meta={`Zeón ${magic.zeonMax} · ACT ${magic.actFinal} · NvMag ${magic.nivelMagiaUsado}/${magic.nivelMagiaMax}`}
        actions={
          <div className="flex items-center gap-1.5">
            <WikiHelpButton
              slug={
                subTab === 'metamagia'
                  ? 'metamagia-y-esferas'
                  : subTab === 'sheele'
                    ? 'sheele-y-espiritus'
                    : subTab === 'grimorio'
                      ? 'vias-de-magia-y-subvias'
                      : 'fundamentos-de-la-magia'
              }
              label={
                subTab === 'metamagia'
                  ? 'Metamagia y Esferas'
                  : subTab === 'sheele'
                    ? 'Sheele y Espíritus'
                    : subTab === 'grimorio'
                      ? 'Vías de Magia y Sub-vías'
                      : 'Fundamentos de la Magia'
              }
            />
            <WikiHelpButton slug="teoremas-magicos" label="Teoremas Mágicos" />
            <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Teorema y ajustes
            </Button>
          </div>
        }
      />

      <SubTabs
        ariaLabel="Secciones místicas"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'esfera', label: 'Esfera Mística', count: sheet.misticos.vias.length },
          { id: 'metamagia', label: 'Metamagia', count: sheet.misticos.metamagiaActiva.length },
          { id: 'sheele', label: 'Sheele', count: sheet.sheele.vinculada !== 'No' ? 1 : 0 },
          { id: 'grimorio', label: 'Grimorio', count: MAGIC_DATA.conjuros.length },
        ]}
      />

      {subTab === 'esfera' && (
        <div className="space-y-5">
          {!donActive && (
            <div className="rounded-[3px] border border-danger/40 bg-danger-soft px-4 py-3 text-xs text-danger flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Sin Don:</strong> necesitas la ventaja «Don» en la hoja Principal para acceder a vías mágicas, conjuros o metamagia (Místicos!C29).
              </span>
            </div>
          )}

          {/* Fila superior fiel a `10_Místicos.png`: 3 bloques KPI + Zeón */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <Card>
              <CardContent className="p-3.5 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-[0.02em] text-magic">Nivel de Magia</div>
                <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                  <div>
                    <div className="text-[10px] text-muted">Máx.</div>
                    <div className="text-lg font-bold">{magic.nivelMagiaMax}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">Usado</div>
                    <div className={`text-lg font-bold ${magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'text-danger' : ''}`}>
                      {magic.nivelMagiaUsado}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">Metam.</div>
                    <div className="text-lg font-bold text-magic">{magic.nivelMagiaMetamagia}</div>
                  </div>
                </div>
                <ProgressBar
                  value={magic.nivelMagiaUsado}
                  max={magic.nivelMagiaMax}
                  tone={magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'danger' : 'magic'}
                />
                {magic.nivelMagiaUsado > magic.nivelMagiaMax && (
                  <div className="text-center">
                    <InlineAlert align="center" source="Místicos!C29" testId="inline-alert-magic-nm">
                      Exceso de Nivel de Magia
                    </InlineAlert>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.02em] text-magic">Acumulación</div>
                <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                  <div>
                    <div className="text-[10px] text-muted">Reg.</div>
                    <div className="text-lg font-bold">{magic.regZeonFinal}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">ACT</div>
                    <div className="text-lg font-bold">{magic.actFinal}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">Innato</div>
                    <div className="text-lg font-bold text-magic">{magic.magiaInnata}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.02em] text-magic">Proyección Mágica</div>
                <div className="grid grid-cols-4 gap-1 text-center tabular-nums">
                  <div>
                    <div className="text-[9px] text-muted">Turno</div>
                    <div className="text-base font-bold">{computed.char.turnoNatural.total}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted">At.</div>
                    <div className="text-base font-bold">{magic.proyMagOfensiva}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted">Def.</div>
                    <div className="text-base font-bold">{magic.proyMagDefensiva}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted">Deseq.</div>
                    <div className="text-base font-bold text-muted">{sheet.misticos.desequilibrioOfensivo}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.02em] text-magic">Zeón y Mant.</div>
                <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                  <div className="col-span-2">
                    <div className="text-[10px] text-muted">Zeón Máximo</div>
                    <div className="text-xl font-bold text-magic">{magic.zeonMax}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">Mant.</div>
                    <div className="text-lg font-bold">{sheet.misticos.mantenimientosActivos}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Vías de Magia + Convocatoria lado a lado */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <Card className="xl:col-span-8 overflow-hidden">
              <CardHeader className="py-3">
                <CardTitle className="text-sm flex flex-wrap items-center gap-2">
                  <span>Vías de Magia · Teorema: {sheet.misticos.teorema} · LA: {magic.conjurosLAUsados}/{magic.cupoConjurosLA}</span>
                  {sheet.misticos.teorema === 'Shamanica' &&
                    sheet.misticos.vias.some((v) => normText(v.via) === 'nigromancia') && (
                      <InlineAlert source="Místicos!C29" testId="inline-alert-magic-shamanica">
                        Vía cerrada a Shamanica
                      </InlineAlert>
                    )}
                </CardTitle>
                <Button size="sm" onClick={() => setViaPickerOpen(true)}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Añadir vía
                </Button>
              </CardHeader>
              <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de Vías de Magia">
                <table className="anima-table text-xs">
                  <thead>
                    <tr>
                      <th>Vía</th>
                      <th>Sub-Vía</th>
                      <th className="text-center">Usado</th>
                      <th className="text-center">Nivel</th>
                      <th className="text-center">LA</th>
                      <th>Opuestas / Tipo</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {sheet.misticos.vias.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-muted py-6">
                          No hay vías de magia seleccionadas.
                        </td>
                      </tr>
                    ) : (
                      sheet.misticos.vias.map((entry, idx) => {
                        const comp = magic.vias[idx];
                        const viaDef = MAGIC_DATA.vias.find((v) => v.nombre === entry.via);
                        return (
                          <tr key={entry.via}>
                            <th scope="row" className="font-semibold">{entry.via}</th>
                            <td>
                              <Select
                                className="h-7 text-xs w-36"
                                aria-label={`Subvía de ${entry.via}`}
                                value={entry.subvia}
                                onChange={(e) => {
                                  const sv = e.target.value;
                                  if (sv) {
                                    const check = checkMagicPathEligibility(entry.via, sv, sheet);
                                    if (!check.available && !sheet.permitirOmitirRequisitos) return;
                                  }
                                  updateActive((s) => {
                                    const next = [...s.misticos.vias];
                                    next[idx] = { ...next[idx], subvia: sv };
                                    return { ...s, misticos: { ...s.misticos, vias: next } };
                                  });
                                }}
                              >
                                <option value="">Sin subvía</option>
                                {subviaNames.map((sv) => {
                                  const forbidden = (PREREQUISITES_RULES.subviaForbiddenParents[sv] ?? []).some(
                                    (f) => normText(f) === normText(entry.via),
                                  );
                                  return (
                                    <option key={sv} value={sv} disabled={forbidden && !sheet.permitirOmitirRequisitos}>
                                      {sv}{forbidden ? ' (prohibida)' : ''}
                                    </option>
                                  );
                                })}
                              </Select>
                            </td>
                            <td className="text-center">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                aria-label={`Niveles invertidos en ${entry.via}`}
                                className="inline-num-input w-14 text-xs"
                                value={entry.zeonInvertido}
                                onChange={(e) =>
                                  updateActive((s) => {
                                    const next = [...s.misticos.vias];
                                    next[idx] = { ...next[idx], zeonInvertido: Math.max(0, Number(e.target.value) || 0) };
                                    return { ...s, misticos: { ...s.misticos, vias: next } };
                                  })
                                }
                              />
                            </td>
                            <td className="text-center font-bold tabular-nums text-magic">{comp?.nivelVia ?? 0}</td>
                            <td className="text-center tabular-nums">{comp?.conjurosLibreAcceso ?? 0}</td>
                            <td className="text-[11px] text-muted">
                              <Badge variant="magic" className="mr-1 text-[10px]">{comp?.tipo ?? 'Mayor'}</Badge>
                              {viaDef?.opuestas.length ? viaDef.opuestas.join(', ') : '—'}
                            </td>
                            <td>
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
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="xl:col-span-4">
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Convocatoria</CardTitle>
                {sheet.misticos.especialidadConjurador && (
                  <Badge variant="neutral">{sheet.misticos.especialidadConjurador}</Badge>
                )}
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5 text-center tabular-nums">
                  <div className="rounded-[3px] bg-surface-elevated/60 p-2.5">
                    <div className="text-[10px] uppercase font-semibold text-muted">Convocar</div>
                    <div className="text-xl font-bold mt-0.5">{magic.convocar}</div>
                  </div>
                  <div className="rounded-[3px] bg-surface-elevated/60 p-2.5">
                    <div className="text-[10px] uppercase font-semibold text-muted">Dominación</div>
                    <div className="text-xl font-bold mt-0.5">{magic.controlar}</div>
                  </div>
                  <div className="rounded-[3px] bg-surface-elevated/60 p-2.5">
                    <div className="text-[10px] uppercase font-semibold text-muted">Atadura</div>
                    <div className="text-xl font-bold mt-0.5">{magic.atar}</div>
                  </div>
                  <div className="rounded-[3px] bg-surface-elevated/60 p-2.5">
                    <div className="text-[10px] uppercase font-semibold text-muted">Desconvocar</div>
                    <div className="text-xl font-bold mt-0.5">{magic.desconvocar}</div>
                  </div>
                </div>
                {sheet.misticos.especialidadConjurador === 'Invocador' && (
                  <div className="rounded-[3px] bg-danger-soft px-3 py-2 text-[11px] text-danger">
                    Invocador: No puede convocar criaturas (Místicos!N27).
                  </div>
                )}
                {sheet.misticos.especialidadConjurador === 'Elementalismo' && (
                  <div className="rounded-[3px] bg-surface-elevated px-3 py-2 text-[11px] text-muted">
                    Elementalismo: +30 afines, -30 resto, -60 opuestos (Místicos!N27).
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Invocaciones + Referencia rápida de Dificultades / Conjuros Seleccionados */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-8 space-y-4">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Invocaciones y Encarnaciones ({sheet.misticos.invocaciones.length})</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCreatureBuilderOpen(true)}
                      title="Abrir constructor guiado de seres e invocaciones"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Crear ser
                    </Button>
                    <Select className="h-8 text-xs w-44" value={newInvocacion} onChange={(e) => setNewInvocacion(e.target.value)}>
                      {MAGIC_DATA.invocaciones.map((inv) => (
                        <option key={inv.nombre} value={inv.nombre}>{inv.nombre}</option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={
                        (!donActive || sheet.misticos.especialidadConjurador === 'Invocador') &&
                        !sheet.permitirOmitirRequisitos
                      }
                      onClick={() => {
                        if (!newInvocacion || sheet.misticos.invocaciones.includes(newInvocacion)) return;
                        updateActive((s) => ({
                          ...s,
                          misticos: { ...s.misticos, invocaciones: [...s.misticos.invocaciones, newInvocacion] },
                        }));
                      }}
                    >
                      + Añadir
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {sheet.misticos.invocaciones.length === 0 ? (
                    <p className="text-xs text-muted">Sin invocaciones registradas.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {sheet.misticos.invocaciones.map((inv) => (
                        <Badge key={inv} variant="magic" className="gap-1">
                          {inv}
                          <button
                            type="button"
                            className="cursor-pointer hover:text-danger"
                            onClick={() =>
                              updateActive((s) => ({
                                ...s,
                                misticos: { ...s.misticos, invocaciones: s.misticos.invocaciones.filter((n) => n !== inv) },
                              }))
                            }
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Conjuros Seleccionados ({sheet.misticos.conjurosVia.length})</CardTitle>
                  <Button size="sm" variant="outline" onClick={() => setSubTab('grimorio')}>
                    Abrir Grimorio
                  </Button>
                </CardHeader>
                <CardContent className="p-4">
                  {sheet.misticos.conjurosVia.length === 0 ? (
                    <p className="text-xs text-muted">Sin conjuros añadidos desde el Grimorio.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {sheet.misticos.conjurosVia.map((sp) => (
                        <Badge key={sp} variant="magic" className="gap-1">
                          {sp}
                          <button
                            type="button"
                            className="cursor-pointer hover:text-danger"
                            onClick={() =>
                              updateActive((s) => ({
                                ...s,
                                misticos: { ...s.misticos, conjurosVia: s.misticos.conjurosVia.filter((n) => n !== sp) },
                              }))
                            }
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">
                    Conjuros de Libre Acceso ({sheet.misticos.conjurosLibreAcceso.length}/{magic.cupoConjurosLA})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {sheet.misticos.conjurosLibreAcceso.length === 0 ? (
                    <p className="text-xs text-muted">Sin conjuros de libre acceso seleccionados.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {sheet.misticos.conjurosLibreAcceso.map((sp, i) => (
                        <Badge key={`${sp.via}-${sp.nombre}-${i}`} variant="neutral" className="gap-1.5">
                          <span className="font-semibold text-foreground">{sp.nombre}</span>
                          <span className="text-muted text-[10px]">
                            {sp.via ? `${sp.via} ` : ''}Nv {sp.nivelVia}
                          </span>
                          <button
                            type="button"
                            className="cursor-pointer hover:text-danger"
                            aria-label={`Quitar conjuro de libre acceso ${sp.nombre}`}
                            onClick={() =>
                              updateActive((s) => ({
                                ...s,
                                misticos: {
                                  ...s.misticos,
                                  conjurosLibreAcceso: s.misticos.conjurosLibreAcceso.filter((_, idx) => idx !== i),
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
                </CardContent>
              </Card>
            </div>

            {/* Tabla rápida de Dificultades / Proyección Mágica (Místicos!p1 + Místicos!M67:M73) */}
            <Card className="xl:col-span-4 overflow-hidden">
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Referencia · Dificultades</CardTitle>
                {magic.metamagicEffects.proyDeterminadaSpheres > 0 && (
                  <Badge variant="magic" className="text-[10px]">
                    Det. {magic.metamagicEffects.proyDeterminadaSpheres}/7
                  </Badge>
                )}
              </CardHeader>
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th>Dificultad</th>
                    <th className="text-right">Resultado</th>
                    {magic.metamagicEffects.proyDeterminadaSpheres > 0 && (
                      <th className="text-right">Det. (Zeón)</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {PROY_DIF_REF.map((r) => {
                    const det = magic.metamagicEffects.proyDeterminadaUnlocked.find(
                      (u) => String(u.dif) === r.dif,
                    );
                    return (
                      <tr key={r.dif}>
                        <th scope="row">{r.label}</th>
                        <td className="text-right font-mono font-semibold tabular-nums">{r.dif}</td>
                        {magic.metamagicEffects.proyDeterminadaSpheres > 0 && (
                          <td className="text-right font-mono text-magic tabular-nums">
                            {det ? `${det.zeon} Z` : '—'}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {magic.metamagicEffects.proyDeterminadaUnlocked
                    .filter((u) => u.dif > 320)
                    .map((u) => (
                      <tr key={u.dif}>
                        <th scope="row">{u.label}</th>
                        <td className="text-right font-mono font-semibold tabular-nums">{u.dif}</td>
                        <td className="text-right font-mono text-magic tabular-nums">{u.zeon} Z</td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {magic.metamagicEffects.regZeonBonus > 0 && (
                <div className="px-3 py-2 border-t border-border bg-primary-soft/50 text-[11px] text-foreground">
                  <strong>Metamagia activa:</strong> Reg. zeónica avanzada{' '}
                  <strong className="text-magic">+{magic.metamagicEffects.regZeonBonus}</strong> base (PDs!W95).
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {subTab === 'metamagia' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[3px] border border-border bg-surface px-4 py-2">
            <div className="text-xs text-muted">
              <strong className="font-display text-sm font-medium text-foreground">Arcana Shephirah</strong> — inicia en una esfera sin nivel y avanza solo a nodos conectados.
            </div>
            <ToggleSwitch
              label="Metamagia activa"
              checked={sheet.misticos.usarMetamagia}
              onChange={(v) => updateActive((s) => ({ ...s, misticos: { ...s.misticos, usarMetamagia: v } }))}
            />
          </div>
          <MetamagiaTreeSvg sheet={sheet} computed={computed} onToggle={toggleMetamagicNode} />
        </div>
      )}

      {subTab === 'sheele' && (
        <div className="space-y-4">
          {!donActive && (
            <div className="rounded-[3px] border border-warning/40 bg-warning-soft px-3.5 py-2 text-xs text-warning">
              Aviso: vincular una Sheele normalmente requiere poseer «Don» (Sheele!H22).
            </div>
          )}

          {/* Cabecera fiel a `12_Sheele.png` */}
          <Card>
            <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <Field label="Tipo de Sheele">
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
            </CardContent>
          </Card>

          {sheet.sheele.vinculada !== 'No' && (
            /* 3 columnas fieles a `12_Sheele.png` */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Col 1: Características */}
              <Card className="lg:col-span-4 overflow-hidden">
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Características</CardTitle>
                  <Badge variant={sheele.puntosMejoraLibres < 0 ? 'danger' : 'magic'}>
                    Mejoras libres: {sheele.puntosMejoraLibres}
                  </Badge>
                </CardHeader>
                <table className="anima-table text-xs">
                  <thead>
                    <tr>
                      <th>Car.</th>
                      <th className="text-center">Total</th>
                      <th className="text-center">Esp.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(sheele.stats).map(([k, v]) => (
                      <tr key={k}>
                        <th scope="row" className="font-semibold">{k}</th>
                        <td className="text-center font-bold tabular-nums">{v}</td>
                        <td className="text-center">
                          <input
                            type="number"
                            aria-label={`Bono Sheele ${k}`}
                            className="inline-num-input w-12 text-xs"
                            value={sheet.sheele.bonoEspStats[k] ?? 0}
                            onChange={(e) =>
                              updateActive((s) => ({
                                ...s,
                                sheele: {
                                  ...s.sheele,
                                  bonoEspStats: { ...s.sheele.bonoEspStats, [k]: Number(e.target.value) || 0 },
                                },
                              }))
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              {/* Col 2: PV, Regen, Movimiento, Presencia, Zeón */}
              <Card className="lg:col-span-4">
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Vitales, Movimiento y Potenciación</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2.5 text-center tabular-nums">
                    <div className="rounded-[3px] border border-border p-2.5">
                      <div className="text-[10px] uppercase font-semibold text-muted">PV</div>
                      <div className="text-2xl font-bold text-danger">{sheele.pv}</div>
                    </div>
                    <div className="rounded-[3px] border border-border p-2.5">
                      <div className="text-[10px] uppercase font-semibold text-muted">Zeón Máx.</div>
                      <div className="text-2xl font-bold text-magic">{sheele.zeonMax}</div>
                    </div>
                    <div className="rounded-[3px] border border-border p-2.5">
                      <div className="text-[10px] uppercase font-semibold text-muted">Regen.</div>
                      <div className="text-xl font-bold">{sheele.regeneracion}</div>
                    </div>
                    <div className="rounded-[3px] border border-border p-2.5">
                      <div className="text-[10px] uppercase font-semibold text-muted">Presencia</div>
                      <div className="text-xl font-bold">{sheele.presencia}</div>
                    </div>
                  </div>
                  <div className="divide-y divide-border border-t border-border text-xs">
                    <div className="py-2 flex justify-between">
                      <span className="text-muted">Movimiento normal</span>
                      <span className="font-semibold tabular-nums">{sheele.movimiento} ({sheele.movimientoTexto})</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-muted">Vuelo</span>
                      <span className="font-semibold tabular-nums">{sheele.vuelo} ({sheele.vueloTexto})</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-muted">Penalizador POD al amo</span>
                      <span className="font-semibold tabular-nums text-danger">{sheele.podPenalizadorAmo}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Col 3: Mejoras activas y Poderes base */}
              <Card className="lg:col-span-4">
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Mejoras de Sheele</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {SHEELE_DATA.mejoras.map((m) => {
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
                          className={`px-2 py-0.5 rounded-[2px] border text-[11px] cursor-pointer ${
                            active
                              ? 'border-magic bg-primary-soft text-magic font-semibold'
                              : 'border-border bg-surface text-muted hover:text-foreground'
                          }`}
                        >
                          {m.nombre}
                        </button>
                      );
                    })}
                  </div>
                  <div className="pt-2 border-t border-border space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-muted">
                      Poderes Base ({sheet.sheele.tipo})
                    </div>
                    <ul className="space-y-1.5 text-[11px] max-h-48 overflow-y-auto">
                      {(() => {
                        const base = SHEELE_DATA.poderesBase.find(
                          (b) => normText(b.tipo) === normText(sheet.sheele.tipo),
                        );
                        if (!base) return <li className="text-muted">Sin poderes base listados.</li>;
                        return base.poderes.map((powName) => (
                          <li key={powName} className="rounded border border-border/70 bg-surface-elevated/40 px-2 py-1">
                            <div className="font-semibold text-foreground">{powName}</div>
                            {base.descripciones[powName] && (
                              <div className="text-muted text-[10px] leading-snug mt-0.5">
                                {base.descripciones[powName]}
                              </div>
                            )}
                          </li>
                        ));
                      })()}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {subTab === 'grimorio' && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-2.5 px-4 py-3 border-b border-border bg-surface-elevated/40">
            <BookOpen className="h-4 w-4 text-magic shrink-0" aria-hidden="true" />
            <div className="relative flex-1 min-w-48 max-w-sm">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <Input
                type="search"
                value={spellQuery}
                onChange={(e) => setSpellQuery(e.target.value)}
                placeholder={`Buscar entre los ${MAGIC_DATA.conjuros.length} conjuros...`}
                className="pl-9 h-8 text-xs bg-surface"
              />
            </div>
            <Select className="w-36 h-8 text-xs bg-surface" aria-label="Filtrar por vía" value={spellVia} onChange={(e) => setSpellVia(e.target.value)}>
              {uniqueSpellVias.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </Select>
            <Select className="w-28 h-8 text-xs bg-surface" aria-label="Filtrar por rango de nivel" value={spellNivelRango} onChange={(e) => setSpellNivelRango(e.target.value)}>
              <option value="Todos">Todos Nv</option>
              <option value="1-20">Nv 1–20</option>
              <option value="22-40">Nv 22–40</option>
              <option value="42-60">Nv 42–60</option>
              <option value="62-80">Nv 62–80</option>
              <option value="82-100">Nv 82–100</option>
            </Select>
            <Select className="w-32 h-8 text-xs bg-surface" aria-label="Filtrar por tipo de conjuro" value={spellTipo} onChange={(e) => setSpellTipo(e.target.value)}>
              {uniqueSpellTipos.map((t) => (
                <option key={t} value={t}>{t === 'Todos' ? 'Todos tipos' : t}</option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => setOnlyMyVias((v) => !v)}
              aria-pressed={onlyMyVias}
              className={`h-8 px-2.5 rounded-[3px] border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                onlyMyVias
                  ? 'border-magic bg-primary-soft text-magic'
                  : 'border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              Mis vías
            </button>
            <button
              type="button"
              onClick={() => setOnlyAvailSpells((v) => !v)}
              aria-pressed={onlyAvailSpells}
              className={`h-8 px-2.5 rounded-[3px] border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                onlyAvailSpells
                  ? 'border-success bg-success-soft text-success'
                  : 'border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              Solo disponibles
            </button>
            <span className="text-[11px] text-muted ml-auto tabular-nums">
              {filteredSpells.length} / {MAGIC_DATA.conjuros.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 md:h-[min(70vh,42rem)] md:overflow-hidden">
            <div className="md:col-span-5 max-h-80 md:max-h-none md:h-full min-h-0 overflow-y-auto overscroll-contain border-b md:border-b-0 md:border-r border-border divide-y divide-border/70">
              {filteredSpells.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted">
                  Ningún conjuro coincide con los filtros actuales.
                </div>
              ) : (
                filteredSpells.map((sp) => {
                  const uid = spellUid(sp);
                  const isSelected = selectedSpell ? spellUid(selectedSpell) === uid : false;
                  const isKnown = sheet.misticos.conjurosVia.includes(sp.nombre);
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => setSelectedSpellId(uid)}
                      className={`content-auto w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-[background-color,color] duration-120 ${
                        isSelected ? 'bg-primary-soft' : 'hover:bg-surface-elevated'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-medium truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                          {sp.nombre}
                        </div>
                        <div className="text-[11px] text-muted truncate">
                          {sp.via === 'Libre acceso' ? sp.seccion : sp.via} · Nv {sp.nivel} · {sp.tipo}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {sp.diario === 'Si' && (
                          <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-surface-elevated text-muted font-medium">
                            Diario
                          </span>
                        )}
                        {isKnown && <Badge variant="success">Aprendido</Badge>}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Maquetación editorial exacta del manual oficial ("Dominar la Vida") */}
            <div className="md:col-span-7 md:h-full min-h-0 overflow-y-auto overscroll-contain px-6 py-5 sm:px-8 sm:py-6">
              {selectedSpell ? (
                (() => {
                  const spKnown = sheet.misticos.conjurosVia.includes(selectedSpell.nombre);
                  const spElig = checkSpellEligibility(selectedSpell.nombre, sheet, computed);
                  const canLearn = spKnown || spElig.available || sheet.permitirOmitirRequisitos;
                  const mantVals = [
                    selectedSpell.mantenimiento.base || '—',
                    selectedSpell.mantenimiento.intermedio || '—',
                    selectedSpell.mantenimiento.avanzado || '—',
                    selectedSpell.mantenimiento.arcano || '—',
                  ];
                  const hasMant = mantVals.some((v) => v !== '—' && v !== '-' && v !== '0');
                  return (
                    <article className="max-w-[65ch] space-y-2.5 text-[13.5px] leading-[1.48] text-foreground">
                      {/* Título siena + filete horizontal continuo (exacto a Dominar la Vida) */}
                      <div className="flex items-end justify-between gap-3 border-b-[1.5px] border-primary pb-1">
                        <h3 className="font-display text-[1.28rem] font-semibold leading-tight text-primary">
                          {selectedSpell.nombre}
                        </h3>
                        <Button
                          size="sm"
                          disabled={!canLearn}
                          variant={spKnown ? 'secondary' : 'outline'}
                          className="mb-0.5 shrink-0"
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              misticos: {
                                ...s.misticos,
                                conjurosVia: spKnown
                                  ? s.misticos.conjurosVia.filter((n) => n !== selectedSpell.nombre)
                                  : [...s.misticos.conjurosVia, selectedSpell.nombre],
                              },
                            }))
                          }
                        >
                          {spKnown ? 'Quitar del grimorio' : '+ Añadir al grimorio'}
                        </Button>
                      </div>

                      {/* Fila de metadatos en 3 columnas limpias (sin pills) */}
                      <div className="grid grid-cols-3 gap-x-4 gap-y-0.5 text-[13px] pt-0.5">
                        <div>
                          <strong className="font-bold">Nivel:</strong>{' '}
                          <span className="tabular-nums">
                            {selectedSpell.via === 'Libre acceso' ? selectedSpell.seccion : selectedSpell.nivel}
                          </span>
                        </div>
                        <div className="text-center">
                          <strong className="font-bold">Acción:</strong>{' '}
                          <span>{selectedSpell.accion || 'Activa'}</span>
                        </div>
                        <div className="text-right">
                          <strong className="font-bold">Tipo:</strong>{' '}
                          <span>{selectedSpell.tipo}</span>
                        </div>
                      </div>

                      {selectedSpell.via && (
                        <div className="text-[11.5px] text-muted italic">
                          Vía de {selectedSpell.via}
                          {selectedSpell.viasCerradas.length > 0 && (
                            <>
                              {' · '}
                              <span className="text-warning not-italic">
                                <strong>Vías cerradas:</strong> {selectedSpell.viasCerradas.join(', ')}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <RequirementBadges checks={spElig.checks} compact />

                      {/* Efecto: prosa continua directamente sobre el pergamino */}
                      <p className="font-display text-[14px] leading-[1.52] text-foreground pt-1">
                        <strong className="font-sans font-bold text-[13px]">Efecto:</strong>{' '}
                        {selectedSpell.efecto || 'Sin descripción disponible.'}
                      </p>

                      {/* Tabla limpia de 4 grados sin rejilla pesada (exacta a Dominar la Vida) */}
                      <div className="pt-2 pb-1 overflow-x-auto">
                        <table className="anima-book-table">
                          <thead>
                            <tr>
                              <th>Grado</th>
                              <th>Base</th>
                              <th>Intermedio</th>
                              <th>Avanzado</th>
                              <th>Arcano</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>Zeon</td>
                              <td>{selectedSpell.zeon.base}</td>
                              <td>{selectedSpell.zeon.intermedio}</td>
                              <td>{selectedSpell.zeon.avanzado}</td>
                              <td>{selectedSpell.zeon.arcano}</td>
                            </tr>
                            <tr>
                              <td>Int. R.</td>
                              <td>{selectedSpell.intReq.base}</td>
                              <td>{selectedSpell.intReq.intermedio}</td>
                              <td>{selectedSpell.intReq.avanzado}</td>
                              <td>{selectedSpell.intReq.arcano}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Bloque inferior de grados y mantenimiento */}
                      <div className="space-y-0.5 text-[13px] pt-1 font-display leading-[1.45]">
                        <div>
                          <strong className="font-sans font-bold text-[12.5px]">Base:</strong>{' '}
                          {selectedSpell.grados.base || '—'}
                        </div>
                        <div>
                          <strong className="font-sans font-bold text-[12.5px]">Intermedio:</strong>{' '}
                          {selectedSpell.grados.intermedio || '—'}
                        </div>
                        <div>
                          <strong className="font-sans font-bold text-[12.5px]">Avanzado:</strong>{' '}
                          {selectedSpell.grados.avanzado || '—'}
                        </div>
                        <div>
                          <strong className="font-sans font-bold text-[12.5px]">Arcano:</strong>{' '}
                          {selectedSpell.grados.arcano || '—'}
                        </div>
                        {hasMant && (
                          <div className="pt-1 tabular-nums">
                            <strong className="font-sans font-bold text-[12.5px]">Mantenimiento:</strong>{' '}
                            {mantVals.join(' / ')}
                            {selectedSpell.diario === 'Si' && (
                              <>
                                {' '}
                                <em className="italic">Diario</em>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {(selectedSpell.fuentePdf || selectedSpell.paginaPdf) && (
                        <div className="pt-3 border-t border-border/60 text-[11px] text-muted italic text-right">
                          Fuente: {formatSourceBook(selectedSpell.fuentePdf, selectedSpell.paginaPdf)}
                        </div>
                      )}
                    </article>
                  );
                })()
              ) : (
                <div className="text-sm text-muted">Selecciona un conjuro para ver sus grados y efecto.</div>
              )}
            </div>
          </div>
        </Card>
      )}

      <SlideOverDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Teorema y ajustes místicos"
        subtitle="Configuración de desequilibrio elemental, especialidad de conjurador y mantenimientos"
      >
        <div className="space-y-4">
          <Field label="Teorema mágico">
            <Select
              value={sheet.misticos.teorema}
              onChange={(e) => updateActive((s) => ({ ...s, misticos: { ...s.misticos, teorema: e.target.value } }))}
            >
              {MAGIC_DATA.teoremas.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Especialidad de Conjurador">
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
          <Field label="Desequilibrio Ofensivo (-30 a +30)">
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
          <Field label="Mantenimientos activos (resta a reg. Zeón)">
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
        </div>
      </SlideOverDrawer>

      <CatalogPickerModal
        open={viaPickerOpen}
        onClose={() => setViaPickerOpen(false)}
        title="Añadir vía de magia"
        items={viaCatalog}
        groups={['Mayor', 'Menor']}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => {
          updateActive((s) => ({
            ...s,
            misticos: {
              ...s.misticos,
              vias: s.misticos.vias.some((v) => v.via === item.title)
                ? s.misticos.vias.filter((v) => v.via !== item.title)
                : [...s.misticos.vias, { via: item.title, subvia: '', zeonInvertido: 0 }],
            },
          }));
        }}
      />
      <CreatureBuilderDialog
        open={creatureBuilderOpen}
        onClose={() => setCreatureBuilderOpen(false)}
      />
    </div>
  );
}
