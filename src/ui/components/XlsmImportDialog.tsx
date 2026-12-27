import { AlertTriangle, CheckCircle2, FileSpreadsheet, ImageOff } from 'lucide-react';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import type { XlsmImportResult } from '@/importers/xlsmImporter';
import { isForbiddenImageScheme } from '@/ui/lib/portraitUrl';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button } from '@/ui/primitives/ui';

export function XlsmImportDialog({
  result,
  onClose,
  onConfirm,
}: {
  result: XlsmImportResult | null;
  onClose: () => void;
  onConfirm: (result: XlsmImportResult) => void;
}) {
  if (!result) return null;
  const pct =
    result.totalChecks > 0 ? Math.round((result.matchedChecks / result.totalChecks) * 100) : 100;
  const mismatches = result.checks.filter((c) => !c.match);
  const hasEmbeddedImage =
    isForbiddenImageScheme(result.sheet.general.retratoDataUrl) ||
    isForbiddenImageScheme(result.sheet.general.imagenAdicionalDataUrl);

  return (
    <ModalDialog
      open={Boolean(result)}
      onClose={onClose}
      title="Resumen de importación de Excel (.xlsm)"
      className="max-w-xl"
    >
      <div className="space-y-4 text-sm">
        <div className="rounded-[3px] bg-surface-elevated p-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-[3px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base text-foreground truncate">
                {result.sheet.general.nombre}
              </h2>
              <p className="text-xs text-muted truncate">
                {result.sheet.general.raza}
                {result.sheet.general.nephilim ? ` · ${result.sheet.general.nephilim}` : ''} —{' '}
                {formatCategoryAndLevel(result.computed, 'Nivel')}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Badge variant="neutral">Versión: {result.detectedVersion}</Badge>
                <Badge variant={pct === 100 ? 'success' : 'warning'}>
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Coincidencia: {result.matchedChecks}/{result.totalChecks} ({pct} %)
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-4 gap-2 py-2.5 border-y border-border text-center text-xs">
          <div>
            <dt className="text-muted uppercase text-[10px]">PV</dt>
            <dd className="font-bold text-base text-danger tabular-nums">{result.computed.char.pv.total}</dd>
          </div>
          <div>
            <dt className="text-muted uppercase text-[10px]">PDs</dt>
            <dd className="font-bold text-base tabular-nums">{result.computed.dev.pdTotales}</dd>
          </div>
          <div>
            <dt className="text-muted uppercase text-[10px]">Armas</dt>
            <dd className="font-bold text-base tabular-nums">{result.sheet.combate.armas.length}</dd>
          </div>
          <div>
            <dt className="text-muted uppercase text-[10px]">Armaduras</dt>
            <dd className="font-bold text-base tabular-nums">{result.sheet.combate.armaduras.length}</dd>
          </div>
        </dl>

        {hasEmbeddedImage && (
          <div className="rounded-[3px] border border-border bg-surface-elevated/80 p-3 text-xs flex items-start gap-2">
            <ImageOff className="h-4 w-4 text-muted shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-foreground/85 leading-snug">
              El archivo Excel incluye imágenes incrustadas. Por política de almacenamiento no se guardan
              imágenes locales ni en la nube: se omitirán al importar y podrás añadir un enlace externo{' '}
              <code>https://</code> después.
            </p>
          </div>
        )}

        {result.warnings.length > 0 && (
          <div className="rounded-[3px] border border-warning/35 bg-warning-soft p-3 text-xs space-y-1">
            <div className="font-semibold text-warning flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Advertencias detectadas ({result.warnings.length})
            </div>
            <ul className="list-disc pl-5 text-foreground/85 space-y-0.5 max-h-28 overflow-y-auto">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {mismatches.length > 0 && (
          <div className="rounded-[3px] border border-danger/35 bg-danger-soft p-3 text-xs space-y-1">
            <div className="font-semibold text-danger">
              Diferencias respecto al caché del Excel ({mismatches.length})
            </div>
            <ul className="list-disc pl-5 text-foreground/85 space-y-0.5 max-h-24 overflow-y-auto">
              {mismatches.map((m) => (
                <li key={m.field}>
                  <strong>{m.field}:</strong> Excel {m.excelValue} vs App {m.appValue}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => onConfirm(result)}>
            Guardar y abrir ficha
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
