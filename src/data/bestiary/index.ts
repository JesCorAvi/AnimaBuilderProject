/**
 * Carga diferida por sección de los 8 catálogos JSON del Bestiario oficial
 * para no penalizar el bundle inicial de la aplicación.
 */
import { BestiaryEntrySchema, type BestiaryEntry, type BestiarySectionId } from '@/engine/bestiary';
import { z } from 'zod';

const BestiaryArraySchema = z.array(BestiaryEntrySchema);
const cache = new Map<BestiarySectionId, BestiaryEntry[]>();

async function importSectionRaw(section: BestiarySectionId): Promise<unknown> {
  switch (section) {
    case 'seres_core':
      return (await import('./seres_core.json')).default;
    case 'seres_lqc':
      return (await import('./seres_lqc.json')).default;
    case 'seres_web':
      return (await import('./seres_web.json')).default;
    case 'seres_extra':
      return (await import('./seres_extra.json')).default;
    case 'arquetipos_core':
      return (await import('./arquetipos_core.json')).default;
    case 'arquetipos_gaia1':
      return (await import('./arquetipos_gaia1.json')).default;
    case 'arquetipos_gaia2':
      return (await import('./arquetipos_gaia2.json')).default;
    case 'animales':
      return (await import('./animales.json')).default;
  }
}

export async function loadBestiarySection(section: BestiarySectionId): Promise<BestiaryEntry[]> {
  const cached = cache.get(section);
  if (cached) return cached;
  const raw = await importSectionRaw(section);
  const parsed = BestiaryArraySchema.parse(raw);
  cache.set(section, parsed);
  return parsed;
}
