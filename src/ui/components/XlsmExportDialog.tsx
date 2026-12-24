import * as React from 'react';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Upload } from 'lucide-react';
import type { CharacterSheet } from '@/engine';
import {
  exportAnimaXlsmWithReport,
  getCachedXlsmTemplate,
  saveUserXlsmTemplate,
  type XlsmExportReport,
} from '@/exporters';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button } from '@/ui/primitives/ui';

function safeExportFilename(name: string): string {
  const clean = (name || 'personaje').trim().replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_');
  return `${clean || 'personaje'}_v8.7.0.xlsm`;
}

function triggerXlsmDownload(filename: string, bytes: Uint8Array): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], {
    type: 'application/vnd.ms-excel.sheet.macroEnabled.12',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const WEB_ONLY_LABELS: Record<string, string> = {
  'general.jugador': 'Jugador',
  'general.campana': 'Campaña',
  'general.retratoDataUrl': 'Retrato (imagen web)',
  'general.imagenAdicionalDataUrl': 'Imagen adicional',
  permitirOmitirRequisitos: 'Regla DJ: omitir requisitos',
};

export interface XlsmExportOutcome {
  filename: string;
  report: XlsmExportReport;
}

/**
 * Ejecuta la exportación `.xlsm` usando la plantilla en caché/local.
 * Si no existe plantilla disponible todavía, devuelve `null` para que la UI pida
 * al usuario su copia vacía una sola vez y la guarde en IndexedDB.
 */
export async function runXlsmExport(sheet: CharacterSheet): Promise<XlsmExportOutcome | null> {
  const templateBytes = await getCachedXlsmTemplate();
  if (!templateBytes) return null;
  const report = exportAnimaXlsmWithReport(sheet, templateBytes);
  const filename = safeExportFilename(sheet.general.nombre);
  triggerXlsmDownload(filename, report.bytes);
  return { filename, report };
}

export function XlsmExportDialog({
  open,
  mode,
  characterName,
  outcome,
  onClose,
  onTemplateSelected,
}: {
  open: boolean;
  mode: 'missing-template' | 'done';
  characterName: string;
  outcome: XlsmExportOutcome | null;
  onClose: () => void;
  onTemplateSelected: (file: File) => Promise<void>;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      await onTemplateSelected(file);
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'No se pudo cargar la plantilla .xlsm.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={
        mode === 'missing-template'
          ? 'Plantilla Excel (.xlsm) requerida'
          : 'Ficha exportada a Excel (.xlsm)'
      }
      className="max-w-lg"
    >
      {mode === 'missing-template' ? (
        <div className="space-y-4 text-sm">
          <p className="text-foreground/90 leading-relaxed">
            Para generar un archivo <code>.xlsm</code> idéntico a la hoja oficial (conservando
            macros VBA, estilos y las 23 hojas), selecciona una copia vacía de{' '}
            <strong>Ficha Anima v8.7.0.xlsm</strong>. Se guardará únicamente en tu navegador
            (IndexedDB) para futuras exportaciones.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsm,application/vnd.ms-excel.sheet.macroEnabled.12"
            className="hidden"
            onChange={(e) => void handleFile(e)}
            aria-label="Seleccionar plantilla Ficha Anima v8.7.0.xlsm"
          />
          {err && (
            <div role="alert" className="rounded-[3px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger">
              {err}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button onClick={() => fileRef.current?.click()} disabled={busy}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {busy ? 'Guardando plantilla…' : 'Seleccionar plantilla .xlsm'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-3 rounded-[3px] bg-surface-elevated p-3.5 border border-border">
            <div className="h-9 w-9 rounded-[2px] bg-success/15 text-success flex items-center justify-center shrink-0">
              <FileSpreadsheet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
                <span className="truncate">{outcome?.filename}</span>
              </div>
              <p className="text-xs text-muted mt-0.5">
                Personaje: <strong>{characterName}</strong> ·{' '}
                {outcome?.report.writtenCells ?? 0} celdas escritas · 0 fórmulas modificadas ·
                macros VBA intactas.
              </p>
            </div>
          </div>

          {outcome && outcome.report.webOnlyFields.length > 0 && (
            <div className="rounded-[3px] border border-border bg-surface-elevated/60 p-3 text-xs space-y-1">
              <div className="font-semibold text-foreground/90">
                Campos exclusivos de la web (sin celda equivalente en la plantilla)
              </div>
              <p className="text-muted">
                {outcome.report.webOnlyFields.map((f) => WEB_ONLY_LABELS[f] ?? f).join(' · ')}.
              </p>
            </div>
          )}

          {outcome && outcome.report.warnings.length > 0 && (
            <div className="rounded-[3px] border border-warning/35 bg-warning-soft p-3 text-xs space-y-1">
              <div className="font-semibold text-warning flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Avisos de exportación ({outcome.report.warnings.length})
              </div>
              <ul className="list-disc pl-5 text-foreground/85 space-y-0.5 max-h-28 overflow-y-auto">
                {outcome.report.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-[3px] border border-border bg-surface-elevated/60 p-3 text-xs space-y-1">
            <div className="font-semibold text-foreground/90">
              Nota sobre el cuaderno personal
            </div>
            <p className="text-muted">
              Las páginas del cuaderno enriquecido son exclusivas de la aplicación web y no se
              incluyen al exportar la ficha a Excel (.xlsm), JSON ni PDF.
            </p>
          </div>

          <div className="flex justify-end pt-2 border-t border-border">
            <Button onClick={onClose}>Cerrar</Button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}

export async function saveTemplateAndExport(
  file: File,
  sheet: CharacterSheet,
): Promise<XlsmExportOutcome> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  await saveUserXlsmTemplate(file.name, bytes);
  const report = exportAnimaXlsmWithReport(sheet, bytes);
  const filename = safeExportFilename(sheet.general.nombre);
  triggerXlsmDownload(filename, report.bytes);
  return { filename, report };
}
