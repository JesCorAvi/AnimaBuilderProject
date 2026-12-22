/**
 * Store principal Zustand.
 * Desacoplamiento absoluto: toda la matemática se delega a `computeCharacter` (src/engine/).
 */
import { create } from 'zustand';
import {
  computeCharacter,
  createBlankCharacter,
  createStarterPresets,
  duplicateCharacter,
  exportCharacterJson,
  importCharacterJson,
  levelUpCharacter,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { deleteCharacterById, listCharacters, saveCharacter } from '@/db/charactersDb';
import {
  applyThemePreference,
  getStoredThemePreference,
  type ThemePreference,
} from '@/ui/lib/theme';

export type ActiveTab =
  | 'dashboard'
  | 'resumen'
  | 'caracteristicas'
  | 'desarrollo'
  | 'combate'
  | 'secundarias'
  | 'ki'
  | 'magia'
  | 'psiquicos'
  | 'ventajas'
  | 'inventario'
  | 'partida'
  | 'impresion';

export interface DiceRollEntry {
  id: string;
  timestamp: string;
  label: string;
  rolls: number[];
  totalDice: number;
  modifier: number;
  total: number;
  isPifia: boolean;
  isOpen: boolean;
}

interface CharacterStoreState {
  initialized: boolean;
  characters: CharacterSheet[];
  activeId: string | null;
  activeTab: ActiveTab;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastError: string | null;
  themePref: ThemePreference;
  diceLog: DiceRollEntry[];
  wizardOpen: boolean;
  disclaimerOpen: boolean;
  printMode: 'ficha' | 'grimorio';

  init: () => Promise<void>;
  setActiveTab: (tab: ActiveTab) => void;
  setWizardOpen: (open: boolean) => void;
  setDisclaimerOpen: (open: boolean) => void;
  setPrintMode: (mode: 'ficha' | 'grimorio') => void;
  setThemePref: (pref: ThemePreference) => void;

  selectCharacter: (id: string, tab?: ActiveTab) => void;
  createCharacter: (sheet?: CharacterSheet, openTab?: ActiveTab) => Promise<void>;
  duplicateCharacterById: (id: string) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  updateActive: (updater: (sheet: CharacterSheet) => CharacterSheet) => void;
  levelUpActive: (categoryName?: string) => void;
  exportActiveJson: () => string | null;
  exportCharacterByIdJson: (id: string) => string | null;
  importJson: (raw: string) => Promise<CharacterSheet>;
  rollAnimaDice: (label: string, modifier: number, openEnded?: boolean) => DiceRollEntry;
  clearDiceLog: () => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(sheet: CharacterSheet, set: (partial: Partial<CharacterStoreState>) => void): void {
  set({ saveStatus: 'saving' });
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void saveCharacter(sheet)
      .then(() => set({ saveStatus: 'saved', lastError: null }))
      .catch((err: unknown) =>
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'Error al guardar en IndexedDB',
        }),
      );
  }, 120);
}

export const useCharacterStore = create<CharacterStoreState>((set, get) => ({
  initialized: false,
  characters: [],
  activeId: null,
  activeTab: 'dashboard',
  saveStatus: 'idle',
  lastError: null,
  themePref: getStoredThemePreference(),
  diceLog: [],
  wizardOpen: false,
  disclaimerOpen: false,
  printMode: 'ficha',

  init: async () => {
    if (get().initialized) return;
    try {
      let chars = await listCharacters();
      if (chars.length === 0) {
        const presets = createStarterPresets();
        for (const p of presets) {
          await saveCharacter(p);
        }
        chars = await listCharacters();
      }
      set({
        initialized: true,
        characters: chars,
        activeId: chars[0]?.id ?? null,
        saveStatus: 'saved',
      });
    } catch (err: unknown) {
      // Fallback en memoria si IndexedDB estuviese bloqueado
      const presets = createStarterPresets();
      set({
        initialized: true,
        characters: presets,
        activeId: presets[0]?.id ?? null,
        saveStatus: 'error',
        lastError: err instanceof Error ? err.message : 'IndexedDB no disponible; modo memoria activo',
      });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setWizardOpen: (open) => set({ wizardOpen: open }),
  setDisclaimerOpen: (open) => set({ disclaimerOpen: open }),
  setPrintMode: (mode) => set({ printMode: mode }),

  setThemePref: (pref) => {
    applyThemePreference(pref);
    set({ themePref: pref });
  },

  selectCharacter: (id, tab) => {
    set({
      activeId: id,
      activeTab: tab ?? (get().activeTab === 'dashboard' ? 'resumen' : get().activeTab),
    });
  },

  createCharacter: async (sheet, openTab = 'resumen') => {
    const newSheet = sheet ?? createBlankCharacter();
    await saveCharacter(newSheet).catch(() => undefined);
    set((state) => ({
      characters: [newSheet, ...state.characters],
      activeId: newSheet.id,
      activeTab: openTab,
      saveStatus: 'saved',
    }));
  },

  duplicateCharacterById: async (id) => {
    const orig = get().characters.find((c) => c.id === id);
    if (!orig) return;
    const copy = duplicateCharacter(orig);
    await saveCharacter(copy).catch(() => undefined);
    set((state) => ({
      characters: [copy, ...state.characters],
      activeId: copy.id,
      saveStatus: 'saved',
    }));
  },

  deleteCharacter: async (id) => {
    await deleteCharacterById(id).catch(() => undefined);
    set((state) => {
      const remaining = state.characters.filter((c) => c.id !== id);
      const nextActive = state.activeId === id ? (remaining[0]?.id ?? null) : state.activeId;
      return {
        characters: remaining,
        activeId: nextActive,
        activeTab: remaining.length === 0 ? 'dashboard' : state.activeTab,
      };
    });
  },

  updateActive: (updater) => {
    const { activeId, characters } = get();
    if (!activeId) return;
    const idx = characters.findIndex((c) => c.id === activeId);
    if (idx === -1) return;
    const next: CharacterSheet = {
      ...updater(characters[idx]),
      updatedAt: new Date().toISOString(),
    };
    const nextList = [...characters];
    nextList[idx] = next;
    set({ characters: nextList });
    scheduleSave(next, set);
  },

  levelUpActive: (categoryName) => {
    get().updateActive((sheet) => levelUpCharacter(sheet, categoryName));
  },

  exportActiveJson: () => {
    const active = get().characters.find((c) => c.id === get().activeId);
    return active ? exportCharacterJson(active) : null;
  },

  exportCharacterByIdJson: (id) => {
    const target = get().characters.find((c) => c.id === id);
    return target ? exportCharacterJson(target) : null;
  },

  importJson: async (raw) => {
    const sheet = importCharacterJson(raw);
    await saveCharacter(sheet).catch(() => undefined);
    set((state) => ({
      characters: [sheet, ...state.characters],
      activeId: sheet.id,
      activeTab: 'resumen',
      saveStatus: 'saved',
    }));
    return sheet;
  },

  rollAnimaDice: (label, modifier, openEnded = true) => {
    const rolls: number[] = [];
    let threshold = 90;
    let first = Math.floor(Math.random() * 100) + 1;
    rolls.push(first);
    const isPifia = first <= 3;
    let isOpen = false;
    if (openEnded && !isPifia && first >= threshold) {
      isOpen = true;
      let next = first;
      while (next >= threshold && rolls.length < 12) {
        threshold = Math.min(100, threshold + 1);
        next = Math.floor(Math.random() * 100) + 1;
        rolls.push(next);
      }
    }
    const totalDice = rolls.reduce((a, b) => a + b, 0);
    const entry: DiceRollEntry = {
      id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      label,
      rolls,
      totalDice,
      modifier,
      total: totalDice + modifier,
      isPifia,
      isOpen,
    };
    set((state) => ({ diceLog: [entry, ...state.diceLog].slice(0, 40) }));
    return entry;
  },

  clearDiceLog: () => set({ diceLog: [] }),
}));

export function selectActiveSheet(state: CharacterStoreState): CharacterSheet | null {
  if (!state.activeId) return null;
  return state.characters.find((c) => c.id === state.activeId) ?? null;
}

const computedCache = new WeakMap<CharacterSheet, ComputedCharacter>();
export function computeCached(sheet: CharacterSheet): ComputedCharacter {
  const cached = computedCache.get(sheet);
  if (cached) return cached;
  const result = computeCharacter(sheet);
  computedCache.set(sheet, result);
  return result;
}
