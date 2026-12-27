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
  slotExcel: z.number().int().min(1).max(8).optional(),
  municion: z.string().optional(),
  calidadMunicion: z.number().optional(),
  esEscudo: z.boolean().optional(),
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
  conocida: z.boolean().optional(),
  atributo: z.string().optional(),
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
  mantenimientoTipo: z.enum(['-', 'Mantenido', 'Sostenimiento Menor', 'Sostenimiento Mayor']).optional(),
  kiDistribuido: z.record(z.string(), z.number().min(0)).optional(),
  kiMantDistribuido: z.record(z.string(), z.number().min(0)).optional(),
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
  modKiDistribuido: z.record(z.string(), z.number()).optional(),
  equipada: z.boolean().optional(),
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
export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const CustomKiEffectSchema = z.object({
  efecto: z.string().default(''),
  tipo: z.string().default(''),
  clase: z.string().default(''),
  carPrimaria: z.string().default(''),
  carOpcionales: z.string().default(''),
  elemAfines: z.array(z.string()).default([]),
  coste1: z.number().default(0),
  coste2: z.number().default(0),
  cm: z.number().default(0),
  mant: z.number().default(0),
  sMe: z.number().default(0),
  sMa: z.number().default(0),
  nv: z.number().default(0),
});

export const CustomPuppetSchema = z.object({
  nombre: z.string().default(''),
  tamano: z.enum(['Minúsculo', 'Pequeño', 'Medio', 'Grande', 'Enorme']).default('Medio'),
  enjambre: z.boolean().default(false),
  calidad: z.string().default('Medio'),
  pvs: z.number().default(0),
  ta: z.number().default(0),
  cualidadesDisponibles: z.number().default(0),
  agiBase: z.number().default(0),
  agiEsp: z.number().default(0),
  desBase: z.number().default(0),
  desEsp: z.number().default(0),
  fueBase: z.number().default(0),
  fueEsp: z.number().default(0),
  cualidadesExtra: z.string().default(''),
  arma1: z.string().default(''),
  arma1Manos: z.string().default('A 1 mano'),
  arma2: z.string().default(''),
  arma2Manos: z.string().default('A 1 mano'),
  bonoHA: z.number().default(0),
  bonoHD: z.number().default(0),
  bonoTurno: z.number().default(0),
  bonoDano: z.number().default(0),
});

export const PersonalizacionDataSchema = z.object({
  raicesBono1: z.string().default(''),
  raicesBono2: z.string().default(''),
  raicesPersRegion: z.string().default(''),
  raicesPersClase: z.string().default(''),
  raicesPersBono1: z.string().default(''),
  raicesPersBono2: z.string().default(''),
  lenguasPers: z.array(z.string()).default([]),
  ventajasPers: z.array(z.object({ nombre: z.string(), coste: z.number().default(0) })).default([]),
  incluirVentajasEspeciales: z.boolean().default(false),
  habEsencialesPers: z.array(z.object({ nombre: z.string(), gnosis: z.number().default(0), pds: z.number().default(0) })).default([]),
  poderesCriaturaPers: z.array(z.object({ nombre: z.string(), gnosis: z.number().default(0), pds: z.number().default(0) })).default([]),
  armasNaturalesCrit1: z.string().default('-'),
  armasNaturalesCrit2: z.string().default('-'),
  turakCercania: z.string().default(''),
  vetala: z.object({
    atributoExtasis: z.string().default(''),
    aplicarExtasis: z.boolean().default(false),
    aplicarNocturno: z.boolean().default(false),
    aplicarBienAlimentado: z.boolean().default(false),
  }).default({ atributoExtasis: '', aplicarExtasis: false, aplicarNocturno: false, aplicarBienAlimentado: false }),
  ebudan: z.object({
    sueAmanEstado: z.string().default('No Cumplido'),
    trascendido: z.boolean().default(false),
  }).default({ sueAmanEstado: 'No Cumplido', trascendido: false }),
  tuanDalyr: z.object({
    bonosTransformacion: z.array(z.string()).default(['', '', '', '']),
    transformado: z.boolean().default(false),
    faseLunar: z.enum(['Afín', 'Neutra', 'Opuesta']).default('Neutra'),
  }).default({ bonosTransformacion: ['', '', '', ''], transformado: false, faseLunar: 'Neutra' }),
  efectosKiPers: z.array(CustomKiEffectSchema).default([]),
  desventajasKiPers: z.array(z.object({ nombre: z.string(), reduccionCM: z.number().default(0), clase: z.string().default(''), nivel: z.number().default(0) })).default([]),
  erebus: z.object({
    demiurgo: z.array(z.string()).default([]),
    influjo: z.array(z.string()).default([]),
  }).default({ demiurgo: [], influjo: [] }),
  elanPers: z.object({
    menor50: z.string().default(''),
    mayor50: z.string().default(''),
    penalizadores: z.string().default(''),
  }).default({ menor50: '', mayor50: '', penalizadores: '' }),
  modSinArmas: z.object({
    turno: z.number().default(0),
    ha: z.number().default(0),
    hd: z.number().default(0),
    dano: z.number().default(0),
  }).default({ turno: 0, ha: 0, hd: 0, dano: 0 }),
  tablasArmasPers: z.object({
    tabla: z.string().default(''),
    armas: z.array(z.string()).default(['', '', '', '', '']),
  }).default({ tabla: '', armas: ['', '', '', '', ''] }),
  invocacionesPers: z.array(z.object({ nombre: z.string(), dif: z.number().default(0), zeon: z.number().default(0) })).default([]),
  conjurosEspecializados: z.array(z.object({ limite: z.number().default(0), conjuro: z.string().default(''), nivel: z.number().default(0) })).default([]),
  familiarDemonio: z.object({
    activo: z.boolean().default(false),
    dones: z.array(z.string()).default([]),
  }).default({ activo: false, dones: [] }),
  patronesMentalesPers: z.array(z.object({
    nombre: z.string().default(''),
    coste: z.number().default(0),
    coste2: z.number().default(0),
    descripcion: z.string().default(''),
    bonificadores: z.string().default(''),
    penalizadores: z.string().default(''),
  })).default([]),
  legadosPers: z.array(z.object({ nombre: z.string(), coste: z.number().default(0) })).default([]),
  arsMagnusPers: z.array(z.object({ nombre: z.string(), pd: z.number().default(0), cm: z.number().default(0) })).default([]),
  armasNaturalesOpciones: z.array(z.string()).default(['', '', '', '']),
  sagittariusMagister: z.array(z.string()).default(['', '', '']),
  cancerMagister: z.array(z.string()).default(['', '', '']),
  proyExclusivo: z.boolean().default(false),
  sangreKamiArma: z.string().default(''),
  sangreKamiBonoKi: z.number().default(0),
  marionetas: z.array(CustomPuppetSchema).default([
    { nombre: 'Marioneta 1', tamano: 'Medio', enjambre: false, calidad: 'Medio', pvs: 40, ta: 2, cualidadesDisponibles: 0, agiBase: 0, agiEsp: 0, desBase: 0, desEsp: 0, fueBase: 0, fueEsp: 0, cualidadesExtra: '', arma1: '', arma1Manos: 'A 1 mano', arma2: '', arma2Manos: 'A 1 mano', bonoHA: 0, bonoHD: 0, bonoTurno: 0, bonoDano: 0 },
    { nombre: 'Marioneta 2', tamano: 'Medio', enjambre: false, calidad: 'Medio', pvs: 0, ta: 0, cualidadesDisponibles: 0, agiBase: 0, agiEsp: 0, desBase: 0, desEsp: 0, fueBase: 0, fueEsp: 0, cualidadesExtra: '', arma1: '', arma1Manos: 'A 1 mano', arma2: '', arma2Manos: 'A 1 mano', bonoHA: 0, bonoHD: 0, bonoTurno: 0, bonoDano: 0 },
    { nombre: 'Marioneta 3', tamano: 'Medio', enjambre: false, calidad: 'Medio', pvs: 0, ta: 0, cualidadesDisponibles: 0, agiBase: 0, agiEsp: 0, desBase: 0, desEsp: 0, fueBase: 0, fueEsp: 0, cualidadesExtra: '', arma1: '', arma1Manos: 'A 1 mano', arma2: '', arma2Manos: 'A 1 mano', bonoHA: 0, bonoHD: 0, bonoTurno: 0, bonoDano: 0 },
  ]),
});
export type PersonalizacionData = z.infer<typeof PersonalizacionDataSchema>;

export const DEFAULT_PERSONALIZACION: PersonalizacionData = PersonalizacionDataSchema.parse({});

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
    aparienciaTexto: z.string().optional(),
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
    monedasOroTexto: z.string().optional(),
    monedasPlataTexto: z.string().optional(),
    monedasCobreTexto: z.string().optional(),
    joyasYOtros: z.string().optional(),
    retratoDataUrl: z.string().default(''),
    imagenAdicionalDataUrl: z.string().optional(),
    idiomas: z.array(z.string()).default(['Latín']),
    idiomasNotas: z.string().default(''),
    experienciaActual: z.number().default(0),
    expIncremental: z.boolean().optional(),
    particularidades: z.string().optional(),
    personalidad: z.string().optional(),
    suenos: z.string().optional(),
    historia: z.string().optional(),
    artefactos: z.array(z.object({ id: z.string(), nombre: z.string(), descripcion: z.string().default('') })).optional(),
    fama: z.number().default(0),
    famaAudacia: z.number().optional(),
    famaCobardia: z.number().optional(),
    famaHonorabilidad: z.number().optional(),
    famaInfamia: z.number().optional(),
    famaHabilidad: z.number().optional(),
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
  ajusteLegadosComoNivel: z.boolean().default(true), // Principal!Y24 ("Sí"=+1 Nivel, "No"=+1 PC por legado salvo Armas Naturales 2)
  sinAjusteArtefactos: z.boolean().default(false),
  sinAjustePDs: z.boolean().default(false),
  ajusteArtefactos: z.boolean().default(false),
  // Reglas opcionales de campaña / Personalización / Resumen
  permitirOmitirRequisitos: z.boolean().default(false),
  avisosOcultos: z.array(z.string()).default([]),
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
  atributosSecundariasExtra: z.array(z.string()).optional(),

  // Combate, Armas, Armaduras, Tablas, Artes Marciales, Ars Magnus
  combate: z.object({
    armaduras: z.array(ArmorEquippedSchema).default([]),
    yelmo: z.string().default(''),
    yelmoCalidad: z.number().default(0),
    armas: z.array(WeaponEquippedSchema).default([]),
    armasPersonalizadas: z.array(CustomWeaponSchema).default([]),
    armadurasPersonalizadas: z.array(CustomArmorSchema).default([]),
    tablasArmas: z.array(z.object({ tabla: z.string(), opcion: z.string().default(''), catIdx: z.number().default(0), pdPorCat: z.array(z.number().min(0)).optional() })).default([]),
    tablasEstilo: z.array(z.object({ nombre: z.string(), cantidad: z.number().default(1), catIdx: z.number().default(0), pdPorCat: z.array(z.number().min(0)).optional() })).default([]),
    artesMarciales: z.array(z.string()).default([]),
    tablasArmasAM: z.array(z.string()).default([]),
    arsMagnus: z.array(z.string()).default([]),
    combateArmasAdicionales: z.array(z.object({ manoHabil: z.string(), manoTorpe: z.string() })).optional(),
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
    conjurosViaDetalle: z.array(z.object({ via: z.string(), nombre: z.string(), nivel: z.number() })).optional(),
    conjurosLibreAcceso: z.array(z.object({ via: z.string(), nombre: z.string(), nivelVia: z.number() })).default([]),
    conjurosActivos: z.array(z.object({ nombre: z.string(), zeonDiario: z.number() })).optional(),
    especialidadConjurador: z.string().default(''),
    teorema: z.string().default('General'),
    invocaciones: z.array(z.string()).default([]),
    invocacionesDetalle: z.array(z.object({ nombre: z.string(), zeon: z.number() })).optional(),
    desequilibrioOfensivo: z.number().default(0), // Místicos!Q14 (-30..+30)
    bonoEspZeon: z.number().default(0),
    bonoEspACT: z.number().default(0),
    bonoEspConvocar: z.number().default(0),
    bonoEspControlar: z.number().default(0),
    bonoEspAtar: z.number().default(0),
    bonoEspDesconvocar: z.number().default(0),
    contenedorZeon: z.number().optional(),
    amplificadorZeon: z.number().optional(),
    usarMetamagia: z.boolean().default(true),
    metamagiaActiva: z.array(z.string()).default([]),
    zeonOfudas: z.number().default(0),
    mantenimientosActivos: z.number().default(0),
    grimorioViaSeleccionada: z.string().optional(),
    grimorioViaSubvia: z.string().optional(),
    grimorioViaColores: z.boolean().optional(),
    grimorioMagiaConjuro: z.string().optional(),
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
    // Tablas!$L$1104:$L$1113 (Tabla_PotPsitporCV): 10 escalones de 1 (+10) hasta 55 (+100) CV.
    cvPotencial: z.number().int().min(0).max(55).default(0),
    cvInnatos: z.number().int().min(0).default(0),
    cristalPsi: z.number().min(0).optional(),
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
    extraExcel: z.array(z.object({ hoja: z.string(), celda: z.string(), valor: z.string() })).optional(),
  }),

  // Datos completos de la hoja Personalización del Excel (opcional para compatibilidad retroactiva)
  personalizacion: PersonalizacionDataSchema.optional(),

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
    mostrarCombateDesarmado: z.boolean().optional(),
    mostrarLibreAcceso: z.boolean().optional(),
    mostrarConjurosSeleccionados: z.boolean().optional(),
    mostrarMetamagia: z.boolean().optional(),
    ordenSecundarias: z.string().optional(),
    mostrarTodasSecundarias: z.boolean().optional(),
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
    estadosActivos: z.array(z.string()).default([]),
    penalizadorGlobal: z.number().default(0),
    sangradoPorAsalto: z.number().min(0).default(0),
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
