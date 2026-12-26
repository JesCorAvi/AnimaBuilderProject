/**
 * Motor de Sheele (Arcana Exxet), Elan (Deidades y Dones) y Creación de Criaturas.
 * Referencias exactas: hojas `Sheele`, `Elan` y `Principal!AJ10:AJ40` de Ficha Anima v8.7.0.xlsm.
 */
import { CORE_TABLES, CREATURES_DATA, ELAN_DATA, SHEELE_DATA } from '@/data';
import { excelRoundUp, excelTrunc, isElementalCreature, isSpiritualCreature, lookupApprox, normText } from './helpers';
import type { CharacterSheet, ValidationWarning } from './types';

export interface SheeleResult {
  vinculada: string;
  tipo: string;
  nombre: string;
  stats: Record<string, number>;
  zeonMax: number;
  pv: number;
  presencia: number;
  regeneracion: number;
  movimiento: number;
  movimientoTexto: string;
  vuelo: number;
  vueloTexto: string;
  puntosMejoraLibres: number;
  podPenalizadorAmo: number;
}

export interface ElanEntryResult {
  deidad: string;
  valor: number;
  dones: Array<{
    nombre: string;
    elanMin: number;
    coste: number;
    descripcion: string;
    requisitoCumplido: boolean;
  }>;
  elanGastado: number;
  exceso: boolean;
}

export interface CreaturesResult {
  pcEsenciales: number;
  pdPoderes: number;
  warnings: ValidationWarning[];
}

export function computeSheele(sheet: CharacterSheet, nivelAmo: number, controlarAmo: number): SheeleResult {
  const { sheele } = sheet;
  const typeDef = SHEELE_DATA.tipos.find((t) => normText(t.tipo) === normText(sheele.tipo)) ?? SHEELE_DATA.tipos[0];
  const stats: Record<string, number> = {};
  for (const [k, v] of Object.entries(typeDef.stats)) {
    stats[k] = v + (sheele.bonoEspStats[k] ?? 0);
  }
  const hasMejExact = (name: string) => sheele.mejorasActivas.some((m) => normText(m) === normText(name));
  const presencia = 25 + 5 * nivelAmo; // Sheele!L27
  // Sheele!J9 = IF('Tablas Sheele'!F107>0, L27*4, L27*2) + IF('Tablas Sheele'!F148>0, 250, 0)
  // C107 = 'Aguante Mejorado', C148 = 'Aguante'
  const zeonMax =
    (hasMejExact('Aguante Mejorado') ? presencia * 4 : presencia * 2) +
    (hasMejExact('Aguante') ? 250 : 0); // Sheele!J9
  const pv = excelTrunc(20 + 10 * excelTrunc(controlarAmo / 50)); // Sheele!J36 base
  const conVal = stats.CON ?? 2;
  const regenBase = lookupApprox(CORE_TABLES.regeneracion, (r) => r.con, conVal, CORE_TABLES.regeneracion[0]).regeneracion;
  const regeneracion = Math.min(20, regenBase + sheele.bonoEspRegen); // Sheele!J14
  const mov = Math.min(20, (stats.AGI ?? 5) + sheele.bonoEspMov); // Sheele!J19
  const movTexto = lookupApprox(CORE_TABLES.tipoMovimiento, (r) => r.agi, mov, CORE_TABLES.tipoMovimiento[0]).movimiento;
  const vuelo = Math.min(20, 10 + sheele.bonoEspMov); // Sheele!J21 base Aire
  const vueloTexto = lookupApprox(CORE_TABLES.tipoMovimiento, (r) => r.agi, vuelo, CORE_TABLES.tipoMovimiento[0]).movimiento;

  const totalMejorasBase = sheele.vinculada === 'No' ? 0 : nivelAmo + (sheele.vinculada === 'Sí (Familiar)' ? 2 : 0);
  const puntosMejoraLibres = totalMejorasBase - sheele.mejorasActivas.length;
  const podPenalizadorAmo = sheele.vinculada === 'No' ? 0 : -1; // Principal!AQ17

  return {
    vinculada: sheele.vinculada,
    tipo: typeDef.tipo,
    nombre: sheele.nombre || typeDef.nombrePorDefecto,
    stats,
    zeonMax,
    pv,
    presencia,
    regeneracion,
    movimiento: mov,
    movimientoTexto: movTexto,
    vuelo,
    vueloTexto,
    puntosMejoraLibres,
    podPenalizadorAmo,
  };
}

export function computeElan(sheet: CharacterSheet): { entradas: ElanEntryResult[]; warnings: ValidationWarning[] } {
  const warnings: ValidationWarning[] = [];
  const entradas: ElanEntryResult[] = sheet.elan.entradas.map((entry) => {
    const deityDef = ELAN_DATA.deidades.find((d) => normText(d.nombre) === normText(entry.deidad));
    const dones = entry.dones.map((dn) => {
      const custom = sheet.elan.personalizadoDones.find((c) => normText(c.nombre) === normText(dn));
      const def = deityDef?.dones.find((d) => normText(d.nombre) === normText(dn));
      const elanMin = custom?.elanMin ?? def?.elanMin ?? 0;
      const coste = custom?.coste ?? def?.coste ?? 0;
      const descripcion = custom?.descripcion ?? def?.descripcion ?? '';
      const ok = entry.valor >= elanMin;
      if (!ok) {
        warnings.push({
          id: `elan-req-${entry.deidad}-${dn}`,
          severity: 'warning',
          module: 'Elan',
          message: `${dn} requiere Elan ${elanMin} con ${entry.deidad} (tienes ${entry.valor}).`,
        });
      }
      return { nombre: dn, elanMin, coste, descripcion, requisitoCumplido: ok };
    });
    const elanGastado = dones.reduce((s, d) => s + d.coste, 0);
    const exceso = elanGastado > entry.valor;
    if (exceso) {
      warnings.push({
        id: `elan-excess-${entry.deidad}`,
        severity: 'error',
        module: 'Elan',
        message: `Exceso de Elan utilizado con ${entry.deidad}: ${elanGastado}/${entry.valor}.`,
      });
    }
    return {
      deidad: entry.deidad,
      valor: entry.valor,
      dones,
      elanGastado,
      exceso,
    };
  });

  return { entradas, warnings };
}

export function computeCreatures(sheet: CharacterSheet, pdTotalesNivel: number): CreaturesResult {
  const warnings: ValidationWarning[] = [];
  const spiritual = isSpiritualCreature(sheet.general.tipoCriatura);
  const elemental = isElementalCreature(sheet.general.tipoCriatura);

  // Principal!AJ10
  let pcEsenciales = spiritual ? 100 : 0;
  for (const h of sheet.habilidadesEsenciales) {
    const key = h.opcion ? `${h.nombre} ${h.opcion}` : h.nombre;
    const def = CREATURES_DATA.habilidadesEsenciales.find((e) => normText(e.nombre) === normText(key));
    if (def) pcEsenciales += def.coste;
  }

  // Principal!AJ40 / AJ42: elemental halves positive costs (or subtracts 10, whichever is higher)
  let pdPoderes = 0;
  for (const p of sheet.poderesCriatura) {
    const key = p.opcion ? `${p.nombre} ${p.opcion}` : p.nombre;
    const def = CREATURES_DATA.poderesCriatura.find((e) => normText(e.nombre) === normText(key));
    if (def) {
      if (elemental && def.coste >= 0) {
        pdPoderes += Math.max(def.coste - 10, def.coste / 2);
      } else {
        pdPoderes += def.coste;
      }
    }
  }
  pdPoderes = excelRoundUp(pdPoderes);

  if (pdPoderes > pdTotalesNivel / 2 && pdTotalesNivel > 0) {
    warnings.push({
      id: 'creature-powers-limit',
      severity: 'warning',
      module: 'Criaturas',
      message: `Exceso de PDs en Poderes de Criatura (${pdPoderes} > ${pdTotalesNivel / 2}).`,
    });
  }

  return { pcEsenciales, pdPoderes, warnings };
}
