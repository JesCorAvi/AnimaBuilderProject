/**
 * Metadatos y utilidades puras para enlazar bloques dinámicos de `src/data/` y
 * `src/engine/statusEffects.ts` dentro de los artículos de la Wiki sin duplicar datos.
 */
import type { WikiCatalogEmbedType } from './schemas';

export interface CatalogEmbedMeta {
  type: WikiCatalogEmbedType;
  label: string;
  sourcePath: string;
}

export const CATALOG_EMBED_META: Record<WikiCatalogEmbedType, CatalogEmbedMeta> = {
  'status-effects': {
    type: 'status-effects',
    label: 'Estados alterados y penalizadores (Core Exxet Tabla 43)',
    sourcePath: 'src/engine/statusEffects.ts',
  },
  weapons: {
    type: 'weapons',
    label: 'Armas y escudos oficiales',
    sourcePath: 'src/data/equipment.json',
  },
  armors: {
    type: 'armors',
    label: 'Armaduras y yelmos oficiales',
    sourcePath: 'src/data/equipment.json',
  },
  'core-table': {
    type: 'core-table',
    label: 'Tabla base del motor v8.7.0',
    sourcePath: 'src/data/core_tables.json',
  },
  'secondary-skills': {
    type: 'secondary-skills',
    label: 'Habilidades secundarias',
    sourcePath: 'src/data/secondary_skills.json',
  },
  advantages: {
    type: 'advantages',
    label: 'Ventajas, desventajas y legados de sangre',
    sourcePath: 'src/data/advantages.json',
  },
  'blood-legacies': {
    type: 'blood-legacies',
    label: 'Legados de Sangre oficiales (Dominus Exxet)',
    sourcePath: 'src/data/advantages.json',
  },
  categories: {
    type: 'categories',
    label: 'Categorías y arquetipos oficiales (22)',
    sourcePath: 'src/data/categories.json',
  },
  races: {
    type: 'races',
    label: 'Razas y Nephilim oficiales (21)',
    sourcePath: 'src/data/races.json',
  },
  'cultural-roots': {
    type: 'cultural-roots',
    label: 'Raíces culturales oficiales (102)',
    sourcePath: 'src/data/cultural_roots.json',
  },
  'spells-by-via': {
    type: 'spells-by-via',
    label: 'Conjuros por vía',
    sourcePath: 'src/data/magic.json',
  },
  'magic-vias': {
    type: 'magic-vias',
    label: 'Vías y sub-vías de magia (Arcana Exxet)',
    sourcePath: 'src/data/magic.json',
  },
  'magic-invocations': {
    type: 'magic-invocations',
    label: 'Invocaciones oficiales (Arcanos, Grandes Bestias, Encarnaciones)',
    sourcePath: 'src/data/magic.json',
  },
  'magic-table': {
    type: 'magic-table',
    label: 'Tablas numéricas de magia (Core Exxet / Arcana Exxet)',
    sourcePath: 'src/data/magic.json',
  },
  'metamagic-nodes': {
    type: 'metamagic-nodes',
    label: 'Esferas del Arcana Shephirah (68 nodos)',
    sourcePath: 'src/data/metamagic.json',
  },
  'sheele-types': {
    type: 'sheele-types',
    label: 'Tipos, escala Zeón y mejoras de Sheele (Arcana Exxet)',
    sourcePath: 'src/data/sheele.json',
  },
  'ki-schools': {
    type: 'ki-schools',
    label: 'Escuelas y técnicas oficiales de Ki',
    sourcePath: 'src/data/preset_ki_techniques.json',
  },
  'ki-abilities': {
    type: 'ki-abilities',
    label: 'Habilidades del árbol del Ki (52) y del Némesis (19)',
    sourcePath: 'src/data/ki_techniques.json',
  },
  'ki-technique-effects': {
    type: 'ki-technique-effects',
    label: 'Efectos y desventajas para creación de Técnicas de Ki',
    sourcePath: 'src/data/ki_techniques.json',
  },
  'martial-arts': {
    type: 'martial-arts',
    label: 'Artes Marciales Básicas y Avanzadas (88 entradas)',
    sourcePath: 'src/data/combat_arts.json',
  },
  'ars-magnus': {
    type: 'ars-magnus',
    label: 'Ars Magnus y Armas Imposibles (57 entradas)',
    sourcePath: 'src/data/combat_arts.json',
  },
  'style-tables': {
    type: 'style-tables',
    label: 'Tablas de Estilo (22) y Tablas de Armas de AM (29)',
    sourcePath: 'src/data/combat_arts.json',
  },
  'psychic-powers': {
    type: 'psychic-powers',
    label: 'Poderes psíquicos por disciplina (125 entradas)',
    sourcePath: 'src/data/psychic.json',
  },
  'psychic-disciplines': {
    type: 'psychic-disciplines',
    label: 'Las 13 disciplinas psíquicas y sus modificadores',
    sourcePath: 'src/data/psychic.json',
  },
  'psychic-patterns': {
    type: 'psychic-patterns',
    label: 'Patrones mentales oficiales (Arcana Exxet pp. 100–102)',
    sourcePath: 'src/data/psychic.json',
  },
  'psychic-table': {
    type: 'psychic-table',
    label: 'Tablas numéricas de Potencial Psíquico (Core Exxet)',
    sourcePath: 'src/data/psychic.json',
  },
  'bestiary-group': {
    type: 'bestiary-group',
    label: 'Entradas del Bestiario oficial',
    sourcePath: 'src/data/bestiary/',
  },
  'elan-deities': {
    type: 'elan-deities',
    label: 'Deidades y sincronía de Elan',
    sourcePath: 'src/data/elan.json',
  },
};
