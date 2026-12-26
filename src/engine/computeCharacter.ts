/**
 * Orquestador Principal del Motor de Reglas de Anima: Beyond Fantasy.
 * Función 100 % pura, determinista y desacoplada de React/DOM.
 */
import { ADVANTAGES_DATA, COMBAT_ARTS_DATA } from '@/data';
import { computeCharacteristics, type CharacteristicsResult } from './characteristics';
import { computeCombat, type CombatResult } from './combat';
import { computeDevelopment, type DevelopmentResult } from './development';
import { computeKi, type KiResult } from './ki';
import { computeMagic, type MagicResult } from './magic';
import { computePsychic, type PsychicResult } from './psychic';
import { computeSecondarySkills, type SecondarySkillsResult } from './secondarySkills';
import { computeCreatures, computeElan, computeSheele, type CreaturesResult, type ElanEntryResult, type SheeleResult } from './sheeleAndElan';
import { excelTrunc, getCategoryNum, hasAdv, normText } from './helpers';
import type { CharacterSheet, ValidationWarning } from './types';

export interface ComputedCharacter {
  char: CharacteristicsResult;
  dev: DevelopmentResult;
  secondary: SecondarySkillsResult;
  combat: CombatResult;
  ki: KiResult;
  magic: MagicResult;
  psychic: PsychicResult;
  sheele: SheeleResult;
  elan: ElanEntryResult[];
  creatures: CreaturesResult;
  pcResumen: {
    base: number;
    ventajas: number;
    legados: number;
    desventajas: number;
    gastados: number;
    libres: number;
  };
  warnings: ValidationWarning[];
  resumen: {
    nombre: string;
    nivelTexto: string;
    categoriasTexto: string;
    pv: number;
    presencia: number;
    armadurasTexto: string;
    zeonTexto: string;
    potencialPsi: number;
    kiTotal: number;
    acumTotal: number;
  };
}

function computeAdvantagePCs(sheet: CharacterSheet): {
  ventajasPC: number;
  legadosPC: number;
  desventajasPC: number;
} {
  let ventajasPC = 0;
  const customAdvantages = sheet.personalizacion?.ventajasPers ?? [];
  for (const name of sheet.ventajas) {
    const def = ADVANTAGES_DATA.ventajasYDesventajas.find((v) => normText(v.nombre) === normText(name));
    if (def) {
      ventajasPC += def.coste;
    } else {
      const custom = customAdvantages.find((c) => normText(c.nombre) === normText(name));
      if (custom) ventajasPC += custom.coste;
    }
  }
  let legadosPC = 0;
  const customLegacies = sheet.personalizacion?.legadosPers ?? [];
  // Tablas!O236:O266: si Principal!Y24="No" (ajusteLegadosComoNivel=false), +1 PC por legado salvo Armas Naturales (2)
  const noLevelAdj = sheet.ajusteLegadosComoNivel === false;
  for (const name of sheet.legados) {
    const def = ADVANTAGES_DATA.legadosDeSangre.find((l) => normText(l.nombre) === normText(name));
    if (def) {
      legadosPC += def.coste + (noLevelAdj && !def.sinRecargoPC ? 1 : 0);
    } else {
      const custom = customLegacies.find((c) => normText(c.nombre) === normText(name));
      if (custom) legadosPC += custom.coste + (noLevelAdj ? 1 : 0);
    }
  }
  let desventajasPC = 0;
  for (const name of sheet.desventajas) {
    const def = ADVANTAGES_DATA.ventajasYDesventajas.find((v) => normText(v.nombre) === normText(name));
    if (def) desventajasPC += Math.abs(def.coste);
  }
  return { ventajasPC, legadosPC, desventajasPC };
}

export function computeCharacter(sheet: CharacterSheet): ComputedCharacter {
  const kiActivas = sheet.ki.habilidadesActivas;
  const nemActivas = sheet.ki.nemesisActivas;
  const hasKi = (name: string) => kiActivas.some((k) => normText(k) === normText(name));
  const hasNem = (name: string) => nemActivas.some((k) => normText(k) === normText(name));
  const sheeleVinculadaPODPen = sheet.sheele.vinculada === 'No' ? 0 : -1;

  // Pass 1: base characteristics (for stat bonuses, sizes, primary buys)
  const charPass1 = computeCharacteristics(sheet, {
    kiHabilidadesActivas: kiActivas,
    nemesisActivas: nemActivas,
    sheeleVinculadaPODPen,
  });

  // Quick pre-compute of CM from Martial Arts & Ars Magnus (for PDs/Ki)
  const cmArtesYArs =
    sheet.combate.artesMarciales.reduce((s, n) => {
      const am = COMBAT_ARTS_DATA.artesMarciales.find((x) => normText(x.nombre) === normText(n));
      return s + (am?.cmTotal ?? 0);
    }, 0) +
    sheet.combate.arsMagnus.reduce((s, n) => {
      const ars = COMBAT_ARTS_DATA.arsMagnus.find((x) => normText(x.nombre) === normText(n));
      return s + (ars?.cm ?? 0);
    }, 0);

  // Pass 1: Development without combat penalties to get Llevar Armadura base & HA/HP/HE bases
  const devPass1 = computeDevelopment(sheet, charPass1, {
    maestroMarcialBonusCM: 0,
  });

  // Pass 1: Combat to calculate exact armor requirements, natural penalties, fatigue, modATA & modFisico
  const combat = computeCombat(sheet, charPass1, {
    haBase: devPass1.primarias.HA.total,
    hpBase: devPass1.primarias.HP.total,
    heBase: devPass1.primarias.HE.total,
    llevarArmaduraBase: devPass1.primarias.LlevarArmadura.total,
    bonoCatHA: devPass1.primarias.HA.bonoCat,
    bonoCatHP: devPass1.primarias.HP.bonoCat,
    bonoCatHE: devPass1.primarias.HE.bonoCat,
    kiExtAuraArma: hasKi('Extensión del aura al arma'),
    kiDanoInc: hasKi('Daño incrementado'),
    kiArmaduraEnergia: hasKi('Armadura de energía'),
    kiArmaduraArcana: hasKi('Armadura arcana'),
    nemesisArmaduraVacio: hasNem('Armadura de vacío'),
    fatigaActual: sheet.partida.cansancioActual,
  });

  // PV multiples bonus (PDs!T188 * CON)
  const pvMultCount = sheet.multiplosVidaComprados.reduce((a, b) => a + b, 0);
  const pvPorMultiplo = pvMultCount * charPass1.stats.CON.preCap;

  // Pass 2: Characteristics with exact armor movement restriction, modATA, PV multiples
  const char = computeCharacteristics(sheet, {
    armorPenNatural: combat.penNaturalTotal,
    armorRestMovimiento: combat.restMovimientoFinal,
    armorPenFisico: combat.penArmaduraFisico,
    armorReqTotal: combat.armaduraReqTotal,
    armorPenNatTotal: combat.armaduraPenNatTotal,
    llevarArmaduraFinal: devPass1.primarias.LlevarArmadura.total,
    modATA: combat.modATA,
    pvMultiplosComprados: pvMultCount,
    pvPorMultiploCat: pvPorMultiplo,
    kiHabilidadesActivas: kiActivas,
    nemesisActivas: nemActivas,
    sheeleVinculadaPODPen,
  });

  // Secondary skills with exact armor & helmet penalties + modATA + modFisico
  const secondary = computeSecondarySkills(sheet, char, devPass1.categorias, {
    penNatural: combat.penNaturalTotal,
    penNadar: combat.penNadar,
    penSigilo: combat.penSigilo,
    penPercepcionYelmo: combat.penPercepcionYelmo,
    modATA: combat.modATA,
    modFisico: combat.modFisico,
  });

  const creatures = computeCreatures(sheet, devPass1.pdTotales);

  // Pass 2: Development with exact modATA, modFisico, secondary PDs, combat table PDs, and creature essence/power PDs (PDs!W20)
  const dev = computeDevelopment(sheet, char, {
    modATA: combat.modATA,
    modFisico: combat.modFisico,
    pdSecundariasTotal: secondary.pdGastadosTotal,
    pdTablasYArtesTotal: combat.pdTablasYArtes,
    pdCriaturaTotal: Math.max(0, creatures.pcEsenciales + creatures.pdPoderes),
  });

  // Re-evaluate Ki detection/stealth using PDs!AA (Advertir_final / Ocultarse_final: incluye modATA, excluye Principal!O)
  const advertirSkill = secondary.skills.find((s) => s.nombre === 'Advertir')?.totalSinEquipo ?? 0;
  const ocultarseSkill = secondary.skills.find((s) => s.nombre === 'Ocultarse')?.totalSinEquipo ?? 0;
  const catBonoDetKi = sheet.categorias.reduce(
    (s, c) => s + getCategoryNum(c.nombre, 'Detección Ki') * Math.max(0, c.nivel),
    0,
  );
  const catBonoOcuKi = sheet.categorias.reduce(
    (s, c) => s + getCategoryNum(c.nombre, 'Ocultación Ki') * Math.max(0, c.nivel),
    0,
  );

  const ki = computeKi(sheet, dev, {
    advertirFinal: advertirSkill,
    ocultarseFinal: ocultarseSkill,
    cmArtesYArs,
    catBonoDeteccionKi: catBonoDetKi,
    catBonoOcultacionKi: catBonoOcuKi,
  });

  const magic = computeMagic(sheet, dev);
  const psychic = computePsychic(sheet, dev, {
    volFinal: char.stats.VOL.final,
    modATA: combat.modATA,
  });
  const sheele = computeSheele(sheet, dev.nivelTotal, magic.controlar);
  const elanRes = computeElan(sheet);

  // PC summary (Principal!J34 / J49)
  const { ventajasPC, legadosPC, desventajasPC } = computeAdvantagePCs(sheet);
  const pcBase = char.pcBase.total;
  const pcGastados = ventajasPC + legadosPC;
  const pcLibres = pcBase + desventajasPC - pcGastados;

  const warnings: ValidationWarning[] = [
    ...dev.warnings,
    ...secondary.warnings,
    ...combat.warnings,
    ...ki.warnings,
    ...magic.warnings,
    ...psychic.warnings,
    ...elanRes.warnings,
    ...creatures.warnings,
  ];

  if (pcLibres < 0) {
    warnings.push({
      id: 'pc-exceeded',
      severity: 'error',
      module: 'Principal',
      message: `Exceso de Puntos de Creación (PC): gastados ${pcGastados}, disponibles ${pcBase + desventajasPC}.`,
    });
  }

  if (hasAdv(sheet.ventajas, 'Don') && sheet.misticos.vias.length > 0 && magic.zeonMax <= 0) {
    warnings.push({
      id: 'magic-no-zeon',
      severity: 'info',
      module: 'Místicos',
      message: 'Tienes vías de magia seleccionadas pero tu Zeón es 0.',
    });
  }

  const nivelTexto =
    char.ajusteNivel.total === 0
      ? `${dev.nivelTotal}`
      : `${dev.nivelTotal} + ${char.ajusteNivel.total}`;
  const categoriasTexto = dev.categorias
    .filter((c) => c.nombre)
    .map((c) => `${c.nombre} ${c.nivel}`)
    .join(' / ');
  const armadurasTexto = combat.armaduras
    .map((a) => `${a.nombre}${a.calidad > 0 ? ` +${a.calidad}` : ''}`)
    .join(' + ') + (combat.yelmo ? ` (Yelmo: ${combat.yelmo.nombre})` : '');
  const zeonTexto =
    sheet.misticos.teorema === 'Onmyodo' && sheet.misticos.zeonOfudas > 0
      ? `${magic.zeonMax - sheet.misticos.zeonOfudas} (${magic.zeonMax})`
      : `${magic.zeonMax}`;

  return {
    char,
    dev,
    secondary,
    combat,
    ki,
    magic,
    psychic,
    sheele,
    elan: elanRes.entradas,
    creatures,
    pcResumen: {
      base: pcBase,
      ventajas: ventajasPC,
      legados: legadosPC,
      desventajas: desventajasPC,
      gastados: pcGastados,
      libres: pcLibres,
    },
    warnings,
    resumen: {
      nombre: sheet.general.nombre || 'Sin nombre',
      nivelTexto,
      categoriasTexto: categoriasTexto || 'Sin categoría',
      pv: char.pv.total,
      presencia: char.presencia.total,
      armadurasTexto: armadurasTexto || 'Sin armadura',
      zeonTexto,
      potencialPsi: psychic.potencialPsi,
      kiTotal: ki.kiTotal,
      acumTotal: excelTrunc(ki.acumTotal),
    },
  };
}
