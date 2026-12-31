import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { openWikiQuickViewFresh } from '@/ui/lib/wikiBridge';

/**
 * Icono discreto de ayuda contextual que abre el artículo correspondiente
 * en `WikiQuickViewDrawer` sin salir de la pestaña ni cerrar el modal activo.
 */
export function WikiHelpButton({
  slug,
  label,
  tone = 'default',
  className,
}: {
  slug: string;
  label: string;
  tone?: 'default' | 'band';
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openWikiQuickViewFresh(slug, label);
      }}
      aria-label={`Ver regla en Wiki: ${label}`}
      title={`Wiki: ${label}`}
      className={cn(
        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
        tone === 'band'
          ? 'text-current/75 hover:text-current hover:bg-white/15'
          : 'text-muted/80 hover:text-primary hover:bg-surface-elevated',
        className,
      )}
    >
      <BookOpen className="h-3 w-3" aria-hidden="true" />
    </button>
  );
}
