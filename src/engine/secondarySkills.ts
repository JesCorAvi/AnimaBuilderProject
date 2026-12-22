/**
 * Motor de Habilidades Secundarias (51 oficiales + 5 extra personalizadas).
 * Referencias exactas: hoja `PDs` (filas 129-184) y `Principal!Q22:Q77` de Ficha Anima v8.7.0.xlsm.
 */
import { CULTURAL_ROOTS, SECONDARY_SKILLS } from '@/data';
import { excelTrunc, getCategoryNum, hasAdv, normText, sumCategoryBonus } from './helpers';
import type { CharacteristicsResult } from './characteristics';
import type { CategoryComputed } from './development';
import type { CharacterSheet, StatBreakdown, StatKey, ValidationWarning } from './types';

export interface SecondarySkillComputed {
  orden: number;
  nombre: string;
  oficial: boolean;
  grupo: string;
  caracteristica: string;
  especialidad: string;
  costesPorCat: number[];
  pdPorCat: number[];
  base: number;
  bonoCarac: number;
  bonoCat: number;
  bonoNaturalNivel: number;
  bonoRaizCultural: number;
  bonoEspecial: number;
  penalizadorEquipo: number;
  totalSinEquipo: number;
  total: number;
  breakdown: StatBreakdown;
}

export interface SecondarySkillsResult {
  skills: SecondarySkillComputed[];
  pdGastadosTotal: number;
  bonosNaturalesUsados: number;
  bonosNaturalesMax: number;
  warnings: ValidationWarning[];
}

function getSkillCost(catName: string, skillName: string, group: string): number {
  // Excel checks individual cost override first (e.g. CosteSigilo), then group cost (CosteSubterfugio)
  const indKey = `Coste${skillName}`;
  const indVal = getCategoryNum(catName, indKey);
  if (indVal > 0) return indVal;

  const grpMap: Record<string, string> = {
    Atléticas: 'CosteAtléticas',
    Sociales: 'CosteSociales',
    Perceptivas: 'CostePerceptivas',
    Intelectuales: 'CosteIntelectuales',
    Vigor: 'CosteVigor',
    Subterfugio: 'CosteSubterfugio',
    Creativas: 'CosteCreativas',
  };
  const grpKey = grpMap[group];
  if (grpKey) {
    const gv = getCategoryNum(catName, grpKey);
    if (gv > 0) return gv;
  }
  return 2;
}

export function computeSecondarySkills(
  sheet: CharacterSheet,
  char: CharacteristicsResult,
  categorias: CategoryComputed[],
  opts: {
    penNatural?: number;
    penNadar?: number;
    penSigilo?: number;
    penPercepcionYelmo?: number;
    modATA?: number;
    modFisico?: number;
  } = {},
): SecondarySkillsResult {
  const nivelTotal = categorias.reduce((s, c) => s + Math.max(0, c.nivel), 0);
  const warnings: ValidationWarning[] = [];

  // Raíces culturales lookup (Tablas!G141:DF196)
  const rcKey = `${sheet.general.region}${sheet.general.claseSocial}`;
  const rcObj =
    sheet.general.aplicarRaicesCulturales !== 'No' && sheet.general.region
      ? CULTURAL_ROOTS.raices.find((r) => normText(r.clave) === normText(rcKey))
      : undefined;

  const penNatural = opts.penNatural ?? 0;
  const penYelmo = opts.penPercepcionYelmo ?? 0;
  const modATA = opts.modATA ?? 0;
  const modFisico = opts.modFisico ?? 0;
  const hasConTodasMaterias = hasAdv(sheet.ventajas, 'Con. de todas las materias');
  const modFisicoSkills = new Set(['Acrobacias', 'Atletismo', 'Montar', 'Nadar', 'Trepar', 'Saltar', 'Pilotar']);
  const penNatSkills = new Set(['Acrobacias', 'Atletismo', 'Trepar', 'Saltar', 'P. Fuerza', 'Ocultarse', 'Baile']);

  let pdGastadosTotal = 0;
  let bonosNaturalesUsados = 0;
  const bonosNaturalesMax = nivelTotal > 0 ? nivelTotal * 1 : 0; // 1 bono natural por campo y nivel (máx +100/nivel)

  const skills: SecondarySkillComputed[] = SECONDARY_SKILLS.map((def, idx) => {
    const customIdx = idx - 51;
    const displayName = def.oficial
      ? def.nombre
      : sheet.nombresSecundariasExtra[customIdx] || def.nombre;
    const pdArr = (sheet.pdSecundarias[def.nombre] ?? []).slice(0, 5);
    while (pdArr.length < 5) pdArr.push(0);

    const costesPorCat = categorias.map((c) => getSkillCost(c.nombre, def.nombre, def.grupo));
    let base = 0;
    for (let i = 0; i < categorias.length; i++) {
      const pd = pdArr[i] ?? 0;
      const cost = costesPorCat[i] ?? 2;
      pdGastadosTotal += pd;
      if (cost > 0 && pd > 0) base += excelTrunc(pd / cost);
    }

    const attrKey = def.caracteristica as StatKey;
    const bonoCarac = char.stats[attrKey]?.bonus ?? 0;
    const bonoCat = sumCategoryBonus(categorias, def.nombre);

    // Bono natural por nivel (PDs!X129:X184) y bono caracteristica con tope 100 (PDs!U129:U184)
    const natCount = sheet.bonoNatSecundarias[def.nombre] ?? 0;
    bonosNaturalesUsados += natCount;
    const bonoNaturalNivel = natCount * Math.max(0, bonoCarac);
    const bonoCaracTotal = Math.min(100, bonoCarac + bonoNaturalNivel + (hasConTodasMaterias ? 10 : 0));

    // Bono Raíz Cultural
    const bonoRaizCultural = rcObj?.bonos[def.nombre] ?? 0;
    const rcAppliedAsSpecial =
      sheet.general.aplicarRaicesCulturales === 'Como bono Especial' ? bonoRaizCultural : 0;
    const rcAppliedAsBase =
      sheet.general.aplicarRaicesCulturales === 'Como base (No oficial)' ? bonoRaizCultural : 0;

    const bonoEspecial = (sheet.bonoEspSecundarias[def.nombre] ?? 0) + rcAppliedAsSpecial;

    // Penalizador por equipo / armadura / yelmo (Principal!O22:O77)
    let penalizadorEquipo = 0;
    if (penNatSkills.has(def.nombre)) {
      penalizadorEquipo = penNatural;
    } else if (def.nombre === 'Nadar') {
      penalizadorEquipo = opts.penNadar ?? penNatural;
    } else if (def.nombre === 'Sigilo') {
      penalizadorEquipo = opts.penSigilo ?? penNatural;
    } else if (['Advertir', 'Buscar'].includes(def.nombre)) {
      penalizadorEquipo = penYelmo;
    }

    const baseConRC = base + rcAppliedAsBase;
    // PDs!AA129: IF(AND(T<5, Tablas!G$310=0), -30, 0)
    const unskilledPen = baseConRC < 5 && !hasConTodasMaterias ? -30 : 0;
    const skillModFisico = modFisicoSkills.has(def.nombre) ? modFisico : 0;

    // totalSinEquipo = exacto PDs!AA129:AA184 (incluye modATA y modFisico si aplica, excluye Principal!O)
    const totalSinEquipo =
      baseConRC + bonoCaracTotal + bonoCat + bonoEspecial + unskilledPen + modATA + skillModFisico;
    // total = exacto Principal!Q22:Q77 (añade penalizador de armadura/yelmo Principal!O)
    const total = totalSinEquipo + penalizadorEquipo;

    const items = [
      { label: 'Base (PD invertidos)', value: base, source: `PDs!T${def.filaPDs}` },
      ...(rcAppliedAsBase !== 0
        ? [{ label: 'Raíz Cultural (base)', value: rcAppliedAsBase, source: 'Tabla_RaicesCulturales' }]
        : []),
      { label: `Bono ${def.caracteristica}`, value: bonoCarac, source: `PDs!U${def.filaPDs}` },
      ...(hasConTodasMaterias ? [{ label: 'Con. de todas las materias', value: 10, source: 'Tablas!G310' }] : []),
      ...(bonoCat !== 0 ? [{ label: 'Categoría × Nivel', value: bonoCat, source: `PDs!V${def.filaPDs}` }] : []),
      ...(bonoNaturalNivel !== 0
        ? [{ label: `Bono natural (${natCount}×)`, value: bonoNaturalNivel, source: `PDs!X${def.filaPDs}` }]
        : []),
      ...(bonoEspecial !== 0 ? [{ label: 'Especial / RC', value: bonoEspecial, source: `PDs!Z${def.filaPDs}` }] : []),
      ...(unskilledPen !== 0 ? [{ label: 'Sin entrenar (<5 base)', value: unskilledPen, source: `PDs!AA${def.filaPDs}` }] : []),
      ...(penalizadorEquipo !== 0
        ? [{ label: 'Penalizador Equipo/Armadura', value: penalizadorEquipo, source: `Principal!O${22 + idx}` }]
        : []),
      ...(modATA !== 0 ? [{ label: 'Mod. Toda Acción', value: modATA, source: 'Combate!AD15' }] : []),
      ...(skillModFisico !== 0 ? [{ label: 'Mod. Físico', value: skillModFisico, source: 'Combate!AF15' }] : []),
    ];

    return {
      orden: def.orden,
      nombre: displayName,
      oficial: def.oficial,
      grupo: def.grupo,
      caracteristica: def.caracteristica,
      especialidad: sheet.especialidadesSecundarias[def.nombre] ?? '',
      costesPorCat,
      pdPorCat: pdArr,
      base: baseConRC,
      bonoCarac,
      bonoCat,
      bonoNaturalNivel,
      bonoRaizCultural,
      bonoEspecial,
      penalizadorEquipo,
      totalSinEquipo,
      total,
      breakdown: {
        total,
        items,
        formulaRef: `PDs!AA${def.filaPDs} / Principal!Q${22 + idx}`,
      },
    };
  });

  if (bonosNaturalesUsados > bonosNaturalesMax * 5 && nivelTotal > 0) {
    warnings.push({
      id: 'natural-bonus-warning',
      severity: 'info',
      module: 'Secundarias',
      message: `Has asignado ${bonosNaturalesUsados} bonos naturales en habilidades secundarias.`,
    });
  }

  return {
    skills,
    pdGastadosTotal,
    bonosNaturalesUsados,
    bonosNaturalesMax,
    warnings,
  };
}
