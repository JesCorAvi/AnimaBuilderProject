import * as React from 'react';
import {
  AlertTriangle,
  CloudUpload,
  Copy,
  Download,
  FileSpreadsheet,
  Globe,
  LogIn,
  Play,
  Plus,
  Search,
  Share2,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { createBlankCharacter, type CharacterSheet } from '@/engine';
import { importAnimaXlsm, type XlsmImportResult } from '@/importers/xlsmImporter';
import type { CloudCharacterMeta } from '@/services/cloudApi';
import { computeCached, useCharacterStore } from '@/store/useCharacterStore';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import { pluralEs } from '@/ui/lib/formatSource';
import { sanitizeCharacterPortraits } from '@/ui/lib/portraitUrl';
import { PortraitAvatar } from '@/ui/primitives/PortraitAvatar';
import { XlsmImportDialog } from '@/ui/components/XlsmImportDialog';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import { Button, Card, CardContent, Input } from '@/ui/primitives/ui';
import { ModalDialog } from '@/ui/primitives/Dialog';

function triggerDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function formatUpdatedShort(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startToday - startTarget) / 86400000);
  if (diffDays === 0) return 'Hoy';
  if (diffDays === 1) return 'Ayer';
  if (diffDays > 1 && diffDays < 7) return `Hace ${diffDays} d`;
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

function getBookThemeForSheet(sheet: CharacterSheet): 'core' | 'dominus' | 'arcana' | 'psychic' {
  if (sheet.misticos.vias.length > 0 || sheet.ventajas.includes('Don')) return 'arcana';
  if (sheet.psiquicos.disciplinas.length > 0) return 'psychic';
  if (sheet.ki.tecnicas.length > 0 || sheet.ki.habilidadesActivas.length > 2) return 'dominus';
  return 'core';
}

interface CharacterCardProps {
  id: string;
  name: string;
  sheet: CharacterSheet | null;
  meta: CloudCharacterMeta | null;
  isSelected: boolean;
  onOpen: () => void;
  onPlay: () => void;
  onShare: () => void;
  onDuplicate: () => void;
  onExportXlsm: () => void;
  onExportJson: () => void;
  onDelete: () => void;
}

function DashboardCharacterCard({
  name,
  sheet,
  meta,
  isSelected,
  onOpen,
  onPlay,
  onShare,
  onDuplicate,
  onExportXlsm,
  onExportJson,
  onDelete,
}: CharacterCardProps) {
  const c = React.useMemo(() => (sheet ? computeCached(sheet) : null), [sheet]);

  const book = sheet ? getBookThemeForSheet(sheet) : 'core';
  const bandTitle = c
    ? formatCategoryAndLevel(c)
    : `${meta?.category ?? 'Novel'} · Nv ${meta?.level ?? 0}`;
  const isPublic = meta?.isPublic ?? false;
  const portraitUrl = sheet ? sheet.general.retratoDataUrl : (meta?.portraitUrl ?? '');
  const updatedLabel = formatUpdatedShort(sheet?.updatedAt ?? meta?.updatedAt);

  const raceLine = sheet
    ? [sheet.general.raza, sheet.general.nephilim, sheet.general.region].filter(Boolean).join(' · ')
    : `${meta?.race ?? 'Humano'} · Gnosis ${meta?.gnosis ?? 10}`;

  const campaignLine = sheet
    ? [
        sheet.general.campana ? sheet.general.campana : '',
        sheet.general.jugador ? `Jug: ${sheet.general.jugador}` : '',
        `Gnosis ${sheet.general.gnosis}`,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const pvMax = c?.char.pv.total ?? 0;
  const pvCur = sheet?.partida.pvActual ?? meta?.currentHp ?? null;
  const pvIsInjured = c !== null && pvCur !== null && pvCur < pvMax;
  const pvIsCritical = c !== null && pvCur !== null && pvCur < pvMax / 3;

  const fatMax = c?.char.cansancio.total ?? 0;
  const fatCur = sheet?.partida.cansancioActual ?? meta?.currentFatigue ?? null;
  const kiMax = c?.ki.kiTotal ?? 0;
  const kiCur = sheet?.partida.kiActual ?? meta?.currentKi ?? null;
  const zeonMax = c?.magic.zeonMax ?? 0;
  const zeonCur = sheet?.partida.zeonActual ?? meta?.currentZeon ?? null;

  return (
    <Card
      data-book={book}
      className="group overflow-hidden flex flex-col transition-[border-color] duration-140 hover:border-border-strong"
    >
      <div className="anima-band !py-1.5">
        <span className="font-title text-[11px] font-semibold tracking-[0.045em] truncate text-[var(--band-fg)]">
          {bandTitle}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {isPublic && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--band-fg)] opacity-95"
              title="Enlace público de solo lectura activo"
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              Pública
            </span>
          )}
          {isSelected && (
            <span className="text-[10px] text-brass font-semibold">Reciente</span>
          )}
        </div>
      </div>

      <CardContent className="p-3.5 flex flex-col flex-1 gap-3">
        {/* Identidad */}
        <div className="flex items-start gap-3">
          <PortraitAvatar url={portraitUrl} name={name} className="h-14 w-14" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-[1.22rem] font-semibold text-foreground truncate leading-tight">
                {c?.resumen.nombre ?? name}
              </h2>
              {updatedLabel && (
                <span className="text-[10px] text-muted shrink-0 tabular-nums">{updatedLabel}</span>
              )}
            </div>
            <p className="text-[11.5px] text-muted truncate" title={raceLine}>
              {raceLine}
            </p>
            {campaignLine && (
              <p className="text-[10.5px] text-muted/85 truncate" title={campaignLine}>
                {campaignLine}
              </p>
            )}
          </div>
        </div>

        {/* Estadísticas reales calculadas (o fallback limpio si la ficha no está hidratada) */}
        {c ? (
          <>
            <dl className="grid grid-cols-4 gap-1 py-2 border-y border-border text-center tabular-nums">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.04em] text-muted">PV</dt>
                <dd
                  className={`text-[14.5px] font-semibold mt-0.5 leading-none ${
                    pvIsCritical ? 'text-danger' : 'text-foreground'
                  }`}
                  title={pvIsInjured ? `PV actuales ${pvCur} de ${pvMax}` : `PV máximos ${pvMax}`}
                >
                  {pvIsInjured ? (
                    <>
                      {pvCur}
                      <span className="text-[10px] font-normal text-muted">/{pvMax}</span>
                    </>
                  ) : (
                    pvMax
                  )}
                </dd>
              </div>
              <div className="border-l border-border/60">
                <dt className="text-[10px] uppercase tracking-[0.04em] text-muted">Turno</dt>
                <dd className="text-[14.5px] font-semibold text-foreground mt-0.5 leading-none">
                  {c.char.turnoNatural.total}
                </dd>
              </div>
              <div className="border-l border-border/60">
                <dt className="text-[10px] uppercase tracking-[0.04em] text-muted">HA</dt>
                <dd className="text-[14.5px] font-semibold text-foreground mt-0.5 leading-none">
                  {c.dev.primarias.HA?.total ?? 0}
                </dd>
              </div>
              <div className="border-l border-border/60">
                {(() => {
                  const hp = c.dev.primarias.HP?.total ?? 0;
                  const he = c.dev.primarias.HE?.total ?? 0;
                  const useEsquiva = he > hp;
                  return (
                    <>
                      <dt className="text-[10px] uppercase tracking-[0.04em] text-muted">
                        {useEsquiva ? 'HE' : 'HP'}
                      </dt>
                      <dd
                        className="text-[14.5px] font-semibold text-foreground mt-0.5 leading-none"
                        title={`Parada (HP): ${hp} · Esquiva (HE): ${he}`}
                      >
                        {useEsquiva ? he : hp}
                      </dd>
                    </>
                  );
                })()}
              </div>
            </dl>

            {/* Tira compacta de recursos relevantes del personaje */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-muted">
              <span
                title={`PDs gastados: ${c.dev.pdGastadosTotal} / ${c.dev.pdTotales}`}
                className="inline-flex items-center gap-1"
              >
                PDs
                <strong
                  className={
                    c.dev.pdLibres < 0
                      ? 'text-danger font-semibold'
                      : c.dev.pdLibres > 0
                        ? 'text-success font-semibold'
                        : 'text-foreground font-semibold'
                  }
                >
                  {c.dev.pdLibres}
                </strong>
              </span>
              <span aria-hidden="true" className="text-border-strong">·</span>
              <span>
                Cans.{' '}
                <strong className="text-foreground font-medium">
                  {fatCur !== null && fatCur < fatMax ? `${fatCur}/${fatMax}` : fatMax}
                </strong>
              </span>
              {kiMax > 0 && (
                <>
                  <span aria-hidden="true" className="text-border-strong">·</span>
                  <span className="text-ki">
                    Ki{' '}
                    <strong className="font-semibold">
                      {kiCur !== null && kiCur < kiMax ? `${kiCur}/${kiMax}` : kiMax}
                    </strong>
                  </span>
                </>
              )}
              {zeonMax > 0 && (
                <>
                  <span aria-hidden="true" className="text-border-strong">·</span>
                  <span className="text-magic">
                    Zeón{' '}
                    <strong className="font-semibold">
                      {zeonCur !== null && zeonCur < zeonMax ? `${zeonCur}/${zeonMax}` : zeonMax}
                    </strong>
                  </span>
                </>
              )}
              {c.psychic.cvFinal > 0 && (
                <>
                  <span aria-hidden="true" className="text-border-strong">·</span>
                  <span className="text-psychic">
                    CV <strong className="font-semibold">{c.psychic.cvGastados}/{c.psychic.cvFinal}</strong>
                  </span>
                </>
              )}
              {c.warnings.length > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 text-[10.5px] text-warning font-medium">
                  <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {pluralEs(c.warnings.length, 'aviso', 'avisos')}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="py-2.5 border-y border-border space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted tabular-nums">
              <span>Gnosis <strong className="text-foreground">{meta?.gnosis ?? 10}</strong></span>
              {pvCur !== null && <span>PV actual <strong className="text-foreground">{pvCur}</strong></span>}
              {kiCur !== null && <span className="text-ki">Ki <strong>{kiCur}</strong></span>}
              {zeonCur !== null && <span className="text-magic">Zeón <strong>{zeonCur}</strong></span>}
            </div>
            <p className="text-[10.5px] text-muted/85">
              Abre la ficha para calcular todos sus atributos y recursos.
            </p>
          </div>
        )}

        {/* Acciones en dos filas limpias: imposible recortar el botón Eliminar */}
        <div className="mt-auto space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-1.5">
            <Button size="sm" onClick={onOpen} className="w-full justify-center">
              Abrir
            </Button>
            <Button size="sm" variant="secondary" onClick={onPlay} className="w-full justify-center">
              <Play className="h-3 w-3" aria-hidden="true" />
              Partida
            </Button>
          </div>

          <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-border/60">
            <div className="flex items-center gap-0.5">
              <Button
                size="icon"
                variant="ghost"
                title="Compartir enlace público"
                aria-label={`Compartir ${name}`}
                onClick={onShare}
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Duplicar personaje"
                aria-label={`Duplicar ${name}`}
                onClick={onDuplicate}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Exportar Excel (.xlsm)"
                aria-label={`Exportar ${name} a Excel (.xlsm)`}
                onClick={onExportXlsm}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Exportar JSON"
                aria-label={`Exportar ${name} a JSON`}
                onClick={onExportJson}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-[11px] text-danger hover:bg-danger-soft hover:text-danger"
              title="Eliminar personaje"
              aria-label={`Eliminar ${name}`}
              onClick={onDelete}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eliminar</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardView() {
  const characters = useCharacterStore((s) => s.characters);
  const cloudSummaries = useCharacterStore((s) => s.cloudSummaries);
  const cloudMetaById = useCharacterStore((s) => s.cloudMetaById);
  const localPendingIds = useCharacterStore((s) => s.localPendingIds);
  const importingLocal = useCharacterStore((s) => s.importingLocal);
  const authUser = useCharacterStore((s) => s.authUser);
  const lastError = useCharacterStore((s) => s.lastError);
  const activeId = useCharacterStore((s) => s.activeId);
  const selectCharacter = useCharacterStore((s) => s.selectCharacter);
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const duplicateCharacterById = useCharacterStore((s) => s.duplicateCharacterById);
  const deleteCharacter = useCharacterStore((s) => s.deleteCharacter);
  const exportCharacterByIdJson = useCharacterStore((s) => s.exportCharacterByIdJson);
  const loadFullCharacterById = useCharacterStore((s) => s.loadFullCharacterById);
  const importJson = useCharacterStore((s) => s.importJson);
  const importLocalCharactersToCloud = useCharacterStore((s) => s.importLocalCharactersToCloud);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);
  const setAuthDialogOpen = useCharacterStore((s) => s.setAuthDialogOpen);
  const setShareDialogCharacterId = useCharacterStore((s) => s.setShareDialogCharacterId);

  const [query, setQuery] = React.useState('');
  const [importError, setImportError] = React.useState<string | null>(null);
  const [importNotice, setImportNotice] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [pendingXlsm, setPendingXlsm] = React.useState<XlsmImportResult | null>(null);
  const [xlsmLoading, setXlsmLoading] = React.useState(false);
  const [exportModal, setExportModal] = React.useState<{
    sheet: CharacterSheet;
    mode: 'missing-template' | 'done';
    outcome: XlsmExportOutcome | null;
  } | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragDepthRef = React.useRef(0);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const xlsmRef = React.useRef<HTMLInputElement>(null);

  const isCloudMode = Boolean(authUser);

  const hydratedById = React.useMemo(() => {
    const map = new Map<string, CharacterSheet>();
    for (const c of characters) map.set(c.id, c);
    return map;
  }, [characters]);

  const cardEntries = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (isCloudMode) {
      return cloudSummaries
        .map((meta) => ({
          id: meta.id,
          name: meta.name,
          sheet: hydratedById.get(meta.id) ?? null,
          meta,
        }))
        .filter((entry) => {
          if (!q) return true;
          const extra = entry.sheet
            ? `${entry.sheet.general.nephilim} ${entry.sheet.general.region} ${entry.sheet.general.jugador} ${entry.sheet.general.campana} ${entry.sheet.categorias.map((x) => x.nombre).join(' ')}`
            : '';
          return `${entry.name} ${entry.meta.race} ${entry.meta.category} ${extra}`
            .toLowerCase()
            .includes(q);
        });
    }
    return characters
      .map((sheet) => ({
        id: sheet.id,
        name: sheet.general.nombre,
        sheet,
        meta: null as CloudCharacterMeta | null,
      }))
      .filter((entry) => {
        if (!q) return true;
        const cats = entry.sheet.categorias.map((x) => x.nombre).join(' ');
        return `${entry.name} ${entry.sheet.general.raza} ${entry.sheet.general.nephilim} ${cats} ${entry.sheet.general.jugador} ${entry.sheet.general.campana}`
          .toLowerCase()
          .includes(q);
      });
  }, [isCloudMode, cloudSummaries, hydratedById, characters, query]);

  const totalCount = isCloudMode ? cloudSummaries.length : characters.length;

  const processXlsmFile = async (file: File) => {
    setXlsmLoading(true);
    setImportError(null);
    setImportNotice(null);
    try {
      const buf = await file.arrayBuffer();
      const result = importAnimaXlsm(buf);
      setPendingXlsm(result);
    } catch (err: unknown) {
      setImportError(
        err instanceof Error
          ? err.message
          : 'No se pudo leer el archivo Excel (.xlsm/.xlsx).',
      );
    } finally {
      setXlsmLoading(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      await importJson(text);
      setImportError(null);
    } catch (err: unknown) {
      setImportError(err instanceof Error ? err.message : 'Archivo JSON inválido.');
    }
  };

  const handleImportXlsmInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processXlsmFile(file);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.xlsm') || lower.endsWith('.xlsx')) {
      await processXlsmFile(file);
    } else if (lower.endsWith('.json')) {
      try {
        const text = await file.text();
        await importJson(text);
        setImportError(null);
      } catch (err: unknown) {
        setImportError(err instanceof Error ? err.message : 'Archivo JSON inválido.');
      }
    } else {
      setImportError('Formato no soportado. Arrastra una ficha .xlsm, .xlsx o .json.');
    }
  };

  const handleExportXlsmById = async (id: string) => {
    const full = await loadFullCharacterById(id);
    if (!full) return;
    const outcome = await runXlsmExport(full);
    if (!outcome) {
      setExportModal({ sheet: full, mode: 'missing-template', outcome: null });
    } else {
      setExportModal({ sheet: full, mode: 'done', outcome });
    }
  };

  const handleExportJsonById = async (id: string, nameHint: string) => {
    const raw = await exportCharacterByIdJson(id);
    if (!raw) return;
    const safeName = nameHint.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_') || 'personaje';
    triggerDownload(`${safeName}.anima.json`, raw);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId || deleting) return;
    setDeleting(true);
    try {
      await deleteCharacter(confirmDeleteId);
      setConfirmDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const deleteTargetName = isCloudMode
    ? cloudMetaById[confirmDeleteId ?? '']?.name
    : characters.find((c) => c.id === confirmDeleteId)?.general.nombre;

  return (
    <div
      className="relative max-w-6xl mx-auto space-y-5 py-2"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={(e) => void handleDrop(e)}
    >
      {isDragging && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-4 z-50 rounded-[4px] border-2 border-dashed border-primary bg-surface/95 flex flex-col items-center justify-center gap-2 text-center"
        >
          <FileSpreadsheet className="h-9 w-9 text-primary" aria-hidden="true" />
          <p className="font-display text-xl font-medium text-foreground">
            Suelta aquí tu ficha de Anima
          </p>
          <p className="text-xs text-muted">
            Compatible con Excel (<code>.xlsm</code> / <code>.xlsx</code>) y copias <code>.json</code>
          </p>
        </div>
      )}

      {/* Cabecera editorial de biblioteca de grimorios */}
      <div
        className="anima-plate px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2"
        style={{ borderBottomColor: 'var(--band-core)' }}
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="font-title text-[1.4rem] font-semibold tracking-[0.06em] text-primary leading-none">
            Mis Personajes
          </h1>
          <span className="text-xs text-muted">
            {pluralEs(totalCount, 'ficha guardada', 'fichas guardadas')} ·{' '}
            {isCloudMode ? 'Sincronizado en la nube' : 'Guardado local'} · Arrastra{' '}
            <span className="font-mono">.xlsm</span> o <span className="font-mono">.json</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={xlsmRef}
            type="file"
            accept=".xlsm,.xlsx,application/vnd.ms-excel.sheet.macroEnabled.12,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => void handleImportXlsmInput(e)}
            className="hidden"
            aria-label="Importar archivo Excel (.xlsm) de personaje"
          />
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
            aria-label="Importar archivo JSON de personaje"
          />
          {!isCloudMode && (
            <Button variant="ghost" size="sm" onClick={() => setAuthDialogOpen(true)}>
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Iniciar sesión
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={xlsmLoading}
            onClick={() => xlsmRef.current?.click()}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            {xlsmLoading ? 'Leyendo Excel…' : 'Importar Excel (.xlsm)'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Importar JSON
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void createCharacter(createBlankCharacter(), 'principal')}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Ficha en blanco
          </Button>
          <Button size="sm" onClick={() => setWizardOpen(true)}>
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo personaje
          </Button>
        </div>
      </div>

      {/* Banda discreta para importar fichas locales a la cuenta en la nube */}
      {isCloudMode && localPendingIds.length > 0 && (
        <div className="anima-plate px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-surface-elevated/80 border-brass/70">
          <div className="flex items-center gap-2 text-xs text-foreground">
            <CloudUpload className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>
              Se encontraron <strong>{pluralEs(localPendingIds.length, 'ficha local', 'fichas locales')}</strong>{' '}
              en este navegador que aún no están en tu cuenta.
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            disabled={importingLocal}
            onClick={() => {
              void importLocalCharactersToCloud().then((count) => {
                if (count > 0) {
                  setImportNotice(
                    `Se ${count === 1 ? 'importó' : 'importaron'} ${pluralEs(count, 'ficha', 'fichas')} a tu cuenta en la nube.`,
                  );
                }
              });
            }}
          >
            {importingLocal
              ? 'Importando…'
              : `Importar ${localPendingIds.length} ${localPendingIds.length === 1 ? 'ficha local' : 'fichas locales'} a mi cuenta`}
          </Button>
        </div>
      )}

      {importNotice && (
        <div
          role="status"
          className="rounded-[2px] border border-success/35 bg-success-soft px-3.5 py-2 text-xs text-success"
        >
          {importNotice}
        </div>
      )}

      {(importError || lastError) && (
        <div
          role="alert"
          className="rounded-[3px] border border-danger/35 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
        >
          {importError ? `No se pudo importar la ficha: ${importError}` : lastError}
        </div>
      )}

      {/* Buscador */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-60 max-w-md">
          <Search
            className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, raza, categoría, jugador o campaña…"
            className="pl-8 bg-surface"
            aria-label="Buscar personajes"
          />
        </div>
      </div>

      {/* Cuadrícula editorial espaciosa (sin recorte de botones) */}
      {cardEntries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm text-muted">
              {totalCount === 0
                ? 'Aún no tienes fichas guardadas. Crea un personaje nuevo o importa un archivo .xlsm / .json.'
                : 'No se encontraron personajes con ese criterio.'}
            </p>
            <Button onClick={() => setWizardOpen(true)}>
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Crear personaje guiado
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cardEntries.map((entry) => (
            <DashboardCharacterCard
              key={entry.id}
              id={entry.id}
              name={entry.name}
              sheet={entry.sheet}
              meta={entry.meta}
              isSelected={entry.id === activeId}
              onOpen={() => selectCharacter(entry.id, 'principal')}
              onPlay={() => selectCharacter(entry.id, 'partida')}
              onShare={() => setShareDialogCharacterId(entry.id)}
              onDuplicate={() => void duplicateCharacterById(entry.id)}
              onExportXlsm={() => void handleExportXlsmById(entry.id)}
              onExportJson={() => void handleExportJsonById(entry.id, entry.name)}
              onDelete={() => setConfirmDeleteId(entry.id)}
            />
          ))}
        </div>
      )}

      <XlsmImportDialog
        result={pendingXlsm}
        onClose={() => setPendingXlsm(null)}
        onConfirm={(res) => {
          const sanitized = sanitizeCharacterPortraits(res.sheet);
          if (sanitized.strippedPortrait || sanitized.strippedAdditional) {
            setImportNotice(
              'La imagen incrustada del archivo Excel se omitió. Puedes añadir un enlace externo https:// desde «Editar datos».',
            );
          }
          void createCharacter(sanitized.sheet, 'principal');
          setPendingXlsm(null);
        }}
      />

      {exportModal && (
        <XlsmExportDialog
          open={Boolean(exportModal)}
          mode={exportModal.mode}
          characterName={exportModal.sheet.general.nombre}
          outcome={exportModal.outcome}
          onClose={() => setExportModal(null)}
          onTemplateSelected={async (file) => {
            const outcome = await saveTemplateAndExport(file, exportModal.sheet);
            setExportModal({ sheet: exportModal.sheet, mode: 'done', outcome });
          }}
        />
      )}

      <ModalDialog
        open={Boolean(confirmDeleteId)}
        onClose={() => {
          if (!deleting) setConfirmDeleteId(null);
        }}
        title="Confirmar eliminación"
        className="modal-dialog-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            ¿Eliminar permanentemente la ficha de <strong>{deleteTargetName}</strong>? Puedes
            exportarla a JSON antes de borrarla.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              autoFocus
              disabled={deleting}
              onClick={() => setConfirmDeleteId(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              {deleting ? 'Eliminando…' : 'Eliminar ficha'}
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
