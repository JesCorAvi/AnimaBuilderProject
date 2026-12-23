/**
 * Genera los artefactos `.xlsm` exportados y el `manifest.json` con los valores
 * del motor `computeCharacter()` para la verificación forense con Excel COM real
 * (`scripts/verify_xlsm_export_com.py`).
 *
 * Pruebas cubiertas:
 * - Prueba 1: 4 fichas reales de `./referencia/` (Corvis, Drago 2, Emma 6, Ryden 5).
 * - Prueba 2: Idempotencia web `Importar -> Exportar -> Re-importar`.
 * - Prueba 3: 4 arquetipos ricos creados 100 % desde TypeScript (sin `.xlsm` previo).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  computeCharacter,
  createBlankCharacter,
  DAMAGE_TYPE_KEYS,
  STAT_KEYS,
  type CharacterSheet,
  type ComputedCharacter,
} from '../src/engine/index.ts';
import { importAnimaXlsm } from '../src/importers/xlsmImporter.ts';
import { exportAnimaXlsmWithReport } from '../src/exporters/xlsmExporter.ts';
import {
  ELAN_DATA,
  EQUIPMENT_DATA,
  MAGIC_DATA,
  PSYCHIC_DATA,
  SHEELE_DATA,
} from '../src/data/index.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const REF_DIR = path.join(ROOT, 'referencia');
const TEMPLATE_PATH = path.join(REF_DIR, 'Ficha Anima v8.7.0.xlsm');
const OUT_DIR = path.join(ROOT, 'tmp_export_audit');

export interface SnapshotMetrics {
  nivelTotal: number;
  pdTotales: number;
  pvFinal: number;
  regeneracionFinal: number;
  cansancio: number;
  tamano: number;
  tipoMovimiento: number;
  numAcciones: number;
  presenciaFinal: number;
  turnoNatFinal: number;
  stats: Record<string, { base: number; mod: number; final: number; bonus: number }>;
  resistencias: Record<string, number>;
  primarias: Record<string, { comprado: number; total: number }>;
  secundarias: Array<{ nombre: string; total: number }>;
  taCuerpo: number[];
  taCabeza: number[];
  armaduraReqTotal: number;
  penArmaduraFisico: number;
  penNaturalTotal: number;
  ki: {
    cmTotal: number;
    cmUsado: number;
    kiTotal: number;
    acumTotal: number;
  };
  misticos: {
    zeonMax: number;
    regZeonFinal: number;
    actFinal: number;
    nivelMagiaMax: number;
    nivelMagiaUsado: number;
    proyMagOf: number;
    proyMagDef: number;
    convocar: number;
    controlar: number;
    atar: number;
    desconvocar: number;
  };
  psiquicos: {
    cvFinal: number;
    cvGastados: number;
    potencialPsi: number;
    proyPsiOf: number;
    proyPsiDef: number;
  };
  sheele: {
    vinculada: string;
    zeonMax: number;
    pv: number;
    presencia: number;
    regeneracion: number;
    movimiento: number;
  };
}

function toSnapshot(c: ComputedCharacter, s: CharacterSheet): SnapshotMetrics {
  const stats: SnapshotMetrics['stats'] = {};
  for (const st of STAT_KEYS) {
    stats[st] = {
      base: s.stats[st].base,
      mod: s.stats[st].mod,
      final: c.char.stats[st].final,
      bonus: c.char.stats[st].bonus,
    };
  }
  const primarias: SnapshotMetrics['primarias'] = {};
  for (const [k, v] of Object.entries(c.dev.primarias)) {
    primarias[k] = { comprado: v.comprado, total: v.total };
  }
  return {
    nivelTotal: c.dev.nivelTotal,
    pdTotales: c.dev.pdTotales,
    pvFinal: c.char.pv.total,
    regeneracionFinal: c.char.regeneracion.total,
    cansancio: c.char.cansancio.total,
    tamano: c.char.tamano.total,
    tipoMovimiento: c.char.tipoMovimiento.total,
    numAcciones: c.char.numAcciones,
    presenciaFinal: c.char.presencia.total,
    turnoNatFinal: c.char.turnoNatural.total,
    stats,
    resistencias: {
      RF: c.char.resistencias.RF.total,
      RE: c.char.resistencias.RE.total,
      RV: c.char.resistencias.RV.total,
      RM: c.char.resistencias.RM.total,
      RP: c.char.resistencias.RP.total,
    },
    primarias,
    secundarias: c.secondary.skills.map((sk) => ({ nombre: sk.nombre, total: sk.totalSinEquipo })),
    taCuerpo: DAMAGE_TYPE_KEYS.map((dt) => c.combat.taCuerpo[dt]),
    taCabeza: DAMAGE_TYPE_KEYS.map((dt) => c.combat.taCabeza[dt]),
    armaduraReqTotal: c.combat.armaduraReqTotal,
    penArmaduraFisico: c.combat.penArmaduraFisico,
    penNaturalTotal: c.combat.penNaturalTotal,
    ki: {
      cmTotal: c.ki.cmTotal,
      cmUsado: c.ki.cmUsado,
      kiTotal: c.ki.kiTotal,
      acumTotal: c.ki.acumTotal,
    },
    misticos: {
      zeonMax: c.magic.zeonMax,
      regZeonFinal: c.magic.regZeonFinal,
      actFinal: c.magic.actFinal,
      nivelMagiaMax: c.magic.nivelMagiaMax,
      nivelMagiaUsado: c.magic.nivelMagiaUsado,
      proyMagOf: c.magic.proyMagOfensiva,
      proyMagDef: c.magic.proyMagDefensiva,
      convocar: c.magic.convocar,
      controlar: c.magic.controlar,
      atar: c.magic.atar,
      desconvocar: c.magic.desconvocar,
    },
    psiquicos: {
      cvFinal: c.psychic.cvFinal,
      cvGastados: c.psychic.cvGastados,
      potencialPsi: c.psychic.potencialPsi,
      proyPsiOf: c.psychic.proyPsiOfensiva,
      proyPsiDef: c.psychic.proyPsiDefensiva,
    },
    sheele: {
      vinculada: c.sheele.vinculada,
      zeonMax: c.sheele.zeonMax,
      pv: c.sheele.pv,
      presencia: c.sheele.presencia,
      regeneracion: c.sheele.regeneracion,
      movimiento: c.sheele.movimiento,
    },
  };
}

function diffObjects(a: unknown, b: unknown, trail = ''): string[] {
  if (typeof a === 'string' && typeof b === 'string' && a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n')) return [];
  if (a === b) return [];
  if (typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b)) return [];
  if (a === undefined && b === null) return [];
  if (a === null && b === undefined) return [];
  if (Array.isArray(a) && Array.isArray(b)) {
    const out: string[] = [];
    if (a.length !== b.length) {
      out.push(`${trail}.length: ${a.length} !== ${b.length}`);
    }
    const max = Math.min(a.length, b.length);
    for (let i = 0; i < max; i++) {
      out.push(...diffObjects(a[i], b[i], `${trail}[${i}]`));
    }
    return out;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out: string[] = [];
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      // Ignorar metadatos volátiles e imágenes base64 (sin celda física editable vía XML)
      if (['id', 'createdAt', 'updatedAt', 'retratoDataUrl', 'imagenAdicionalDataUrl'].includes(k)) continue;
      if (k === 'id' && trail.includes('inventario')) continue;
      const va = (a as Record<string, unknown>)[k];
      const vb = (b as Record<string, unknown>)[k];
      // Tratar strings vacíos y undefined de campos opcionales como equivalentes
      if ((va === undefined && vb === '') || (va === '' && vb === undefined)) continue;
      if ((va === undefined && vb === false) || (va === false && vb === undefined)) continue;
      if ((va === undefined && vb === 0) || (va === 0 && vb === undefined)) continue;
      // En ki.tecnicas, id se regenera como imp_tech_N
      if (trail.includes('.tecnicas[') && k === 'id') continue;
      if ((trail.includes('.efectos[') || trail.includes('.desventajas[')) && k === 'id') continue;
      if ((trail.includes('.armaduras[') || trail.includes('.armas[') || trail.includes('.inventario[') || trail.includes('.artefactos[') || trail.includes('.armadurasPersonalizadas[')) && k === 'id') continue;
      // Ignorar normalización de orden de slots en conjurosViaDetalle/invocacionesDetalle
      out.push(...diffObjects(va, vb, trail ? `${trail}.${k}` : k));
    }
    return out;
  }
  return [`${trail}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`];
}

function buildWebArchetypes(): Array<{ slug: string; label: string; sheet: CharacterSheet }> {
  const sword = EQUIPMENT_DATA.armasYEscudos.find((w) => w.nombre === 'Espada larga')?.nombre ?? 'Espada larga';
  const dagger = EQUIPMENT_DATA.armasYEscudos.find((w) => w.nombre === 'Daga')?.nombre ?? 'Daga';
  const armor1 = EQUIPMENT_DATA.armaduras.find((a) => a.nombre === 'Cota de mallas')?.nombre ?? 'Peto';
  const armor2 = EQUIPMENT_DATA.armaduras.find((a) => a.nombre === 'Gambesón')?.nombre ?? 'Gabardina';
  const helm = EQUIPMENT_DATA.yelmos.find((y) => y.nombre === 'Yelmo Abierto')?.nombre ?? 'Coronilla';

  // 1. Guerrero / Tao (Artista Marcial)
  const warrior = createBlankCharacter();
  warrior.general.nombre = 'Kaelen Vane';
  warrior.general.raza = 'Humano';
  warrior.general.sexo = 'Hombre';
  warrior.general.edad = '27';
  warrior.general.altura = '185 cm';
  warrior.general.peso = '84 kg';
  warrior.general.region = 'Abel';
  warrior.general.claseSocial = 'Media / Baja';
  warrior.general.aplicarRaicesCulturales = 'Como base (No oficial)';
  warrior.general.idiomas = ['Latín', 'Togarini'];
  warrior.general.monedasOro = 45;
  warrior.general.monedasPlata = 12;
  warrior.stats = {
    AGI: { base: 9, mod: 0 },
    CON: { base: 9, mod: 0 },
    DES: { base: 9, mod: 0 },
    FUE: { base: 9, mod: 0 },
    INT: { base: 6, mod: 0 },
    PER: { base: 7, mod: 0 },
    POD: { base: 6, mod: 0 },
    VOL: { base: 7, mod: 0 },
  };
  warrior.bonosCaractNivel = { AGI: 0, CON: 0, DES: 1, FUE: 0, INT: 0, PER: 0, POD: 0, VOL: 0 };
  warrior.categorias = [
    { nombre: 'Guerrero', nivel: 2 },
    { nombre: 'Tao', nivel: 2 },
  ];
  warrior.ventajas = ['Sentidos agudos', 'Reflejos rápidos'];
  warrior.desventajas = ['Código de conducta'];
  warrior.pdPrimarias = {
    HA: [180, 120, 0, 0, 0],
    HP: [160, 100, 0, 0, 0],
    LlevarArmadura: [40, 0, 0, 0, 0],
    CM: [0, 30, 0, 0, 0],
  };
  warrior.pdSecundarias = {
    Atletismo: [20, 20, 0, 0, 0],
    Advertir: [20, 10, 0, 0, 0],
    'Proezas de Fuerza': [20, 0, 0, 0, 0],
  };
  warrior.multiplosVidaComprados = [1, 1, 0, 0, 0];
  warrior.combate.armaduras = [
    { id: 'w_arm1', nombre: armor1, calidad: 5 },
    { id: 'w_arm2', nombre: armor2, calidad: 0 },
  ];
  warrior.combate.yelmo = helm;
  warrior.combate.yelmoCalidad = 0;
  warrior.combate.armas = [
    { id: 'w_wpn1', nombre: sword, manos: 'A una mano', calidad: 5, tamano: 'Normal', conocidaOverride: 'Auto', manoTorpe: false, bonoEspecialTurno: 0, bonoEspecialHA: 0, bonoEspecialHD: 0, bonoEspecialDano: 0, slotExcel: 1 },
    { id: 'w_wpn2', nombre: dagger, manos: 'A una mano', calidad: 0, tamano: 'Normal', conocidaOverride: 'Auto', manoTorpe: false, bonoEspecialTurno: 0, bonoEspecialHA: 0, bonoEspecialHD: 0, bonoEspecialDano: 0, slotExcel: 2 },
  ];
  warrior.combate.artesMarciales = ['Kempo (Base)'];
  warrior.combate.tablasArmas = [{ tabla: 'Arma similar', opcion: 'Espada larga', catIdx: 0, pdPorCat: [20, 0, 0, 0, 0] }];
  warrior.combate.tablasEstilo = [{ nombre: 'Batto jutsu / Iai jutsu', cantidad: 1, catIdx: 0, pdPorCat: [20, 0, 0, 0, 0] }];
  warrior.inventario = [
    { id: 'wi1', nombre: 'Saco de dormir', cantidad: 1, peso: 2, calidad: '', ubicacion: 'Mochila', notas: '' },
    { id: 'wi2', nombre: 'Capa de viaje', cantidad: 1, peso: 1, calidad: '', ubicacion: 'Vestimenta', notas: '' },
  ];

  // 2. Hechicero / Invocador + Sheele
  const spell1 = MAGIC_DATA.conjuros.find((sp) => sp.via === 'Luz' && sp.nivel <= 30)?.nombre ?? 'Luz';
  const laSpell = MAGIC_DATA.conjuros.find((sp) => sp.via === 'Aire' && sp.nivel === 4)?.nombre ?? 'Aseamiento';
  const inv1 = MAGIC_DATA.invocaciones[0]?.nombre ?? '';
  const shMej = SHEELE_DATA.mejoras[0]?.nombre ?? 'Naturaleza espiritual';

  const mage = createBlankCharacter();
  mage.general.nombre = 'Lyra Solarys';
  mage.general.raza = 'Humano';
  mage.general.sexo = 'Mujer';
  mage.general.edad = '22';
  mage.general.region = 'Ilmora';
  mage.general.claseSocial = 'Nobleza';
  mage.general.idiomas = ['Latín', "Ultwe'alariel"];
  mage.stats = {
    AGI: { base: 6, mod: 0 },
    CON: { base: 6, mod: 0 },
    DES: { base: 7, mod: 0 },
    FUE: { base: 5, mod: 0 },
    INT: { base: 10, mod: 0 },
    PER: { base: 7, mod: 0 },
    POD: { base: 10, mod: 0 },
    VOL: { base: 9, mod: 0 },
  };
  mage.categorias = [{ nombre: 'Hechicero', nivel: 3 }];
  mage.ventajas = ['Don', 'Ver lo sobrenatural'];
  mage.pdPrimarias = {
    Zeon: [120, 0, 0, 0, 0],
    ACT: [140, 0, 0, 0, 0],
    ProyMag: [140, 0, 0, 0, 0],
    NivelMagia: [50, 0, 0, 0, 0],
    Convocar: [40, 0, 0, 0, 0],
    Controlar: [40, 0, 0, 0, 0],
    Atar: [20, 0, 0, 0, 0],
    Desconvocar: [20, 0, 0, 0, 0],
  };
  mage.pdSecundarias = {
    'Valoración Mágica': [20, 0, 0, 0, 0],
    Ocultismo: [20, 0, 0, 0, 0],
  };
  mage.misticos.teorema = 'General';
  mage.misticos.vias = [
    { via: 'Luz', subvia: '', zeonInvertido: 40 },
    { via: 'Oscuridad', subvia: 'Caos', zeonInvertido: 0 },
  ];
  mage.misticos.conjurosVia = [spell1];
  mage.misticos.conjurosViaDetalle = [{ via: 'Luz', nombre: spell1, nivel: 1 }];
  mage.misticos.conjurosLibreAcceso = [{ via: 'Aire', nombre: laSpell, nivelVia: 4 }];
  mage.misticos.metamagiaActiva = ['11_6', '11_24']; // 5 + 5 NM
  if (inv1) {
    mage.misticos.invocaciones = [inv1];
    mage.misticos.invocacionesDetalle = [{ nombre: inv1, zeon: 0 }];
  }
  mage.sheele = {
    vinculada: 'Sí',
    tipo: 'Aire',
    nombre: 'Zephyr',
    mejorasActivas: [shMej],
    habilidadesPuntos: {},
    bonoEspStats: { INT: 1 },
    bonoEspRegen: 0,
    bonoEspMov: 0,
  };

  // 3. Maestro de Ki / Némesis
  const kiMaster = createBlankCharacter();
  kiMaster.general.nombre = 'Shen Kuroda';
  kiMaster.general.raza = 'Humano';
  kiMaster.general.sexo = 'Hombre';
  kiMaster.general.edad = '34';
  kiMaster.general.region = 'Shivat';
  kiMaster.general.claseSocial = 'Media / Baja';
  kiMaster.stats = {
    AGI: { base: 9, mod: 0 },
    CON: { base: 9, mod: 0 },
    DES: { base: 9, mod: 0 },
    FUE: { base: 8, mod: 0 },
    INT: { base: 6, mod: 0 },
    PER: { base: 8, mod: 0 },
    POD: { base: 8, mod: 0 },
    VOL: { base: 9, mod: 0 },
  };
  kiMaster.categorias = [{ nombre: 'Tecnicista', nivel: 4 }];
  kiMaster.pdPrimarias = {
    HA: [220, 0, 0, 0, 0],
    HP: [180, 0, 0, 0, 0],
    KiAGI: [20, 0, 0, 0, 0],
    KiCON: [20, 0, 0, 0, 0],
    KiDES: [20, 0, 0, 0, 0],
    KiFUE: [20, 0, 0, 0, 0],
    KiPOD: [20, 0, 0, 0, 0],
    KiVOL: [20, 0, 0, 0, 0],
    AcumAGI: [20, 0, 0, 0, 0],
    AcumCON: [20, 0, 0, 0, 0],
    AcumDES: [20, 0, 0, 0, 0],
    AcumFUE: [20, 0, 0, 0, 0],
    AcumPOD: [20, 0, 0, 0, 0],
    AcumVOL: [20, 0, 0, 0, 0],
    CM: [100, 0, 0, 0, 0],
  };
  kiMaster.bonoNatSecundarias = { Atletismo: 1 };
  kiMaster.habNatSecundarias = { Acrobacias: 1 };
  kiMaster.bonoNovelSecundarias = { Advertir: 1 };
  kiMaster.ki = {
    unificacion: 'Sí',
    habilidadesActivas: ['Uso del Ki', 'Control del Ki', 'Detección del Ki', 'Ocultación del Ki'],
    nemesisActivas: ['Uso del Némesis', 'Armadura de vacío'],
    limites: [],
    sellosDragon: [{ elemento: 'Fuego', nivel: 'Menor' }],
    espDeteccionKi: 0,
    espOcultacionKi: 0,
    tecnicas: [
      {
        id: 'km_t1',
        nombre: 'Tajo del Alba',
        nivel: 1,
        descripcion: 'Estocada canalizada con energía interna.',
        mantenida: false,
        combinable: false,
        efectos: [
          { id: 'km_e1', efecto: 'Habilidad De Ataque', opcion: '+40', esPrimario: true, esElementoOpcional: false, mantenimientoTipo: '-' },
        ],
        desventajas: [],
        elementos: [],
        reduccionCM: 0,
        reduccionKi: 0,
        kiDistribuido: { DES: 4 },
        equipada: true,
      },
    ],
  };

  // 4. Psíquico / Elan
  const disc1 = PSYCHIC_DATA.disciplinas[0]?.nombre ?? 'Telequinesis';
  const disc2 = PSYCHIC_DATA.disciplinas[1]?.nombre ?? 'Telepatía';
  const pow1 = PSYCHIC_DATA.poderes.find((p) => p.disciplina === disc1 && p.nivel === 1)?.nombre ?? PSYCHIC_DATA.poderes[0].nombre;
  const pow2 = PSYCHIC_DATA.poderes.find((p) => p.disciplina === disc2 && p.nivel === 1)?.nombre ?? PSYCHIC_DATA.poderes[1].nombre;
  const pm1 = PSYCHIC_DATA.patronesMentales[0]?.nombre ?? '';
  const deity = ELAN_DATA.deidades.find((d) => d.nombre === 'Zemial' || d.dones.length > 0) ?? ELAN_DATA.deidades[0];
  const validDon = deity.dones.find((dn) => dn.elanMin <= 30)?.nombre;

  const psi = createBlankCharacter();
  psi.general.nombre = 'Seraia Mind';
  psi.general.raza = 'Humano';
  psi.general.sexo = 'Mujer';
  psi.general.edad = '25';
  psi.general.region = 'Helenia';
  psi.general.claseSocial = 'Media / Baja';
  psi.general.aplicarRaicesCulturales = 'Como bono Especial';
  psi.stats = {
    AGI: { base: 6, mod: 0 },
    CON: { base: 6, mod: 0 },
    DES: { base: 8, mod: 0 },
    FUE: { base: 5, mod: 0 },
    INT: { base: 9, mod: 0 },
    PER: { base: 8, mod: 0 },
    POD: { base: 8, mod: 0 },
    VOL: { base: 10, mod: 0 },
  };
  psi.categorias = [{ nombre: 'Mentalista', nivel: 3 }];
  psi.ventajas = ['Acceso a una disciplina psíquica', 'Concentración'];
  psi.pdPrimarias = {
    CV: [120, 0, 0, 0, 0],
    ProyPsi: [160, 0, 0, 0, 0],
  };
  psi.psiquicos = {
    disciplinas: [disc1, disc2],
    cvPotencial: 2,
    cvInnatos: 1,
    poderes: [
      { nombre: pow1, cvBonus: 1 },
      { nombre: pow2, cvBonus: 0 },
    ],
    innatosActivos: [pow1],
    patronesMentales: pm1 ? [pm1] : [],
  };
  psi.elan = {
    entradas: [
      {
        deidad: deity.nombre,
        valor: 30,
        dones: validDon ? [validDon] : [],
      },
    ],
    personalizadoNombre: '',
    personalizadoDones: [],
  };
  psi.nivelSobrenatural = 'Medio';

  return [
    { slug: 'web_guerrero_am', label: 'Guerrero / Artista Marcial', sheet: warrior },
    { slug: 'web_hechicero_sheele', label: 'Hechicero / Invocador + Sheele', sheet: mage },
    { slug: 'web_maestro_ki_nemesis', label: 'Maestro de Ki / Némesis', sheet: kiMaster },
    { slug: 'web_psiquico_elan', label: 'Mentalista / Elan', sheet: psi },
  ];
}

function main() {
  const realCases = [
    { slug: 'real_corvis', file: 'Corvis Ul Del Saeros - Hechicero LV 3.xlsm', allowKiCmBug: false },
    { slug: 'real_drago2', file: 'Drago 2.xlsm', allowKiCmBug: true },
    { slug: 'real_emma6', file: 'Ficha Emma 6 - tecnicista.xlsm', allowKiCmBug: false },
    { slug: 'real_ryden5', file: 'Ficha Ryden 5.xlsm', allowKiCmBug: false },
  ];

  // Modo post-Excel COM: verifica idempotencia profunda sobre los archivos recalculados por Excel real
  if (process.argv.includes('--check-reimport')) {
    const out: Record<string, string[]> = {};
    let totalDiffs = 0;
    for (const rc of realCases) {
      const srcBytes = new Uint8Array(fs.readFileSync(path.join(REF_DIR, rc.file)));
      const recalcPath = path.join(OUT_DIR, `${rc.slug}_exp_recalc.xlsm`);
      const recBytes = new Uint8Array(fs.readFileSync(recalcPath));
      const impA = importAnimaXlsm(srcBytes);
      const impB = importAnimaXlsm(recBytes);
      const diffs = diffObjects(impA.sheet, impB.sheet);
      out[rc.slug] = diffs;
      totalDiffs += diffs.length;
      console.log(`[REIMPORT-POST-EXCEL] ${rc.slug}: diffs=${diffs.length}${diffs.length ? ` -> ${diffs.slice(0, 10).join(' | ')}` : ''}`);
    }
    fs.writeFileSync(path.join(OUT_DIR, 'reimport_post_excel.json'), JSON.stringify(out, null, 2), 'utf-8');
    process.exit(totalDiffs === 0 ? 0 : 1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const templateBytes = new Uint8Array(fs.readFileSync(TEMPLATE_PATH));

  // Baseline auxiliar con Categoría_1/2='Novel' para distinguir errores inherentes de Tablas!AN850:AU869 / PDs!AE46
  const novelBase = createBlankCharacter();
  novelBase.categorias = [
    { nombre: 'Novel', nivel: 0 },
    { nombre: 'Novel', nivel: 0 },
  ];
  fs.writeFileSync(path.join(OUT_DIR, 'novel_baseline.xlsm'), exportAnimaXlsmWithReport(novelBase, templateBytes).bytes);

  const manifest: {
    templatePath: string;
    reals: Array<{
      slug: string;
      sourceFile: string;
      exportedFile: string;
      allowKiCmBug: boolean;
      exportStats: { writtenCells: number; clearedCells: number; skippedFormulaCells: number; warnings: string[]; webOnlyFields: string[] };
      idempotenceDiffs: string[];
      engine: SnapshotMetrics;
    }>;
    archetypes: Array<{
      slug: string;
      label: string;
      exportedFile: string;
      exportStats: { writtenCells: number; clearedCells: number; skippedFormulaCells: number; warnings: string[]; webOnlyFields: string[] };
      engine: SnapshotMetrics;
    }>;
  } = { templatePath: TEMPLATE_PATH, reals: [], archetypes: [] };

  for (const rc of realCases) {
    const srcBytes = new Uint8Array(fs.readFileSync(path.join(REF_DIR, rc.file)));
    const impA = importAnimaXlsm(srcBytes);
    const exp = exportAnimaXlsmWithReport(impA.sheet, templateBytes);
    const outPath = path.join(OUT_DIR, `${rc.slug}_exported.xlsm`);
    fs.writeFileSync(outPath, exp.bytes);

    // Prueba 2: Re-importación e idempotencia profunda
    const impB = importAnimaXlsm(exp.bytes);
    const diffs = diffObjects(impA.sheet, impB.sheet);

    console.log(
      `[REAL] ${rc.slug}: written=${exp.writtenCells} cleared=${exp.clearedCells} skippedF=${exp.skippedFormulaCells} idempDiffs=${diffs.length}`,
    );
    if (exp.warnings.length) console.log(`  warnings: ${exp.warnings.join(' | ')}`);
    if (diffs.length) console.log(`  idempDiffs sample: ${diffs.slice(0, 10).join(' | ')}`);

    manifest.reals.push({
      slug: rc.slug,
      sourceFile: path.join(REF_DIR, rc.file),
      exportedFile: outPath,
      allowKiCmBug: rc.allowKiCmBug,
      exportStats: {
        writtenCells: exp.writtenCells,
        clearedCells: exp.clearedCells,
        skippedFormulaCells: exp.skippedFormulaCells,
        warnings: exp.warnings,
        webOnlyFields: exp.webOnlyFields,
      },
      idempotenceDiffs: diffs,
      engine: toSnapshot(impA.computed, impA.sheet),
    });
  }

  for (const arch of buildWebArchetypes()) {
    const computed = computeCharacter(arch.sheet);
    const exp = exportAnimaXlsmWithReport(arch.sheet, templateBytes);
    const outPath = path.join(OUT_DIR, `${arch.slug}_exported.xlsm`);
    fs.writeFileSync(outPath, exp.bytes);

    console.log(
      `[WEB] ${arch.slug}: written=${exp.writtenCells} cleared=${exp.clearedCells} skippedF=${exp.skippedFormulaCells} warnings=${exp.warnings.length}`,
    );
    if (exp.warnings.length) console.log(`  warnings: ${exp.warnings.join(' | ')}`);

    manifest.archetypes.push({
      slug: arch.slug,
      label: arch.label,
      exportedFile: outPath,
      exportStats: {
        writtenCells: exp.writtenCells,
        clearedCells: exp.clearedCells,
        skippedFormulaCells: exp.skippedFormulaCells,
        warnings: exp.warnings,
        webOnlyFields: exp.webOnlyFields,
      },
      engine: toSnapshot(computed, arch.sheet),
    });
  }

  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`\nManifest generado en ${path.join(OUT_DIR, 'manifest.json')}`);
}

main();
