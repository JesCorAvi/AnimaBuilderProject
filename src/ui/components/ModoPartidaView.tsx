import * as React from 'react';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import {
  AlertTriangle,
  ArrowUpRight,
  Brain,
  ChevronDown,
  ChevronRight,
  Dices,
  Droplets,
  Flame,
  Heart,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Star,
  Swords,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  ADVANTAGES_DATA,
  ELAN_DATA,
  KI_TECHNIQUES_DATA,
  MAGIC_DATA,
  PRESET_KI_TECHNIQUES,
  PSYCHIC_DATA,
} from '@/data';
import {
  DAMAGE_TYPE_KEYS,
  KI_STAT_KEYS,
  STATUS_EFFECT_DEFS,
  STAT_KEYS,
  computeLiveSessionModifiers,
  hasDon,
  hasPsychicAccess,
  type CharacterSheet,
  type ComputedCharacter,
  type ResistanceKey,
} from '@/engine';
import { useCharacterStore, type ActiveTab } from '@/store/useCharacterStore';
import { useWikiStore } from '@/store/useWikiStore';
import { AnimaPlate, AnimaSheetHeader } from '@/ui/primitives/AnimaOrnament';
import { Badge, Button, Input, ProgressBar, Textarea } from '@/ui/primitives/ui';
import { WikiPinBar } from '@/ui/components/wiki/WikiPinBar';

type QuickFocus = 'todo' | 'magia' | 'ki' | 'psiquicos' | 'elan';

export function ModoPartidaView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const updateActiveVitals = useCharacterStore((s) => s.updateActiveVitals);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const rollAnimaDice = useCharacterStore((s) => s.rollAnimaDice);
  const diceLog = useCharacterStore((s) => s.diceLog);
  const clearDiceLog = useCharacterStore((s) => s.clearDiceLog);
  const openWikiArticle = useWikiStore((s) => s.openArticle);

  const [deltaPV, setDeltaPV] = React.useState(10);
  const [deltaZeon, setDeltaZeon] = React.useState(20);
  const [focus, setFocus] = React.useState<QuickFocus>('todo');
  const [secQuery, setSecQuery] = React.useState('');
  const [secOnlyTrained, setSecOnlyTrained] = React.useState(true);
  const [expandedKey, setExpandedKey] = React.useState<string | null>(null);
  const [incomingDmg, setIncomingDmg] = React.useState(40);
  const [incomingType, setIncomingType] = React.useState<(typeof DAMAGE_TYPE_KEYS)[number]>('FIL');

  const pvMax = computed.char.pv.total;
  const pvCur = sheet.partida.pvActual ?? pvMax;
  const fatMax = computed.char.cansancio.total;
  const fatCur = sheet.partida.cansancioActual ?? fatMax;
  const zeonMax = computed.magic.zeonMax;
  const zeonCur = sheet.partida.zeonActual ?? zeonMax;
  const kiMax = computed.ki.kiTotal;
  const kiCur = sheet.partida.kiActual ?? kiMax;

  const tempATA = sheet.partida.modTemporalATA;
  const tempFis = sheet.partida.modTemporalFisico;

  const live = React.useMemo(
    () => computeLiveSessionModifiers(sheet, computed),
    [sheet, computed],
  );
  const activeStatusIds = sheet.partida.estadosActivos ?? [];
  const hasAnyStatusOrPenalty =
    activeStatusIds.length > 0 ||
    live.globalPenalty !== 0 ||
    (sheet.partida.sangradoPorAsalto ?? 0) > 0;

  const turnoMod = tempATA + live.turnoDelta;
  const haMod = tempATA + live.ataqueDelta;
  const hpMod = tempATA + live.paradaDelta;
  const heMod = tempATA + live.esquivaDelta;
  const proyMod = tempATA + live.proyeccionDelta;
  const secMod = tempATA + live.secundariasDelta;
  const liveTurno = computed.char.turnoNatural.total + live.turnoDelta;
  const liveMov = Math.max(1, computed.char.tipoMovimiento.total + live.movimientoDelta);
  const getDefMod = (defTipo: string) => (defTipo.toLowerCase().includes('esquiva') ? heMod : hpMod);

  const toggleStatusEffect = (id: string) => {
    updateActive((s) => {
      const cur = s.partida.estadosActivos ?? [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return { ...s, partida: { ...s.partida, estadosActivos: next } };
    });
  };

  const clearStatusEffects = () => {
    updateActive((s) => ({
      ...s,
      partida: {
        ...s.partida,
        estadosActivos: [],
        penalizadorGlobal: 0,
        sangradoPorAsalto: 0,
      },
    }));
  };

  const formatSigned = (n: number) => (n > 0 ? `+${n}` : `${n}`);

  const setPV = (val: number) => {
    const nextVal = Math.max(-200, Math.min(pvMax, val));
    updateActiveVitals(
      (s) => ({ ...s, partida: { ...s.partida, pvActual: nextVal } }),
      { currentHp: nextVal },
    );
  };
  const setFat = (val: number) => {
    const nextVal = Math.max(0, Math.min(fatMax, val));
    updateActiveVitals(
      (s) => ({ ...s, partida: { ...s.partida, cansancioActual: nextVal } }),
      { currentFatigue: nextVal },
    );
  };
  const setZeon = (val: number) => {
    const nextVal = Math.max(0, Math.min(zeonMax, val));
    updateActiveVitals(
      (s) => ({ ...s, partida: { ...s.partida, zeonActual: nextVal } }),
      { currentZeon: nextVal },
    );
  };
  const setKi = (val: number) => {
    const nextVal = Math.max(0, Math.min(kiMax, val));
    updateActiveVitals(
      (s) => ({ ...s, partida: { ...s.partida, kiActual: nextVal } }),
      { currentKi: nextVal },
    );
  };
  const setKiStat = (st: string, val: number) => {
    const maxVal = computed.ki.kiPorStat[st as (typeof KI_STAT_KEYS)[number]] ?? 0;
    const clamped = Math.max(0, Math.min(maxVal, val));
    const nextMap = { ...sheet.partida.kiPorStatActual, [st]: clamped };
    updateActiveVitals(
      (s) => ({
        ...s,
        partida: {
          ...s.partida,
          kiPorStatActual: nextMap,
        },
      }),
      { kiPorStatActual: nextMap },
    );
  };

  const fullRest = () => {
    const fullKiMap = Object.fromEntries(
      KI_STAT_KEYS.map((st) => [st, computed.ki.kiPorStat[st] ?? 0]),
    );
    updateActiveVitals(
      (s) => ({
        ...s,
        partida: {
          ...s.partida,
          pvActual: pvMax,
          cansancioActual: fatMax,
          zeonActual: zeonMax,
          kiActual: kiMax,
          kiPorStatActual: fullKiMap,
          modTemporalATA: 0,
          modTemporalFisico: 0,
          estadosActivos: [],
          penalizadorGlobal: 0,
          sangradoPorAsalto: 0,
        },
      }),
      {
        currentHp: pvMax,
        currentFatigue: fatMax,
        currentZeon: zeonMax,
        currentKi: kiMax,
        kiPorStatActual: fullKiMap,
        modTemporalATA: 0,
        modTemporalFisico: 0,
      },
    );
  };

  const hasMagic =
    hasDon(sheet) ||
    sheet.misticos.vias.length > 0 ||
    sheet.misticos.conjurosVia.length > 0 ||
    zeonMax > 0;
  const hasKi =
    kiMax > 0 ||
    sheet.ki.habilidadesActivas.length > 0 ||
    sheet.ki.nemesisActivas.length > 0 ||
    computed.ki.tecnicas.length > 0;
  const hasPsi =
    hasPsychicAccess(sheet) ||
    sheet.psiquicos.disciplinas.length > 0 ||
    sheet.psiquicos.poderes.length > 0;
  const hasElan = sheet.elan.entradas.length > 0;

  // Catálogos resueltos para los elementos del personaje
  const knownSpells = React.useMemo(() => {
    const allNames = new Set([
      ...sheet.misticos.conjurosVia,
      ...sheet.misticos.conjurosLibreAcceso.map((c) => c.nombre),
    ]);
    return Array.from(allNames).map((name) => {
      const def = MAGIC_DATA.conjuros.find(
        (c) => c.nombre.trim().toLowerCase() === name.trim().toLowerCase(),
      );
      return { name, def };
    });
  }, [sheet.misticos.conjurosVia, sheet.misticos.conjurosLibreAcceso]);

  const knownPowers = React.useMemo(
    () =>
      computed.psychic.poderes.map((p) => {
        const def = PSYCHIC_DATA.poderes.find(
          (x) => x.nombre.trim().toLowerCase() === p.nombre.trim().toLowerCase(),
        );
        return { ...p, def, isInnate: sheet.psiquicos.innatosActivos.includes(p.nombre) };
      }),
    [computed.psychic.poderes, sheet.psiquicos.innatosActivos],
  );

  const acquiredElanGifts = React.useMemo(
    () =>
      sheet.elan.entradas.flatMap((entry) => {
        const def = ELAN_DATA.deidades.find((d) => d.nombre === entry.deidad);
        const deidadLabel =
          entry.deidad === 'Personalizado' && sheet.elan.personalizadoNombre
            ? sheet.elan.personalizadoNombre
            : entry.deidad;
        return entry.dones.map((dn) => ({
          deidad: deidadLabel,
          valor: entry.valor,
          nombre: dn,
          desc: def?.dones.find((x) => x.nombre === dn)?.descripcion ?? '',
        }));
      }),
    [sheet.elan.entradas, sheet.elan.personalizadoNombre],
  );

  const filteredSec = React.useMemo(() => {
    const q = secQuery.trim().toLowerCase();
    return computed.secondary.skills
      .filter((sk) => sk.oficial)
      .filter((sk) => {
        if (secOnlyTrained && sk.base <= 0 && sk.total <= 0) return false;
        if (!q) return true;
        return `${sk.nombre} ${sk.grupo} ${sk.caracteristica}`.toLowerCase().includes(q);
      })
      .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));
  }, [computed.secondary.skills, secQuery, secOnlyTrained]);

  const spendTechniqueKi = (techId: string, totalFallback: number) => {
    const raw = sheet.ki.tecnicas.find((x) => x.id === techId);
    const preset = raw
      ? PRESET_KI_TECHNIQUES.tecnicas.find(
          (p) => p.nombre.trim().toLowerCase() === raw.nombre.trim().toLowerCase(),
        )
      : undefined;
    const dist =
      raw?.kiDistribuido && Object.values(raw.kiDistribuido).some((v) => v > 0)
        ? raw.kiDistribuido
        : preset?.kiPorStat ?? {};
    const cost = Object.values(dist).reduce((a, b) => a + (Number(b) || 0), 0) || totalFallback;

    if (sheet.ki.unificacion === 'Sí') {
      setKi(kiCur - cost);
      return;
    }
    updateActive((s) => {
      const nextMap = { ...s.partida.kiPorStatActual };
      for (const st of KI_STAT_KEYS) {
        const spend = dist[st] ?? 0;
        if (spend > 0) {
          const cur = nextMap[st] ?? computed.ki.kiPorStat[st] ?? 0;
          nextMap[st] = Math.max(0, cur - spend);
        }
      }
      return { ...s, partida: { ...s.partida, kiPorStatActual: nextMap } };
    });
  };

  const quickNav: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'combate', label: 'Combate', icon: Swords },
    { id: 'ki', label: 'Ki y Técnicas', icon: Flame },
    { id: 'misticos', label: 'Místicos', icon: Wand2 },
    { id: 'psiquicos', label: 'Psíquicos', icon: Brain },
    { id: 'elan', label: 'Elan', icon: Star },
    { id: 'personalizacion', label: 'Personalización', icon: Zap },
  ];

  // Estimación orientativa de daño reducido por TA (10 puntos por cada TA en Anima aprox. visual de mesa)
  const taSelected = computed.combat.taCuerpo[incomingType];
  const taReductionPct = Math.min(100, taSelected * 10);
  const netDmgEstimate = Math.max(0, Math.round(incomingDmg * (1 - taReductionPct / 100)));

  return (
    <div className="space-y-3" data-book="core">
      {/* Cabecera compacta de mesa + accesos directos a todas las hojas */}
      <AnimaSheetHeader
        sheetTitle="Modo Partida"
        book="core"
        actions={
          <Button variant="outline" size="sm" onClick={fullRest}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Descanso completo
          </Button>
        }
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="font-title text-[1.05rem] font-semibold tracking-[0.04em] text-foreground">
            Modo Partida
          </h1>
          <span className="font-display text-sm text-muted">
            {computed.resumen.nombre} · {formatCategoryAndLevel(computed)}
          </span>
          <span className="text-[11px] text-muted tabular-nums">
            Turno{' '}
            <strong className={live.turnoDelta < 0 ? 'text-danger' : ''}>{liveTurno}</strong>
            {live.turnoDelta !== 0 && (
              <span className="text-danger text-[10px]"> ({formatSigned(live.turnoDelta)})</span>
            )}{' '}
            · Mov.{' '}
            <strong className={live.movimientoDelta < 0 ? 'text-warning' : ''}>{liveMov}</strong>
            {live.movimientoDelta !== 0 && (
              <span className="text-warning text-[10px]"> ({formatSigned(live.movimientoDelta)})</span>
            )}{' '}
            ({computed.char.movimientoTexto}) ·{' '}
            <strong>{computed.char.numAcciones}</strong> acc. · Reg.{' '}
            <strong>{computed.char.regeneracion.total}</strong>
          </span>
        </div>
      </AnimaSheetHeader>

      {/* Barra de accesos directos */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10.5px] font-semibold text-muted uppercase tracking-wide mr-1">
          Accesos rápidos:
        </span>
        {quickNav.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border border-border-strong/70 bg-surface text-[11.5px] font-medium text-foreground hover:bg-surface-elevated hover:border-primary cursor-pointer transition-colors"
          >
            <Icon className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
            <span>{label}</span>
            <ArrowUpRight className="h-2.5 w-2.5 text-muted" aria-hidden="true" />
          </button>
        ))}
      </div>

      {/* Reglas y tablas fijadas (colapsables, vista rápida sin perder estado de combate) */}
      <WikiPinBar
        collapsible
        mode="quick-dialog"
        onOpenInWiki={(slug, title) => {
          openWikiArticle(slug, title);
          setActiveTab('wiki');
        }}
      />

      {/* Contadores vitales interactivos en vivo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* PV */}
        <AnimaPlate title="Puntos de Vida" headerVariant="rule">
          <div className="p-2.5 space-y-2">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {pvCur <= 0 ? 'Inconsciente' : pvCur < pvMax / 3 ? 'Crítico' : 'Vitalidad'}
              </span>
              <span className={`text-xl font-bold ${pvCur < pvMax / 3 ? 'text-danger' : 'text-foreground'}`}>
                {pvCur} <span className="text-xs font-normal text-muted">/ {pvMax}</span>
              </span>
            </div>
            <ProgressBar value={Math.max(0, pvCur)} max={pvMax} tone={pvCur < pvMax / 3 ? 'danger' : 'success'} />
            <div className="flex items-center gap-1">
              <Button size="sm" variant="danger" className="h-7 px-2 text-xs" onClick={() => setPV(pvCur - deltaPV)}>
                −{deltaPV}
              </Button>
              <Input
                type="number"
                aria-label="Cantidad de PV"
                className="h-7 w-14 text-xs text-center px-1"
                value={deltaPV}
                onChange={(e) => setDeltaPV(Math.max(1, Number(e.target.value) || 1))}
              />
              <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => setPV(pvCur + deltaPV)}>
                +{deltaPV}
              </Button>
              <button
                type="button"
                className="ml-auto text-[10.5px] text-muted hover:text-foreground underline cursor-pointer"
                onClick={() => setPV(pvMax)}
              >
                Máx
              </button>
            </div>
          </div>
        </AnimaPlate>

        {/* Cansancio */}
        <AnimaPlate title="Cansancio" headerVariant="rule">
          <div className="p-2.5 space-y-2">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                Penalizador
              </span>
              <span className={`text-xl font-bold ${fatCur <= 4 ? 'text-danger' : 'text-foreground'}`}>
                {fatCur} <span className="text-xs font-normal text-muted">/ {fatMax}</span>
              </span>
            </div>
            <ProgressBar value={fatCur} max={fatMax} tone={fatCur <= 4 ? 'danger' : 'warning'} />
            <div className="flex items-center justify-between gap-1.5">
              <Button size="sm" variant="secondary" className="h-7 px-2.5 text-xs" onClick={() => setFat(fatCur - 1)}>−1</Button>
              <Badge variant={computed.combat.fatigaPenalizador < 0 ? 'danger' : 'neutral'}>
                Pen. {computed.combat.fatigaPenalizador}
              </Badge>
              <Button size="sm" variant="secondary" className="h-7 px-2.5 text-xs" onClick={() => setFat(fatCur + 1)}>+1</Button>
            </div>
          </div>
        </AnimaPlate>

        {/* Zeón */}
        <AnimaPlate title="Zeón" headerVariant="rule" book="arcana">
          <div className="p-2.5 space-y-2">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <Wand2 className="h-3.5 w-3.5 text-magic" aria-hidden="true" />
                ACT {computed.magic.actFinal}
              </span>
              <span className="text-xl font-bold text-foreground">
                {zeonCur} <span className="text-xs font-normal text-muted">/ {zeonMax}</span>
              </span>
            </div>
            <ProgressBar value={zeonCur} max={zeonMax} tone="magic" />
            <div className="flex items-center gap-1">
              <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => setZeon(zeonCur - deltaZeon)}>
                −{deltaZeon}
              </Button>
              <Input
                type="number"
                aria-label="Cantidad de Zeón"
                className="h-7 w-14 text-xs text-center px-1"
                value={deltaZeon}
                onChange={(e) => setDeltaZeon(Math.max(1, Number(e.target.value) || 1))}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px] ml-auto"
                onClick={() => setZeon(zeonCur + computed.magic.regZeonFinal)}
                title="Sumar regeneración mágica"
              >
                +{computed.magic.regZeonFinal} Reg.
              </Button>
            </div>
          </div>
        </AnimaPlate>

        {/* Ki */}
        <AnimaPlate title={sheet.ki.unificacion === 'Sí' ? 'Ki (Unificado)' : 'Ki (Por Stat)'} headerVariant="rule" book="dominus">
          <div className="p-2.5 space-y-2">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-ki" aria-hidden="true" />
                Acum. {computed.ki.acumTotal}
              </span>
              <span className="text-xl font-bold text-foreground">
                {kiCur} <span className="text-xs font-normal text-muted">/ {kiMax}</span>
              </span>
            </div>
            {sheet.ki.unificacion === 'Sí' ? (
              <>
                <ProgressBar value={kiCur} max={kiMax} tone="ki" />
                <div className="flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => setKi(kiCur - 1)}>−1</Button>
                    <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => setKi(kiCur - 5)}>−5</Button>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setKi(kiCur + computed.ki.acumTotal)}>
                    +{computed.ki.acumTotal} Acum.
                  </Button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-6 gap-0.5 text-center text-[10px] tabular-nums">
                {KI_STAT_KEYS.map((st) => {
                  const mx = computed.ki.kiPorStat[st] ?? 0;
                  const cv = sheet.partida.kiPorStatActual[st] ?? mx;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setKiStat(st, cv - 1)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setKiStat(st, cv + (computed.ki.acumPorStat[st] ?? 1));
                      }}
                      title={`${st}: clic -1 · clic dcho. +acum.`}
                      className="border border-border rounded-[2px] py-0.5 hover:border-primary cursor-pointer bg-surface-elevated/40"
                    >
                      <div className="text-[8.5px] font-mono text-muted">{st}</div>
                      <div className="font-bold text-foreground leading-tight">{cv}</div>
                      <div className="text-[8px] text-muted">/{mx}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </AnimaPlate>
      </div>

      {/* Barra de estados alterados (1 clic) y penalizadores en vivo */}
      <AnimaPlate
        title="Estados alterados y penalizadores en vivo"
        headerVariant="rule"
        right={
          hasAnyStatusOrPenalty ? (
            <button
              type="button"
              onClick={clearStatusEffects}
              className="text-[11px] text-primary hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Limpiar estados
            </button>
          ) : (
            <span className="text-[10.5px] text-muted">1 clic · se limpian al descansar</span>
          )
        }
      >
        <div className="p-2.5 space-y-2.5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Estados alterados">
            {STATUS_EFFECT_DEFS.map((eff) => {
              const active = activeStatusIds.includes(eff.id);
              return (
                <button
                  key={eff.id}
                  type="button"
                  aria-pressed={active}
                  title={eff.resumen}
                  onClick={() => toggleStatusEffect(eff.id)}
                  className={`min-h-[34px] sm:min-h-[28px] px-2.5 py-1 rounded-[2px] border text-[11.5px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'border-danger bg-danger-soft text-danger font-semibold'
                      : 'border-border-strong/60 bg-surface text-foreground hover:border-primary hover:bg-surface-elevated'
                  }`}
                >
                  {eff.nombre}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border/60 text-[11.5px]">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-muted whitespace-nowrap">Penalizador global:</span>
              <Input
                type="number"
                aria-label="Penalizador global a toda acción"
                className="h-7 w-16 text-xs text-center"
                value={sheet.partida.penalizadorGlobal ?? 0}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    partida: { ...s.partida, penalizadorGlobal: Number(e.target.value) || 0 },
                  }))
                }
              />
            </label>

            {activeStatusIds.includes('sangrado') && (
              <div className="inline-flex items-center gap-1.5">
                <label className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                  <span className="text-muted whitespace-nowrap">Sangrado / asalto:</span>
                  <Input
                    type="number"
                    min={0}
                    aria-label="PV perdidos por sangrado en cada asalto"
                    className="h-7 w-14 text-xs text-center"
                    value={sheet.partida.sangradoPorAsalto ?? 0}
                    onChange={(e) =>
                      updateActive((s) => ({
                        ...s,
                        partida: { ...s.partida, sangradoPorAsalto: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                  />
                </label>
                {live.bleedPerRound > 0 && (
                  <Button
                    size="sm"
                    variant="danger"
                    className="h-7 px-2 text-[11px]"
                    onClick={() => setPV(pvCur - live.bleedPerRound)}
                  >
                    Aplicar −{live.bleedPerRound} PV
                  </Button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 ml-auto tabular-nums">
              {live.encumbranceStatus !== 'normal' && (
                <Badge variant={live.encumbranceStatus === 'exceso' ? 'danger' : 'warning'} title={live.encumbranceNote}>
                  <AlertTriangle className="h-3 w-3 mr-1" aria-hidden="true" />
                  {live.encumbranceStatus === 'exceso' ? 'Exceso carga' : 'Sobrepeso'} ({formatSigned(live.movimientoDelta)} Mov)
                </Badge>
              )}
              {hasAnyStatusOrPenalty && (
                <span className="text-[11px] font-mono text-danger bg-danger-soft/70 border border-danger/30 rounded-[2px] px-2 py-0.5">
                  Turno {formatSigned(live.turnoDelta)} · HA {formatSigned(live.ataqueDelta)} · HP{' '}
                  {formatSigned(live.paradaDelta)} · HE {formatSigned(live.esquivaDelta)} · Sec{' '}
                  {formatSigned(live.secundariasDelta)} · Proy {formatSigned(live.proyeccionDelta)}
                </span>
              )}
            </div>
          </div>

          {live.impideAccionesActivas && (
            <div className="rounded-[2px] border border-danger/40 bg-danger-soft/80 px-2.5 py-1.5 text-[11.5px] text-danger flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Uno o más estados activos impiden realizar acciones activas.</span>
            </div>
          )}
        </div>
      </AnimaPlate>

      {/* Cuerpo principal: 8 cols Acción y Recursos | 4 cols Tiradas, Stats, Ventajas y Notas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-8 space-y-3 min-w-0">
          {/* ARMAS Y COMBATE EN VIVO */}
          <AnimaPlate
            title="Combate y Armas (clic para lanzar d100 abierto)"
            right={
              <div className="flex items-center gap-2 text-[10.5px]">
                <span className="hidden sm:inline opacity-85">Mod. ATA:</span>
                <input
                  type="number"
                  aria-label="Modificador temporal a toda acción"
                  value={tempATA}
                  onChange={(e) =>
                    updateActive((s) => ({
                      ...s,
                      partida: { ...s.partida, modTemporalATA: Number(e.target.value) || 0 },
                    }))
                  }
                  className="w-12 h-5 px-1 text-center font-mono rounded-[2px] bg-surface text-foreground border border-brass"
                />
                <button
                  type="button"
                  onClick={() => setActiveTab('combate')}
                  className="underline cursor-pointer"
                >
                  Combate →
                </button>
              </div>
            }
          >
            <div className="table-wrapper">
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Arma</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Turno</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Ataque</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Defensa</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Daño</th>
                    <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border hidden sm:table-cell">Crít. / Ent. / Rot.</th>
                  </tr>
                </thead>
                <tbody>
                  {computed.combat.armas.map((w) => (
                    <tr key={w.id}>
                      <th scope="row" className="font-semibold">
                        <div>{w.nombre}</div>
                        <div className="text-[10px] font-normal text-muted">{w.conocida}</div>
                      </th>
                      <td className="text-center">
                        <button
                          type="button"
                          onClick={() => rollAnimaDice(`Turno (${w.nombre})`, w.turnoFinal + turnoMod)}
                          className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                        >
                          {w.turnoFinal + turnoMod}
                        </button>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          onClick={() => rollAnimaDice(`Ataque (${w.nombre})`, w.haFinal + haMod)}
                          className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                        >
                          {w.haFinal + haMod}
                        </button>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          onClick={() => rollAnimaDice(`${w.defensaTipo} (${w.nombre})`, w.hdFinal + getDefMod(w.defensaTipo))}
                          className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                        >
                          {w.hdFinal + getDefMod(w.defensaTipo)}
                        </button>
                      </td>
                      <td className="text-center font-mono font-bold tabular-nums">{w.danoFinal}</td>
                      <td className="text-[10.5px] text-muted hidden sm:table-cell tabular-nums">
                        {w.critico1}{w.critico2 !== '-' ? `/${w.critico2}` : ''} · Ent {w.entereza} · Rot {w.rotura}
                      </td>
                    </tr>
                  ))}
                  {/* Fila Desarmado siempre disponible */}
                  <tr>
                    <th scope="row" className="font-medium text-muted">Desarmado</th>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Turno (Desarmado)', computed.combat.sinArmas.turno + turnoMod)}
                        className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                      >
                        {computed.combat.sinArmas.turno + turnoMod}
                      </button>
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Ataque (Desarmado)', computed.combat.sinArmas.ha + haMod)}
                        className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                      >
                        {computed.combat.sinArmas.ha + haMod}
                      </button>
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Defensa (Desarmado)', computed.combat.sinArmas.hd + hpMod)}
                        className="font-mono font-bold tabular-nums px-2 py-1 sm:py-0.5 rounded-[2px] border border-border hover:border-primary hover:bg-primary-soft cursor-pointer"
                      >
                        {computed.combat.sinArmas.hd + hpMod}
                      </button>
                    </td>
                    <td className="text-center font-mono font-bold tabular-nums">{computed.combat.sinArmas.dano}</td>
                    <td className="text-[10.5px] text-muted hidden sm:table-cell">CON</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {(tempATA !== 0 || tempFis !== 0) && (
              <div className="px-3 py-1 bg-warning-soft/60 border-t border-border text-[11px] flex items-center justify-between">
                <span>Modificadores temporales activos: <strong>ATA {tempATA}</strong> · <strong>Físico {tempFis}</strong></span>
                <button
                  type="button"
                  className="underline cursor-pointer"
                  onClick={() => updateActive((s) => ({ ...s, partida: { ...s.partida, modTemporalATA: 0, modTemporalFisico: 0 } }))}
                >
                  Restablecer
                </button>
              </div>
            )}
          </AnimaPlate>

          {/* RESISTENCIAS + ARMADURA (TA) + CALCULADORA DE DAÑO */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <AnimaPlate title="Resistencias" headerVariant="rule" className="md:col-span-5">
              <div className="p-2.5 grid grid-cols-5 gap-1.5">
                {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
                  <button
                    key={rk}
                    type="button"
                    onClick={() => rollAnimaDice(rk, computed.char.resistencias[rk].total)}
                    className="rounded-[2px] border border-border py-1.5 text-center hover:border-primary hover:bg-primary-soft cursor-pointer transition-colors"
                  >
                    <div className="text-[10px] font-mono text-muted">{rk}</div>
                    <div className="text-base font-bold tabular-nums text-foreground">
                      {computed.char.resistencias[rk].total}
                    </div>
                  </button>
                ))}
              </div>
            </AnimaPlate>

            <AnimaPlate title="Armadura (TA) y Daño" headerVariant="rule" className="md:col-span-7">
              <div className="p-2 space-y-2 text-xs">
                <div className="grid grid-cols-7 gap-1 text-center tabular-nums">
                  {DAMAGE_TYPE_KEYS.map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setIncomingType(dt)}
                      className={`rounded-[2px] border py-1 cursor-pointer ${
                        incomingType === dt ? 'border-primary bg-primary-soft' : 'border-border bg-surface-elevated/40'
                      }`}
                    >
                      <div className="text-[9px] font-mono text-muted">{dt}</div>
                      <div className="font-bold text-foreground">{computed.combat.taCuerpo[dt]}</div>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] pt-0.5">
                  <span className="text-muted">Daño bruto ({incomingType}, TA {taSelected}):</span>
                  <Input
                    type="number"
                    className="h-6 w-16 text-xs text-center"
                    value={incomingDmg}
                    onChange={(e) => setIncomingDmg(Math.max(0, Number(e.target.value) || 0))}
                  />
                  <span className="tabular-nums">
                    ≈ <strong className="text-foreground">{netDmgEstimate} PV</strong> ({taReductionPct}% red.)
                  </span>
                  <Button
                    size="sm"
                    variant="danger"
                    className="h-6 px-2 text-[10.5px] ml-auto"
                    onClick={() => setPV(pvCur - netDmgEstimate)}
                  >
                    Aplicar −{netDmgEstimate}
                  </Button>
                </div>
              </div>
            </AnimaPlate>
          </div>

          {/* PANEL DE RECURSOS ACTIVOS: CONJUROS · KI Y TÉCNICAS · PSÍQUICOS · ELAN */}
          <AnimaPlate
            title="Habilidades Activas: Magia, Ki, Mentalismo y Elan"
            right={
              <div className="flex items-center gap-1">
                {(
                  [
                    ['todo', 'Todo'],
                    ['magia', `Magia (${knownSpells.length})`],
                    ['ki', `Ki (${computed.ki.tecnicas.length})`],
                    ['psiquicos', `Psi (${knownPowers.length})`],
                    ['elan', `Elan (${acquiredElanGifts.length})`],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFocus(id)}
                    className={`px-2 py-0.5 rounded-[2px] text-[10.5px] cursor-pointer transition-colors ${
                      focus === id
                        ? 'bg-surface text-foreground font-semibold border border-brass'
                        : 'text-[var(--band-fg)]/80 hover:text-[var(--band-fg)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            }
          >
            <div className="p-3 space-y-4 text-xs">
              {/* --- CONJUROS Y PROYECCIÓN MÁGICA --- */}
              {(focus === 'todo' || focus === 'magia') && (hasMagic || focus === 'magia') && (
                <section className="space-y-2" data-book="arcana">
                  <div className="anima-rule-header !px-0">
                    <span className="anima-rule-title flex items-center gap-1.5">
                      <Wand2 className="h-3.5 w-3.5" aria-hidden="true" /> Conjuros y Proyección Mágica
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Proy. Mágica Ofensiva', computed.magic.proyMagOfensiva + proyMod)}
                        className="font-mono font-bold px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                      >
                        At. {computed.magic.proyMagOfensiva + proyMod}
                      </button>
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Proy. Mágica Defensiva', computed.magic.proyMagDefensiva + proyMod)}
                        className="font-mono font-bold px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                      >
                        Def. {computed.magic.proyMagDefensiva + proyMod}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('misticos')}
                        className="text-primary underline cursor-pointer"
                      >
                        Grimorio →
                      </button>
                    </div>
                  </div>
                  {knownSpells.length === 0 ? (
                    <p className="text-[11px] text-muted">
                      Sin conjuros añadidos. Vías activas: {sheet.misticos.vias.map((v) => v.via).join(', ') || 'ninguna'}.{' '}
                      <button type="button" onClick={() => setActiveTab('misticos')} className="underline text-primary cursor-pointer">
                        Abrir Místicos
                      </button>
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70 border border-border/70 rounded-[2px]">
                      {knownSpells.map(({ name, def }) => {
                        const open = expandedKey === `sp:${name}`;
                        return (
                          <div key={name} className="px-2.5 py-2 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedKey(open ? null : `sp:${name}`)}
                                className="flex items-center gap-1 text-left font-display font-semibold text-[13.5px] text-primary cursor-pointer"
                              >
                                {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                <span>{name}</span>
                                {def && (
                                  <span className="font-sans font-normal text-[10.5px] text-muted ml-1">
                                    Nv {def.nivel} · {def.accion} · {def.tipo}
                                  </span>
                                )}
                              </button>
                              {def && (
                                <div className="flex items-center gap-1 tabular-nums text-[10.5px]">
                                  {(['base', 'intermedio', 'avanzado', 'arcano'] as const).map((gr, idx) => {
                                    const z = def.zeon[gr];
                                    const lbl = ['B', 'I', 'Av', 'Ar'][idx];
                                    return (
                                      <button
                                        key={gr}
                                        type="button"
                                        title={`Lanzar grado ${gr} (−${z} Zeón)`}
                                        onClick={() => setZeon(zeonCur - z)}
                                        className="px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary hover:bg-primary-soft cursor-pointer font-mono"
                                      >
                                        {lbl}:{z}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                            {open && def && (
                              <div className="pl-5 pt-1 text-[12px] font-display leading-snug space-y-1 text-foreground">
                                <p><strong>Efecto:</strong> {def.efecto}</p>
                                <div className="grid grid-cols-2 gap-x-3 text-[11px] text-muted">
                                  <div><strong className="text-foreground">Base:</strong> {def.grados.base || '—'}</div>
                                  <div><strong className="text-foreground">Inter.:</strong> {def.grados.intermedio || '—'}</div>
                                  <div><strong className="text-foreground">Avanz.:</strong> {def.grados.avanzado || '—'}</div>
                                  <div><strong className="text-foreground">Arcano:</strong> {def.grados.arcano || '—'}</div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* --- TÉCNICAS Y HABILIDADES DE KI --- */}
              {(focus === 'todo' || focus === 'ki') && (hasKi || focus === 'ki') && (
                <section className="space-y-2" data-book="dominus">
                  <div className="anima-rule-header !px-0">
                    <span className="anima-rule-title flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" /> Técnicas de Ki, Habilidades y Némesis
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="text-muted tabular-nums">Det. {computed.ki.deteccionKi ?? '—'} · Ocu. {computed.ki.ocultacionKi ?? '—'}</span>
                      <button type="button" onClick={() => setActiveTab('ki')} className="text-primary underline cursor-pointer">
                        Ir a Ki →
                      </button>
                    </div>
                  </div>
                  {computed.ki.tecnicas.length === 0 ? (
                    <p className="text-[11px] text-muted">
                      Sin técnicas de dominio añadidas.{' '}
                      <button type="button" onClick={() => setActiveTab('ki')} className="underline text-primary cursor-pointer">
                        Elegir en Escuelas y Técnicas ({PRESET_KI_TECHNIQUES.total})
                      </button>
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70 border border-border/70 rounded-[2px]">
                      {computed.ki.tecnicas.map((t, idx) => {
                        const raw = sheet.ki.tecnicas[idx];
                        const open = expandedKey === `ki:${t.id}`;
                        const preset = raw
                          ? PRESET_KI_TECHNIQUES.tecnicas.find(
                              (p) => p.nombre.trim().toLowerCase() === raw.nombre.trim().toLowerCase(),
                            )
                          : undefined;
                        const dist =
                          raw?.kiDistribuido && Object.values(raw.kiDistribuido).some((v) => v > 0)
                            ? raw.kiDistribuido
                            : preset?.kiPorStat ?? {};
                        const kiText = KI_STAT_KEYS.filter((st) => (dist[st] ?? 0) > 0)
                          .map((st) => `${st} ${dist[st]}`)
                          .join('  ');
                        return (
                          <div key={t.id} className="px-2.5 py-2 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedKey(open ? null : `ki:${t.id}`)}
                                className="flex items-center gap-1 text-left cursor-pointer"
                              >
                                {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                <span className="anima-tech-title !text-[0.95rem]">{t.nombre}</span>
                                <span className="text-[10.5px] text-muted ml-1 tabular-nums">
                                  Nv {t.nivel} · {t.cmFinal} CM
                                </span>
                              </button>
                              <div className="flex items-center gap-2">
                                {kiText && (
                                  <span className="font-display italic font-bold text-[11.5px]">{kiText}</span>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 px-2 text-[10.5px]"
                                  onClick={() => spendTechniqueKi(t.id, t.costeKiTotal)}
                                >
                                  Usar ({t.costeKiTotal} Ki)
                                </Button>
                              </div>
                            </div>
                            {open && raw?.descripcion && (
                              <p className="pl-5 text-[12px] font-display leading-snug text-foreground">
                                {raw.descripcion}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {(sheet.ki.habilidadesActivas.length > 0 || sheet.ki.nemesisActivas.length > 0 || sheet.ki.sellosDragon.length > 0) && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {sheet.ki.habilidadesActivas.map((h) => {
                        const def = KI_TECHNIQUES_DATA.habilidadesKi.find((x) => x.nombre === h);
                        return (
                          <span
                            key={h}
                            title={def?.descripcionPdf || h}
                            className="px-1.5 py-0.5 rounded-[2px] border border-border bg-surface-elevated/60 text-[10.5px]"
                          >
                            {h}
                          </span>
                        );
                      })}
                      {sheet.ki.nemesisActivas.map((h) => (
                        <span
                          key={h}
                          className="px-1.5 py-0.5 rounded-[2px] border border-danger/40 bg-danger-soft text-danger text-[10.5px]"
                        >
                          {h}
                        </span>
                      ))}
                      {sheet.ki.sellosDragon.map((s, i) => (
                        <Badge key={i} variant="ki">Sello {s.elemento} ({s.nivel})</Badge>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* --- PODERES PSÍQUICOS Y MENTALISMO --- */}
              {(focus === 'todo' || focus === 'psiquicos') && (hasPsi || focus === 'psiquicos') && (
                <section className="space-y-2" data-book="psychic">
                  <div className="anima-rule-header !px-0">
                    <span className="anima-rule-title flex items-center gap-1.5">
                      <Brain className="h-3.5 w-3.5" aria-hidden="true" /> Mentalismo y Poderes Psíquicos
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Potencial Psíquico', computed.psychic.potencialPsi)}
                        className="font-mono font-bold px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                      >
                        Pot. {computed.psychic.potencialPsi}
                      </button>
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Proy. Psíquica Of.', computed.psychic.proyPsiOfensiva + proyMod)}
                        className="font-mono font-bold px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                      >
                        At. {computed.psychic.proyPsiOfensiva + proyMod}
                      </button>
                      <button
                        type="button"
                        onClick={() => rollAnimaDice('Proy. Psíquica Def.', computed.psychic.proyPsiDefensiva + proyMod)}
                        className="font-mono font-bold px-1.5 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                      >
                        Def. {computed.psychic.proyPsiDefensiva + proyMod}
                      </button>
                      <button type="button" onClick={() => setActiveTab('psiquicos')} className="text-primary underline cursor-pointer">
                        Psíquicos →
                      </button>
                    </div>
                  </div>
                  {knownPowers.length === 0 ? (
                    <p className="text-[11px] text-muted">
                      Sin poderes psíquicos adquiridos. Disciplinas: {sheet.psiquicos.disciplinas.join(', ') || 'ninguna'}.
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70 border border-border/70 rounded-[2px]">
                      {knownPowers.map((p) => {
                        const open = expandedKey === `psi:${p.nombre}`;
                        return (
                          <div key={p.nombre} className="px-2.5 py-2 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedKey(open ? null : `psi:${p.nombre}`)}
                                className="flex items-center gap-1 text-left cursor-pointer"
                              >
                                {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                <span className="font-display font-semibold text-[13.5px] text-psychic">{p.nombre}</span>
                                <span className="text-[10.5px] text-muted ml-1">
                                  {p.disciplina} · Nv {p.nivel} {p.isInnate ? '· Innato' : ''}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => rollAnimaDice(`Poder: ${p.nombre}`, computed.psychic.potencialPsi + p.bonusFinal)}
                                className="font-mono text-[11px] font-bold px-2 py-0.5 border border-border rounded-[2px] hover:border-primary cursor-pointer"
                              >
                                Pot. +{p.bonusFinal}
                              </button>
                            </div>
                            {open && p.def && (
                              <div className="pl-5 pt-1 space-y-1 text-[11.5px]">
                                {p.def.descripcionPdf && <p className="font-display text-foreground">{p.def.descripcionPdf}</p>}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-0.5 tabular-nums">
                                  {Object.entries(p.def.efectos).map(([k, v]) => (
                                    <div key={k}><strong className="font-mono text-muted">{k}:</strong> {String(v)}</div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {sheet.psiquicos.patronesMentales.length > 0 && (
                    <div className="text-[11px] text-muted">
                      <strong className="text-foreground">Patrones:</strong> {sheet.psiquicos.patronesMentales.join(', ')}
                    </div>
                  )}
                </section>
              )}

              {/* --- ELAN Y DONES --- */}
              {(focus === 'todo' || focus === 'elan') && (hasElan || focus === 'elan') && (
                <section className="space-y-2" data-book="elan">
                  <div className="anima-rule-header !px-0">
                    <span className="anima-rule-title flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5" aria-hidden="true" /> Elan y Dones
                    </span>
                    <button type="button" onClick={() => setActiveTab('elan')} className="text-[11px] text-primary underline cursor-pointer">
                      Ir a Elan →
                    </button>
                  </div>
                  {acquiredElanGifts.length === 0 ? (
                    <p className="text-[11px] text-muted">
                      Sin dones de Elan activados. Deidades: {sheet.elan.entradas.map((e) => `${e.deidad} (${e.valor})`).join(', ') || 'ninguna'}.
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70 border border-border/70 rounded-[2px]">
                      {acquiredElanGifts.map((g, i) => (
                        <div key={i} className="px-2.5 py-1.5 text-[12px]">
                          <strong className="font-display text-foreground">{g.nombre}</strong>{' '}
                          <span className="text-[10.5px] text-muted">({g.deidad} · {g.valor})</span>
                          {g.desc && <p className="text-[11px] text-muted leading-snug">{g.desc}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </AnimaPlate>

          {/* HABILIDADES SECUNDARIAS RÁPIDAS */}
          <AnimaPlate
            title="Habilidades Secundarias (clic para tirar d100)"
            headerVariant="rule"
            right={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSecOnlyTrained((v) => !v)}
                  className={`px-2 py-0.5 rounded-[2px] border text-[10.5px] cursor-pointer ${
                    secOnlyTrained ? 'border-primary bg-primary-soft text-primary font-semibold' : 'border-border text-muted'
                  }`}
                >
                  {secOnlyTrained ? 'Entrenadas' : 'Todas'}
                </button>
              </div>
            }
          >
            <div className="p-2.5 space-y-2">
              <div className="relative max-w-xs">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  className="h-7 pl-8 text-xs"
                  placeholder="Filtrar habilidad secundaria…"
                  value={secQuery}
                  onChange={(e) => setSecQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                {filteredSec.length === 0 ? (
                  <span className="text-xs text-muted">Sin resultados. Prueba mostrando «Todas».</span>
                ) : (
                  filteredSec.map((sk) => {
                    const effectiveVal = sk.total + secMod + (sk.penalizadorEquipo !== 0 ? tempFis : 0);
                    return (
                      <button
                        key={sk.orden}
                        type="button"
                        onClick={() => rollAnimaDice(sk.nombre, effectiveVal)}
                        className="inline-flex items-center gap-1.5 px-2 py-1.5 sm:py-1 rounded-[2px] border border-border bg-surface-elevated/40 hover:border-primary hover:bg-primary-soft text-[11.5px] cursor-pointer tabular-nums"
                      >
                        <span className="text-foreground font-medium">{sk.nombre}</span>
                        <span className={`font-mono font-bold ${effectiveVal < 0 ? 'text-danger' : 'text-foreground'}`}>
                          {effectiveVal >= 0 ? `+${effectiveVal}` : effectiveVal}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </AnimaPlate>
        </div>

        {/* COLUMNA DERECHA (4 cols): HISTORIAL d100 · CARACTERÍSTICAS · VENTAJAS · NOTAS & MONEDAS */}
        <div className="xl:col-span-4 space-y-3 min-w-0">
          {/* Historial de tiradas + dado rápido */}
          <AnimaPlate
            title="Tiradas d100 abierto"
            right={
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Dado libre"
                  onClick={() => rollAnimaDice('d100 puro', 0)}
                  className="px-2 py-0.5 rounded-[2px] bg-surface text-foreground border border-brass text-[10.5px] font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Dices className="h-3 w-3" aria-hidden="true" /> d100
                </button>
                {diceLog.length > 0 && (
                  <button
                    type="button"
                    onClick={clearDiceLog}
                    className="text-[10.5px] underline cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            }
          >
            <div className="max-h-72 overflow-y-auto divide-y divide-border text-xs">
              {diceLog.length === 0 ? (
                <p className="p-3.5 text-muted">
                  Pulsa cualquier arma, resistencia, proyección o habilidad secundaria para lanzar 1d100 abierto.
                </p>
              ) : (
                diceLog.map((r) => (
                  <div key={r.id} className="px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-medium flex items-center gap-1.5 flex-wrap">
                        <span className="truncate">{r.label}</span>
                        {r.isPifia && <Badge variant="danger">PIFIA</Badge>}
                        {r.isOpen && <Badge variant="success">ABIERTA</Badge>}
                      </div>
                      <div className="text-[10.5px] font-mono text-muted truncate">
                        [{r.rolls.join(' + ')}] {r.modifier >= 0 ? `+ ${r.modifier}` : `− ${Math.abs(r.modifier)}`}
                      </div>
                    </div>
                    <strong className="text-lg font-bold font-mono tabular-nums text-foreground shrink-0">
                      {r.total}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </AnimaPlate>

          {/* Características rápidas */}
          <AnimaPlate title="Características (clic: d100 + bono)" headerVariant="rule">
            <div className="p-2 grid grid-cols-4 gap-1.5 tabular-nums">
              {STAT_KEYS.map((k) => {
                const st = computed.char.stats[k];
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => rollAnimaDice(`Control ${k}`, st.bonus)}
                    className="rounded-[2px] border border-border py-1 text-center hover:border-primary hover:bg-primary-soft cursor-pointer"
                  >
                    <div className="text-[9.5px] font-mono text-muted">{k}</div>
                    <div className="text-sm font-bold text-foreground leading-tight">{st.final}</div>
                    <div className="text-[10px] text-muted">{st.bonus >= 0 ? `+${st.bonus}` : st.bonus}</div>
                  </button>
                );
              })}
            </div>
          </AnimaPlate>

          {/* Ventajas / Desventajas / Legados */}
          <AnimaPlate
            title="Rasgos de mesa"
            headerVariant="italic"
            right={
              <button type="button" onClick={() => setActiveTab('principal')} className="text-[10.5px] text-muted hover:text-primary cursor-pointer">
                Principal →
              </button>
            }
          >
            <div className="p-2.5 space-y-1.5 text-[11.5px]">
              <div>
                <strong className="text-foreground">Ventajas:</strong>{' '}
                <span className="text-muted">{sheet.ventajas.join(', ') || '—'}</span>
              </div>
              <div>
                <strong className="text-foreground">Desventajas:</strong>{' '}
                <span className="text-muted">{sheet.desventajas.join(', ') || '—'}</span>
              </div>
              {sheet.legados.length > 0 && (
                <div className="space-y-0.5 pt-0.5">
                  <strong className="text-foreground">Legados de Sangre:</strong>
                  <ul className="space-y-0.5 pl-2 border-l border-brass/50">
                    {sheet.legados.map((l) => {
                      const def = ADVANTAGES_DATA.legadosDeSangre.find((x) => x.nombre === l);
                      return (
                        <li key={l} className="text-[11px] leading-snug">
                          <span className="italic text-foreground/90 font-medium">{l}:</span>{' '}
                          <span className="text-muted">{def?.resumenEfectos || def?.descripcion || 'Legado personalizado.'}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {computed.char.recordatorioAfinidadElemental && (
                    <div className="text-[10.5px] italic text-danger">{computed.char.recordatorioAfinidadElemental}</div>
                  )}
                </div>
              )}
              <div className="pt-1 border-t border-border/60 flex items-center justify-between text-[11px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  Pres. base <strong>{computed.char.presencia.total}</strong>
                </span>
                <span>Salud mental <strong>{computed.char.saludMental}</strong> ({computed.char.umbralCordura})</span>
              </div>
            </div>
          </AnimaPlate>

          {/* Monedas y Notas de sesión */}
          <AnimaPlate title="Notas de sesión y Monedas" headerVariant="italic">
            <div className="p-2.5 space-y-2.5">
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    ['monedasOro', 'Oro'],
                    ['monedasPlata', 'Plata'],
                    ['monedasCobre', 'Cobre'],
                  ] as const
                ).map(([fk, lbl]) => (
                  <label key={fk} className="block">
                    <span className="text-[10px] text-muted block">{lbl}</span>
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      value={sheet.general[fk]}
                      onChange={(e) =>
                        updateActive((s) => ({
                          ...s,
                          general: { ...s.general, [fk]: Number(e.target.value) || 0 },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
              <Textarea
                rows={4}
                value={sheet.partida.notasSesion}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, partida: { ...s.partida, notasSesion: e.target.value } }))
                }
                placeholder="Estados alterados, efectos mantenidos, iniciativa, botín…"
              />
            </div>
          </AnimaPlate>
        </div>
      </div>
    </div>
  );
}
