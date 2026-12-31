/**
 * Store principal Zustand.
 * Desacoplamiento absoluto: toda la matemática se delega a `computeCharacter` (src/engine/).
 * Soporta modo invitado local (IndexedDB / Dexie) y modo nube (Cloudflare Workers + D1).
 */
import { create } from 'zustand';
import {
  computeCharacter,
  createBlankCharacter,
  duplicateCharacter,
  exportCharacterJson,
  importCharacterJson,
  levelUpCharacter,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { deleteCharacterById, listCharacters, saveCharacter } from '@/db/charactersDb';
import {
  getCampaignCharacterSheetApi,
} from '@/services/campaignsApi';
import {
  deleteCloudCharacter,
  fetchAuthMe,
  getCloudCharacter,
  getPublicSharedCharacter,
  importBatchCloudCharacters,
  listCloudCharacters,
  logoutCloud,
  patchCloudVitals,
  saveCloudCharacter,
  setCloudCharacterSharing,
  type CloudCharacterMeta,
  type CloudUser,
  type CloudVitalsPatch,
} from '@/services/cloudApi';
import { sanitizeCharacterPortraits } from '@/ui/lib/portraitUrl';
import {
  applyThemePreference,
  getStoredThemePreference,
  type ThemePreference,
} from '@/ui/lib/theme';

export interface WikiHistorySnapshot {
  slug: string | null;
  title: string | null;
  scope: string;
  category: string;
  navIndex: number;
}

export interface WikiHistoryBridge {
  getSnapshot: () => WikiHistorySnapshot;
  seedEntry: (entry: { slug: string | null; title: string; scope: string; category: string }) => void;
  applySnapshot: (entry: { slug: string | null; title: string; scope: string; category: string }, navIndex?: number) => void;
}

let wikiHistoryBridge: WikiHistoryBridge | null = null;
let wikiBridgeUnsubscribe: (() => void) | null = null;

export function registerWikiHistoryBridge(
  bridge: WikiHistoryBridge,
  subscribe?: (onChange: () => void) => () => void,
): void {
  wikiHistoryBridge = bridge;
  if (wikiBridgeUnsubscribe) {
    wikiBridgeUnsubscribe();
    wikiBridgeUnsubscribe = null;
  }
  if (subscribe) {
    wikiBridgeUnsubscribe = subscribe(() => {
      const charState = useCharacterStore.getState();
      if (!charState.initialized || charState.activeTab !== 'wiki') return;
      syncUrlFromState(charState, 'push');
    });
  }
}

export type ActiveTab =
  | 'dashboard'
  | 'campaigns'
  | 'bestiario'
  | 'wiki'
  | 'principal'
  | 'pds'
  | 'combate'
  | 'ki'
  | 'misticos'
  | 'psiquicos'
  | 'elan'
  | 'personalizacion'
  | 'resumen'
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

export interface SharedViewState {
  shareId: string;
  status: 'loading' | 'auth_required' | 'ready' | 'not_found' | 'error';
  sheet: CharacterSheet | null;
  updatedAt: string | null;
  errorMessage: string | null;
}

export interface MasterReadOnlyViewState {
  campaignId: string;
  campaignName: string;
  ownerName: string;
  sheet: CharacterSheet;
}

interface CharacterStoreState {
  initialized: boolean;
  characters: CharacterSheet[];
  cloudSummaries: CloudCharacterMeta[];
  cloudMetaById: Record<string, CloudCharacterMeta>;
  localPendingIds: string[];
  activeId: string | null;
  activeLoading: boolean;
  activeTab: ActiveTab;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastError: string | null;
  themePref: ThemePreference;
  diceLog: DiceRollEntry[];
  wizardOpen: boolean;
  disclaimerOpen: boolean;
  printMode: 'ficha' | 'grimorio';

  // Estado de nube y autenticación (solo Google OAuth)
  authChecked: boolean;
  authUser: CloudUser | null;
  googleAuthEnabled: boolean;
  devAuthEnabled: boolean;
  authDialogOpen: boolean;
  shareDialogCharacterId: string | null;
  importingLocal: boolean;
  sharedView: SharedViewState | null;
  pendingInviteCode: string | null;
  activeCampaignId: string | null;
  masterReadOnlyView: MasterReadOnlyViewState | null;
  navDepth: number;
  navMaxDepth: number;
  navBackLabel: string | null;
  navForwardLabel: string | null;
  pendingBestiaryTargetId: string | null;

  init: () => Promise<void>;
  openBestiaryEntry: (targetId: string) => void;
  clearPendingBestiaryTarget: () => void;
  goHome: () => Promise<void>;
  goBack: () => void;
  goForward: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  setActiveCampaignId: (id: string | null) => void;
  clearPendingInvite: () => void;
  openMasterReadOnlySheet: (campaignId: string, characterId: string, tab?: ActiveTab) => Promise<void>;
  exitMasterReadOnlySheet: () => void;
  setWizardOpen: (open: boolean) => void;
  setDisclaimerOpen: (open: boolean) => void;
  setPrintMode: (mode: 'ficha' | 'grimorio') => void;
  setThemePref: (pref: ThemePreference) => void;
  setAuthDialogOpen: (open: boolean) => void;
  setShareDialogCharacterId: (id: string | null) => void;

  selectCharacter: (id: string, tab?: ActiveTab) => void;
  createCharacter: (sheet?: CharacterSheet, openTab?: ActiveTab) => Promise<void>;
  duplicateCharacterById: (id: string) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  updateActive: (updater: (sheet: CharacterSheet) => CharacterSheet) => void;
  updateActiveVitals: (updater: (sheet: CharacterSheet) => CharacterSheet, patch: CloudVitalsPatch) => void;
  retryCloudSync: () => Promise<void>;
  levelUpActive: (categoryName?: string) => void;
  exportActiveJson: () => string | null;
  exportCharacterByIdJson: (id: string) => Promise<string | null>;
  loadFullCharacterById: (id: string) => Promise<CharacterSheet | null>;
  importJson: (raw: string) => Promise<CharacterSheet>;
  importLocalCharactersToCloud: () => Promise<number>;
  toggleShareForCharacter: (id: string, isPublic: boolean) => Promise<{ isPublic: boolean; shareId: string | null }>;
  copySharedToLibrary: () => Promise<void>;
  exitSharedView: () => Promise<void>;
  logout: () => Promise<void>;
  rollAnimaDice: (label: string, modifier: number, openEnded?: boolean) => DiceRollEntry;
  clearDiceLog: () => void;
}

let localSaveTimer: ReturnType<typeof setTimeout> | null = null;
let cloudSaveTimer: ReturnType<typeof setTimeout> | null = null;
let cloudVitalsTimer: ReturnType<typeof setTimeout> | null = null;
let pendingSaveId: string | null = null;
let pendingCloudSheet: CharacterSheet | null = null;
let pendingVitalsPatch: { id: string; patch: CloudVitalsPatch } | null = null;

function clearAllPendingTimers() {
  if (localSaveTimer) {
    clearTimeout(localSaveTimer);
    localSaveTimer = null;
  }
  if (cloudSaveTimer) {
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = null;
  }
  if (cloudVitalsTimer) {
    clearTimeout(cloudVitalsTimer);
    cloudVitalsTimer = null;
  }
  pendingSaveId = null;
  pendingCloudSheet = null;
  pendingVitalsPatch = null;
}

function scheduleLocalSave(sheet: CharacterSheet, set: (partial: Partial<CharacterStoreState>) => void): void {
  set({ saveStatus: 'saving' });
  if (localSaveTimer) clearTimeout(localSaveTimer);
  pendingSaveId = sheet.id;
  localSaveTimer = setTimeout(() => {
    localSaveTimer = null;
    pendingSaveId = null;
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

function scheduleCloudSave(
  sheet: CharacterSheet,
  set: (partial: Partial<CharacterStoreState> | ((s: CharacterStoreState) => Partial<CharacterStoreState>)) => void,
): void {
  set({ saveStatus: 'saving', lastError: null });
  pendingSaveId = sheet.id;
  pendingCloudSheet = sheet;
  if (cloudSaveTimer) clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => {
    const toSave = pendingCloudSheet;
    cloudSaveTimer = null;
    if (!toSave) return;
    pendingCloudSheet = null;
    pendingSaveId = null;
    void saveCloudCharacter(toSave)
      .then((meta) => {
        set((state) => ({
          saveStatus: 'saved',
          lastError: null,
          cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
          cloudSummaries: upsertSummary(state.cloudSummaries, meta),
        }));
      })
      .catch((err: unknown) => {
        pendingCloudSheet = toSave;
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'Error al sincronizar con la nube',
        });
      });
  }, 1800);
}

function scheduleCloudVitalsPatch(
  id: string,
  patch: CloudVitalsPatch,
  sheetSnapshot: CharacterSheet,
  set: (partial: Partial<CharacterStoreState> | ((s: CharacterStoreState) => Partial<CharacterStoreState>)) => void,
): void {
  // Si ya hay un guardado completo pendiente, actualizarlo para no perder los cambios de vitales
  if (pendingCloudSheet && pendingCloudSheet.id === id) {
    pendingCloudSheet = sheetSnapshot;
  }
  const mergedPatch: CloudVitalsPatch = {
    ...(pendingVitalsPatch?.id === id ? pendingVitalsPatch.patch : {}),
    ...patch,
  };
  pendingVitalsPatch = { id, patch: mergedPatch };
  set({ saveStatus: 'saving', lastError: null });
  if (cloudVitalsTimer) clearTimeout(cloudVitalsTimer);
  cloudVitalsTimer = setTimeout(() => {
    const target = pendingVitalsPatch;
    cloudVitalsTimer = null;
    pendingVitalsPatch = null;
    if (!target) return;
    void patchCloudVitals(target.id, target.patch)
      .then(({ updatedAt }) => {
        set((state) => {
          const prevMeta = state.cloudMetaById[target.id];
          if (!prevMeta) return { saveStatus: 'saved', lastError: null };
          const updatedMeta: CloudCharacterMeta = {
            ...prevMeta,
            updatedAt,
            ...(target.patch.currentHp !== undefined ? { currentHp: target.patch.currentHp } : {}),
            ...(target.patch.currentFatigue !== undefined ? { currentFatigue: target.patch.currentFatigue } : {}),
            ...(target.patch.currentKi !== undefined ? { currentKi: target.patch.currentKi } : {}),
            ...(target.patch.currentZeon !== undefined ? { currentZeon: target.patch.currentZeon } : {}),
            ...(target.patch.currentCv !== undefined ? { currentCv: target.patch.currentCv } : {}),
          };
          return {
            saveStatus: 'saved',
            lastError: null,
            cloudMetaById: { ...state.cloudMetaById, [target.id]: updatedMeta },
            cloudSummaries: upsertSummary(state.cloudSummaries, updatedMeta),
          };
        });
      })
      .catch((err: unknown) => {
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'Error al sincronizar vitales',
        });
      });
  }, 500);
}

function upsertSummary(list: CloudCharacterMeta[], meta: CloudCharacterMeta): CloudCharacterMeta[] {
  const rest = list.filter((x) => x.id !== meta.id);
  return [meta, ...rest].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

function getSharedIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const s = params.get('s')?.trim();
  return s && /^[A-Za-z0-9_-]{6,32}$/.test(s) ? s : null;
}

function getInviteCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const code = params.get('invite')?.trim();
  return code && /^[A-Za-z0-9_-]{6,32}$/.test(code) ? code : null;
}

function getPendingInviteFromStorage(): string | null {
  try {
    const val = sessionStorage.getItem('anima_pending_invite')?.trim();
    return val && /^[A-Za-z0-9_-]{6,32}$/.test(val) ? val : null;
  } catch {
    return null;
  }
}

function setPendingInviteInStorage(code: string | null): void {
  try {
    if (code) sessionStorage.setItem('anima_pending_invite', code);
    else sessionStorage.removeItem('anima_pending_invite');
  } catch {
    // ignorar si sessionStorage está restringido
  }
}

function removeShareParamFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('s');
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

const VALID_SHEET_TABS = new Set<ActiveTab>([
  'principal',
  'pds',
  'combate',
  'ki',
  'misticos',
  'psiquicos',
  'elan',
  'personalizacion',
  'resumen',
  'partida',
  'impresion',
]);

function parseSheetTab(raw: string | null): ActiveTab | null {
  if (!raw) return null;
  return VALID_SHEET_TABS.has(raw as ActiveTab) ? (raw as ActiveTab) : null;
}

const TAB_LABELS: Record<ActiveTab, string> = {
  dashboard: 'Mis Personajes',
  campaigns: 'Campañas',
  bestiario: 'Bestiario',
  wiki: 'Wiki',
  principal: 'Principal',
  pds: 'PDs',
  combate: 'Combate',
  ki: 'Ki',
  misticos: 'Místicos',
  psiquicos: 'Psíquicos',
  elan: 'Elan',
  personalizacion: 'Personalización',
  resumen: 'Resumen',
  partida: 'Modo Partida',
  impresion: 'PDF / Impresión',
};

interface AnimaHistorySnapshot {
  tab: ActiveTab;
  charId: string | null;
  campaignId: string | null;
  article: string | null;
  wikiScope: string;
  wikiCategory: string;
  wikiNavIndex: number;
  appDepth: number;
}

const VALID_WIKI_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function sanitizeWikiSlug(raw: string | null | undefined): string | null {
  const s = raw?.trim();
  return s && VALID_WIKI_SLUG_RE.test(s) ? s : null;
}

function readCurrentWikiSnapshot(): WikiHistorySnapshot {
  if (wikiHistoryBridge) return wikiHistoryBridge.getSnapshot();
  const slug =
    typeof window !== 'undefined'
      ? sanitizeWikiSlug(new URLSearchParams(window.location.search).get('article'))
      : null;
  return { slug, title: slug ?? 'Índice', scope: 'todo', category: 'todas', navIndex: 0 };
}

function describeStateLabel(state: CharacterStoreState, wikiArticleSlug?: string | null): string {
  if (state.activeTab === 'wiki') {
    const snap = readCurrentWikiSnapshot();
    const slug = wikiArticleSlug !== undefined ? wikiArticleSlug : snap.slug;
    if (!slug) return 'Índice de la Wiki';
    return snap.title || 'Wiki';
  }
  if (state.activeTab === 'campaigns') {
    return state.activeCampaignId ? 'Campaña' : 'Campañas';
  }
  if (state.activeTab === 'dashboard' || state.activeTab === 'bestiario') {
    return TAB_LABELS[state.activeTab];
  }
  const sheet = state.activeId ? state.characters.find((c) => c.id === state.activeId) : null;
  const charName = sheet?.general.nombre?.trim();
  return charName ? `${charName} · ${TAB_LABELS[state.activeTab]}` : TAB_LABELS[state.activeTab];
}

function getRouteParamsFromUrl(): {
  view: string | null;
  campaignId: string | null;
  charId: string | null;
  masterCharId: string | null;
  article: string | null;
  tab: ActiveTab | null;
} {
  if (typeof window === 'undefined') {
    return { view: null, campaignId: null, charId: null, masterCharId: null, article: null, tab: null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    view: params.get('view'),
    campaignId: params.get('campaign'),
    charId: params.get('char'),
    masterCharId: params.get('masterChar'),
    article: sanitizeWikiSlug(params.get('article')),
    tab: parseSheetTab(params.get('tab')),
  };
}

function buildUrlFromState(state: CharacterStoreState, wikiSlugOverride?: string | null): string | null {
  if (typeof window === 'undefined' || !state.initialized) return null;
  if (state.pendingInviteCode) return null; // Mantener ?invite=... intacto hasta confirmar/cancelar

  const params = new URLSearchParams();
  if (state.sharedView) {
    params.set('s', state.sharedView.shareId);
    if (state.sharedView.status === 'ready' && VALID_SHEET_TABS.has(state.activeTab) && state.activeTab !== 'partida') {
      params.set('tab', state.activeTab);
    }
  } else if (state.masterReadOnlyView) {
    params.set('view', 'campaigns');
    params.set('campaign', state.masterReadOnlyView.campaignId);
    params.set('masterChar', state.masterReadOnlyView.sheet.id);
    if (VALID_SHEET_TABS.has(state.activeTab) && state.activeTab !== 'partida') {
      params.set('tab', state.activeTab);
    }
  } else if (state.activeTab === 'campaigns') {
    params.set('view', 'campaigns');
    if (state.activeCampaignId) params.set('campaign', state.activeCampaignId);
  } else if (state.activeTab === 'bestiario') {
    params.set('view', 'bestiario');
  } else if (state.activeTab === 'wiki') {
    params.set('view', 'wiki');
    const articleSlug =
      wikiSlugOverride !== undefined
        ? sanitizeWikiSlug(wikiSlugOverride)
        : sanitizeWikiSlug(readCurrentWikiSnapshot().slug);
    if (articleSlug) {
      params.set('article', articleSlug);
    }
  } else if (state.activeTab !== 'dashboard' && state.activeId) {
    params.set('char', state.activeId);
    params.set('tab', state.activeTab);
  }

  const qs = params.toString();
  return `${window.location.pathname}${qs ? `?${qs}` : ''}`;
}

let urlSyncEnabled = false;
let isHandlingPopState = false;
let popstateAttached = false;
let currentAppDepth = 0;
let maxAppDepth = 0;
let appNavLabels: string[] = [];

function buildHistorySnapshot(state: CharacterStoreState, appDepth: number): AnimaHistorySnapshot {
  const wiki = readCurrentWikiSnapshot();
  return {
    tab: state.activeTab,
    charId: state.activeId,
    campaignId: state.activeCampaignId,
    article: state.activeTab === 'wiki' ? wiki.slug : null,
    wikiScope: wiki.scope,
    wikiCategory: wiki.category,
    wikiNavIndex: wiki.navIndex,
    appDepth,
  };
}

function updateNavMetaState(state: CharacterStoreState): void {
  const backLabel = currentAppDepth > 0 ? (appNavLabels[currentAppDepth - 1] ?? 'Atrás') : null;
  const forwardLabel =
    currentAppDepth < maxAppDepth ? (appNavLabels[currentAppDepth + 1] ?? 'Adelante') : null;
  if (
    state.navDepth !== currentAppDepth ||
    state.navMaxDepth !== maxAppDepth ||
    state.navBackLabel !== backLabel ||
    state.navForwardLabel !== forwardLabel
  ) {
    useCharacterStore.setState({
      navDepth: currentAppDepth,
      navMaxDepth: maxAppDepth,
      navBackLabel: backLabel,
      navForwardLabel: forwardLabel,
    });
  }
}

function syncUrlFromState(state: CharacterStoreState, mode: 'push' | 'replace' = 'push'): void {
  if (!urlSyncEnabled || isHandlingPopState || typeof window === 'undefined') return;
  const next = buildUrlFromState(state);
  if (!next) return;
  const current = `${window.location.pathname}${window.location.search}`;
  const wiki = readCurrentWikiSnapshot();
  const prevSnap = (window.history.state as { anima?: AnimaHistorySnapshot } | null)?.anima;

  const sameWikiFilter =
    state.activeTab !== 'wiki' ||
    (prevSnap?.wikiScope === wiki.scope &&
      prevSnap?.wikiCategory === wiki.category &&
      prevSnap?.article === wiki.slug);

  if (next === current && sameWikiFilter && prevSnap) {
    return;
  }

  const label = describeStateLabel(state);
  if (mode === 'push' && !state.sharedView && !state.pendingInviteCode) {
    currentAppDepth += 1;
    maxAppDepth = currentAppDepth;
    appNavLabels = appNavLabels.slice(0, currentAppDepth);
    appNavLabels[currentAppDepth] = label;
    const snap = buildHistorySnapshot(state, currentAppDepth);
    window.history.pushState({ anima: snap }, '', next);
  } else {
    if (appNavLabels.length === 0) {
      currentAppDepth = 0;
      maxAppDepth = 0;
      appNavLabels = [label];
    } else {
      appNavLabels[currentAppDepth] = label;
    }
    const snap = buildHistorySnapshot(state, currentAppDepth);
    window.history.replaceState({ anima: snap }, '', next);
  }
  updateNavMetaState(state);
}

function handlePopState(event: PopStateEvent): void {
  if (typeof window === 'undefined') return;
  const rawState = event.state as { anima?: AnimaHistorySnapshot } | null;
  const snap = rawState?.anima;
  const route = getRouteParamsFromUrl();
  const store = useCharacterStore.getState();
  if (!store.initialized) return;

  isHandlingPopState = true;
  try {
    if (snap) {
      currentAppDepth = Math.max(0, snap.appDepth ?? 0);
      maxAppDepth = Math.max(maxAppDepth, currentAppDepth);
      if (snap.tab === 'wiki') {
        wikiHistoryBridge?.applySnapshot(
          {
            slug: snap.article,
            title: snap.article ?? 'Índice',
            scope: snap.wikiScope ?? 'todo',
            category: snap.wikiCategory ?? 'todas',
          },
          snap.wikiNavIndex,
        );
      }
      if (snap.tab === 'campaigns') {
        if (store.masterReadOnlyView && !route.masterCharId) {
          useCharacterStore.setState({
            masterReadOnlyView: null,
            activeCampaignId: snap.campaignId,
            activeTab: 'campaigns',
          });
        } else {
          useCharacterStore.setState({
            activeTab: 'campaigns',
            activeCampaignId: snap.campaignId,
          });
        }
      } else {
        useCharacterStore.setState({
          activeTab: snap.tab,
          ...(snap.charId ? { activeId: snap.charId } : {}),
          ...(store.masterReadOnlyView && !route.masterCharId
            ? { masterReadOnlyView: null }
            : {}),
        });
      }
    } else {
      // Fallback cuando el navegador vuelve a una entrada sin snapshot (ej. entrada externa)
      currentAppDepth = Math.max(0, currentAppDepth - 1);
      if (route.view === 'wiki') {
        const cur = readCurrentWikiSnapshot();
        wikiHistoryBridge?.applySnapshot({
          slug: route.article,
          title: route.article ?? 'Índice',
          scope: cur.scope,
          category: cur.category,
        });
        useCharacterStore.setState({ activeTab: 'wiki' });
      } else if (route.view === 'bestiario') {
        useCharacterStore.setState({ activeTab: 'bestiario' });
      } else if (route.view === 'campaigns') {
        useCharacterStore.setState({
          activeTab: 'campaigns',
          activeCampaignId: route.campaignId || null,
          ...(route.masterCharId ? {} : { masterReadOnlyView: null }),
        });
      } else if (route.charId) {
        useCharacterStore.setState({
          activeId: route.charId,
          activeTab: route.tab ?? 'principal',
        });
      } else {
        useCharacterStore.setState({
          activeTab: 'dashboard',
          masterReadOnlyView: null,
          activeCampaignId: null,
        });
      }
    }
    updateNavMetaState(useCharacterStore.getState());
  } finally {
    isHandlingPopState = false;
  }
}

function removeInviteParamFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('invite');
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

async function hydrateCloudLibrary(
  set: (partial: Partial<CharacterStoreState>) => void,
): Promise<void> {
  const [{ characters: summaries, sheets }, localChars] = await Promise.all([
    listCloudCharacters({ hydrate: true }),
    listCharacters().catch(() => [] as CharacterSheet[]),
  ]);
  const metaById: Record<string, CloudCharacterMeta> = {};
  for (const s of summaries) metaById[s.id] = s;
  const localPendingIds = localChars.filter((c) => !metaById[c.id]).map((c) => c.id);
  const hydratedSheets = (sheets ?? []).map((s) => sanitizeCharacterPortraits(s).sheet);

  set({
    initialized: true,
    cloudSummaries: summaries,
    cloudMetaById: metaById,
    localPendingIds,
    characters: hydratedSheets,
    activeId: null,
    activeLoading: false,
    saveStatus: 'saved',
    lastError: null,
  });
}

async function hydrateLocalLibrary(
  set: (partial: Partial<CharacterStoreState>) => void,
): Promise<void> {
  try {
    const chars = await listCharacters();
    set({
      initialized: true,
      characters: chars,
      cloudSummaries: [],
      cloudMetaById: {},
      localPendingIds: [],
      activeId: chars[0]?.id ?? null,
      activeLoading: false,
      saveStatus: 'saved',
      lastError: null,
    });
  } catch (err: unknown) {
    set({
      initialized: true,
      characters: [],
      cloudSummaries: [],
      cloudMetaById: {},
      localPendingIds: [],
      activeId: null,
      activeLoading: false,
      saveStatus: 'error',
      lastError: err instanceof Error ? err.message : 'IndexedDB no disponible; modo memoria activo',
    });
  }
}

export const useCharacterStore = create<CharacterStoreState>((set, get) => ({
  initialized: false,
  characters: [],
  cloudSummaries: [],
  cloudMetaById: {},
  localPendingIds: [],
  activeId: null,
  activeLoading: false,
  activeTab: 'dashboard',
  saveStatus: 'idle',
  lastError: null,
  themePref: getStoredThemePreference(),
  diceLog: [],
  wizardOpen: false,
  disclaimerOpen: false,
  printMode: 'ficha',

  authChecked: false,
  authUser: null,
  googleAuthEnabled: false,
  devAuthEnabled: false,
  authDialogOpen: false,
  shareDialogCharacterId: null,
  importingLocal: false,
  sharedView: null,
  pendingInviteCode: null,
  activeCampaignId: null,
  masterReadOnlyView: null,
  navDepth: 0,
  navMaxDepth: 0,
  navBackLabel: null,
  navForwardLabel: null,
  pendingBestiaryTargetId: null,

  init: async () => {
    if (get().initialized) return;
    if (typeof window !== 'undefined' && !popstateAttached) {
      popstateAttached = true;
      window.addEventListener('popstate', handlePopState);
    }
    urlSyncEnabled = false;
    try {

    const shareId = getSharedIdFromUrl();
    const inviteCode = getInviteCodeFromUrl() ?? getPendingInviteFromStorage();
    const route = getRouteParamsFromUrl();
    if (shareId) {
      set({
        sharedView: { shareId, status: 'loading', sheet: null, updatedAt: null, errorMessage: null },
        activeTab: route.tab && route.tab !== 'partida' ? route.tab : 'principal',
      });
    }

    const me = await fetchAuthMe();
    const authUser = me?.authenticated && me.user ? me.user : null;
    set({
      authChecked: true,
      authUser,
      googleAuthEnabled: me?.googleAuthEnabled ?? false,
      devAuthEnabled: me?.devAuthEnabled ?? false,
    });

    if (shareId) {
      // Bloqueo en cliente: sin sesión válida NO llamamos a /api/public/characters/:shareId
      if (!authUser) {
        set({
          initialized: true,
          authDialogOpen: true,
          sharedView: {
            shareId,
            status: 'auth_required',
            sheet: null,
            updatedAt: null,
            errorMessage: null,
          },
        });
        return;
      }

      try {
        const res = await getPublicSharedCharacter(shareId);
        if ('unauthorized' in res) {
          set({
            initialized: true,
            authUser: null,
            authDialogOpen: true,
            sharedView: {
              shareId,
              status: 'auth_required',
              sheet: null,
              updatedAt: null,
              errorMessage: null,
            },
          });
        } else if ('notFound' in res) {
          set({
            initialized: true,
            sharedView: { shareId, status: 'not_found', sheet: null, updatedAt: null, errorMessage: null },
          });
        } else {
          const clean = sanitizeCharacterPortraits(res.sheet).sheet;
          set({
            initialized: true,
            sharedView: {
              shareId: res.shareId,
              status: 'ready',
              sheet: clean,
              updatedAt: res.updatedAt,
              errorMessage: null,
            },
            activeTab: route.tab && route.tab !== 'partida' ? route.tab : 'principal',
          });
        }
      } catch (err: unknown) {
        set({
          initialized: true,
          sharedView: {
            shareId,
            status: 'error',
            sheet: null,
            updatedAt: null,
            errorMessage: err instanceof Error ? err.message : 'Error al cargar la ficha compartida.',
          },
        });
      }
      return;
    }

    if (inviteCode) {
      setPendingInviteInStorage(inviteCode);
      if (!authUser) {
        await hydrateLocalLibrary(set);
        set({
          pendingInviteCode: inviteCode,
          authDialogOpen: true,
          activeTab: 'campaigns',
        });
        return;
      }
      try {
        await hydrateCloudLibrary(set);
      } catch {
        await hydrateLocalLibrary(set);
      }
      set({
        pendingInviteCode: inviteCode,
        activeTab: 'campaigns',
      });
      return;
    }

    if (authUser) {
      try {
        await hydrateCloudLibrary(set);
      } catch {
        // Fallback seguro si fallara D1
        await hydrateLocalLibrary(set);
      }
    } else {
      await hydrateLocalLibrary(set);
    }

    // Restaurar ubicación exacta tras recargar (campaña, ficha o pestaña)
    if (route.view === 'campaigns') {
      if (route.campaignId && route.masterCharId && authUser) {
        set({ activeCampaignId: route.campaignId, activeTab: 'campaigns' });
        await get().openMasterReadOnlySheet(route.campaignId, route.masterCharId, route.tab ?? 'principal');
      } else {
        set({ activeTab: 'campaigns', activeCampaignId: route.campaignId || null });
      }
      return;
    }
    if (route.view === 'bestiario') {
      set({ activeTab: 'bestiario' });
      return;
    }
    if (route.view === 'wiki') {
      wikiHistoryBridge?.seedEntry({
        slug: route.article,
        title: route.article ?? 'Índice',
        scope: 'todo',
        category: 'todas',
      });
      set({ activeTab: 'wiki' });
      return;
    }

    if (route.charId) {
      const existsLoaded = get().characters.some((c) => c.id === route.charId);
      if (existsLoaded) {
        set({ activeId: route.charId, activeTab: route.tab ?? 'principal' });
        return;
      }
      if (authUser) {
        const fetched = await get().loadFullCharacterById(route.charId);
        if (fetched) {
          set({ activeId: fetched.id, activeTab: route.tab ?? 'principal' });
          return;
        }
      }
      // Si el personaje no existe en esta biblioteca, limpiar URL y volver a inicio
      set({ activeTab: 'dashboard' });
    }
    } finally {
      urlSyncEnabled = true;
      syncUrlFromState(get(), 'replace');
    }
  },

  goHome: async () => {
    const hadShared = Boolean(get().sharedView);
    setPendingInviteInStorage(null);
    set({
      sharedView: null,
      masterReadOnlyView: null,
      activeCampaignId: null,
      pendingInviteCode: null,
      activeTab: 'dashboard',
    });
    if (hadShared && typeof window !== 'undefined') {
      currentAppDepth = 0;
      maxAppDepth = 0;
      appNavLabels = [TAB_LABELS.dashboard];
      window.history.replaceState(
        { anima: buildHistorySnapshot(get(), 0) },
        '',
        window.location.pathname,
      );
      updateNavMetaState(get());
      if (get().authUser) {
        await hydrateCloudLibrary(set).catch(() => undefined);
      } else {
        await hydrateLocalLibrary(set).catch(() => undefined);
      }
    }
  },

  goBack: () => {
    if (typeof window !== 'undefined' && currentAppDepth > 0) {
      window.history.back();
      return;
    }
    const state = get();
    if (state.masterReadOnlyView) {
      state.exitMasterReadOnlySheet();
    } else if (state.activeTab === 'campaigns' && state.activeCampaignId) {
      set({ activeCampaignId: null });
    } else if (state.activeTab !== 'dashboard') {
      set({ activeTab: 'dashboard' });
    }
  },

  goForward: () => {
    if (typeof window !== 'undefined' && currentAppDepth < maxAppDepth) {
      window.history.forward();
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  openBestiaryEntry: (targetId) => set({ activeTab: 'bestiario', pendingBestiaryTargetId: targetId }),
  clearPendingBestiaryTarget: () => set({ pendingBestiaryTargetId: null }),
  setActiveCampaignId: (id) => set({ activeCampaignId: id }),
  clearPendingInvite: () => {
    setPendingInviteInStorage(null);
    removeInviteParamFromUrl();
    set({ pendingInviteCode: null });
  },
  openMasterReadOnlySheet: async (campaignId, characterId, tab = 'principal') => {
    if (!get().authUser) {
      set({ authDialogOpen: true });
      return;
    }
    set({ activeLoading: true, lastError: null });
    try {
      const res = await getCampaignCharacterSheetApi(campaignId, characterId);
      const clean = sanitizeCharacterPortraits(res.sheet).sheet;
      set({
        masterReadOnlyView: {
          campaignId,
          campaignName: res.campaignName,
          ownerName: res.ownerName,
          sheet: clean,
        },
        activeTab: tab === 'partida' ? 'principal' : tab,
        activeLoading: false,
      });
    } catch (err: unknown) {
      set({
        activeLoading: false,
        lastError: err instanceof Error ? err.message : 'No se pudo abrir la ficha del jugador.',
      });
    }
  },
  exitMasterReadOnlySheet: () => {
    const campaignId = get().masterReadOnlyView?.campaignId ?? get().activeCampaignId;
    set({
      masterReadOnlyView: null,
      activeCampaignId: campaignId,
      activeTab: 'campaigns',
    });
  },
  setWizardOpen: (open) => set({ wizardOpen: open }),
  setDisclaimerOpen: (open) => set({ disclaimerOpen: open }),
  setPrintMode: (mode) => set({ printMode: mode }),
  setAuthDialogOpen: (open) => set({ authDialogOpen: open }),
  setShareDialogCharacterId: (id) => set({ shareDialogCharacterId: id }),

  setThemePref: (pref) => {
    applyThemePreference(pref);
    set({ themePref: pref });
  },

  selectCharacter: (id, tab) => {
    const nextTab = tab ?? (get().activeTab === 'dashboard' ? 'principal' : get().activeTab);
    const { authUser, characters } = get();
    const alreadyLoaded = characters.find((c) => c.id === id);

    if (!authUser || alreadyLoaded) {
      set({ activeId: id, activeTab: nextTab, activeLoading: false });
      return;
    }

    set({ activeId: id, activeTab: nextTab, activeLoading: true });
    void getCloudCharacter(id)
      .then(({ character, meta }) => {
        const clean = sanitizeCharacterPortraits(character).sheet;
        set((state) => ({
          characters: [clean, ...state.characters.filter((c) => c.id !== clean.id)],
          cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
          cloudSummaries: upsertSummary(state.cloudSummaries, meta),
          activeLoading: false,
          lastError: null,
        }));
      })
      .catch((err: unknown) => {
        set({
          activeLoading: false,
          activeTab: 'dashboard',
          lastError: err instanceof Error ? err.message : 'No se pudo abrir la ficha.',
        });
      });
  },

  loadFullCharacterById: async (id) => {
    const existing = get().characters.find((c) => c.id === id);
    if (existing) return existing;
    if (!get().authUser) return null;
    try {
      const { character, meta } = await getCloudCharacter(id);
      const clean = sanitizeCharacterPortraits(character).sheet;
      set((state) => ({
        characters: [clean, ...state.characters.filter((c) => c.id !== clean.id)],
        cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
        cloudSummaries: upsertSummary(state.cloudSummaries, meta),
      }));
      return clean;
    } catch {
      return null;
    }
  },

  createCharacter: async (sheet, openTab = 'principal') => {
    const newSheet = sanitizeCharacterPortraits(sheet ?? createBlankCharacter()).sheet;
    if (get().authUser) {
      set({ saveStatus: 'saving', lastError: null });
      try {
        const meta = await saveCloudCharacter(newSheet);
        set((state) => ({
          characters: [newSheet, ...state.characters.filter((c) => c.id !== newSheet.id)],
          cloudSummaries: upsertSummary(state.cloudSummaries, meta),
          cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
          activeId: newSheet.id,
          activeTab: openTab,
          saveStatus: 'saved',
        }));
      } catch (err: unknown) {
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'No se pudo crear la ficha en la nube.',
        });
      }
      return;
    }

    await saveCharacter(newSheet).catch(() => undefined);
    set((state) => ({
      characters: [newSheet, ...state.characters],
      activeId: newSheet.id,
      activeTab: openTab,
      saveStatus: 'saved',
    }));
  },

  duplicateCharacterById: async (id) => {
    const orig = await get().loadFullCharacterById(id);
    if (!orig) return;
    const copy = sanitizeCharacterPortraits(duplicateCharacter(orig)).sheet;
    if (get().authUser) {
      set({ saveStatus: 'saving', lastError: null });
      try {
        const meta = await saveCloudCharacter(copy);
        set((state) => ({
          characters: [copy, ...state.characters],
          cloudSummaries: upsertSummary(state.cloudSummaries, meta),
          cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
          activeId: copy.id,
          saveStatus: 'saved',
        }));
      } catch (err: unknown) {
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'Error al duplicar en la nube.',
        });
      }
      return;
    }

    await saveCharacter(copy).catch(() => undefined);
    set((state) => ({
      characters: [copy, ...state.characters],
      activeId: copy.id,
      saveStatus: 'saved',
    }));
  },

  deleteCharacter: async (id) => {
    if (pendingSaveId === id) {
      clearAllPendingTimers();
    }
    if (get().authUser) {
      try {
        await deleteCloudCharacter(id);
        set((state) => {
          const remainingChars = state.characters.filter((c) => c.id !== id);
          const remainingSummaries = state.cloudSummaries.filter((c) => c.id !== id);
          const nextMeta = { ...state.cloudMetaById };
          delete nextMeta[id];
          const nextActive = state.activeId === id ? (remainingSummaries[0]?.id ?? null) : state.activeId;
          return {
            characters: remainingChars,
            cloudSummaries: remainingSummaries,
            cloudMetaById: nextMeta,
            activeId: nextActive,
            activeTab: remainingSummaries.length === 0 ? 'dashboard' : state.activeTab,
          };
        });
      } catch (err: unknown) {
        set({
          saveStatus: 'error',
          lastError: err instanceof Error ? err.message : 'No se pudo eliminar la ficha en la nube.',
        });
      }
      return;
    }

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
    if (get().sharedView || get().masterReadOnlyView) return; // Solo lectura
    const { activeId, characters, authUser } = get();
    if (!activeId) return;
    const idx = characters.findIndex((c) => c.id === activeId);
    if (idx === -1) return;
    const updatedRaw: CharacterSheet = {
      ...updater(characters[idx]),
      updatedAt: new Date().toISOString(),
    };
    const next = sanitizeCharacterPortraits(updatedRaw).sheet;
    const nextList = [...characters];
    nextList[idx] = next;
    set({ characters: nextList });
    if (authUser) {
      scheduleCloudSave(next, set);
    } else {
      scheduleLocalSave(next, set);
    }
  },

  updateActiveVitals: (updater, patch) => {
    if (get().sharedView || get().masterReadOnlyView) return; // Solo lectura
    const { activeId, characters, authUser } = get();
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
    if (authUser) {
      scheduleCloudVitalsPatch(next.id, patch, next, set);
    } else {
      scheduleLocalSave(next, set);
    }
  },

  retryCloudSync: async () => {
    const { authUser, activeId, characters } = get();
    if (!authUser) return;
    const target = pendingCloudSheet ?? characters.find((c) => c.id === activeId);
    if (!target) return;
    set({ saveStatus: 'saving', lastError: null });
    try {
      const meta = await saveCloudCharacter(target);
      pendingCloudSheet = null;
      set((state) => ({
        saveStatus: 'saved',
        lastError: null,
        cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
        cloudSummaries: upsertSummary(state.cloudSummaries, meta),
      }));
    } catch (err: unknown) {
      set({
        saveStatus: 'error',
        lastError: err instanceof Error ? err.message : 'Error al sincronizar con la nube',
      });
    }
  },

  levelUpActive: (categoryName) => {
    get().updateActive((sheet) => levelUpCharacter(sheet, categoryName));
  },

  exportActiveJson: () => {
    const masterView = get().masterReadOnlyView;
    if (masterView?.sheet) return exportCharacterJson(masterView.sheet);
    const shared = get().sharedView;
    if (shared?.status === 'ready' && shared.sheet) {
      return exportCharacterJson(shared.sheet);
    }
    const active = get().characters.find((c) => c.id === get().activeId);
    return active ? exportCharacterJson(active) : null;
  },

  exportCharacterByIdJson: async (id) => {
    const target = await get().loadFullCharacterById(id);
    return target ? exportCharacterJson(target) : null;
  },

  importJson: async (raw) => {
    const sheet = sanitizeCharacterPortraits(importCharacterJson(raw)).sheet;
    if (get().authUser) {
      set({ saveStatus: 'saving', lastError: null });
      const meta = await saveCloudCharacter(sheet);
      set((state) => ({
        characters: [sheet, ...state.characters.filter((c) => c.id !== sheet.id)],
        cloudSummaries: upsertSummary(state.cloudSummaries, meta),
        cloudMetaById: { ...state.cloudMetaById, [meta.id]: meta },
        activeId: sheet.id,
        activeTab: 'principal',
        saveStatus: 'saved',
      }));
      return sheet;
    }

    await saveCharacter(sheet).catch(() => undefined);
    set((state) => ({
      characters: [sheet, ...state.characters],
      activeId: sheet.id,
      activeTab: 'principal',
      saveStatus: 'saved',
    }));
    return sheet;
  },

  importLocalCharactersToCloud: async () => {
    const { authUser, cloudMetaById } = get();
    if (!authUser) return 0;
    set({ importingLocal: true, lastError: null });
    try {
      const localChars = await listCharacters();
      const pending = localChars
        .filter((c) => !cloudMetaById[c.id])
        .map((c) => sanitizeCharacterPortraits(c).sheet);
      if (pending.length === 0) {
        set({ localPendingIds: [], importingLocal: false });
        return 0;
      }
      const results = await importBatchCloudCharacters(pending);
      const okCount = results.filter((r) => r.status === 'ok').length;
      await hydrateCloudLibrary(set);
      set({ importingLocal: false });
      return okCount;
    } catch (err: unknown) {
      set({
        importingLocal: false,
        lastError: err instanceof Error ? err.message : 'Error al importar fichas locales.',
      });
      return 0;
    }
  },

  toggleShareForCharacter: async (id, isPublic) => {
    if (!get().authUser) {
      set({ authDialogOpen: true });
      return { isPublic: false, shareId: null };
    }
    const res = await setCloudCharacterSharing(id, isPublic);
    set((state) => {
      const prev = state.cloudMetaById[id];
      if (!prev) return state;
      const updatedMeta: CloudCharacterMeta = {
        ...prev,
        isPublic: res.isPublic,
        shareId: res.shareId,
      };
      return {
        cloudMetaById: { ...state.cloudMetaById, [id]: updatedMeta },
        cloudSummaries: upsertSummary(state.cloudSummaries, updatedMeta),
      };
    });
    return res;
  },

  copySharedToLibrary: async () => {
    const shared = get().sharedView;
    if (!shared?.sheet) return;
    const copy = sanitizeCharacterPortraits(duplicateCharacter(shared.sheet)).sheet;
    removeShareParamFromUrl();
    set({ sharedView: null });
    if (get().authUser) {
      await hydrateCloudLibrary(set).catch(() => undefined);
    } else {
      await hydrateLocalLibrary(set).catch(() => undefined);
    }
    await get().createCharacter(copy, 'principal');
  },

  exitSharedView: async () => {
    removeShareParamFromUrl();
    set({ sharedView: null, activeTab: 'dashboard', activeId: null });
    if (get().authUser) {
      await hydrateCloudLibrary(set).catch(() => undefined);
    } else {
      await hydrateLocalLibrary(set).catch(() => undefined);
    }
  },

  logout: async () => {
    clearAllPendingTimers();
    try {
      await logoutCloud();
    } catch {
      // Ignorar fallo de red al cerrar sesión
    }
    set({
      authUser: null,
      activeTab: 'dashboard',
      activeId: null,
      activeCampaignId: null,
      masterReadOnlyView: null,
      pendingInviteCode: null,
      shareDialogCharacterId: null,
      cloudSummaries: [],
      cloudMetaById: {},
      localPendingIds: [],
    });
    await hydrateLocalLibrary(set);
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
  if (state.masterReadOnlyView?.sheet) {
    return state.masterReadOnlyView.sheet;
  }
  if (state.sharedView?.status === 'ready' && state.sharedView.sheet) {
    return state.sharedView.sheet;
  }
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

// Mantener la URL y el historial del navegador sincronizados con la vista/ficha/campaña/wiki activa
useCharacterStore.subscribe((state, prevState) => {
  if (
    state.initialized &&
    (state.activeTab !== prevState.activeTab ||
      state.activeId !== prevState.activeId ||
      state.activeCampaignId !== prevState.activeCampaignId ||
      state.masterReadOnlyView !== prevState.masterReadOnlyView ||
      state.sharedView !== prevState.sharedView ||
      state.initialized !== prevState.initialized)
  ) {
    syncUrlFromState(state, prevState.initialized ? 'push' : 'replace');
  }
});
