import * as React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  Cloud,
  Copy,
  Download,
  FileSpreadsheet,
  Flame,
  Globe,
  Info,
  Library,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Play,
  Printer,
  RefreshCw,
  ScrollText,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
  Sun,
  Swords,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import { validateCharacterRules } from '@/engine';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import { subscribeWikiQuickView } from '@/ui/lib/wikiBridge';
import {
  computeCached,
  selectActiveSheet,
  useCharacterStore,
  type ActiveTab,
} from '@/store/useCharacterStore';
import type { AnimaBook } from '@/ui/primitives/AnimaOrnament';
import { BreadcrumbBar, type BreadcrumbItem } from '@/ui/primitives/Breadcrumb';
import { Button } from '@/ui/primitives/ui';
import { AuthDialog } from '@/ui/components/AuthDialog';
import { CampaignInviteDialog } from '@/ui/components/CampaignInviteDialog';
import { ShareSheetDialog } from '@/ui/components/ShareSheetDialog';
import { ValidationPanel } from '@/ui/components/ValidationPanel';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import { DashboardView } from '@/ui/components/DashboardView';
import { PrincipalView } from '@/ui/components/PrincipalView';

const PDsUnifiedView = React.lazy(() =>
  import('@/ui/components/PDsUnifiedView').then((m) => ({ default: m.PDsUnifiedView })),
);
const CombateView = React.lazy(() =>
  import('@/ui/components/CombateView').then((m) => ({ default: m.CombateView })),
);
const KiView = React.lazy(() =>
  import('@/ui/components/KiView').then((m) => ({ default: m.KiView })),
);
const MagiaView = React.lazy(() =>
  import('@/ui/components/MagiaView').then((m) => ({ default: m.MagiaView })),
);
const PsiquicosView = React.lazy(() =>
  import('@/ui/components/PsiquicosView').then((m) => ({ default: m.PsiquicosView })),
);
const VentajasElanView = React.lazy(() =>
  import('@/ui/components/VentajasElanView').then((m) => ({ default: m.VentajasElanView })),
);
const PersonalizacionView = React.lazy(() =>
  import('@/ui/components/PersonalizacionView').then((m) => ({ default: m.PersonalizacionView })),
);
const ResumenGeneralView = React.lazy(() =>
  import('@/ui/components/ResumenGeneralView').then((m) => ({ default: m.ResumenGeneralView })),
);
const ModoPartidaView = React.lazy(() =>
  import('@/ui/components/ModoPartidaView').then((m) => ({ default: m.ModoPartidaView })),
);
const PrintSheetView = React.lazy(() =>
  import('@/ui/components/PrintSheetView').then((m) => ({ default: m.PrintSheetView })),
);
const CharacterWizardDialog = React.lazy(() =>
  import('@/ui/components/CharacterWizardDialog').then((m) => ({ default: m.CharacterWizardDialog })),
);
const DisclaimerDialog = React.lazy(() =>
  import('@/ui/components/DisclaimerDialog').then((m) => ({ default: m.DisclaimerDialog })),
);
const CampaignsView = React.lazy(() =>
  import('@/ui/components/CampaignsView').then((m) => ({ default: m.CampaignsView })),
);
const BestiarioView = React.lazy(() =>
  import('@/ui/components/BestiarioView').then((m) => ({ default: m.BestiarioView })),
);
const WikiView = React.lazy(() =>
  import('@/ui/components/wiki/WikiView').then((m) => ({ default: m.WikiView })),
);
const GlobalSearchDialog = React.lazy(() =>
  import('@/ui/components/GlobalSearchDialog').then((m) => ({ default: m.GlobalSearchDialog })),
);
const WikiQuickViewDrawer = React.lazy(() =>
  import('@/ui/components/wiki/WikiQuickViewDrawer').then((m) => ({
    default: m.WikiQuickViewDrawer,
  })),
);

function ViewSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Cargando sección">
      <div className="h-7 w-48 rounded-[2px] bg-surface-elevated" />
      <div className="h-44 anima-plate" />
      <div className="h-56 anima-plate" />
    </div>
  );
}

interface SheetTabItem {
  id: ActiveTab;
  label: string;
  book: AnimaBook;
  icon: React.ComponentType<{ className?: string }>;
  activeDot?: boolean;
  dotColor?: string;
}

function getBookForTab(tab: ActiveTab): AnimaBook {
  if (tab === 'ki') return 'dominus';
  if (tab === 'misticos') return 'arcana';
  if (tab === 'psiquicos') return 'psychic';
  if (tab === 'elan') return 'elan';
  return 'core';
}

export function App() {
  const initialized = useCharacterStore((s) => s.initialized);
  const init = useCharacterStore((s) => s.init);
  const activeTab = useCharacterStore((s) => s.activeTab);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const activeLoading = useCharacterStore((s) => s.activeLoading);
  const saveStatus = useCharacterStore((s) => s.saveStatus);
  const lastError = useCharacterStore((s) => s.lastError);
  const retryCloudSync = useCharacterStore((s) => s.retryCloudSync);
  const themePref = useCharacterStore((s) => s.themePref);
  const setThemePref = useCharacterStore((s) => s.setThemePref);
  const wizardOpen = useCharacterStore((s) => s.wizardOpen);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);
  const disclaimerOpen = useCharacterStore((s) => s.disclaimerOpen);
  const setDisclaimerOpen = useCharacterStore((s) => s.setDisclaimerOpen);
  const authUser = useCharacterStore((s) => s.authUser);
  const authDialogOpen = useCharacterStore((s) => s.authDialogOpen);
  const setAuthDialogOpen = useCharacterStore((s) => s.setAuthDialogOpen);
  const shareDialogCharacterId = useCharacterStore((s) => s.shareDialogCharacterId);
  const setShareDialogCharacterId = useCharacterStore((s) => s.setShareDialogCharacterId);
  const logout = useCharacterStore((s) => s.logout);
  const sharedView = useCharacterStore((s) => s.sharedView);
  const copySharedToLibrary = useCharacterStore((s) => s.copySharedToLibrary);
  const exitSharedView = useCharacterStore((s) => s.exitSharedView);
  const masterReadOnlyView = useCharacterStore((s) => s.masterReadOnlyView);
  const exitMasterReadOnlySheet = useCharacterStore((s) => s.exitMasterReadOnlySheet);
  const pendingInviteCode = useCharacterStore((s) => s.pendingInviteCode);
  const clearPendingInvite = useCharacterStore((s) => s.clearPendingInvite);
  const activeCampaignId = useCharacterStore((s) => s.activeCampaignId);
  const setActiveCampaignId = useCharacterStore((s) => s.setActiveCampaignId);
  const navDepth = useCharacterStore((s) => s.navDepth);
  const navMaxDepth = useCharacterStore((s) => s.navMaxDepth);
  const navBackLabel = useCharacterStore((s) => s.navBackLabel);
  const navForwardLabel = useCharacterStore((s) => s.navForwardLabel);
  const goBack = useCharacterStore((s) => s.goBack);
  const goForward = useCharacterStore((s) => s.goForward);
  const goHome = useCharacterStore((s) => s.goHome);
  const exportActiveJson = useCharacterStore((s) => s.exportActiveJson);
  const activeSheet = useCharacterStore(selectActiveSheet);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    outcome: XlsmExportOutcome | null;
  } | null>(null);
  const [xlsmExporting, setXlsmExporting] = React.useState(false);
  const [copyingShared, setCopyingShared] = React.useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = React.useState(false);
  const [wikiQuickViewMounted, setWikiQuickViewMounted] = React.useState(false);
  const sharedScopeRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    return subscribeWikiQuickView(() => {
      setWikiQuickViewMounted(true);
    });
  }, []);

  // Atajos globales de teclado: Ctrl+K / Cmd+K (buscador global) y '/' (enfocar búsqueda local)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((open) => !open);
        return;
      }

      if (e.key === '/' && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const localSearch = document.querySelector<HTMLInputElement>(
          'main input[type="search"]:not([disabled])',
        );
        if (localSearch) {
          e.preventDefault();
          localSearch.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isSharedMode = Boolean(sharedView);
  const isSharedReady = sharedView?.status === 'ready' && Boolean(sharedView.sheet);
  const isMasterReadOnly = Boolean(masterReadOnlyView);
  const isReadOnlySheet = isSharedReady || isMasterReadOnly;
  const isAnyReadOnlyMode = isSharedMode || isMasterReadOnly;

  const computed = React.useMemo(() => (activeSheet ? computeCached(activeSheet) : null), [activeSheet]);
  const validationReport = React.useMemo(
    () => (activeSheet && computed ? validateCharacterRules(activeSheet, computed) : null),
    [activeSheet, computed],
  );

  React.useEffect(() => {
    void init();
  }, [init]);

  // En vista compartida o vista de Máster de solo lectura, bloquear controles de edición manteniendo pestañas y consultas activas.
  React.useEffect(() => {
    if (!isReadOnlySheet || !sharedScopeRef.current) return;
    const container = sharedScopeRef.current;
    const lockInputs = () => {
      container.querySelectorAll('input, textarea, select').forEach((el) => {
        if (!el.closest('[data-allow-readonly]')) {
          (el as HTMLInputElement).disabled = true;
        }
      });
    };
    lockInputs();
    const obs = new MutationObserver(lockInputs);
    obs.observe(container, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [isReadOnlySheet, activeTab]);

  const cycleTheme = () => {
    const next = themePref === 'light' ? 'dark' : themePref === 'dark' ? 'system' : 'light';
    setThemePref(next);
  };

  const handleExportJson = () => {
    const raw = exportActiveJson();
    if (!raw || !activeSheet) return;
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeSheet.general.nombre || 'personaje').replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_')}.anima.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  const handleExportXlsm = async () => {
    if (!activeSheet || xlsmExporting) return;
    setXlsmExporting(true);
    try {
      const outcome = await runXlsmExport(activeSheet);
      if (!outcome) {
        setXlsmModal({ mode: 'missing-template', outcome: null });
      } else {
        setXlsmModal({ mode: 'done', outcome });
      }
    } finally {
      setXlsmExporting(false);
    }
  };

  const inSheetCalc =
    initialized &&
    (isReadOnlySheet ||
      (activeTab !== 'dashboard' &&
        activeTab !== 'campaigns' &&
        activeTab !== 'bestiario' &&
        activeTab !== 'wiki' &&
        Boolean(activeSheet))) &&
    Boolean(computed);

  React.useEffect(() => {
    if (!initialized || typeof document === 'undefined' || activeTab === 'wiki') return;
    const labelMap: Record<ActiveTab, string> = {
      dashboard: 'Inicio',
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
    if (inSheetCalc && computed) {
      document.title = `${labelMap[activeTab]} · ${computed.resumen.nombre} — Anima: Beyond Fantasy`;
    } else if (activeTab === 'bestiario') {
      document.title = 'Bestiario — Anima: Beyond Fantasy';
    } else if (activeTab === 'campaigns') {
      document.title = 'Campañas — Anima: Beyond Fantasy';
    } else {
      document.title = 'Anima: Beyond Fantasy — Hoja de Personaje';
    }
  }, [initialized, activeTab, inSheetCalc, computed]);

  if (!initialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background text-muted text-sm font-display">
        Abriendo grimorio de Anima: Beyond Fantasy v8.7.0…
      </div>
    );
  }

  const inSheet =
    (isReadOnlySheet ||
      (activeTab !== 'dashboard' &&
        activeTab !== 'campaigns' &&
        activeTab !== 'bestiario' &&
        activeTab !== 'wiki' &&
        Boolean(activeSheet))) &&
    Boolean(computed);
  const activeBook = getBookForTab(activeTab);

  const hasKiActive = Boolean(
    computed && (computed.ki.kiTotal > 0 || computed.ki.cmUsado > 0 || computed.ki.tecnicas.length > 0),
  );
  const hasMagicActive = Boolean(
    computed &&
      activeSheet &&
      (computed.dev.pdPrimariasMagia > 0 ||
        activeSheet.misticos.vias.length > 0 ||
        activeSheet.ventajas.includes('Don')),
  );
  const hasPsiActive = Boolean(
    computed &&
      activeSheet &&
      (computed.psychic.cvGastados > 0 || activeSheet.psiquicos.disciplinas.length > 0),
  );
  const hasElanActive = Boolean(activeSheet && activeSheet.elan.entradas.length > 0);

  const sheetTabs: SheetTabItem[] = [
    { id: 'principal', label: 'Principal', book: 'core', icon: UserCheck },
    { id: 'pds', label: 'PDs', book: 'core', icon: BarChart3 },
    { id: 'combate', label: 'Combate', book: 'core', icon: Swords },
    { id: 'ki', label: 'Ki', book: 'dominus', icon: Flame, activeDot: hasKiActive, dotColor: 'bg-ki' },
    { id: 'misticos', label: 'Místicos', book: 'arcana', icon: Wand2, activeDot: hasMagicActive, dotColor: 'bg-magic' },
    { id: 'psiquicos', label: 'Psíquicos', book: 'psychic', icon: Brain, activeDot: hasPsiActive, dotColor: 'bg-psychic' },
    { id: 'elan', label: 'Elan', book: 'elan', icon: Star, activeDot: hasElanActive, dotColor: 'bg-elan' },
    { id: 'personalizacion', label: 'Personalización', book: 'core', icon: SlidersHorizontal },
    { id: 'resumen', label: 'Resumen', book: 'core', icon: ScrollText },
  ];

  const syncLabel = !authUser
    ? saveStatus === 'saving'
      ? 'Guardando…'
      : saveStatus === 'error'
        ? 'Error local'
        : 'Local'
    : saveStatus === 'saving'
      ? 'Guardando…'
      : saveStatus === 'error'
        ? 'Error al sincronizar'
        : 'En la nube';

  const activeTabLabel =
    sheetTabs.find((t) => t.id === activeTab)?.label ??
    (activeTab === 'partida'
      ? 'Modo Partida'
      : activeTab === 'impresion'
        ? 'PDF / Impresión'
        : activeTab === 'bestiario'
          ? 'Bestiario'
          : activeTab === 'campaigns'
            ? 'Campañas'
            : 'Inicio');

  const appBreadcrumbItems: BreadcrumbItem[] = (() => {
    if (activeTab === 'wiki' || activeTab === 'dashboard' || activeTab === 'impresion') return [];
    if (activeTab === 'campaigns' && activeCampaignId) return [];
    if (isMasterReadOnly && masterReadOnlyView && computed) {
      return [
        {
          label: 'Campañas',
          href: '/?view=campaigns',
          onSelect: () => exitMasterReadOnlySheet(),
        },
        {
          label: masterReadOnlyView.campaignName,
          href: `/?view=campaigns&campaign=${masterReadOnlyView.campaignId}`,
          onSelect: () => exitMasterReadOnlySheet(),
        },
        {
          label: computed.resumen.nombre,
          onSelect: () => setActiveTab('principal'),
        },
        { label: activeTabLabel },
      ];
    }
    if (isSharedReady && computed) {
      return [
        { label: 'Ficha compartida', onSelect: () => void exitSharedView() },
        { label: computed.resumen.nombre, onSelect: () => setActiveTab('principal') },
        { label: activeTabLabel },
      ];
    }
    if (activeTab === 'bestiario') {
      return [
        { label: 'Inicio', href: '/', onSelect: () => void goHome() },
        { label: 'Bestiario', href: '/?view=bestiario' },
      ];
    }
    if (activeTab === 'campaigns') {
      return [
        { label: 'Inicio', href: '/', onSelect: () => void goHome() },
        { label: 'Campañas', href: '/?view=campaigns' },
      ];
    }
    if (inSheet && activeSheet && computed) {
      return [
        { label: 'Inicio', href: '/', onSelect: () => setActiveTab('dashboard') },
        {
          label: computed.resumen.nombre,
          href: `/?char=${activeSheet.id}&tab=principal`,
          onSelect: () => setActiveTab('principal'),
        },
        { label: activeTabLabel },
      ];
    }
    return [];
  })();

  return (
    <div data-book={activeBook} className="min-h-dvh flex flex-col bg-background text-foreground">
      {/* Barra superior sobria estilo libro impreso (~44px) */}
      <header className="no-print sticky top-0 z-30 border-b border-border-strong bg-surface">
        <div className="max-w-[1600px] mx-auto h-11 px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Izquierda: volver / marca / identidad */}
          <div className="flex items-center gap-2.5 min-w-0">
            {inSheet && !isAnyReadOnlyMode && (
              <Button
                size="sm"
                variant="ghost"
                className="shrink-0 px-1.5"
                onClick={() => setActiveTab('dashboard')}
                aria-label="Volver a Mis Personajes"
                title="Volver a Mis Personajes"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Biblioteca</span>
              </Button>
            )}
            <button
              type="button"
              onClick={() => void goHome()}
              aria-label="Ir al inicio"
              title="Ir al inicio (Mis Personajes)"
              className="flex items-center gap-2 shrink-0 cursor-pointer rounded-[2px] hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="h-6 w-6 rounded-[2px] border border-brass bg-primary-solid text-primary-foreground flex items-center justify-center font-title font-bold text-xs leading-none">
                A
              </span>
              <span className="font-title font-semibold tracking-[0.08em] text-[13.5px] text-primary leading-none hidden sm:inline">
                ANIMA
              </span>
              {!inSheet && (
                <span className="text-[11px] text-muted hidden sm:inline border-l border-border pl-2">
                  Beyond Fantasy · v8.7.0
                </span>
              )}
            </button>

            {!isAnyReadOnlyMode && !inSheet && (
              <nav aria-label="Secciones principales" className="hidden md:flex items-center gap-1 pl-2 border-l border-border">
                <Button
                  size="sm"
                  variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setActiveTab('dashboard')}
                >
                  Personajes
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'campaigns' ? 'secondary' : 'ghost'}
                  className="h-7 px-2 text-xs"
                  onClick={() => {
                    setActiveCampaignId(null);
                    setActiveTab('campaigns');
                  }}
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Campañas</span>
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'bestiario' ? 'secondary' : 'ghost'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setActiveTab('bestiario')}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bestiario</span>
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'wiki' ? 'secondary' : 'ghost'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setActiveTab('wiki')}
                >
                  <Library className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Wiki</span>
                </Button>
              </nav>
            )}

            {inSheet && activeSheet && computed && (
              <div className="hidden md:flex items-baseline gap-2 pl-2.5 border-l border-border min-w-0">
                <span className="font-display font-semibold text-[15px] text-foreground truncate max-w-44">
                  {computed.resumen.nombre}
                </span>
                <span className="text-[11px] text-muted truncate hidden xl:inline">
                  {activeSheet.general.raza} · {formatCategoryAndLevel(computed)}
                </span>
              </div>
            )}
          </div>

          {/* Centro: ledger compacto de estado */}
          {inSheet && activeSheet && computed && (
            <div className="hidden lg:flex items-center gap-3 text-xs tabular-nums shrink-0 text-muted">
              <span>
                PDs{' '}
                <strong className={computed.dev.pdLibres < 0 ? 'text-danger font-semibold' : 'text-foreground font-semibold'}>
                  {computed.dev.pdGastadosTotal}/{computed.dev.pdTotales}
                </strong>
              </span>
              <span className="h-3 w-px bg-border-strong/50" aria-hidden="true" />
              <span>
                PV <strong className="text-foreground font-semibold">{computed.char.pv.total}</strong>
              </span>
              <span className="h-3 w-px bg-border-strong/50" aria-hidden="true" />
              <span>
                Turno <strong className="text-foreground font-semibold">{computed.char.turnoNatural.total}</strong>
              </span>
            </div>
          )}

          {/* Derecha: buscador global + wiki + validación + utilidades + sincronización + sesión */}
          <div className="flex items-center gap-1 shrink-0">
            {inSheet && !isAnyReadOnlyMode && (
              <Button
                size="icon"
                variant="ghost"
                className="hidden sm:inline-flex"
                onClick={() => setActiveTab('wiki')}
                aria-label="Abrir Wiki Enciclopédica"
                title="Abrir Wiki Enciclopédica"
              >
                <Library className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 text-[11px] gap-1.5"
              onClick={() => setGlobalSearchOpen(true)}
              aria-label="Buscador global (Ctrl+K)"
              title="Buscador global del compendio (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Buscar</span>
              <kbd className="hidden xl:inline text-[9.5px] font-mono text-muted border border-border rounded-[2px] px-1">
                Ctrl+K
              </kbd>
            </Button>
            {inSheet && activeSheet && validationReport && !isAnyReadOnlyMode && (
              <ValidationPanel sheet={activeSheet} report={validationReport} />
            )}
            {inSheet && activeSheet && !isAnyReadOnlyMode && (
              <Button
                size="sm"
                variant="ghost"
                className="hidden sm:inline-flex px-2"
                onClick={() => setShareDialogCharacterId(activeSheet.id)}
                title="Compartir enlace público de solo lectura"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Compartir</span>
              </Button>
            )}
            {inSheet && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:inline-flex"
                  onClick={() => void handleExportXlsm()}
                  disabled={xlsmExporting}
                  aria-label="Exportar .xlsm"
                  title="Exportar Excel (.xlsm)"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:inline-flex"
                  onClick={handleExportJson}
                  aria-label="Exportar JSON"
                  title="Exportar JSON"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </>
            )}

            {inSheet && !isAnyReadOnlyMode && (
              authUser && saveStatus === 'error' ? (
                <button
                  type="button"
                  onClick={() => void retryCloudSync()}
                  title={lastError ?? 'Reintentar sincronización'}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border border-danger/35 bg-danger-soft text-[10.5px] font-medium text-danger cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Reintentar</span>
                </button>
              ) : (
                <span
                  className="hidden xl:inline-flex items-center gap-1 px-1.5 text-[10.5px] text-muted"
                  title={lastError ?? undefined}
                >
                  {authUser ? (
                    <Cloud className={`h-3 w-3 ${saveStatus === 'saving' ? 'text-warning' : 'text-success'}`} aria-hidden="true" />
                  ) : (
                    <Check className="h-3 w-3 text-success" aria-hidden="true" />
                  )}
                  {syncLabel}
                </span>
              )
            )}

            {!isAnyReadOnlyMode && (
              authUser ? (
                <div className="hidden sm:inline-flex items-center gap-1 pl-1.5 ml-1 border-l border-border">
                  {authUser.avatarUrl && (
                    <img
                      src={authUser.avatarUrl}
                      alt={authUser.displayName}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-5 w-5 rounded-full border border-brass/60 object-cover"
                    />
                  )}
                  <span className="text-[11px] font-medium text-foreground max-w-28 truncate hidden md:inline">
                    {authUser.displayName}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => void logout()}
                    aria-label="Cerrar sesión"
                    title="Cerrar sesión"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="hidden sm:inline-flex ml-1 h-7 px-2 text-[11px]"
                  onClick={() => setAuthDialogOpen(true)}
                >
                  <LogIn className="h-3 w-3" aria-hidden="true" />
                  <span>Iniciar sesión</span>
                </Button>
              )
            )}

            <Button
              size="icon"
              variant="ghost"
              onClick={cycleTheme}
              aria-label={`Cambiar tema (actual: ${themePref})`}
              title={`Tema: ${themePref === 'light' ? 'Pergamino Core Exxet (Claro)' : themePref === 'dark' ? 'Grimorio Oscuro' : 'Sistema'}`}
            >
              {themePref === 'light' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : themePref === 'dark' ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        {/* Banda editorial superior para vista de Máster de solo lectura */}
        {isMasterReadOnly && masterReadOnlyView && computed && (
          <div
            data-testid="master-readonly-banner"
            className="border-t border-brass/70 bg-surface-elevated"
          >
            <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-foreground min-w-0">
                <Users className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span className="font-display font-semibold truncate">
                  Vista de Máster (solo lectura) · {computed.resumen.nombre} (de {masterReadOnlyView.ownerName}) · {masterReadOnlyView.campaignName}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button size="sm" onClick={exitMasterReadOnlySheet}>
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  Volver a la campaña
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={xlsmExporting}
                  onClick={() => void handleExportXlsm()}
                >
                  <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                  Exportar .xlsm
                </Button>
                <Button size="sm" variant="outline" onClick={() => setActiveTab('impresion')}>
                  <Printer className="h-3 w-3" aria-hidden="true" />
                  PDF / Impresión
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Banda editorial superior para enlaces compartidos en solo lectura */}
        {isSharedReady && activeSheet && computed && (
          <div
            data-testid="shared-readonly-banner"
            className="border-t border-brass/70 bg-surface-elevated"
          >
            <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-foreground min-w-0">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span className="font-display font-semibold truncate">
                  Ficha compartida (solo lectura) · {computed.resumen.nombre}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  disabled={copyingShared}
                  onClick={() => {
                    setCopyingShared(true);
                    void copySharedToLibrary().finally(() => setCopyingShared(false));
                  }}
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  {copyingShared ? 'Guardando copia…' : 'Guardar copia en mi biblioteca'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={xlsmExporting}
                  onClick={() => void handleExportXlsm()}
                >
                  <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                  Exportar .xlsm
                </Button>
                <Button size="sm" variant="outline" onClick={() => setActiveTab('impresion')}>
                  <Printer className="h-3 w-3" aria-hidden="true" />
                  PDF / Impresión
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void exitSharedView()}>
                  Ir a mi biblioteca
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Tira horizontal de pestañas de hojas tipo libro Excel (sin barra lateral) */}
        {inSheet && (
          <div className="border-t border-border" style={{ backgroundColor: 'var(--tab-bar)' }}>
            <nav
              aria-label="Navegación de hojas"
              className="tab-strip max-w-[1600px] mx-auto px-2 sm:px-5 pt-1 flex items-end justify-between gap-2"
            >
              <div className="flex items-end gap-0.5 shrink-0">
                {sheetTabs.map(({ id, label, book, icon: Icon, activeDot, dotColor }) => {
                  const selected = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-book={book}
                      onClick={() => setActiveTab(id)}
                      aria-current={selected ? 'page' : undefined}
                      className={`sheet-tab flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'text-foreground'
                          : 'text-muted hover:text-foreground hover:bg-surface/45 font-medium'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
                      <span>{label}</span>
                      {activeDot && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColor ?? 'bg-brass'}`}
                          title="Rama activa"
                          aria-label="Rama activa"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-end gap-0.5 shrink-0 pl-2 border-l border-border/70">
                {!isAnyReadOnlyMode && (
                  <button
                    type="button"
                    data-book="core"
                    onClick={() => setActiveTab('partida')}
                    aria-current={activeTab === 'partida' ? 'page' : undefined}
                    className={`sheet-tab flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] cursor-pointer whitespace-nowrap shrink-0 ${
                      activeTab === 'partida'
                        ? 'text-foreground'
                        : 'text-success hover:bg-surface/45 font-medium'
                    }`}
                  >
                    <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Modo Partida</span>
                  </button>
                )}
                <button
                  type="button"
                  data-book="core"
                  onClick={() => setActiveTab('impresion')}
                  aria-current={activeTab === 'impresion' ? 'page' : undefined}
                  className={`sheet-tab flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'impresion'
                      ? 'text-foreground'
                      : 'text-muted hover:text-foreground hover:bg-surface/45 font-medium'
                  }`}
                >
                  <Printer className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">PDF / Imprimir</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Lienzo completo de hoja */}
      <main className={`flex-1 min-w-0 px-2.5 sm:px-4 lg:px-5 py-3 ${!isAnyReadOnlyMode ? 'mobile-safe-main' : ''}`}>
        <div className="max-w-[1600px] mx-auto">
          {appBreadcrumbItems.length > 0 && (
            <BreadcrumbBar
              items={appBreadcrumbItems}
              showHistoryControls={!isSharedReady}
              canGoBack={navDepth > 0 || activeTab !== 'dashboard'}
              backLabel={navBackLabel ? `Volver a ${navBackLabel}` : 'Volver a Mis Personajes'}
              onBack={goBack}
              canGoForward={navDepth < navMaxDepth}
              forwardLabel={navForwardLabel ? `Ir adelante a ${navForwardLabel}` : 'Ir adelante'}
              onForward={goForward}
              className="mb-2"
            />
          )}
          {sharedView && sharedView.status === 'auth_required' ? (
            <div
              data-testid="shared-auth-required"
              className="max-w-lg mx-auto my-12 anima-plate p-6 text-center space-y-3"
            >
              <Globe className="h-8 w-8 text-primary mx-auto" aria-hidden="true" />
              <h1 className="font-title text-xl font-semibold text-foreground">
                Sesión requerida
              </h1>
              <p className="text-sm text-muted leading-relaxed">
                Debes iniciar sesión con Google para abrir esta ficha compartida en solo lectura.
                Tus fichas locales en este navegador siguen disponibles en modo invitado.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button onClick={() => setAuthDialogOpen(true)}>
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Iniciar sesión con Google
                </Button>
                <Button variant="secondary" onClick={() => void exitSharedView()}>
                  Ir a mi biblioteca local
                </Button>
              </div>
            </div>
          ) : sharedView && (sharedView.status === 'not_found' || sharedView.status === 'error') ? (
            <div className="max-w-lg mx-auto my-12 anima-plate p-6 text-center space-y-3">
              <AlertCircle className="h-8 w-8 text-danger mx-auto" aria-hidden="true" />
              <h1 className="font-title text-xl font-semibold text-foreground">
                Enlace no disponible
              </h1>
              <p className="text-sm text-muted leading-relaxed">
                {sharedView.status === 'not_found'
                  ? 'Esta ficha compartida no existe o su propietario ha desactivado el enlace público.'
                  : sharedView.errorMessage ?? 'No se pudo recuperar la ficha compartida.'}
              </p>
              <div className="pt-2">
                <Button onClick={() => void exitSharedView()}>Ir a mi biblioteca</Button>
              </div>
            </div>
          ) : activeLoading ? (
            <ViewSkeleton />
          ) : activeTab === 'campaigns' && !isReadOnlySheet ? (
            <React.Suspense fallback={<ViewSkeleton />}>
              <CampaignsView />
            </React.Suspense>
          ) : activeTab === 'bestiario' && !isReadOnlySheet ? (
            <React.Suspense fallback={<ViewSkeleton />}>
              <BestiarioView />
            </React.Suspense>
          ) : activeTab === 'wiki' && !isReadOnlySheet ? (
            <React.Suspense fallback={<ViewSkeleton />}>
              <WikiView onOpenSearch={() => setGlobalSearchOpen(true)} />
            </React.Suspense>
          ) : !inSheet || !activeSheet || !computed ? (
            <DashboardView />
          ) : (
            <div
              ref={isReadOnlySheet ? sharedScopeRef : undefined}
              data-shared-readonly={isReadOnlySheet ? 'true' : undefined}
            >
              {activeTab === 'principal' ? (
                <PrincipalView sheet={activeSheet} computed={computed} />
              ) : (
                <React.Suspense fallback={<ViewSkeleton />}>
                  {activeTab === 'pds' ? (
                    <PDsUnifiedView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'combate' ? (
                    <CombateView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'ki' ? (
                    <KiView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'misticos' ? (
                    <MagiaView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'psiquicos' ? (
                    <PsiquicosView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'elan' ? (
                    <VentajasElanView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'personalizacion' ? (
                    <PersonalizacionView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'resumen' ? (
                    <ResumenGeneralView sheet={activeSheet} computed={computed} />
                  ) : activeTab === 'partida' && !isAnyReadOnlyMode ? (
                    <ModoPartidaView sheet={activeSheet} computed={computed} />
                  ) : (
                    <PrintSheetView sheet={activeSheet} computed={computed} />
                  )}
                </React.Suspense>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Barra de navegación inferior móvil (PWA / accesibilidad táctil >= 44px) */}
      {!isAnyReadOnlyMode && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden no-print fixed bottom-0 inset-x-0 z-30 border-t border-border-strong bg-surface/95 backdrop-blur-sm mobile-bottom-nav"
        >
          <div className="grid grid-cols-5 gap-0.5 px-1 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-[2px] text-[10px] font-medium cursor-pointer ${
                activeTab === 'dashboard' ? 'text-primary bg-primary-soft/60 font-semibold' : 'text-muted'
              }`}
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Fichas</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveCampaignId(null);
                setActiveTab('campaigns');
              }}
              aria-current={activeTab === 'campaigns' ? 'page' : undefined}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-[2px] text-[10px] font-medium cursor-pointer ${
                activeTab === 'campaigns' ? 'text-primary bg-primary-soft/60 font-semibold' : 'text-muted'
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Campañas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bestiario')}
              aria-current={activeTab === 'bestiario' ? 'page' : undefined}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-[2px] text-[10px] font-medium cursor-pointer ${
                activeTab === 'bestiario' ? 'text-primary bg-primary-soft/60 font-semibold' : 'text-muted'
              }`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Bestiario</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wiki')}
              aria-current={activeTab === 'wiki' ? 'page' : undefined}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-[2px] text-[10px] font-medium cursor-pointer ${
                activeTab === 'wiki' ? 'text-primary bg-primary-soft/60 font-semibold' : 'text-muted'
              }`}
            >
              <Library className="h-4 w-4" aria-hidden="true" />
              <span>Wiki</span>
            </button>
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-[2px] text-[10px] font-medium text-muted cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Buscar</span>
            </button>
          </div>
        </nav>
      )}

      {/* Pie discreto con créditos */}
      <footer className="no-print hidden md:block border-t border-border/60 py-2 px-4 text-[11px] text-muted">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Ficha Anima: Beyond Fantasy · Paridad exacta con v8.7.0 ·{' '}
            {authUser ? 'Sincronizado en Cloudflare D1' : 'Guardado local en IndexedDB'}
          </span>
          <button
            type="button"
            onClick={() => setDisclaimerOpen(true)}
            className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer underline"
          >
            <Info className="h-3 w-3" aria-hidden="true" />
            Créditos y aviso legal
          </button>
        </div>
      </footer>

      <React.Suspense fallback={null}>
        {wizardOpen && <CharacterWizardDialog open={wizardOpen} onClose={() => setWizardOpen(false)} />}
        {disclaimerOpen && <DisclaimerDialog open={disclaimerOpen} onClose={() => setDisclaimerOpen(false)} />}
        {globalSearchOpen && (
          <GlobalSearchDialog open={globalSearchOpen} onClose={() => setGlobalSearchOpen(false)} />
        )}
        {wikiQuickViewMounted && <WikiQuickViewDrawer />}
      </React.Suspense>

      <AuthDialog open={authDialogOpen} onClose={() => setAuthDialogOpen(false)} />

      <CampaignInviteDialog
        inviteCode={authUser ? pendingInviteCode : null}
        onClose={clearPendingInvite}
        onJoined={(campaignId) => {
          clearPendingInvite();
          setActiveCampaignId(campaignId);
          setActiveTab('campaigns');
        }}
      />

      <ShareSheetDialog
        characterId={shareDialogCharacterId}
        onClose={() => setShareDialogCharacterId(null)}
      />

      {xlsmModal && activeSheet && (
        <XlsmExportDialog
          open
          mode={xlsmModal.mode}
          characterName={activeSheet.general.nombre}
          outcome={xlsmModal.outcome}
          onClose={() => setXlsmModal(null)}
          onTemplateSelected={async (file) => {
            const outcome = await saveTemplateAndExport(file, activeSheet);
            setXlsmModal({ mode: 'done', outcome });
          }}
        />
      )}
    </div>
  );
}
export default App;
