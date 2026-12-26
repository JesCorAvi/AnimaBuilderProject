/**
 * Motor de Características y Estadísticas Derivadas.
 * Referencias exactas: hoja `Principal` y `Combate!AY6` de Ficha Anima v8.7.0.xlsm.
 */
import { ADVANTAGES_DATA, CORE_TABLES, RACES } from '@/data';
import {
  getCategoryNum,
  getStatBonus,
  getStatCost,
  hasAdv,
  hasNoNaturalRegen,
  isSpiritualCreature,
  lookupApprox,
  normText,
} from './helpers';
import {
  STAT_KEYS,
  type BreakdownItem,
  type CharacterSheet,
  type ResistanceKey,
  type StatBreakdown,
  type StatKey,
} from './types';

export interface StatComputed {
  base: number;
  raceBonus: number;
  advantageBonus: number;
  mod: number;
  preCap: number;
  final: number;
  bonus: number;
  cost: number;
  breakdown: StatBreakdown;
}

export interface CharacteristicsResult {
  stats: Record<StatKey, StatComputed>;
  statPointsUsed: number;
  pv: StatBreakdown;
  regeneracion: StatBreakdown;
  regeneracionTexto: string;
  regeneracionPen: string;
  cansancio: StatBreakdown;
  tamano: StatBreakdown;
  tamanoCategoria: string;
  tipoMovimiento: StatBreakdown;
  movimientoTexto: string;
  numAcciones: number;
  presencia: StatBreakdown;
  resistencias: Record<ResistanceKey, StatBreakdown>;
  turnoBase: number;
  turnoStats: number;
  turnoCat: number;
  turnoEquipo: number;
  turnoNatural: StatBreakdown;
  pcBase: StatBreakdown;
  pcGastados: number;
  ajusteNivel: StatBreakdown;
  nivelTotal: number;
  nivelEfectivo: number;
  idiomasMax: number;
  cargaMaxima: number;
  pesoNatural: number;
  saludMental: string;
  umbralCordura: string;
  famaReconocimiento: string;
  umbralFama: string;
  recordatorioAfinidadElemental: string;
  bonosCaractDisponibles: number;
  raceObj: (typeof RACES)[number] | undefined;
  nephilimObj: (typeof RACES)[number] | undefined;
}

function findRace(name: string) {
  if (!name) return undefined;
  return RACES.find((r) => normText(r.nombre) === normText(name));
}

function combineRaceResistance(raceVal: number, nephVal: number): number {
  // Principal!H58:H62: si mismo signo -> mayor absoluto; si signo opuesto -> suma
  if (nephVal === 0) return raceVal;
  if (raceVal === 0) return nephVal;
  if (Math.sign(raceVal) === Math.sign(nephVal)) {
    return Math.sign(raceVal) * Math.max(Math.abs(raceVal), Math.abs(nephVal));
  }
  return raceVal + nephVal;
}

export function computeCharacteristics(
  sheet: CharacterSheet,
  opts: {
    armorPenNatural?: number;
    armorRestMovimiento?: number;
    armorPenFisico?: number;
    armorReqTotal?: number;
    armorPenNatTotal?: number;
    llevarArmaduraFinal?: number;
    modATA?: number;
    pvMultiplosComprados?: number;
    pvPorMultiploCat?: number;
    kiHabilidadesActivas?: string[];
    nemesisActivas?: string[];
    psiStatBonuses?: Partial<Record<StatKey, number>>;
    psiIncrementoTotal?: number;
    psiRegenBonus?: number;
    psiMovBonus?: number;
    psiRFBonus?: number;
    psiRPBonus?: number;
    psiTurnoBonus?: number;
    sheeleVinculadaPODPen?: number;
    hasInhumanidad?: boolean;
    hasZen?: boolean;
  } = {},
): CharacteristicsResult {
  const { general, ventajas, desventajas, legados, categorias } = sheet;
  const raceObj = findRace(general.raza);
  const nephilimObj = findRace(general.nephilim);
  const spiritual = isSpiritualCreature(general.tipoCriatura);
  const isCreature = general.raza === 'Criatura';
  const nivelTotal = categorias.reduce((acc, c) => acc + Math.max(0, c.nivel), 0);

  const hasAdvantage = (...names: string[]) => hasAdv(ventajas, ...names);
  const hasDisadv = (...names: string[]) => hasAdv(desventajas, ...names);
  const hasLegacy = (...names: string[]) => hasAdv(legados, ...names);
  const kiHas = (name: string) =>
    opts.kiHabilidadesActivas?.some((k) => normText(k) === normText(name)) ?? false;
  const nemHas = (name: string) =>
    opts.nemesisActivas?.some((k) => normText(k) === normText(name)) ?? false;

  // 1. Base + Race + Advantage stat bonuses (Principal!AO11:AS18)
  const stats = {} as Record<StatKey, StatComputed>;
  let statPointsUsed = 0;

  for (const key of STAT_KEYS) {
    const base = sheet.stats[key].base;
    const mod = sheet.stats[key].mod;
    statPointsUsed += base + (base === 10 ? 1 : 0); // Principal!D10

    const effectiveKey: StatKey = key === 'CON' && spiritual ? 'POD' : key;
    const raceBonus =
      (raceObj?.caracteristicas[effectiveKey] ?? 0) +
      (nephilimObj?.caracteristicas[effectiveKey] ?? 0);

    // Ventaja "+1 a característica: XXX" + bonos por nivel (Principal!H50:H53 / J50:J53 -> Tablas!F242:F249)
    const advBonus =
      ventajas.filter((v) => normText(v) === normText(`+1 a característica: ${key}`)).length +
      (sheet.bonosCaractNivel?.[key] ?? 0);

    const sheelePen = key === 'POD' ? (opts.sheeleVinculadaPODPen ?? 0) : 0;

    // Principal!AQ11:AQ18
    const preCapBase =
      (key === 'CON' && spiritual ? sheet.stats.POD.base : base) +
      raceBonus +
      advBonus +
      sheelePen;

    // Psychic temporary bonuses (Principal!AR11:AR18 -> AS11:AS18)
    const ar = (opts.psiIncrementoTotal ?? 0) + (opts.psiStatBonuses?.[key] ?? 0);
    const asVal =
      preCapBase < 10
        ? Math.min(10, ar + preCapBase) + Math.trunc(Math.max(0, (ar + preCapBase - 10) / 2))
        : preCapBase + Math.trunc(ar / 2);

    // Principal!G11:G18 (Nota: CON para seres espirituales toma POD)
    let finalVal: number;
    if (key === 'CON' && spiritual) {
      finalVal = Math.min(20, Math.max(0, stats.POD?.final ?? preCapBase + mod));
    } else {
      finalVal = Math.min(20, Math.max(0, asVal + mod));
    }
    const bonus = getStatBonus(finalVal);
    const cost = getStatCost(base);

    const items: BreakdownItem[] = [{ label: 'Base', value: base, source: `Principal!E` }];
    if (raceBonus !== 0) items.push({ label: 'Raza / Nephilim', value: raceBonus, source: 'Tabla_Razas' });
    if (advBonus !== 0) items.push({ label: 'Ventaja +1 característica', value: advBonus, source: 'Principal!AP' });
    if (sheelePen !== 0) items.push({ label: 'Sheele vinculada', value: sheelePen, source: 'Sheele!O5' });
    if (ar !== 0) items.push({ label: 'Bono psíquico (con tope)', value: asVal - preCapBase, source: 'Principal!AR:AS' });
    if (mod !== 0) items.push({ label: 'Modificador manual / temporal', value: mod, source: 'Principal!F' });

    stats[key] = {
      base,
      raceBonus,
      advantageBonus: advBonus,
      mod,
      preCap: preCapBase,
      final: finalVal,
      bonus,
      cost,
      breakdown: {
        total: finalVal,
        items,
        formulaRef: 'Principal!G11:H18 / AS11:AS18',
      },
    };
  }

  // Re-sync CON if spiritual (now that POD.final is definitely computed)
  if (spiritual) {
    stats.CON.final = Math.min(20, Math.max(0, stats.POD.final));
    stats.CON.bonus = getStatBonus(stats.CON.final);
    stats.CON.breakdown.total = stats.CON.final;
    stats.CON.breakdown.items = [
      { label: 'Usa POD (Ser espiritual / Ánima)', value: stats.POD.final, source: 'Principal!G12' },
    ];
  }

  // 2. Tamaño (Principal!AO21, AQ21, AS21, K6, L6)
  // Principal!AO21 usa E12+AP12 y E14+AP14 (donde AP solo incluye la ventaja "+1 a característica", no los bonos por nivel H50:J53)
  const conAdvOnly = ventajas.filter(
    (v) => normText(v) === normText(`+1 a característica: ${spiritual ? 'POD' : 'CON'}`),
  ).length;
  const fueAdvOnly = ventajas.filter((v) => normText(v) === normText('+1 a característica: FUE')).length;
  const conForSize = (spiritual ? sheet.stats.POD.base : sheet.stats.CON.base) + conAdvOnly;
  const fueForSize = sheet.stats.FUE.base + fueAdvOnly;
  const femaleMod = general.sexo === 'Mujer' ? -1 : 0;
  const raceSize = (raceObj?.tamano ?? 0) + (nephilimObj?.tamano ?? 0);
  const ao21 = Math.max(1, conForSize + fueForSize + femaleMod) + raceSize;
  const maxSize = isCreature
    ? 45
    : general.raza === 'Jayán' ||
        (general.raza === 'Turak' && general.cercaniaDragon.includes('Descomunales'))
      ? 24
      : 22;
  const tamanoVal = Math.min(maxSize, ao21);
  const tamanoCategoria = isCreature
    ? lookupApprox(CORE_TABLES.creacionSeres, (r) => r.fuePlusCon, tamanoVal, CORE_TABLES.creacionSeres[0]).tamano
    : (general.raza === 'Jayán' ||
          (general.raza === 'Turak' && general.cercaniaDragon.includes('Descomunales'))) &&
        tamanoVal > 22
      ? 'Grande'
      : 'Medio';

  // 3. PV Final (PDs!Z188 & Combate!AY6)
  const conValBase = stats.CON.preCap; // Principal!AQ12
  const pvBase = 20;
  const pvCon10 = conValBase * 10;
  const pvConBonus = conValBase < 1 ? 0 : getStatBonus(conValBase);
  let pvCat = 0;
  for (const cat of categorias) {
    pvCat += getCategoryNum(cat.nombre, 'PV') * Math.max(0, cat.nivel);
  }
  const dificilMatar =
    (hasAdvantage('Difícil de matar (1)') ? 10 : 0) +
    (hasAdvantage('Difícil de matar (2)') ? 20 : 0) +
    (hasAdvantage('Difícil de matar (3)') ? 30 : 0);
  const pvAdv = dificilMatar * nivelTotal; // PDs!V188
  const pvMultiplos = opts.pvMultiplosComprados ?? 0;
  const pvMultBonus = opts.pvPorMultiploCat ?? pvMultiplos * conValBase;
  const pvTotal = pvBase + pvCon10 + pvConBonus + pvCat + pvAdv + pvMultBonus + sheet.bonoEspecialVida;
  const pvItems: BreakdownItem[] = [
    { label: 'Base', value: pvBase, source: 'Combate!AY6' },
    { label: `CON (${conValBase}) × 10`, value: pvCon10, source: 'Combate!AY6' },
    { label: 'Bono de CON', value: pvConBonus, source: 'Tabla_BonoStats' },
    { label: 'Categoría × Nivel', value: pvCat, source: 'PDs!T188 / Tabla_Categorías' },
  ];
  if (pvAdv !== 0) pvItems.push({ label: 'Difícil de matar', value: pvAdv, source: 'PDs!V188' });
  if (pvMultBonus !== 0) pvItems.push({ label: 'Múltiplos de Vida comprados', value: pvMultBonus, source: 'PDs!T188' });
  if (sheet.bonoEspecialVida !== 0) {
    pvItems.push({ label: 'Especial / Ventajas', value: sheet.bonoEspecialVida, source: 'PDs!X188' });
  }

  // 4. Regeneración (Principal!AO19, AQ19, AS19, J11, K11, K12)
  const regenBase = hasNoNaturalRegen(general.tipoCriatura)
    ? 0
    : stats.CON.final === 0
      ? 0
      : lookupApprox(CORE_TABLES.regeneracion, (r) => r.con, stats.CON.final, CORE_TABLES.regeneracion[0]).regeneracion;
  const regenRace = (raceObj?.regeneracion ?? 0) + (nephilimObj?.regeneracion ?? 0);
  const regenAdv =
    (hasAdvantage('Regeneración (1) básica') ? 2 : 0) +
    (hasAdvantage('Regeneración (2) avanzada') ? 4 : 0) +
    (hasAdvantage('Regeneración (3) mayor') ? 6 : 0);
  // Principal!AQ19: +Tablas!P241 (Sangre de Aeon: Toa = +1 nivel de regeneración)
  const regenLegado = hasLegacy('Sangre de Aeon: Toa') ? 1 : 0;
  const regenSum = regenBase + regenRace + regenAdv + regenLegado;
  const regenPsi = opts.psiRegenBonus ?? 0;
  const regenPreCap = regenSum + regenPsi > 18 ? Math.max(18, regenSum) : regenSum + regenPsi;
  const regenFinal = Math.min(
    20,
    Math.max(0, regenPreCap + sheet.bonoEspecialRegen),
  );
  const regenRow =
    CORE_TABLES.regeneracion.find((r) => r.regeneracion === regenFinal) ??
    CORE_TABLES.regeneracion[0];
  const regeneracionTexto = `${regenRow.descansando}${regenRow.unidad}`;
  const regeneracionPen = regenRow.redNegativos;

  // 5. Cansancio (Principal!AO22, AQ22, AS22, N16; Incansable = Tablas!AA58)
  const cansBase = stats.CON.final;
  const cansRace = (raceObj?.cansancio ?? 0) + (nephilimObj?.cansancio ?? 0);
  const cansAdv =
    (hasAdvantage('Infatigable (1)') ? 3 : 0) +
    (hasAdvantage('Infatigable (2)') ? 6 : 0) +
    (hasAdvantage('Infatigable (3)') ? 9 : 0) -
    (hasDisadv('Exhausto') ? 1 : 0);
  const tirelessCreatureTypes = new Set([
    'Entre mundos, Creación',
    'Ánima',
    'Ánima, Elemental',
    'No muerto',
    'No muerto, Creación',
    'No muerto, Espectro',
  ]);
  const isIncansable =
    tirelessCreatureTypes.has(general.tipoCriatura) ||
    sheet.habilidadesEsenciales.some((h) => {
      const k = normText(h.nombre);
      return k === 'incansable' || k === 'exención física';
    }) ||
    sheet.elan.entradas.some((e) => e.dones.some((d) => normText(d) === 'cuerpo perfecto'));
  const cansTotal = isIncansable
    ? Math.max(0, sheet.bonoEspecialCansancio)
    : Math.max(0, cansBase + cansRace + cansAdv + sheet.bonoEspecialCansancio);

  // 6. Tipo de Movimiento (Principal!AO20, AQ20, J16, K17, L16)
  const movBase = stats.AGI.final;
  const movCreatureBonus = isCreature
    ? lookupApprox(CORE_TABLES.creacionSeres, (r) => r.fuePlusCon, tamanoVal, CORE_TABLES.creacionSeres[0]).tipoMovimiento
    : 0;
  const movArmorRest = opts.armorRestMovimiento ?? 0;
  const movAtaPen =
    (opts.modATA ?? 0) < 0 || (opts.armorPenFisico ?? 0) < 0
      ? Math.trunc((Math.min(0, opts.modATA ?? 0) + Math.min(0, opts.armorPenFisico ?? 0)) / 20)
      : 0;
  // Principal!L16 = restMov - TRUNC((MIN(0,AD14)+MIN(0,AF14))/20) -> subtracts negative so adds pen!
  const movTotal = Math.min(
    20,
    Math.max(0, movBase + movCreatureBonus + (opts.psiMovBonus ?? 0) - movArmorRest + movAtaPen),
  );
  const movRow =
    movTotal < 1
      ? undefined
      : lookupApprox(CORE_TABLES.tipoMovimiento, (r) => r.agi, movTotal, CORE_TABLES.tipoMovimiento[0]);
  const movimientoTexto = movRow?.movimiento ?? '';

  // 7. Número de Acciones (Principal!J32)
  const numAcciones = lookupApprox(
    CORE_TABLES.numAcciones,
    (r) => r.desPlusAgi,
    stats.DES.final + stats.AGI.final,
    CORE_TABLES.numAcciones[0],
  ).numAcciones;

  // 8. Presencia y Resistencias (Principal!F57:J62)
  const presenciaBase = nivelTotal === 0 ? 20 : 25 + nivelTotal * 5;
  const presenciaTotal = presenciaBase;
  const resistencias = {} as Record<ResistanceKey, StatBreakdown>;
  const elanValue = (deity: string, gift: string): number => {
    const entry = sheet.elan.entradas.find((e) => normText(e.deidad) === normText(deity));
    if (!entry) return 0;
    return entry.dones.some((d) => normText(d) === normText(gift)) ? entry.valor : 0;
  };
  const noahResistente = Math.floor(elanValue('Noah', 'Resistente') / 2); // Tablas!K1834 -> Principal!J58

  const resConfig: Array<{
    key: ResistanceKey;
    stat: StatKey;
    adv1: string;
    adv2: string;
    halfDisadv: string;
    extra: number;
  }> = [
    {
      key: 'RF',
      stat: 'CON',
      adv1: 'Res. física excepcional (1)',
      adv2: 'Res. física excepcional (2)',
      halfDisadv: 'Debilidad física', // Principal!J58: Tablas!$G$514
      extra:
        (kiHas('Dominio físico') ? 10 : 0) +
        (nemHas('Cuerpo de vacío') ? 20 : 0) +
        noahResistente +
        (opts.psiRFBonus ?? 0),
    },
    {
      key: 'RE',
      stat: 'CON',
      adv1: 'Res. física excepcional (1)',
      adv2: 'Res. física excepcional (2)',
      halfDisadv: 'Salud enfermiza', // Principal!J59: Tablas!$G$508
      extra: nemHas('Cuerpo de vacío') ? 20 : 0,
    },
    {
      key: 'RV',
      stat: 'CON',
      adv1: 'Res. física excepcional (1)',
      adv2: 'Res. física excepcional (2)',
      halfDisadv: 'Vulnerable a los venenos', // Principal!J60: Tablas!$G$509
      // Principal!J60: +20*Tablas!$P$255 (Esencia Venenosa)
      extra: (nemHas('Cuerpo de vacío') ? 20 : 0) + (hasLegacy('Esencia Venenosa') ? 20 : 0),
    },
    {
      key: 'RM',
      stat: 'POD',
      adv1: 'Res. mágica excepcional (1)', // Principal!J61: Tablas!E269
      adv2: 'Res. mágica excepcional (2)', // Principal!J61: Tablas!E270
      halfDisadv: 'Vulnerable a la magia', // Principal!J61: Tablas!$G$511
      extra:
        (nemHas('Cuerpo de vacío') ? 20 : 0) +
        (hasAdvantage('Don') ? 10 : 0), // Principal!J61: Tablas!$G$281*10 (Don)
    },
    {
      key: 'RP',
      stat: 'VOL',
      adv1: 'Res. psi. excepcional (1)', // Principal!J62: Tablas!E271
      adv2: 'Res. psi. excepcional (2)', // Principal!J62: Tablas!E272
      halfDisadv: '',
      extra: (nemHas('Cuerpo de vacío') ? 20 : 0) + (opts.psiRPBonus ?? 0),
    },
  ];

  for (const cfg of resConfig) {
    const stBonus = stats[cfg.stat].bonus;
    const raceR = combineRaceResistance(
      raceObj?.resistencias[cfg.key] ?? 0,
      nephilimObj?.resistencias[cfg.key] ?? 0,
    );
    const advR = (hasAdvantage(cfg.adv1) ? 25 : 0) + (hasAdvantage(cfg.adv2) ? 50 : 0);
    const espR = sheet.bonoEspecialResistencias[cfg.key];
    const sum = presenciaBase + stBonus + raceR + espR + advR + cfg.extra;
    // Principal!J58:J61: TRUNC(sum * IF(desventaja > 0, 0.5, 1), 0)
    const hasHalf = Boolean(cfg.halfDisadv && hasDisadv(cfg.halfDisadv));
    const total = Math.trunc(hasHalf ? sum * 0.5 : sum);
    const items: BreakdownItem[] = [
      { label: 'Presencia Base', value: presenciaBase, source: 'Principal!F57' },
      { label: `Bono ${cfg.stat}`, value: stBonus, source: `Principal!H` },
    ];
    if (raceR !== 0) items.push({ label: 'Raza / Nephilim', value: raceR, source: 'Tabla_Razas' });
    if (advR !== 0) items.push({ label: 'Ventaja Res. excepcional', value: advR, source: 'Principal!J58:J62' });
    if (cfg.extra !== 0) items.push({ label: 'Ki / Némesis / Psíquica / Legado', value: cfg.extra, source: 'Principal!J58:J62' });
    if (espR !== 0) items.push({ label: 'Especial', value: espR, source: 'Principal!I58:I62' });
    if (hasHalf) items.push({ label: `${cfg.halfDisadv} (×0,5)`, value: total - Math.trunc(sum), source: 'Principal!J58:J61' });
    resistencias[cfg.key] = {
      total,
      items,
      formulaRef: 'Principal!F57:J62',
    };
  }

  // 9. Turno Natural (Principal!D24:D31)
  let turnoBase = isCreature
    ? lookupApprox(CORE_TABLES.creacionSeres, (r) => r.fuePlusCon, tamanoVal, CORE_TABLES.creacionSeres[0]).turnoBase
    : 20;
  if (general.raza === 'Nephilim Turak') turnoBase -= 10; // Principal!D24: IF(Raza="Nephilim Turak",-10)
  if (general.raza === 'Turak') turnoBase -= 20;
  if (tamanoCategoria === 'Grande' && (general.raza === 'Turak' || general.raza === 'Jayán')) {
    turnoBase -= 10;
  }
  const turnoAdv =
    (hasAdvantage('Reflejos rápidos (1)') ? 25 : 0) +
    (hasAdvantage('Reflejos rápidos (2)') ? 45 : 0) +
    (hasAdvantage('Reflejos rápidos (3)') ? 60 : 0) -
    (hasDisadv('Reacción lenta (1)') ? 30 : 0) -
    (hasDisadv('Reacción lenta (2)') ? 60 : 0);
  const turnoBaseFinal = turnoBase + turnoAdv;
  const turnoStats = stats.AGI.bonus + stats.DES.bonus;
  let turnoCat = 0;
  for (const cat of categorias) {
    turnoCat += getCategoryNum(cat.nombre, 'Turno') * Math.max(0, cat.nivel);
  }
  const turnoEquipo = 20; // Principal!D28 base sin arma = +20 (en Combate se sustituye por el arma)
  const turnoPenNatural = opts.armorPenNatural ?? 0; // Principal!D27 = PenNatural
  const turnoKiPsi = (kiHas('Velocidad incrementada') ? 10 : 0) + (opts.psiTurnoBonus ?? 0);
  const modATAPen = (opts.modATA ?? 0) < 0 ? Math.trunc((opts.modATA ?? 0) / 2) : 0;
  const turnoNatTotal =
    turnoBaseFinal +
    turnoStats +
    turnoCat +
    turnoPenNatural +
    turnoEquipo +
    turnoKiPsi +
    sheet.bonoEspecialTurno +
    modATAPen;

  const turnoItems: BreakdownItem[] = [
    { label: 'Base (20 / raza / reflejos)', value: turnoBaseFinal, source: 'Principal!D24' },
    { label: 'AGI + DES', value: turnoStats, source: 'Principal!D25' },
    { label: 'Categoría × Nivel', value: turnoCat, source: 'Principal!D26' },
    ...(turnoPenNatural !== 0 ? [{ label: 'Penalizador armadura', value: turnoPenNatural, source: 'Principal!D27' }] : []),
    { label: 'Sin arma (+20)', value: turnoEquipo, source: 'Principal!D28' },
  ];
  if (turnoKiPsi !== 0) turnoItems.push({ label: 'Ki / Psíquica', value: turnoKiPsi, source: 'Principal!D29' });
  if (sheet.bonoEspecialTurno !== 0) {
    turnoItems.push({ label: 'Especial', value: sheet.bonoEspecialTurno, source: 'Principal!D30' });
  }
  if (modATAPen !== 0) {
    turnoItems.push({ label: 'Penalizador toda acción /2', value: modATAPen, source: 'Principal!D31' });
  }

  // 10. Ajuste de Nivel (Principal!AA22:AA27)
  const adjRaza = sheet.sinAjusteRaza ? 0 : (raceObj?.ajusteNivel ?? 0);
  const adjLegados =
    sheet.sinAjusteLegados || sheet.ajusteLegadosComoNivel === false
      ? 0
      : legados.length > 0
        ? 1
        : 0;
  const adjArtefactos = sheet.sinAjusteArtefactos ? 0 : sheet.ajusteArtefactos ? 1 : 0;
  const adjTotal = adjRaza + adjLegados + adjArtefactos;

  // Principal!AT34: recordatorio "+20 Resistencias afines: Legado" si algún legado otorga Afinidad Elemental
  const hasAfinidadElemental = legados.some((name) => {
    const def = ADVANTAGES_DATA.legadosDeSangre.find((l) => normText(l.nombre) === normText(name));
    return Boolean(
      def &&
        (def.poderes?.some((p) => p.includes('Afinidad Elemental')) ||
          def.descripcion.includes('Afinidad Elemental')),
    );
  });
  const recordatorioAfinidadElemental = hasAfinidadElemental
    ? '+20 Resistencias afines: Legado'
    : '';

  // 11. Puntos de Creación (Principal!J34 / J49)
  const gnosisPC =
    general.usarGnosisComoPD || general.gnosis === 0
      ? 0
      : lookupApprox(CORE_TABLES.gnosis, (r) => r.gnosis, general.gnosis, CORE_TABLES.gnosis[0]).pcs;
  const pcBaseTotal = (isCreature && !sheet.criaturaConPCs ? 0 : 3) + gnosisPC + sheet.pcExtraManual;
  const pcGastados = 0; // populated accurately by computeCharacter from advantages/disadvantages/legacies

  // Principal!J48: Bonos a Características disponibles por nivel
  const bonosCaractTotalNivel =
    Math.trunc(nivelTotal / 2) +
    (nivelTotal >= 16
      ? (Math.trunc((nivelTotal - 14) / 2) ** 2 + Math.trunc((nivelTotal - 14) / 2)) / 2
      : 0);
  const bonosCaractAsignados = STAT_KEYS.reduce((s, k) => s + (sheet.bonosCaractNivel?.[k] ?? 0), 0);
  const bonosCaractDisponibles = bonosCaractTotalNivel - bonosCaractAsignados - sheet.pcExtraManual;

  // 12. Otros datos derivados (Idiomas, Carga, Cordura, Fama)
  const idiomasMax =
    stats.INT.final === 0
      ? 0
      : lookupApprox(CORE_TABLES.idiomasPorInt, (r) => r.int, stats.INT.final, CORE_TABLES.idiomasPorInt[0]).numIdiomas;
  const fueRow =
    stats.FUE.final === 0
      ? CORE_TABLES.fuerza[0]
      : lookupApprox(CORE_TABLES.fuerza, (r) => r.fue, stats.FUE.final, CORE_TABLES.fuerza[0]);
  const corduraRow = lookupApprox(
    CORE_TABLES.cordura,
    (r) => r.sumStats,
    stats.INT.final + stats.VOL.final + stats.POD.final,
    CORE_TABLES.cordura[0],
  );
  const famaRow = lookupApprox(CORE_TABLES.fama, (r) => r.fama, general.fama, CORE_TABLES.fama[0]);

  return {
    stats,
    statPointsUsed,
    pv: { total: pvTotal, items: pvItems, formulaRef: 'PDs!Z188 / Combate!AY6' },
    regeneracion: {
      total: regenFinal,
      items: [
        { label: 'Base CON', value: regenBase, source: 'Tabla_Regen' },
        ...(regenRace !== 0 ? [{ label: 'Raza / Nephilim', value: regenRace, source: 'Tabla_Razas' }] : []),
        ...(regenAdv !== 0 ? [{ label: 'Ventajas Regeneración', value: regenAdv, source: 'Principal!AQ19' }] : []),
        ...(regenLegado !== 0 ? [{ label: 'Legado (Toa)', value: regenLegado, source: 'Principal!AQ19 / Tablas!P241' }] : []),
        ...(regenPsi !== 0 ? [{ label: 'Psíquica', value: regenPsi, source: 'Principal!AR19' }] : []),
        ...(sheet.bonoEspecialRegen !== 0
          ? [{ label: 'Especial', value: sheet.bonoEspecialRegen, source: 'Principal!L13' }]
          : []),
      ],
      formulaRef: 'Principal!J11 / AO19:AS19',
    },
    regeneracionTexto,
    regeneracionPen,
    cansancio: {
      total: cansTotal,
      items: [
        { label: 'CON Final', value: cansBase, source: 'Principal!AO22' },
        ...(cansRace !== 0 ? [{ label: 'Raza / Nephilim', value: cansRace, source: 'Tabla_Razas' }] : []),
        ...(cansAdv !== 0 ? [{ label: 'Ventajas / Desventajas', value: cansAdv, source: 'Principal!AQ22' }] : []),
        ...(sheet.bonoEspecialCansancio !== 0
          ? [{ label: 'Especial', value: sheet.bonoEspecialCansancio, source: 'Principal!O18' }]
          : []),
      ],
      formulaRef: 'Principal!N16 / AO22:AS22',
    },
    tamano: {
      total: tamanoVal,
      items: [
        { label: 'FUE + CON Base (+ ventaja)', value: conForSize + fueForSize, source: 'Principal!AO21' },
        ...(femaleMod !== 0 ? [{ label: 'Sexo (Mujer)', value: femaleMod, source: 'Principal!AO21' }] : []),
        ...(raceSize !== 0 ? [{ label: 'Raza / Nephilim', value: raceSize, source: 'Tabla_Razas' }] : []),
      ],
      formulaRef: 'Principal!K6 / L6',
    },
    tamanoCategoria,
    tipoMovimiento: {
      total: movTotal,
      items: [
        { label: 'AGI Final', value: movBase, source: 'Principal!AO20' },
        ...(movCreatureBonus !== 0
          ? [{ label: 'Tamaño Criatura', value: movCreatureBonus, source: 'Tabla_CreaciónSeres' }]
          : []),
        ...(movArmorRest !== 0
          ? [{ label: 'Restricción Armadura', value: -movArmorRest, source: 'Combate!E16' }]
          : []),
      ],
      formulaRef: 'Principal!J16 / K17',
    },
    movimientoTexto,
    numAcciones,
    presencia: {
      total: presenciaTotal,
      items: [{ label: `Nivel (${nivelTotal})`, value: presenciaBase, source: 'Principal!F57' }],
      formulaRef: 'Principal!J57',
    },
    resistencias,
    turnoBase: turnoBaseFinal,
    turnoStats,
    turnoCat,
    turnoEquipo,
    turnoNatural: { total: turnoNatTotal, items: turnoItems, formulaRef: 'Principal!D24:D31' },
    pcBase: {
      total: pcBaseTotal,
      items: [
        { label: isCreature && !sheet.criaturaConPCs ? 'Criatura' : 'Base humano/nephilim', value: isCreature && !sheet.criaturaConPCs ? 0 : 3, source: 'Principal!J34' },
        ...(gnosisPC !== 0 ? [{ label: 'Gnosis', value: gnosisPC, source: 'Tabla_Gnosis' }] : []),
        ...(sheet.pcExtraManual !== 0
          ? [{ label: 'Ajuste manual / Desv.', value: sheet.pcExtraManual, source: 'Principal!J49' }]
          : []),
      ],
      formulaRef: 'Principal!J34',
    },
    pcGastados,
    ajusteNivel: {
      total: adjTotal,
      items: [
        ...(adjRaza !== 0 ? [{ label: 'Raza', value: adjRaza, source: 'Principal!AA22' }] : []),
        ...(adjLegados !== 0 ? [{ label: 'Legados de sangre', value: adjLegados, source: 'Principal!AA24' }] : []),
        ...(adjArtefactos !== 0 ? [{ label: 'Artefactos', value: adjArtefactos, source: 'Principal!AA25' }] : []),
      ],
      formulaRef: 'Principal!AA22:AA27',
    },
    nivelTotal,
    nivelEfectivo: nivelTotal + adjTotal,
    idiomasMax,
    cargaMaxima: fueRow.cargaMaxima,
    pesoNatural: fueRow.pesoNatural,
    saludMental: corduraRow.saludMental,
    umbralCordura: corduraRow.umbral,
    famaReconocimiento: famaRow.reconocimiento,
    umbralFama: famaRow.umbral,
    recordatorioAfinidadElemental,
    bonosCaractDisponibles,
    raceObj,
    nephilimObj,
  };
}
