import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import type { WikiArticlePreview } from '@/wiki/schemas';
import { WikiAuthorFaqBadge, WikiCategoryBadge, WikiNamespaceBadge } from './WikiBadge';

/**
 * Enlace interno tipo Wikipedia (`[[slug|Etiqueta]]`) con previsualización instantánea
 * en hover / foco usando Radix Popover, sin sacar al lector del artículo actual.
 */
export function WikiLinkPopover({
  slug,
  label,
  preview,
  onNavigate,
}: {
  slug: string;
  label: string;
  preview?: WikiArticlePreview;
  onNavigate: (slug: string, title?: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleOpen = () => {
    if (!preview) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(true), 140);
  };

  const scheduleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(false), 120);
  };

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!preview) {
    return (
      <button
        type="button"
        onClick={() => onNavigate(slug, label)}
        className="text-primary underline decoration-primary/50 decoration-dotted underline-offset-2 hover:decoration-solid cursor-pointer"
      >
        {label}
      </button>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onNavigate(slug, preview.title);
          }}
          onMouseEnter={scheduleOpen}
          onMouseLeave={scheduleClose}
          onFocus={() => setOpen(true)}
          onBlur={scheduleClose}
          className="inline text-primary font-medium underline decoration-primary/55 underline-offset-2 hover:bg-primary-soft/50 hover:decoration-solid rounded-[1px] px-0.5 -mx-0.5 transition-colors cursor-pointer"
        >
          {label}
        </button>
      </Popover.Anchor>

      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          align="start"
          collisionPadding={12}
          onMouseEnter={scheduleOpen}
          onMouseLeave={scheduleClose}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="z-50 w-72 sm:w-80 rounded-[2px] border border-border-strong bg-surface p-3 shadow-lg text-foreground"
          data-book={preview.bookTheme}
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2 border-b border-border/70 pb-1.5">
              <div className="min-w-0">
                <div className="font-title text-[13.5px] font-semibold text-primary leading-tight">
                  {preview.title}
                </div>
                <div className="text-[10px] text-muted mt-0.5">
                  {preview.primaryBook}, pp. {preview.primaryPages}
                </div>
              </div>
              <WikiNamespaceBadge namespace={preview.namespace} />
            </div>

            <p className="font-display text-[13px] leading-snug text-foreground/95">
              {preview.tldr}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border/50">
              <div className="flex flex-wrap items-center gap-1">
                <WikiCategoryBadge category={preview.category} />
                {preview.hasAuthorFaq && <WikiAuthorFaqBadge compact />}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigate(slug, preview.title);
                }}
                className="text-[10.5px] font-semibold text-primary hover:underline cursor-pointer"
              >
                Abrir artículo →
              </button>
            </div>
          </div>
          <Popover.Arrow className="fill-border-strong" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
