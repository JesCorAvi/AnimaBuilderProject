import * as React from 'react';
import { BookOpen, Lock, Plus, Search, SlidersHorizontal, Trash2, Wand2 } from 'lucide-react';
import { MAGIC_DATA, PREREQUISITES_RULES, SHEELE_DATA } from '@/data';
import {
  METAMAGIC_GRAPH,
  checkMagicPathEligibility,
  checkMetamagicNodeEligibility,
  checkSpellEligibility,
  getActiveMetamagicNodeIds,
  hasDon,
  normText,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import {
  CatalogPickerModal,
  SlideOverDrawer,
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
  const [subTab, setSubTab] = React.useState<'esfera' | 'metamagia' | 'sheele' | 'grimorio'>('esfera');
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [viaPickerOpen, setViaPickerOpen] = React.useState(false);
  const [spellQuery, setSpellQuery] = React.useState('');
  const [spellVia, setSpellVia] = React.useState('Todas');
  const [onlyAvailSpells, setOnlyAvailSpells] = React.useState(false);
  const [onlyAvailMeta, setOnlyAvailMeta] = React.useState(false);
  const [hideLowerLvlMeta, setHideLowerLvlMeta] = React.useState(true); // Metamagia!R6
  const [selectedSpellId, setSelectedSpellId] = React.useState<string | null>(null);
  const [newInvocacion, setNewInvocacion] = React.useState(MAGIC_DATA.invocaciones[0]?.nombre ?? '');

  const uniqueSpellVias = React.useMemo(
    () => ['Todas', ...Array.from(new Set(MAGIC_DATA.conjuros.map((c) => c.via).filter(Boolean)))],
    [],
  );

  const filteredSpells = React.useMemo(() => {
    const q = spellQuery.trim().toLowerCase();
    return MAGIC_DATA.conjuros
      .filter((sp) => {
        if (spellVia !== 'Todas' && sp.via !== spellVia) return false;
        if (onlyAvailSpells && !sheet.misticos.conjurosVia.includes(sp.nombre)) {
          if (!checkSpellEligibility(sp.nombre, sheet, computed).available) return false;
        }
        if (!q) return true;
        return `${sp.nombre} ${sp.via} ${sp.tipo} ${sp.efecto} ${sp.descripcionPdf ?? ''}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 100);
  }, [spellQuery, spellVia, onlyAvailSpells, sheet, computed]);

  const selectedSpell =
    filteredSpells.find((s) => s.id === selectedSpellId) ?? filteredSpells[0] ?? null;

  const activeMetaIds = React.useMemo(
    () => getActiveMetamagicNodeIds(sheet.misticos.metamagiaActiva),
    [sheet.misticos.metamagiaActiva],
  );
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

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Wand2 className="h-5 w-5 text-magic" aria-hidden="true" />}
        title="Místicos"
        subtitle="Esfera mística, convocación, metamagia, Sheele y grimorio de 640 conjuros"
        actions={
          <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Teorema y ajustes
          </Button>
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
            <div className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-xs text-danger flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Sin Don:</strong> necesitas la ventaja «Don» en la hoja Principal para acceder a vías mágicas, conjuros o metamagia (Místicos!C29).
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Zeón Máximo"
              value={magic.zeonMax}
              sublabel={`ACT: ${magic.actFinal} · Innata: ${magic.magiaInnata}`}
              breakdown={magic.breakdown.zeonMax}
              tone="magic"
            />
            <StatCard
              label="Regeneración Zeón"
              value={magic.regZeonFinal}
              sublabel={`Mant. activos: ${sheet.misticos.mantenimientosActivos}`}
              breakdown={magic.breakdown.regZeon}
            />
            <div className="rounded-xl border border-border bg-surface p-4 card-shadow space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Nivel de Magia
              </div>
              <div
                className={`text-2xl font-bold tabular-nums ${
                  magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'text-danger' : 'text-foreground'
                }`}
              >
                {magic.nivelMagiaUsado} / {magic.nivelMagiaMax}
              </div>
              <ProgressBar
                value={magic.nivelMagiaUsado}
                max={magic.nivelMagiaMax}
                tone={magic.nivelMagiaUsado > magic.nivelMagiaMax ? 'danger' : 'magic'}
              />
            </div>
            <StatCard
              label="Proyección Mágica"
              value={`${magic.proyMagOfensiva} / ${magic.proyMagDefensiva}`}
              sublabel={`Ofensiva / Defensiva · Deseq. ${sheet.misticos.desequilibrioOfensivo}`}
            />
          </div>

          {/* Convocación */}
          <Card>
            <CardContent className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-[11px] font-semibold uppercase text-muted">Convocar</div>
                <div className="text-2xl font-bold tabular-nums mt-0.5">{magic.convocar}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase text-muted">Controlar</div>
                <div className="text-2xl font-bold tabular-nums mt-0.5">{magic.controlar}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase text-muted">Atar</div>
                <div className="text-2xl font-bold tabular-nums mt-0.5">{magic.atar}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase text-muted">Desconvocar</div>
                <div className="text-2xl font-bold tabular-nums mt-0.5">{magic.desconvocar}</div>
              </div>
            </CardContent>
          </Card>

          {/* Vías de Magia */}
          <Card>
            <CardHeader>
              <CardTitle>
                Vías de Magia · Teorema: {sheet.misticos.teorema} · Cupo LA: {magic.conjurosLAUsados}/{magic.cupoConjurosLA}
              </CardTitle>
              <Button size="sm" onClick={() => setViaPickerOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Añadir vía
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {sheet.misticos.vias.length === 0 ? (
                <p className="p-5 text-sm text-muted">No hay vías de magia seleccionadas.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {sheet.misticos.vias.map((entry, idx) => {
                    const comp = magic.vias[idx];
                    return (
                      <li key={entry.via} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm text-foreground">{entry.via}</strong>
                          <Badge variant="magic">{comp?.tipo ?? 'Mayor'}</Badge>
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
                                <option
                                  key={sv}
                                  value={sv}
                                  disabled={forbidden && !sheet.permitirOmitirRequisitos}
                                >
                                  {sv}{forbidden ? ' (prohibida)' : ''}
                                </option>
                              );
                            })}
                          </Select>
                          <span className="text-xs text-muted">
                            Nv vía: <strong>{comp?.nivelVia ?? 0}</strong> · LA: <strong>{comp?.conjurosLibreAcceso ?? 0}</strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted">Nv invertidos</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            className="inline-num-input w-16 text-sm"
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
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Invocaciones */}
          <Card>
            <CardHeader>
              <CardTitle>Invocaciones ({sheet.misticos.invocaciones.length})</CardTitle>
              <div className="flex items-center gap-2">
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
            {sheet.misticos.especialidadConjurador === 'Invocador' && (
              <div className="px-5 py-2 border-b border-border bg-danger-soft text-[11px] text-danger">
                Invocador: No puede convocar criaturas (Místicos!N27).
              </div>
            )}
            {sheet.misticos.especialidadConjurador === 'Elementalismo' && (
              <div className="px-5 py-2 border-b border-border bg-surface-elevated text-[11px] text-muted">
                Elementalismo: +30 sobre seres afines, -30 sobre el resto, -60 sobre opuestos (Místicos!N27).
              </div>
            )}
            {sheet.misticos.invocaciones.length > 0 && (
              <CardContent className="flex flex-wrap gap-1.5">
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
              </CardContent>
            )}
          </Card>

          {/* Conjuros aprendidos */}
          {sheet.misticos.conjurosVia.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Conjuros en el grimorio del personaje ({sheet.misticos.conjurosVia.length})</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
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
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {subTab === 'metamagia' && (
        <Card>
          <CardHeader>
            <div className="space-y-0.5">
              <CardTitle>
                Árbol de Metamagia — Arcana Shephirah ({magic.nivelMagiaMetamagia} / {magic.nivelMagiaMax} Nv Magia)
              </CardTitle>
              <p className="text-xs text-muted">
                Empieza en un nodo exterior sin requisito de nivel y avanza únicamente a esferas adyacentes (Arcana Exxet pág. 22).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ToggleSwitch
                label="Ocultar Nv Inferiores (Metamagia!R6)"
                checked={hideLowerLvlMeta}
                onChange={setHideLowerLvlMeta}
              />
              <ToggleSwitch
                label="Solo disponibles"
                checked={onlyAvailMeta}
                onChange={setOnlyAvailMeta}
              />
              <ToggleSwitch
                label="Metamagia activa"
                checked={sheet.misticos.usarMetamagia}
                onChange={(v) => updateActive((s) => ({ ...s, misticos: { ...s.misticos, usarMetamagia: v } }))}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2 text-[11px]">
              <Badge variant="success">Inicio libre (Nv —)</Badge>
              <Badge variant="magic">Adquirida ({activeMetaIds.size})</Badge>
              <Badge variant="neutral">Bloqueada si falta conexión/nivel/Don</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {METAMAGIC_GRAPH.filter((node) => {
                const isAct = activeMetaIds.has(node.nodeId);
                if (isAct) return true;
                if (onlyAvailMeta && !checkMetamagicNodeEligibility(node.nodeId, sheet, computed).available) {
                  return false;
                }
                return true;
              }).map((node) => {
                const isAct = activeMetaIds.has(node.nodeId);
                const elig = checkMetamagicNodeEligibility(node.nodeId, sheet, computed);
                const locked = !isAct && !elig.available;
                const canClick = isAct || elig.available || sheet.permitirOmitirRequisitos;
                const showLvlReq =
                  node.nivelArquetipo !== null &&
                  (!hideLowerLvlMeta || computed.dev.nivelTotal < node.nivelArquetipo);
                return (
                  <button
                    key={node.nodeId}
                    type="button"
                    disabled={!canClick}
                    data-meta-id={node.nodeId}
                    title={elig.reasons.join(' | ') || node.nombre}
                    onClick={() =>
                      updateActive((s) => {
                        const prev = s.misticos.metamagiaActiva;
                        const next = isAct
                          ? prev.filter((tok) => tok !== node.nodeId && normText(tok) !== normText(node.nombre))
                          : [...prev, node.nodeId];
                        return { ...s, misticos: { ...s.misticos, metamagiaActiva: next } };
                      })
                    }
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                      isAct
                        ? 'border-magic bg-primary-soft text-magic font-semibold cursor-pointer'
                        : locked
                          ? 'border-border bg-surface-elevated/60 text-muted opacity-65 disabled:cursor-not-allowed'
                          : 'border-success/50 bg-surface text-foreground hover:border-magic cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate flex items-center gap-1">
                        {locked && <Lock className="h-3 w-3 text-danger shrink-0" aria-hidden="true" />}
                        <span className="truncate">{node.nombre}</span>
                      </span>
                      <span className="font-mono shrink-0">{node.costeNivel} NM</span>
                    </div>
                    <div className="text-[10px] text-muted mt-0.5 flex items-center justify-between gap-2">
                      <span>{showLvlReq ? `Req. Nv ${node.nivelArquetipo}` : node.isEntry ? 'Nodo inicial' : `Nv ${node.nivelArquetipo} ok`}</span>
                      <span className="font-mono opacity-75">{node.nodeId}</span>
                    </div>
                    {locked && elig.reasons[0] && (
                      <div className="text-[10px] text-danger truncate mt-0.5">{elig.reasons[0]}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {subTab === 'sheele' && (
        <Card>
          <CardHeader>
            <CardTitle>Sheele (Arcana Exxet)</CardTitle>
            {sheet.sheele.vinculada !== 'No' && sheele.puntosMejoraLibres < 0 && (
              <Badge variant="danger">Exceso mejoras ({sheele.puntosMejoraLibres})</Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-5">
            {!donActive && (
              <div className="rounded-lg border border-warning/40 bg-warning-soft px-3.5 py-2 text-xs text-warning">
                Aviso: vincular una Sheele normalmente requiere poseer «Don» (Sheele!H22).
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Vinculación">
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
              <Field label="Tipo elemental">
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
              <>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-border text-center">
                  <div>
                    <dt className="text-[11px] text-muted uppercase font-semibold">Zeón Máx.</dt>
                    <dd className="text-2xl font-bold text-magic tabular-nums mt-0.5">{sheele.zeonMax}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted uppercase font-semibold">PV</dt>
                    <dd className="text-2xl font-bold tabular-nums mt-0.5">{sheele.pv}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted uppercase font-semibold">Regeneración</dt>
                    <dd className="text-2xl font-bold tabular-nums mt-0.5">{sheele.regeneracion}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted uppercase font-semibold">Mejoras libres</dt>
                    <dd className="text-2xl font-bold tabular-nums mt-0.5">{sheele.puntosMejoraLibres}</dd>
                  </div>
                </dl>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted">Mejoras de Sheele</div>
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
                          className={`px-2.5 py-1 rounded-full border text-xs cursor-pointer ${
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
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {subTab === 'grimorio' && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-border bg-surface-elevated/40">
            <BookOpen className="h-4 w-4 text-magic shrink-0" aria-hidden="true" />
            <div className="relative flex-1 min-w-52 max-w-md">
              <Search
                className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={spellQuery}
                onChange={(e) => setSpellQuery(e.target.value)}
                placeholder="Buscar entre los 640 conjuros..."
                className="pl-9 h-8 text-xs bg-surface"
              />
            </div>
            <Select className="w-44 h-8 text-xs bg-surface" value={spellVia} onChange={(e) => setSpellVia(e.target.value)}>
              {uniqueSpellVias.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => setOnlyAvailSpells((v) => !v)}
              aria-pressed={onlyAvailSpells}
              className={`h-8 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                onlyAvailSpells
                  ? 'border-success bg-success-soft text-success'
                  : 'border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              Solo disponibles
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[28rem] max-h-[68vh]">
            {/* Lista maestra */}
            <div className="md:col-span-5 overflow-y-auto border-b md:border-b-0 md:border-r border-border divide-y divide-border/70">
              {filteredSpells.map((sp) => {
                const isSelected = selectedSpell?.id === sp.id;
                const isKnown = sheet.misticos.conjurosVia.includes(sp.nombre);
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSelectedSpellId(sp.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected ? 'bg-primary-soft' : 'hover:bg-surface-elevated'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`text-sm font-medium truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                        {sp.nombre}
                      </div>
                      <div className="text-xs text-muted truncate">
                        {sp.via} · Nv {sp.nivel} · {sp.tipo}
                      </div>
                    </div>
                    {isKnown && <Badge variant="success">Aprendido</Badge>}
                  </button>
                );
              })}
            </div>

            {/* Panel detalle */}
            <div className="md:col-span-7 overflow-y-auto p-5 space-y-4">
              {selectedSpell ? (
                (() => {
                  const spKnown = sheet.misticos.conjurosVia.includes(selectedSpell.nombre);
                  const spElig = checkSpellEligibility(selectedSpell.nombre, sheet, computed);
                  const canLearn = spKnown || spElig.available || sheet.permitirOmitirRequisitos;
                  return (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-foreground">{selectedSpell.nombre}</h3>
                          <p className="text-xs text-muted">
                            {selectedSpell.via} · Nivel {selectedSpell.nivel} · {selectedSpell.tipo} · Acción: {selectedSpell.accion || 'Activa'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          disabled={!canLearn}
                          variant={spKnown ? 'secondary' : 'default'}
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
                      <RequirementBadges checks={spElig.checks} compact />
                      <p className="text-sm text-foreground/90 leading-relaxed">
                        {selectedSpell.descripcionPdf || selectedSpell.efecto || 'Sin descripción ampliada.'}
                      </p>
                      <div className="divide-y divide-border border-t border-border text-xs">
                        <div className="py-2"><strong>Base</strong> (INT {selectedSpell.intReq.base}, Zeón {selectedSpell.zeon.base}): {selectedSpell.grados.base || '—'}</div>
                        <div className="py-2"><strong>Intermedio</strong> (INT {selectedSpell.intReq.intermedio}, Zeón {selectedSpell.zeon.intermedio}): {selectedSpell.grados.intermedio || '—'}</div>
                        <div className="py-2"><strong>Avanzado</strong> (INT {selectedSpell.intReq.avanzado}, Zeón {selectedSpell.zeon.avanzado}): {selectedSpell.grados.avanzado || '—'}</div>
                        <div className="py-2"><strong>Arcano</strong> (INT {selectedSpell.intReq.arcano}, Zeón {selectedSpell.zeon.arcano}): {selectedSpell.grados.arcano || '—'}</div>
                      </div>
                    </>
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
    </div>
  );
}
