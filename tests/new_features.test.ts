import { describe, expect, it } from 'vitest';
import {
  addCoins,
  applyLevelUp,
  canAffordPurchase,
  computeCharacter,
  computeEncumbrance,
  computeItemUnitPriceMC,
  computeLiveSessionModifiers,
  copperToWallet,
  createBlankCharacter,
  creatureDraftToBestiary,
  deductCoins,
  evaluateCreatureDraft,
  formatCopperPrice,
  getQualityPriceMultiplier,
  previewLevelUp,
  STATUS_EFFECT_DEFS,
  walletToCopper,
} from '@/engine';
import { loadShopCatalog } from '@/data/shop';
import { CREATURES_DATA } from '@/data';

describe('Economía, monedas y carga (Core Exxet pp. 62, 70, 74)', () => {
  it('aplica equivalencias oficiales 1 MO = 100 MP = 1.000 MC', () => {
    expect(walletToCopper({ mo: 1, mp: 0, mc: 0 })).toBe(1000);
    expect(walletToCopper({ mo: 0, mp: 1, mc: 0 })).toBe(10);
    expect(walletToCopper({ mo: 2, mp: 35, mc: 4 })).toBe(2354);
    expect(copperToWallet(2354)).toEqual({ mo: 2, mp: 35, mc: 4 });
    expect(formatCopperPrice(1000)).toBe('1 MO');
    expect(formatCopperPrice(150)).toBe('15 MP');
    expect(formatCopperPrice(1025)).toBe('1 MO 2 MP 5 MC');
  });

  it('aplica multiplicadores de calidad oficiales', () => {
    expect(getQualityPriceMultiplier(-5)).toBe(0.5);
    expect(getQualityPriceMultiplier(0)).toBe(1);
    expect(getQualityPriceMultiplier(5)).toBe(20);
    expect(getQualityPriceMultiplier(10)).toBe(200);
    expect(computeItemUnitPriceMC(100, 5)).toBe(2000);
    expect(computeItemUnitPriceMC(100, -5)).toBe(50);
  });

  it('descuenta y añade cambio exacto y rechaza fondos insuficientes', () => {
    const start = { mo: 1, mp: 0, mc: 0 };
    expect(canAffordPurchase(start, 250)).toBe(true);
    const res = deductCoins(start, 250);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.wallet).toEqual({ mo: 0, mp: 75, mc: 0 });
      expect(addCoins(res.wallet, 250)).toEqual({ mo: 1, mp: 0, mc: 0 });
    }
    const fail = deductCoins(start, 1500);
    expect(fail.ok).toBe(false);
    if (!fail.ok) expect(fail.missingMC).toBe(500);
  });

  it('calcula sobrepeso y exceso de carga según Tabla 26', () => {
    const inv = [{ id: '1', nombre: 'Yunque', cantidad: 1, peso: 45, calidad: '', ubicacion: 'Mochila', notas: '' }];
    expect(computeEncumbrance([], 40, 120).status).toBe('normal');
    const over = computeEncumbrance(inv, 40, 120);
    expect(over.status).toBe('sobrepeso');
    expect(over.movimientoDelta).toBe(-2);

    const heavy = [{ id: '2', nombre: 'Roca', cantidad: 1, peso: 150, calidad: '', ubicacion: 'Mochila', notas: '' }];
    const exc = computeEncumbrance(heavy, 40, 120);
    expect(exc.status).toBe('exceso');
    expect(exc.movimientoDelta).toBe(-5);
  });

  it('carga y valida con Zod el catálogo completo de la Tienda', async () => {
    const catalog = await loadShopCatalog();
    expect(catalog.length).toBeGreaterThanOrEqual(350);
    expect(catalog.every((i) => i.precioMC > 0)).toBe(true);
    expect(new Set(catalog.map((i) => i.categoria)).size).toBeGreaterThanOrEqual(10);
  });
});

describe('Estados alterados en vivo (Core Exxet Tabla 43)', () => {
  it('aplica modificadores de estados y penalizador global sin alterar computeCharacter()', () => {
    expect(STATUS_EFFECT_DEFS.length).toBe(13);
    const base = createBlankCharacter();
    const sheet = {
      ...base,
      partida: {
        ...base.partida,
        estadosActivos: ['dolor', 'derribado', 'sangrado'],
        penalizadorGlobal: -10,
        sangradoPorAsalto: 5,
      },
    };
    const comp = computeCharacter(sheet);
    const live = computeLiveSessionModifiers(sheet, comp);
    expect(live.ataqueDelta).toBe(-40 - 30 - 10);
    expect(live.paradaDelta).toBe(-40 - 30 - 10);
    expect(live.turnoDelta).toBe(-10);
    expect(live.bleedPerRound).toBe(5);
    expect(live.proyeccionDelta).toBe(-40 - 10);
  });

  it('marca impideAccionesActivas en Parálisis completa y Sorpresa', () => {
    const base = createBlankCharacter();
    const sheet = {
      ...base,
      partida: { ...base.partida, estadosActivos: ['paralisis_completa'] },
    };
    const live = computeLiveSessionModifiers(sheet, computeCharacter(sheet));
    expect(live.impideAccionesActivas).toBe(true);
    expect(live.turnoDelta).toBe(-100);
  });
});

describe('Subida de nivel guiada (Core Exxet Tabla 6)', () => {
  it('calcula diff antes/después y otorga +1 a característica en niveles pares', () => {
    const base = createBlankCharacter();
    base.categorias = [{ nombre: 'Guerrero', nivel: 1 }];
    const prev = previewLevelUp(base, { categoryName: 'Guerrero', statBonusKey: 'FUE' });
    expect(prev.prevLevel).toBe(1);
    expect(prev.nextLevel).toBe(2);
    expect(prev.grantsStatPoint).toBe(true);
    expect(prev.pdGained).toBe(100);
    expect(prev.presenciaAfter - prev.presenciaBefore).toBe(5);
    expect(prev.nextSheet.bonosCaractNivel.FUE).toBe(1);

    const odd = previewLevelUp(prev.nextSheet, { categoryName: 'Acróbata', statBonusKey: 'AGI' });
    expect(odd.nextLevel).toBe(3);
    expect(odd.isCategoryChange).toBe(true);
    expect(odd.grantsStatPoint).toBe(false);
    expect(odd.nextSheet.bonosCaractNivel.AGI ?? 0).toBe(0);

    const direct = applyLevelUp(base, { categoryName: 'Guerrero', statBonusKey: 'DES' });
    expect(direct.bonosCaractNivel.DES).toBe(1);
  });
});

describe('Constructor de seres e invocaciones (Tabla 85)', () => {
  it('evalúa Tabla 85, presupuesto PD y detecta violaciones de Gnosis', () => {
    const highGnosisEss = CREATURES_DATA.habilidadesEsenciales.find((h) => h.gnosis >= 30);
    expect(highGnosisEss).toBeTruthy();

    const draft = {
      nombre: 'Gólem de prueba',
      subtitulo: 'Constructo',
      tipoCriatura: 'Entre mundos' as const,
      gnosis: 15,
      nivel: 3,
      categoria: 'Guerrero',
      tamanoMod: 0,
      usarAcumulacion: false,
      pvMultiplos: 2,
      pdEnPVAcum: 0,
      stats: { AGI: 6, DES: 6, CON: 11, FUE: 9, INT: 5, PER: 6, POD: 7, VOL: 6 },
      ha: 120,
      hd: 90,
      hdTipo: 'HE' as const,
      danoTexto: '',
      taExtra: 2,
      esenciales: highGnosisEss ? [highGnosisEss.nombre] : [],
      poderes: [],
      descripcion: 'Un constructo de piedra.',
      modusOperandi: 'Protege la entrada.',
    };

    const ev = evaluateCreatureDraft(draft);
    expect(ev.tamanoValor).toBe(20);
    expect(ev.pdPresupuesto).toBe(800);
    expect(ev.gnosisViolations.length).toBeGreaterThanOrEqual(1);
    expect(ev.statLimitWarnings.some((w) => w.includes('CON 11'))).toBe(true);

    const { entry, lore } = creatureDraftToBestiary(draft);
    expect(entry.nombre).toBe('Gólem de prueba');
    expect(entry.nivel).toBe(3);
    expect(lore?.descripcion).toContain('piedra');
  });
});
