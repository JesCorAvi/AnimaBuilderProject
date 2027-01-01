/**
 * Store Zustand 5 independiente para la Wiki enciclopédica y el buscador "Modo Partida".
 * Persiste pines rápidos, favoritos e historial de consultas en Dexie.js (v4),
 * con fallback silencioso en localStorage si IndexedDB no está disponible.
 */
import { create } from 'zustand';
import {
  addWikiHistoryEntry,
  clearWikiHistory,
  listWikiFavorites,
  listWikiHistory,
  listWikiPins,
  replaceWikiPins,
  setWikiFavorite,
  type WikiHistoryRecord,
} from '@/db/charactersDb';
import { WIKI_MAX_HISTORY, WIKI_MAX_PINS } from '@/wiki/schemas';
import type { WikiAskSourcePayload } from '@/wiki/askWiki';
import type { UnifiedSearchScope } from '@/wiki/search';
import { registerWikiHistoryBridge } from '@/store/useCharacterStore';

export interface WikiAskChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  usedSlugs?: string[];
  sources?: WikiAskSourcePayload[];
  errorKind?: 'unauthorized' | 'rate_limited' | 'offline' | 'no_sources' | 'validation' | 'error';
}

const LS_FALLBACK_PINS = 'anima_wiki_pins_v1';
const LS_FALLBACK_FAVS = 'anima_wiki_favs_v1';
const MAX_NAV_STACK = 40;

export interface WikiNavEntry {
  slug: string | null;
  title: string;
  scope: UnifiedSearchScope;
  category: string;
}

function sameNavEntry(a: WikiNavEntry | undefined, b: WikiNavEntry): boolean {
  if (!a) return false;
  return a.slug === b.slug && a.scope === b.scope && a.category === b.category;
}

function pushNavEntry(
  stack: WikiNavEntry[],
  index: number,
  entry: WikiNavEntry,
): { navStack: WikiNavEntry[]; navIndex: number } {
  const base = index >= 0 ? stack.slice(0, index + 1) : [];
  if (sameNavEntry(base[base.length - 1], entry)) {
    return {
      navStack:
        entry.title && base[base.length - 1]?.title !== entry.title
          ? [...base.slice(0, -1), entry]
          : base,
      navIndex: base.length - 1,
    };
  }
  const next = [...base, entry];
  if (next.length > MAX_NAV_STACK) {
    next.splice(0, next.length - MAX_NAV_STACK);
  }
  return { navStack: next, navIndex: next.length - 1 };
}

function readLsArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLsArray(key: string, values: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // ignorar en contextos sin storage
  }
}

interface WikiStoreState {
  hydrated: boolean;
  activeSlug: string | null;
  openSlugs: string[];
  pinnedSlugs: string[];
  favoriteSlugs: string[];
  history: WikiHistoryRecord[];
  scopeFilter: UnifiedSearchScope;
  categoryFilter: string;
  pinBarExpanded: boolean;
  quickViewSlug: string | null;
  quickViewStack: Array<{ slug: string; title: string }>;
  navStack: WikiNavEntry[];
  navIndex: number;
  // Hilo conversacional en memoria de pestaña (NO se persiste en Dexie/localStorage)
  askMessages: WikiAskChatMessage[];

  hydrate: () => Promise<void>;
  appendAskMessage: (message: WikiAskChatMessage) => void;
  clearAskMessages: () => void;
  openArticle: (slug: string, title?: string) => void;
  goToIndex: (scope?: UnifiedSearchScope, category?: string, title?: string) => void;
  updateNavTitle: (slug: string, title: string) => void;
  seedNavEntry: (entry: WikiNavEntry) => void;
  stepNav: (delta: -1 | 1) => WikiNavEntry | null;
  applyNavSnapshot: (entry: WikiNavEntry, navIndex?: number) => void;
  closeTab: (slug: string) => void;
  setActiveSlug: (slug: string | null, title?: string) => void;
  togglePin: (slug: string) => { pinned: boolean; limitReached: boolean };
  removePin: (slug: string) => void;
  toggleFavorite: (slug: string) => void;
  recordQuery: (query: string) => void;
  clearHistoryAll: () => void;
  setScopeFilter: (scope: UnifiedSearchScope) => void;
  setCategoryFilter: (category: string) => void;
  setPinBarExpanded: (expanded: boolean) => void;
  setQuickViewSlug: (slug: string | null) => void;
  openQuickView: (slug: string, title?: string, opts?: { resetStack?: boolean }) => void;
  quickViewBack: () => void;
  closeQuickView: () => void;
  updateQuickViewTitle: (slug: string, title: string) => void;
}

export const useWikiStore = create<WikiStoreState>((set, get) => ({
  hydrated: false,
  activeSlug: null,
  openSlugs: [],
  pinnedSlugs: [],
  favoriteSlugs: [],
  history: [],
  scopeFilter: 'todo',
  categoryFilter: 'todas',
  pinBarExpanded: true,
  quickViewSlug: null,
  quickViewStack: [],
  navStack: [],
  navIndex: -1,
  askMessages: [],

  appendAskMessage: (message) =>
    set((state) => ({
      askMessages: [...state.askMessages, message],
    })),

  clearAskMessages: () => set({ askMessages: [] }),

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const [pins, favs, hist] = await Promise.all([
        listWikiPins(),
        listWikiFavorites(),
        listWikiHistory(WIKI_MAX_HISTORY),
      ]);
      const pinnedSlugs = pins.map((p) => p.slug).slice(0, WIKI_MAX_PINS);
      const favoriteSlugs = favs.map((f) => f.slug);
      set({
        hydrated: true,
        pinnedSlugs,
        favoriteSlugs,
        history: hist,
      });
    } catch {
      set({
        hydrated: true,
        pinnedSlugs: readLsArray(LS_FALLBACK_PINS).slice(0, WIKI_MAX_PINS),
        favoriteSlugs: readLsArray(LS_FALLBACK_FAVS),
        history: [],
      });
    }
  },

  openArticle: (slug, title) => {
    set((state) => {
      const nextTabs = state.openSlugs.includes(slug)
        ? state.openSlugs
        : [...state.openSlugs.slice(-7), slug];
      const nav = pushNavEntry(state.navStack, state.navIndex, {
        slug,
        title: title || slug,
        scope: state.scopeFilter,
        category: state.categoryFilter,
      });
      return { activeSlug: slug, openSlugs: nextTabs, ...nav };
    });
    const entry: Omit<WikiHistoryRecord, 'id' | 'visitedAt'> = {
      kind: 'article',
      value: slug,
      label: title || slug,
    };
    void addWikiHistoryEntry(entry, WIKI_MAX_HISTORY)
      .then(() => listWikiHistory(WIKI_MAX_HISTORY))
      .then((rows) => set({ history: rows }))
      .catch(() => undefined);
  },

  goToIndex: (scope, category, title) => {
    set((state) => {
      const nextScope = scope ?? state.scopeFilter;
      const nextCategory = category ?? state.categoryFilter;
      const nav = pushNavEntry(state.navStack, state.navIndex, {
        slug: null,
        title: title ?? 'Índice',
        scope: nextScope,
        category: nextCategory,
      });
      return {
        activeSlug: null,
        scopeFilter: nextScope,
        categoryFilter: nextCategory,
        ...nav,
      };
    });
  },

  updateNavTitle: (slug, title) => {
    if (!title) return;
    set((state) => {
      let changed = false;
      const nextStack = state.navStack.map((item) => {
        if (item.slug === slug && item.title !== title) {
          changed = true;
          return { ...item, title };
        }
        return item;
      });
      return changed ? { navStack: nextStack } : state;
    });
  },

  seedNavEntry: (entry) => {
    set((state) => {
      if (state.navStack.length > 0) return state;
      return {
        activeSlug: entry.slug,
        scopeFilter: entry.scope,
        categoryFilter: entry.category,
        navStack: [entry],
        navIndex: 0,
      };
    });
  },

  stepNav: (delta) => {
    const { navStack, navIndex } = get();
    const targetIdx = navIndex + delta;
    if (targetIdx < 0 || targetIdx >= navStack.length) return null;
    const target = navStack[targetIdx];
    set((state) => ({
      activeSlug: target.slug,
      scopeFilter: target.scope,
      categoryFilter: target.category,
      navIndex: targetIdx,
      openSlugs:
        target.slug && !state.openSlugs.includes(target.slug)
          ? [...state.openSlugs.slice(-7), target.slug]
          : state.openSlugs,
    }));
    return target;
  },

  applyNavSnapshot: (entry, navIndex) => {
    set((state) => {
      let nextStack = state.navStack;
      let nextIdx = state.navIndex;
      if (typeof navIndex === 'number' && navIndex >= 0 && navIndex < state.navStack.length) {
        const atIdx = state.navStack[navIndex];
        if (atIdx?.slug === entry.slug) {
          nextIdx = navIndex;
        }
      }
      if (nextIdx < 0 || nextStack[nextIdx]?.slug !== entry.slug) {
        let matchIdx = -1;
        for (let i = state.navStack.length - 1; i >= 0; i--) {
          if (state.navStack[i]?.slug === entry.slug) {
            matchIdx = i;
            break;
          }
        }
        if (matchIdx >= 0) {
          nextIdx = matchIdx;
        } else {
          const pushed = pushNavEntry(state.navStack, state.navIndex, entry);
          nextStack = pushed.navStack;
          nextIdx = pushed.navIndex;
        }
      }
      return {
        activeSlug: entry.slug,
        scopeFilter: entry.scope,
        categoryFilter: entry.category,
        navStack: nextStack,
        navIndex: nextIdx,
        openSlugs:
          entry.slug && !state.openSlugs.includes(entry.slug)
            ? [...state.openSlugs.slice(-7), entry.slug]
            : state.openSlugs,
      };
    });
  },

  closeTab: (slug) => {
    set((state) => {
      const nextTabs = state.openSlugs.filter((s) => s !== slug);
      let nextActive = state.activeSlug;
      if (state.activeSlug === slug) {
        const idx = state.openSlugs.indexOf(slug);
        nextActive = nextTabs[Math.max(0, idx - 1)] ?? null;
      }
      if (nextActive === state.activeSlug) {
        return { openSlugs: nextTabs };
      }
      const nav = pushNavEntry(state.navStack, state.navIndex, {
        slug: nextActive,
        title: nextActive ?? 'Índice',
        scope: state.scopeFilter,
        category: state.categoryFilter,
      });
      return { openSlugs: nextTabs, activeSlug: nextActive, ...nav };
    });
  },

  setActiveSlug: (slug, title) => {
    if (slug === null) {
      get().goToIndex(undefined, undefined, title ?? 'Índice');
      return;
    }
    set((state) => {
      const nav = pushNavEntry(state.navStack, state.navIndex, {
        slug,
        title: title || slug,
        scope: state.scopeFilter,
        category: state.categoryFilter,
      });
      return {
        activeSlug: slug,
        openSlugs: state.openSlugs.includes(slug)
          ? state.openSlugs
          : [...state.openSlugs.slice(-7), slug],
        ...nav,
      };
    });
  },

  togglePin: (slug) => {
    const current = get().pinnedSlugs;
    if (current.includes(slug)) {
      const next = current.filter((s) => s !== slug);
      set({ pinnedSlugs: next });
      writeLsArray(LS_FALLBACK_PINS, next);
      void replaceWikiPins(next).catch(() => undefined);
      return { pinned: false, limitReached: false };
    }
    if (current.length >= WIKI_MAX_PINS) {
      return { pinned: false, limitReached: true };
    }
    const next = [...current, slug];
    set({ pinnedSlugs: next });
    writeLsArray(LS_FALLBACK_PINS, next);
    void replaceWikiPins(next).catch(() => undefined);
    return { pinned: true, limitReached: false };
  },

  removePin: (slug) => {
    const next = get().pinnedSlugs.filter((s) => s !== slug);
    set({ pinnedSlugs: next });
    writeLsArray(LS_FALLBACK_PINS, next);
    void replaceWikiPins(next).catch(() => undefined);
  },

  toggleFavorite: (slug) => {
    const current = get().favoriteSlugs;
    const isFav = current.includes(slug);
    const next = isFav ? current.filter((s) => s !== slug) : [slug, ...current];
    set({ favoriteSlugs: next });
    writeLsArray(LS_FALLBACK_FAVS, next);
    void setWikiFavorite(slug, !isFav).catch(() => undefined);
  },

  recordQuery: (rawQuery) => {
    const q = rawQuery.trim();
    if (q.length < 2) return;
    void addWikiHistoryEntry({ kind: 'query', value: q, label: q }, WIKI_MAX_HISTORY)
      .then(() => listWikiHistory(WIKI_MAX_HISTORY))
      .then((rows) => set({ history: rows }))
      .catch(() => undefined);
  },

  clearHistoryAll: () => {
    set({ history: [] });
    void clearWikiHistory().catch(() => undefined);
  },

  setScopeFilter: (scope) => set({ scopeFilter: scope }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  setPinBarExpanded: (expanded) => set({ pinBarExpanded: expanded }),
  setQuickViewSlug: (slug) => {
    if (!slug) {
      get().closeQuickView();
      return;
    }
    get().openQuickView(slug);
  },
  openQuickView: (slug, title, opts) => {
    set((state) => {
      const label = title || slug.replace(/-/g, ' ');
      if (opts?.resetStack || state.quickViewStack.length === 0) {
        return {
          quickViewSlug: slug,
          quickViewStack: [{ slug, title: label }],
        };
      }
      const top = state.quickViewStack[state.quickViewStack.length - 1];
      if (top?.slug === slug) {
        return {
          quickViewSlug: slug,
          quickViewStack:
            title && top.title !== title
              ? [...state.quickViewStack.slice(0, -1), { slug, title }]
              : state.quickViewStack,
        };
      }
      const next = [...state.quickViewStack, { slug, title: label }];
      if (next.length > 25) next.splice(0, next.length - 25);
      return {
        quickViewSlug: slug,
        quickViewStack: next,
      };
    });
  },
  quickViewBack: () => {
    set((state) => {
      if (state.quickViewStack.length <= 1) {
        return { quickViewSlug: null, quickViewStack: [] };
      }
      const next = state.quickViewStack.slice(0, -1);
      return {
        quickViewSlug: next[next.length - 1].slug,
        quickViewStack: next,
      };
    });
  },
  closeQuickView: () => set({ quickViewSlug: null, quickViewStack: [] }),
  updateQuickViewTitle: (slug, title) => {
    if (!title) return;
    set((state) => {
      let changed = false;
      const next = state.quickViewStack.map((item) => {
        if (item.slug === slug && item.title !== title) {
          changed = true;
          return { ...item, title };
        }
        return item;
      });
      return changed ? { quickViewStack: next } : state;
    });
  },
}));

// Registrar puente de historial hacia useCharacterStore para mantener useWikiStore lazy fuera del bundle inicial
registerWikiHistoryBridge(
  {
    getSnapshot: () => {
      const s = useWikiStore.getState();
      const match = s.activeSlug ? s.navStack.find((e) => e.slug === s.activeSlug) : null;
      return {
        slug: s.activeSlug,
        title: match?.title ?? (s.activeSlug ?? 'Índice'),
        scope: s.scopeFilter,
        category: s.categoryFilter,
        navIndex: s.navIndex,
      };
    },
    seedEntry: (entry) => {
      useWikiStore.getState().seedNavEntry({
        slug: entry.slug,
        title: entry.title,
        scope: entry.scope as UnifiedSearchScope,
        category: entry.category,
      });
    },
    applySnapshot: (entry, navIndex) => {
      useWikiStore.getState().applyNavSnapshot(
        {
          slug: entry.slug,
          title: entry.title,
          scope: entry.scope as UnifiedSearchScope,
          category: entry.category,
        },
        navIndex,
      );
    },
  },
  (onChange) =>
    useWikiStore.subscribe((wikiState, prevWikiState) => {
      if (
        wikiState.activeSlug !== prevWikiState.activeSlug ||
        (wikiState.activeSlug === null &&
          (wikiState.scopeFilter !== prevWikiState.scopeFilter ||
            wikiState.categoryFilter !== prevWikiState.categoryFilter))
      ) {
        onChange();
      }
    }),
);
