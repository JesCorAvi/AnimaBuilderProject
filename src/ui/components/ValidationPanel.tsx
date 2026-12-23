import * as React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, ShieldAlert, ArrowRight } from 'lucide-react';
import type { CharacterSheet, CharacterValidationReport, RuleAlert } from '@/engine';
import { useCharacterStore, type ActiveTab } from '@/store/useCharacterStore';
import { SlideOverDrawer } from '@/ui/primitives/Layout';
import { Badge, ToggleSwitch } from '@/ui/primitives/ui';

/**
 * Indicador global en cabecera + Drawer con todas las alertas activas del personaje
 * y el toggle explícito de Director de Juego para omitir requisitos (desactivado por defecto).
 */
export function ValidationPanel({
  sheet,
  report,
}: {
  sheet: CharacterSheet;
  report: CharacterValidationReport;
}) {
  const [open, setOpen] = React.useState(false);
  const toggleId = React.useId();
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const updateActive = useCharacterStore((s) => s.updateActive);

  const errCount = report.errors.length;
  const warnCount = report.warnings.length;
  const infoCount = report.infos.length;

  const jumpTo = (alert: RuleAlert) => {
    setActiveTab(alert.targetTab as ActiveTab);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Validación de ficha: ${errCount} errores, ${warnCount} avisos`}
        data-testid="validation-header-badge"
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
          errCount > 0
            ? 'bg-danger-soft text-danger hover:opacity-85'
            : warnCount > 0
              ? 'bg-warning-soft text-warning hover:opacity-85'
              : 'bg-success-soft text-success hover:opacity-85'
        }`}
      >
        {errCount > 0 ? (
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : warnCount > 0 ? (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>
          {errCount > 0
            ? `${errCount} error${errCount === 1 ? '' : 'es'}`
            : warnCount > 0
              ? `${warnCount} aviso${warnCount === 1 ? '' : 's'}`
              : '0 errores'}
        </span>
        {errCount > 0 && warnCount > 0 && (
          <span className="opacity-80 hidden sm:inline">· {warnCount} av.</span>
        )}
        {sheet.permitirOmitirRequisitos && (
          <span className="ml-0.5 rounded bg-warning/20 px-1 text-[10px] text-warning">DJ</span>
        )}
      </button>

      <SlideOverDrawer
        open={open}
        onClose={() => setOpen(false)}
        title="Validación de reglas y requisitos"
        subtitle="Comprobación en vivo equivalente a las alertas, formatos condicionales y validaciones de Ficha Anima v8.7.0.xlsm"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-elevated p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <ShieldAlert className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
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
              Desactivado por defecto. Al activarlo podrás seleccionar opciones cuyos prerrequisitos no se cumplan (las alertas seguirán mostrándose aquí como referencia).
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant={errCount > 0 ? 'danger' : 'neutral'}>{errCount} errores</Badge>
            <Badge variant={warnCount > 0 ? 'warning' : 'neutral'}>{warnCount} avisos</Badge>
            <Badge variant="neutral">{infoCount} notas</Badge>
          </div>

          {report.all.length === 0 ? (
            <div className="rounded-xl border border-success/30 bg-success-soft p-5 text-center space-y-1">
              <CheckCircle2 className="h-6 w-6 text-success mx-auto" aria-hidden="true" />
              <div className="text-sm font-semibold text-success">Ficha 100 % reglamentaria</div>
              <p className="text-xs text-muted">
                No se detectaron excesos de PD, incompatibilidades ni requisitos pendientes.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border bg-surface overflow-hidden">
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
                  <li key={alert.id} className="p-3.5 hover:bg-surface-elevated transition-colors">
                    <button
                      type="button"
                      onClick={() => jumpTo(alert)}
                      className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${tone}`} aria-hidden="true" />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                              {alert.module}
                            </span>
                            <span className="text-[10px] font-mono text-muted/75">
                              {alert.source}
                            </span>
                          </div>
                          <p className="text-xs text-foreground leading-snug">{alert.message}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted shrink-0 mt-1" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SlideOverDrawer>
    </>
  );
}
