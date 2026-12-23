/**
 * Agrupación oficial de Habilidades Secundarias fiel a los apartados de
 * `Principal` y `PDs` en Ficha Anima v8.7.0.xlsm.
 */
export const SECONDARY_GROUP_ORDER = [
  'Atléticas',
  'Sociales',
  'Perceptivas',
  'Intelectuales',
  'Vigor',
  'Subterfugio',
  'Creativas',
  'Extra',
] as const;

export type SecondaryGroupName = (typeof SECONDARY_GROUP_ORDER)[number];

export function normalizeSecondaryGroup(raw?: string): SecondaryGroupName {
  const g = (raw ?? '').trim().toLowerCase();
  if (g.startsWith('atl')) return 'Atléticas';
  if (g.startsWith('soc')) return 'Sociales';
  if (g.startsWith('perc')) return 'Perceptivas'; // Normaliza "Perc." (Advertir) → "Perceptivas"
  if (g.startsWith('int')) return 'Intelectuales';
  if (g.startsWith('vig')) return 'Vigor';
  if (g.startsWith('sub')) return 'Subterfugio';
  if (g.startsWith('cre')) return 'Creativas';
  return 'Extra';
}

export function groupSecondarySkills<T extends { grupo?: string; orden?: number }>(
  skills: T[],
): Array<{ group: SecondaryGroupName; items: T[] }> {
  const map = new Map<SecondaryGroupName, T[]>();
  for (const name of SECONDARY_GROUP_ORDER) map.set(name, []);
  for (const sk of skills) {
    const grp = normalizeSecondaryGroup(sk.grupo);
    map.get(grp)!.push(sk);
  }
  return SECONDARY_GROUP_ORDER
    .map((group) => ({ group, items: map.get(group)! }))
    .filter((entry) => entry.items.length > 0);
}
