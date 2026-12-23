import * as React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Info,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { CharacterSheet, CharacterValidationReport, RuleAlert } from '@/engine';
import { useCharacterStore, type ActiveTab } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { SlideOverDrawer } from '@/ui/primitives/Layout';
import { Badge, Button, ToggleSwitch } from '@/ui/primitives/ui';

export function ValidationPanel({
  sheet,
  report,
}: {
  sheet: CharacterSheet;
  report: CharacterValidationReport;
}) {
  const [open, setOpen] = React.useState(false);
  const [confirmHideAlert, setConfirmHideAlert] = React.useState<RuleAlert | null>(null);
  const toggleId = React.useId();
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const updateActive = useCharacterStore((s) => s.updateActive);

  const errCount = report.errors.length;
  const warnCount = report.warnings.length;
  const infoCount = report.infos.length;
  const hiddenCount = report.hidden.length;

  const jumpTo = (alert: RuleAlert) => {
    setActiveTab(alert.targetTab as ActiveTab);
    setOpen(false);
  };

  const hideAlertForCharacter = (alert: RuleAlert) => {
    updateActive((s) => {
      const prev = s.avisosOcultos ?? [];
      if (prev.includes(alert.id)) return s;
      return { ...s, avisosOcultos: [...prev, alert.id] };
    });
    setConfirmHideAlert(null);
  };

  const restoreAlert = (id: string) => {
    updateActive((s) => ({
      ...s,
      avisosOcultos: (s.avisosOcultos ?? []).filter((x) => x !== id),
    }));
  };

  const restoreAllAlerts = () => {
    updateActive((s) => ({ ...s, avisosOcultos: [] }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Validación de ficha: ${errCount} errores, ${warnCount} avisos`}
        data-testid="validation-header-badge"
        className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 text-[11px] font-medium cursor-pointer transition-[opacity,background-color] duration-120 whitespace-nowrap ${
          errCount > 0
            ? 'bg-danger-soft text-danger border-danger/35 hover:opacity-85'
            : warnCount > 0
              ? 'bg-warning-soft text-warning border-warning/35 hover:opacity-85'
              : 'bg-success-soft text-success border-success/30 hover:opacity-85'
        }`}
      >
        {errCount > 0 ? (
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : warnCount > 0 ? (
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        )}
        <span className="tabular-nums">
          {errCount > 0
            ? `${errCount} error${errCount === 1 ? '' : 'es'}`
            : warnCount > 0
              ? `${warnCount} aviso${warnCount === 1 ? '' : 's'}`
              : '0 errores'}
        </span>
        {errCount > 0 && warnCount > 0 && (
          <span className="opacity-85 hidden sm:inline tabular-nums">· {warnCount} av.</span>
        )}
        {sheet.permitirOmitirRequisitos && (
          <span className="ml-0.5 border border-warning/40 px-1 text-[10px] text-warning">DJ</span>
        )}
      </button>

      <SlideOverDrawer
        open={open}
        onClose={() => setOpen(false)}
        title="Validación de reglas y requisitos"
        subtitle="Comprobación en vivo equivalente a las alertas y validaciones de Ficha Anima v8.7.0.xlsm"
      >
        <div className="space-y-4">
          <div className="rounded-[3px] border border-border bg-surface-elevated p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <ShieldAlert className="h-3.5 w-3.5 text-warning shrink-0" aria-hidden="true" />
                Regla de Director de Juego
              </div>
              {sheet.permitirOmitirRequisitos && <Badge variant="warning">Activo</Badge>}
            </div>
            <ToggleSwitch
              id={toggleId}
              label="Permitir omitir requisitos (regla de DJ)"
              checked={sheet.permitirOmitirRequisitos}
              onChange={(next) =>
                updateActive((s) => ({ ...s, permitirOmitirRequisitos: next }))
              }
            />
            <p className="text-[11px] text-muted leading-snug">
              Desactivado por defecto. Al activarlo podrás seleccionar opciones cuyos prerrequisitos no se cumplan (las alertas seguirán mostrándose aquí).
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            <Badge variant={errCount > 0 ? 'danger' : 'neutral'}>{errCount} errores</Badge>
            <Badge variant={warnCount > 0 ? 'warning' : 'neutral'}>{warnCount} avisos</Badge>
            <Badge variant="neutral">{infoCount} notas</Badge>
            {hiddenCount > 0 && <Badge variant="neutral">{hiddenCount} ocultos</Badge>}
          </div>

          {report.all.length === 0 ? (
            <div className="rounded-[3px] border border-success/30 bg-success-soft p-5 text-center space-y-1">
              <CheckCircle2 className="h-5 w-5 text-success mx-auto" aria-hidden="true" />
              <div className="text-sm font-semibold text-success">Ficha sin avisos visibles</div>
              <p className="text-xs text-muted">
                No se detectaron excesos de PD, incompatibilidades ni requisitos pendientes activos.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-[3px] border border-border bg-surface overflow-hidden">
              {report.all.map((alert) => {
                const Icon =
                  alert.severity === 'error'
                    ? AlertCircle
                    : alert.severity === 'warning'
                      ? AlertTriangle
                      : Info;
                const tone =
                  alert.severity === 'error'
                    ? 'text-danger'
                    : alert.severity === 'warning'
                      ? 'text-warning'
                      : 'text-primary';
                return (
                  <li key={alert.id} className="p-3 hover:bg-surface-elevated transition-colors flex items-start gap-2">
                    <button
                      type="button"
                      onClick={() => jumpTo(alert)}
                      className="flex-1 text-left flex items-start justify-between gap-2 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${tone}`} aria-hidden="true" />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-muted">
                              {alert.module}
                            </span>
                            <span className="text-[10px] font-mono text-muted/80">
                              {alert.source}
                            </span>
                          </div>
                          <p className="text-xs text-foreground leading-snug">{alert.message}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmHideAlert(alert)}
                      aria-label={`Ocultar aviso: ${alert.message}`}
                      title="Ocultar este aviso para este personaje"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-muted hover:text-danger hover:bg-danger-soft cursor-pointer shrink-0 mt-0.5"
                    >
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Sección de avisos ocultos para poder restaurarlos si hace falta */}
          {hiddenCount > 0 && (
            <div className="rounded-[3px] border border-border bg-surface-elevated/50 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted">
                  Avisos ocultos en esta ficha ({hiddenCount})
                </span>
                <button
                  type="button"
                  onClick={restoreAllAlerts}
                  className="text-[11px] text-primary hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Restaurar todos
                </button>
              </div>
              <ul className="divide-y divide-border/70 text-xs">
                {report.hidden.map((alert) => (
                  <li key={alert.id} className="py-1.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-semibold text-muted mr-1.5">{alert.module}</span>
                      <span className="text-muted line-clamp-2">{alert.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreAlert(alert.id)}
                      className="text-[11px] text-primary hover:underline shrink-0 cursor-pointer"
                    >
                      Restaurar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SlideOverDrawer>

      {/* Modal de confirmación para ocultar un aviso permanentemente en este personaje */}
      <ModalDialog
        open={confirmHideAlert !== null}
        onClose={() => setConfirmHideAlert(null)}
        title="Ocultar aviso para este personaje"
      >
        {confirmHideAlert && (
          <div className="space-y-4 text-sm">
            <p className="text-foreground leading-relaxed">
              ¿Quieres ocultar este aviso para <strong>{sheet.general.nombre || 'este personaje'}</strong>? No volverá a mostrarse en el contador ni en la lista de esta ficha (puedes restaurarlo más adelante desde la sección <em>Avisos ocultos</em>).
            </p>
            <div className="rounded-[3px] border border-border bg-surface-elevated p-3 space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <strong className="text-muted">{confirmHideAlert.module}</strong>
                <span className="font-mono text-[10.5px] text-muted/80">{confirmHideAlert.source}</span>
              </div>
              <p className="text-foreground">{confirmHideAlert.message}</p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button variant="secondary" size="sm" onClick={() => setConfirmHideAlert(null)}>
                Cancelar
              </Button>
              <Button variant="danger" size="sm" onClick={() => hideAlertForCharacter(confirmHideAlert)}>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Ocultar aviso
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>
    </>
  );
}
