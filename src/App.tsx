import * as React from 'react';
import {
  ArrowLeft,
  BarChart3,
  Brain,
  Check,
  Download,
  FileSpreadsheet,
  Flame,
  Info,
  Monitor,
  Moon,
  Play,
  Printer,
  ScrollText,
  SlidersHorizontal,
  Star,
  Sun,
  Swords,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { validateCharacterRules } from '@/engine';
import {
  computeCached,
  selectActiveSheet,
  useCharacterStore,
  type ActiveTab,
} from '@/store/useCharacterStore';
import type { AnimaBook } from '@/ui/primitives/AnimaOrnament';
import { Button } from '@/ui/primitives/ui';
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
  const saveStatus = useCharacterStore((s) => s.saveStatus);
  const themePref = useCharacterStore((s) => s.themePref);
  const setThemePref = useCharacterStore((s) => s.setThemePref);
  const wizardOpen = useCharacterStore((s) => s.wizardOpen);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);
  const disclaimerOpen = useCharacterStore((s) => s.disclaimerOpen);
  const setDisclaimerOpen = useCharacterStore((s) => s.setDisclaimerOpen);
  const exportActiveJson = useCharacterStore((s) => s.exportActiveJson);
  const activeSheet = useCharacterStore(selectActiveSheet);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    outcome: XlsmExportOutcome | null;
  } | null>(null);
  const [xlsmExporting, setXlsmExporting] = React.useState(false);
  const computed = React.useMemo(() => (activeSheet ? computeCached(activeSheet) : null), [activeSheet]);
  const validationReport = React.useMemo(
    () => (activeSheet && computed ? validateCharacterRules(activeSheet, computed) : null),
    [activeSheet, computed],
  );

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

  if (!initialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background text-muted text-sm font-display">
        Abriendo grimorio de Anima: Beyond Fantasy v8.7.0…
      </div>
    );
  }

  const inSheet = activeTab !== 'dashboard' && Boolean(activeSheet) && Boolean(computed);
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

  // Orden exacto de pestañas de libro de Ficha Anima v8.7.0.xlsm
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

  return (
    <div data-book={activeBook} className="min-h-dvh flex flex-col bg-background text-foreground">
      {/* Barra superior sobria estilo libro impreso (~44px) */}
      <header className="no-print sticky top-0 z-30 border-b border-border-strong bg-surface">
        <div className="max-w-[1600px] mx-auto h-11 px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Izquierda: volver / marca / identidad */}
          <div className="flex items-center gap-2.5 min-w-0">
            {inSheet && (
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
            <div className="flex items-center gap-2 shrink-0">
              <span className="h-6 w-6 rounded-[2px] border border-brass bg-primary-solid text-primary-foreground flex items-center justify-center font-title font-bold text-xs leading-none">
                A
              </span>
              <span className="font-title font-semibold tracking-[0.08em] text-[13.5px] text-primary leading-none">
                ANIMA
              </span>
              {!inSheet && (
                <span className="text-[11px] text-muted hidden sm:inline border-l border-border pl-2">
                  Beyond Fantasy · v8.7.0
                </span>
              )}
            </div>

            {inSheet && activeSheet && computed && (
              <div className="hidden md:flex items-baseline gap-2 pl-2.5 border-l border-border min-w-0">
                <span className="font-display font-semibold text-[15px] text-foreground truncate max-w-44">
                  {computed.resumen.nombre}
                </span>
                <span className="text-[11px] text-muted truncate hidden xl:inline">
                  {activeSheet.general.raza} · {computed.resumen.categoriasTexto} · Nv {computed.resumen.nivelTexto}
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

          {/* Derecha: validación + utilidades */}
          <div className="flex items-center gap-1 shrink-0">
            {inSheet && activeSheet && validationReport && (
              <ValidationPanel sheet={activeSheet} report={validationReport} />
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
                <span className="hidden xl:inline-flex items-center gap-1 px-1.5 text-[10.5px] text-muted">
                  <Check className="h-3 w-3 text-success" aria-hidden="true" />
                  {saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'error' ? 'Error' : 'Local'}
                </span>
              </>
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

        {/* Tira horizontal de pestañas de hojas tipo libro Excel (sin barra lateral) */}
        {inSheet && (
          <div
            className="border-t border-border"
            style={{ backgroundColor: 'var(--tab-bar)' }}
          >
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

      {/* Lienzo completo de hoja (sin sidebar, hasta 1600px de ancho) */}
      <main className="flex-1 min-w-0 px-2.5 sm:px-4 lg:px-5 py-3">
        <div className="max-w-[1600px] mx-auto">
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
              ) : activeTab === 'personalizacion' ? (
                <PersonalizacionView sheet={activeSheet} computed={computed} />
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

      {/* Pie discreto con créditos (equivalente hoja DISCLAIMER) */}
      <footer className="no-print border-t border-border/60 py-2 px-4 text-[11px] text-muted">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>Ficha Anima: Beyond Fantasy · Paridad exacta con v8.7.0 · Guardado local en IndexedDB</span>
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
      </React.Suspense>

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
