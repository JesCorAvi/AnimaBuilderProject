import * as React from 'react';
import { ArrowUpCircle, Check, History, RotateCcw, Save, Trash2 } from 'lucide-react';
import { CATEGORIES_DATA } from '@/data';
import {
  listCharacterSnapshots,
  saveCharacterSnapshot,
  deleteCharacterSnapshot,
  type CharacterSnapshot,
} from '@/db/charactersDb';
import {
  STAT_KEYS,
  previewLevelUp,
  type CharacterSheet,
  type ComputedCharacter,
  type StatKey,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Field, Input, Select } from '@/ui/primitives/ui';

type Tab = 'subir' | 'historial';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LevelUpDialog({
  open,
  onClose,
  sheet,
  computed,
  initialTab = 'subir',
}: {
  open: boolean;
  onClose: () => void;
  sheet: CharacterSheet;
  computed: ComputedCharacter;
  initialTab?: Tab;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);

  const lastCat = sheet.categorias[sheet.categorias.length - 1]?.nombre ?? 'Guerrero';
  const [tab, setTab] = React.useState<Tab>(initialTab);
  const [categoryName, setCategoryName] = React.useState(lastCat);
  const [statBonusKey, setStatBonusKey] = React.useState<StatKey>('FUE');
  const [snapLabel, setSnapLabel] = React.useState('');
  const [manualLabel, setManualLabel] = React.useState('');
  const [snapshots, setSnapshots] = React.useState<CharacterSnapshot[]>([]);
  const [loadingSnaps, setLoadingSnaps] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [confirmRestoreId, setConfirmRestoreId] = React.useState<string | null>(null);

  const refreshSnapshots = React.useCallback(async () => {
    setLoadingSnaps(true);
    try {
      const list = await listCharacterSnapshots(sheet.id);
      setSnapshots(list);
    } finally {
      setLoadingSnaps(false);
    }
  }, [sheet.id]);

  React.useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setCategoryName(sheet.categorias[sheet.categorias.length - 1]?.nombre ?? 'Guerrero');
    setNotice(null);
    setConfirmRestoreId(null);
    setSnapLabel('');
    void refreshSnapshots();
  }, [open, initialTab, sheet.id, refreshSnapshots]);

  const preview = React.useMemo(
    () =>
      previewLevelUp(sheet, {
        categoryName,
        statBonusKey,
      }),
    [sheet, categoryName, statBonusKey],
  );

  const handleConfirmLevelUp = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const autoLabel =
        snapLabel.trim() ||
        `Nv ${preview.prevLevel} · ${lastCat} (antes de subir a Nv ${preview.nextLevel})`;
      await saveCharacterSnapshot(sheet, preview.prevLevel, autoLabel).catch(() => undefined);
      updateActive(() => preview.nextSheet);
      setSnapLabel('');
      await refreshSnapshots();
      setNotice(`Subiste a Nivel ${preview.nextLevel}. Se guardó copia automática de Nivel ${preview.prevLevel}.`);
      setTab('historial');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateManualSnapshot = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const lbl = manualLabel.trim() || `Checkpoint Nv ${computed.dev.nivelTotal} · ${lastCat}`;
      await saveCharacterSnapshot(sheet, computed.dev.nivelTotal, lbl);
      setManualLabel('');
      await refreshSnapshots();
      setNotice(`Copia «${lbl}» guardada en este navegador.`);
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreSnapshot = async (snap: CharacterSnapshot) => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      await saveCharacterSnapshot(
        sheet,
        computed.dev.nivelTotal,
        `Respaldo automático previo a restaurar «${snap.label}»`,
      ).catch(() => undefined);
      updateActive(() => ({
        ...snap.sheet,
        id: sheet.id,
        updatedAt: new Date().toISOString(),
      }));
      setConfirmRestoreId(null);
      await refreshSnapshots();
      setNotice(`Ficha restaurada a «${snap.label}» (se creó un respaldo previo).`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSnapshot = async (id: string) => {
    await deleteCharacterSnapshot(id);
    await refreshSnapshots();
  };

  const fmtDelta = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : '0');

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Evolución del personaje"
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <div role="tablist" aria-label="Evolución e historial" className="flex items-center gap-1 border-b border-border pb-2">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'subir'}
            onClick={() => setTab('subir')}
            className={`px-3 py-1.5 rounded-[2px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'subir'
                ? 'bg-primary-solid text-primary-foreground font-semibold'
                : 'text-muted hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            <ArrowUpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Subir de nivel
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'historial'}
            onClick={() => setTab('historial')}
            className={`px-3 py-1.5 rounded-[2px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'historial'
                ? 'bg-primary-solid text-primary-foreground font-semibold'
                : 'text-muted hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Historial ({snapshots.length})
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-[2px] border border-success/35 bg-success-soft px-3 py-2 text-xs text-success flex items-center gap-1.5"
          >
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {tab === 'subir' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Categoría para el nuevo nivel">
                <Select value={categoryName} onChange={(e) => setCategoryName(e.target.value)}>
                  {CATEGORIES_DATA.categorias.map((cat) => (
                    <option key={cat.nombre} value={cat.nombre}>
                      {cat.nombre}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Etiqueta para la copia de seguridad (opcional)">
                <Input
                  value={snapLabel}
                  onChange={(e) => setSnapLabel(e.target.value)}
                  placeholder={`Nv ${preview.prevLevel} · ${lastCat}`}
                />
              </Field>
            </div>

            {preview.isCategoryChange && (
              <div className="rounded-[2px] border border-warning/40 bg-warning-soft/70 px-3 py-2 text-xs text-foreground">
                <strong>Cambio de categoría detectado:</strong> se añadirá <strong>{preview.categoryName} 1</strong>{' '}
                (recuerda el coste de cambio en PDs si aplica en tu mesa).
              </div>
            )}

            {preview.grantsStatPoint && (
              <div className="rounded-[2px] border border-brass/70 bg-surface-elevated/50 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Bono de característica de nivel par (Nv {preview.nextLevel})
                  </span>
                  <Badge variant="primary">+1 a elegir</Badge>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {STAT_KEYS.map((k) => {
                    const active = statBonusKey === k;
                    const cur = computed.char.stats[k].final;
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatBonusKey(k)}
                        className={`min-h-[44px] sm:min-h-[38px] rounded-[2px] border text-center cursor-pointer transition-colors ${
                          active
                            ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                            : 'border-border-strong/60 bg-surface hover:border-primary'
                        }`}
                      >
                        <div className="text-[10px] font-mono opacity-85">{k}</div>
                        <div className="text-xs font-bold tabular-nums">
                          {cur}→{cur + 1}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="table-wrapper">
              <table className="anima-table text-xs w-full">
                <thead>
                  <tr>
                    <th className="text-left">Parámetro</th>
                    <th className="text-right">Actual (Nv {preview.prevLevel})</th>
                    <th className="text-right">Tras subir (Nv {preview.nextLevel})</th>
                    <th className="text-right">Cambio</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  <tr>
                    <th scope="row">PDs totales</th>
                    <td className="text-right">{preview.pdTotalBefore}</td>
                    <td className="text-right font-semibold">{preview.pdTotalAfter}</td>
                    <td className="text-right text-success font-semibold">{fmtDelta(preview.pdGained)}</td>
                  </tr>
                  <tr>
                    <th scope="row">PDs libres resultantes</th>
                    <td className="text-right">{computed.dev.pdLibres}</td>
                    <td className="text-right font-semibold">{preview.pdLibresAfter}</td>
                    <td className="text-right text-muted">{fmtDelta(preview.pdLibresAfter - computed.dev.pdLibres)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Puntos de Vida</th>
                    <td className="text-right">{preview.pvBefore}</td>
                    <td className="text-right font-semibold">{preview.pvAfter}</td>
                    <td className="text-right text-success">{fmtDelta(preview.pvDelta)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Turno natural</th>
                    <td className="text-right">{preview.turnoBefore}</td>
                    <td className="text-right font-semibold">{preview.turnoAfter}</td>
                    <td className="text-right text-muted">{fmtDelta(preview.turnoDelta)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Presencia base</th>
                    <td className="text-right">{preview.presenciaBefore}</td>
                    <td className="text-right font-semibold">{preview.presenciaAfter}</td>
                    <td className="text-right text-success">{fmtDelta(preview.presenciaAfter - preview.presenciaBefore)}</td>
                  </tr>
                  <tr>
                    <th scope="row">HA / HP / HE</th>
                    <td className="text-right">
                      {preview.haBefore} / {preview.hpBefore} / {preview.heBefore}
                    </td>
                    <td className="text-right font-semibold">
                      {preview.haAfter} / {preview.hpAfter} / {preview.heAfter}
                    </td>
                    <td className="text-right text-muted">
                      {fmtDelta(preview.haAfter - preview.haBefore)} / {fmtDelta(preview.hpAfter - preview.hpBefore)} / {fmtDelta(preview.heAfter - preview.heBefore)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Cancelar
              </Button>
              <Button size="sm" disabled={busy} onClick={() => void handleConfirmLevelUp()}>
                <ArrowUpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {busy ? 'Guardando…' : `Confirmar subida a Nv ${preview.nextLevel}`}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-end gap-2 rounded-[2px] border border-border bg-surface-elevated/40 p-2.5">
              <Field label="Guardar copia manual del estado actual" className="flex-1 min-w-[200px]">
                <Input
                  value={manualLabel}
                  onChange={(e) => setManualLabel(e.target.value)}
                  placeholder={`Checkpoint Nv ${computed.dev.nivelTotal} · ${lastCat}`}
                />
              </Field>
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => void handleCreateManualSnapshot()}>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Guardar snapshot
              </Button>
            </div>

            {loadingSnaps ? (
              <p className="text-xs text-muted py-4 text-center">Cargando historial…</p>
            ) : snapshots.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">
                Aún no hay copias guardadas para este personaje. Se creará una automáticamente cada vez que subas de nivel.
              </p>
            ) : (
              <ul className="divide-y divide-border border border-border rounded-[2px]">
                {snapshots.map((snap) => (
                  <li key={snap.id} className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge variant="neutral">Nv {snap.level}</Badge>
                        <strong className="font-medium text-foreground">{snap.label}</strong>
                      </div>
                      <div className="text-[10.5px] text-muted mt-0.5 tabular-nums">
                        {formatDateTime(snap.createdAt)} · {snap.sheet.categorias.map((c) => `${c.nombre} ${c.nivel}`).join(' + ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {confirmRestoreId === snap.id ? (
                        <>
                          <Button size="sm" variant="danger" onClick={() => void handleRestoreSnapshot(snap)}>
                            Confirmar
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setConfirmRestoreId(null)}>
                            No
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => setConfirmRestoreId(snap.id)}>
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Restaurar
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Eliminar snapshot ${snap.label}`}
                        onClick={() => void handleDeleteSnapshot(snap.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-[10.5px] text-muted">
              Las copias de historial se almacenan localmente en IndexedDB de este navegador.
            </p>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
