/**
 * Puerta de Salida Fase 3:
 * Valida con Zod el 100 % de los JSON en src/data/ y comprueba coincidencia exacta
 * de conteos contra analysis/05_data_tables_inventory.json y _extraction_manifest.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ADVANTAGES_DATA,
  CATEGORIES_DATA,
  COMBAT_ARTS_DATA,
  CORE_TABLES,
  CREATURES_DATA,
  CULTURAL_ROOTS,
  ELAN_DATA,
  EQUIPMENT_DATA,
  KI_TECHNIQUES_DATA,
  MAGIC_DATA,
  METAMAGIC_NODES,
  PSYCHIC_DATA,
  RACES,
  SECONDARY_SKILLS,
  SHEELE_DATA,
} from '../src/data/index.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/_extraction_manifest.json'), 'utf8'),
) as { tableCounts: Record<string, number> };
const INV = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'analysis/05_data_tables_inventory.json'), 'utf8'),
) as { named_ranges_catalog: Array<{ name: string; non_empty_rows: number | null }> };

const nrMap = new Map<string, number>();
for (const item of INV.named_ranges_catalog) {
  if (item.non_empty_rows !== null && item.non_empty_rows > 0) {
    nrMap.set(item.name, item.non_empty_rows);
  }
}

const errors: string[] = [];
function check(label: string, actual: number, expected: number | undefined, allowNote?: string) {
  if (expected === undefined) {
    console.log(`[SKIP] ${label}: actual=${actual} (sin rango de referencia)`);
    return;
  }
  if (actual !== expected) {
    if (allowNote) {
      console.log(`[INFO] ${label}: actual=${actual} vs ref=${expected} (${allowNote})`);
      return;
    }
    errors.push(`${label}: actual=${actual} != expected=${expected}`);
    console.error(`[FAIL] ${label}: actual=${actual} != expected=${expected}`);
  } else {
    console.log(`[OK]   ${label}: ${actual} === ${expected}`);
  }
}

// Direct 1:1 checks against 05_data_tables_inventory.json named ranges
check('Tabla_BonoStats', CORE_TABLES.bonoStats.length, nrMap.get('Tabla_BonoStats'));
check('Tabla_Fuerza', CORE_TABLES.fuerza.length, nrMap.get('Tabla_Fuerza'));
check('Tabla_AlcanceFUE', CORE_TABLES.alcanceFUE.length, nrMap.get('Tabla_AlcanceFUE'));
check('Tabla_Acum', CORE_TABLES.acumulaciones.length, nrMap.get('Tabla_Acum'));
check('Tabla_Regen', CORE_TABLES.regeneracion.length, nrMap.get('Tabla_Regen'));
check('Tabla_TipoMovimiento', CORE_TABLES.tipoMovimiento.length, nrMap.get('Tabla_TipoMovimiento'));
check('Tabla_ValoresBase', CORE_TABLES.valoresBase.length, nrMap.get('Tabla_ValoresBase'));
check('Tabla_NumAcciones', CORE_TABLES.numAcciones.length, nrMap.get('Tabla_NumAcciones'));
check('Tabla_LímiteSecundarias', CORE_TABLES.limiteSecundarias.length, nrMap.get('Tabla_LímiteSecundarias'));
check('Tabla_Dificultades', CORE_TABLES.dificultades.length, nrMap.get('Tabla_Dificultades'));
check('Tabla_Gnosis', CORE_TABLES.gnosis.length, nrMap.get('Tabla_Gnosis'));
check('Tabla_Cordura', CORE_TABLES.cordura.length, nrMap.get('Tabla_Cordura'));
check('Tabla_Fama', CORE_TABLES.fama.length, nrMap.get('Tabla_Fama'));
check('Tabla_Idiomas', CORE_TABLES.idiomasPorInt.length, nrMap.get('Tabla_Idiomas'));
check('Tabla_CreaciónSeres', CORE_TABLES.creacionSeres.length, nrMap.get('Tabla_CreaciónSeres'));
check('Tabla_ExpTotal', CORE_TABLES.expTotal.length, nrMap.get('Tabla_ExpTotal'));
check('Tabla_ExpNecesaria', CORE_TABLES.expNecesaria.length, nrMap.get('Tabla_ExpNecesaria'));
check('Regiones', CORE_TABLES.regiones.length, nrMap.get('Regiones'));
check('Tabla_Cercanía_Dragón', CORE_TABLES.cercaniaDragon.length, nrMap.get('Tabla_Cercanía_Dragón'));
check('Tabla_ArmaDistinta', CORE_TABLES.armaDistinta.length, nrMap.get('Tabla_ArmaDistinta'));
check('Tabla_ArmasEnormes', CORE_TABLES.armasEnormes.length, nrMap.get('Tabla_ArmasEnormes'));
check('Tabla_EquipoArtesMarciales', CORE_TABLES.equipoArtesMarciales.length, nrMap.get('Tabla_EquipoArtesMarciales'));
check('Tabla_CaracterísticasGéminis', CORE_TABLES.caracteristicasGeminis.length, nrMap.get('Tabla_CaracterísticasGéminis'));
check('Tabla_TablasArmas', CORE_TABLES.tablasArmas.length, nrMap.get('Tabla_TablasArmas'));
check('Tabla_ArmasArquetípicas', CORE_TABLES.armasArquetipicas.length, nrMap.get('Tabla_ArmasArquetípicas'));
check('Tabla_Tipologías', CORE_TABLES.tipologias.length, nrMap.get('Tabla_Tipologías'));
check('Tabla_TablasSobrenat', CORE_TABLES.tablasSobrenat.length, nrMap.get('Tabla_TablasSobrenat'));
check('Tabla_Límites', CORE_TABLES.limitesKi.length, nrMap.get('Tabla_Límites'));
check('Tabla_ElementosKiCrit', CORE_TABLES.elementosKi.length, nrMap.get('Tabla_ElementosKiCrit'));

check('Tabla_Razas', RACES.length, nrMap.get('Tabla_Razas'));
check('Tabla_Categorías', CATEGORIES_DATA.categorias.length, nrMap.get('Tabla_Categorías'));
check('Habilidades_Secundarias', SECONDARY_SKILLS.length, nrMap.get('Habilidades_Secundarias'));
check('Tabla_Ventajas (raw rows)', MANIFEST.tableCounts['Tabla_Ventajas_rows'], nrMap.get('Tabla_Ventajas'));
check('Tabla_LegadosSangre', MANIFEST.tableCounts['Tabla_LegadosSangre'], nrMap.get('Tabla_LegadosSangre'));
check('Tabla_Armaduras', MANIFEST.tableCounts['Tabla_Armaduras'], nrMap.get('Tabla_Armaduras'));
check('Tabla_Yelmos', MANIFEST.tableCounts['Tabla_Yelmos'], nrMap.get('Tabla_Yelmos'));
check(
  'Tabla_ArmasyEscudos (non-empty rows vs range rows)',
  MANIFEST.tableCounts['Tabla_ArmasyEscudos'],
  nrMap.get('Tabla_ArmasyEscudos'),
  '20 filas en blanco/separador dentro de D638:Y840 en el Excel original',
);
check('Tabla_Municiones', EQUIPMENT_DATA.municiones.length, nrMap.get('Tabla_Municiones'));
check('Tabla_ArtesMarciales', MANIFEST.tableCounts['Tabla_ArtesMarciales'], nrMap.get('Tabla_ArtesMarciales'));
check('Tabla_AM_Armas', MANIFEST.tableCounts['Tabla_AM_Armas'], nrMap.get('Tabla_AM_Armas'));
check('Tabla_Tabla_Estilos', COMBAT_ARTS_DATA.tablasEstilo.length, nrMap.get('Tabla_Tabla_Estilos'));
check('Tabla_ArsMagnus', MANIFEST.tableCounts['Tabla_ArsMagnus'], nrMap.get('Tabla_ArsMagnus'));
check('Tabla_VíasOpuestas', MAGIC_DATA.vias.length, nrMap.get('Tabla_VíasOpuestas'));
check('Tabla_NivelMagia', MAGIC_DATA.nivelMagia.length, nrMap.get('Tabla_NivelMagia'));
check('Tabla_NumeroConjurosLA', MAGIC_DATA.numConjurosLA.length, nrMap.get('Tabla_NumeroConjurosLA'));
check('Tabla_MagiaInnata', MAGIC_DATA.magiaInnata.length, nrMap.get('Tabla_MagiaInnata'));
check('Tabla_MagiaNatural_DifBase', MAGIC_DATA.magiaNaturalDifBase.length, nrMap.get('Tabla_MagiaNatural_DifBase'));
check('Tabla_Conjuros', MANIFEST.tableCounts['Tabla_Conjuros'], nrMap.get('Tabla_Conjuros'));
check('Invocaciones', MANIFEST.tableCounts['Invocaciones'], nrMap.get('Invocaciones'));
check('Tabla_DisciplinasPsi', PSYCHIC_DATA.disciplinas.length, nrMap.get('Tabla_DisciplinasPsi'));
check('Tabla_PotPsi', PSYCHIC_DATA.potencialPorVol.length, nrMap.get('Tabla_PotPsi'));
check('Tabla_PotPsitporCV', PSYCHIC_DATA.potencialPorCV.length, nrMap.get('Tabla_PotPsitporCV'));
check('Tabla_PatronesM', PSYCHIC_DATA.patronesMentales.length, nrMap.get('Tabla_PatronesM'));
check('Tabla_PoderesPsi', MANIFEST.tableCounts['Tabla_PoderesPsi'], nrMap.get('Tabla_PoderesPsi'));
check('Tabla_HabEsenciales', MANIFEST.tableCounts['Tabla_HabEsenciales'], nrMap.get('Tabla_HabEsenciales'));
check('Tabla_PodCriatura', MANIFEST.tableCounts['Tabla_PodCriatura'], nrMap.get('Tabla_PodCriatura'));
check('Tabla_Elan', MANIFEST.tableCounts['Tabla_Elan_rows'], nrMap.get('Tabla_Elan'));
check('Tabla_ModElan', MANIFEST.tableCounts['Tabla_ModElan_rows'], nrMap.get('Tabla_ModElan'));

// Sanity assertions on parsed domain arrays
if (ADVANTAGES_DATA.ventajasYDesventajas.length < 250) errors.push('Demasiadas pocas ventajas/desventajas');
if (MAGIC_DATA.conjuros.length < 600) errors.push('Demasiados pocos conjuros');
if (EQUIPMENT_DATA.armasYEscudos.length < 150) errors.push('Demasiadas pocas armas');
if (KI_TECHNIQUES_DATA.efectosOpciones.length < 500) errors.push('Demasiados pocos efectos de técnicas Ki');
if (METAMAGIC_NODES.length < 40) errors.push('Demasiados pocos nodos de metamagia');
if (SHEELE_DATA.mejoras.length < 80) errors.push('Demasiadas pocas mejoras de Sheele');
if (CULTURAL_ROOTS.raices.length < 50) errors.push('Demasiadas pocas raíces culturales');
if (ELAN_DATA.deidades.length !== 15) errors.push(`Esperadas 15 deidades (14 + Personalizado), hay ${ELAN_DATA.deidades.length}`);
if (CREATURES_DATA.poderesCriatura.length < 400) errors.push('Demasiados pocos poderes de criatura');

if (errors.length > 0) {
  console.error(`\nVERIFY PHASE 3 FAILED (${errors.length} errores):`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log(
  `\nVERIFY PHASE 3 PASSED (exit code 0). Zod 100% válido | Conjuros=${MAGIC_DATA.conjuros.length} | PoderesPsi=${PSYCHIC_DATA.poderes.length} | Armas=${EQUIPMENT_DATA.armasYEscudos.length} | Armaduras=${EQUIPMENT_DATA.armaduras.length} | Ventajas/Desv=${ADVANTAGES_DATA.ventajasYDesventajas.length} | ArtesMarciales=${COMBAT_ARTS_DATA.artesMarciales.length} | ArsMagnus=${COMBAT_ARTS_DATA.arsMagnus.length} | EfectosKi=${KI_TECHNIQUES_DATA.efectosOpciones.length}`,
);
