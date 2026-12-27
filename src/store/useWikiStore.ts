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
import type { UnifiedSearchScope } from '@/wiki/search';

const LS_FALLBACK_PINS = 'anima_wiki_pins_v1';
const LS_FALLBACK_FAVS = 'anima_wiki_favs_v1';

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

  hydrate: () => Promise<void>;
  openArticle: (slug: string, title?: string) => void;
  closeTab: (slug: string) => void;
  setActiveSlug: (slug: string | null) => void;
  togglePin: (slug: string) => { pinned: boolean; limitReached: boolean };
  removePin: (slug: string) => void;
  toggleFavorite: (slug: string) => void;
  recordQuery: (query: string) => void;
  clearHistoryAll: () => void;
  setScopeFilter: (scope: UnifiedSearchScope) => void;
  setCategoryFilter: (category: string) => void;
  setPinBarExpanded: (expanded: boolean) => void;
  setQuickViewSlug: (slug: string | null) => void;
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
      return { activeSlug: slug, openSlugs: nextTabs };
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

  closeTab: (slug) => {
    set((state) => {
      const nextTabs = state.openSlugs.filter((s) => s !== slug);
      let nextActive = state.activeSlug;
      if (state.activeSlug === slug) {
        const idx = state.openSlugs.indexOf(slug);
        nextActive = nextTabs[Math.max(0, idx - 1)] ?? null;
      }
      return { openSlugs: nextTabs, activeSlug: nextActive };
    });
  },

  setActiveSlug: (slug) => set({ activeSlug: slug }),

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
  setQuickViewSlug: (slug) => set({ quickViewSlug: slug }),
}));
