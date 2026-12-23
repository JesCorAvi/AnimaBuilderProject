import * as React from 'react';
import {
  Copy,
  Download,
  FileSpreadsheet,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { createBlankCharacter } from '@/engine';
import { importAnimaXlsm, type XlsmImportResult } from '@/importers/xlsmImporter';
import { computeCached, useCharacterStore } from '@/store/useCharacterStore';
import { pluralEs } from '@/ui/lib/formatSource';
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

export function DashboardView() {
  const characters = useCharacterStore((s) => s.characters);
  const activeId = useCharacterStore((s) => s.activeId);
  const selectCharacter = useCharacterStore((s) => s.selectCharacter);
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const duplicateCharacterById = useCharacterStore((s) => s.duplicateCharacterById);
  const deleteCharacter = useCharacterStore((s) => s.deleteCharacter);
  const exportCharacterByIdJson = useCharacterStore((s) => s.exportCharacterByIdJson);
  const importJson = useCharacterStore((s) => s.importJson);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);

  const [query, setQuery] = React.useState('');
  const [importError, setImportError] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [pendingXlsm, setPendingXlsm] = React.useState<XlsmImportResult | null>(null);
  const [xlsmLoading, setXlsmLoading] = React.useState(false);
  const [exportModal, setExportModal] = React.useState<{
    sheet: (typeof characters)[number];
    mode: 'missing-template' | 'done';
    outcome: XlsmExportOutcome | null;
  } | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragDepthRef = React.useRef(0);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const xlsmRef = React.useRef<HTMLInputElement>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((c) => {
      const cats = c.categorias.map((x) => x.nombre).join(' ');
      return `${c.general.nombre} ${c.general.raza} ${c.general.nephilim} ${cats} ${c.general.jugador} ${c.general.campana}`
        .toLowerCase()
        .includes(q);
    });
  }, [characters, query]);

  const processXlsmFile = async (file: File) => {
    setXlsmLoading(true);
    setImportError(null);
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

  const deleteTarget = characters.find((c) => c.id === confirmDeleteId);

  return (
    <div
      className="relative max-w-6xl mx-auto space-y-6 py-2"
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
      <div className="anima-plate px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2" style={{ borderBottomColor: 'var(--band-core)' }}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="font-title text-[1.4rem] font-semibold tracking-[0.06em] text-primary leading-none">
            Mis Personajes
          </h1>
          <span className="text-xs text-muted">
            {pluralEs(characters.length, 'ficha guardada', 'fichas guardadas')} · Arrastra{' '}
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

      {importError && (
        <div
          role="alert"
          className="rounded-[3px] border border-danger/35 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
        >
          No se pudo importar la ficha: {importError}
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
            placeholder="Buscar por nombre, raza, categoría o campaña…"
            className="pl-8 bg-surface"
            aria-label="Buscar personajes"
          />
        </div>
      </div>

      {/* Cuadrícula editorial densa */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm text-muted">
              {characters.length === 0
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filtered.map((pj) => {
            const c = computeCached(pj);
            const isSelected = pj.id === activeId;
            const book =
              pj.misticos.vias.length > 0 || pj.ventajas.includes('Don')
                ? 'arcana'
                : pj.psiquicos.disciplinas.length > 0
                  ? 'psychic'
                  : pj.ki.tecnicas.length > 0 || pj.ki.habilidadesActivas.length > 2
                    ? 'dominus'
                    : 'core';
            return (
              <Card
                key={pj.id}
                data-book={book}
                className="group overflow-hidden flex flex-col transition-[border-color] duration-140 hover:border-border-strong"
              >
                <div className="anima-band !py-1.5">
                  <span className="font-title text-[11px] font-semibold tracking-[0.05em] truncate text-[var(--band-fg)]">
                    {c.resumen.categoriasTexto} · Nv {c.resumen.nivelTexto}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] text-brass font-medium shrink-0">Reciente</span>
                  )}
                </div>
                <CardContent className="p-3.5 flex flex-col flex-1 gap-2.5">
                  {/* Avatar + título tipográfico limpio */}
                  <div className="flex items-start gap-3">
                    {pj.general.retratoDataUrl ? (
                      <img
                        src={pj.general.retratoDataUrl}
                        alt={`Retrato de ${pj.general.nombre}`}
                        className="h-12 w-12 rounded-[2px] border border-brass/70 object-cover shrink-0 bg-surface-elevated"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-[2px] border border-brass/70 bg-primary-soft text-primary flex items-center justify-center font-title text-xl font-semibold shrink-0">
                        {(pj.general.nombre || '?').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[1.15rem] font-semibold text-foreground truncate leading-snug">
                        {c.resumen.nombre}
                      </h2>
                      <p className="text-[11px] text-muted truncate">
                        {pj.general.raza}
                        {pj.general.nephilim ? ` · ${pj.general.nephilim}` : ''}
                        {pj.general.region ? ` · ${pj.general.region}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Línea de estadísticas separadas por filete */}
                  <dl className="grid grid-cols-4 gap-1 py-2 border-y border-border text-center tabular-nums">
                    <div>
                      <dt className="text-[10px] text-muted">PV</dt>
                      <dd className="text-sm font-semibold text-foreground mt-0.5">{c.char.pv.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted">Turno</dt>
                      <dd className="text-sm font-semibold text-foreground mt-0.5">{c.char.turnoNatural.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted">HA</dt>
                      <dd className="text-sm font-semibold text-foreground mt-0.5">{c.dev.primarias.HA.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted">PDs</dt>
                      <dd
                        className={`text-sm font-semibold mt-0.5 ${
                          c.dev.pdLibres < 0 ? 'text-danger' : 'text-success'
                        }`}
                      >
                        {c.dev.pdLibres}
                      </dd>
                    </div>
                  </dl>

                  {c.warnings.length > 0 && (
                    <div className="text-[11px] text-warning">
                      {pluralEs(c.warnings.length, 'aviso de reglas', 'avisos de reglas')}
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" onClick={() => selectCharacter(pj.id, 'principal')}>
                        Abrir
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => selectCharacter(pj.id, 'partida')}
                      >
                        <Play className="h-3 w-3" aria-hidden="true" />
                        Partida
                      </Button>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Duplicar personaje"
                        aria-label={`Duplicar ${pj.general.nombre}`}
                        onClick={() => void duplicateCharacterById(pj.id)}
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Exportar Excel (.xlsm)"
                        aria-label={`Exportar ${pj.general.nombre} a Excel (.xlsm)`}
                        onClick={() => {
                          void (async () => {
                            const outcome = await runXlsmExport(pj);
                            if (!outcome) {
                              setExportModal({ sheet: pj, mode: 'missing-template', outcome: null });
                            } else {
                              setExportModal({ sheet: pj, mode: 'done', outcome });
                            }
                          })();
                        }}
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Exportar JSON"
                        aria-label={`Exportar ${pj.general.nombre} a JSON`}
                        onClick={() => {
                          const raw = exportCharacterByIdJson(pj.id);
                          if (raw) {
                            const safeName =
                              pj.general.nombre.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_') || 'personaje';
                            triggerDownload(`${safeName}.anima.json`, raw);
                          }
                        }}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Eliminar personaje"
                        aria-label={`Eliminar ${pj.general.nombre}`}
                        onClick={() => setConfirmDeleteId(pj.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <XlsmImportDialog
        result={pendingXlsm}
        onClose={() => setPendingXlsm(null)}
        onConfirm={(res) => {
          void createCharacter(res.sheet, 'principal');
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
        open={Boolean(deleteTarget)}
        onClose={() => setConfirmDeleteId(null)}
        title="Confirmar eliminación"
        className="modal-dialog-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            ¿Eliminar permanentemente la ficha de <strong>{deleteTarget?.general.nombre}</strong>? Puedes
            exportarla a JSON antes de borrarla.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" autoFocus onClick={() => setConfirmDeleteId(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (confirmDeleteId) void deleteCharacter(confirmDeleteId);
                setConfirmDeleteId(null);
              }}
            >
              Eliminar ficha
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
