import { Check, X } from 'lucide-react';
import type { PrerequisiteCheck } from '@/engine';
import { cn } from '@/lib/utils';

export function RequirementBadges({
  checks,
  compact = false,
  className,
}: {
  checks: PrerequisiteCheck[];
  compact?: boolean;
  className?: string;
}) {
  if (!checks || checks.length === 0) return null;
  return (
    <ul className={cn('space-y-1', className)} aria-label="Requisitos">
      {checks.map((c, idx) => (
        <li
          key={`${c.label}-${idx}`}
          className={cn(
            'flex items-start gap-1.5 rounded-[2px] border px-2 py-1',
            compact ? 'text-[11px]' : 'text-xs',
            c.met
              ? 'bg-success-soft text-success border-success/25'
              : 'bg-danger-soft text-danger border-danger/25',
          )}
        >
          {c.met ? (
            <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <X className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span className="min-w-0">
            <strong className="font-medium">{c.label}</strong>
            {c.detail ? <span className="opacity-85"> — {c.detail}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
