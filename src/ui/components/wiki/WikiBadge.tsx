import { AlertTriangle, BookMarked, ScrollText, Shield } from 'lucide-react';
import {
  WIKI_CATEGORY_LABELS,
  WIKI_COVERAGE_LABELS,
  WIKI_NAMESPACE_LABELS,
  type WikiCategory,
  type WikiCoverage,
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

export function WikiStatblockBadge({
  compact = false,
  origin = 'oficial',
  className,
}: {
  compact?: boolean;
  origin?: 'oficial' | 'fanmade';
  className?: string;
}) {
  const isFan = origin === 'fanmade';
  return (
    <span
      title={
        isFan
          ? 'Incluye Anexo estadístico: conversión fan-made (no oficial)'
          : 'Incluye Anexo: Ficha de Combate oficial (exportable a .xlsm)'
      }
      className={cn(
        'inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap leading-none',
        isFan
          ? 'border-warning/55 bg-warning-soft text-warning'
          : 'border-brass/55 bg-surface-elevated text-primary',
        className,
      )}
    >
      <Shield className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      <span>
        {isFan
          ? compact
            ? 'Ficha (Fan)'
            : 'Conversión fan-made · no oficial'
          : compact
            ? 'Ficha'
            : 'Ficha disponible'}
      </span>
    </span>
  );
}

export function WikiCoverageBadge({
  coverage,
  className,
}: {
  coverage: WikiCoverage;
  className?: string;
}) {
  const tone: Record<WikiCoverage, string> = {
    completo: 'border-success/40 bg-success-soft text-success',
    breve: 'border-border-strong/50 bg-surface-elevated text-foreground',
    mencion: 'border-border bg-surface text-muted',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap leading-none',
        tone[coverage],
        className,
      )}
    >
      {WIKI_COVERAGE_LABELS[coverage]}
    </span>
  );
}
