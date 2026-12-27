import type { ComputedCharacter } from '@/engine';

/**
 * Formatea la categoría y el nivel evitando repetir el nivel en personajes monocategoría:
 * - Monocategoría: "Guerrero Acróbata · Nv 3" (o "Guerrero · Nv 3 + 1" con bono de nivel)
 * - Multicategoría: "Guerrero 3 / Hechicero 2 · Nv 5"
 */
export function formatCategoryAndLevel(
  computed: ComputedCharacter,
  levelLabel: 'Nv' | 'Nivel' = 'Nv',
): string {
  const active = computed.dev.categorias.filter((c) => c.nombre);
  const catText =
    active.length === 1
      ? active[0].nombre
      : computed.resumen.categoriasTexto;
  return `${catText} · ${levelLabel} ${computed.resumen.nivelTexto}`;
}
