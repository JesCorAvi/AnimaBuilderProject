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
import { Button } from '@/ui/primitives/ui';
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
    <div className="space-y-3" aria-busy="true" aria-label="Cargando sección">
      <div className="h-6 w-36 rounded-[2px] bg-surface-elevated" />
      <div className="h-44 rounded-[3px] border border-border bg-surface" />
      <div className="h-56 rounded-[3px] border border-border bg-surface" />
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
        Cargando ficha de Anima: Beyond Fantasy v8.7.0…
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

  const sheetNavItems: SidebarItem[] = [
    { id: 'principal', label: 'Principal', icon: UserCheck },
    { id: 'pds', label: 'PDs', icon: BarChart3 },
    { id: 'combate', label: 'Combate', icon: Swords },
    { id: 'ki', label: 'Ki', icon: Flame, activeDot: hasKiActive, dotColor: 'bg-ki' },
    { id: 'misticos', label: 'Místicos', icon: Wand2, activeDot: hasMagicActive, dotColor: 'bg-magic' },
    { id: 'psiquicos', label: 'Psíquicos', icon: Brain, activeDot: hasPsiActive, dotColor: 'bg-psychic' },
    { id: 'elan', label: 'Elan', icon: Star, activeDot: hasElanActive, dotColor: 'bg-brass' },
    { id: 'resumen', label: 'Resumen', icon: ScrollText },
  ];

  const selectNav = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (mobileDrawerRef.current?.open) mobileDrawerRef.current.close();
  };

  const renderSidebarLinks = (isDesktop = false) => (
    <nav aria-label={isDesktop ? 'Navegación de hojas' : 'Navegación móvil'} className="flex flex-col h-full py-3 px-2.5 gap-4">
      <div className="space-y-0.5">
        <div className="px-2.5 pb-1 text-[11px] font-medium text-muted border-b border-border/70 mb-1">
          Hojas
        </div>
        {sheetNavItems.map(({ id, label, icon: Icon, activeDot, dotColor }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectNav(id)}
              aria-current={selected ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[2px] text-[13px] cursor-pointer transition-[background-color,color] duration-120 ${
                selected
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-muted hover:text-foreground hover:bg-surface-elevated font-medium'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </span>
              {activeDot && (
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColor ?? 'bg-primary'}`}
                  title="Rama activa"
                  aria-label="Rama activa"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-0.5 pt-2 border-t border-border">
        <div className="px-2.5 pb-1 text-[11px] font-medium text-muted mb-0.5">
          Mesa y salida
        </div>
        <button
          type="button"
          onClick={() => selectNav('partida')}
          aria-current={activeTab === 'partida' ? 'page' : undefined}
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] text-[13px] font-medium cursor-pointer transition-[background-color,color] duration-120 ${
            activeTab === 'partida'
              ? 'bg-success-soft text-success font-semibold'
              : 'text-foreground hover:bg-surface-elevated'
          }`}
        >
          <Play className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
          <span>Modo Partida</span>
        </button>
        <button
          type="button"
          onClick={() => selectNav('impresion')}
          aria-current={activeTab === 'impresion' ? 'page' : undefined}
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] text-[13px] font-medium cursor-pointer transition-[background-color,color] duration-120 ${
            activeTab === 'impresion'
              ? 'bg-primary-soft text-primary font-semibold'
              : 'text-muted hover:text-foreground hover:bg-surface-elevated'
          }`}
        >
          <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>PDF / Impresión</span>
        </button>
      </div>

      <div className="mt-auto pt-3 border-t border-border px-2.5 text-[11px] text-muted space-y-1">
        <div className="flex items-center gap-1.5">
          <Check className="h-3 w-3 text-success shrink-0" aria-hidden="true" />
          <span>{saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'error' ? 'Error al guardar' : 'Guardado local'}</span>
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
      {/* Cabecera compacta editorial (48px, sin blur ni pill-spam) */}
      <header className="no-print sticky top-0 z-30 h-12 border-b border-border bg-surface">
        <div className="h-full px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Izquierda: Volver / Marca serif / Nombre */}
          <div className="flex items-center gap-2 min-w-0">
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
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Mis Personajes</span>
                </Button>
              </>
            )}
            {!inSheet && (
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-6 rounded-[2px] border border-brass/70 bg-primary-soft text-primary flex items-center justify-center font-display font-semibold text-sm leading-none">
                  A
                </span>
                <span className="font-display font-semibold tracking-[0.04em] text-base text-foreground leading-none">
                  Anima
                </span>
                <span className="text-[11px] text-muted hidden sm:inline border-l border-border pl-2.5">
                  Beyond Fantasy · Ficha v8.7.0
                </span>
              </div>
            )}

            {inSheet && activeSheet && computed && (
              <div className="hidden sm:flex items-baseline gap-2 pl-2.5 border-l border-border min-w-0">
                <span className="font-display font-medium text-[15px] text-foreground truncate max-w-44">
                  {computed.resumen.nombre}
                </span>
                <span className="text-[11px] text-muted truncate hidden xl:inline">
                  {activeSheet.general.raza} · {computed.resumen.categoriasTexto} · Nv {computed.resumen.nivelTexto}
                </span>
              </div>
            )}
          </div>

          {/* Centro: Ledger tipográfico limpio (sin cápsulas de colores) */}
          {inSheet && activeSheet && computed && (
            <div className="hidden md:flex items-center gap-3 text-xs tabular-nums shrink-0 text-muted">
              <span>
                PDs{' '}
                <strong className={computed.dev.pdLibres < 0 ? 'text-danger font-semibold' : 'text-foreground font-semibold'}>
                  {computed.dev.pdGastadosTotal}/{computed.dev.pdTotales}
                </strong>
              </span>
              <span className="h-3 w-px bg-border" aria-hidden="true" />
              <span>
                PV <strong className="text-danger font-semibold">{computed.char.pv.total}</strong>
              </span>
              <span className="h-3 w-px bg-border" aria-hidden="true" />
              <span>
                Turno <strong className="text-foreground font-semibold">{computed.char.turnoNatural.total}</strong>
              </span>
            </div>
          )}

          {/* Derecha: Validación + Modo Partida + utilidades */}
          <div className="flex items-center gap-1 shrink-0">
            {inSheet && activeSheet && validationReport && (
              <ValidationPanel sheet={activeSheet} report={validationReport} />
            )}
            {inSheet && (
              <>
                <Button
                  size="sm"
                  variant={activeTab === 'partida' ? 'default' : 'outline'}
                  onClick={() => setActiveTab(activeTab === 'partida' ? 'principal' : 'partida')}
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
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
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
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
            <Button
              size="icon"
              variant="ghost"
              onClick={cycleTheme}
              aria-label={`Cambiar tema (actual: ${themePref})`}
              title={`Tema: ${themePref === 'light' ? 'Claro (Papel editorial)' : themePref === 'dark' ? 'Oscuro (Grafito cálido)' : 'Sistema'}`}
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
      </header>

      {/* Shell principal: sidebar 204px + área de hoja hasta 1440px */}
      <div className="flex-1 flex min-w-0">
        {inSheet && (
          <aside
            className="no-print hidden lg:block w-[204px] shrink-0 border-r border-border bg-surface sticky top-12 h-[calc(100dvh-3rem)] overflow-y-auto"
          >
            {renderSidebarLinks(true)}
          </aside>
        )}

        <main className="flex-1 min-w-0 px-3.5 sm:px-5 lg:px-6 py-4">
          <div className={inSheet ? 'max-w-[1440px] mx-auto' : 'max-w-[1440px] mx-auto'}>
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

      {/* Drawer móvil */}
      <dialog
        ref={mobileDrawerRef}
        aria-label="Menú de hojas"
        className="sidebar-drawer"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClick={(e) => {
          if (e.target === mobileDrawerRef.current) mobileDrawerRef.current.close();
        }}
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
          <span className="font-display font-medium text-base">Anima v8.7.0</span>
          <button
            type="button"
            onClick={() => mobileDrawerRef.current?.close()}
            aria-label="Cerrar menú"
            className="h-7 w-7 inline-flex items-center justify-center rounded-[3px] text-muted hover:text-foreground cursor-pointer"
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
