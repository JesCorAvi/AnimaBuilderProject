/**
 * Factoría de personajes, presets, subida de nivel y validación de importación JSON.
 */
import { CharacterSheetSchema, type CharacterSheet } from './types';

function makeId(): string {
  return `pj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createBlankCharacter(overrides: Partial<CharacterSheet> = {}): CharacterSheet {
  const now = new Date().toISOString();
  const base: CharacterSheet = {
    id: makeId(),
    schemaVersion: '8.7.0',
    createdAt: now,
    updatedAt: now,
    general: {
      nombre: 'Nuevo Personaje',
      jugador: '',
      campana: '',
      raza: 'Humano',
      nephilim: '',
      etnia: 'Asher',
      sexo: 'Hombre',
      altura: '',
      peso: '',
      apariencia: 5,
      tez: '',
      ojos: '',
      pelo: '',
      edad: '',
      region: 'Abel',
      claseSocial: 'Media / Baja',
      aplicarRaicesCulturales: 'No',
      titulos: '',
      contactos: '',
      monedasOro: 0,
      monedasPlata: 0,
      monedasCobre: 0,
      retratoDataUrl: '',
      idiomas: ['Latín'],
      idiomasNotas: '',
      experienciaActual: 0,
      fama: 0,
      gnosis: 10,
      usarGnosisComoPD: false,
      tipoCriatura: 'Natural',
      cercaniaDragon: [],
      sueAman: false,
    },
    stats: {
      AGI: { base: 6, mod: 0 },
      CON: { base: 6, mod: 0 },
      DES: { base: 6, mod: 0 },
      FUE: { base: 6, mod: 0 },
      INT: { base: 6, mod: 0 },
      PER: { base: 6, mod: 0 },
      POD: { base: 5, mod: 0 },
      VOL: { base: 5, mod: 0 },
    },
    bonosCaractNivel: { AGI: 0, CON: 0, DES: 0, FUE: 0, INT: 0, PER: 0, POD: 0, VOL: 0 },
    usarCosteCaracteristicas: true,
    bonoEspecialTurno: 0,
    bonoEspecialVida: 0,
    bonoEspecialRegen: 0,
    bonoEspecialCansancio: 0,
    bonoEspecialResistencias: { RF: 0, RE: 0, RV: 0, RM: 0, RP: 0 },
    armaDesarrollada: 'Espada larga',
    desplazamientoEspecial: 'Suelo',
    sinAjusteRaza: false,
    sinAjusteLegados: false,
    ajusteLegadosComoNivel: true,
    sinAjusteArtefactos: false,
    sinAjustePDs: false,
    ajusteArtefactos: false,
    permitirOmitirRequisitos: false,
    avisosOcultos: [],
    nivelSobrenatural: 'No aplicar',
    criaturaConPCs: false,
    ventajasHabilidades: {},
    vistaLite: false,
    categorias: [{ nombre: 'Guerrero', nivel: 1 }],
    reglaLimitePrimarias: 'Ultimo',
    ventajas: [],
    desventajas: [],
    legados: [],
    pcExtraManual: 0,
    habilidadesEsenciales: [],
    poderesCriatura: [],
    pdPrimarias: {},
    bonoEspPrimarias: {},
    multiplosVidaComprados: [0, 0, 0, 0, 0],
    tablaSobrenatural1: '',
    tablaSobrenatural2: '',
    tablaSobrenaturalPsi: '',
    pdSecundarias: {},
    bonoNatSecundarias: {},
    habNatSecundarias: {},
    bonoNovelSecundarias: {},
    bonoEspSecundarias: {},
    especialidadesSecundarias: {},
    nombresSecundariasExtra: ['#1', '#2', '#3', '#4', '#5'],
    combate: {
      armaduras: [],
      yelmo: '',
      yelmoCalidad: 0,
      armas: [],
      armasPersonalizadas: [],
      armadurasPersonalizadas: [],
      tablasArmas: [],
      tablasEstilo: [],
      artesMarciales: [],
      tablasArmasAM: [],
      arsMagnus: [],
      equipoArtesMarciales: 'Sin equipo',
      calidadEquipoAM: 0,
      modATA: 0,
      modFisico: 0,
    },
    ki: {
      unificacion: 'Sí',
      habilidadesActivas: [],
      nemesisActivas: [],
      limites: [],
      sellosDragon: [],
      espDeteccionKi: 0,
      espOcultacionKi: 0,
      tecnicas: [],
    },
    misticos: {
      vias: [],
      conjurosVia: [],
      conjurosLibreAcceso: [],
      especialidadConjurador: '',
      teorema: 'General',
      invocaciones: [],
      desequilibrioOfensivo: 0,
      bonoEspZeon: 0,
      bonoEspACT: 0,
      bonoEspConvocar: 0,
      bonoEspControlar: 0,
      bonoEspAtar: 0,
      bonoEspDesconvocar: 0,
      usarMetamagia: true,
      metamagiaActiva: [],
      zeonOfudas: 0,
      mantenimientosActivos: 0,
    },
    sheele: {
      vinculada: 'No',
      tipo: 'Aire',
      nombre: '',
      mejorasActivas: [],
      habilidadesPuntos: {},
      bonoEspStats: {},
      bonoEspRegen: 0,
      bonoEspMov: 0,
    },
    psiquicos: {
      disciplinas: [],
      cvPotencial: 0,
      cvInnatos: 0,
      cristalPsi: 0,
      poderes: [],
      innatosActivos: [],
      patronesMentales: [],
    },
    elan: {
      entradas: [],
      personalizadoNombre: '',
      personalizadoDones: [],
    },
    inventario: [],
    notas: {
      principal: '',
      poderes: '',
      pds: '',
      equipoCombate: '',
      capacidadesCombate: '',
      ki: '',
      misticos: '',
      sheele: '',
      psiquicos: '',
      personalizacion: '',
    },
    preferencias: {
      mostrarKi: true,
      mostrarMagia: true,
      mostrarPsiquica: true,
      mostrarPoderes: true,
      pdfMostrarIdiomas: true,
      pdfMostrarNotas: true,
      pdfMostrarEquipo: true,
      pdfMostrarSheele: false,
      pdfAhorrarTinta: false,
    },
    partida: {
      pvActual: null,
      cansancioActual: null,
      zeonActual: null,
      kiActual: null,
      kiPorStatActual: {},
      modTemporalATA: 0,
      modTemporalFisico: 0,
      notasSesion: '',
      estadosActivos: [],
      penalizadorGlobal: 0,
      sangradoPorAsalto: 0,
    },
  };

  return CharacterSheetSchema.parse({ ...base, ...overrides });
}

export function createStarterPresets(): CharacterSheet[] {
  const guerrero = createBlankCharacter({
    general: {
      ...createBlankCharacter().general,
      nombre: 'Valkor de Abel',
      raza: 'Humano',
      etnia: 'Asher',
      sexo: 'Hombre',
      region: 'Abel',
      claseSocial: 'Nobleza',
    },
    stats: {
      AGI: { base: 8, mod: 0 },
      CON: { base: 9, mod: 0 },
      DES: { base: 9, mod: 0 },
      FUE: { base: 10, mod: 0 },
      INT: { base: 5, mod: 0 },
      PER: { base: 6, mod: 0 },
      POD: { base: 5, mod: 0 },
      VOL: { base: 6, mod: 0 },
    },
    categorias: [{ nombre: 'Guerrero', nivel: 4 }],
    ventajas: ['Uso de armadura (1)', 'Maestro marcial (1)'],
    pdPrimarias: {
      HA: [180],
      HP: [160],
      LlevarArmadura: [60],
    },
    pdSecundarias: {
      Atletismo: [30],
      Montar: [20],
      'P. Fuerza': [30],
      Liderazgo: [20],
    },
    combate: {
      ...createBlankCharacter().combate,
      armaduras: [
        { id: 'arm1', nombre: 'Semicompleta', calidad: 5 },
        { id: 'arm2', nombre: 'Acolchada', calidad: 0 },
      ],
      yelmo: 'Anilla',
      yelmoCalidad: 0,
      armas: [
        {
          id: 'w1',
          nombre: 'Espada larga',
          manos: 'A una mano',
          calidad: 5,
          tamano: 'Normal',
          conocidaOverride: 'Auto',
          manoTorpe: false,
          bonoEspecialTurno: 0,
          bonoEspecialHA: 0,
          bonoEspecialHD: 0,
          bonoEspecialDano: 0,
        },
      ],
    },
  });

  const hechicera = createBlankCharacter({
    general: {
      ...createBlankCharacter().general,
      nombre: 'Lyra Solarys',
      raza: 'Humano',
      nephilim: 'Nephilim Sylvain',
      etnia: 'Aion',
      sexo: 'Mujer',
      region: 'Ilmora',
      claseSocial: 'Burgués',
    },
    stats: {
      AGI: { base: 5, mod: 0 },
      CON: { base: 6, mod: 0 },
      DES: { base: 6, mod: 0 },
      FUE: { base: 4, mod: 0 },
      INT: { base: 10, mod: 0 },
      PER: { base: 7, mod: 0 },
      POD: { base: 10, mod: 0 },
      VOL: { base: 8, mod: 0 },
    },
    categorias: [{ nombre: 'Hechicero', nivel: 4 }],
    ventajas: ['Don', 'Rec. superior de magia (2)'],
    pdPrimarias: {
      Zeon: [180],
      ACT: [90],
      ProyMag: [120],
      NivelMagia: [40],
    },
    misticos: {
      ...createBlankCharacter().misticos,
      vias: [
        { via: 'Fuego', subvia: '', zeonInvertido: 40 },
        { via: 'Luz', subvia: '', zeonInvertido: 20 },
      ],
    },
  });

  return [guerrero, hechicera];
}

export function duplicateCharacter(sheet: CharacterSheet): CharacterSheet {
  const now = new Date().toISOString();
  return CharacterSheetSchema.parse({
    ...JSON.parse(JSON.stringify(sheet)),
    id: makeId(),
    general: { ...sheet.general, nombre: `${sheet.general.nombre} (Copia)` },
    createdAt: now,
    updatedAt: now,
  });
}

export function levelUpCharacter(sheet: CharacterSheet, categoryName?: string): CharacterSheet {
  const cats = sheet.categorias.map((c) => ({ ...c }));
  if (cats.length === 0) {
    cats.push({ nombre: categoryName ?? 'Novel', nivel: 1 });
  } else if (categoryName && cats[cats.length - 1].nombre !== categoryName && cats.length < 5) {
    cats.push({ nombre: categoryName, nivel: 1 });
  } else {
    cats[cats.length - 1].nivel += 1;
  }
  return CharacterSheetSchema.parse({
    ...sheet,
    categorias: cats,
    updatedAt: new Date().toISOString(),
  });
}

export function exportCharacterJson(sheet: CharacterSheet): string {
  return JSON.stringify(sheet, null, 2);
}

export function importCharacterJson(raw: string): CharacterSheet {
  const parsed = JSON.parse(raw) as unknown;
  const result = CharacterSheetSchema.parse(parsed);
  return {
    ...result,
    id: makeId(),
    updatedAt: new Date().toISOString(),
  };
}
