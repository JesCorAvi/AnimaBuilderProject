import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { ChevronDown, ChevronRight, ExternalLink, Pin, X } from 'lucide-react';
import { loadWikiArticle, loadWikiManifest } from '@/data/wiki/generated/loader';
import { useWikiStore } from '@/store/useWikiStore';
import {
  WIKI_MAX_PINS,
  type WikiArticle,
  type WikiArticlePreview,
  type WikiManifest,
} from '@/wiki/schemas';
import { Button } from '@/ui/primitives/ui';
import { WikiArticleRenderer } from './WikiArticleRenderer';
import { WikiAuthorFaqBadge } from './WikiBadge';

/**
 * Barra compacta de reglas/tablas fijadas (máx. 5) para acceso en 1 clic durante partida.
 * - En WikiView: siempre visible cuando hay pines.
 * - En ModoPartidaView: colapsable, y al hacer clic abre un diálogo rápido sin perder
 *   los contadores de PV/Zeón/Ki/d100 ni salir del combate.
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
  const quickViewSlug = useWikiStore((s) => s.quickViewSlug);
  const setQuickViewSlug = useWikiStore((s) => s.setQuickViewSlug);
  const favoriteSlugs = useWikiStore((s) => s.favoriteSlugs);
  const togglePin = useWikiStore((s) => s.togglePin);
  const toggleFavorite = useWikiStore((s) => s.toggleFavorite);

  const [manifest, setManifest] = React.useState<WikiManifest | null>(null);
  const [quickArticle, setQuickArticle] = React.useState<WikiArticle | null>(null);

  React.useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrated, hydrate]);

  React.useEffect(() => {
    if (pinnedSlugs.length === 0 && !quickViewSlug) return;
    let alive = true;
    void loadWikiManifest()
      .then((m) => {
        if (alive) setManifest(m);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [pinnedSlugs.length, quickViewSlug]);

  React.useEffect(() => {
    if (!quickViewSlug || mode !== 'quick-dialog') {
      setQuickArticle(null);
      return;
    }
    let alive = true;
    void loadWikiArticle(quickViewSlug)
      .then((art) => {
        if (alive) setQuickArticle(art);
      })
      .catch(() => {
        if (alive) setQuickArticle(null);
      });
    return () => {
      alive = false;
    };
  }, [quickViewSlug, mode]);

  if (pinnedSlugs.length === 0) return null;

  const previews: Record<string, WikiArticlePreview> = manifest?.previews ?? {};
  const isOpen = !collapsible || expanded;

  return (
    <>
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
                        if (mode === 'quick-dialog') setQuickViewSlug(slug);
                        else onOpenInWiki(slug, label);
                      }}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 font-medium text-foreground hover:bg-primary-soft/50 cursor-pointer"
                    >
                      <span>{label}</span>
                      {pv?.hasAuthorFaq && <WikiAuthorFaqBadge compact className="px-1 py-0 text-[9px]" />}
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

      {/* Consulta rápida en partida sin salir del combate */}
      {mode === 'quick-dialog' && (
        <Dialog.Root
          open={Boolean(quickViewSlug)}
          onOpenChange={(open) => {
            if (!open) setQuickViewSlug(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1.5px]" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(94vw,56rem)] max-h-[86dvh] -translate-x-1/2 -translate-y-1/2 flex flex-col rounded-[2px] border border-border-strong bg-surface shadow-2xl focus:outline-none">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-border bg-surface-elevated">
                <Dialog.Title className="font-title text-sm font-semibold text-foreground">
                  {quickArticle?.title ?? 'Regla fijada'}
                </Dialog.Title>
                <div className="flex items-center gap-1.5">
                  {quickViewSlug && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const slug = quickViewSlug;
                        const title = quickArticle?.title;
                        setQuickViewSlug(null);
                        onOpenInWiki(slug, title);
                      }}
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      Abrir en Wiki
                    </Button>
                  )}
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Cerrar vista rápida"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>
              </div>
              <ScrollArea.Root className="flex-1 overflow-hidden">
                <ScrollArea.Viewport className="max-h-[calc(86dvh-3.5rem)] w-full p-4">
                  {quickArticle ? (
                    <WikiArticleRenderer
                      article={quickArticle}
                      previews={previews}
                      isPinned={pinnedSlugs.includes(quickArticle.slug)}
                      isFavorite={favoriteSlugs.includes(quickArticle.slug)}
                      onTogglePin={() => togglePin(quickArticle.slug)}
                      onToggleFavorite={() => toggleFavorite(quickArticle.slug)}
                      onNavigate={(nextSlug) => setQuickViewSlug(nextSlug)}
                      compact
                    />
                  ) : (
                    <p className="text-xs text-muted py-6 text-center">Cargando regla…</p>
                  )}
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 p-0.5 select-none touch-none">
                  <ScrollArea.Thumb className="flex-1 rounded-full bg-border-strong/70" />
                </ScrollArea.Scrollbar>
              </ScrollArea.Root>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}
