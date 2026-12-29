import * as React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onSelect?: () => void;
}

export interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
  ariaLabel?: string;
  showHistoryControls?: boolean;
  canGoBack?: boolean;
  backLabel?: string;
  onBack?: () => void;
  canGoForward?: boolean;
  forwardLabel?: string;
  onForward?: () => void;
  className?: string;
}

function isModifiedClick(e: React.MouseEvent): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export function BreadcrumbBar({
  items,
  ariaLabel = 'Migas de pan',
  showHistoryControls = false,
  canGoBack = false,
  backLabel = 'Volver atrás',
  onBack,
  canGoForward = false,
  forwardLabel = 'Ir adelante',
  onForward,
  className = '',
}: BreadcrumbBarProps) {
  if (items.length === 0 && !showHistoryControls) return null;

  return (
    <div
      className={`anima-breadcrumb-bar no-print flex flex-wrap items-center gap-x-2.5 gap-y-1 min-h-7 text-[11.5px] leading-snug ${className}`}
    >
      {showHistoryControls && (
        <div className="inline-flex items-center gap-0.5 shrink-0" role="group" aria-label="Historial de navegación">
          <button
            type="button"
            disabled={!canGoBack}
            onClick={onBack}
            aria-label={backLabel}
            title={backLabel}
            className="anima-nav-hist-btn inline-flex items-center gap-1 h-6.5 px-2 rounded-[2px] border border-border-strong/55 bg-surface/80 text-foreground hover:bg-surface-elevated hover:border-border-strong disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface/80 cursor-pointer transition-colors text-[11px] font-medium"
          >
            <ArrowLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Atrás</span>
          </button>
          {onForward && (
            <button
              type="button"
              disabled={!canGoForward}
              onClick={onForward}
              aria-label={forwardLabel}
              title={forwardLabel}
              className="anima-nav-hist-btn inline-flex items-center justify-center h-6.5 w-6.5 rounded-[2px] border border-border-strong/55 bg-surface/80 text-foreground hover:bg-surface-elevated hover:border-border-strong disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface/80 cursor-pointer transition-colors"
            >
              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {items.length > 0 && (
        <nav aria-label={ariaLabel} className="anima-breadcrumb min-w-0 flex-1">
          <ol>
            {items.map((item, idx) => {
              const isCurrent = idx === items.length - 1;
              const href = item.href ?? '#';
              return (
                <li key={`${item.label}-${idx}`} className={isCurrent ? 'min-w-0' : 'shrink min-w-0'}>
                  <a
                    href={href}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => {
                      if (isCurrent) {
                        e.preventDefault();
                        return;
                      }
                      if (item.href && isModifiedClick(e)) return;
                      if (item.onSelect) {
                        e.preventDefault();
                        item.onSelect();
                      }
                    }}
                    title={item.label}
                    className={
                      isCurrent
                        ? 'font-semibold text-foreground no-underline break-words'
                        : 'text-muted hover:text-primary underline-offset-2 hover:underline truncate max-w-[14ch] sm:max-w-[26ch]'
                    }
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </div>
  );
}
