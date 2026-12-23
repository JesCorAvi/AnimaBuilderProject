import * as React from 'react';
import {
  ArrowLeft,
  BarChart3,
  Brain,
  Check,
  Download,
  Flame,
  Info,
  Menu,
  Monitor,
  Moon,
  Play,
  Printer,
  ScrollText,
  Star,
  Sun,
  Swords,
  UserCheck,
  Wand2,
  X,
} from 'lucide-react';
import { validateCharacterRules } from '@/engine';
import {
  computeCached,
  selectActiveSheet,
  useCharacterStore,
  type ActiveTab,
} from '@/store/useCharacterStore';
import { Badge, Button } from '@/ui/primitives/ui';
import { ValidationPanel } from '@/ui/components/ValidationPanel';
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

function ViewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando sección">
      <div className="h-7 w-44 rounded-lg bg-surface-elevated" />
      <div className="h-4 w-72 rounded bg-surface-elevated" />
      <div className="h-48 rounded-xl border border-border bg-surface" />
      <div className="h-64 rounded-xl border border-border bg-surface" />
    </div>
  );
}

interface SidebarItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeDot?: boolean;
  dotColor?: string;
}

export function App() {
  const initialized = useCharacterStore((s) => s.initialized);
  const init = useCharacterStore((s) => s.init);
  const activeTab = useCharacterStore((s) => s.activeTab);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const saveStatus = useCharacterStore((s) => s.saveStatus);
  const themePref = useCharacterStore((s) => s.themePref);
  const setThemePref = useCharacterStore((s) => s.setThemePref);
  const wizardOpen = useCharacterStore((s) => s.wizardOpen);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);
  const disclaimerOpen = useCharacterStore((s) => s.disclaimerOpen);
  const setDisclaimerOpen = useCharacterStore((s) => s.setDisclaimerOpen);
  const exportActiveJson = useCharacterStore((s) => s.exportActiveJson);
  const activeSheet = useCharacterStore(selectActiveSheet);
  const computed = React.useMemo(() => (activeSheet ? computeCached(activeSheet) : null), [activeSheet]);
  const validationReport = React.useMemo(
    () => (activeSheet && computed ? validateCharacterRules(activeSheet, computed) : null),
    [activeSheet, computed],
  );

  const mobileDrawerRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    void init();
  }, [init]);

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

  if (!initialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background text-muted text-sm">
        Cargando ficha de Anima: Beyond Fantasy v8.7.0...
      </div>
    );
  }

  const inSheet = activeTab !== 'dashboard' && Boolean(activeSheet) && Boolean(computed);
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

  // Orden fiel a las hojas visibles de Ficha Anima v8.7.0.xlsm
  const sheetNavItems: SidebarItem[] = [
    { id: 'principal', label: 'Principal', icon: UserCheck },
    { id: 'pds', label: 'PDs', icon: BarChart3 },
    { id: 'combate', label: 'Combate', icon: Swords },
    { id: 'ki', label: 'Ki', icon: Flame, activeDot: hasKiActive, dotColor: 'bg-ki' },
    { id: 'misticos', label: 'Místicos', icon: Wand2, activeDot: hasMagicActive, dotColor: 'bg-magic' },
    { id: 'psiquicos', label: 'Psíquicos', icon: Brain, activeDot: hasPsiActive, dotColor: 'bg-psychic' },
    { id: 'elan', label: 'Elan', icon: Star, activeDot: hasElanActive, dotColor: 'bg-primary' },
    { id: 'resumen', label: 'Resumen', icon: ScrollText },
  ];

  const selectNav = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (mobileDrawerRef.current?.open) mobileDrawerRef.current.close();
  };

  const renderSidebarLinks = (isDesktop = false) => (
    <nav aria-label={isDesktop ? 'Navegación de hojas' : 'Navegación móvil'} className="flex flex-col h-full py-4 px-3 gap-6">
      <div className="space-y-1">
        <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
          Hojas de la ficha
        </div>
        {sheetNavItems.map(({ id, label, icon: Icon, activeDot, dotColor }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectNav(id)}
              aria-current={selected ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                selected
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted hover:text-foreground hover:bg-surface-elevated'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </span>
              {activeDot && (
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${dotColor ?? 'bg-primary'}`}
                  title="Rama activa"
                  aria-label="Rama activa"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="border-t border-border pt-4 space-y-1">
        <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
          Mesa y salida
        </div>
        <button
          type="button"
          onClick={() => selectNav('partida')}
          aria-current={activeTab === 'partida' ? 'page' : undefined}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            activeTab === 'partida'
              ? 'bg-success-soft text-success'
              : 'text-foreground hover:bg-surface-elevated'
          }`}
        >
          <Play className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>Modo Partida</span>
        </button>
        <button
          type="button"
          onClick={() => selectNav('impresion')}
          aria-current={activeTab === 'impresion' ? 'page' : undefined}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            activeTab === 'impresion'
              ? 'bg-primary-soft text-primary'
              : 'text-muted hover:text-foreground hover:bg-surface-elevated'
          }`}
        >
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>PDF / Impresión</span>
        </button>
      </div>

      <div className="mt-auto pt-4 border-t border-border px-3 text-[11px] text-muted space-y-1">
        <div className="flex items-center gap-1.5">
          <Check className="h-3 w-3 text-success" aria-hidden="true" />
          <span>{saveStatus === 'saving' ? 'Guardando...' : saveStatus === 'error' ? 'Error al guardar' : 'Autoguardado local'}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (mobileDrawerRef.current?.open) mobileDrawerRef.current.close();
            setDisclaimerOpen(true);
          }}
          className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer underline"
        >
          <Info className="h-3 w-3" aria-hidden="true" />
          Créditos y aviso legal
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      {/* Cabecera superior compacta (~56px, sticky) */}
      <header className="no-print sticky top-0 z-30 h-14 border-b border-border bg-surface">
        <div className="h-full px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Izquierda: Volver / Marca / Identidad */}
          <div className="flex items-center gap-2.5 min-w-0">
            {inSheet && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="lg:hidden shrink-0"
                  aria-label="Abrir navegación"
                  onClick={() => mobileDrawerRef.current?.showModal()}
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 px-2"
                  onClick={() => setActiveTab('dashboard')}
                  title="Volver a Mis Personajes"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Mis Personajes</span>
                </Button>
              </>
            )}
            {!inSheet && (
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-sm">
                  A
                </span>
                <span className="font-display font-bold tracking-wide text-sm text-foreground">
                  ANIMA
                </span>
              </div>
            )}

            {inSheet && activeSheet && computed && (
              <div className="hidden sm:flex items-center gap-2 pl-2.5 border-l border-border min-w-0">
                <span className="font-semibold text-sm text-foreground truncate max-w-44">
                  {computed.resumen.nombre}
                </span>
                <span className="text-xs text-muted truncate hidden xl:inline">
                  {activeSheet.general.raza} · {computed.resumen.categoriasTexto} · Nv {computed.resumen.nivelTexto}
                </span>
              </div>
            )}
          </div>

          {/* Centro: Píldoras de estado siempre visibles en ficha */}
          {inSheet && activeSheet && computed && (
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <Badge variant={computed.dev.pdLibres < 0 ? 'danger' : 'neutral'} className="tabular-nums">
                PDs: {computed.dev.pdGastadosTotal}/{computed.dev.pdTotales}
              </Badge>
              <Badge variant="danger" className="tabular-nums">
                PV: {computed.char.pv.total}
              </Badge>
              <Badge variant="primary" className="tabular-nums">
                Turno: {computed.char.turnoNatural.total}
              </Badge>
            </div>
          )}

          {/* Derecha: alternar Ficha / Modo Partida + utilidades */}
          <div className="flex items-center gap-1 shrink-0">
            {inSheet && activeSheet && validationReport && (
              <ValidationPanel sheet={activeSheet} report={validationReport} />
            )}
            {inSheet && (
              <>
                <Button
                  size="sm"
                  variant={activeTab === 'partida' ? 'default' : 'secondary'}
                  onClick={() => setActiveTab(activeTab === 'partida' ? 'principal' : 'partida')}
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {activeTab === 'partida' ? 'Ver Ficha' : 'Modo Partida'}
                  </span>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:inline-flex"
                  onClick={() => setActiveTab('impresion')}
                  aria-label="Exportar PDF o imprimir"
                  title="PDF / Imprimir"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:inline-flex"
                  onClick={handleExportJson}
                  aria-label="Exportar JSON"
                  title="Exportar JSON"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={cycleTheme}
              aria-label={`Cambiar tema (actual: ${themePref})`}
              title={`Tema: ${themePref === 'light' ? 'Claro (Nivel20)' : themePref === 'dark' ? 'Oscuro (Pathbuilder)' : 'Sistema'}`}
            >
              {themePref === 'light' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : themePref === 'dark' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Monitor className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Layout principal con sidebar izquierdo de ~220px en escritorio */}
      <div className="flex-1 flex min-w-0">
        {inSheet && (
          <aside
            className="no-print hidden lg:block w-[220px] shrink-0 border-r border-border bg-surface sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto"
          >
            {renderSidebarLinks(true)}
          </aside>
        )}

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
          <div className={inSheet ? 'max-w-7xl mx-auto' : ''}>
            {!inSheet || !activeSheet || !computed ? (
              <DashboardView />
            ) : activeTab === 'principal' ? (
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
                ) : activeTab === 'resumen' ? (
                  <ResumenGeneralView sheet={activeSheet} computed={computed} />
                ) : activeTab === 'partida' ? (
                  <ModoPartidaView sheet={activeSheet} computed={computed} />
                ) : (
                  <PrintSheetView sheet={activeSheet} computed={computed} />
                )}
              </React.Suspense>
            )}
          </div>
        </main>
      </div>

      {/* Drawer lateral móvil de navegación */}
      <dialog
        ref={mobileDrawerRef}
        aria-label="Menú de hojas"
        className="sidebar-drawer"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClick={(e) => {
          if (e.target === mobileDrawerRef.current) mobileDrawerRef.current.close();
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="font-display font-bold text-sm">ANIMA v8.7.0</span>
          <button
            type="button"
            onClick={() => mobileDrawerRef.current?.close()}
            aria-label="Cerrar menú"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {renderSidebarLinks(false)}
      </dialog>

      <React.Suspense fallback={null}>
        {wizardOpen && <CharacterWizardDialog open={wizardOpen} onClose={() => setWizardOpen(false)} />}
        {disclaimerOpen && <DisclaimerDialog open={disclaimerOpen} onClose={() => setDisclaimerOpen(false)} />}
      </React.Suspense>
    </div>
  );
}
export default App;
