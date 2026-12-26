/**
 * Motor de Habilidades Secundarias (51 oficiales + 5 extra personalizadas).
 * Referencias exactas: hoja `PDs` (filas 129-184) y `Principal!Q22:Q77` de Ficha Anima v8.7.0.xlsm.
 */
import { CULTURAL_ROOTS, SECONDARY_SKILLS } from '@/data';
import { excelTrunc, getCategoryNum, hasAdv, normText, sumCategoryBonus } from './helpers';
import type { CharacteristicsResult } from './characteristics';
import type { CategoryComputed } from './development';
import { STAT_KEYS, type CharacterSheet, type StatBreakdown, type StatKey, type ValidationWarning } from './types';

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
  // Fórmula exacta Ficha Anima v8.7.0 PDs!AN129:AN184 (y AL/AP/AR/AT):
  // MIN(Coste<Habilidad>, Coste<Grupo>) cuando ambos existen; nunca encarece el coste de grupo.
  const indKey = `Coste${skillName}`;
  const indVal = getCategoryNum(catName, indKey);

  const grpMap: Record<string, string> = {
    Atléticas: 'CosteAtléticas',
    Sociales: 'CosteSociales',
    Perceptivas: 'CostePerceptivas',
    'Perc.': 'CostePerceptivas', // secondary_skills.json etiqueta Advertir como "Perc."
    Intelectuales: 'CosteIntelectuales',
    Vigor: 'CosteVigor',
    Subterfugio: 'CosteSubterfugio',
    Creativas: 'CosteCreativas',
  };
  const grpKey = grpMap[group];
  const grpVal = grpKey ? getCategoryNum(catName, grpKey) : 0;

  if (indVal > 0 && grpVal > 0) return Math.min(indVal, grpVal);
  if (indVal > 0) return indVal;
  if (grpVal > 0) return grpVal;
  return 2;
}

function countAdvantageSkill(sheet: CharacterSheet, slotKey: string, skillName: string): number {
  const arr = sheet.ventajasHabilidades?.[slotKey] ?? [];
  const target = normText(skillName);
  return arr.filter((x) => x && normText(x) === target).length;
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
  const hasSentidosAgudos = hasAdv(sheet.ventajas, 'Sentidos agudos');
  const hasInmPsiquica = hasAdv(sheet.ventajas, 'Inmunidad psíquica'); // PDs!AD158: Tablas!$G$374 (+60 Frialdad)
  const hasHabilidoso = hasAdv(sheet.ventajas, 'Habilidoso'); // PDs!AD175: Tablas!$G$375 (+30 T. Manos)
  const sentidosAgudosBonus = hasSentidosAgudos
    ? sheet.general.raza === 'Tuan Dalyr'
      ? 80
      : 50
    : 0;
  // Bonos de dones de Elan a habilidades secundarias (PDs!AD136:AD174 -> Tablas!K1805:K1934)
  const getElanGiftVal = (deity: string, gift: string): number => {
    const entry = sheet.elan.entradas.find((e) => normText(e.deidad) === normText(deity));
    if (!entry) return 0;
    return entry.dones.some((d) => normText(d) === normText(gift)) ? entry.valor : 0;
  };
  const elanPolitica = getElanGiftVal('Jedah', 'Don de la política'); // K1805
  const elanConocimiento = Math.floor(getElanGiftVal('Jedah', 'El poder del conocimiento') / 2); // K1809
  const elanArtistica = getElanGiftVal('Gabriel', 'Aptitud artística'); // K1819
  const elanNaturaleza = getElanGiftVal('Rafael', 'Conocimiento de la naturaleza'); // K1845
  const elanAnimal = getElanGiftVal('Rafael', 'Conocimiento Animal'); // K1846
  const elanSobrenatural = getElanGiftVal('Erebus', 'Conocimiento sobrenatural'); // K1859
  const elanTenebrosa = getElanGiftVal('Erebus', 'Presencia tenebrosa'); // K1860
  const elanLider = getElanGiftVal('Azrael', 'Líder'); // K1871
  const elanHeroes = getElanGiftVal('Azrael', 'El valor de los héroes'); // K1872
  const elanEstetica = getElanGiftVal('Barakiel', 'Estética'); // K1896
  const elanCiencia = getElanGiftVal('Barakiel', 'Saber de la ciencia'); // K1898
  const elanMelancolia = getElanGiftVal('Meseguis', 'La serenidad de la melancolía'); // K1934
  const getADBonus = (skillName: string): number => {
    switch (skillName) {
      case 'Estilo': return elanEstetica;
      case 'Intimidar': return elanTenebrosa;
      case 'Liderazgo': return elanPolitica + elanLider;
      case 'Persuasión': return elanPolitica;
      case 'Advertir':
      case 'Buscar': return sentidosAgudosBonus;
      case 'Animales': return elanConocimiento + elanAnimal;
      case 'Ciencia': return elanConocimiento + elanCiencia;
      case 'Herbolaria': return elanConocimiento + elanNaturaleza;
      case 'Ocultismo': return elanConocimiento + elanSobrenatural;
      case 'Ley':
      case 'Historia':
      case 'Tactica':
      case 'Medicina':
      case 'Memorizar':
      case 'Navegación':
      case 'Tasación':
      case 'V. Mágica': return elanConocimiento;
      case 'Frialdad': return elanHeroes + elanMelancolia + (hasInmPsiquica ? 60 : 0);
      case 'Res. Dolor': return elanMelancolia;
      case 'Arte':
      case 'Música': return elanArtistica;
      case 'T. Manos': return hasHabilidoso ? 30 : 0;
      default: return 0;
    }
  };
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

    // Ventajas en Secundarias (Personalización!L11:P15 → Tablas!O/Q/X)
    const apto1 = countAdvantageSkill(sheet, 'Apto en m. (1)', def.nombre);
    const apto2 = countAdvantageSkill(sheet, 'Apto en m. (2)', def.nombre);
    const apr1 = countAdvantageSkill(sheet, 'Apr. innato (1)', def.nombre);
    const apr2 = countAdvantageSkill(sheet, 'Apr. innato (2)', def.nombre);
    const apr3 = countAdvantageSkill(sheet, 'Apr. innato (3)', def.nombre);
    const aprPerLevel = 10 * apr1 + 20 * apr2 + 30 * apr3;
    const bonoAprInnato = aprPerLevel * nivelTotal;

    // PDs!J151: MAX(MIN(baseCost - apto1 - 2*apto2, 3), 1)
    const costesPorCat = categorias.map((c) => {
      const baseCost = getSkillCost(c.nombre, def.nombre, def.grupo);
      if (apto1 > 0 || apto2 > 0) {
        return Math.max(Math.min(baseCost - apto1 - 2 * apto2, 3), 1);
      }
      return baseCost;
    });
    let base = 0;
    for (let i = 0; i < categorias.length; i++) {
      const pd = pdArr[i] ?? 0;
      const cost = costesPorCat[i] ?? 2;
      pdGastadosTotal += pd;
      if (cost > 0 && pd > 0) base += excelTrunc(pd / cost);
    }

    const customAttrRaw = !def.oficial ? (sheet.atributosSecundariasExtra?.[customIdx] ?? '').trim().toUpperCase() : '';
    const attrKey = (
      customAttrRaw && (STAT_KEYS as string[]).includes(customAttrRaw)
        ? customAttrRaw
        : def.caracteristica
    ) as StatKey;
    const bonoCarac = char.stats[attrKey]?.bonus ?? 0;
    const bonoCat = sumCategoryBonus(categorias, def.nombre);

    // Bono natural (PDs!W129:W184), hab. naturales (PDs!X129:X184) y bono de Novel (PDs!Y129:Y184)
    // Fórmula exacta v8.7.0 PDs!U129: =MIN(BonoCarac*(1+W)+10*Con.TodasMaterias+10*X, 100)
    const natCount = sheet.bonoNatSecundarias[def.nombre] ?? 0;
    const habNatCount = sheet.habNatSecundarias?.[def.nombre] ?? 0;
    const novelCount = sheet.bonoNovelSecundarias?.[def.nombre] ?? 0;
    bonosNaturalesUsados += natCount;
    const bonoNaturalNivel = natCount * bonoCarac;
    const bonoHabNatural = habNatCount * 10;
    const bonoNovel = novelCount * 10;
    const bonoCatConNovel = bonoCat + bonoNovel + bonoAprInnato;
    const bonoCaracTotal = Math.min(
      100,
      bonoCarac + bonoNaturalNivel + (hasConTodasMaterias ? 10 : 0) + bonoHabNatural,
    );

    // Bono Raíz Cultural (PDs!AF129:AF184)
    const specText = (sheet.especialidadesSecundarias[def.nombre] ?? '').trim();
    const rcSpec = rcObj?.bonosEspecializados?.[def.nombre];
    const bonoRaizCultural = rcSpec
      ? specText && normText(rcSpec.texto).includes(normText(specText))
        ? rcSpec.valor
        : 0
      : (rcObj?.bonos[def.nombre] ?? 0);
    const rcAppliedAsSpecial =
      sheet.general.aplicarRaicesCulturales === 'Como bono Especial' ? bonoRaizCultural : 0;
    const rcAppliedAsBase =
      sheet.general.aplicarRaicesCulturales === 'Como base (No oficial)' ? bonoRaizCultural : 0;

    const bonoEspecial = (sheet.bonoEspSecundarias[def.nombre] ?? 0) + rcAppliedAsSpecial;
    // PDs!AD129:AD184: ventajas (Sentidos agudos, Inmunidad psíquica, Habilidoso) + dones de Elan
    const bonoSentidos = getADBonus(def.nombre);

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
    // PDs!AA129: IF(AND(T<5, Tablas!G$310=0), -30, 0) + ... + IF(I="", 0, 40)
    const unskilledPen = baseConRC < 5 && !hasConTodasMaterias ? -30 : 0;
    const specBonus = specText ? 40 : 0;
    const skillModFisico = modFisicoSkills.has(def.nombre) ? modFisico : 0;

    // totalSinEquipo = exacto PDs!AA129:AA184 (incluye modATA y modFisico si aplica, excluye Principal!O)
    const totalSinEquipo =
      baseConRC +
      bonoCaracTotal +
      bonoCatConNovel +
      bonoEspecial +
      bonoSentidos +
      specBonus +
      unskilledPen +
      modATA +
      skillModFisico;
    // total = exacto Principal!Q22:Q77 (añade penalizador de armadura/yelmo Principal!O)
    const total = totalSinEquipo + penalizadorEquipo;

    const items = [
      { label: 'Base (PD invertidos)', value: base, source: `PDs!T${def.filaPDs}` },
      ...(rcAppliedAsBase !== 0
        ? [{ label: 'Raíz Cultural (base)', value: rcAppliedAsBase, source: 'Tabla_RaicesCulturales' }]
        : []),
      { label: `Bono ${attrKey}`, value: bonoCarac, source: `PDs!U${def.filaPDs}` },
      ...(hasConTodasMaterias ? [{ label: 'Con. de todas las materias', value: 10, source: 'Tablas!G310' }] : []),
      ...(bonoCat !== 0 ? [{ label: 'Categoría × Nivel', value: bonoCat, source: `PDs!V${def.filaPDs}` }] : []),
      ...(bonoAprInnato !== 0 ? [{ label: `Aprendizaje innato (+${aprPerLevel}/nv)`, value: bonoAprInnato, source: `Personalización!L13:P15` }] : []),
      ...(bonoNovel !== 0 ? [{ label: `Bono de Novel (${novelCount}×)`, value: bonoNovel, source: `PDs!Y${def.filaPDs}` }] : []),
      ...(bonoNaturalNivel !== 0
        ? [{ label: `Bono natural (${natCount}×)`, value: bonoNaturalNivel, source: `PDs!W${def.filaPDs}` }]
        : []),
      ...(bonoHabNatural !== 0
        ? [{ label: `Hab. natural (${habNatCount}×)`, value: bonoHabNatural, source: `PDs!X${def.filaPDs}` }]
        : []),
      ...(bonoEspecial !== 0 ? [{ label: 'Especial / RC', value: bonoEspecial, source: `PDs!Z${def.filaPDs}` }] : []),
      ...(bonoSentidos !== 0 ? [{ label: 'Ventaja / Elan (AD)', value: bonoSentidos, source: `PDs!AD${def.filaPDs}` }] : []),
      ...(specBonus !== 0 ? [{ label: `Especialidad (${specText})`, value: specBonus, source: `PDs!I${def.filaPDs}` }] : []),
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
      caracteristica: attrKey,
      especialidad: specText,
      costesPorCat,
      pdPorCat: pdArr,
      base: baseConRC,
      bonoCarac,
      bonoCat: bonoCatConNovel,
      bonoNaturalNivel: bonoNaturalNivel + bonoHabNatural,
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
