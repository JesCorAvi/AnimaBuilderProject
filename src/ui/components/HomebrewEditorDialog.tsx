import * as React from 'react';
import { Save } from 'lucide-react';
import { CATEGORIES_DATA } from '@/data';
import { saveHomebrewCreature } from '@/db/charactersDb';
import {
  STAT_KEYS,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type ResistanceKey,
} from '@/engine';
import { listCampaigns, upsertCampaignCreatureApi, type CampaignSummary } from '@/services/campaignsApi';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button, Field, Input, Select, Textarea } from '@/ui/primitives/ui';

export function HomebrewEditorDialog({
  open,
  onClose,
  entry,
  lore,
  initialCampaignId,
  isClone = false,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  entry: BestiaryEntry | null;
  lore: BestiaryLoreEntry | null;
  initialCampaignId?: string | null;
  isClone?: boolean;
  onSaved: (saved: { entry: BestiaryEntry; lore: BestiaryLoreEntry | null; campaignId: string | null }) => void;
}) {
  const authUser = useCharacterStore((s) => s.authUser);

  const [draft, setDraft] = React.useState<BestiaryEntry | null>(null);
  const [essText, setEssText] = React.useState('');
  const [powText, setPowText] = React.useState('');
  const [desc, setDesc] = React.useState('');
  const [modus, setModus] = React.useState('');
  const [masterCampaigns, setMasterCampaigns] = React.useState<CampaignSummary[]>([]);
  const [targetCampaignId, setTargetCampaignId] = React.useState<string>('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open || !entry) return;
    const clonedId = isClone
      ? `hb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
      : entry.id;
    setDraft({
      ...entry,
      id: clonedId,
      nombre: isClone ? `${entry.nombre} (Copia)` : entry.nombre,
      fuente: 'Creación propia',
      stats: { ...entry.stats },
      resistencias: { ...entry.resistencias },
      habilidadesEsenciales: [...entry.habilidadesEsenciales],
      poderes: [...entry.poderes],
      habilidadesSecundarias: entry.habilidadesSecundarias.map((s) => ({ ...s })),
    });
    setEssText(entry.habilidadesEsenciales.join(', '));
    setPowText(entry.poderes.join(', '));
    setDesc(lore?.descripcion ?? '');
    setModus(lore?.modusOperandi ?? '');
    setTargetCampaignId(initialCampaignId ?? '');
    setError(null);
    if (authUser) {
      listCampaigns()
        .then((res) => setMasterCampaigns(res.asMaster))
        .catch(() => setMasterCampaigns([]));
    } else {
      setMasterCampaigns([]);
    }
  }, [open, entry, lore, isClone, authUser, initialCampaignId]);

  if (!draft) return null;

  const handleSave = async () => {
    if (!draft.nombre.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const nextEntry: BestiaryEntry = {
        ...draft,
        nombre: draft.nombre.trim(),
        claseTexto: draft.tipoCriatura + (draft.gnosis > 0 ? ` ${draft.gnosis}` : ''),
        pvTexto: draft.acumulacionDano
          ? `${draft.pv.toLocaleString('es-ES')} Acumulación`
          : draft.pv.toLocaleString('es-ES'),
        habilidadesEsenciales: essText
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
        poderes: powText
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      };
      const nextLore: BestiaryLoreEntry | null =
        desc.trim() || modus.trim() || (lore?.habilidades?.length ?? 0) > 0
          ? {
              descripcion: desc.trim(),
              modusOperandi: modus.trim(),
              habilidades: lore?.habilidades ?? [],
            }
          : null;

      const cid = targetCampaignId || null;
      await saveHomebrewCreature({ id: nextEntry.id, campaignId: cid, entry: nextEntry, lore: nextLore });
      if (cid && authUser) {
        await upsertCampaignCreatureApi(cid, nextEntry.id, {
          name: nextEntry.nombre,
          entry: nextEntry,
          lore: nextLore,
        });
      }
      onSaved({ entry: nextEntry, lore: nextLore, campaignId: cid });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la criatura.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isClone ? 'Clonar y personalizar entrada' : 'Editar criatura propia'}
      className="max-w-3xl"
    >
      <div className="space-y-3.5 text-xs">
        {error && (
          <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-danger">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Field label="Nombre" className="sm:col-span-2">
            <Input value={draft.nombre} onChange={(e) => setDraft({ ...draft, nombre: e.target.value })} />
          </Field>
          <Field label="Subtítulo">
            <Input value={draft.subtitulo} onChange={(e) => setDraft({ ...draft, subtitulo: e.target.value })} />
          </Field>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <Field label="Nivel">
            <Input
              type="number"
              min={0}
              max={30}
              value={draft.nivel}
              onChange={(e) => setDraft({ ...draft, nivel: Math.max(0, Number(e.target.value) || 0) })}
            />
          </Field>
          <Field label="Gnosis">
            <Input
              type="number"
              min={0}
              max={50}
              value={draft.gnosis}
              onChange={(e) => setDraft({ ...draft, gnosis: Math.max(0, Number(e.target.value) || 0) })}
            />
          </Field>
          <Field label="PV">
            <Input
              type="number"
              min={1}
              value={draft.pv}
              onChange={(e) => setDraft({ ...draft, pv: Math.max(1, Number(e.target.value) || 1) })}
            />
          </Field>
          <Field label="Categoría" className="col-span-2">
            <Select value={draft.categoria} onChange={(e) => setDraft({ ...draft, categoria: e.target.value })}>
              {CATEGORIES_DATA.categorias.map((c) => (
                <option key={c.nombre} value={c.nombre}>{c.nombre}</option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {STAT_KEYS.map((k) => (
            <label key={k} className="block text-center">
              <span className="text-[10px] font-mono text-muted block">{k}</span>
              <Input
                type="number"
                min={0}
                max={25}
                className="h-8 text-xs text-center"
                value={draft.stats[k] ?? 5}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    stats: { ...draft.stats, [k]: Math.max(0, Number(e.target.value) || 0) },
                  })
                }
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
            <label key={rk} className="block text-center">
              <span className="text-[10px] font-mono text-muted block">{rk}</span>
              <Input
                type="number"
                min={0}
                className="h-8 text-xs text-center"
                value={draft.resistencias[rk]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    resistencias: { ...draft.resistencias, [rk]: Math.max(0, Number(e.target.value) || 0) },
                  })
                }
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Field label="Turno (texto)">
            <Input value={draft.turnoTexto} onChange={(e) => setDraft({ ...draft, turnoTexto: e.target.value })} />
          </Field>
          <Field label="Habilidad de ataque">
            <Input value={draft.haTexto} onChange={(e) => setDraft({ ...draft, haTexto: e.target.value })} />
          </Field>
          <Field label="Habilidad de defensa">
            <Input value={draft.hdTexto} onChange={(e) => setDraft({ ...draft, hdTexto: e.target.value })} />
          </Field>
          <Field label="Daño">
            <Input value={draft.danoTexto} onChange={(e) => setDraft({ ...draft, danoTexto: e.target.value })} />
          </Field>
          <Field label="TA">
            <Input value={draft.taTexto} onChange={(e) => setDraft({ ...draft, taTexto: e.target.value })} />
          </Field>
          <Field label="Armas / Equipo">
            <Input value={draft.armasTexto} onChange={(e) => setDraft({ ...draft, armasTexto: e.target.value })} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Field label="Habilidades esenciales (separadas por coma)">
            <Textarea rows={2} value={essText} onChange={(e) => setEssText(e.target.value)} />
          </Field>
          <Field label="Poderes (separados por coma)">
            <Textarea rows={2} value={powText} onChange={(e) => setPowText(e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Field label="Descripción / Lore">
            <Textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
          </Field>
          <Field label="Modus Operandi">
            <Textarea rows={3} value={modus} onChange={(e) => setModus(e.target.value)} />
          </Field>
        </div>

        {masterCampaigns.length > 0 && (
          <Field label="Guardar también en campaña (como Máster)">
            <Select value={targetCampaignId} onChange={(e) => setTargetCampaignId(e.target.value)}>
              <option value="">Solo en este navegador (IndexedDB)</option>
              {masterCampaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  Campaña: {c.name}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button size="sm" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button size="sm" disabled={!draft.nombre.trim() || busy} onClick={() => void handleSave()}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
