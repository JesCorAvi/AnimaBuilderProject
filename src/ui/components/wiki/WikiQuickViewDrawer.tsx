import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { ArrowLeft, ExternalLink, Library, X } from 'lucide-react';
import { loadWikiArticle, loadWikiManifest } from '@/data/wiki/generated/loader';
import { useCharacterStore } from '@/store/useCharacterStore';
import { useWikiStore } from '@/store/useWikiStore';
import type { WikiArticle, WikiArticlePreview, WikiManifest } from '@/wiki/schemas';
import { Button } from '@/ui/primitives/ui';
import { WikiArticleRenderer } from './WikiArticleRenderer';

/**
 * Drawer lateral derecho de consulta rápida de la Wiki (`z-[70]`).
 * Comparte la pila Radix Dialog con `ModalDialog` (`z-50`) y `GlobalSearchDialog` (`z-[60]`)
 * para evitar conflictos de Top Layer: pulsar `Esc` solo cierra este panel superior
 * sin cerrar el modal ni perder el estado de edición de debajo.
 */
export function WikiQuickViewDrawer() {
  const activeTab = useCharacterStore((s) => s.activeTab);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const openBestiaryEntry = useCharacterStore((s) => s.openBestiaryEntry);

  const hydrated = useWikiStore((s) => s.hydrated);
  const hydrate = useWikiStore((s) => s.hydrate);
  const quickViewSlug = useWikiStore((s) => s.quickViewSlug);
  const quickViewStack = useWikiStore((s) => s.quickViewStack);
  const openQuickView = useWikiStore((s) => s.openQuickView);
  const quickViewBack = useWikiStore((s) => s.quickViewBack);
  const closeQuickView = useWikiStore((s) => s.closeQuickView);
  const openArticle = useWikiStore((s) => s.openArticle);
  const updateQuickViewTitle = useWikiStore((s) => s.updateQuickViewTitle);
  const pinnedSlugs = useWikiStore((s) => s.pinnedSlugs);
  const favoriteSlugs = useWikiStore((s) => s.favoriteSlugs);
  const togglePin = useWikiStore((s) => s.togglePin);
  const toggleFavorite = useWikiStore((s) => s.toggleFavorite);

  const [manifest, setManifest] = React.useState<WikiManifest | null>(null);
  const [article, setArticle] = React.useState<WikiArticle | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [pinNotice, setPinNotice] = React.useState<string | null>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!quickViewSlug) return;
    if (!hydrated) void hydrate();
  }, [quickViewSlug, hydrated, hydrate]);

  React.useEffect(() => {
    if (!quickViewSlug || manifest) return;
    let alive = true;
    void loadWikiManifest()
      .then((m) => {
        if (alive) setManifest(m);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [quickViewSlug, manifest]);

  React.useEffect(() => {
    if (!quickViewSlug) {
      setArticle(null);
      return;
    }
    let alive = true;
    setLoading(true);
    void loadWikiArticle(quickViewSlug)
      .then((art) => {
        if (!alive) return;
        setArticle(art);
        if (art) updateQuickViewTitle(art.slug, art.title);
      })
      .catch(() => {
        if (alive) setArticle(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    viewportRef.current?.scrollTo({ top: 0 });
    return () => {
      alive = false;
    };
  }, [quickViewSlug, updateQuickViewTitle]);

  const previews: Record<string, WikiArticlePreview> = manifest?.previews ?? {};
  const canGoBack = quickViewStack.length > 1;
  const prevEntry = canGoBack ? quickViewStack[quickViewStack.length - 2] : null;
  const displayTitle =
    article?.title ??
    (quickViewSlug ? (previews[quickViewSlug]?.title ?? quickViewSlug.replace(/-/g, ' ')) : 'Wiki');

  const handleTogglePin = (slug: string) => {
    const res = togglePin(slug);
    if (res.limitReached) {
      setPinNotice('Máximo 5 reglas fijadas. Desfija una para añadir otra.');
      setTimeout(() => setPinNotice(null), 3200);
    } else {
      setPinNotice(null);
    }
  };

  const handleOpenFullWiki = () => {
    if (!quickViewSlug) return;
    const slug = quickViewSlug;
    const title = article?.title ?? previews[slug]?.title;
    const charStore = useCharacterStore.getState();
    charStore.setWizardOpen(false);
    charStore.setDisclaimerOpen(false);
    charStore.setAuthDialogOpen(false);
    charStore.setShareDialogCharacterId(null);
    openArticle(slug, title);
    closeQuickView();
    if (activeTab !== 'wiki') {
      setActiveTab('wiki');
    }
  };

  const handleOpenCatalog = (catalogType: string, target: string) => {
    if (catalogType === 'creature' || catalogType === 'bestiary') {
      closeQuickView();
      openBestiaryEntry(target);
      return;
    }
    handleOpenFullWiki();
  };

  return (
    <Dialog.Root
      open={Boolean(quickViewSlug)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-[1px]" />
        <Dialog.Content
          aria-describedby={undefined}
          data-slot="wiki-quickview-drawer"
          className="fixed inset-y-0 right-0 z-[70] w-[min(100vw,46rem)] flex flex-col border-l border-border-strong bg-surface shadow-2xl text-foreground focus:outline-none"
        >
          {/* Cabecera fija del Drawer */}
          <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-border-strong/70 bg-surface-elevated">
            <div className="flex items-center gap-2 min-w-0">
              {canGoBack ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={quickViewBack}
                  className="h-7 px-2 text-xs shrink-0"
                  title={prevEntry ? `Volver a ${prevEntry.title}` : 'Volver atrás'}
                  aria-label={prevEntry ? `Volver a ${prevEntry.title}` : 'Volver atrás'}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Atrás</span>
                </Button>
              ) : (
                <Library className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              )}
              <Dialog.Title className="font-title text-sm font-semibold text-primary truncate">
                {displayTitle}
              </Dialog.Title>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {quickViewSlug && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 px-2 text-[11px]"
                  onClick={handleOpenFullWiki}
                >
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Abrir en Wiki completa</span>
                  <span className="sm:hidden">Wiki</span>
                </Button>
              )}
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Cerrar consulta rápida"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {canGoBack && prevEntry && (
            <div className="shrink-0 px-3.5 py-1 border-b border-border/60 bg-surface-muted/50 text-[10.5px] text-muted truncate">
              Historial: {quickViewStack.map((item) => item.title).join(' › ')}
            </div>
          )}

          {pinNotice && (
            <div
              role="status"
              className="shrink-0 px-3.5 py-1.5 border-b border-warning/40 bg-warning-soft text-[11px] text-warning"
            >
              {pinNotice}
            </div>
          )}

          <ScrollArea.Root className="flex-1 overflow-hidden">
            <ScrollArea.Viewport
              ref={viewportRef}
              className="h-full max-h-[calc(100dvh-3.5rem)] w-full p-4"
            >
              {loading && !article ? (
                <div className="py-10 text-center text-xs text-muted" aria-busy="true">
                  Cargando artículo de la Wiki…
                </div>
              ) : article ? (
                <WikiArticleRenderer
                  article={article}
                  previews={previews}
                  isPinned={pinnedSlugs.includes(article.slug)}
                  isFavorite={favoriteSlugs.includes(article.slug)}
                  pinLimitReached={pinnedSlugs.length >= 5 && !pinnedSlugs.includes(article.slug)}
                  onTogglePin={() => handleTogglePin(article.slug)}
                  onToggleFavorite={() => toggleFavorite(article.slug)}
                  onNavigate={(nextSlug, nextTitle) => openQuickView(nextSlug, nextTitle)}
                  onOpenCatalog={handleOpenCatalog}
                  compact
                />
              ) : (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-muted">
                    No se encontró el artículo «{quickViewSlug}».
                  </p>
                </div>
              )}
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar
              orientation="vertical"
              className="flex w-2 p-0.5 select-none touch-none"
            >
              <ScrollArea.Thumb className="flex-1 rounded-full bg-border-strong/70" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
