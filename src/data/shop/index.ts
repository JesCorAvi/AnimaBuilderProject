/**
 * Carga diferida del catálogo de precios y pesos de la Tienda (Core Exxet pp. 71–74 + equipment.json).
 */
import type { ShopItem } from '@/engine/economy';
import { z } from 'zod';

const ShopItemSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  categoria: z.string(),
  precioTexto: z.string(),
  precioMC: z.number().int().min(0),
  peso: z.number().min(0),
  disponibilidad: z.enum(['C', 'B', 'A']),
  estimado: z.boolean(),
  tipoRef: z.enum(['objeto', 'arma', 'escudo', 'armadura', 'yelmo', 'municion']),
  refNombre: z.string().optional(),
  resumen: z.string().optional(),
});

const ShopCatalogSchema = z.array(ShopItemSchema);

let cache: ShopItem[] | null = null;
let promise: Promise<ShopItem[]> | null = null;

export async function loadShopCatalog(): Promise<ShopItem[]> {
  if (cache) return cache;
  if (!promise) {
    promise = import('../shop_catalog.json')
      .then((m) => {
        const parsed = ShopCatalogSchema.parse(m.default);
        cache = parsed;
        return parsed;
      })
      .catch((err) => {
        promise = null;
        throw err;
      });
  }
  return promise;
}
