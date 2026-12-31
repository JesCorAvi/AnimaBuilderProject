import * as React from 'react';
import { ChevronDown, ChevronRight, Pin, X } from 'lucide-react';
import { loadWikiManifest } from '@/data/wiki/generated/loader';
import { useWikiStore } from '@/store/useWikiStore';
import { openWikiQuickViewFresh } from '@/ui/lib/wikiBridge';
import {
  WIKI_MAX_PINS,
  type WikiArticlePreview,
  type WikiManifest,
} from '@/wiki/schemas';
import { WikiAuthorFaqBadge } from './WikiBadge';

/**
 * Barra compacta de reglas/tablas fijadas (máx. 5) para acceso en 1 clic durante partida.
 * - En WikiView (`mode="wiki"`): abre en la propia Wiki.
 * - En ModoPartidaView (`mode="quick-dialog"`): colapsable, y al hacer clic abre el
 *   `WikiQuickViewDrawer` global (`z-[70]`) con historial interno y botón "Abrir en Wiki completa".
 */
export function WikiPinBar({
  collapsible = false,
  mode = 'wiki',
  onOpenInWiki,
}: {
  collapsible?: boolean;
  mode?: 'wiki' | 'quick-dialog';
  onOpenInWiki: (slug: string, title?: string) => void;
}) {
  const hydrated = useWikiStore((s) => s.hydrated);
  const hydrate = useWikiStore((s) => s.hydrate);
  const pinnedSlugs = useWikiStore((s) => s.pinnedSlugs);
  const removePin = useWikiStore((s) => s.removePin);
  const expanded = useWikiStore((s) => s.pinBarExpanded);
  const setExpanded = useWikiStore((s) => s.setPinBarExpanded);

  const [manifest, setManifest] = React.useState<WikiManifest | null>(null);

  React.useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrated, hydrate]);

  React.useEffect(() => {
    if (pinnedSlugs.length === 0) return;
    let alive = true;
    void loadWikiManifest()
      .then((m) => {
        if (alive) setManifest(m);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [pinnedSlugs.length]);

  if (pinnedSlugs.length === 0) return null;

  const previews: Record<string, WikiArticlePreview> = manifest?.previews ?? {};
  const isOpen = !collapsible || expanded;

  return (
    <div className="rounded-[2px] border border-brass/55 bg-surface-elevated/80 px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-primary cursor-pointer mr-1"
            aria-expanded={expanded}
          >
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <Pin className="h-3 w-3" aria-hidden="true" />
            <span>
              Reglas fijadas ({pinnedSlugs.length}/{WIKI_MAX_PINS})
            </span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-primary mr-1">
            <Pin className="h-3 w-3" aria-hidden="true" />
            <span>
              Fijadas ({pinnedSlugs.length}/{WIKI_MAX_PINS})
            </span>
          </span>
        )}

        {isOpen && (
          <div className="flex flex-wrap items-center gap-1.5">
            {pinnedSlugs.map((slug) => {
              const pv = previews[slug];
              const label = pv?.title ?? slug.replace(/-/g, ' ');
              return (
                <span
                  key={slug}
                  data-book={pv?.bookTheme ?? 'core'}
                  className="inline-flex items-center rounded-[2px] border border-border-strong/70 bg-surface text-xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (mode === 'quick-dialog') openWikiQuickViewFresh(slug, label);
                      else onOpenInWiki(slug, label);
                    }}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 font-medium text-foreground hover:bg-primary-soft/50 cursor-pointer"
                  >
                    <span>{label}</span>
                    {pv?.hasAuthorFaq && (
                      <WikiAuthorFaqBadge compact className="px-1 py-0 text-[9px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removePin(slug)}
                    aria-label={`Desfijar ${label}`}
                    title="Quitar pin"
                    className="px-1 py-0.5 text-muted hover:text-danger hover:bg-danger-soft/60 border-l border-border/60 cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
