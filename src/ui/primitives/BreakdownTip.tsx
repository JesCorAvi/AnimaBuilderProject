import * as React from 'react';
import { Info } from 'lucide-react';
import type { StatBreakdown } from '@/engine';
import { cn } from '@/lib/utils';

/**
 * Toggletip transparente de desglose de cálculo (`breakdown`).
 * Usa la API nativa de Popover (`popover="auto"`) para cierre con Esc / clic exterior,
 * accesible por clic, toque y teclado.
 */
export function BreakdownTip({
  title,
  breakdown,
  className,
}: {
  title: string;
  breakdown: StatBreakdown;
  className?: string;
}) {
  const popId = React.useId();

  return (
    <span className={cn('inline-flex items-center', className)}>
      <button
        type="button"
        popoverTarget={popId}
        popoverTargetAction="toggle"
        aria-label={`Ver desglose de ${title}`}
        title={`Ver desglose de ${title}`}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-muted hover:text-primary hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <div
        id={popId}
        popover="auto"
        role="region"
        aria-label={`Desglose de ${title}`}
        className="breakdown-popover text-xs"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border pb-1.5 mb-1.5">
          <strong className="font-semibold text-foreground">{title}</strong>
          <span className="font-mono font-bold text-primary tabular-nums">{breakdown.total}</span>
        </div>
        <ul className="space-y-1">
          {breakdown.items.map((item, i) => (
            <li key={`${item.label}-${i}`} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-foreground">{item.label}</div>
                {item.source && <div className="text-[10px] font-mono text-muted/80">{item.source}</div>}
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
