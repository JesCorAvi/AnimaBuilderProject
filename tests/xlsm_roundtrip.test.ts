/**
 * Fase B — Prueba Round-Trip integral con las 3 fichas reales de ./referencia/
 * usando EXACTAMENTE el mismo importador client-side `importAnimaXlsm()` del navegador.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DAMAGE_TYPE_KEYS } from '@/engine';
import { importAnimaXlsm } from '@/importers/xlsmImporter';

const REF_DIR = path.resolve(import.meta.dirname, '../referencia');

const REAL_SHEETS = [
  {
    file: 'Drago 2.xlsm',
    expectedName: 'Drago Zekros',
    // Diferencias explicadas explícitamente por advertencias de importación (no bugs silenciosos):
    // - Tactica: Tablas!O303/X303 (Apto + Aprendizaje innato asignados en hoja oculta)
    // - Mitos de Moth: PDs!H180 característica personalizada INT
    // - ki.cmUsado: Ki!Q27 guardado como texto '10' + técnica 'Decreto carmesi' (20 CM)
    allowedSkillDiffs: new Set(['Tactica', 'Mitos de Moth']),
    allowKiCmDiff: true,
    expectedMinWarnings: 4,
  },
  {
    file: 'Ficha Emma 6 - tecnicista.xlsm',
    expectedName: 'Emma Fiore',
    // - Ocultismo: Tablas!X307 (Aprendizaje innato +10/nv)
    // - ki.cmUsado: 3 técnicas en 'Creación de Técnicas' (20+60+50 = 130 CM)
    allowedSkillDiffs: new Set(['Ocultismo']),
    allowKiCmDiff: true,
    expectedMinWarnings: 3,
  },
  {
    file: 'Ficha Ryden 5.xlsm',
    expectedName: 'Ryden',
    allowedSkillDiffs: new Set<string>(),
    allowKiCmDiff: false,
    expectedMinWarnings: 0,
  },
];

function assertNoBrokenNumbers(obj: unknown, trail = 'root'): void {
  if (typeof obj === 'number') {
    expect(Number.isNaN(obj), `NaN en ${trail}`).toBe(false);
    expect(Number.isFinite(obj), `Infinity en ${trail}`).toBe(true);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => assertNoBrokenNumbers(v, `${trail}[${i}]`));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'breakdown' || k === 'warnings') continue;
      assertNoBrokenNumbers(v, `${trail}.${k}`);
    }
  }
}

describe('Round-Trip Importador Client-Side .xlsm (Fichas reales ./referencia/)', () => {
  for (const entry of REAL_SHEETS) {
    it(`importa y recalcula con fidelidad ${entry.file}`, () => {
      const bytes = fs.readFileSync(path.join(REF_DIR, entry.file));
      const res = importAnimaXlsm(bytes);

      expect(res.sheet.general.nombre.trim()).toBe(entry.expectedName);
      expect(res.totalChecks).toBeGreaterThanOrEqual(24);
      expect(res.warnings.length).toBeGreaterThanOrEqual(entry.expectedMinWarnings);

      // 0 discrepancias en los 24 checks base (Nivel, PDs, PV, Reg, Cansancio, Tam, Mov, Pres, 8 Stats, 5 Res, HA/HP/HE comprado)
      const mismatches = res.checks.filter((c) => !c.match);
      expect(
        mismatches,
        `Discrepancias base en ${entry.file}: ${JSON.stringify(mismatches)}`,
      ).toHaveLength(0);

      // TA Cuerpo y Cabeza por los 7 tipos de daño (FIL..ENE)
      DAMAGE_TYPE_KEYS.forEach((dt, idx) => {
        const expC = res.cached.combate.taCuerpo[idx];
        const expH = res.cached.combate.taCabeza[idx];
        if (expC !== undefined && Number.isFinite(expC)) {
          expect(res.computed.combat.taCuerpo[dt], `${entry.file} taCuerpo.${dt}`).toBe(expC);
        }
        if (expH !== undefined && Number.isFinite(expH)) {
          expect(res.computed.combat.taCabeza[dt], `${entry.file} taCabeza.${dt}`).toBe(expH);
        }
      });

      // Habilidades Primarias totales
      for (const [k, v] of Object.entries(res.cached.primarias)) {
        if (v.total !== null) {
          expect(res.computed.dev.primarias[k]?.total, `${entry.file} prim.${k}`).toBe(v.total);
        }
      }

      // 56 Habilidades Secundarias (PDs!AA === totalSinEquipo)
      expect(res.computed.secondary.skills).toHaveLength(56);
      const secDiffs: Array<{ nombre: string; excel: number; app: number }> = [];
      res.cached.secundarias.forEach((s, idx) => {
        const skill = res.computed.secondary.skills[idx];
        if (s.total !== null && skill && s.total !== skill.totalSinEquipo) {
          if (!entry.allowedSkillDiffs.has(skill.nombre)) {
            secDiffs.push({ nombre: skill.nombre, excel: s.total, app: skill.totalSinEquipo });
          }
        }
      });
      expect(
        secDiffs,
        `Discrepancias no documentadas en secundarias de ${entry.file}: ${JSON.stringify(secDiffs)}`,
      ).toHaveLength(0);

      // Ki / Místicos / Psíquicos
      if (res.cached.ki.cmTotal !== null) {
        expect(res.computed.ki.cmTotal, `${entry.file} ki.cmTotal`).toBe(res.cached.ki.cmTotal);
      }
      if (res.cached.ki.kiFinal !== null) {
        expect(res.computed.ki.kiTotal, `${entry.file} ki.kiTotal`).toBe(res.cached.ki.kiFinal);
      }
      if (res.cached.ki.acumTotal !== null) {
        expect(res.computed.ki.acumTotal, `${entry.file} ki.acumTotal`).toBe(res.cached.ki.acumTotal);
      }
      if (!entry.allowKiCmDiff && res.cached.ki.cmUsado !== null) {
        expect(res.computed.ki.cmUsado, `${entry.file} ki.cmUsado`).toBe(res.cached.ki.cmUsado);
      }
      if (res.cached.misticos.zeonMax !== null) {
        expect(res.computed.magic.zeonMax, `${entry.file} magic.zeonMax`).toBe(res.cached.misticos.zeonMax);
      }
      if (res.cached.misticos.regZeonFinal !== null) {
        expect(res.computed.magic.regZeonFinal, `${entry.file} magic.regZeonFinal`).toBe(res.cached.misticos.regZeonFinal);
      }
      if (res.cached.misticos.actFinal !== null) {
        expect(res.computed.magic.actFinal, `${entry.file} magic.actFinal`).toBe(res.cached.misticos.actFinal);
      }
      if (res.cached.misticos.nivelMagiaMax !== null) {
        expect(res.computed.magic.nivelMagiaMax, `${entry.file} magic.nivelMagiaMax`).toBe(res.cached.misticos.nivelMagiaMax);
      }
      if (res.cached.psiquicos.cvFinal !== null) {
        expect(res.computed.psychic.cvFinal, `${entry.file} psychic.cvFinal`).toBe(res.cached.psiquicos.cvFinal);
      }
      if (res.cached.psiquicos.potencialPsi !== null) {
        expect(res.computed.psychic.potencialPsi, `${entry.file} psychic.potencialPsi`).toBe(res.cached.psiquicos.potencialPsi);
      }

      // Cero NaN / Infinity en todo el objeto calculado
      assertNoBrokenNumbers(res.computed.char, `${entry.file}.char`);
      assertNoBrokenNumbers(res.computed.dev, `${entry.file}.dev`);
      assertNoBrokenNumbers(res.computed.combat, `${entry.file}.combat`);
      assertNoBrokenNumbers(res.computed.ki, `${entry.file}.ki`);
      assertNoBrokenNumbers(res.computed.magic, `${entry.file}.magic`);
      assertNoBrokenNumbers(res.computed.psychic, `${entry.file}.psychic`);
      assertNoBrokenNumbers(res.computed.sheele, `${entry.file}.sheele`);

      if (entry.file.includes('Drago')) {
        expect(res.sheet.combate.armas.length).toBeGreaterThanOrEqual(1);
        expect(res.sheet.ki.habilidadesActivas.length).toBeGreaterThanOrEqual(4);
        expect(res.sheet.combate.tablasEstilo).toHaveLength(1);
      }
      if (entry.file.includes('Emma')) {
        expect(res.sheet.misticos.vias.length).toBeGreaterThanOrEqual(1);
        expect(res.sheet.ki.nemesisActivas.length).toBeGreaterThanOrEqual(7); // Uso del Némesis + 6 habilidades
      }
      if (entry.file.includes('Ryden')) {
        expect(res.sheet.combate.armas.length).toBeGreaterThanOrEqual(1);
        expect(res.sheet.combate.yelmo).toBe('Coronilla');
        expect(res.sheet.combate.arsMagnus).toEqual(['Técnica característica']);
        expect(res.computed.ki.cmUsado).toBe(30);
      }
    });
  }
});
