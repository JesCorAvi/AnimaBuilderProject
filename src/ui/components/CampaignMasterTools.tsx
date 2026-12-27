import * as React from 'react';
import {
  Dices,
  Download,
  Eye,
  FileSpreadsheet,
  Pencil,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BestiaryEntrySchema,
  BestiaryLoreEntrySchema,
  buildBestiaryCharacterSheet,
  computeCharacter,
  computeLiveSessionModifiers,
  exportCharacterJson,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type CharacterSheet,
  type ComputedCharacter,
  type LiveSessionModifiers,
  type ResistanceKey,
} from '@/engine';
import {
  deleteCampaignCreatureApi,
  getCampaignCharacterSheetApi,
  listCampaignCreaturesApi,
  type CampaignMemberMaster,
} from '@/services/campaignsApi';
import { useCharacterStore } from '@/store/useCharacterStore';
import { CreatureBuilderDialog } from '@/ui/components/CreatureBuilderDialog';
import { HomebrewEditorDialog } from '@/ui/components/HomebrewEditorDialog';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { Badge, Button } from '@/ui/primitives/ui';

interface SecretRollEntry {
  id: string;
  time: string;
  pcName: string;
  label: string;
  rolls: number[];
  mod: number;
  total: number;
  isPifia: boolean;
  isOpen: boolean;
}

function rollOpenD100(pcName: string, label: string, mod: number): SecretRollEntry {
  const rolls: number[] = [];
  let threshold = 90;
  const first = Math.floor(Math.random() * 100) + 1;
  rolls.push(first);
  const isPifia = first <= 3;
  let isOpen = false;
  if (!isPifia && first >= threshold) {
    isOpen = true;
    let next = first;
    while (next >= threshold && rolls.length < 12) {
      threshold = Math.min(100, threshold + 1);
      next = Math.floor(Math.random() * 100) + 1;
      rolls.push(next);
    }
  }
  const sum = rolls.reduce((a, b) => a + b, 0);
  return {
    id: `dj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    pcName,
    label,
    rolls,
    mod,
    total: sum + mod,
    isPifia,
    isOpen,
  };
}

interface HydratedMemberRow {
  member: CampaignMemberMaster;
  sheet: CharacterSheet | null;
  computed: ComputedCharacter | null;
  live: LiveSessionModifiers | null;
  error: string | null;
}

function getSecTotal(computed: ComputedCharacter, live: LiveSessionModifiers, needle: string): number {
  const sk = computed.secondary.skills.find(
    (s) => s.nombre.toLowerCase() === needle.toLowerCase(),
  );
  return (sk?.total ?? 0) + live.secundariasDelta;
}

export function CampaignDjScreenPanel({
  campaignId,
  members,
  onOpenSheet,
}: {
  campaignId: string;
  members: CampaignMemberMaster[];
  onOpenSheet: (characterId: string) => void;
}) {
  const [rows, setRows] = React.useState<HydratedMemberRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [secretLog, setSecretLog] = React.useState<SecretRollEntry[]>([]);

  const loadAll = React.useCallback(async () => {
    if (members.length === 0) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.all(
        members.map(async (m): Promise<HydratedMemberRow> => {
          try {
            const res = await getCampaignCharacterSheetApi(campaignId, m.characterId);
            const computed = computeCharacter(res.sheet);
            const live = computeLiveSessionModifiers(res.sheet, computed);
            return { member: m, sheet: res.sheet, computed, live, error: null };
          } catch (err: unknown) {
            return {
              member: m,
              sheet: null,
              computed: null,
              live: null,
              error: err instanceof Error ? err.message : 'Error al cargar ficha',
            };
          }
        }),
      );
      setRows(results);
    } finally {
      setLoading(false);
    }
  }, [campaignId, members]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const rollSecret = (pcName: string, label: string, mod: number) => {
    setSecretLog((prev) => [rollOpenD100(pcName, label, mod), ...prev].slice(0, 30));
  };

  return (
    <div className="space-y-4">
      <AnimaPlate
        title="Pantalla del DJ (vista compacta y tiradas secretas)"
        right={
          <Button size="sm" variant="outline" disabled={loading} onClick={() => void loadAll()}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </Button>
        }
      >
        {members.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">
            Cuando se unan jugadores a la campaña, aquí verás sus resistencias, percepción, PV, recursos y estados en tiempo real.
          </p>
        ) : loading && rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">Cargando fichas de los jugadores…</p>
        ) : (
          <div className="p-3 space-y-3">
            {/* Escritorio / tablet: tabla compacta con botones de tirada secreta */}
            <div className="hidden md:block table-wrapper" role="region" tabIndex={0} aria-label="Tabla de Pantalla del DJ">
              <table className="anima-table text-[11.5px] w-full tabular-nums">
                <thead>
                  <tr>
                    <th className="text-left sticky left-0 z-10">Personaje</th>
                    <th className="text-center">PV</th>
                    <th className="text-center">Cans.</th>
                    <th className="text-center">RF</th>
                    <th className="text-center">RE</th>
                    <th className="text-center">RV</th>
                    <th className="text-center">RM</th>
                    <th className="text-center">RP</th>
                    <th className="text-center">Adv.</th>
                    <th className="text-center">Bus.</th>
                    <th className="text-center">Ocu.</th>
                    <th className="text-center">Turno</th>
                    <th className="text-center">TA</th>
                    <th className="text-center">Zeón / Ki / CV</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ member, sheet, computed, live, error }) => {
                    if (!sheet || !computed || !live) {
                      return (
                        <tr key={member.id}>
                          <th scope="row" className="text-left font-medium">{member.name}</th>
                          <td colSpan={13} className="text-xs text-danger">{error ?? 'Sin datos'}</td>
                        </tr>
                      );
                    }
                    const pvMax = computed.char.pv.total;
                    const pvCur = sheet.partida.pvActual ?? pvMax;
                    const fatMax = computed.char.cansancio.total;
                    const fatCur = sheet.partida.cansancioActual ?? fatMax;
                    const adv = getSecTotal(computed, live, 'Advertir');
                    const bus = getSecTotal(computed, live, 'Buscar');
                    const ocu = getSecTotal(computed, live, 'Ocultismo');
                    const turno = computed.char.turnoNatural.total + live.turnoDelta;
                    const zeonMax = computed.magic.zeonMax;
                    const kiMax = computed.ki.kiTotal;
                    const cvFree = Math.max(0, computed.psychic.cvFinal - computed.psychic.cvGastados);
                    return (
                      <tr key={member.id}>
                        <th scope="row" className="text-left sticky left-0 bg-surface z-10 min-w-[155px]">
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onOpenSheet(member.characterId)}
                                className="font-semibold text-foreground hover:text-primary hover:underline cursor-pointer truncate block max-w-[130px]"
                              >
                                {computed.resumen.nombre}
                              </button>
                              <div className="text-[10px] font-normal text-muted truncate">
                                {member.playerName}
                              </div>
                            </div>
                          </div>
                          {live.activeEffects.length > 0 && (
                            <div className="flex flex-wrap gap-0.5 mt-1">
                              {live.activeEffects.map((e) => (
                                <span
                                  key={e.id}
                                  className="px-1 py-0 text-[9.5px] rounded-[2px] bg-danger-soft text-danger border border-danger/30 font-medium"
                                >
                                  {e.nombre}
                                </span>
                              ))}
                            </div>
                          )}
                        </th>
                        <td className={`text-center font-semibold ${pvCur < pvMax / 3 ? 'text-danger' : ''}`}>
                          {pvCur}/{pvMax}
                        </td>
                        <td className={`text-center ${fatCur <= 4 ? 'text-warning font-semibold' : ''}`}>
                          {fatCur}/{fatMax}
                        </td>
                        {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => {
                          const val = computed.char.resistencias[rk].total;
                          return (
                            <td key={rk} className="text-center">
                              <button
                                type="button"
                                title={`Tirada secreta ${rk} de ${computed.resumen.nombre}`}
                                onClick={() => rollSecret(computed.resumen.nombre, rk, val)}
                                className="px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-primary hover:bg-primary-soft font-mono cursor-pointer"
                              >
                                {val}
                              </button>
                            </td>
                          );
                        })}
                        <td className="text-center">
                          <button
                            type="button"
                            title="Tirada secreta de Advertir"
                            onClick={() => rollSecret(computed.resumen.nombre, 'Advertir', adv)}
                            className="px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-primary hover:bg-primary-soft font-mono font-semibold cursor-pointer"
                          >
                            {adv}
                          </button>
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            title="Tirada secreta de Buscar"
                            onClick={() => rollSecret(computed.resumen.nombre, 'Buscar', bus)}
                            className="px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-primary hover:bg-primary-soft font-mono font-semibold cursor-pointer"
                          >
                            {bus}
                          </button>
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            title="Tirada secreta de Ocultismo"
                            onClick={() => rollSecret(computed.resumen.nombre, 'Ocultismo', ocu)}
                            className="px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-primary hover:bg-primary-soft font-mono cursor-pointer"
                          >
                            {ocu}
                          </button>
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            title="Tirada secreta de Turno"
                            onClick={() => rollSecret(computed.resumen.nombre, 'Turno', turno)}
                            className="px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-primary hover:bg-primary-soft font-mono font-semibold cursor-pointer"
                          >
                            {turno}
                          </button>
                        </td>
                        <td className="text-center font-mono">{computed.combat.taCuerpo.FIL}</td>
                        <td className="text-center text-[10.5px] whitespace-nowrap">
                          {zeonMax > 0 && (
                            <span className="text-magic font-medium mr-1">
                              Z:{sheet.partida.zeonActual ?? zeonMax}
                            </span>
                          )}
                          {kiMax > 0 && (
                            <span className="text-ki font-medium mr-1">
                              K:{sheet.partida.kiActual ?? kiMax}
                            </span>
                          )}
                          {computed.psychic.cvFinal > 0 && (
                            <span className="text-psychic font-medium">CV:{cvFree}</span>
                          )}
                          {zeonMax === 0 && kiMax === 0 && computed.psychic.cvFinal === 0 && '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Móvil: tarjetas compactas */}
            <div className="md:hidden space-y-2.5">
              {rows.map(({ member, sheet, computed, live, error }) => {
                if (!sheet || !computed || !live) {
                  return (
                    <div key={member.id} className="rounded-[2px] border border-border p-3 text-xs text-danger">
                      <strong>{member.name}:</strong> {error ?? 'Sin datos'}
                    </div>
                  );
                }
                const pvMax = computed.char.pv.total;
                const pvCur = sheet.partida.pvActual ?? pvMax;
                const fatMax = computed.char.cansancio.total;
                const fatCur = sheet.partida.cansancioActual ?? fatMax;
                const adv = getSecTotal(computed, live, 'Advertir');
                const bus = getSecTotal(computed, live, 'Buscar');
                const ocu = getSecTotal(computed, live, 'Ocultismo');
                const turno = computed.char.turnoNatural.total + live.turnoDelta;
                return (
                  <div key={member.id} className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/40 p-3 space-y-2 text-xs tabular-nums">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display text-base font-semibold text-foreground truncate">
                          {computed.resumen.nombre}
                        </div>
                        <div className="text-[11px] text-muted">{member.playerName}</div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => onOpenSheet(member.characterId)}>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Ficha
                      </Button>
                    </div>
                    {live.activeEffects.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {live.activeEffects.map((e) => (
                          <Badge key={e.id} variant="danger">{e.nombre}</Badge>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-4 gap-1 text-center border-y border-border/60 py-1.5">
                      <div><div className="text-[9.5px] text-muted">PV</div><strong>{pvCur}/{pvMax}</strong></div>
                      <div><div className="text-[9.5px] text-muted">Cans.</div><strong>{fatCur}/{fatMax}</strong></div>
                      <div><div className="text-[9.5px] text-muted">Turno</div><strong>{turno}</strong></div>
                      <div><div className="text-[9.5px] text-muted">TA</div><strong>{computed.combat.taCuerpo.FIL}</strong></div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
                        <button
                          key={rk}
                          type="button"
                          onClick={() => rollSecret(computed.resumen.nombre, rk, computed.char.resistencias[rk].total)}
                          className="min-h-[34px] px-2 rounded-[2px] border border-border bg-surface text-[11px] font-mono cursor-pointer"
                        >
                          {rk} {computed.char.resistencias[rk].total}
                        </button>
                      ))}
                      <button type="button" onClick={() => rollSecret(computed.resumen.nombre, 'Advertir', adv)} className="min-h-[34px] px-2 rounded-[2px] border border-border bg-surface text-[11px] cursor-pointer">
                        Adv <strong>{adv}</strong>
                      </button>
                      <button type="button" onClick={() => rollSecret(computed.resumen.nombre, 'Buscar', bus)} className="min-h-[34px] px-2 rounded-[2px] border border-border bg-surface text-[11px] cursor-pointer">
                        Bus <strong>{bus}</strong>
                      </button>
                      <button type="button" onClick={() => rollSecret(computed.resumen.nombre, 'Ocultismo', ocu)} className="min-h-[34px] px-2 rounded-[2px] border border-border bg-surface text-[11px] cursor-pointer">
                        Ocu <strong>{ocu}</strong>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-muted flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Pulsa cualquier resistencia, Advertir, Buscar, Ocultismo o Turno para lanzar una <strong>tirada secreta d100 abierta</strong> visible solo para ti.
            </p>
          </div>
        )}
      </AnimaPlate>

      {/* Registro privado de tiradas secretas del DJ */}
      <AnimaPlate
        title="Tiradas secretas del DJ (solo local)"
        headerVariant="rule"
        right={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => rollSecret('DJ', 'd100 secreto', 0)}>
              <Dices className="h-3.5 w-3.5" aria-hidden="true" />
              d100
            </Button>
            {secretLog.length > 0 && (
              <button
                type="button"
                onClick={() => setSecretLog([])}
                className="text-[11px] text-muted hover:text-foreground underline cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        }
      >
        {secretLog.length === 0 ? (
          <p className="p-4 text-xs text-muted">
            Aquí aparecerán tus tiradas secretas de percepción, resistencias e iniciativa. No se envían a los jugadores.
          </p>
        ) : (
          <div className="max-h-60 overflow-y-auto divide-y divide-border text-xs">
            {secretLog.map((r) => (
              <div key={r.id} className="px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium flex items-center gap-1.5 flex-wrap">
                    <span className="text-primary">{r.pcName}</span>
                    <span>· {r.label}</span>
                    {r.isPifia && <Badge variant="danger">PIFIA</Badge>}
                    {r.isOpen && <Badge variant="success">ABIERTA</Badge>}
                  </div>
                  <div className="text-[10.5px] font-mono text-muted">
                    {r.time} · [{r.rolls.join(' + ')}] {r.mod >= 0 ? `+ ${r.mod}` : `− ${Math.abs(r.mod)}`}
                  </div>
                </div>
                <strong className="font-mono text-base font-bold tabular-nums shrink-0">{r.total}</strong>
              </div>
            ))}
          </div>
        )}
      </AnimaPlate>
    </div>
  );
}

interface ParsedCampaignCreature {
  id: string;
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
  updatedAt: string;
}

export function CampaignBestiaryPanel({ campaignId }: { campaignId: string }) {
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const [creatures, setCreatures] = React.useState<ParsedCampaignCreature[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [builderOpen, setBuilderOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<{
    entry: BestiaryEntry;
    lore: BestiaryLoreEntry | null;
  } | null>(null);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    entry: BestiaryEntry;
    outcome: XlsmExportOutcome | null;
  } | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const raw = await listCampaignCreaturesApi(campaignId);
      const parsed: ParsedCampaignCreature[] = [];
      for (const r of raw) {
        const pe = BestiaryEntrySchema.safeParse(r.entry);
        if (!pe.success) continue;
        const pl = r.lore ? BestiaryLoreEntrySchema.safeParse(r.lore) : null;
        parsed.push({
          id: r.id,
          entry: pe.data,
          lore: pl?.success ? pl.data : null,
          updatedAt: r.updatedAt,
        });
      }
      setCreatures(parsed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el bestiario de la campaña.');
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await deleteCampaignCreatureApi(campaignId, id);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la criatura.');
    }
  };

  const handleExportXlsm = async (entry: BestiaryEntry) => {
    const sheet = buildBestiaryCharacterSheet(entry);
    const outcome = await runXlsmExport(sheet);
    setXlsmModal(
      outcome
        ? { mode: 'done', entry, outcome }
        : { mode: 'missing-template', entry, outcome: null },
    );
  };

  const handleExportJson = (entry: BestiaryEntry) => {
    const sheet = buildBestiaryCharacterSheet(entry);
    const blob = new Blob([exportCharacterJson(sheet)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(entry.nombre || 'criatura').replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_')}.anima.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  return (
    <AnimaPlate
      title="Bestiario privado de la campaña"
      right={
        <Button size="sm" onClick={() => setBuilderOpen(true)}>
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Crear ser
        </Button>
      }
    >
      <div className="p-4 space-y-3">
        {error && (
          <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-sm text-muted py-6">Cargando criaturas de la campaña…</p>
        ) : creatures.length === 0 ? (
          <div className="text-center py-8 space-y-2.5 text-sm text-muted">
            <p>
              Aún no has guardado criaturas personalizadas en esta campaña. Usa «Crear ser» o clona
              cualquier entrada desde el Bestiario eligiendo esta campaña.
            </p>
            <Button size="sm" onClick={() => setBuilderOpen(true)}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Abrir constructor de seres
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {creatures.map(({ id, entry, lore }) => (
              <article key={id} className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/40 p-3.5 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
                  <div className="min-w-0">
                    <h3 className="font-title text-base font-semibold text-primary truncate">{entry.nombre}</h3>
                    <p className="text-[11px] text-muted">
                      Nv {entry.nivel} · {entry.tipoCriatura} {entry.gnosis > 0 ? entry.gnosis : ''} · PV {entry.pv.toLocaleString('es-ES')}
                    </p>
                  </div>
                  <Badge variant="neutral">{entry.categoria}</Badge>
                </div>
                <div className="grid grid-cols-4 gap-1 text-center tabular-nums text-[11px]">
                  <div><span className="text-muted">Turno</span> <strong>{entry.turno ?? '—'}</strong></div>
                  <div><span className="text-muted">HA</span> <strong>{entry.ha ?? '—'}</strong></div>
                  <div><span className="text-muted">HD</span> <strong>{entry.hd ?? entry.hdTipo}</strong></div>
                  <div><span className="text-muted">TA</span> <strong>{entry.taTexto || '—'}</strong></div>
                </div>
                {lore?.descripcion && (
                  <p className="font-display text-[12.5px] text-foreground/90 line-clamp-2">{lore.descripcion}</p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-border/60">
                  <div className="flex flex-wrap gap-1">
                    <Button size="sm" variant="secondary" onClick={() => setEditing({ entry, lore })}>
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Editar
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void handleExportXlsm(entry)}>
                      <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                      .xlsm
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleExportJson(entry)}>
                      <Download className="h-3 w-3" aria-hidden="true" />
                      JSON
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void createCharacter(buildBestiaryCharacterSheet(entry), 'principal')}>
                      Abrir ficha
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-danger hover:bg-danger-soft"
                    aria-label={`Eliminar ${entry.nombre}`}
                    onClick={() => void handleDelete(id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <CreatureBuilderDialog
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        initialCampaignId={campaignId}
        onExportXlsm={(entry) => void handleExportXlsm(entry)}
        onSaved={() => void refresh()}
      />

      <HomebrewEditorDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        entry={editing?.entry ?? null}
        lore={editing?.lore ?? null}
        initialCampaignId={campaignId}
        onSaved={() => void refresh()}
      />

      {xlsmModal && (
        <XlsmExportDialog
          open
          mode={xlsmModal.mode}
          characterName={xlsmModal.entry.nombre}
          outcome={xlsmModal.outcome}
          onClose={() => setXlsmModal(null)}
          onTemplateSelected={async (file) => {
            const outcome = await saveTemplateAndExport(file, buildBestiaryCharacterSheet(xlsmModal.entry));
            setXlsmModal({ mode: 'done', entry: xlsmModal.entry, outcome });
          }}
        />
      )}
    </AnimaPlate>
  );
}
