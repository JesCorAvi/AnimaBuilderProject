import coreTablesRaw from './core_tables.json';
import racesRaw from './races.json';
import categoriesRaw from './categories.json';
import secondarySkillsRaw from './secondary_skills.json';
import culturalRootsRaw from './cultural_roots.json';
import advantagesRaw from './advantages.json';
import equipmentRaw from './equipment.json';
import combatArtsRaw from './combat_arts.json';
import kiTechniquesRaw from './ki_techniques.json';
import magicRaw from './magic.json';
import metamagicRaw from './metamagic.json';
import sheeleRaw from './sheele.json';
import psychicRaw from './psychic.json';
import creaturesRaw from './creatures.json';
import elanRaw from './elan.json';
import prerequisitesRulesRaw from './prerequisites_rules.json';

import {
  AdvantagesSchema,
  CategoriesSchema,
  CombatArtsSchema,
  CoreTablesSchema,
  CreaturesSchema,
  CulturalRootsSchema,
  ElanSchema,
  EquipmentSchema,
  KiTechniquesSchema,
  MagicSchema,
  MetamagicSchema,
  PrerequisitesRulesSchema,
  PsychicSchema,
  RacesSchema,
  SecondarySkillsSchema,
  SheeleSchema,
  type AdvantagesData,
  type CategoriesData,
  type CombatArtsData,
  type CoreTables,
  type CreaturesData,
  type CulturalRootsData,
  type ElanData,
  type EquipmentData,
  type KiTechniquesData,
  type MagicData,
  type MetamagicNode,
  type PrerequisitesRulesData,
  type PsychicData,
  type Race,
  type SecondarySkillDef,
  type SheeleData,
} from './schemas';

export const CORE_TABLES: CoreTables = CoreTablesSchema.parse(coreTablesRaw);
export const RACES: Race[] = RacesSchema.parse(racesRaw);
export const CATEGORIES_DATA: CategoriesData = CategoriesSchema.parse(categoriesRaw);
export const SECONDARY_SKILLS: SecondarySkillDef[] = SecondarySkillsSchema.parse(secondarySkillsRaw);
export const CULTURAL_ROOTS: CulturalRootsData = CulturalRootsSchema.parse(culturalRootsRaw);
export const ADVANTAGES_DATA: AdvantagesData = AdvantagesSchema.parse(advantagesRaw);
export const EQUIPMENT_DATA: EquipmentData = EquipmentSchema.parse(equipmentRaw);
export const COMBAT_ARTS_DATA: CombatArtsData = CombatArtsSchema.parse(combatArtsRaw);
export const KI_TECHNIQUES_DATA: KiTechniquesData = KiTechniquesSchema.parse(kiTechniquesRaw);
export const MAGIC_DATA: MagicData = MagicSchema.parse(magicRaw);
export const METAMAGIC_NODES: MetamagicNode[] = MetamagicSchema.parse(metamagicRaw);
export const SHEELE_DATA: SheeleData = SheeleSchema.parse(sheeleRaw);
export const PSYCHIC_DATA: PsychicData = PsychicSchema.parse(psychicRaw);
export const CREATURES_DATA: CreaturesData = CreaturesSchema.parse(creaturesRaw);
export const ELAN_DATA: ElanData = ElanSchema.parse(elanRaw);
export const PREREQUISITES_RULES: PrerequisitesRulesData = PrerequisitesRulesSchema.parse(prerequisitesRulesRaw);

export * from './schemas';
