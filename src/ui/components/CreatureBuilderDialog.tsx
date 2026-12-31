import * as React from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  FileSpreadsheet,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATEGORIES_DATA, CREATURES_DATA } from '@/data';
import { saveHomebrewCreature } from '@/db/charactersDb';
import {
  STAT_KEYS,
  buildBestiaryCharacterSheet,
  creatureDraftToBestiary,
  evaluateCreatureDraft,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type CreatureDraft,
  type StatKey,
} from '@/engine';
import { listCampaigns, upsertCampaignCreatureApi, type CampaignSummary } from '@/services/campaignsApi';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Field, Input, Select, Textarea } from '@/ui/primitives/ui';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';

type BuilderTab = 'base' | 'esenciales' | 'poderes' | 'lore';

const DEFAULT_DRAFT: CreatureDraft = {
  nombre: 'Familiar / Ser Invocado',
  subtitulo: 'Ser creado',
  tipoCriatura: 'Entre mundos',
  gnosis: 20,
  nivel: 3,
  categoria: 'Guerrero',
  tamanoMod: 0,
  usarAcumulacion: false,
  pvMultiplos: 0,
  pdEnPVAcum: 0,
  stats: { AGI: 6, DES: 6, CON: 8, FUE: 8, INT: 5, PER: 6, POD: 7, VOL: 6 },
  ha: 110,
  hd: 100,
  hdTipo: 'HE',
  danoTexto: '',
  taExtra: 0,
  esenciales: [],
  poderes: [],
  descripcion: '',
  modusOperandi: '',
};

function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function CreatureBuilderDialog({
  open,
  onClose,
  initialCampaignId,
  onSaved,
  onExportXlsm,
}: {
  open: boolean;
  onClose: () => void;
  initialCampaignId?: string | null;
  onSaved?: (saved: { entry: BestiaryEntry; lore: BestiaryLoreEntry | null; campaignId: string | null }) => void;
  onExportXlsm?: (entry: BestiaryEntry) => void;
}) {
  const authUser = useCharacterStore((s) => s.authUser);
  const createCharacter = useCharacterStore((s) => s.createCharacter);

  const [tab, setTab] = React.useState<BuilderTab>('base');
  const [draft, setDraft] = React.useState<CreatureDraft>(DEFAULT_DRAFT);
  const [essQuery, setEssQuery] = React.useState('');
  const [powQuery, setPowQuery] = React.useState('');
  const [onlyAllowedGnosis, setOnlyAllowedGnosis] = React.useState(false);
  const [masterCampaigns, setMasterCampaigns] = React.useState<CampaignSummary[]>([]);
  const [targetCampaignId, setTargetCampaignId] = React.useState<string>(initialCampaignId ?? '');
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setTab('base');
    setNotice(null);
    setError(null);
    setTargetCampaignId(initialCampaignId ?? '');
    if (authUser) {
      listCampaigns()
        .then((res) => setMasterCampaigns(res.asMaster))
        .catch(() => setMasterCampaigns([]));
    } else {
      setMasterCampaigns([]);
    }
  }, [open, authUser, initialCampaignId]);

  const ev = React.useMemo(() => evaluateCreatureDraft(draft), [draft]);

  const filteredEssentials = React.useMemo(() => {
    const q = norm(essQuery.trim());
    return CREATURES_DATA.habilidadesEsenciales.filter((h) => {
      if (onlyAllowedGnosis && h.gnosis > draft.gnosis) return false;
      if (!q) return true;
      return norm(`${h.nombre} ${h.categoria}`).includes(q);
    });
  }, [essQuery, onlyAllowedGnosis, draft.gnosis]);

  const filteredPowers = React.useMemo(() => {
    const q = norm(powQuery.trim());
    return CREATURES_DATA.poderesCriatura.filter((p) => {
      if (onlyAllowedGnosis && p.gnosis > draft.gnosis) return false;
      if (!q) return true;
      return norm(`${p.nombre} ${p.categoria}`).includes(q);
    });
  }, [powQuery, onlyAllowedGnosis, draft.gnosis]);

  const toggleEssential = (name: string) => {
    setDraft((d) => ({
      ...d,
      esenciales: d.esenciales.includes(name)
        ? d.esenciales.filter((x) => x !== name)
        : [...d.esenciales, name],
    }));
  };

  const togglePower = (name: string) => {
    setDraft((d) => ({
      ...d,
      poderes: d.poderes.includes(name)
        ? d.poderes.filter((x) => x !== name)
        : [...d.poderes, name],
    }));
  };

  const setStat = (k: StatKey, v: number) => {
    const clamped = Math.max(1, Math.min(20, Math.floor(v) || 1));
    setDraft((d) => ({ ...d, stats: { ...d.stats, [k]: clamped } }));
  };

  const handleSave = async () => {
    if (!draft.nombre.trim() || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { entry, lore } = creatureDraftToBestiary(draft);
      const campaignId = targetCampaignId || null;
      await saveHomebrewCreature({ id: entry.id, campaignId, entry, lore });
      if (campaignId && authUser) {
        await upsertCampaignCreatureApi(campaignId, entry.id, {
          name: entry.nombre,
          entry,
          lore,
        });
      }
      setNotice(
        campaignId
          ? `«${entry.nombre}» guardado localmente y en tu campaña.`
          : `«${entry.nombre}» guardado en tu Bestiario propio.`,
      );
      onSaved?.({ entry, lore, campaignId });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el ser.');
    } finally {
      setBusy(false);
    }
  };

  const handleOpenSheet = async () => {
    const { entry } = creatureDraftToBestiary(draft);
    const sheet = buildBestiaryCharacterSheet(entry);
    await createCharacter(sheet, 'principal');
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Constructor de Seres e Invocaciones"
      className="max-w-4xl"
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-[11px] text-muted">
          <span>Guías:</span>
          <WikiHelpButton slug="poderes-y-capacidades-de-monstruo" label="Poderes de Monstruo" />
          <WikiHelpButton slug="poderes-y-esenciales-core" label="Habilidades Esenciales Core" />
          <WikiHelpButton slug="poderes-de-combate-lqc" label="Poderes de Combate LQC" />
          <WikiHelpButton slug="acumulacion-de-dano" label="Acumulación de Daño" />
        </div>
        {/* Resumen vivo de Gnosis / PD / Derivados */}
        <div className="rounded-[2px] border border-brass/70 bg-surface-elevated/60 p-3 grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs tabular-nums">
          <div>
            <div className="text-[10px] uppercase text-muted">Presupuesto PD</div>
            <div className={`font-bold ${ev.pdRestantes < 0 ? 'text-danger' : 'text-foreground'}`}>
              {ev.pdGastados} / {ev.pdPresupuesto}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted">PV / Acum.</div>
            <div className="font-bold text-foreground">
              {ev.pvTotal.toLocaleString('es-ES')}
              {draft.usarAcumulacion ? ' (Ac)' : ''}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted">Tamaño</div>
            <div className="font-bold text-foreground truncate" title={ev.tamanoCategoria}>
              {ev.tamanoValor} {ev.tamanoCategoria}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted">Turno base</div>
            <div className="font-bold text-foreground">{ev.turnoEstimado}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted">TA natural</div>
            <div className="font-bold text-foreground">{ev.armaduraNatural}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted">Mov. / Daño nat.</div>
            <div className="font-bold text-foreground">
              {ev.movimientoTipo} / {ev.armaNatural}
            </div>
          </div>
        </div>

        {(ev.gnosisViolations.length > 0 || ev.statLimitWarnings.length > 0 || ev.pdRestantes < 0) && (
          <div className="rounded-[2px] border border-warning/40 bg-warning-soft/70 px-3 py-2 text-[11.5px] space-y-1">
            {ev.pdRestantes < 0 && (
              <div className="text-danger flex items-center gap-1.5 font-medium">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Excedes el presupuesto orientativo de PD por {Math.abs(ev.pdRestantes)} PD (Ess {ev.pdEsenciales} + Pod {ev.pdPoderes} + PV {ev.pdPV}).
              </div>
            )}
            {ev.gnosisViolations.map((g) => (
              <div key={`${g.tipo}-${g.nombre}`} className="text-danger flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                «{g.nombre}» exige Gnosis {g.gnosisReq} (actual: {draft.gnosis}).
              </div>
            ))}
            {ev.statLimitWarnings.map((w, i) => (
              <div key={i} className="text-foreground flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0" />
                {w}
              </div>
            ))}
          </div>
        )}

        {/* Sub-pestañas */}
        <div role="tablist" aria-label="Pasos del constructor de seres" className="flex flex-wrap items-center gap-1 border-b border-border pb-2">
          {(
            [
              ['base', '1. Datos y Atributos'],
              ['esenciales', `2. Esenciales (${draft.esenciales.length})`],
              ['poderes', `3. Poderes (${draft.poderes.length})`],
              ['lore', '4. Lore y Guardado'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-[32px] px-3 py-1 rounded-[2px] text-xs font-medium cursor-pointer ${
                tab === id
                  ? 'bg-primary-solid text-primary-foreground font-semibold'
                  : 'text-muted hover:text-foreground hover:bg-surface-elevated'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {notice && (
          <div role="status" className="rounded-[2px] border border-success/35 bg-success-soft px-3 py-2 text-xs text-success flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 shrink-0" />
            {notice}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        {tab === 'base' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <Field label="Nombre" className="sm:col-span-2">
                <Input value={draft.nombre} onChange={(e) => setDraft({ ...draft, nombre: e.target.value })} />
              </Field>
              <Field label="Subtítulo / Arquetipo">
                <Input value={draft.subtitulo} onChange={(e) => setDraft({ ...draft, subtitulo: e.target.value })} />
              </Field>
              <Field label="Tipo de ser">
                <Select
                  value={draft.tipoCriatura}
                  onChange={(e) => setDraft({ ...draft, tipoCriatura: e.target.value as CreatureDraft['tipoCriatura'] })}
                >
                  <option value="Natural">Natural</option>
                  <option value="Entre mundos">Entre mundos</option>
                  <option value="Ánima">Ánima</option>
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <Field label="Gnosis (0–50)">
                <Input
                  type="number"
                  min={0}
                  max={50}
                  value={draft.gnosis}
                  onChange={(e) => setDraft({ ...draft, gnosis: Math.max(0, Math.min(50, Number(e.target.value) || 0)) })}
                />
              </Field>
              <Field label="Nivel (0–20)">
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={draft.nivel}
                  onChange={(e) => setDraft({ ...draft, nivel: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })}
                />
              </Field>
              <Field label="Categoría">
                <Select value={draft.categoria} onChange={(e) => setDraft({ ...draft, categoria: e.target.value })}>
                  {CATEGORIES_DATA.categorias.map((c) => (
                    <option key={c.nombre} value={c.nombre}>{c.nombre}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Mod. tamaño (−5..+5)">
                <Input
                  type="number"
                  min={-5}
                  max={5}
                  value={draft.tamanoMod}
                  onChange={(e) => setDraft({ ...draft, tamanoMod: Math.max(-5, Math.min(5, Number(e.target.value) || 0)) })}
                />
              </Field>
              <Field label="TA extra">
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={draft.taExtra}
                  onChange={(e) => setDraft({ ...draft, taExtra: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })}
                />
              </Field>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Características (1–20)</div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {STAT_KEYS.map((k) => (
                  <label key={k} className="block text-center">
                    <span className="text-[10px] font-mono text-muted block">{k}</span>
                    <Input
                      type="number"
                      min={1}
                      max={20}
                      className="h-8 text-xs text-center"
                      value={draft.stats[k]}
                      onChange={(e) => setStat(k, Number(e.target.value) || 1)}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end">
              <Field label="Habilidad Ataque">
                <Input type="number" value={draft.ha} onChange={(e) => setDraft({ ...draft, ha: Math.max(0, Number(e.target.value) || 0) })} />
              </Field>
              <Field label="Tipo Defensa">
                <Select
                  value={draft.hdTipo}
                  onChange={(e) => setDraft({ ...draft, hdTipo: e.target.value as CreatureDraft['hdTipo'] })}
                >
                  <option value="HE">Esquiva (HE)</option>
                  <option value="HP">Parada (HP)</option>
                  <option value="Acumulación">Acumulación</option>
                </Select>
              </Field>
              {draft.hdTipo !== 'Acumulación' && (
                <Field label="Valor Defensa">
                  <Input type="number" value={draft.hd} onChange={(e) => setDraft({ ...draft, hd: Math.max(0, Number(e.target.value) || 0) })} />
                </Field>
              )}
              <Field label="Daño (opcional)" className={draft.hdTipo === 'Acumulación' ? 'sm:col-span-2' : ''}>
                <Input
                  value={draft.danoTexto}
                  onChange={(e) => setDraft({ ...draft, danoTexto: e.target.value })}
                  placeholder={`${ev.armaNatural} Arma natural (FIL)`}
                />
              </Field>
              <label className="flex items-center gap-2 text-xs pb-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.usarAcumulacion}
                  onChange={(e) => setDraft({ ...draft, usarAcumulacion: e.target.checked })}
                />
                Usar Acumulación
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {draft.usarAcumulacion ? (
                <Field label={`PD en PV (×${ev.multAcum} PV/PD)`}>
                  <Input
                    type="number"
                    min={0}
                    max={5000}
                    value={draft.pdEnPVAcum}
                    onChange={(e) => setDraft({ ...draft, pdEnPVAcum: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
              ) : (
                <Field label="Múltiplos de vida extra (20 PD c/u)">
                  <Input
                    type="number"
                    min={0}
                    max={40}
                    value={draft.pvMultiplos}
                    onChange={(e) => setDraft({ ...draft, pvMultiplos: Math.max(0, Math.min(40, Number(e.target.value) || 0)) })}
                  />
                </Field>
              )}
              <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-[11.5px] text-muted tabular-nums self-end pb-2">
                <span><strong>RF:</strong> {ev.resistencias.RF}</span>
                <span><strong>RE:</strong> {ev.resistencias.RE}</span>
                <span><strong>RV:</strong> {ev.resistencias.RV}</span>
                <span><strong>RM:</strong> {ev.resistencias.RM}</span>
                <span><strong>RP:</strong> {ev.resistencias.RP}</span>
                <span>· <strong>At. Físico:</strong> {ev.atFisico}</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'esenciales' && (
          <div className="space-y-2.5">
            {draft.esenciales.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {draft.esenciales.map((name) => (
                  <Badge key={name} variant="primary" className="gap-1">
                    {name}
                    <button type="button" onClick={() => toggleEssential(name)} aria-label={`Quitar ${name}`} className="cursor-pointer">
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  value={essQuery}
                  onChange={(e) => setEssQuery(e.target.value)}
                  placeholder={`Buscar entre ${CREATURES_DATA.habilidadesEsenciales.length} habilidades esenciales…`}
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAllowedGnosis}
                  onChange={(e) => setOnlyAllowedGnosis(e.target.checked)}
                />
                Solo Gnosis ≤ {draft.gnosis}
              </label>
            </div>
            <div className="max-h-72 overflow-y-auto border border-border rounded-[2px] divide-y divide-border/70">
              {filteredEssentials.map((h) => {
                const picked = draft.esenciales.includes(h.nombre);
                const overGnosis = h.gnosis > draft.gnosis;
                return (
                  <button
                    key={`${h.fila}-${h.nombre}`}
                    type="button"
                    onClick={() => toggleEssential(h.nombre)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors ${
                      picked ? 'bg-primary-soft/80 font-semibold' : 'hover:bg-surface-elevated/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-foreground">{h.nombre}</span>{' '}
                      <span className="text-[10.5px] font-normal text-muted">({h.categoria})</span>
                      {h.descripcion && (
                        <p className="text-[11px] font-normal text-muted leading-snug mt-0.5 line-clamp-2">{h.descripcion}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <Badge variant={overGnosis ? 'danger' : 'neutral'}>GN {h.gnosis}</Badge>
                      <Badge variant="warning">{h.coste} PD</Badge>
                      {picked ? <Trash2 className="h-3.5 w-3.5 text-danger" /> : <Plus className="h-3.5 w-3.5 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'poderes' && (
          <div className="space-y-2.5">
            {draft.poderes.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {draft.poderes.map((name) => (
                  <Badge key={name} variant="magic" className="gap-1">
                    {name}
                    <button type="button" onClick={() => togglePower(name)} aria-label={`Quitar ${name}`} className="cursor-pointer">
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  value={powQuery}
                  onChange={(e) => setPowQuery(e.target.value)}
                  placeholder={`Buscar entre ${CREATURES_DATA.poderesCriatura.length} poderes…`}
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAllowedGnosis}
                  onChange={(e) => setOnlyAllowedGnosis(e.target.checked)}
                />
                Solo Gnosis ≤ {draft.gnosis}
              </label>
            </div>
            <div className="max-h-72 overflow-y-auto border border-border rounded-[2px] divide-y divide-border/70">
              {filteredPowers.map((p) => {
                const picked = draft.poderes.includes(p.nombre);
                const overGnosis = p.gnosis > draft.gnosis;
                return (
                  <button
                    key={`${p.fila}-${p.nombre}`}
                    type="button"
                    onClick={() => togglePower(p.nombre)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors ${
                      picked ? 'bg-primary-soft/80 font-semibold' : 'hover:bg-surface-elevated/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-foreground">{p.nombre}</span>{' '}
                      <span className="text-[10.5px] font-normal text-muted">({p.categoria})</span>
                      {p.descripcion && (
                        <p className="text-[11px] font-normal text-muted leading-snug mt-0.5 line-clamp-2">{p.descripcion}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <Badge variant={overGnosis ? 'danger' : 'neutral'}>GN {p.gnosis}</Badge>
                      <Badge variant="warning">{p.coste} PD</Badge>
                      {picked ? <Trash2 className="h-3.5 w-3.5 text-danger" /> : <Plus className="h-3.5 w-3.5 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'lore' && (
          <div className="space-y-3">
            <Field label="Descripción / Aspecto / Lore">
              <Textarea
                rows={4}
                value={draft.descripcion}
                onChange={(e) => setDraft({ ...draft, descripcion: e.target.value })}
                placeholder="Aspecto físico, origen, comportamiento…"
              />
            </Field>
            <Field label="Modus Operandi / Táctica">
              <Textarea
                rows={3}
                value={draft.modusOperandi}
                onChange={(e) => setDraft({ ...draft, modusOperandi: e.target.value })}
                placeholder="Cómo actúa en combate o frente a los personajes…"
              />
            </Field>
            {masterCampaigns.length > 0 && (
              <Field label="Sincronizar con campaña (como Máster)">
                <Select value={targetCampaignId} onChange={(e) => setTargetCampaignId(e.target.value)}>
                  <option value="">Solo guardar en este navegador (IndexedDB)</option>
                  {masterCampaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      Campaña: {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        )}

        {/* Barra de acciones */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={() => void handleOpenSheet()}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Abrir como ficha
            </Button>
            {onExportXlsm && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onExportXlsm(creatureDraftToBestiary(draft).entry)}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                Exportar .xlsm
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            <Button size="sm" disabled={!draft.nombre.trim() || busy} onClick={() => void handleSave()}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {busy ? 'Guardando…' : 'Guardar en Bestiario propio'}
            </Button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
