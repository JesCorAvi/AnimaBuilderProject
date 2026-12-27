import { AlertTriangle, BookMarked, ScrollText } from 'lucide-react';
import {
  WIKI_CATEGORY_LABELS,
  WIKI_NAMESPACE_LABELS,
  type WikiCategory,
  type WikiNamespace,
} from '@/wiki/schemas';
import { cn } from '@/lib/utils';

export function WikiNamespaceBadge({
  namespace,
  className,
}: {
  namespace: WikiNamespace;
  className?: string;
}) {
  const tone: Record<WikiNamespace, string> = {
    reglas: 'bg-primary-soft text-primary border-primary/35',
    catalogos: 'bg-surface-elevated text-magic border-magic/35',
    lore: 'bg-warning-soft text-elan border-elan/35',
    campana: 'bg-success-soft text-psychic border-psychic/35',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap leading-none',
        tone[namespace],
        className,
      )}
    >
      {namespace === 'campana' ? (
        <BookMarked className="h-2.5 w-2.5" aria-hidden="true" />
      ) : (
        <ScrollText className="h-2.5 w-2.5" aria-hidden="true" />
      )}
      {WIKI_NAMESPACE_LABELS[namespace]}
    </span>
  );
}

export function WikiCategoryBadge({
  category,
  className,
}: {
  category: WikiCategory;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2px] border border-border bg-surface-elevated px-1.5 py-0.5 text-[10px] font-medium text-muted whitespace-nowrap leading-none',
        className,
      )}
    >
      {WIKI_CATEGORY_LABELS[category]}
    </span>
  );
}

export function WikiAuthorFaqBadge({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      title="Incluye aclaración oficial del autor integrada"
      className={cn(
        'inline-flex items-center gap-1 rounded-[2px] border border-warning/45 bg-warning-soft px-1.5 py-0.5 text-[10px] font-semibold text-warning whitespace-nowrap leading-none',
        className,
      )}
    >
      <AlertTriangle className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      <span>{compact ? 'FAQ Autor' : 'Aclaración del Autor'}</span>
    </span>
  );
}
