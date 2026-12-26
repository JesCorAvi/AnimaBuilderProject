import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BESTIARY_SECTIONS,
  BestiaryEntrySchema,
  BestiaryLoreMapSchema,
  buildBestiaryCharacterSheet,
  computeCharacter,
  CREATURE_GROUPS,
  getCreatureGroupId,
  type BestiaryEntry,
  type BestiarySectionId,
} from '@/engine';
import { exportAnimaXlsmWithReport } from '@/exporters/xlsmExporter';

const BESTIARY_DIR = path.resolve(__dirname, '../src/data/bestiary');
const TEMPLATE_PATH = path.resolve(__dirname, '../referencia/Ficha Anima v8.7.0.xlsm');

function loadAll(): Record<BestiarySectionId, BestiaryEntry[]> {
  const map = {} as Record<BestiarySectionId, BestiaryEntry[]>;
  for (const sec of BESTIARY_SECTIONS) {
    const raw = JSON.parse(fs.readFileSync(path.join(BESTIARY_DIR, `${sec.id}.json`), 'utf-8'));
    map[sec.id] = (raw as unknown[]).map((item) => BestiaryEntrySchema.parse(item));
  }
  return map;
}

describe('Bestiario oficial — esquema, cobertura y calibración exacta', () => {
  const bySection = loadAll();
  const allEntries = Object.values(bySection).flat();

  it('valida las 8 secciones y los conteos exactos (364 fichas totales)', () => {
    for (const sec of BESTIARY_SECTIONS) {
      expect(bySection[sec.id].length, `Sección ${sec.id}`).toBe(sec.expectedCount);
    }
    expect(allEntries.length).toBe(364);
    const ids = new Set(allEntries.map((e) => e.id));
    expect(ids.size).toBe(allEntries.length);

    // 166/166 criaturas clasificadas explícitamente por tipo temático
    const creatures = [
      ...bySection.seres_core,
      ...bySection.seres_lqc,
      ...bySection.seres_web,
      ...bySection.seres_extra,
    ];
    expect(creatures.length).toBe(166);
    const unmapped = creatures.filter((e) => getCreatureGroupId(e) === null).map((e) => e.nombre);
    expect(unmapped, `Criaturas sin grupo temático: ${unmapped.join(', ')}`).toEqual([]);
    for (const grp of CREATURE_GROUPS) {
      const cnt = creatures.filter((e) => getCreatureGroupId(e) === grp.id).length;
      expect(cnt, `Grupo ${grp.id}`).toBe(grp.expectedCount);
    }
  });

  it('incluye todas las criaturas, arquetipos y animales solicitados clave', () => {
    const has = (sec: BestiarySectionId, nameSub: string) =>
      bySection[sec].some((e) => e.nombre.toLowerCase().includes(nameSub.toLowerCase()));

    expect(has('seres_core', 'Luminaria')).toBe(true);
    expect(has('seres_core', 'Silfo')).toBe(true);
    expect(has('seres_core', 'Dragón (Antiguo)')).toBe(true);
    expect(has('seres_core', 'Filisnogos')).toBe(true);
    expect(has('seres_lqc', 'Agni')).toBe(true);
    expect(has('seres_lqc', 'Armadura Animada')).toBe(true);
    expect(has('seres_lqc', 'La Sombra de Omega')).toBe(true);
    expect(has('seres_lqc', 'Omega (El Señor del Infinito)')).toBe(true);
    expect(has('seres_lqc', 'Lucifer')).toBe(true);
    expect(has('seres_lqc', 'Orbe del Infinito')).toBe(true);
    expect(has('seres_lqc', 'Sierpe (Mayor)')).toBe(true);
    expect(has('seres_web', 'Goul')).toBe(true);
    expect(has('seres_web', 'Karridor')).toBe(true);
    expect(has('seres_web', 'Harekawa')).toBe(true);
    expect(has('seres_web', 'Gandalfhon')).toBe(true);
    expect(has('seres_extra', 'Ophanim')).toBe(true);
    expect(has('seres_extra', 'Noth Potestas')).toBe(true);
    expect(has('seres_extra', 'Prototipo de Nascal')).toBe(true);
    expect(has('seres_extra', 'Stribog (Elemental de Hielo)')).toBe(true);
    expect(has('seres_extra', 'Avatar de Baal')).toBe(true);
    expect(has('seres_extra', 'Ergo Mundus, El Monstruo Definitivo')).toBe(true);
    expect(has('seres_extra', 'Araña de Tierra')).toBe(true);
    expect(has('seres_extra', 'Colosal')).toBe(true);
    expect(has('seres_extra', 'Portador Abisal')).toBe(true);
    expect(has('seres_extra', 'Praefectus Claudia Dalca')).toBe(true);
    expect(has('arquetipos_core', 'Bandido')).toBe(true);
    expect(has('arquetipos_core', 'Samurai')).toBe(true);
    expect(has('arquetipos_core', 'Maestro shinobi')).toBe(true);
    expect(has('arquetipos_gaia1', 'Soldado samurái')).toBe(true);
    expect(has('arquetipos_gaia1', 'Noble')).toBe(true);
    expect(has('arquetipos_gaia2', 'Agente Básico de Equilibrium')).toBe(true);
    expect(has('arquetipos_gaia2', 'Nómada de los Hielos')).toBe(true);
    expect(has('animales', 'Caballo de Guerra')).toBe(true);
    expect(has('animales', 'Mono')).toBe(true);
    expect(has('animales', 'Tiranosaurio')).toBe(true);
    expect(has('animales', 'Avestruz Roja')).toBe(true);
    expect(has('animales', 'Gorila Gigante Alejandrino')).toBe(true);

    // Regresión anti-fallback: verificar categorías y niveles reales en entradas compactas
    const checkMeta = (sec: BestiarySectionId, name: string, cat: string, nivel: number) => {
      const e = bySection[sec].find((x) => x.nombre === name);
      expect(e, name).toBeTruthy();
      expect(e!.categoria, `${name}.categoria`).toBe(cat);
      expect(e!.nivel, `${name}.nivel`).toBe(nivel);
    };
    checkMeta('arquetipos_core', 'Samurai', 'Guerrero Acróbata', 3);
    checkMeta('arquetipos_core', 'Bandido', 'Novel', 1);
    checkMeta('arquetipos_core', 'Maestro shinobi', 'Sombra', 5);
    checkMeta('arquetipos_core', 'Archimago', 'Hechicero', 8);
    checkMeta('arquetipos_gaia1', 'Soldado samurái', 'Guerrero Acróbata', 2);
    checkMeta('arquetipos_gaia1', 'Onmyoji imperial', 'Hechicero', 3);
    checkMeta('arquetipos_gaia1', 'Noble', 'Novel', 2);
    checkMeta('arquetipos_gaia2', 'Agente Básico de Equilibrium', 'Sombra', 5);
    checkMeta('arquetipos_gaia2', 'Nómada de los Hielos', 'Explorador', 1);
    checkMeta('animales', 'Tiranosaurio', 'Guerrero', 6);
    checkMeta('animales', 'Caballo de Guerra', 'Novel', 2);
    checkMeta('animales', 'Gorila Gigante Alejandrino', 'Guerrero Acróbata', 4);
  });

  it('calibra con exactitud 364/364 fichas frente a computeCharacter()', () => {
    const mismatches: string[] = [];
    for (const entry of allEntries) {
      const sheet = buildBestiaryCharacterSheet(entry);
      const c = computeCharacter(sheet);

      if (c.char.pv.total !== entry.pv) {
        mismatches.push(`${entry.id} PV: ${c.char.pv.total} !== ${entry.pv}`);
      }
      if (entry.turno !== null && c.char.turnoNatural.total !== entry.turno) {
        mismatches.push(`${entry.id} Turno: ${c.char.turnoNatural.total} !== ${entry.turno}`);
      }
      for (const rk of ['RF', 'RE', 'RV', 'RM', 'RP'] as const) {
        if (c.char.resistencias[rk].total !== entry.resistencias[rk]) {
          mismatches.push(`${entry.id} ${rk}: ${c.char.resistencias[rk].total} !== ${entry.resistencias[rk]}`);
        }
      }
      if (entry.ha !== null && c.dev.primarias.HA.total !== entry.ha) {
        mismatches.push(`${entry.id} HA: ${c.dev.primarias.HA.total} !== ${entry.ha}`);
      }
      if (entry.hdTipo === 'HP' && entry.hd !== null && c.dev.primarias.HP.total !== entry.hd) {
        mismatches.push(`${entry.id} HP: ${c.dev.primarias.HP.total} !== ${entry.hd}`);
      }
      if (entry.hdTipo === 'HE' && entry.hd !== null && c.dev.primarias.HE.total !== entry.hd) {
        mismatches.push(`${entry.id} HE: ${c.dev.primarias.HE.total} !== ${entry.hd}`);
      }
      if (entry.magia?.zeon != null && c.magic.zeonMax !== entry.magia.zeon) {
        mismatches.push(`${entry.id} Zeon: ${c.magic.zeonMax} !== ${entry.magia.zeon}`);
      }
      if (entry.magia?.act != null && c.magic.actFinal !== entry.magia.act) {
        mismatches.push(`${entry.id} ACT: ${c.magic.actFinal} !== ${entry.magia.act}`);
      }
      if (
        entry.magia?.proyeccionMagica != null &&
        c.dev.primarias.ProyMag.total !== entry.magia.proyeccionMagica
      ) {
        mismatches.push(
          `${entry.id} PM: ${c.dev.primarias.ProyMag.total} !== ${entry.magia.proyeccionMagica}`,
        );
      }
      if (entry.magia?.convocatoria.convocar !== undefined && c.magic.convocar !== entry.magia.convocatoria.convocar) {
        mismatches.push(`${entry.id} Convocar: ${c.magic.convocar} !== ${entry.magia.convocatoria.convocar}`);
      }
      if (entry.magia?.convocatoria.dominar !== undefined && c.magic.controlar !== entry.magia.convocatoria.dominar) {
        mismatches.push(`${entry.id} Controlar: ${c.magic.controlar} !== ${entry.magia.convocatoria.dominar}`);
      }
      if (entry.magia?.convocatoria.atar !== undefined && c.magic.atar !== entry.magia.convocatoria.atar) {
        mismatches.push(`${entry.id} Atar: ${c.magic.atar} !== ${entry.magia.convocatoria.atar}`);
      }
      if (entry.magia?.convocatoria.desconvocar !== undefined && c.magic.desconvocar !== entry.magia.convocatoria.desconvocar) {
        mismatches.push(`${entry.id} Desconvocar: ${c.magic.desconvocar} !== ${entry.magia.convocatoria.desconvocar}`);
      }
      if (entry.psiquicos?.proyeccionPsiquica != null && c.dev.primarias.ProyPsi.total !== entry.psiquicos.proyeccionPsiquica) {
        mismatches.push(
          `${entry.id} PPsi: ${c.dev.primarias.ProyPsi.total} !== ${entry.psiquicos.proyeccionPsiquica}`,
        );
      }
      // Deduplicar por nombre canónico (en Core Exxet p.323 Doncella de la Luz repite Baile
      // y p.334 Señor de las Tinieblas repite Intimidar y Ocultarse/Esconderse; se conserva la última).
      const dedupSkills = new Map<string, number>();
      for (const sk of entry.habilidadesSecundarias) {
        dedupSkills.set(sk.nombre, sk.valor);
      }
      for (const [skillName, expectedVal] of dedupSkills.entries()) {
        if (skillName === 'Detección Ki') {
          if ((c.ki.deteccionKi ?? 0) !== expectedVal) {
            mismatches.push(`${entry.id} DetKi: ${c.ki.deteccionKi ?? 0} !== ${expectedVal}`);
          }
          continue;
        }
        if (skillName === 'Ocultación Ki') {
          if ((c.ki.ocultacionKi ?? 0) !== expectedVal) {
            mismatches.push(`${entry.id} OcuKi: ${c.ki.ocultacionKi ?? 0} !== ${expectedVal}`);
          }
          continue;
        }
        const computedSk = c.secondary.skills.find((s) => s.nombre === skillName);
        if (!computedSk) {
          mismatches.push(`${entry.id} secondary_missing: ${skillName}`);
        } else if (computedSk.totalSinEquipo !== expectedVal) {
          mismatches.push(`${entry.id} ${skillName}: ${computedSk.totalSinEquipo} !== ${expectedVal}`);
        }
      }
    }

    expect(mismatches, mismatches.slice(0, 20).join('\n')).toEqual([]);
  });

  it('exporta a .xlsm sin errores fichas representativas de las 8 secciones', () => {
    if (!fs.existsSync(TEMPLATE_PATH)) return;
    const templateBytes = new Uint8Array(fs.readFileSync(TEMPLATE_PATH));
    const picks: BestiaryEntry[] = [
      bySection.seres_core.find((e) => e.nombre === 'Luminaria')!,
      bySection.seres_core.find((e) => e.nombre === 'Dragón (Antiguo)')!,
      bySection.seres_lqc.find((e) => e.nombre === 'Agni')!,
      bySection.seres_lqc.find((e) => e.nombre === 'Armadura Animada')!,
      bySection.seres_lqc.find((e) => e.nombre === 'Orbe del Infinito')!,
      bySection.seres_web.find((e) => e.nombre === 'Harekawa')!,
      bySection.seres_extra.find((e) => e.nombre === 'Ophanim')!,
      bySection.seres_extra.find((e) => e.nombre === 'El Sin Nombre')!,
      bySection.seres_extra.find((e) => e.nombre === 'Avatar de Baal')!,
      bySection.seres_extra.find((e) => e.nombre === 'Praefectus Claudia Dalca')!,
      bySection.arquetipos_core.find((e) => e.nombre === 'Samurai')!,
      bySection.arquetipos_core.find((e) => e.nombre === 'Bandido')!,
      bySection.arquetipos_gaia1.find((e) => e.nombre === 'Soldado samurái')!,
      bySection.arquetipos_gaia2.find((e) => e.nombre === 'Agente Básico de Equilibrium')!,
      bySection.animales.find((e) => e.nombre === 'Tiranosaurio')!,
    ];

    for (const entry of picks) {
      expect(entry).toBeTruthy();
      const sheet = buildBestiaryCharacterSheet(entry);
      const report = exportAnimaXlsmWithReport(sheet, templateBytes);
      expect(report.bytes.byteLength).toBeGreaterThan(100_000);
      expect(report.writtenCells).toBeGreaterThan(10);
    }
  });

  it('valida seres_lore.json (166/166 criaturas con texto limpio y sin referencias a libros)', () => {
    const loreRaw = JSON.parse(fs.readFileSync(path.join(BESTIARY_DIR, 'seres_lore.json'), 'utf-8'));
    const loreMap = BestiaryLoreMapSchema.parse(loreRaw);
    const creatures = [
      ...bySection.seres_core,
      ...bySection.seres_lqc,
      ...bySection.seres_web,
      ...bySection.seres_extra,
    ];
    for (const c of creatures) {
      const l = loreMap[c.id];
      expect(l, `Falta lore para ${c.id}`).toBeTruthy();
      expect(
        l.descripcion.length > 0 || l.modusOperandi.length > 0 || l.habilidades.length > 0,
        `Lore vacío para ${c.id}`,
      ).toBe(true);
      const blob = `${l.descripcion} ${l.modusOperandi} ${l.habilidades.map((h) => `${h.titulo}: ${h.texto}`).join(' ')}`;
      expect(blob).not.toMatch(/Core Exxet|Los que Caminaron|Complemento Web|Dominus Exxet|Arcana Exxet|Ga[iï]a Vol|pág\.\s*\d+|Capítulo\s+(?:[IVX]+|\d+)/i);
      expect(blob, `Glifos PUA en ${c.id}`).not.toMatch(/[\ue000-\uf8ff]/);
      expect(blob, `Palabras pegadas en ${c.id}`).not.toMatch(/[a-záéíóúñ]{3,}[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}/);
      expect(blob, `Letras espaciadas en ${c.id}`).not.toMatch(/\b(?:[A-Za-zÁÉÍÓÚáéíóúñÑ]\s+){3,}[A-Za-zÁÉÍÓÚáéíóúñÑ]\b/);
      if (l.descripcion) {
        expect(l.descripcion[0], `Inicio en minúscula en ${c.id}.descripcion`).not.toMatch(/[a-záéíóúñ]/);
      }
      if (l.modusOperandi) {
        expect(l.modusOperandi[0], `Inicio en minúscula en ${c.id}.modusOperandi`).not.toMatch(/[a-záéíóúñ]/);
      }
      for (const h of l.habilidades) {
        expect(h.texto[0], `Inicio en minúscula en ${c.id}.${h.titulo}`).not.toMatch(/[a-záéíóúñ]/);
      }
    }
  });
});
