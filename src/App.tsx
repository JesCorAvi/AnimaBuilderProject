import * as React from 'react';
import {
  Activity,
  Award,
  Backpack,
  BarChart3,
  BookOpenCheck,
  Brain,
  Check,
  Flame,
  Info,
  LayoutGrid,
  Monitor,
  Moon,
  Play,
  Printer,
  ScrollText,
  Sun,
  Swords,
  Wand2,
} from 'lucide-react';
import {
  computeCached,
  selectActiveSheet,
  useCharacterStore,
  type ActiveTab,
} from '@/store/useCharacterStore';
import { Badge, Button } from '@/ui/primitives/ui';
import { DashboardView } from '@/ui/components/DashboardView';
import { ResumenGeneralView } from '@/ui/components/ResumenGeneralView';
import { CaracteristicasView } from '@/ui/components/CaracteristicasView';
import { DesarrolloView } from '@/ui/components/DesarrolloView';
import { CombateView } from '@/ui/components/CombateView';
import { SecundariasView } from '@/ui/components/SecundariasView';
import { KiView } from '@/ui/components/KiView';
import { MagiaView } from '@/ui/components/MagiaView';
import { PsiquicosView } from '@/ui/components/PsiquicosView';
import { VentajasElanView } from '@/ui/components/VentajasElanView';
import { InventarioView } from '@/ui/components/InventarioView';
import { ModoPartidaView } from '@/ui/components/ModoPartidaView';
import { PrintSheetView } from '@/ui/components/PrintSheetView';
import { CharacterWizardDialog } from '@/ui/components/CharacterWizardDialog';
import { DisclaimerDialog } from '@/ui/components/DisclaimerDialog';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; requiresChar?: boolean }> = [
  { id: 'dashboard', label: 'Personajes', icon: LayoutGrid },
  { id: 'resumen', label: 'Resumen', icon: ScrollText, requiresChar: true },
  { id: 'caracteristicas', label: 'Atributos', icon: Activity, requiresChar: true },
  { id: 'desarrollo', label: 'PDs', icon: BarChart3, requiresChar: true },
  { id: 'combate', label: 'Combate', icon: Swords, requiresChar: true },
  { id: 'secundarias', label: 'Secundarias', icon: BookOpenCheck, requiresChar: true },
  { id: 'ki', label: 'Ki', icon: Flame, requiresChar: true },
  { id: 'magia', label: 'Magia', icon: Wand2, requiresChar: true },
  { id: 'psiquicos', label: 'Psíquica', icon: Brain, requiresChar: true },
  { id: 'ventajas', label: 'Ventajas/Elan', icon: Award, requiresChar: true },
  { id: 'inventario', label: 'Equipo', icon: Backpack, requiresChar: true },
  { id: 'partida', label: 'Partida', icon: Play, requiresChar: true },
  { id: 'impresion', label: 'PDF', icon: Printer, requiresChar: true },
];

export function App() {
  const {
    initialized,
    init,
    activeTab,
    setActiveTab,
    saveStatus,
    themePref,
    setThemePref,
    wizardOpen,
    setWizardOpen,
    disclaimerOpen,
    setDisclaimerOpen,
  } = useCharacterStore();
  const activeSheet = useCharacterStore(selectActiveSheet);
  const computed = React.useMemo(() => (activeSheet ? computeCached(activeSheet) : null), [activeSheet]);

  React.useEffect(() => {
    void init();
  }, [init]);

  const cycleTheme = () => {
    const next = themePref === 'system' ? 'light' : themePref === 'light' ? 'dark' : 'system';
    setThemePref(next);
  };

  if (!initialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background text-muted text-sm">
        Cargando tablas y motor de Anima: Beyond Fantasy v8.7.0...
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      {/* Cabecera superior */}
      <header className="no-print sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2 cursor-pointer text-left shrink-0"
            >
              <span className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-base shadow-sm">
                A
              </span>
              <div className="hidden sm:block leading-tight">
                <div className="font-display text-sm font-bold tracking-wide text-foreground">
                  ANIMA
                </div>
                <div className="text-[10px] text-muted uppercase tracking-wider">Ficha Web v8.7.0</div>
              </div>
            </button>
            {activeSheet && computed && activeTab !== 'dashboard' && (
              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-border min-w-0">
                <span className="text-sm font-semibold truncate max-w-52">{computed.resumen.nombre}</span>
                <Badge variant="primary">Nv {computed.resumen.nivelTexto}</Badge>
                <Badge variant="neutral">PV {computed.char.pv.total}</Badge>
                {computed.warnings.length > 0 && (
                  <Badge variant="warning">{computed.warnings.length} aviso(s)</Badge>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Badge
              variant={saveStatus === 'error' ? 'danger' : saveStatus === 'saving' ? 'warning' : 'success'}
              className="hidden sm:inline-flex"
            >
              {saveStatus === 'saving' ? 'Guardando...' : saveStatus === 'error' ? 'Error guard.' : (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" /> Guardado
                </>
              )}
            </Badge>
            <Button
              size="icon"
              variant="ghost"
              onClick={cycleTheme}
              aria-label={`Cambiar tema (actual: ${themePref})`}
              title={`Tema: ${themePref === 'system' ? 'Sistema' : themePref === 'light' ? 'Claro' : 'Oscuro'}`}
            >
              {themePref === 'light' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : themePref === 'dark' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Monitor className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setDisclaimerOpen(true)}
              aria-label="Aviso legal y créditos"
              title="Aviso legal y créditos"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Barra de pestañas en una sola fila desplazable */}
        <nav
          aria-label="Módulos de la ficha"
          className="border-t border-border/70 bg-surface"
        >
          <div
            role="tablist"
            aria-label="Secciones"
            className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center gap-0.5 overflow-x-auto"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon, requiresChar }) => {
              const disabled = requiresChar && !activeSheet;
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  disabled={disabled}
                  onClick={() => setActiveTab(id)}
                  className="nav-tab flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 text-muted hover:text-foreground disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 py-5">
        {activeTab === 'dashboard' || !activeSheet || !computed ? (
          <DashboardView />
        ) : activeTab === 'resumen' ? (
          <ResumenGeneralView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'caracteristicas' ? (
          <CaracteristicasView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'desarrollo' ? (
          <DesarrolloView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'combate' ? (
          <CombateView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'secundarias' ? (
          <SecundariasView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'ki' ? (
          <KiView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'magia' ? (
          <MagiaView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'psiquicos' ? (
          <PsiquicosView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'ventajas' ? (
          <VentajasElanView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'inventario' ? (
          <InventarioView sheet={activeSheet} computed={computed} />
        ) : activeTab === 'partida' ? (
          <ModoPartidaView sheet={activeSheet} computed={computed} />
        ) : (
          <PrintSheetView sheet={activeSheet} computed={computed} />
        )}
      </main>

      <footer className="no-print border-t border-border py-3 px-4 text-center text-[11px] text-muted">
        Anima: Beyond Fantasy — Motor puro TypeScript verificado 100 % contra <code>Ficha Anima v8.7.0.xlsm</code> (11/11 Golden Masters COM) ·{' '}
        <button type="button" onClick={() => setDisclaimerOpen(true)} className="underline hover:text-foreground cursor-pointer">
          Créditos y aviso legal
        </button>
      </footer>

      <CharacterWizardDialog open={wizardOpen} onClose={() => setWizardOpen(false)} />
      <DisclaimerDialog open={disclaimerOpen} onClose={() => setDisclaimerOpen(false)} />
    </div>
  );
}
export default App;
