import * as React from 'react';
import type { StatBreakdown } from '@/engine';
import { cn } from '@/lib/utils';

/**
 * Toggletip transparente de desglose de cálculo (`breakdown`).
 * Envuelve directamente el valor numérico (sin iconos `(i)` repetidos por fila),
 * mostrando un subrayado punteado discreto al pasar el cursor y abriendo el
 * popover nativo por clic, toque o teclado.
 */
export function BreakdownTip({
  title,
  breakdown,
  children,
  className,
  buttonClassName,
}: {
  title: string;
  breakdown: StatBreakdown;
  children?: React.ReactNode;
  className?: string;
  buttonClassName?: string;
}) {
  const popId = React.useId();

  return (
    <span className={cn('inline-flex items-center', className)}>
      <button
        type="button"
        popoverTarget={popId}
        popoverTargetAction="toggle"
        aria-label={`Ver desglose de ${title}`}
        title={`Desglose de ${title}`}
        className={cn(
          'breakdown-num-trigger inline-flex items-center justify-center font-inherit tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
          buttonClassName,
        )}
      >
        {children ?? breakdown.total}
      </button>
      <div
        id={popId}
        popover="auto"
        role="region"
        aria-label={`Desglose de ${title}`}
        className="breakdown-popover text-xs"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border pb-1.5 mb-1.5">
          <strong className="font-display text-sm font-medium text-foreground">{title}</strong>
          <span className="font-mono font-semibold text-primary tabular-nums">{breakdown.total}</span>
        </div>
        <ul className="space-y-1">
          {breakdown.items.map((item, i) => (
            <li key={`${item.label}-${i}`} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-foreground">{item.label}</div>
                {item.source && <div className="text-[10px] font-mono text-muted">{item.source}</div>}
              </div>
              <span
                className={cn(
                  'font-mono font-medium tabular-nums shrink-0',
                  item.value > 0 ? 'text-success' : item.value < 0 ? 'text-danger' : 'text-muted',
                )}
              >
                {item.value > 0 ? `+${item.value}` : item.value}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 pt-1.5 border-t border-border text-[10px] font-mono text-muted">
          Excel: {breakdown.formulaRef}
        </div>
      </div>
    </span>
  );
}
