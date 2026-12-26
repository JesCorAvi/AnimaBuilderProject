/**
 * Motor puro de Prerrequisitos, Incompatibilidades, Reglas Condicionales y Validación Global.
 * Referencias exactas: hojas `Principal`, `PDs`, `Combate`, `Ki`, `Creación de Técnicas`,
 * `Místicos`, `Metamagia`, `Sheele`, `Psíquicos`, `Elan`, `Personalización`, `General` y `Tablas`
 * de Ficha Anima v8.7.0.xlsm + Arcana/Dominus/Core Exxet.
 *
 * REGLA CRÍTICA (GAP-034, Personalización!C44 y I49):
 * Los bonos temporales/manuales (`stats[st].mod`) NO pueden utilizarse para cumplir
 * requisitos de ninguna habilidad, arte marcial ni Ars Magnus.
 */
import {
  ADVANTAGES_DATA,
  COMBAT_ARTS_DATA,
  CORE_TABLES,
  ELAN_DATA,
  EQUIPMENT_DATA,
  KI_TECHNIQUES_DATA,
  MAGIC_DATA,
  PREREQUISITES_RULES,
  PSYCHIC_DATA,
  type PrereqRuleEntry,
} from '@/data';
import { countAdv, excelTrunc, hasAdv, lookupApprox, normText } from '../helpers';
import type { ComputedCharacter } from '../computeCharacter';
import type { CharacterSheet, KiTechnique, StatKey } from '../types';
import {
  METAMAGIC_BY_ID,
  getActiveMetamagicNodeIds,
  getConnectedMetamagicComponents,
  getDisconnectedMetamagicNodes,
} from './metamagicGraph';

export type RuleSeverity = 'error' | 'warning' | 'info';

export type RuleTargetTab =
  | 'principal'
  | 'pds'
  | 'combate'
  | 'ki'
  | 'misticos'
  | 'psiquicos'
  | 'elan'
  | 'resumen';

export interface PrerequisiteCheck {
  label: string;
  met: boolean;
  detail?: string;
}

export interface EligibilityResult {
  available: boolean;
  checks: PrerequisiteCheck[];
  reasons: string[];
}

export interface RuleAlert {
  id: string;
  gapRef?: string;
  severity: RuleSeverity;
  module: string;
  targetTab: RuleTargetTab;
  source: string;
  message: string;
}

export interface CharacterValidationReport {
  errors: RuleAlert[];
  warnings: RuleAlert[];
  infos: RuleAlert[];
  all: RuleAlert[];
  hidden: RuleAlert[];
  overrideActive: boolean;
}

function makeEligibility(checks: PrerequisiteCheck[]): EligibilityResult {
  const reasons = checks
    .filter((c) => !c.met)
    .map((c) => (c.detail ? `${c.label}: ${c.detail}` : c.label));
  return {
    available: reasons.length === 0,
    checks,
    reasons,
  };
}

/**
 * Característica PERMANENTE (sin bonos temporales `mod`) según comentario Personalización!C44/I49.
 */
export function getPermanentStat(sheet: CharacterSheet, computed: ComputedCharacter, key: StatKey): number {
  const st = computed.char.stats[key];
  const tempMod = sheet.stats[key].mod ?? 0;
  return Math.max(0, st.final - tempMod);
}

/**
 * Habilidad secundaria PERMANENTE (excluye bonos temporales `modATA`, `modFisico` y `stats.mod`).
 */
export function getPermanentSkill(
  computed: ComputedCharacter,
  skillName: string,
  sheet?: CharacterSheet,
): { total: number; especialidad: string } {
  const sk = computed.secondary.skills.find((s) => normText(s.nombre) === normText(skillName));
  if (!sk) return { total: 0, especialidad: '' };
  const modFisicoSkills = new Set(['Acrobacias', 'Atletismo', 'Montar', 'Nadar', 'Trepar', 'Saltar', 'Pilotar']);
  const skillModFis = modFisicoSkills.has(sk.nombre) ? computed.combat.modFisico : 0;
  let statModBonusDelta = 0;
  if (sheet) {
    const attrKey = sk.caracteristica as StatKey;
    const st = computed.char.stats[attrKey];
    const tempMod = sheet.stats[attrKey]?.mod ?? 0;
    if (st && tempMod !== 0) {
      const permVal = Math.max(0, st.final - tempMod);
      const permBonus = lookupApprox(
        CORE_TABLES.bonoStats,
        (r) => r.value,
        permVal,
        CORE_TABLES.bonoStats[0],
      ).bonus;
      const natMult = 1 + (sheet.bonoNatSecundarias[sk.nombre] ?? 0);
      statModBonusDelta = (st.bonus - permBonus) * natMult;
    }
  }
  return {
    total: sk.totalSinEquipo - computed.combat.modATA - skillModFis - statModBonusDelta,
    especialidad: sk.especialidad ?? '',
  };
}

export function hasDon(sheet: CharacterSheet): boolean {
  return (
    hasAdv(sheet.ventajas, 'Don') ||
    hasAdv(sheet.ventajas, 'Don incompleto') ||
    hasAdv(sheet.ventajas, 'Acceso a poderes místicos') ||
    sheet.habilidadesEsenciales.some((h) => normText(h.nombre).includes('don'))
  );
}

export function hasPsychicAccess(sheet: CharacterSheet): boolean {
  return (
    hasAdv(sheet.ventajas, 'Acceso libre a dis. psiquicas') ||
    hasAdv(sheet.ventajas, 'Acceso a 1 disciplina psiquica') ||
    hasAdv(sheet.ventajas, 'Acceso a poderes psíquicos') ||
    hasAdv(sheet.ventajas, 'Acceso a una disciplina psíquica') ||
    sheet.categorias.some((c) => c.nombre === 'Mentalista' || c.nombre === 'Hechicero Mentalista')
  );
}

export function isCreatureBlockedFromPCs(sheet: CharacterSheet): boolean {
  return sheet.general.raza === 'Criatura' && sheet.general.gnosis < 30 && !sheet.criaturaConPCs;
}

export function getMaxMartialArtsAllowed(computed: ComputedCharacter): number {
  const ha = Math.max(computed.dev.primarias.HA.total, computed.combat.sinArmas.ha);
  const hd = Math.max(
    computed.dev.primarias.HP.total,
    computed.dev.primarias.HE.total,
    computed.combat.sinArmas.hd,
  );
  const mods = computed.combat.modATA + computed.combat.modFisico;
  return Math.max(0, excelTrunc((ha + hd - 2 * mods) / 40));
}

function getAdvBaseFamily(nombre: string): string | null {
  const m = /^(.*?)\s*\((\d+)\)$/.exec(nombre.trim());
  if (!m) return null;
  return normText(m[1]);
}

// ---------------------------------------------------------------------------
// 1. Ventajas, Desventajas y Legados (GAP-001, GAP-002, GAP-004, GAP-033)
// ---------------------------------------------------------------------------
export function checkAdvantageEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const def = ADVANTAGES_DATA.ventajasYDesventajas.find((v) => normText(v.nombre) === normText(nombre));
  if (!def) return makeEligibility([]);

  const checks: PrerequisiteCheck[] = [];
  const isSelected = (def.esDesventaja ? sheet.desventajas : sheet.ventajas).some(
    (x) => normText(x) === normText(nombre),
  );

  // Criatura Gnosis < 30 (Principal!AN32:AO39)
  if (isCreatureBlockedFromPCs(sheet) && !isSelected) {
    checks.push({
      label: 'Disponible para Criatura',
      met: false,
      detail: 'Criaturas con Gnosis < 30 requieren activar «Criatura con PCs» (Personalización!F9).',
    });
  }

  // Tipo Don / Psíquicos (Principal!AN33 / AN37)
  if (def.tipo === 'Don' && !def.esDesventaja && normText(nombre) !== 'don' && normText(nombre) !== 'don incompleto') {
    const ok = hasDon(sheet);
    checks.push({
      label: 'Requiere Don',
      met: ok,
      detail: ok ? undefined : 'Debes poseer la ventaja «Don».',
    });
  }
  if (
    def.tipo === 'Psiquicos' &&
    !def.esDesventaja &&
    normText(nombre) !== 'acceso libre a dis. psiquicas' &&
    normText(nombre) !== 'acceso a 1 disciplina psiquica' &&
    normText(nombre) !== 'acceso a poderes psíquicos' &&
    !normText(nombre).startsWith('acceso a una disciplina')
  ) {
    const ok = hasPsychicAccess(sheet);
    checks.push({
      label: 'Requiere Acceso psíquico',
      met: ok,
      detail: ok ? undefined : 'Debes poseer «Acceso libre a dis. psiquicas» / «Acceso a 1 disciplina psiquica» o ser Mentalista.',
    });
  }

  // Arma exclusiva vs clases lanzadoras puras (Principal!C51:F53)
  if (normText(nombre) === 'arma exclusiva') {
    const banned = PREREQUISITES_RULES.armaExclusivaBannedClasses;
    const hit = sheet.categorias.find((c) => banned.some((b) => normText(b) === normText(c.nombre)));
    if (hit) {
      checks.push({
        label: 'Compatible con categoría',
        met: false,
        detail: `No compatible con ${hit.nombre} (Principal!C51:F53).`,
      });
    }
  }

  // Límite de 3 desventajas (Principal!C51:C53)
  if (def.esDesventaja && !isSelected) {
    const ok = sheet.desventajas.length < 3;
    checks.push({
      label: 'Límite de desventajas (máx. 3)',
      met: ok,
      detail: ok ? `${sheet.desventajas.length}/3` : `Ya tienes ${sheet.desventajas.length}/3 desventajas.`,
    });
  }

  // Duplicados no repetibles y rangos excluyentes (1)/(2)/(3)
  if (!isSelected) {
    const fam = getAdvBaseFamily(nombre);
    const pool = def.esDesventaja ? sheet.desventajas : sheet.ventajas;
    if (fam) {
      const sibling = pool.find((x) => getAdvBaseFamily(x) === fam && normText(x) !== normText(nombre));
      if (sibling) {
        checks.push({
          label: 'Sin rango duplicado',
          met: false,
          detail: `Ya elegiste otro rango: «${sibling}».`,
        });
      }
    } else if (
      (normText(nombre) === 'acceso libre a dis. psiquicas' || normText(nombre) === 'don') &&
      pool.some((x) => normText(x) === normText(nombre))
    ) {
      checks.push({
        label: 'No repetible',
        met: false,
        detail: `Ya posees ${nombre}.`,
      });
    }
  }

  // Incompatibilidades mutuas (Core/Arcana/Dominus + GAP-033)
  const allChosen = [...sheet.ventajas, ...sheet.desventajas];
  for (const inc of PREREQUISITES_RULES.advantageIncompatibilities) {
    const matchesA = normText(nombre) === normText(inc.a) || normText(nombre).startsWith(`${normText(inc.a)} (`);
    const matchesB = normText(nombre) === normText(inc.b) || normText(nombre).startsWith(`${normText(inc.b)} (`);
    if (matchesA) {
      const conflict = allChosen.find(
        (x) => normText(x) === normText(inc.b) || normText(x).startsWith(`${normText(inc.b)} (`),
      );
      if (conflict) {
        checks.push({ label: `Compatible con ${conflict}`, met: false, detail: inc.reason });
      }
    } else if (matchesB) {
      const conflict = allChosen.find(
        (x) => normText(x) === normText(inc.a) || normText(x).startsWith(`${normText(inc.a)} (`),
      );
      if (conflict) {
        checks.push({ label: `Compatible con ${conflict}`, met: false, detail: inc.reason });
      }
    }
  }

  // Coste PC (solo aviso de asequibilidad, no bloquea necesariamente si planea tomar desventajas después)
  if (!def.esDesventaja && !isSelected && def.coste > computed.pcResumen.libres) {
    checks.push({
      label: `PC suficientes (${def.coste} PC)`,
      met: false,
      detail: `Tienes ${computed.pcResumen.libres} PC libres.`,
    });
  }

  return makeEligibility(checks);
}

/**
 * Elegibilidad de un Legado de Sangre (Tablas!N236:R266, Principal!Y24/AN32:AO39, Dominus Exxet págs. 074-081).
 */
export function checkBloodLegacyEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const def = ADVANTAGES_DATA.legadosDeSangre.find((l) => normText(l.nombre) === normText(nombre));
  const custom = (sheet.personalizacion?.legadosPers ?? []).find((c) => normText(c.nombre) === normText(nombre));
  const checks: PrerequisiteCheck[] = [];
  const isSelected = sheet.legados.some((x) => normText(x) === normText(nombre));

  if (isCreatureBlockedFromPCs(sheet) && !isSelected) {
    checks.push({
      label: 'Disponible para Criatura',
      met: false,
      detail: 'Criaturas con Gnosis < 30 requieren activar «Criatura con PCs» (Personalización!F9).',
    });
  }

  // Armas Naturales (2) presupone Armas Naturales (1)
  if (normText(nombre) === 'armas naturales (2)' && !isSelected) {
    const hasFirst = sheet.legados.some((l) => normText(l) === 'armas naturales (1)');
    checks.push({
      label: 'Requiere Armas Naturales (1)',
      met: hasFirst,
      detail: hasFirst ? undefined : 'Adquiere primero «Armas Naturales (1)» (Tablas!N256:N257).',
    });
  }

  // Rangos excluyentes de Sangre de Grandes Bestias (1)/(2)/(3)
  if (normText(nombre).startsWith('sangre de grandes bestias') && !isSelected) {
    const other = sheet.legados.find(
      (l) => normText(l).startsWith('sangre de grandes bestias') && normText(l) !== normText(nombre),
    );
    if (other) {
      checks.push({
        label: 'Sin rango duplicado',
        met: false,
        detail: `Ya elegiste otro rango: «${other}».`,
      });
    }
  }

  // Coste PC (reflejando Principal!Y24: +1 PC sin ajuste de nivel, salvo Armas Naturales 2)
  const baseCost = def?.coste ?? custom?.coste ?? 0;
  const noLevelAdj = sheet.ajusteLegadosComoNivel === false;
  const totalCost = baseCost + (noLevelAdj && !def?.sinRecargoPC ? 1 : 0);
  if (!isSelected && totalCost > computed.pcResumen.libres) {
    checks.push({
      label: `PC suficientes (${totalCost} PC)`,
      met: false,
      detail: `Tienes ${computed.pcResumen.libres} PC libres.`,
    });
  }

  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 2. Helper común para Artes Marciales (88) y Ars Magnus (42) (GAP-016, GAP-017)
// ---------------------------------------------------------------------------
function evaluateCombatArtRule(
  rule: PrereqRuleEntry,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): PrerequisiteCheck[] {
  const checks: PrerequisiteCheck[] = [];

  for (const [st, minVal] of Object.entries(rule.minStats)) {
    const cur = getPermanentStat(sheet, computed, st as StatKey);
    checks.push({
      label: `${st} ≥ ${minVal}`,
      met: cur >= minVal,
      detail: `permanente ${cur}`,
    });
  }

  for (const [skName, minVal] of Object.entries(rule.minSkills)) {
    const sk = getPermanentSkill(computed, skName, sheet);
    if (skName === 'Medicina' && rule.requiresMedicineSpecAnatomiaAlt !== null) {
      const ok =
        sk.total >= minVal ||
        (normText(sk.especialidad) === 'anatomia' && sk.total >= rule.requiresMedicineSpecAnatomiaAlt);
      checks.push({
        label: `Medicina ≥ ${minVal} (o Anatomía ≥ ${rule.requiresMedicineSpecAnatomiaAlt})`,
        met: ok,
        detail: `${sk.total}${sk.especialidad ? ` (${sk.especialidad})` : ''}`,
      });
    } else {
      checks.push({
        label: `${skName} ≥ ${minVal}`,
        met: sk.total >= minVal,
        detail: `permanente ${sk.total}`,
      });
    }
  }

  if (rule.minHA !== null) {
    const haPerm = Math.max(computed.dev.primarias.HA.total, computed.combat.sinArmas.ha);
    checks.push({
      label: `HA ≥ ${rule.minHA}`,
      met: haPerm >= rule.minHA,
      detail: `actual ${haPerm}`,
    });
  }

  if (rule.minHD !== null) {
    const hdPerm = Math.max(
      computed.dev.primarias.HP.total,
      computed.dev.primarias.HE.total,
      computed.combat.sinArmas.hd,
    );
    checks.push({
      label: `HD ≥ ${rule.minHD}`,
      met: hdPerm >= rule.minHD,
      detail: `actual ${hdPerm}`,
    });
  }

  if (rule.minTurnoSinArmas !== null) {
    const curT = computed.combat.sinArmas.turno;
    checks.push({
      label: `Turno sin armas ≥ ${rule.minTurnoSinArmas}`,
      met: curT >= rule.minTurnoSinArmas,
      detail: `actual ${curT}`,
    });
  }

  for (const reqKi of rule.requiredKi) {
    const ok = sheet.ki.habilidadesActivas.some((k) => normText(k) === normText(reqKi));
    checks.push({ label: `Ki: ${reqKi}`, met: ok, detail: ok ? undefined : 'No adquirida' });
  }

  if (rule.requiredArtsAny.length > 0) {
    const ok = rule.requiredArtsAny.some((req) =>
      sheet.combate.artesMarciales.some((am) => normText(am) === normText(req)),
    );
    checks.push({
      label: `Arte previa: ${rule.requiredArtsAny.join(' o ')}`,
      met: ok,
      detail: ok ? undefined : 'Falta el grado previo',
    });
  }

  for (const reqArs of rule.requiredArsMagnus) {
    const ok = sheet.combate.arsMagnus.some((x) => normText(x) === normText(reqArs));
    checks.push({ label: `Ars previo: ${reqArs}`, met: ok, detail: ok ? undefined : 'No adquirido' });
  }

  if (rule.requiredStyleTable) {
    const ok = sheet.combate.tablasEstilo.some((t) =>
      normText(t.nombre).includes('batto') || normText(t.nombre).includes('iai'),
    );
    checks.push({
      label: `Estilo: ${rule.requiredStyleTable}`,
      met: ok,
      detail: ok ? undefined : 'Añádelo en Tablas de Estilo',
    });
  }

  if (rule.requiredWeaponTable) {
    const ok = sheet.combate.tablasArmas.some((t) =>
      normText(t.tabla).includes(normText(rule.requiredWeaponTable!)) ||
      normText(t.opcion).includes(normText(rule.requiredWeaponTable!)),
    );
    checks.push({
      label: `Tabla de arma: ${rule.requiredWeaponTable}`,
      met: ok,
      detail: ok ? undefined : 'Añádela en Tablas de Armas',
    });
  }

  if (rule.requiresAnyAdvancedMA) {
    const ok = sheet.combate.artesMarciales.some((n) => {
      const def = COMBAT_ARTS_DATA.artesMarciales.find((a) => normText(a.nombre) === normText(n));
      return def && (n.includes('(Avanzado)') || n.includes('(Supremo)') || def.categoria.toLowerCase().includes('avanz'));
    });
    checks.push({
      label: 'Al menos 1 Arte Marcial Avanzada',
      met: ok,
      detail: ok ? undefined : 'No posees ninguna técnica avanzada/suprema',
    });
  }

  if (rule.requiresKnownHeavyWeapon) {
    const heavyNames = ['mazo de guerra', 'espada bastarda', 'mandoble', 'hacha de guerra', 'alabarda', 'martillo de guerra'];
    const ok = computed.combat.armas.some(
      (w) =>
        w.conocida === 'Conocida' &&
        (w.tamano === 'Enorme' || w.tamano === 'Gigante' || heavyNames.some((h) => normText(w.nombre).includes(h))),
    );
    checks.push({
      label: 'Dominar arma pesada/enorme',
      met: ok,
      detail: ok ? undefined : 'Requiere un arma pesada/enorme conocida',
    });
  }

  if (rule.requiresOtherFlag) {
    let ok = false;
    const flagNorm = normText(rule.requiresOtherFlag);
    if (flagNorm.includes('sangre eterna')) {
      // Tablas!$P$252=0 -> Haima: Sombra de Sangre (Dominus Exxet pág. 086)
      ok = sheet.legados.some((l) => normText(l) === 'sangre eterna');
    } else if (flagNorm.includes('grandes bestias')) {
      // Tablas!$P$248+$P$249+$P$250=0 -> Transformación: Eliodón (Dominus Exxet pág. 092)
      ok = sheet.legados.some((l) => normText(l).startsWith('sangre de grandes bestias'));
    } else if (flagNorm.includes('el drag')) {
      // Tablas!$P$261=0 -> Transformación: Los Sellos del Dragón (Dominus Exxet pág. 093)
      ok = sheet.legados.some((l) => normText(l) === 'sangre de el dragón');
    } else if (rule.requiresOtherFlag.includes('Sello')) {
      ok = sheet.ki.sellosDragon.length > 0;
    } else if (rule.requiresOtherFlag.includes('Haima') || rule.requiresOtherFlag.includes('Caídos')) {
      ok = sheet.legados.some((l) => normText(l) === 'sangre eterna');
    } else {
      ok =
        sheet.poderesCriatura.length > 0 ||
        sheet.legados.length > 0 ||
        sheet.ventajas.some((v) => normText(v).includes('sangre'));
    }
    checks.push({ label: rule.requiresOtherFlag, met: ok });
  }

  return checks;
}

export function checkMartialArtEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  const isAdded = sheet.combate.artesMarciales.some((n) => normText(n) === normText(nombre));
  const maxMA = getMaxMartialArtsAllowed(computed);
  if (!isAdded && sheet.combate.artesMarciales.length >= maxMA) {
    checks.push({
      label: `Límite de Artes Marciales (máx. ${maxMA})`,
      met: false,
      detail: `Ya tienes ${sheet.combate.artesMarciales.length}/${maxMA} según (HA+HD)/40 (PDs!V86).`,
    });
  }
  const rule = PREREQUISITES_RULES.artesMarciales[nombre];
  if (rule) checks.push(...evaluateCombatArtRule(rule, sheet, computed));
  return makeEligibility(checks);
}

export function checkArsMagnusEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const rule = PREREQUISITES_RULES.arsMagnus[nombre];
  const checks = rule ? evaluateCombatArtRule(rule, sheet, computed) : [];
  if (nombre.startsWith('Virgo:')) {
    const mus = getPermanentSkill(computed, 'Música', sheet).total;
    const ha = computed.dev.primarias.HA.total;
    checks.push({
      label: 'HA ≤ Música (Virgo)',
      met: ha <= mus,
      detail: `HA ${ha} vs Música ${mus}`,
    });
  }
  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 3. Árboles de Ki (54) y Némesis (21) (GAP-019, GAP-020, GAP-021)
// ---------------------------------------------------------------------------
export function checkKiAbilityEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  const isDAnjayni =
    sheet.general.raza === "D'Anjayni" || sheet.general.nephilim === "Nephilim D'Anjayni";
  const parents = PREREQUISITES_RULES.kiParents[nombre] ?? [];

  if (!(normText(nombre) === 'ocultación del ki' && isDAnjayni)) {
    for (const p of parents) {
      const ok = sheet.ki.habilidadesActivas.some((h) => normText(h) === normText(p));
      checks.push({
        label: `Requiere: ${p}`,
        met: ok,
        detail: ok ? undefined : 'Adquiere primero la habilidad padre en el árbol de Ki',
      });
    }
  }

  const def = KI_TECHNIQUES_DATA.habilidadesKi.find((h) => normText(h.nombre) === normText(nombre));
  const isAdded = sheet.ki.habilidadesActivas.some((h) => normText(h) === normText(nombre));
  if (def && !isAdded && !(normText(nombre) === 'ocultación del ki' && isDAnjayni)) {
    const freeCM = computed.ki.cmTotal - computed.ki.cmUsado;
    if (def.costeCM > freeCM) {
      checks.push({
        label: `CM suficientes (${def.costeCM} CM)`,
        met: false,
        detail: `Disponibles ${freeCM} CM`,
      });
    }
  }
  return makeEligibility(checks);
}

export function checkNemesisAbilityEligibility(
  nombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  const parents = PREREQUISITES_RULES.nemesisParents[nombre] ?? [];
  for (const p of parents) {
    const ok = sheet.ki.nemesisActivas.some((h) => normText(h) === normText(p));
    checks.push({
      label: `Requiere Némesis: ${p}`,
      met: ok,
      detail: ok ? undefined : 'Adquiere primero el nodo previo de Némesis',
    });
  }
  const def = KI_TECHNIQUES_DATA.habilidadesNemesis.find((h) => normText(h.nombre) === normText(nombre));
  const isAdded = sheet.ki.nemesisActivas.some((h) => normText(h) === normText(nombre));
  if (def && !isAdded) {
    const freeCM = computed.ki.cmTotal - computed.ki.cmUsado;
    if (def.costeCM > freeCM) {
      checks.push({
        label: `CM suficientes (${def.costeCM} CM)`,
        met: false,
        detail: `Disponibles ${freeCM} CM`,
      });
    }
  }
  return makeEligibility(checks);
}

export function checkDragonSealEligibility(
  elemento: string,
  nivel: 'Menor' | 'Mayor',
  sheet: CharacterSheet,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  if (nivel === 'Mayor') {
    const hasMinor = sheet.ki.sellosDragon.some(
      (s) => normText(s.elemento) === normText(elemento) && s.nivel === 'Menor',
    );
    checks.push({
      label: `Sello Menor de ${elemento}`,
      met: hasMinor,
      detail: hasMinor ? undefined : 'Un Sello Mayor exige el Sello Menor del mismo elemento (Ki!Y11:Y20).',
    });
  }
  const dup = sheet.ki.sellosDragon.some(
    (s) => normText(s.elemento) === normText(elemento) && s.nivel === nivel,
  );
  if (dup) {
    checks.push({ label: 'Sin sello duplicado', met: false, detail: `Ya posees ${elemento} (${nivel}).` });
  }
  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 4. Las 11 reglas EXACTAS de Creación de Técnicas de Ki (`Creación de Técnicas!AM33:AM43`, GAP-022)
// ---------------------------------------------------------------------------
export interface KiTechRuleCheck {
  code: string;
  label: string;
  passed: boolean;
  detail?: string;
}

function parseOptionalStatPenalties(caracteristicasStr: string | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!caracteristicasStr) return out;
  const re = /\b(AGI|CON|DES|FUE|POD|VOL)\s*\+\s*(\d+)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(caracteristicasStr)) !== null) {
    out[m[1].toUpperCase()] = Number(m[2]);
  }
  return out;
}

export function checkKiTechniqueRules(tech: KiTechnique): {
  valid: boolean;
  rules: KiTechRuleCheck[];
  cmEfectos: number;
  cmDesventajas: number;
  cmBase: number;
  cmMinimo: number;
  cmMaximo: number;
  cmFinal: number;
  costeKiBase: number;
  costeKiFinal: number;
  kiDistribuidoTotal: number;
  mantRequerido: number;
  modKiSum: number;
} {
  const maxCM = tech.nivel === 1 ? 50 : tech.nivel === 2 ? 100 : 200;
  const minCMBase = tech.nivel === 1 ? 20 : tech.nivel === 2 ? 40 : 60;

  let cmEfectos = 0;
  let costeKiBase = 0;
  let mantRequerido = 0;
  let auTotal = 0;
  let avTotal = 0;
  let maxEffectLvl = 0;
  let primaryCount = 0;
  const hasMant = tech.mantenida || tech.efectos.some((e) => e.mantenimientoTipo === 'Mantenido');
  const hasSMe =
    tech.sostenimiento === 'Menor' ||
    tech.efectos.some((e) => e.mantenimientoTipo === 'Sostenimiento Menor');
  const hasSMa =
    tech.sostenimiento === 'Mayor' ||
    tech.efectos.some((e) => e.mantenimientoTipo === 'Sostenimiento Mayor');
  const usesSustained = hasSMe || hasSMa;
  let hasLvl3Effect = false;
  let compatAtadura = true;
  const badElementNames: string[] = [];

  // Agrupar efectos para replicar CT!AT16:AV20 y AU16:AU20 (recargo por característica opcional)
  const effectGroups = new Map<
    string,
    {
      efecto: string;
      esPrimario: boolean;
      mantTipo: string;
      estadoCount: number;
      rowKiAct: Record<string, number>;
    }
  >();

  for (const ef of tech.efectos) {
    if (ef.esPrimario) primaryCount += 1;
    const def = KI_TECHNIQUES_DATA.efectosOpciones.find(
      (o) => normText(o.efecto) === normText(ef.efecto) && normText(o.opcion) === normText(ef.opcion),
    );
    const gk = normText(ef.efecto);
    const grp = effectGroups.get(gk) ?? {
      efecto: ef.efecto,
      esPrimario: ef.esPrimario,
      mantTipo: ef.mantenimientoTipo ?? (tech.mantenida ? 'Mantenido' : '-'),
      estadoCount: 0,
      rowKiAct: {},
    };
    if (ef.esPrimario) grp.esPrimario = true;
    if (normText(ef.opcion).includes('estado añadido:')) grp.estadoCount += 1;
    if (ef.kiDistribuido) {
      for (const [st, val] of Object.entries(ef.kiDistribuido)) {
        if (val > 0) grp.rowKiAct[st.toUpperCase()] = (grp.rowKiAct[st.toUpperCase()] ?? 0) + val;
      }
    }
    effectGroups.set(gk, grp);

    if (!def) continue;
    cmEfectos += def.cm;
    const effMant = ef.mantenimientoTipo ?? (tech.mantenida ? 'Mantenido' : '-');
    costeKiBase += ef.esPrimario ? def.costeKi1 : def.costeKi2;
    if (effMant === 'Mantenido') {
      mantRequerido += def.mantenimiento;
    } else if (effMant === 'Sostenimiento Menor') {
      costeKiBase += def.sostenimientoMenor;
    } else if (effMant === 'Sostenimiento Mayor') {
      costeKiBase += def.sostenimientoMayor;
    }
    maxEffectLvl = Math.max(maxEffectLvl, def.nivelMinimo);
    if (def.nivelMinimo >= 3) hasLvl3Effect = true;
    const boundElements =
      tech.elementos.length > 0
        ? tech.elementos.filter(Boolean)
        : tech.ataduraElemental
          ? [tech.ataduraElemental]
          : [];
    if (boundElements.length > 0) {
      const eDef = KI_TECHNIQUES_DATA.efectosDefs.find((d) => normText(d.nombre) === normText(ef.efecto));
      if (
        eDef &&
        eDef.elementos.length > 0 &&
        !boundElements.some((el) => eDef.elementos.some((allowed) => normText(allowed) === normText(el)))
      ) {
        compatAtadura = false;
        if (!badElementNames.includes(ef.efecto)) badElementNames.push(ef.efecto);
      }
    }
  }

  for (const grp of effectGroups.values()) {
    // CT!AV16: (COUNTIF("*Estado añadido:*") - 1) * COUNTIF("*Estado añadido:*")
    if (grp.estadoCount > 1) avTotal += (grp.estadoCount - 1) * grp.estadoCount;
    // CT!AU16: recargo por característica opcional usada en ese efecto
    const eDef = KI_TECHNIQUES_DATA.efectosDefs.find((d) => normText(d.nombre) === normText(grp.efecto));
    const optPens = parseOptionalStatPenalties(eDef?.caracteristicas);
    for (const [st, val] of Object.entries(grp.rowKiAct)) {
      if (val > 0 && optPens[st]) auTotal += optPens[st];
    }
  }

  let cmDesventajas = 0;
  let maxDisadvLvl = 0;
  for (const dv of tech.desventajas) {
    const def = KI_TECHNIQUES_DATA.desventajasOpciones.find(
      (o) => normText(o.desventaja) === normText(dv.desventaja) && normText(o.opcion) === normText(dv.opcion),
    );
    if (!def) continue;
    cmDesventajas += def.cm; // negativo
    maxDisadvLvl = Math.max(maxDisadvLvl, def.nivelMinimo);
  }

  // Extras globales exactos de CT!U12 y CT!AL29
  const extraCombinableCM = tech.combinable ? 10 * tech.nivel : 0;
  const extraMantCM = hasMant ? 10 * tech.nivel : 0;
  const extraSostCM = (hasSMe ? 20 * tech.nivel : 0) + (hasSMa ? 30 * tech.nivel : 0);
  const cmRedAbs = Math.abs(Math.min(0, tech.reduccionCM));
  const extraRedKiCM = -10 * Math.min(0, tech.reduccionKi); // CT!U12: -10 * Y21
  const redKiForCM = Math.round((cmRedAbs * 2) / 5); // CT!AL29: ABS(AC21 * 2 / 5)
  const combExtraKi = tech.combinable ? 3 * tech.nivel : 0; // CT!AL29: 3 * P12

  // AM33: CM efectos no excede máximo por nivel (50/100/200)
  const r1: KiTechRuleCheck = {
    code: 'AM33',
    label: 'CM de efectos ≤ máximo del nivel',
    passed: cmEfectos <= maxCM,
    detail: `${cmEfectos} / ${maxCM} CM`,
  };
  // AM34: Nivel de efectos y desventajas ≤ nivel de técnica
  const r2: KiTechRuleCheck = {
    code: 'AM34',
    label: 'Nivel de efectos y desventajas ≤ nivel de técnica',
    passed: maxEffectLvl <= tech.nivel && maxDisadvLvl <= tech.nivel,
    detail: `Máx. efecto Nv ${maxEffectLvl}, desv. Nv ${maxDisadvLvl} (técnica Nv ${tech.nivel})`,
  };
  // AM35: No mezclar Mantenido y Sostenimiento
  const r3: KiTechRuleCheck = {
    code: 'AM35',
    label: 'No mezclar Mantenido y Sostenimiento',
    passed: !(hasMant && usesSustained),
  };
  // AM36: No usar Sostenimiento en Nv 1 ni con efectos de Nv 3
  const r4: KiTechRuleCheck = {
    code: 'AM36',
    label: 'Sostenimiento válido (no Nv 1 ni con efecto Nv 3)',
    passed: !usesSustained || (tech.nivel >= 2 && !hasLvl3Effect),
  };
  // AM37: Compatibilidad de Atadura elemental
  const r5: KiTechRuleCheck = {
    code: 'AM37',
    label: 'Compatibilidad de Atadura elemental',
    passed: compatAtadura,
    detail: compatAtadura ? undefined : `Incompatible con: ${badElementNames.join(', ')}`,
  };
  // AM38: Reducción de Ki válida (requiere 3+ efectos/características si se reduce)
  const kiRed = Math.abs(Math.min(0, tech.reduccionKi));
  const kiDistObj = tech.kiDistribuido ?? {};
  const r6: KiTechRuleCheck = {
    code: 'AM38',
    label: 'Reducción de Ki permitida (mín. 3 efectos o stats implicadas)',
    passed: kiRed === 0 || tech.efectos.length >= 3 || Object.values(kiDistObj).filter((v) => v > 0).length >= 3,
  };
  // Coste Ki exacto CT!AL29 = SUM(AT16:AT20) + ABS(AC21*2/5) + (AM38 ? 0 : Y21) + (combinable ? 3*P12 : 0)
  const costeKiAtSum = costeKiBase + mantRequerido + auTotal + avTotal;
  const costeKiFinal =
    tech.efectos.length === 0
      ? 0
      : Math.max(0, costeKiAtSum + redKiForCM) + (r6.passed ? -kiRed : 0) + combExtraKi;
  // AM39: No reducir Ki por debajo de la mitad de su coste original
  const kiMinHalf = excelTrunc(costeKiAtSum / 2);
  const r7: KiTechRuleCheck = {
    code: 'AM39',
    label: 'Coste de Ki final ≥ mitad del coste original',
    passed: tech.efectos.length === 0 || costeKiAtSum - kiRed >= Math.max(1, kiMinHalf),
    detail: tech.efectos.length === 0 ? undefined : `Mínimo ${Math.max(1, kiMinHalf)} Ki (actual ${costeKiFinal})`,
  };
  // AM40: Exactamente 1 efecto Primario cuando hay efectos
  const r8: KiTechRuleCheck = {
    code: 'AM40',
    label: 'Solo 1 efecto Primario',
    passed: tech.efectos.length === 0 || primaryCount === 1,
    detail: `Marcados como primario: ${primaryCount}`,
  };
  // AM41 (fórmula real CT!AM43): Desventajas no bajan el CM por debajo de la mitad del total antes de desventajas
  const cmBeforeDisadv =
    cmEfectos + extraRedKiCM - cmRedAbs + extraCombinableCM + extraMantCM + extraSostCM;
  const cmAfterDisadv = cmBeforeDisadv + cmDesventajas;
  const cmMinHalf = Math.max(minCMBase, excelTrunc(cmBeforeDisadv / 2));
  const cmFinal = tech.efectos.length === 0 ? 0 : Math.max(minCMBase, cmAfterDisadv);
  const r9: KiTechRuleCheck = {
    code: 'AM41',
    label: 'Desventajas no bajan el CM por debajo de la mitad / mínimo',
    passed: tech.efectos.length === 0 || Math.abs(cmDesventajas) <= cmBeforeDisadv / 2,
    detail:
      tech.efectos.length === 0
        ? undefined
        : `${cmAfterDisadv} CM (desv. -${Math.abs(cmDesventajas)} / máx. -${excelTrunc(cmBeforeDisadv / 2)})`,
  };
  // AM42: Máximo 3 desventajas (y 3.ª solo en técnica Nv 3)
  const r10: KiTechRuleCheck = {
    code: 'AM42',
    label: 'Límite de desventajas (máx. 2 en Nv 1–2; máx. 3 en Nv 3)',
    passed: tech.desventajas.length <= (tech.nivel === 3 ? 3 : 2),
    detail: `${tech.desventajas.length} / ${tech.nivel === 3 ? 3 : 2}`,
  };
  // AM43 (fórmula real CT!AL29 - AL30): Ki distribuido (+ modKi) coincide con coste requerido
  const kiDistValues = Object.values(kiDistObj);
  const modKiSum = Object.values(tech.modKiDistribuido ?? {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const kiDistribuidoTotal = kiDistValues.reduce((a, b) => a + (Number(b) || 0), 0) + modKiSum;
  const expectedKiForPreset = tech.cmFijo !== undefined ? (tech.kiFijo ?? kiDistribuidoTotal) : costeKiFinal;
  const r11: KiTechRuleCheck = {
    code: 'AM43',
    label: 'Distribución de Ki coincide con el coste requerido',
    passed: kiDistValues.reduce((a, b) => a + (Number(b) || 0), 0) === 0 || kiDistribuidoTotal === expectedKiForPreset,
    detail:
      kiDistValues.reduce((a, b) => a + (Number(b) || 0), 0) === 0
        ? 'Sin distribución manual'
        : `${kiDistribuidoTotal} / ${expectedKiForPreset} Ki`,
  };

  const rules = [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11];
  return {
    valid: rules.every((r) => r.passed),
    rules,
    cmEfectos,
    cmDesventajas,
    cmBase: Math.max(0, cmEfectos + cmDesventajas),
    cmMinimo: cmMinHalf,
    cmMaximo: maxCM,
    cmFinal,
    costeKiBase,
    costeKiFinal,
    kiDistribuidoTotal,
    mantRequerido,
    modKiSum,
  };
}

// ---------------------------------------------------------------------------
// 5. Magia, Vías, Subvías, Grimorio, Metamagia y Sheele (GAP-023..GAP-028)
// ---------------------------------------------------------------------------
export function checkMagicPathEligibility(
  via: string,
  subvia: string,
  sheet: CharacterSheet,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  checks.push({
    label: 'Requiere Don',
    met: hasDon(sheet),
    detail: hasDon(sheet) ? undefined : 'Añade «Don» en Principal antes de aprender vías.',
  });
  if (sheet.misticos.teorema === 'Shamanica' && normText(via) === 'nigromancia') {
    checks.push({
      label: 'Compatible con Teorema Shamanica',
      met: false,
      detail: 'Shamanica prohíbe la vía de Nigromancia.',
    });
  }
  if (subvia) {
    const forbidden = PREREQUISITES_RULES.subviaForbiddenParents[subvia] ?? [];
    const ok = !forbidden.some((f) => normText(f) === normText(via));
    checks.push({
      label: `Subvía «${subvia}» válida para ${via}`,
      met: ok,
      detail: ok ? undefined : `No permitida sobre ${via} (Tablas!1119:1132).`,
    });
  }
  return makeEligibility(checks);
}

export function checkSpellEligibility(
  spellNombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const sp = MAGIC_DATA.conjuros.find((c) => normText(c.nombre) === normText(spellNombre));
  if (!sp) return makeEligibility([]);

  const checks: PrerequisiteCheck[] = [];
  checks.push({
    label: 'Requiere Don',
    met: hasDon(sheet),
    detail: hasDon(sheet) ? undefined : 'No puedes aprender conjuros sin «Don».',
  });

  const isLA = normText(sp.via).includes('libre acceso') || normText(sp.seccion).includes('libre acceso');
  if (isLA) {
    const already = sheet.misticos.conjurosLibreAcceso.some((c) => normText(c.nombre) === normText(sp.nombre))
      || sheet.misticos.conjurosVia.some((n) => normText(n) === normText(sp.nombre));
    if (!already && computed.magic.conjurosLAUsados >= computed.magic.cupoConjurosLA) {
      checks.push({
        label: 'Cupo de Libre Acceso',
        met: false,
        detail: `${computed.magic.conjurosLAUsados}/${computed.magic.cupoConjurosLA} conjuros LA disponibles.`,
      });
    }
  } else {
    const ownedPath = computed.magic.vias.find(
      (v) => normText(v.via) === normText(sp.via) || (v.subvia && normText(v.subvia) === normText(sp.via)),
    );
    if (!ownedPath) {
      checks.push({
        label: `Requiere vía ${sp.via}`,
        met: false,
        detail: 'Añade esta vía en Esfera Mística primero.',
      });
    } else if (ownedPath.nivelVia < sp.nivel) {
      checks.push({
        label: `Nivel de ${sp.via} ≥ ${sp.nivel}`,
        met: false,
        detail: `Tu nivel de vía actual es ${ownedPath.nivelVia}.`,
      });
    }
  }

  return makeEligibility(checks);
}

export function checkMetamagicNodeEligibility(
  nodeId: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const node = METAMAGIC_BY_ID.get(nodeId);
  if (!node) return makeEligibility([]);

  const checks: PrerequisiteCheck[] = [];
  checks.push({
    label: 'Requiere Don',
    met: hasDon(sheet),
    detail: hasDon(sheet) ? undefined : 'Las esferas metamágicas requieren «Don».',
  });

  const activeIds = getActiveMetamagicNodeIds(sheet.misticos.metamagiaActiva);
  const isActive = activeIds.has(node.nodeId);

  if (node.nivelArquetipo !== null) {
    checks.push({
      label: `Nivel ≥ ${node.nivelArquetipo}`,
      met: computed.dev.nivelTotal >= node.nivelArquetipo,
      detail: `Nivel actual ${computed.dev.nivelTotal}`,
    });
  }

  if (!isActive) {
    // Versatilidad metamágica (Arcana Exxet pág. 11): permite un punto de inicio adicional en Arcana Shephirah
    const maxMetaRoots = 1 + countAdv(sheet.ventajas, 'Versatilidad metamágica');
    const rootedCount = getConnectedMetamagicComponents(activeIds).filter((comp) =>
      comp.some((id) => METAMAGIC_BY_ID.get(id)?.isEntry),
    ).length;

    if (activeIds.size === 0) {
      checks.push({
        label: 'Nodo inicial sin req. de nivel',
        met: node.isEntry,
        detail: node.isEntry ? undefined : 'La primera esfera debe ser un nodo exterior sin nivel requerido (Arcana Exxet pág. 22).',
      });
    } else {
      const connected = node.neighbors.some((nb) => activeIds.has(nb));
      if (!connected && node.isEntry && rootedCount < maxMetaRoots) {
        checks.push({
          label: 'Punto de inicio adicional (Versatilidad metamágica)',
          met: true,
          detail: `${rootedCount + 1}/${maxMetaRoots}`,
        });
      } else {
        checks.push({
          label: 'Conectado a una esfera activa',
          met: connected,
          detail: connected
            ? undefined
            : node.isEntry && maxMetaRoots === 1
              ? 'Debe estar unido por una línea a un nodo que ya domines (o poseer «Versatilidad metamágica»).'
              : 'Debe estar unido por una línea a un nodo que ya domines.',
        });
      }
    }

    const freeMagicLvl = computed.magic.nivelMagiaMax - computed.magic.nivelMagiaUsado;
    checks.push({
      label: `Nivel de Magia (${node.costeNivel})`,
      met: node.costeNivel <= freeMagicLvl,
      detail: node.costeNivel <= freeMagicLvl ? undefined : `Disponible: ${freeMagicLvl}`,
    });
  }

  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 6. Psíquicos (GAP-010, GAP-029)
// ---------------------------------------------------------------------------
export function checkPsychicDisciplineEligibility(
  discNombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  checks.push({
    label: 'Acceso a poderes psíquicos',
    met: hasPsychicAccess(sheet),
    detail: hasPsychicAccess(sheet) ? undefined : 'Requiere «Acceso libre a dis. psiquicas» / «Acceso a 1 disciplina psiquica» o ser Mentalista.',
  });
  const isActive = sheet.psiquicos.disciplinas.some((d) => normText(d) === normText(discNombre));
  if (!isActive && computed.psychic.cvLibres < 1) {
    checks.push({ label: 'CV disponible (1 CV)', met: false, detail: `CV libres: ${computed.psychic.cvLibres}` });
  }
  return makeEligibility(checks);
}

export function checkPsychicPowerEligibility(
  powerNombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const pow = PSYCHIC_DATA.poderes.find((p) => normText(p.nombre) === normText(powerNombre));
  if (!pow) return makeEligibility([]);

  const checks: PrerequisiteCheck[] = [];
  checks.push({
    label: 'Acceso a poderes psíquicos',
    met: hasPsychicAccess(sheet),
    detail: hasPsychicAccess(sheet) ? undefined : 'Requiere «Acceso libre a dis. psiquicas» / «Acceso a 1 disciplina psiquica» o ser Mentalista.',
  });
  const hasDisc = sheet.psiquicos.disciplinas.some((d) => normText(d) === normText(pow.disciplina));
  checks.push({
    label: `Disciplina: ${pow.disciplina}`,
    met: hasDisc,
    detail: hasDisc ? undefined : 'Adquiere primero esta disciplina.',
  });
  const isActive = sheet.psiquicos.poderes.some((p) => normText(p.nombre) === normText(powerNombre));
  if (!isActive && computed.psychic.cvLibres < 1) {
    checks.push({ label: 'CV disponible (1 CV)', met: false, detail: `CV libres: ${computed.psychic.cvLibres}` });
  }
  return makeEligibility(checks);
}

export function checkMentalPatternEligibility(
  nombre: string,
  sheet: CharacterSheet,
): EligibilityResult {
  const checks: PrerequisiteCheck[] = [];
  const opp = PREREQUISITES_RULES.mentalPatternOpposites[nombre];
  if (opp) {
    const hasOpp = sheet.psiquicos.patronesMentales.some((p) => normText(p) === normText(opp));
    const cancelled =
      sheet.psiquicos.patronesMentales.some((p) => normText(p) === normText(`Cancelación: ${opp}`)) ||
      sheet.psiquicos.patronesMentales.some((p) => normText(p) === normText(`Cancelación: ${nombre}`));
    if (hasOpp && !cancelled) {
      checks.push({
        label: `Incompatible con ${opp}`,
        met: false,
        detail: `Patrones opuestos (${nombre} ↔ ${opp}). Solo permitido con «Cancelación: ${opp}».`,
      });
    }
  }
  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 7. Combate: Armas Naturales, FUE min, Tamaño y Calidad (GAP-013..GAP-015, GAP-035)
// ---------------------------------------------------------------------------
export function canUseNaturalWeapons(sheet: CharacterSheet): boolean {
  const raza = sheet.general.raza;
  const neph = sheet.general.nephilim;
  if (['Jayán', 'Daimah', 'Turak', 'Tuan Dalyr'].includes(raza) || neph === 'Nephilim Turak') return true;
  if (raza === 'Ebudan' && sheet.general.sueAman) return true;
  return sheet.poderesCriatura.some((p) => normText(p.nombre).includes('armas naturales'));
}

export function checkMartialArtWeaponTableEligibility(
  tableNombre: string,
  sheet: CharacterSheet,
): EligibilityResult {
  const def = COMBAT_ARTS_DATA.tablasArmasAM.find((t) => normText(t.nombre) === normText(tableNombre));
  if (!def) return makeEligibility([]);
  const checks: PrerequisiteCheck[] = [];
  if (def.arteMarcial) {
    const reqArts = def.arteMarcial.split(/[,/]| o /i).map((x) => x.trim()).filter(Boolean);
    const ok = reqArts.some((r) =>
      sheet.combate.artesMarciales.some((am) => normText(am).includes(normText(r))),
    );
    checks.push({
      label: `Arte Marcial: ${def.arteMarcial}`,
      met: ok,
      detail: ok ? undefined : 'Requiere dominar el arte marcial asociada (PDs!V78:V80).',
    });
  }
  return makeEligibility(checks);
}

export function checkWeaponEligibility(
  weaponNombre: string,
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): EligibilityResult {
  const def = EQUIPMENT_DATA.armasYEscudos.find((w) => normText(w.nombre) === normText(weaponNombre));
  if (!def) return makeEligibility([]);
  const checks: PrerequisiteCheck[] = [];

  if (normText(def.categoria).includes('natural') || normText(def.nombre).includes('armas naturales')) {
    const ok = canUseNaturalWeapons(sheet);
    checks.push({
      label: 'Acceso a Armas naturales',
      met: ok,
      detail: ok ? undefined : 'Requiere poder de criatura «Armas naturales», Jayán/Daimah/Turak o Ebudan con Sue Aman.',
    });
  }

  const fue = getPermanentStat(sheet, computed, 'FUE');
  if (def.fueReq > 0 && fue < def.fueReq) {
    checks.push({
      label: `FUE ≥ ${def.fueReq} (1M)`,
      met: false,
      detail: `Tu FUE permanente es ${fue} (aplicará penalizador o usa 2M si FUE ≥ ${def.fueReq2M}).`,
    });
  }
  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 8. Elan (GAP-030)
// ---------------------------------------------------------------------------
export function checkElanGiftEligibility(
  deidad: string,
  donNombre: string,
  sheet: CharacterSheet,
): EligibilityResult {
  const entry = sheet.elan.entradas.find((e) => normText(e.deidad) === normText(deidad));
  if (!entry) return makeEligibility([{ label: `Afinidad con ${deidad}`, met: false }]);
  const dDef = ELAN_DATA.deidades.find((d) => normText(d.nombre) === normText(deidad));
  const custom = sheet.elan.personalizadoDones.find((c) => normText(c.nombre) === normText(donNombre));
  const don = custom ?? dDef?.dones.find((dn) => normText(dn.nombre) === normText(donNombre));
  if (!don) return makeEligibility([]);

  const spent = entry.dones.reduce((s, dn) => {
    const dd =
      sheet.elan.personalizadoDones.find((c) => normText(c.nombre) === normText(dn)) ??
      dDef?.dones.find((x) => normText(x.nombre) === normText(dn));
    return s + (dd?.coste ?? 0);
  }, 0);
  const already = entry.dones.includes(donNombre);

  const checks: PrerequisiteCheck[] = [
    {
      label: `Elan ≥ ${don.elanMin}`,
      met: entry.valor >= don.elanMin,
      detail: `Tienes ${entry.valor}`,
    },
  ];
  if (!already) {
    checks.push({
      label: `Elan libre ≥ ${don.coste}`,
      met: spent + don.coste <= entry.valor,
      detail: `Gastado ${spent}/${entry.valor}`,
    });
  }
  return makeEligibility(checks);
}

// ---------------------------------------------------------------------------
// 9. Validador Maestro Global de la Ficha (Panel en cabecera — GAP-001..GAP-036)
// ---------------------------------------------------------------------------
export function validateCharacterRules(
  sheet: CharacterSheet,
  computed: ComputedCharacter,
): CharacterValidationReport {
  const alerts: RuleAlert[] = [];
  const push = (a: RuleAlert) => alerts.push(a);

  // --- PRINCIPAL ---
  if (sheet.general.nephilim && normText(sheet.general.nephilim).includes(normText(sheet.general.raza)) && sheet.general.raza !== 'Humano') {
    push({
      id: 'race-nephilim-same',
      gapRef: 'GAP-005',
      severity: 'error',
      module: 'Principal',
      targetTab: 'principal',
      source: 'General!J23',
      message: `La raza (${sheet.general.raza}) no puede coincidir con el linaje Nephilim (${sheet.general.nephilim}).`,
    });
  }
  if (sheet.desventajas.length > 3) {
    push({
      id: 'max-disadvantages',
      gapRef: 'GAP-004',
      severity: 'error',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!C51:C53',
      message: `Exceso de desventajas: ${sheet.desventajas.length} seleccionadas (límite reglamentario: 3).`,
    });
  }
  if (computed.pcResumen.libres < 0) {
    push({
      id: 'pc-exceeded',
      gapRef: 'GAP-004',
      severity: 'error',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!J34',
      message: `Exceso de PC: gastados ${computed.pcResumen.gastados} / disponibles ${computed.pcResumen.base + computed.pcResumen.desventajas}.`,
    });
  }
  for (const st of ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'] as StatKey[]) {
    if (sheet.stats[st].base > 10) {
      push({
        id: `stat-base-cap-${st}`,
        gapRef: 'GAP-003',
        severity: 'warning',
        module: 'Principal',
        targetTab: 'principal',
        source: `Principal!E${11 + ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'].indexOf(st)}`,
        message: `Exceso de ${st} inicial base (${sheet.stats[st].base} > 10).`,
      });
    }
  }
  if (isCreatureBlockedFromPCs(sheet) && (sheet.ventajas.length > 0 || sheet.desventajas.length > 0 || sheet.legados.length > 0)) {
    push({
      id: 'creature-pcs-blocked',
      gapRef: 'GAP-001',
      severity: 'error',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AN32:AO39',
      message: 'Criaturas con Gnosis < 30 no pueden tomar ventajas, desventajas ni legados sin activar «Criatura con PCs».',
    });
  }
  if (computed.creatures.pdPoderes > computed.dev.pdTotales / 2 && computed.dev.pdTotales > 0) {
    push({
      id: 'creature-powers-pd',
      gapRef: 'GAP-006',
      severity: 'warning',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!V70',
      message: `Exceso de PDs en Poderes de Criatura (${computed.creatures.pdPoderes} > ${computed.dev.pdTotales / 2}).`,
    });
  }
  // Incompatibilidades y prerrequisitos de ventajas/desventajas ya elegidas
  for (const v of [...sheet.ventajas, ...sheet.desventajas]) {
    const elig = checkAdvantageEligibility(v, sheet, computed);
    const nonCostReasons = elig.reasons.filter((r) => !r.startsWith('PC suficientes') && !r.startsWith('Límite de desventajas'));
    for (const reason of nonCostReasons) {
      push({
        id: `adv-req-${normText(v)}-${reason.slice(0, 12)}`,
        gapRef: 'GAP-001',
        severity: 'error',
        module: 'Principal',
        targetTab: 'principal',
        source: 'Principal!C35:F53',
        message: `«${v}»: ${reason}`,
      });
    }
  }
  // Ventajas Apto / Aprendizaje innato sin habilidad vinculada (Personalización!I16)
  for (const v of sheet.ventajas) {
    if (v.includes('Apto en una materia') || v.includes('Apr. innato')) {
      if (!sheet.ventajasHabilidades[v]?.length) {
        push({
          id: `adv-skill-missing-${normText(v)}`,
          gapRef: 'GAP2-010',
          severity: 'warning',
          module: 'Principal',
          targetTab: 'principal',
          source: 'Personalización!I16',
          message: `Selecciona la habilidad asociada a la ventaja «${v}» en Datos generales.`,
        });
      }
    }
  }
  // Recordatorio Principal!AT34 (+20 Resistencias afines por Afinidad Elemental)
  if (computed.char.recordatorioAfinidadElemental) {
    push({
      id: 'legado-afinidad-elemental-info',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AT34',
      message: `${computed.char.recordatorioAfinidadElemental} — mitad de daño elemental y +10 al Daño Base de ataques afines.`,
    });
  }
  // Comprobación de rangos / prerrequisitos de Legados elegidos
  const hasArmasNat1 = sheet.legados.some((l) => normText(l) === 'armas naturales (1)');
  if (sheet.legados.some((l) => normText(l) === 'armas naturales (2)') && !hasArmasNat1) {
    push({
      id: 'leg-armas-nat-2-missing-1',
      severity: 'warning',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Tablas!N256:N257',
      message: 'Legado «Armas Naturales (2)»: requiere adquirir primero «Armas Naturales (1)».',
    });
  }
  const bestiasSeleccionadas = sheet.legados.filter((l) =>
    normText(l).startsWith('sangre de grandes bestias'),
  );
  if (bestiasSeleccionadas.length > 1) {
    push({
      id: 'leg-grandes-bestias-duplicado',
      severity: 'warning',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Tablas!N248:N250',
      message: `Rangos duplicados de Sangre de Grandes Bestias: ${bestiasSeleccionadas.join(', ')}. Elige solo un rango (1, 2 o 3).`,
    });
  }
  // Técnicas de la escuela Legado de Sólomon requieren ventaja «Sangre Antigua» (Dominus Exxet págs. 128-129)
  const solomonTechs = sheet.ki.tecnicas.filter((t) => {
    const esc = normText(t.escuela ?? '');
    return esc === 'legado de sólomon' || esc === 'legado de solomon';
  });
  if (solomonTechs.length > 0 && !hasAdv(sheet.ventajas, 'Sangre Antigua')) {
    push({
      id: 'solomon-requires-sangre-antigua',
      severity: 'warning',
      module: 'Ki',
      targetTab: 'ki',
      source: 'Dominus Exxet págs. 128-129',
      message: `Tienes ${solomonTechs.length} técnica(s) de «Legado de Sólomon», que requieren la ventaja de Trasfondo «Sangre Antigua» (2 PC).`,
    });
  }
  // Notas automáticas de tipo de criatura y Desequilibrio elemental (Principal!AD24, AT32:AT33)
  const tc = sheet.general.tipoCriatura;
  if (['Entre mundos, Creación', 'No muerto, Creación'].includes(tc)) {
    push({
      id: 'creature-trait-creacion',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AD24',
      message: `${tc}: Exención Física, Regeneración 0, Inmune a Convocatoria.`,
    });
  } else if (['Ánima', 'Ánima, Elemental'].includes(tc)) {
    push({
      id: 'creature-trait-anima',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AD24',
      message: `${tc}: Invisibilidad, Intangibilidad, Exención Física, Sin Entre la vida y la muerte.`,
    });
  } else if (tc === 'No muerto, Espectro') {
    push({
      id: 'creature-trait-espectro',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AD24',
      message: 'No muerto, Espectro: Invisibilidad, Intangibilidad, Exención Física, Cuerpo espectral por 25 PD.',
    });
  } else if (tc === 'No muerto') {
    push({
      id: 'creature-trait-nomuerto',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AD24',
      message: 'No muerto: Exención Física, Regeneración 0.',
    });
  }
  if (['Entre mundos, Elemental', 'Ánima, Elemental'].includes(tc)) {
    push({
      id: 'creature-trait-elemental',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AT33',
      message: '+20 Resistencias afines y -20 opuestas: Elemental.',
    });
  }
  if (sheet.ventajas.some((v) => normText(v).includes('desequilibrio elemental'))) {
    push({
      id: 'adv-trait-deseq-elem',
      gapRef: 'GAP2-005',
      severity: 'info',
      module: 'Principal',
      targetTab: 'principal',
      source: 'Principal!AT32',
      message: '+20 RM afín y -20 RM opuesta: Desequilibrio elemental.',
    });
  }
  // Idiomas > INT
  if (sheet.general.idiomas.length > computed.char.idiomasMax) {
    push({
      id: 'languages-over-int',
      gapRef: 'GAP-036',
      severity: 'info',
      module: 'Resumen',
      targetTab: 'resumen',
      source: 'Principal!D68:E77',
      message: `Tienes ${sheet.general.idiomas.length} idiomas (límite base por INT: ${computed.char.idiomasMax}).`,
    });
  }
  // Endeble / Al límite (Principal!N14)
  if (sheet.partida.pvActual !== null && computed.char.pv.total > 0) {
    const pv = computed.char.pv.total;
    if (sheet.partida.pvActual <= pv / 4) {
      push({
        id: 'pv-al-limite',
        gapRef: 'GAP-005',
        severity: 'warning',
        module: 'Principal',
        targetTab: 'principal',
        source: 'Principal!N14',
        message: `Al límite: PV actuales (${sheet.partida.pvActual}) ≤ PV/4 (${Math.floor(pv / 4)}).`,
      });
    } else if (sheet.partida.pvActual <= pv / 3) {
      push({
        id: 'pv-endeble',
        gapRef: 'GAP-005',
        severity: 'info',
        module: 'Principal',
        targetTab: 'principal',
        source: 'Principal!N14',
        message: `Endeble: PV actuales (${sheet.partida.pvActual}) ≤ PV/3 (${Math.floor(pv / 3)}).`,
      });
    }
  }

  // --- PDS ---
  const { dev, secondary } = computed;
  if (dev.pdLibres < 0) {
    push({
      id: 'pd-global-excess',
      gapRef: 'GAP-008',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!T194',
      message: `Exceso global de PDs: gastados ${dev.pdGastadosTotal} / totales ${dev.pdTotales}.`,
    });
  }
  const combatSpent = dev.pdPrimariasCombate + dev.pdTablasYArtes;
  if (combatSpent > dev.limites.combate) {
    push({
      id: 'pd-combat-limit',
      gapRef: 'GAP-007',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!Z29',
      message: `Exceso de PDs en Combate: ${combatSpent} / ${dev.limites.combate}.`,
    });
  }
  // Límite individual de PDs por categoría (PDs!T194: K194>J194, M194>L194, ...)
  for (let i = 0; i < dev.categorias.length; i++) {
    const cat = dev.categorias[i];
    const catBudget = (i === 0 ? 500 : 0) + Math.max(0, cat.nivel) * 100;
    const catSpentPrim = Object.values(dev.primarias).reduce((s, p) => s + (p.pdPorCat[i] ?? 0), 0);
    const catSpentSec = secondary.skills.reduce((s, sk) => s + (sk.pdPorCat[i] ?? 0), 0);
    const catSpentTotal = catSpentPrim + catSpentSec;
    if (dev.categorias.length > 1 && catSpentTotal > catBudget && catBudget > 0) {
      push({
        id: `pd-cat-budget-${i}`,
        gapRef: 'GAP2-011',
        severity: 'warning',
        module: 'PDs',
        targetTab: 'pds',
        source: 'PDs!T194',
        message: `Límite por categoría excedido en ${cat.nombre} (Cat. ${i + 1}): ${catSpentTotal} / ${catBudget} PD.`,
      });
    }
  }
  // PDs!Z29: |HA - HD| <= 50 (sobre valores comprados/finales sin equipo)
  const haPd = dev.primarias.HA.comprado;
  const hdPd = Math.max(dev.primarias.HP.comprado, dev.primarias.HE.comprado);
  if (haPd > 0 && hdPd === 0 && dev.pdAtaqueDefensa > dev.pdTotales * 0.25) {
    push({
      id: 'pd-attack-only-25',
      gapRef: 'GAP-007',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!Z29',
      message: `Sin defensa comprada, el gasto en ataque (${dev.pdAtaqueDefensa} PD) no puede superar el 25 % (${excelTrunc(dev.pdTotales * 0.25)} PD).`,
    });
  }
  if (hdPd > 0 && haPd === 0 && dev.pdAtaqueDefensa > dev.pdTotales * 0.25) {
    push({
      id: 'pd-defense-only-25',
      gapRef: 'GAP-007',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!Z29',
      message: `Sin ataque comprado, el gasto en defensa (${dev.pdAtaqueDefensa} PD) no puede superar el 25 % (${excelTrunc(dev.pdTotales * 0.25)} PD).`,
    });
  }
  if (Math.abs(haPd - hdPd) > 50) {
    push({
      id: 'pd-ha-hd-imbalance',
      gapRef: 'GAP-007',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!Z29',
      message: `Desequilibrio ataque/defensa: |HA (${haPd}) − HD (${hdPd})| = ${Math.abs(haPd - hdPd)} > 50.`,
    });
  }
  // PDs!V86: CM <= 10% PD totales (salvo bonos/ventajas)
  const cmPds = dev.primarias.CM.pdPorCat.reduce((a, b) => a + b, 0);
  if (cmPds > dev.pdTotales * 0.1 && dev.pdTotales > 0) {
    push({
      id: 'pd-cm-10pct',
      gapRef: 'GAP-008',
      severity: 'warning',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V86',
      message: `Inversión en CM (${cmPds} PD) supera el 10 % de tus PD totales (${excelTrunc(dev.pdTotales * 0.1)} PD).`,
    });
  }
  // PDs!V104: Sobrenatural / Magia
  if (dev.pdPrimariasMagia > dev.limites.magia) {
    push({
      id: 'pd-magic-limit',
      gapRef: 'GAP-009',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V104',
      message: `Exceso de PDs en Sobrenatural/Magia: ${dev.pdPrimariasMagia} / ${dev.limites.magia}.`,
    });
  }
  const proyMagPD = dev.primarias.ProyMag.pdPorCat.reduce((a, b) => a + b, 0);
  if (proyMagPD * 2 > dev.limites.magia && dev.limites.magia > 0) {
    push({
      id: 'pd-proymag-half',
      gapRef: 'GAP-009',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V104',
      message: `Proyección Mágica (${proyMagPD} PD) supera la mitad del límite sobrenatural (${excelTrunc(dev.limites.magia / 2)} PD).`,
    });
  }
  const nMagPD = dev.primarias.NivelMagia.pdPorCat.reduce((a, b) => a + b, 0);
  const superCfg = PREREQUISITES_RULES.supernaturalLevels[sheet.nivelSobrenatural];
  const nMagPct = superCfg?.pctNivelMagia ?? null;
  if (nMagPct !== null && nMagPD > dev.pdTotales * nMagPct) {
    push({
      id: 'supernatural-nmag-cap',
      gapRef: 'GAP-031',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'Tablas!S9:X12',
      message: `Nivel Sobrenatural «${sheet.nivelSobrenatural}»: Nivel de Magia (${nMagPD} PD) supera el ${Math.round(nMagPct * 100)} % (${excelTrunc(dev.pdTotales * nMagPct)} PD).`,
    });
  } else if (nMagPD > dev.pdTotales * 0.1 && dev.pdTotales > 0) {
    push({
      id: 'pd-nmag-10pct',
      gapRef: 'GAP-009',
      severity: 'warning',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V104',
      message: `Inversión en Nivel de Magia (${nMagPD} PD) supera el 10 % de tus PD totales (${excelTrunc(dev.pdTotales * 0.1)} PD).`,
    });
  }
  // PDs!V120: Psíquica
  if (dev.pdPrimariasPsi > dev.limites.psi) {
    push({
      id: 'pd-psi-limit',
      gapRef: 'GAP-010',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V120',
      message: `Exceso de PDs en Psíquica: ${dev.pdPrimariasPsi} / ${dev.limites.psi}.`,
    });
  }
  const proyPsiPD = dev.primarias.ProyPsi.pdPorCat.reduce((a, b) => a + b, 0);
  if (proyPsiPD * 2 > dev.limites.psi && dev.limites.psi > 0) {
    push({
      id: 'pd-proypsi-half',
      gapRef: 'GAP-010',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!V120',
      message: `Proyección Psíquica (${proyPsiPD} PD) supera la mitad del límite psíquico (${excelTrunc(dev.limites.psi / 2)} PD).`,
    });
  }
  // PDs!W129:Y184 — Bonos naturales y de Novel
  const maxNatPerSkill = Math.max(1, dev.nivelTotal);
  const maxHabNatTotal = Math.max(5, dev.nivelTotal * 5);
  let totalHabNatUsed = 0;
  let totalNovelUsed = 0;
  for (const sk of secondary.skills) {
    const w = sheet.bonoNatSecundarias[sk.nombre] ?? 0;
    const x = sheet.habNatSecundarias[sk.nombre] ?? 0;
    const y = sheet.bonoNovelSecundarias[sk.nombre] ?? 0;
    totalHabNatUsed += x;
    totalNovelUsed += y;
    if (w > maxNatPerSkill) {
      push({
        id: `sec-w-limit-${sk.nombre}`,
        gapRef: 'GAP-011',
        severity: 'error',
        module: 'PDs',
        targetTab: 'pds',
        source: `PDs!W${sk.orden + 128}`,
        message: `Bono natural en «${sk.nombre}» (${w}) supera el máximo por nivel (${maxNatPerSkill}).`,
      });
    }
    if (x > maxNatPerSkill) {
      push({
        id: `sec-x-limit-${sk.nombre}`,
        gapRef: 'GAP-011',
        severity: 'error',
        module: 'PDs',
        targetTab: 'pds',
        source: `PDs!X${sk.orden + 128}`,
        message: `Habilidades Naturales en «${sk.nombre}» (${x}) supera el máximo por nivel (${maxNatPerSkill}; solo 1 vez por habilidad y nivel).`,
      });
    }
  }
  if (totalHabNatUsed > maxHabNatTotal) {
    push({
      id: 'sec-habnat-total',
      gapRef: 'GAP-011',
      severity: 'error',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!AA186',
      message: `Total de Habilidades Naturales excedido: ${totalHabNatUsed} / ${maxHabNatTotal} asignaciones (5 por nivel).`,
    });
  }
  const novelLevel = sheet.categorias
    .filter((c) => normText(c.nombre) === 'novel')
    .reduce((s, c) => s + Math.max(0, c.nivel), 0);
  if (totalNovelUsed > novelLevel) {
    push({
      id: 'sec-novel-total',
      gapRef: 'GAP-011',
      severity: 'warning',
      module: 'PDs',
      targetTab: 'pds',
      source: 'PDs!AA187',
      message: `Bonos de Novel asignados (${totalNovelUsed}) superan tu nivel de Novel (${novelLevel}).`,
    });
  }
  // PDs!O9:O15 multiclase secuencial
  for (let i = 1; i < sheet.categorias.length; i++) {
    if (!sheet.categorias[i - 1].nombre && sheet.categorias[i].nombre) {
      push({
        id: 'multiclass-gap',
        gapRef: 'GAP-012',
        severity: 'warning',
        module: 'PDs',
        targetTab: 'pds',
        source: 'PDs!O9:O15',
        message: 'Hay una fila de categoría vacía antes de otra categoría.',
      });
      break;
    }
  }

  // --- COMBATE ---
  const hardArmors = computed.combat.armaduras.filter((a) => a.clase === 'Dura');
  if (hardArmors.length > 1) {
    push({
      id: 'armor-multi-hard',
      gapRef: 'GAP-014',
      severity: 'error',
      module: 'Combate',
      targetTab: 'combate',
      source: 'Combate!C13:E14',
      message: `Tienes ${hardArmors.length} armaduras «Dura» equipadas (máximo 1 capa dura oficial).`,
    });
  }
  if (
    sheet.combate.equipoArtesMarciales !== 'Sin equipo' &&
    sheet.combate.artesMarciales.length === 0
  ) {
    push({
      id: 'am-equip-no-ma',
      gapRef: 'GAP-014',
      severity: 'warning',
      module: 'Combate',
      targetTab: 'combate',
      source: 'Combate!I23:L23',
      message: `Tienes equipo de Artes Marciales (${sheet.combate.equipoArtesMarciales}) sin ninguna Arte Marcial aprendida.`,
    });
  }
  for (let i = 0; i < computed.combat.armas.length; i++) {
    const wc = computed.combat.armas[i];
    const eq = sheet.combate.armas[i];
    if (wc.penFUE < 0) {
      push({
        id: `wpn-fue-${wc.nombre}-${i}`,
        gapRef: 'GAP-013',
        severity: 'warning',
        module: 'Combate',
        targetTab: 'combate',
        source: 'Combate!K32',
        message: `FUE insuficiente para «${wc.nombre}» (penalizador ${wc.penFUE}).`,
      });
    }
    if (eq && eq.tamano !== 'Normal') {
      const myTam = computed.char.tamano.total;
      const minTam = eq.tamano === 'Gigante' ? 16 : 12;
      if (myTam < minTam) {
        push({
          id: `wpn-tam-${wc.nombre}-${i}`,
          gapRef: 'GAP-013',
          severity: 'warning',
          module: 'Combate',
          targetTab: 'combate',
          source: 'Combate!F29',
          message: `Tamaño excesivo: «${wc.nombre}» (${eq.tamano}) requiere Tamaño ≥ ${minTam} (tienes ${myTam}).`,
        });
      }
    }
    if (eq && eq.calidad > 0 && (normText(wc.nombre).includes('natural') || normText(wc.nombre).includes('desarmado'))) {
      push({
        id: `wpn-nat-quality-${i}`,
        gapRef: 'GAP-035',
        severity: 'error',
        module: 'Combate',
        targetTab: 'combate',
        source: 'Combate!J53/U31',
        message: `No se puede asignar calidad (+${eq.calidad}) a «${wc.nombre}».`,
      });
    }
    if (normText(wc.nombre).includes('armas naturales') && !canUseNaturalWeapons(sheet)) {
      push({
        id: `wpn-nat-req-${i}`,
        gapRef: 'GAP-015',
        severity: 'error',
        module: 'Combate',
        targetTab: 'combate',
        source: 'Combate!F33',
        message: 'No cumples requisitos para equipar «Armas naturales».',
      });
    }
  }
  // Tablas de estilo duplicadas (PDs!E49:E58)
  const seenStyles = new Set<string>();
  for (const st of sheet.combate.tablasEstilo) {
    const k = normText(st.nombre);
    if (seenStyles.has(k)) {
      push({
        id: `dup-style-${k}`,
        gapRef: 'GAP-018',
        severity: 'warning',
        module: 'Combate',
        targetTab: 'combate',
        source: 'PDs!E49:E58',
        message: `Tabla de estilo duplicada: «${st.nombre}».`,
      });
    }
    seenStyles.add(k);
  }
  // Artes Marciales límite, duplicados & requisitos (PDs!V59, V86)
  const seenMA = new Set<string>();
  for (const am of sheet.combate.artesMarciales) {
    const k = normText(am);
    if (seenMA.has(k)) {
      push({
        id: `ma-dup-${k}`,
        gapRef: 'GAP2-004',
        severity: 'error',
        module: 'Combate',
        targetTab: 'combate',
        source: 'PDs!V59',
        message: `ARTE MARCIAL REPETIDA: «${am}» está duplicada.`,
      });
    }
    seenMA.add(k);
  }
  for (const amw of sheet.combate.tablasArmasAM) {
    const elig = checkMartialArtWeaponTableEligibility(amw, sheet);
    for (const r of elig.reasons) {
      push({
        id: `am-wpn-req-${normText(amw)}`,
        gapRef: 'GAP2-003',
        severity: 'error',
        module: 'Combate',
        targetTab: 'combate',
        source: 'PDs!V78:V80',
        message: `Tabla de arma AM «${amw}»: ${r}.`,
      });
    }
  }
  const maxMA = getMaxMartialArtsAllowed(computed);
  if (sheet.combate.artesMarciales.length > maxMA) {
    push({
      id: 'ma-count-excess',
      gapRef: 'GAP-016',
      severity: 'error',
      module: 'Combate',
      targetTab: 'combate',
      source: 'PDs!V86',
      message: `Exceso de Artes Marciales: ${sheet.combate.artesMarciales.length} / ${maxMA} permitidas por (HA+HD)/40.`,
    });
  }
  for (const am of sheet.combate.artesMarciales) {
    const rule = PREREQUISITES_RULES.artesMarciales[am];
    if (!rule) continue;
    for (const c of evaluateCombatArtRule(rule, sheet, computed)) {
      if (!c.met) {
        push({
          id: `ma-req-${normText(am)}-${c.label}`,
          gapRef: 'GAP-016',
          severity: 'error',
          module: 'Combate',
          targetTab: 'combate',
          source: 'Tablas!Z851:Z939',
          message: `Arte Marcial «${am}»: falta ${c.label}${c.detail ? ` (${c.detail})` : ''}.`,
        });
      }
    }
  }
  for (const ar of sheet.combate.arsMagnus) {
    const res = checkArsMagnusEligibility(ar, sheet, computed);
    for (const r of res.reasons) {
      push({
        id: `ars-req-${normText(ar)}-${r.slice(0, 12)}`,
        gapRef: 'GAP-017',
        severity: 'error',
        module: 'Combate',
        targetTab: 'combate',
        source: 'Tablas!I986:I1029',
        message: `Ars Magnus «${ar}»: ${r}.`,
      });
    }
  }

  // --- KI ---
  if (computed.ki.excesoCM) {
    push({
      id: 'ki-cm-exceeded',
      gapRef: 'GAP-021',
      severity: 'error',
      module: 'Ki',
      targetTab: 'ki',
      source: 'Ki!C31',
      message: `Exceso de CM: usado ${computed.ki.cmUsado} / disponible ${computed.ki.cmTotal} CM.`,
    });
  }
  for (const kh of sheet.ki.habilidadesActivas) {
    const res = checkKiAbilityEligibility(kh, sheet, computed);
    for (const c of res.checks) {
      if (!c.met && !c.label.startsWith('CM suficientes')) {
        push({
          id: `ki-parent-${normText(kh)}-${c.label}`,
          gapRef: 'GAP-019',
          severity: 'error',
          module: 'Ki',
          targetTab: 'ki',
          source: 'Ki!K12:O64',
          message: `Habilidad de Ki «${kh}»: ${c.label}.`,
        });
      }
    }
  }
  for (const nh of sheet.ki.nemesisActivas) {
    const res = checkNemesisAbilityEligibility(nh, sheet, computed);
    for (const c of res.checks) {
      if (!c.met && !c.label.startsWith('CM suficientes')) {
        push({
          id: `nem-parent-${normText(nh)}-${c.label}`,
          gapRef: 'GAP-020',
          severity: 'error',
          module: 'Ki',
          targetTab: 'ki',
          source: 'Ki!C43:G64',
          message: `Habilidad de Némesis «${nh}»: ${c.label}.`,
        });
      }
    }
  }
  for (const seal of sheet.ki.sellosDragon) {
    if (seal.nivel === 'Mayor') {
      const hasMin = sheet.ki.sellosDragon.some(
        (s) => normText(s.elemento) === normText(seal.elemento) && s.nivel === 'Menor',
      );
      if (!hasMin) {
        push({
          id: `seal-missing-minor-${seal.elemento}`,
          gapRef: 'GAP-021',
          severity: 'error',
          module: 'Ki',
          targetTab: 'ki',
          source: 'Ki!Y11:Y20',
          message: `Sello Mayor de ${seal.elemento} requiere el Sello Menor del mismo elemento.`,
        });
      }
    }
  }
  for (const t of sheet.ki.tecnicas) {
    const tr = checkKiTechniqueRules(t);
    for (const rr of tr.rules) {
      if (!rr.passed) {
        push({
          id: `ki-tech-${t.id}-${rr.code}`,
          gapRef: 'GAP-022',
          severity: 'error',
          module: 'Ki',
          targetTab: 'ki',
          source: `Creación de Técnicas!${rr.code}`,
          message: `Técnica «${t.nombre}»: ${rr.label}${rr.detail ? ` (${rr.detail})` : ''}.`,
        });
      }
    }
  }

  // --- MÍSTICOS / METAMAGIA / SHEELE ---
  if (
    !hasDon(sheet) &&
    (sheet.misticos.vias.length > 0 ||
      sheet.misticos.conjurosVia.length > 0 ||
      sheet.misticos.metamagiaActiva.length > 0)
  ) {
    push({
      id: 'magic-no-don',
      gapRef: 'GAP-023',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!C29',
      message: 'Tienes vías, conjuros o metamagia sin poseer la ventaja «Don».',
    });
  }
  if (sheet.misticos.teorema === 'Shamanica' && sheet.misticos.vias.some((v) => normText(v.via) === 'nigromancia')) {
    push({
      id: 'shamanica-nigromancia',
      gapRef: 'GAP-023',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!AP44',
      message: 'El teorema Shamanica prohíbe acceder a Nigromancia.',
    });
  }
  for (const v of sheet.misticos.vias) {
    if (v.subvia) {
      const forbidden = PREREQUISITES_RULES.subviaForbiddenParents[v.subvia] ?? [];
      if (forbidden.some((f) => normText(f) === normText(v.via))) {
        push({
          id: `subvia-forbidden-${v.via}-${v.subvia}`,
          gapRef: 'GAP-024',
          severity: 'error',
          module: 'Místicos',
          targetTab: 'misticos',
          source: 'Tablas!1119:1132',
          message: `La subvía «${v.subvia}» está prohibida sobre la vía ${v.via}.`,
        });
      }
    }
  }
  if (computed.magic.nivelMagiaUsado > computed.magic.nivelMagiaMax) {
    push({
      id: 'magic-lvl-exceeded',
      gapRef: 'GAP-023',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!E12',
      message: `Exceso de Nivel de Magia: usado ${computed.magic.nivelMagiaUsado} / disponible ${computed.magic.nivelMagiaMax}.`,
    });
  }
  if (computed.magic.conjurosLAUsados > computed.magic.cupoConjurosLA) {
    push({
      id: 'magic-la-exceeded',
      gapRef: 'GAP-025',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!AE12:AK50',
      message: `Exceso de conjuros de Libre Acceso: ${computed.magic.conjurosLAUsados} / ${computed.magic.cupoConjurosLA}.`,
    });
  }
  for (const spName of sheet.misticos.conjurosVia) {
    const sp = MAGIC_DATA.conjuros.find((c) => normText(c.nombre) === normText(spName));
    if (!sp) continue;
    const isLA = normText(sp.via).includes('libre acceso') || normText(sp.seccion).includes('libre acceso');
    if (isLA) continue;
    const path = computed.magic.vias.find((v) => normText(v.via) === normText(sp.via));
    if (!path || path.nivelVia < sp.nivel) {
      push({
        id: `spell-req-${normText(spName)}`,
        gapRef: 'GAP-025',
        severity: 'error',
        module: 'Místicos',
        targetTab: 'misticos',
        source: 'Grimorio de Vía',
        message: `Conjuro «${sp.nombre}» requiere ${sp.via} Nv ${sp.nivel} (actual: ${path?.nivelVia ?? 0}).`,
      });
    }
  }
  // Metamagia grafo conexo (con soporte de Versatilidad metamágica — Arcana Exxet pág. 11)
  if (sheet.misticos.metamagiaActiva.length > 0 && sheet.misticos.usarMetamagia) {
    const maxMetaRoots = 1 + countAdv(sheet.ventajas, 'Versatilidad metamágica');
    const activeIds = getActiveMetamagicNodeIds(sheet.misticos.metamagiaActiva);
    const disconnected = getDisconnectedMetamagicNodes(activeIds, maxMetaRoots);
    for (const dn of disconnected) {
      push({
        id: `meta-disconnected-${dn.nodeId}`,
        gapRef: 'GAP-026',
        severity: 'error',
        module: 'Místicos',
        targetTab: 'misticos',
        source: 'Metamagia!C10:AG60',
        message: `Esfera metamágica «${dn.nombre}» no está conectada al nodo inicial del Árbol de Metamagia.`,
      });
    }
    for (const id of activeIds) {
      const node = METAMAGIC_BY_ID.get(id);
      if (node && node.nivelArquetipo !== null && computed.dev.nivelTotal < node.nivelArquetipo) {
        push({
          id: `meta-lvl-${node.nodeId}`,
          gapRef: 'GAP-026',
          severity: 'error',
          module: 'Místicos',
          targetTab: 'misticos',
          source: 'Metamagia!C10:AG60',
          message: `Esfera «${node.nombre}» requiere Nivel ${node.nivelArquetipo} (actual ${computed.dev.nivelTotal}).`,
        });
      }
    }
  }
  if (sheet.misticos.especialidadConjurador === 'Invocador' && sheet.misticos.invocaciones.length > 0) {
    push({
      id: 'invocador-no-summon',
      gapRef: 'GAP2-001',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!N27',
      message: 'Invocador: No puede convocar criaturas.',
    });
  }
  if (sheet.misticos.especialidadConjurador === 'Elementalismo') {
    push({
      id: 'elementalismo-info',
      gapRef: 'GAP2-001',
      severity: 'info',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Místicos!N27',
      message: 'Elementalismo: +30 sobre seres afines, -30 sobre el resto, -60 sobre opuestos.',
    });
  }
  if (
    superCfg?.maxInvocaciones !== null &&
    superCfg?.maxInvocaciones !== undefined &&
    sheet.misticos.invocaciones.length > superCfg.maxInvocaciones
  ) {
    push({
      id: 'magic-inv-cap',
      gapRef: 'GAP-027',
      severity: 'error',
      module: 'Místicos',
      targetTab: 'misticos',
      source: 'Tablas!S9:X11',
      message: `Nivel Sobrenatural «${sheet.nivelSobrenatural}»: invocaciones iniciales (${sheet.misticos.invocaciones.length}) superan el límite (${superCfg.maxInvocaciones}).`,
    });
  }
  if (sheet.sheele.vinculada !== 'No') {
    if (computed.sheele.puntosMejoraLibres < 0) {
      push({
        id: 'sheele-mejoras-excess',
        gapRef: 'GAP-028',
        severity: 'error',
        module: 'Místicos',
        targetTab: 'misticos',
        source: 'Sheele!R10:R65',
        message: `Exceso de mejoras de Sheele (${computed.sheele.puntosMejoraLibres} libres).`,
      });
    }
    if (!hasDon(sheet)) {
      push({
        id: 'sheele-no-don',
        gapRef: 'GAP-028',
        severity: 'warning',
        module: 'Místicos',
        targetTab: 'misticos',
        source: 'Sheele!H22',
        message: 'Tienes una Sheele vinculada sin poseer «Don».',
      });
    }
  }

  // --- PSÍQUICOS ---
  if (
    !hasPsychicAccess(sheet) &&
    (sheet.psiquicos.disciplinas.length > 0 ||
      sheet.psiquicos.poderes.length > 0 ||
      sheet.psiquicos.cvPotencial > 0)
  ) {
    push({
      id: 'psi-no-access',
      gapRef: 'GAP-029',
      severity: 'error',
      module: 'Psíquicos',
      targetTab: 'psiquicos',
      source: 'Psíquicos!C22',
      message: 'Tienes disciplinas o poderes psíquicos sin «Acceso a poderes psíquicos».',
    });
  }
  if (computed.psychic.cvLibres < 0) {
    push({
      id: 'psi-cv-exceeded',
      gapRef: 'GAP-029',
      severity: 'error',
      module: 'Psíquicos',
      targetTab: 'psiquicos',
      source: 'Psíquicos!F20',
      message: `Exceso de CV: gastados ${computed.psychic.cvGastados} / disponibles ${computed.psychic.cvFinal}.`,
    });
  }
  for (const p of sheet.psiquicos.poderes) {
    // Core Exxet p.214 / Psíquicos!AB11: máximo 10 CV por poder (+100 potencial)
    if (p.cvBonus > 10) {
      push({
        id: `psi-cvbonus-${normText(p.nombre)}`,
        gapRef: 'GAP-029',
        severity: 'error',
        module: 'Psíquicos',
        targetTab: 'psiquicos',
        source: 'Psíquicos!AB11',
        message: `El poder «${p.nombre}» tiene +${p.cvBonus} CV (máximo 10 CV por poder).`,
      });
    }
    const pDef = PSYCHIC_DATA.poderes.find((d) => normText(d.nombre) === normText(p.nombre));
    if (pDef && !sheet.psiquicos.disciplinas.some((d) => normText(d) === normText(pDef.disciplina))) {
      push({
        id: `psi-power-disc-${normText(p.nombre)}`,
        gapRef: 'GAP-029',
        severity: 'error',
        module: 'Psíquicos',
        targetTab: 'psiquicos',
        source: 'Psíquicos!C22',
        message: `Poder «${p.nombre}» requiere la disciplina ${pDef.disciplina}.`,
      });
    }
  }
  for (const inn of sheet.psiquicos.innatosActivos) {
    if (!sheet.psiquicos.poderes.some((p) => normText(p.nombre) === normText(inn))) {
      push({
        id: `psi-innate-unlearned-${normText(inn)}`,
        gapRef: 'GAP-029',
        severity: 'error',
        module: 'Psíquicos',
        targetTab: 'psiquicos',
        source: 'Psíquicos!AD17:AH17',
        message: `El poder innato «${inn}» no está entre tus poderes aprendidos.`,
      });
    }
  }
  if (sheet.psiquicos.innatosActivos.length > sheet.psiquicos.cvInnatos) {
    push({
      id: 'psi-innatos-over',
      gapRef: 'GAP-029',
      severity: 'error',
      module: 'Psíquicos',
      targetTab: 'psiquicos',
      source: 'Psíquicos!AI18',
      message: `Exceso de poderes innatos activos (${sheet.psiquicos.innatosActivos.length}/${sheet.psiquicos.cvInnatos}).`,
    });
  }
  for (const pm of sheet.psiquicos.patronesMentales) {
    const opp = PREREQUISITES_RULES.mentalPatternOpposites[pm];
    if (!opp) continue;
    const hasOpp = sheet.psiquicos.patronesMentales.some((x) => normText(x) === normText(opp));
    const cancelled =
      sheet.psiquicos.patronesMentales.some((x) => normText(x) === normText(`Cancelación: ${opp}`)) ||
      sheet.psiquicos.patronesMentales.some((x) => normText(x) === normText(`Cancelación: ${pm}`));
    if (hasOpp && !cancelled && normText(pm) < normText(opp)) {
      push({
        id: `psi-pattern-opp-${pm}-${opp}`,
        gapRef: 'GAP-010',
        severity: 'error',
        module: 'Psíquicos',
        targetTab: 'psiquicos',
        source: 'PDs!AF115:AF119',
        message: `Patrones mentales opuestos seleccionados: «${pm}» y «${opp}» (sin Cancelación).`,
      });
    }
  }
  const potCVBonus =
    sheet.psiquicos.cvPotencial === 0
      ? 0
      : lookupApprox(PSYCHIC_DATA.potencialPorCV, (r) => r.cvs, sheet.psiquicos.cvPotencial, PSYCHIC_DATA.potencialPorCV[0]).bonusPotPsi;
  // Tabla_PotPsitporCV permite hasta 55 CV (+100 Potencial Psíquico) sin depender de Calibre.
  const maxPot = 100;
  if (potCVBonus > maxPot) {
    push({
      id: 'psi-pot-cap',
      gapRef: 'GAP-029',
      severity: 'warning',
      module: 'Psíquicos',
      targetTab: 'psiquicos',
      source: 'Psíquicos!L18',
      message: `Bono de Potencial Psíquico (+${potCVBonus}) supera el máximo habitual (+${maxPot}).`,
    });
  }

  // --- ELAN ---
  for (const e of computed.elan) {
    if (e.exceso) {
      push({
        id: `elan-over-${normText(e.deidad)}`,
        gapRef: 'GAP-030',
        severity: 'error',
        module: 'Elan',
        targetTab: 'elan',
        source: 'Elan!C26',
        message: `Exceso de Elan gastado con ${e.deidad}: ${e.elanGastado} / ${e.valor}.`,
      });
    }
    for (const d of e.dones) {
      if (!d.requisitoCumplido) {
        push({
          id: `elan-min-${normText(e.deidad)}-${normText(d.nombre)}`,
          gapRef: 'GAP-030',
          severity: 'error',
          module: 'Elan',
          targetTab: 'elan',
          source: 'Elan!C13:F25',
          message: `Don «${d.nombre}» (${e.deidad}) requiere Elan ${d.elanMin} (tienes ${e.valor}).`,
        });
      }
    }
  }

  // --- RESUMEN / CARGA ---
  const totalWeight = sheet.inventario.reduce((acc, it) => acc + it.peso * it.cantidad, 0);
  if (totalWeight > computed.char.cargaMaxima && computed.char.cargaMaxima > 0) {
    push({
      id: 'weight-over-max',
      gapRef: 'GAP-005',
      severity: 'error',
      module: 'Resumen',
      targetTab: 'resumen',
      source: 'General!AL31',
      message: `Carga excesiva: ${totalWeight.toFixed(1)} kg > carga máxima (${computed.char.cargaMaxima} kg).`,
    });
  } else if (totalWeight > computed.char.pesoNatural && computed.char.pesoNatural > 0) {
    push({
      id: 'weight-over-natural',
      gapRef: 'GAP-005',
      severity: 'warning',
      module: 'Resumen',
      targetTab: 'resumen',
      source: 'General!AL31',
      message: `Sobrecarga: ${totalWeight.toFixed(1)} kg > peso natural (${computed.char.pesoNatural} kg).`,
    });
  }

  const hiddenSet = new Set(sheet.avisosOcultos ?? []);
  const visible = alerts.filter((a) => !hiddenSet.has(a.id));
  const hidden = alerts.filter((a) => hiddenSet.has(a.id));
  const errors = visible.filter((a) => a.severity === 'error');
  const warnings = visible.filter((a) => a.severity === 'warning');
  const infos = visible.filter((a) => a.severity === 'info');

  return {
    errors,
    warnings,
    infos,
    all: visible,
    hidden,
    overrideActive: sheet.permitirOmitirRequisitos,
  };
}

/**
 * Experiencia necesaria para subir al siguiente nivel (General!AA12 / Tabla_ExpNecesaria).
 */
export function getNextLevelExpRequired(computed: ComputedCharacter): number | null {
  const row = CORE_TABLES.expNecesaria.find((e) => e.nivel === computed.dev.nivelTotal);
  if (!row) return null;
  const adjIdx = Math.max(0, Math.min(10, computed.char.ajusteNivel.total));
  return row.porAjuste[adjIdx] ?? null;
}
