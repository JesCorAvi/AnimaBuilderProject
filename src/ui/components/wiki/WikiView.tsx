import * as React from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Library,
  Lock,
  Search,
  Shield,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { loadWikiArticle, loadWikiManifest } from '@/data/wiki/generated/loader';
import { useCharacterStore } from '@/store/useCharacterStore';
import { useWikiStore } from '@/store/useWikiStore';
import {
  WIKI_CATEGORY_LABELS,
  WIKI_NAMESPACE_LABELS,
  type WikiArticle,
  type WikiCategory,
  type WikiManifest,
  type WikiNamespace,
} from '@/wiki/schemas';
import { normalizeWikiText } from '@/wiki/aliases';
import { AnimaPlate, AnimaSheetHeader } from '@/ui/primitives/AnimaOrnament';
import { BreadcrumbBar, type BreadcrumbItem } from '@/ui/primitives/Breadcrumb';
import { Button } from '@/ui/primitives/ui';
import { WikiArticleRenderer } from './WikiArticleRenderer';
import {
  WikiAuthorFaqBadge,
  WikiCategoryBadge,
  WikiCoverageBadge,
  WikiNamespaceBadge,
  WikiStatblockBadge,
} from './WikiBadge';
import { WIKI_TOTAL_CATALOG_ENTRIES, WikiCatalogsExplorer } from './WikiCatalogsExplorer';
import { WikiAskDialog } from './WikiAskDialog';
import { WikiPinBar } from './WikiPinBar';

const PAGE_SIZE = 48;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const NAMESPACE_TABS: Array<{ id: 'todo' | WikiNamespace; label: string }> = [
  { id: 'todo', label: 'Todo' },
  { id: 'reglas', label: 'Reglas' },
  { id: 'lore', label: 'Lore' },
  { id: 'catalogos', label: 'Catálogos' },
  { id: 'campana', label: 'Campaña' },
];

export function WikiView({
  onOpenSearch,
}: {
  onOpenSearch: () => void;
}) {
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const appNavDepth = useCharacterStore((s) => s.navDepth);
  const appNavMaxDepth = useCharacterStore((s) => s.navMaxDepth);
  const appNavBackLabel = useCharacterStore((s) => s.navBackLabel);
  const appGoBack = useCharacterStore((s) => s.goBack);
  const appGoForward = useCharacterStore((s) => s.goForward);
  const authUser = useCharacterStore((s) => s.authUser);

  const hydrated = useWikiStore((s) => s.hydrated);
  const hydrate = useWikiStore((s) => s.hydrate);
  const activeSlug = useWikiStore((s) => s.activeSlug);
  const openSlugs = useWikiStore((s) => s.openSlugs);
  const pinnedSlugs = useWikiStore((s) => s.pinnedSlugs);
  const favoriteSlugs = useWikiStore((s) => s.favoriteSlugs);
  const history = useWikiStore((s) => s.history);
  const scopeFilter = useWikiStore((s) => s.scopeFilter);
  const categoryFilter = useWikiStore((s) => s.categoryFilter);
  const navStack = useWikiStore((s) => s.navStack);
  const navIndex = useWikiStore((s) => s.navIndex);

  const openArticle = useWikiStore((s) => s.openArticle);
  const goToIndex = useWikiStore((s) => s.goToIndex);
  const updateNavTitle = useWikiStore((s) => s.updateNavTitle);
  const seedNavEntry = useWikiStore((s) => s.seedNavEntry);
  const closeTab = useWikiStore((s) => s.closeTab);
  const setActiveSlug = useWikiStore((s) => s.setActiveSlug);
  const togglePin = useWikiStore((s) => s.togglePin);
  const toggleFavorite = useWikiStore((s) => s.toggleFavorite);

  const [manifest, setManifest] = React.useState<WikiManifest | null>(null);
  const [manifestError, setManifestError] = React.useState<string | null>(null);
  const [activeArticle, setActiveArticle] = React.useState<WikiArticle | null>(null);
  const [articleLoading, setArticleLoading] = React.useState(false);
  const [pinNotice, setPinNotice] = React.useState<string | null>(null);
  const [letterFilter, setLetterFilter] = React.useState<string | null>(null);
  const [onlyWithStatblock, setOnlyWithStatblock] = React.useState(false);
  const [onlyOfficialStatblocks, setOnlyOfficialStatblocks] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [askDialogOpen, setAskDialogOpen] = React.useState(false);

  React.useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrated, hydrate]);

  // Sembrar deep-link si se montó Wiki directamente sin pasar por seedNavEntry del store principal
  React.useEffect(() => {
    if (typeof window === 'undefined' || navStack.length > 0) return;
    const params = new URLSearchParams(window.location.search);
    const articleParam = params.get('article')?.trim();
    if (articleParam && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(articleParam)) {
      seedNavEntry({ slug: articleParam, title: articleParam, scope: 'todo', category: 'todas' });
    } else {
      seedNavEntry({ slug: null, title: 'Índice', scope: scopeFilter, category: categoryFilter });
    }
  }, [navStack.length, seedNavEntry, scopeFilter, categoryFilter]);

  React.useEffect(() => {
    let alive = true;
    void loadWikiManifest()
      .then((m) => {
        if (alive) {
          setManifest(m);
          setManifestError(null);
        }
      })
      .catch((err: unknown) => {
        if (alive) {
          setManifestError(err instanceof Error ? err.message : 'No se pudo cargar el índice de la Wiki.');
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  React.useEffect(() => {
    if (!activeSlug) {
      setActiveArticle(null);
      return;
    }
    let alive = true;
    setArticleLoading(true);
    void loadWikiArticle(activeSlug)
      .then((art) => {
        if (alive) {
          setActiveArticle(art);
          if (art) updateNavTitle(art.slug, art.title);
        }
      })
      .catch(() => {
        if (alive) setActiveArticle(null);
      })
      .finally(() => {
        if (alive) setArticleLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeSlug, updateNavTitle]);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    if (activeArticle && activeSlug === activeArticle.slug) {
      document.title = `${activeArticle.title} · Wiki — Anima: Beyond Fantasy`;
    } else if (!activeSlug) {
      document.title = 'Wiki Enciclopédica — Anima: Beyond Fantasy';
    }
  }, [activeArticle, activeSlug]);

  const handleNavigate = (slug: string, title?: string) => {
    openArticle(slug, title);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePin = (slug: string) => {
    const res = togglePin(slug);
    if (res.limitReached) {
      setPinNotice('Has alcanzado el máximo de 5 reglas fijadas. Quita una para fijar otra.');
      setTimeout(() => setPinNotice(null), 3500);
    } else {
      setPinNotice(null);
    }
  };

  const handleOpenCatalog = (catalogType: string, target?: string) => {
    if (catalogType === 'creature' || catalogType === 'bestiary') {
      if (target) {
        useCharacterStore.getState().openBestiaryEntry(target);
      } else {
        setActiveTab('bestiario');
      }
      return;
    }
    onOpenSearch();
  };

  const namespacePreviews = React.useMemo(() => {
    if (!manifest || scopeFilter === 'catalogos') return [];
    return Object.values(manifest.previews).filter((p) =>
      scopeFilter === 'todo' ? true : p.namespace === scopeFilter,
    );
  }, [manifest, scopeFilter]);

  const scopedBasePreviews = React.useMemo(() => {
    return namespacePreviews.filter((p) =>
      categoryFilter === 'todas'
        ? true
        : categoryFilter === 'faq'
          ? p.category === 'faq' || p.hasAuthorFaq
          : p.category === categoryFilter,
    );
  }, [namespacePreviews, categoryFilter]);

  const anyStatblockInScope = React.useMemo(
    () => scopedBasePreviews.some((p) => p.hasStatblock),
    [scopedBasePreviews],
  );
  const anyFanmadeStatblockInScope = React.useMemo(
    () => scopedBasePreviews.some((p) => p.hasStatblock && p.statblockOrigin === 'fanmade'),
    [scopedBasePreviews],
  );

  const availableLetters = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of scopedBasePreviews) {
      if (onlyWithStatblock && !p.hasStatblock) continue;
      if (onlyWithStatblock && onlyOfficialStatblocks && p.statblockOrigin === 'fanmade') continue;
      const first = normalizeWikiText(p.title).charAt(0).toUpperCase();
      if (first >= 'A' && first <= 'Z') set.add(first);
    }
    return set;
  }, [scopedBasePreviews, onlyWithStatblock, onlyOfficialStatblocks]);

  const filteredPreviews = React.useMemo(() => {
    return scopedBasePreviews
      .filter((p) => (onlyWithStatblock ? Boolean(p.hasStatblock) : true))
      .filter((p) =>
        onlyWithStatblock && onlyOfficialStatblocks ? p.statblockOrigin !== 'fanmade' : true,
      )
      .filter((p) => {
        if (!letterFilter) return true;
        return normalizeWikiText(p.title).charAt(0).toUpperCase() === letterFilter;
      })
      .sort((a, b) => b.priority - a.priority || a.title.localeCompare(b.title, 'es'));
  }, [scopedBasePreviews, onlyWithStatblock, onlyOfficialStatblocks, letterFilter]);

  React.useEffect(() => {
    setPage(1);
  }, [scopeFilter, categoryFilter, letterFilter, onlyWithStatblock, onlyOfficialStatblocks]);

  const totalPages = Math.max(1, Math.ceil(filteredPreviews.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPreviews = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPreviews.slice(start, start + PAGE_SIZE);
  }, [filteredPreviews, safePage]);

  const recentArticles = React.useMemo(
    () => history.filter((h) => h.kind === 'article').slice(0, 6),
    [history],
  );

  const activeCategories = React.useMemo(() => {
    if (!manifest || scopeFilter === 'catalogos') {
      return [] as Array<{ id: WikiCategory; count: number }>;
    }
    const counts = new Map<WikiCategory, number>();
    let faqWithEmbedded = 0;
    for (const p of namespacePreviews) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
      if (p.category === 'faq' || p.hasAuthorFaq) {
        faqWithEmbedded += 1;
      }
    }
    if (faqWithEmbedded > 0) {
      counts.set('faq', faqWithEmbedded);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id, 'es'));
  }, [manifest, scopeFilter, namespacePreviews]);

  const activePreview = activeSlug && manifest ? manifest.previews[activeSlug] : null;

  const breadcrumbItems = React.useMemo<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [
      { label: 'Inicio', href: '/', onSelect: () => setActiveTab('dashboard') },
      {
        label: 'Wiki',
        href: '/?view=wiki',
        onSelect: () => goToIndex('todo', 'todas', 'Índice'),
      },
    ];

    if (activeSlug) {
      const ns = activeArticle?.namespace ?? activePreview?.namespace;
      const cat = activeArticle?.category ?? activePreview?.category;
      const title = activeArticle?.title ?? activePreview?.title ?? activeSlug;
      if (ns) {
        items.push({
          label: WIKI_NAMESPACE_LABELS[ns],
          href: '/?view=wiki',
          onSelect: () => goToIndex(ns, 'todas', WIKI_NAMESPACE_LABELS[ns]),
        });
      }
      if (cat && cat !== 'campana') {
        items.push({
          label: WIKI_CATEGORY_LABELS[cat],
          href: '/?view=wiki',
          onSelect: () => goToIndex(ns ?? 'todo', cat, WIKI_CATEGORY_LABELS[cat]),
        });
      }
      items.push({ label: title, href: `/?view=wiki&article=${activeSlug}` });
    } else {
      if (scopeFilter !== 'todo') {
        const nsLabel =
          scopeFilter === 'catalogos' ? 'Catálogos' : WIKI_NAMESPACE_LABELS[scopeFilter];
        items.push({
          label: nsLabel,
          href: '/?view=wiki',
          onSelect: () => goToIndex(scopeFilter, 'todas', nsLabel),
        });
      }
      if (scopeFilter !== 'catalogos' && categoryFilter !== 'todas') {
        const catLabel =
          WIKI_CATEGORY_LABELS[categoryFilter as WikiCategory] ?? categoryFilter;
        items.push({ label: catLabel, href: '/?view=wiki' });
      }
    }
    return items;
  }, [activeSlug, activeArticle, activePreview, scopeFilter, categoryFilter, setActiveTab, goToIndex]);

  const prevWikiEntry = navIndex > 0 ? navStack[navIndex - 1] : null;
  const nextWikiEntry = navIndex >= 0 && navIndex < navStack.length - 1 ? navStack[navIndex + 1] : null;
  const canGoBackWiki = Boolean(prevWikiEntry || activeSlug || appNavDepth > 0);
  const backLabelWiki = prevWikiEntry
    ? `Volver a ${prevWikiEntry.slug ? (manifest?.previews[prevWikiEntry.slug]?.title ?? prevWikiEntry.title) : prevWikiEntry.title}`
    : activeSlug
      ? 'Volver al índice de la Wiki'
      : appNavBackLabel
        ? `Volver a ${appNavBackLabel}`
        : 'Volver atrás';
  const canGoForwardWiki = Boolean(nextWikiEntry || appNavDepth < appNavMaxDepth);
  const forwardLabelWiki = nextWikiEntry
    ? `Ir adelante a ${nextWikiEntry.slug ? (manifest?.previews[nextWikiEntry.slug]?.title ?? nextWikiEntry.title) : nextWikiEntry.title}`
    : 'Ir adelante';

  const handleBackClick = () => {
    if (prevWikiEntry && appNavDepth > 0) {
      appGoBack();
      return;
    }
    if (prevWikiEntry) {
      useWikiStore.getState().stepNav(-1);
      return;
    }
    // Deep-link safety: desde un artículo aterrizado directamente, volver al índice sin salir de la app
    if (activeSlug) {
      goToIndex('todo', 'todas', 'Índice');
      return;
    }
    appGoBack();
  };

  const handleForwardClick = () => {
    if (appNavDepth < appNavMaxDepth) {
      appGoForward();
      return;
    }
    useWikiStore.getState().stepNav(1);
  };

  return (
    <div className="space-y-3" data-book={activeArticle?.bookTheme ?? 'core'}>
      <AnimaSheetHeader
        sheetTitle="Wiki Enciclopédica"
        book={activeArticle?.bookTheme ?? 'core'}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAskDialogOpen(true)}
              title={
                authUser
                  ? 'Hacer una pregunta cerrada al canon de la Wiki'
                  : 'Requiere iniciar sesión para usar el asistente IA'
              }
            >
              <Sparkles className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              <span>Preguntar a la Wiki</span>
              {!authUser && <Lock className="h-3 w-3 text-muted" aria-hidden="true" />}
            </Button>
            <Button size="sm" variant="outline" onClick={onOpenSearch}>
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buscar en Wiki y Catálogos</span>
              <kbd className="hidden sm:inline text-[9.5px] font-mono text-muted border border-border rounded-[2px] px-1">
                Ctrl+K
              </kbd>
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          {activeSlug ? (
            <span className="font-title text-[1.08rem] font-semibold tracking-[0.04em] text-primary inline-flex items-center gap-2">
              <Library className="h-4 w-4 text-primary" aria-hidden="true" />
              Wiki Enciclopédica
            </span>
          ) : (
            <h1 className="font-title text-[1.08rem] font-semibold tracking-[0.04em] text-primary inline-flex items-center gap-2">
              <Library className="h-4 w-4 text-primary" aria-hidden="true" />
              Wiki Enciclopédica
            </h1>
          )}
          <span className="text-xs text-muted">
            {manifest
              ? `${manifest.totalArticles} artículos · Reglas, FAQs del autor y Lore · 100 % offline`
              : 'Cargando enciclopedia…'}
          </span>
        </div>
      </AnimaSheetHeader>

      <BreadcrumbBar
        items={breadcrumbItems}
        showHistoryControls
        canGoBack={canGoBackWiki}
        backLabel={backLabelWiki}
        onBack={handleBackClick}
        canGoForward={canGoForwardWiki}
        forwardLabel={forwardLabelWiki}
        onForward={handleForwardClick}
      />

      {pinNotice && (
        <div
          role="status"
          className="rounded-[2px] border border-warning/50 bg-warning-soft px-3 py-1.5 text-xs text-warning flex items-center gap-2"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{pinNotice}</span>
        </div>
      )}

      {/* Barra de reglas fijadas */}
      <WikiPinBar mode="wiki" onOpenInWiki={handleNavigate} />

      {/* Pestañas de artículos abiertos (Radix Tabs) */}
      {openSlugs.length > 0 && manifest && (
        <Tabs.Root
          value={activeSlug ?? '__index__'}
          onValueChange={(val) => {
            if (val === '__index__') {
              goToIndex(scopeFilter, categoryFilter, 'Índice');
            } else {
              setActiveSlug(val, manifest.previews[val]?.title);
            }
          }}
        >
          <Tabs.List
            aria-label="Artículos abiertos"
            className="flex items-end gap-0.5 overflow-x-auto border-b border-border-strong/60 pb-0"
          >
            <Tabs.Trigger
              value="__index__"
              className="px-3 py-1.5 text-xs font-medium whitespace-nowrap rounded-t-[2px] border border-b-0 border-transparent text-muted hover:text-foreground data-[state=active]:border-border-strong data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Índice
            </Tabs.Trigger>
            {openSlugs.map((slug) => {
              const pv = manifest.previews[slug];
              return (
                <div
                  key={slug}
                  className="inline-flex items-center rounded-t-[2px] border border-b-0 border-transparent data-[active=true]:border-border-strong data-[active=true]:bg-surface"
                  data-active={activeSlug === slug ? 'true' : 'false'}
                >
                  <Tabs.Trigger
                    value={slug}
                    className="pl-2.5 pr-1 py-1.5 text-xs font-medium whitespace-nowrap text-muted hover:text-foreground data-[state=active]:text-foreground data-[state=active]:font-semibold cursor-pointer max-w-48 truncate"
                  >
                    {pv?.title ?? slug}
                  </Tabs.Trigger>
                  <button
                    type="button"
                    onClick={() => closeTab(slug)}
                    aria-label={`Cerrar pestaña ${pv?.title ?? slug}`}
                    className="pr-1.5 pl-0.5 py-1.5 text-muted hover:text-danger cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </Tabs.List>
        </Tabs.Root>
      )}

      {manifestError ? (
        <AnimaPlate title="Error de índice" headerVariant="rule">
          <div className="p-4 text-sm text-danger">{manifestError}</div>
        </AnimaPlate>
      ) : activeSlug ? (
        <AnimaPlate book={activeArticle?.bookTheme ?? 'core'} className="p-4 sm:p-6">
          {articleLoading ? (
            <div className="space-y-3 py-4" aria-busy="true">
              <div className="h-7 w-64 rounded-[2px] bg-surface-elevated" />
              <div className="h-24 rounded-[2px] bg-surface-elevated" />
              <div className="h-44 rounded-[2px] bg-surface-elevated" />
            </div>
          ) : activeArticle && manifest ? (
            <WikiArticleRenderer
              article={activeArticle}
              previews={manifest.previews}
              isPinned={pinnedSlugs.includes(activeArticle.slug)}
              isFavorite={favoriteSlugs.includes(activeArticle.slug)}
              pinLimitReached={pinnedSlugs.length >= 5 && !pinnedSlugs.includes(activeArticle.slug)}
              onTogglePin={() => handleTogglePin(activeArticle.slug)}
              onToggleFavorite={() => toggleFavorite(activeArticle.slug)}
              onNavigate={handleNavigate}
              onOpenCatalog={handleOpenCatalog}
            />
          ) : (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-muted">No se encontró el artículo «{activeSlug}».</p>
              <Button size="sm" variant="outline" onClick={() => setActiveSlug(null)}>
                Volver al índice
              </Button>
            </div>
          )}
        </AnimaPlate>
      ) : (
        /* Portada / Índice de la Wiki */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Columna principal: filtros + listado de artículos */}
          <div className="lg:col-span-8 space-y-3">
            {/* Filtro de ámbito */}
            <div className="anima-plate p-3 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {NAMESPACE_TABS.map((ns) => (
                  <button
                    key={ns.id}
                    type="button"
                    title={
                      ns.id === 'catalogos'
                        ? '14 catálogos vivos de referencia (incluye razas, categorías, artes marciales, Ars Magnus, Elan, Sheele e invocaciones)'
                        : undefined
                    }
                    onClick={() => {
                      goToIndex(ns.id, 'todas', ns.label);
                      setLetterFilter(null);
                      setOnlyWithStatblock(false);
                      setOnlyOfficialStatblocks(false);
                    }}
                    className={`h-7 px-3 rounded-[2px] border text-xs font-medium cursor-pointer transition-colors ${
                      scopeFilter === ns.id
                        ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                        : 'border-border-strong/70 bg-surface text-muted hover:text-foreground hover:bg-surface-elevated'
                    }`}
                  >
                    {ns.label}
                    {manifest && (
                      <span className="ml-1.5 text-[10px] opacity-80 tabular-nums">
                        {ns.id === 'todo'
                          ? manifest.totalArticles
                          : ns.id === 'catalogos'
                            ? WIKI_TOTAL_CATALOG_ENTRIES
                            : manifest.countsByNamespace[ns.id]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {scopeFilter !== 'catalogos' && (activeCategories.length > 0 || anyStatblockInScope) && (
                <>
                  <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible items-center gap-1 pb-1 sm:pb-0 -mx-0.5 px-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        goToIndex(scopeFilter, 'todas', scopeFilter === 'todo' ? 'Índice' : undefined);
                        setLetterFilter(null);
                      }}
                      className={`px-2 py-0.5 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                        categoryFilter === 'todas'
                          ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                          : 'border-border bg-surface text-muted hover:text-foreground'
                      }`}
                    >
                      Todas
                    </button>
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          goToIndex(scopeFilter, cat.id, WIKI_CATEGORY_LABELS[cat.id]);
                          setLetterFilter(null);
                        }}
                        className={`px-2 py-0.5 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === cat.id
                            ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                            : 'border-border bg-surface text-muted hover:text-foreground'
                        }`}
                      >
                        {WIKI_CATEGORY_LABELS[cat.id]}{' '}
                        <span className="opacity-70 tabular-nums">{cat.count}</span>
                      </button>
                    ))}
                    {(anyStatblockInScope || categoryFilter === 'personajes') && (
                      <div className="sm:ml-auto inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setOnlyWithStatblock((v) => !v)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                            onlyWithStatblock
                              ? 'border-brass bg-surface-elevated text-primary font-semibold'
                              : 'border-border bg-surface text-muted hover:text-foreground'
                          }`}
                        >
                          <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Con ficha</span>
                        </button>
                        {onlyWithStatblock && anyFanmadeStatblockInScope && (
                          <button
                            type="button"
                            onClick={() => setOnlyOfficialStatblocks((v) => !v)}
                            className={`px-2 py-0.5 rounded-[2px] border text-[11px] cursor-pointer ${
                              onlyOfficialStatblocks
                                ? 'border-primary/60 bg-primary-soft text-primary font-semibold'
                                : 'border-border bg-surface text-muted hover:text-foreground'
                            }`}
                          >
                            {onlyOfficialStatblocks ? 'Solo oficiales' : 'Incl. Fan-Made'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Navegación alfabética A–Z para categorías extensas */}
                  {(scopedBasePreviews.length > 24 || categoryFilter === 'personajes') && (
                    <div className="flex flex-wrap items-center gap-0.5 pt-1.5 border-t border-border/60">
                      <button
                        type="button"
                        onClick={() => setLetterFilter(null)}
                        className={`px-1.5 py-0.5 rounded-[2px] text-[10.5px] cursor-pointer ${
                          letterFilter === null
                            ? 'bg-primary-soft text-primary font-semibold'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        Todas
                      </button>
                      {ALPHABET.map((letter) => {
                        const enabled = availableLetters.has(letter);
                        return (
                          <button
                            key={letter}
                            type="button"
                            disabled={!enabled}
                            onClick={() => setLetterFilter(letter)}
                            className={`w-5.5 py-0.5 rounded-[2px] text-[10.5px] font-mono text-center ${
                              letterFilter === letter
                                ? 'bg-primary-solid text-primary-foreground font-semibold cursor-pointer'
                                : enabled
                                  ? 'text-foreground hover:bg-surface-elevated cursor-pointer'
                                  : 'text-muted/35 cursor-not-allowed'
                            }`}
                          >
                            {letter}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Contenido según ámbito */}
            {scopeFilter === 'catalogos' ? (
              <WikiCatalogsExplorer />
            ) : filteredPreviews.length === 0 ? (
              <AnimaPlate title={scopeFilter === 'campana' ? 'Espacio de Campaña' : 'Sin artículos'} headerVariant="rule">
                <div className="p-6 text-center space-y-2">
                  <BookMarked className="h-7 w-7 text-muted mx-auto opacity-70" aria-hidden="true" />
                  <p className="font-display text-sm text-foreground">
                    {scopeFilter === 'campana'
                      ? 'El namespace Campaña está listo y aislado del canon oficial.'
                      : 'No hay artículos publicados todavía en este filtro.'}
                  </p>
                  <p className="text-xs text-muted max-w-md mx-auto">
                    {scopeFilter === 'campana'
                      ? 'Añade archivos Markdown en src/content/wiki/campana/ con namespace: campana y category: campana para incorporar tu propio trasfondo, reglas de casa o PNJs.'
                      : 'Prueba a limpiar el filtro de letra o «Con ficha».'}
                  </p>
                </div>
              </AnimaPlate>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {paginatedPreviews.map((pv) => (
                    <button
                      key={pv.slug}
                      type="button"
                      data-book={pv.bookTheme}
                      onClick={() => handleNavigate(pv.slug, pv.title)}
                      className="text-left anima-plate p-3.5 hover:bg-surface-elevated/60 hover:border-primary transition-colors cursor-pointer flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <WikiNamespaceBadge namespace={pv.namespace} />
                          <WikiCategoryBadge category={pv.category} />
                          {pv.coverage && pv.coverage !== 'completo' && (
                            <WikiCoverageBadge coverage={pv.coverage} />
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {pv.hasStatblock && (
                            <WikiStatblockBadge compact origin={pv.statblockOrigin} />
                          )}
                          {pv.hasAuthorFaq && <WikiAuthorFaqBadge compact />}
                        </div>
                      </div>

                      <div>
                        <h2 className="font-title text-[1.02rem] font-semibold text-primary leading-snug">
                          {pv.title}
                        </h2>
                        <p className="text-[10.5px] text-muted mt-0.5">
                          {pv.primaryBook}, pp. {pv.primaryPages}
                        </p>
                      </div>

                      <p className="font-display text-[13px] leading-relaxed text-foreground/90 line-clamp-3">
                        {pv.tldr}
                      </p>
                    </button>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted">
                    <span>
                      Mostrando {(safePage - 1) * PAGE_SIZE + 1}–
                      {Math.min(safePage * PAGE_SIZE, filteredPreviews.length)} de{' '}
                      {filteredPreviews.length} artículos
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Anterior
                      </Button>
                      <span className="px-2 tabular-nums">
                        {safePage} / {totalPages}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Siguiente
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Barra lateral: Favoritos, Recientes y Guía */}
          <aside className="lg:col-span-4 space-y-3">
            <AnimaPlate title="Favoritos" headerVariant="rule">
              <ScrollArea.Root className="max-h-56 overflow-hidden">
                <ScrollArea.Viewport className="p-2.5">
                  {favoriteSlugs.length === 0 || !manifest ? (
                    <p className="text-xs text-muted px-1 py-2">
                      Marca cualquier artículo con la estrella para guardarlo aquí.
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {favoriteSlugs.map((slug) => {
                        const pv = manifest.previews[slug];
                        if (!pv) return null;
                        return (
                          <li key={slug}>
                            <button
                              type="button"
                              onClick={() => handleNavigate(slug, pv.title)}
                              className="w-full text-left px-2 py-1.5 rounded-[2px] text-xs hover:bg-surface-elevated flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                <Star className="h-3 w-3 fill-brass text-brass shrink-0" aria-hidden="true" />
                                <span className="truncate font-medium text-foreground">{pv.title}</span>
                              </span>
                              <span className="text-[10px] text-muted shrink-0">
                                {WIKI_NAMESPACE_LABELS[pv.namespace]}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </ScrollArea.Viewport>
              </ScrollArea.Root>
            </AnimaPlate>

            <AnimaPlate title="Consultados recientemente" headerVariant="rule">
              <div className="p-2.5">
                {recentArticles.length === 0 || !manifest ? (
                  <p className="text-xs text-muted px-1 py-2">
                    Tu historial local de lectura aparecerá aquí (guardado en IndexedDB).
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {recentArticles.map((h) => {
                      const pv = manifest.previews[h.value];
                      return (
                        <li key={h.id}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(h.value, pv?.title ?? h.label)}
                            className="w-full text-left px-2 py-1.5 rounded-[2px] text-xs hover:bg-surface-elevated flex items-center gap-1.5 cursor-pointer"
                          >
                            <Clock className="h-3 w-3 text-muted shrink-0" aria-hidden="true" />
                            <span className="truncate text-foreground">{pv?.title ?? h.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </AnimaPlate>

            <AnimaPlate title="Fuentes de la Enciclopedia" headerVariant="italic">
              <div className="p-3 text-xs text-muted space-y-1.5 leading-relaxed">
                <p>
                  Redacción sintética propia y verificada contra los manuales oficiales de{' '}
                  <em className="text-foreground">Anima: Beyond Fantasy</em> (<strong className="text-foreground">Core Exxet</strong>,{' '}
                  <em>Dominus</em>, <em>Arcana</em>, <em>Prometheus</em>, <em>Bestiario</em>,{' '}
                  <em>Los que Caminaron con Nosotros</em>, <em>Gaïa I–II</em> y Complementos Web).
                </p>
                <p>
                  Las aclaraciones de <em className="text-foreground">Compilación de los Foros</em> y{' '}
                  <em className="text-foreground">El Círculo de Bardos</em> se integran directamente
                  en cada artículo como bloques destacados.
                </p>
              </div>
            </AnimaPlate>
          </aside>
        </div>
      )}

      <WikiAskDialog
        open={askDialogOpen}
        onClose={() => setAskDialogOpen(false)}
        previews={manifest?.previews ?? {}}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
