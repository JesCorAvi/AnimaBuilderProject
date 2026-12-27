/**
 * Motor puro de economía, monedas y capacidad de carga según Core Exxet:
 * - Monedas (pág. 70): 1 MP = 10 MC · 1 MO = 100 MP = 1.000 MC
 * - Carga / Sobrepeso (pág. 62, Tabla 26):
 *   - ≤ pesoNatural: sin penalizador
 *   - pesoNatural < peso ≤ cargaMaxima: -2 Tipo de movimiento, -1 Cansancio / 30 min
 *   - > cargaMaxima: -5 Tipo de movimiento, -1 Cansancio / asalto
 * - Calidad (pág. 74): -5 -> ×0,5 · +0 -> ×1 · +5 -> ×20 · +10 -> ×200 · +15 -> ×2.000 · +20 -> ×20.000
 */
import type { InventoryItem } from './types';

export const MC_PER_MP = 10;
export const MC_PER_MO = 1000;

export interface Wallet {
  mo: number;
  mp: number;
  mc: number;
}

export interface ShopItem {
  id: string;
  nombre: string;
  categoria: string;
  precioTexto: string;
  precioMC: number;
  peso: number;
  disponibilidad: 'C' | 'B' | 'A';
  estimado: boolean;
  tipoRef: 'objeto' | 'arma' | 'escudo' | 'armadura' | 'yelmo' | 'municion';
  refNombre?: string;
  resumen?: string;
}

export function walletToCopper(w: Wallet): number {
  const mo = Math.max(0, Math.floor(Number(w.mo) || 0));
  const mp = Math.max(0, Math.floor(Number(w.mp) || 0));
  const mc = Math.max(0, Math.floor(Number(w.mc) || 0));
  return mo * MC_PER_MO + mp * MC_PER_MP + mc;
}

export function copperToWallet(totalMC: number): Wallet {
  const safe = Math.max(0, Math.round(totalMC));
  const mo = Math.floor(safe / MC_PER_MO);
  const remAfterMo = safe - mo * MC_PER_MO;
  const mp = Math.floor(remAfterMo / MC_PER_MP);
  const mc = remAfterMo - mp * MC_PER_MP;
  return { mo, mp, mc };
}

export function formatCopperPrice(totalMC: number): string {
  const safe = Math.max(0, Math.round(totalMC));
  if (safe === 0) return '0 MC';
  if (safe % MC_PER_MO === 0) {
    return `${(safe / MC_PER_MO).toLocaleString('es-ES')} MO`;
  }
  if (safe >= MC_PER_MO) {
    const w = copperToWallet(safe);
    const parts: string[] = [];
    if (w.mo > 0) parts.push(`${w.mo.toLocaleString('es-ES')} MO`);
    if (w.mp > 0) parts.push(`${w.mp} MP`);
    if (w.mc > 0) parts.push(`${w.mc} MC`);
    return parts.join(' ');
  }
  if (safe % MC_PER_MP === 0) {
    return `${safe / MC_PER_MP} MP`;
  }
  return `${safe} MC`;
}

export function getQualityPriceMultiplier(quality: number): number {
  if (quality <= -5) return 0.5;
  if (quality === 0) return 1;
  if (quality === 5) return 20;
  if (quality === 10) return 200;
  if (quality === 15) return 2000;
  if (quality >= 20) return 20000;
  return 1;
}

export function computeItemUnitPriceMC(baseMC: number, quality = 0): number {
  if (baseMC <= 0) return 0;
  return Math.max(1, Math.round(baseMC * getQualityPriceMultiplier(quality)));
}

export function canAffordPurchase(wallet: Wallet, costMC: number): boolean {
  return walletToCopper(wallet) >= Math.max(0, Math.round(costMC));
}

export function deductCoins(wallet: Wallet, costMC: number): { ok: true; wallet: Wallet } | { ok: false; missingMC: number } {
  const current = walletToCopper(wallet);
  const cost = Math.max(0, Math.round(costMC));
  if (current < cost) {
    return { ok: false, missingMC: cost - current };
  }
  return { ok: true, wallet: copperToWallet(current - cost) };
}

export function addCoins(wallet: Wallet, addMC: number): Wallet {
  return copperToWallet(walletToCopper(wallet) + Math.max(0, Math.round(addMC)));
}

export interface EncumbranceResult {
  totalWeight: number;
  pesoNatural: number;
  cargaMaxima: number;
  status: 'normal' | 'sobrepeso' | 'exceso';
  movimientoDelta: number;
  cansancioNota: string;
  note: string;
}

export function computeEncumbrance(
  inventario: InventoryItem[],
  pesoNatural: number,
  cargaMaxima: number,
): EncumbranceResult {
  const totalWeight = inventario.reduce(
    (acc, it) => acc + Math.max(0, Number(it.peso) || 0) * Math.max(0, Number(it.cantidad) || 0),
    0,
  );
  const nat = Math.max(0, pesoNatural);
  const max = Math.max(nat, cargaMaxima);

  if (totalWeight > max) {
    return {
      totalWeight,
      pesoNatural: nat,
      cargaMaxima: max,
      status: 'exceso',
      movimientoDelta: -5,
      cansancioNota: '-1 Cansancio por asalto',
      note: `Exceso de carga máxima (${totalWeight.toFixed(1)} / ${max} kg): -5 al Tipo de movimiento y -1 Cansancio por asalto.`,
    };
  }
  if (totalWeight > nat) {
    return {
      totalWeight,
      pesoNatural: nat,
      cargaMaxima: max,
      status: 'sobrepeso',
      movimientoDelta: -2,
      cansancioNota: '-1 Cansancio cada 30 min',
      note: `Sobrepeso (${totalWeight.toFixed(1)} / ${nat} kg): -2 al Tipo de movimiento y -1 Cansancio cada 30 min de viaje.`,
    };
  }
  return {
    totalWeight,
    pesoNatural: nat,
    cargaMaxima: max,
    status: 'normal',
    movimientoDelta: 0,
    cansancioNota: '',
    note: `Carga ligera (${totalWeight.toFixed(1)} / ${nat} kg): sin penalizadores.`,
  };
}
