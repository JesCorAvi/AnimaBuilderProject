import { z } from 'zod';

export const StatKeySchema = z.enum(['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL']);
export type StatKey = z.infer<typeof StatKeySchema>;

export const STAT_KEYS: StatKey[] = ['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'];
export const KI_STAT_KEYS: Array<'AGI' | 'CON' | 'DES' | 'FUE' | 'POD' | 'VOL'> = [
  'AGI',
  'CON',
  'DES',
  'FUE',
  'POD',
  'VOL',
];

export const ResistanceKeySchema = z.enum(['RF', 'RE', 'RV', 'RM', 'RP']);
export type ResistanceKey = z.infer<typeof ResistanceKeySchema>;

export const DamageTypeKeySchema = z.enum(['FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE']);
export type DamageTypeKey = z.infer<typeof DamageTypeKeySchema>;
export const DAMAGE_TYPE_KEYS: DamageTypeKey[] = ['FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE'];

export const BreakdownItemSchema = z.object({
  label: z.string(),
  value: z.number(),
  source: z.string().optional(),
});
export type BreakdownItem = z.infer<typeof BreakdownItemSchema>;

export const StatBreakdownSchema = z.object({
  total: z.number(),
  items: z.array(BreakdownItemSchema),
  formulaRef: z.string(),
});
export type StatBreakdown = z.infer<typeof StatBreakdownSchema>;

export const ValidationWarningSchema = z.object({
  id: z.string(),
  severity: z.enum(['error', 'warning', 'info']),
  module: z.string(),
  message: z.string(),
});
export type ValidationWarning = z.infer<typeof ValidationWarningSchema>;

export const CategoryEntrySchema = z.object({
  nombre: z.string(),
  nivel: z.number().int().min(0).max(30),
});
export type CategoryEntry = z.infer<typeof CategoryEntrySchema>;

export const ArmorEquippedSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  calidad: z.number().default(0),
});
export type ArmorEquipped = z.infer<typeof ArmorEquippedSchema>;

export const WeaponEquippedSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  manos: z.enum(['A una mano', 'A dos manos']).default('A una mano'),
  calidad: z.number().default(0),
  tamano: z.enum(['Normal', 'Enorme', 'Gigante']).default('Normal'),
  conocidaOverride: z.enum(['Auto', 'Conocida', 'Similar', 'Mixta', 'Distinta']).default('Auto'),
  manoTorpe: z.boolean().default(false),
  bonoEspecialTurno: z.number().default(0),
  bonoEspecialHA: z.number().default(0),
  bonoEspecialHD: z.number().default(0),
  bonoEspecialDano: z.number().default(0),
});
export type WeaponEquipped = z.infer<typeof WeaponEquippedSchema>;

export const CustomWeaponSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  dano: z.number().default(0),
  turno: z.number().default(0),
  fueReq: z.number().default(0),
  fueReq2M: z.number().default(0),
  critico1: z.string().default('FIL'),
  critico2: z.string().default('-'),
  tipologia1: z.string().default('Espada'),
  tipologia2: z.string().default('-'),
  entereza: z.number().default(10),
  rotura: z.number().default(0),
  presencia: z.number().default(25),
  bonusParada: z.number().default(0),
  bonusEsquiva: z.number().default(0),
  especial: z.string().default(''),
});

export const CustomArmorSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  clase: z.enum(['Blanda', 'Dura', 'Natural']).default('Blanda'),
  localizacion: z.string().default('Camisola'),
  requerimiento: z.number().default(0),
  penNatural: z.number().default(0),
  restMovimiento: z.number().default(0),
  entereza: z.number().default(10),
  presencia: z.number().default(25),
  ta: z.object({
    FIL: z.number().default(0),
    CON: z.number().default(0),
    PEN: z.number().default(0),
    CAL: z.number().default(0),
    ELE: z.number().default(0),
    FRI: z.number().default(0),
    ENE: z.number().default(0),
  }),
});

export const KiTechniqueEffectChoiceSchema = z.object({
  id: z.string(),
  efecto: z.string(),
  opcion: z.string(),
  esPrimario: z.boolean().default(false),
  esElementoOpcional: z.boolean().default(false),
});

export const KiTechniqueDisadvantageChoiceSchema = z.object({
  id: z.string(),
  desventaja: z.string(),
  opcion: z.string(),
});

export const KiTechniqueSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  nivel: z.number().int().min(1).max(3).default(1),
  descripcion: z.string().default(''),
  mantenida: z.boolean().default(false),
  sostenimiento: z.enum(['Ninguno', 'Menor', 'Mayor']).optional(),
  combinable: z.boolean().default(false),
  ataduraElemental: z.string().optional(),
  efectos: z.array(KiTechniqueEffectChoiceSchema).default([]),
  desventajas: z.array(KiTechniqueDisadvantageChoiceSchema).default([]),
  elementos: z.array(z.string()).default([]),
  reduccionCM: z.number().default(0),
  reduccionKi: z.number().default(0),
  kiDistribuido: z.record(z.string(), z.number().min(0)).optional(),
  kiMantDistribuido: z.record(z.string(), z.number().min(0)).optional(),
  escuela: z.string().optional(),
  cmFijo: z.number().optional(),
  kiFijo: z.number().optional(),
});
export type KiTechnique = z.infer<typeof KiTechniqueSchema>;

export const MagicPathEntrySchema = z.object({
  via: z.string(),
  subvia: z.string().default(''),
  zeonInvertido: z.number().min(0).default(0),
});

export const InventoryItemSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  cantidad: z.number().min(0).default(1),
  peso: z.number().min(0).default(0),
  calidad: z.string().default(''),
  ubicacion: z.string().default('Mochila'),
  notas: z.string().default(''),
});

export const CharacterSheetSchema = z.object({
  id: z.string(),
  schemaVersion: z.string().default('8.7.0'),
  createdAt: z.string(),
  updatedAt: z.string(),

  // General (hoja General)
  general: z.object({
    nombre: z.string().default('Nuevo Personaje'),
    jugador: z.string().default(''),
    campana: z.string().default(''),
    raza: z.string().default('Humano'),
    nephilim: z.string().default(''),
    etnia: z.string().default(''),
    sexo: z.string().default('Hombre'),
    altura: z.string().default(''),
    peso: z.string().default(''),
    apariencia: z.number().min(0).max(10).default(5),
    tez: z.string().default(''),
    ojos: z.string().default(''),
    pelo: z.string().default(''),
    edad: z.string().default(''),
    region: z.string().default(''),
    claseSocial: z.string().default(''),
    aplicarRaicesCulturales: z.enum(['No', 'Como bono Especial', 'Como base (No oficial)']).default('No'),
    titulos: z.string().default(''),
    contactos: z.string().default(''),
    monedasOro: z.number().default(0),
    monedasPlata: z.number().default(0),
    monedasCobre: z.number().default(0),
    retratoDataUrl: z.string().default(''),
    idiomas: z.array(z.string()).default(['Latín']),
    idiomasNotas: z.string().default(''),
    experienciaActual: z.number().default(0),
    fama: z.number().default(0),
    gnosis: z.number().default(10),
    usarGnosisComoPD: z.boolean().default(false),
    tipoCriatura: z.string().default('Natural'),
    cercaniaDragon: z.array(z.string()).default([]),
    sueAman: z.boolean().default(false),
  }),

  // Características (Principal!E11:F18)
  stats: z.object({
    AGI: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    CON: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    DES: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    FUE: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    INT: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    PER: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    POD: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
    VOL: z.object({ base: z.number().min(0).max(20), mod: z.number().default(0) }),
  }),
  // Bonos a características por nivel (Principal!H50:H53 y J50:J53)
  bonosCaractNivel: z
    .object({
      AGI: z.number().int().min(0).default(0),
      CON: z.number().int().min(0).default(0),
      DES: z.number().int().min(0).default(0),
      FUE: z.number().int().min(0).default(0),
      INT: z.number().int().min(0).default(0),
      PER: z.number().int().min(0).default(0),
      POD: z.number().int().min(0).default(0),
      VOL: z.number().int().min(0).default(0),
    })
    .default({ AGI: 0, CON: 0, DES: 0, FUE: 0, INT: 0, PER: 0, POD: 0, VOL: 0 }),
  usarCosteCaracteristicas: z.boolean().default(true),
  bonoEspecialTurno: z.number().default(0),
  bonoEspecialVida: z.number().default(0),
  bonoEspecialRegen: z.number().default(0),
  bonoEspecialCansancio: z.number().default(0),
  bonoEspecialResistencias: z.object({
    RF: z.number().default(0),
    RE: z.number().default(0),
    RV: z.number().default(0),
    RM: z.number().default(0),
    RP: z.number().default(0),
  }),
  armaDesarrollada: z.string().default(''),
  desplazamientoEspecial: z.string().default('Suelo'),
  sinAjusteRaza: z.boolean().default(false),
  sinAjusteLegados: z.boolean().default(false),
  sinAjusteArtefactos: z.boolean().default(false),
  sinAjustePDs: z.boolean().default(false),
  ajusteArtefactos: z.boolean().default(false),
  // Reglas opcionales de campaña / Personalización / Resumen
  permitirOmitirRequisitos: z.boolean().default(false),
  nivelSobrenatural: z.enum(['No aplicar', 'Bajo', 'Medio', 'Alto']).default('No aplicar'),
  criaturaConPCs: z.boolean().default(false),
  ventajasHabilidades: z.record(z.string(), z.array(z.string())).default({}),
  vistaLite: z.boolean().default(false),

  // Categorías / Multiclase (PDs!O7:S15)
  categorias: z.array(CategoryEntrySchema).default([{ nombre: 'Novel', nivel: 0 }]),
  reglaLimitePrimarias: z.enum(['Ultimo', 'Combinado', 'MasConveniente', 'Individual']).default('Ultimo'),

  // Ventajas, Desventajas, Legados (Principal)
  ventajas: z.array(z.string()).default([]),
  desventajas: z.array(z.string()).default([]),
  legados: z.array(z.string()).default([]),
  pcExtraManual: z.number().default(0),

  // Criaturas (Habilidades Esenciales y Poderes)
  habilidadesEsenciales: z.array(z.object({ nombre: z.string(), opcion: z.string().default('') })).default([]),
  poderesCriatura: z.array(z.object({ nombre: z.string(), opcion: z.string().default('') })).default([]),

  // Inversiones de PD en Primarias (hasta 5 categorías: índice 0..4)
  pdPrimarias: z.record(z.string(), z.array(z.number().min(0))).default({}),
  bonoEspPrimarias: z.record(z.string(), z.number()).default({}),
  multiplosVidaComprados: z.array(z.number().min(0)).default([0, 0, 0, 0, 0]),
  tablaSobrenatural1: z.string().default(''),
  tablaSobrenatural2: z.string().default(''),
  tablaSobrenaturalPsi: z.string().default(''),

  // Habilidades secundarias (PDs!K129:AD184)
  pdSecundarias: z.record(z.string(), z.array(z.number().min(0))).default({}),
  bonoNatSecundarias: z.record(z.string(), z.number().min(0)).default({}), // PDs!W (multiplica bono característica)
  habNatSecundarias: z.record(z.string(), z.number().min(0)).default({}), // PDs!X (+10 por cada Hab. Natural)
  bonoNovelSecundarias: z.record(z.string(), z.number().min(0)).default({}), // PDs!Y (+10 por cada bono Novel)
  bonoEspSecundarias: z.record(z.string(), z.number()).default({}),
  especialidadesSecundarias: z.record(z.string(), z.string()).default({}),
  nombresSecundariasExtra: z.array(z.string()).default(['#1', '#2', '#3', '#4', '#5']),

  // Combate, Armas, Armaduras, Tablas, Artes Marciales, Ars Magnus
  combate: z.object({
    armaduras: z.array(ArmorEquippedSchema).default([]),
    yelmo: z.string().default(''),
    yelmoCalidad: z.number().default(0),
    armas: z.array(WeaponEquippedSchema).default([]),
    armasPersonalizadas: z.array(CustomWeaponSchema).default([]),
    armadurasPersonalizadas: z.array(CustomArmorSchema).default([]),
    tablasArmas: z.array(z.object({ tabla: z.string(), opcion: z.string().default(''), catIdx: z.number().default(0) })).default([]),
    tablasEstilo: z.array(z.object({ nombre: z.string(), cantidad: z.number().default(1), catIdx: z.number().default(0) })).default([]),
    artesMarciales: z.array(z.string()).default([]),
    tablasArmasAM: z.array(z.string()).default([]),
    arsMagnus: z.array(z.string()).default([]),
    equipoArtesMarciales: z.string().default('Sin equipo'),
    calidadEquipoAM: z.number().default(0),
    modATA: z.number().default(0),
    modFisico: z.number().default(0),
  }),

  // Ki y Némesis (Ki + Creación de Técnicas)
  ki: z.object({
    unificacion: z.enum(['Sí', 'No']).default('Sí'),
    habilidadesActivas: z.array(z.string()).default([]),
    nemesisActivas: z.array(z.string()).default([]),
    limites: z.array(z.string()).default([]),
    sellosDragon: z.array(z.object({ elemento: z.string(), nivel: z.enum(['Menor', 'Mayor']) })).default([]),
    espDeteccionKi: z.number().default(0),
    espOcultacionKi: z.number().default(0),
    tecnicas: z.array(KiTechniqueSchema).default([]),
  }),

  // Magia y Convocación (Místicos + Metamagia)
  misticos: z.object({
    vias: z.array(MagicPathEntrySchema).default([]),
    conjurosVia: z.array(z.string()).default([]),
    conjurosLibreAcceso: z.array(z.object({ via: z.string(), nombre: z.string(), nivelVia: z.number() })).default([]),
    especialidadConjurador: z.string().default(''),
    teorema: z.string().default('General'),
    invocaciones: z.array(z.string()).default([]),
    desequilibrioOfensivo: z.number().default(0), // Místicos!Q14 (-30..+30)
    bonoEspZeon: z.number().default(0),
    bonoEspACT: z.number().default(0),
    bonoEspConvocar: z.number().default(0),
    bonoEspControlar: z.number().default(0),
    bonoEspAtar: z.number().default(0),
    bonoEspDesconvocar: z.number().default(0),
    usarMetamagia: z.boolean().default(true),
    metamagiaActiva: z.array(z.string()).default([]),
    zeonOfudas: z.number().default(0),
    mantenimientosActivos: z.number().default(0),
  }),

  // Sheele (Arcana Exxet)
  sheele: z.object({
    vinculada: z.enum(['No', 'Sí', 'Sí (Familiar)']).default('No'),
    tipo: z.string().default('Aire'),
    nombre: z.string().default(''),
    mejorasActivas: z.array(z.string()).default([]),
    habilidadesPuntos: z.record(z.string(), z.number().min(0)).default({}),
    bonoEspStats: z.record(z.string(), z.number()).default({}),
    bonoEspRegen: z.number().default(0),
    bonoEspMov: z.number().default(0),
  }),

  // Psíquicos
  psiquicos: z.object({
    disciplinas: z.array(z.string()).default([]),
    cvPotencial: z.number().int().min(0).max(10).default(0),
    cvInnatos: z.number().int().min(0).default(0),
    poderes: z.array(z.object({ nombre: z.string(), cvBonus: z.number().min(0).default(0) })).default([]),
    innatosActivos: z.array(z.string()).default([]),
    patronesMentales: z.array(z.string()).default([]),
  }),

  // Elan
  elan: z.object({
    entradas: z.array(z.object({
      deidad: z.string(),
      valor: z.number().min(0).max(100),
      dones: z.array(z.string()).default([]),
    })).default([]),
    personalizadoNombre: z.string().default(''),
    personalizadoDones: z.array(z.object({ nombre: z.string(), elanMin: z.number(), coste: z.number(), descripcion: z.string() })).default([]),
  }),

  // Inventario y Notas
  inventario: z.array(InventoryItemSchema).default([]),
  notas: z.object({
    principal: z.string().default(''),
    poderes: z.string().default(''),
    pds: z.string().default(''),
    equipoCombate: z.string().default(''),
    capacidadesCombate: z.string().default(''),
    ki: z.string().default(''),
    misticos: z.string().default(''),
    sheele: z.string().default(''),
    psiquicos: z.string().default(''),
    personalizacion: z.string().default(''),
  }),

  // Configuración de visibilidad / exportación PDF (Resumen BtnKi/BtnMagia/BtnPsiquica/BtnPoderes + ExportPDF flags)
  preferencias: z.object({
    mostrarKi: z.boolean().default(true),
    mostrarMagia: z.boolean().default(true),
    mostrarPsiquica: z.boolean().default(true),
    mostrarPoderes: z.boolean().default(true),
    pdfMostrarIdiomas: z.boolean().default(true),
    pdfMostrarNotas: z.boolean().default(true),
    pdfMostrarEquipo: z.boolean().default(true),
    pdfMostrarSheele: z.boolean().default(false),
    pdfAhorrarTinta: z.boolean().default(false),
  }),

  // Estado dinámico de Modo Partida en vivo (no afecta cálculos base salvo fatiga/penalizadores si se sincroniza)
  partida: z.object({
    pvActual: z.number().nullable().default(null),
    cansancioActual: z.number().nullable().default(null),
    zeonActual: z.number().nullable().default(null),
    kiActual: z.number().nullable().default(null),
    kiPorStatActual: z.record(z.string(), z.number()).default({}),
    modTemporalATA: z.number().default(0),
    modTemporalFisico: z.number().default(0),
    notasSesion: z.string().default(''),
  }),
});

export type CharacterSheet = z.infer<typeof CharacterSheetSchema>;
export type KiTechniqueOutput = {
  id: string;
  nombre: string;
  nivel: number;
  cmBase: number;
  cmReducido: number;
  cmFinal: number;
  costeKiTotal: number;
  mantenimiento: number;
  sostenimientoMenor: number;
  sostenimientoMayor: number;
  esValida: boolean;
  errores: string[];
};
