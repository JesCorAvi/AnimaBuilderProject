import { z } from 'zod';

export const PdfMetaSchema = z.object({
  descripcionPdf: z.string().optional(),
  fuentePdf: z.string().optional(),
  paginaPdf: z.number().int().positive().optional(),
});

export const CoreTablesSchema = z.object({
  bonoStats: z.array(z.object({ value: z.number(), bonus: z.number(), cost: z.number() })),
  fuerza: z.array(
    z.object({
      fue: z.number(),
      bonusRotura: z.number(),
      pesoNatural: z.number(),
      cargaMaxima: z.number(),
    }),
  ),
  alcanceFUE: z.array(
    z.object({ fue: z.number(), alcanceExtra: z.number(), calidadArma: z.string() }),
  ),
  acumulaciones: z.array(z.object({ value: z.number(), accum: z.number() })),
  regeneracion: z.array(
    z.object({
      con: z.number(),
      regeneracion: z.number(),
      descansando: z.string(),
      unidad: z.string(),
      redNegativos: z.string(),
      especial: z.string(),
    }),
  ),
  tipoMovimiento: z.array(z.object({ agi: z.number(), movimiento: z.string() })),
  valoresBase: z.array(
    z.object({ stat: z.number(), pvZeon: z.number(), actBase: z.number() }),
  ),
  numAcciones: z.array(z.object({ desPlusAgi: z.number(), numAcciones: z.number() })),
  limiteSecundarias: z.array(z.object({ valor: z.number(), limite: z.number() })),
  dificultades: z.array(z.object({ valor: z.number(), codigo: z.string() })),
  gnosis: z.array(z.object({ gnosis: z.number(), pds: z.number(), pcs: z.number() })),
  cordura: z.array(
    z.object({ sumStats: z.number(), saludMental: z.string(), umbral: z.string() }),
  ),
  fama: z.array(
    z.object({ fama: z.number(), reconocimiento: z.string(), umbral: z.string() }),
  ),
  idiomasPorInt: z.array(z.object({ int: z.number(), numIdiomas: z.number() })),
  creacionSeres: z.array(
    z.object({
      fuePlusCon: z.number(),
      tamano: z.string(),
      turnoBase: z.number(),
      tipoMovimiento: z.number(),
      multAcum: z.number(),
      armadura: z.number(),
      atFisico: z.number(),
      armaNatural: z.number(),
      rotura: z.number(),
      entereza: z.number(),
    }),
  ),
  expTotal: z.array(z.object({ nivel: z.number(), porAjuste: z.array(z.number()).length(11) })),
  expNecesaria: z.array(
    z.object({ nivel: z.number(), porAjuste: z.array(z.number()).length(11) }),
  ),
  generos: z.array(z.string()),
  etnias: z.array(z.string()),
  clasesSociales: z.array(z.string()),
  regiones: z.array(z.string()),
  opcionesAplicacionRC: z.array(z.string()),
  cercaniaDragon: z.array(z.string()),
  tiposSer: z.array(z.string()),
  lenguas: z.array(z.object({ nombre: z.string(), tipo: z.string() })),
  armaDistinta: z.array(z.object({ tipo: z.string(), penalizador: z.number() })),
  armasEnormes: z.array(
    z.object({
      tamanoArma: z.string(),
      tamanoMinimo: z.number(),
      tamanoNoPen: z.number(),
      fueExtra: z.number(),
      multDano: z.number(),
      enterezaExtra: z.number(),
      roturaExtra: z.number(),
    }),
  ),
  calidades: z.array(z.number()),
  equipoArtesMarciales: z.array(
    z.object({
      nombre: z.string(),
      bonoDano: z.number(),
      penTurno: z.number(),
      penHaHd: z.number(),
    }),
  ),
  caracteristicasGeminis: z.array(
    z.object({
      dificultad: z.string(),
      resistenciaPv: z.number(),
      ta: z.number(),
      cualidades: z.number(),
    }),
  ),
  tablasArmas: z.array(
    z.object({ nombre: z.string(), coste: z.number(), descripcion: z.string() }),
  ),
  armasArquetipicas: z.array(
    z.object({
      nombre: z.string(),
      coste: z.number(),
      armasTexto: z.string(),
      armas: z.array(z.string()),
    }),
  ),
  tipologias: z.array(
    z.object({
      nombre: z.string(),
      coste: z.number(),
      armasTexto: z.string(),
      armas: z.array(z.string()),
    }),
  ),
  tablasSobrenat: z.array(
    z.object({ nombre: z.string(), coste: z.number(), descripcion: z.string() }),
  ),
  limitesKi: z.array(
    z.object({ nombre: z.string(), coste: z.number(), descripcion: z.string() }),
  ),
  elementosKi: z.array(z.object({ elemento: z.string(), critico: z.string() })),
  criticos: z.array(z.string()),
  localizacionesArmadura: z.array(z.string()),
  tiposArmadura: z.array(z.string()),
  manosArma: z.array(z.string()),
  tiposAccion: z.array(z.string()),
  altPaladin: z.array(z.string()),
  sueAmanOpciones: z.array(z.string()),
  siNo: z.array(z.string()),
});

export const RaceSchema = PdfMetaSchema.extend({
  nombre: z.string(),
  esNephilim: z.boolean(),
  resistencias: z.object({
    RF: z.number(),
    RE: z.number(),
    RV: z.number(),
    RM: z.number(),
    RP: z.number(),
  }),
  ajusteNivel: z.number(),
  caracteristicas: z.object({
    AGI: z.number(),
    CON: z.number(),
    DES: z.number(),
    FUE: z.number(),
    INT: z.number(),
    PER: z.number(),
    POD: z.number(),
    VOL: z.number(),
  }),
  tamano: z.number(),
  regeneracion: z.number(),
  cansancio: z.number(),
  natura: z.number(),
  descripciones: z.string(),
});
export const RacesSchema = z.array(RaceSchema);

export const CategoriesSchema = z.object({
  headers: z.array(z.string()),
  bonosCatBaseHeaders: z.array(z.string()),
  categorias: z.array(
    z.object({
      nombre: z.string(),
      arquetipo1: z.string(),
      arquetipo2: z.string(),
      arquetipo: z.string(),
      columnas: z.record(z.string(), z.union([z.number(), z.string()])),
    }),
  ),
});

export const SecondarySkillSchema = z.object({
  orden: z.number().int(),
  nombre: z.string(),
  oficial: z.boolean(),
  grupo: z.string(),
  caracteristica: z.string(),
  filaPDs: z.number().int(),
});
export const SecondarySkillsSchema = z.array(SecondarySkillSchema);

export const CulturalRootsSchema = z.object({
  habilidades: z.array(z.string()),
  raices: z.array(
    z.object({
      clave: z.string(),
      region: z.string(),
      claseSocial: z.string(),
      bonos: z.record(z.string(), z.number()),
      bonosEspecializados: z
        .record(z.string(), z.object({ valor: z.number(), texto: z.string() }))
        .optional(),
    }),
  ),
});

export const AdvantageItemSchema = PdfMetaSchema.extend({
  fila: z.number().int(),
  nombre: z.string(),
  coste: z.number(),
  seccion: z.string(),
  tipo: z.string(),
  esDesventaja: z.boolean(),
  implementada: z.string(),
});

export const BloodLegacyTableSchema = z.object({
  titulo: z.string(),
  columnas: z.tuple([z.string(), z.string()]),
  filas: z.array(z.tuple([z.string(), z.string()])),
});

export const BloodLegacySchema = PdfMetaSchema.extend({
  fila: z.number().int(),
  nombre: z.string(),
  coste: z.number(),
  descripcion: z.string(),
  poderes: z.array(z.string()).optional(),
  resumenEfectos: z.string().optional(),
  notaCoste: z.string().optional(),
  sinRecargoPC: z.boolean().optional(),
  tablaOpciones: z.array(BloodLegacyTableSchema).optional(),
});

export const AdvantagesSchema = z.object({
  ventajasYDesventajas: z.array(AdvantageItemSchema),
  legadosDeSangre: z.array(BloodLegacySchema),
});

export const TASchema = z.object({
  FIL: z.number(),
  CON: z.number(),
  PEN: z.number(),
  CAL: z.number(),
  ELE: z.number(),
  FRI: z.number(),
  ENE: z.number(),
});

export const EquipmentSchema = z.object({
  armaduras: z.array(
    z.object({
      nombre: z.string(),
      categoria: z.string(),
      requerimiento: z.number(),
      penNatural: z.number(),
      restMovimiento: z.number(),
      entereza: z.number(),
      presencia: z.number(),
      localizacion: z.string(),
      clase: z.string(),
      ta: TASchema,
    }),
  ),
  yelmos: z.array(
    z.object({
      nombre: z.string(),
      requerimiento: z.number(),
      penPercepcion: z.number(),
      entereza: z.number(),
      presencia: z.number(),
      localizacion: z.string(),
      clase: z.string(),
      ta: TASchema,
    }),
  ),
  armasYEscudos: z.array(
    z.object({
      fila: z.number().int(),
      nombre: z.string(),
      categoria: z.string(),
      dano: z.number(),
      turno: z.number(),
      fueReq: z.number(),
      fueReq2M: z.number(),
      critico1: z.string(),
      critico2: z.string(),
      tipoArma: z.string(),
      tipologia1: z.string(),
      tipologia2: z.string(),
      entereza: z.number(),
      rotura: z.number(),
      presencia: z.number(),
      bonusParada: z.number(),
      bonusEsquiva: z.number(),
      cadencia: z.string(),
      recarga: z.string(),
      alcance: z.string(),
      fuerzaProyectil: z.string(),
      especial: z.string(),
      tamano: z.string(),
      atrDano: z.number(),
    }),
  ),
  municiones: z.array(z.object({ arma: z.string(), compatible: z.array(z.string()) })),
});

export const CombatArtsSchema = z.object({
  artesMarciales: z.array(
    PdfMetaSchema.extend({
      fila: z.number().int(),
      nombre: z.string(),
      categoria: z.string(),
      danoBase: z.number(),
      bonoDano: z.number(),
      cmTotal: z.number(),
      bonoAtaque: z.number(),
      bonoEsquiva: z.number(),
      bonoParada: z.number(),
      bonoTurno: z.number(),
      bonoEntereza: z.number(),
      bonoRotura: z.number(),
      especial: z.string(),
      critico1: z.string(),
      critico2: z.string(),
      bonoMaestroAt: z.number(),
      bonoMaestroDef: z.number(),
      danoMaximo: z.number(),
      ha: z.number(),
      he: z.number(),
      hp: z.number(),
    }),
  ),
  tablasArmasAM: z.array(
    z.object({
      nombre: z.string(),
      categoria: z.string(),
      coste: z.number(),
      descripcion: z.string(),
      ha: z.number(),
      he: z.number(),
      hp: z.number(),
      arteMarcial: z.string(),
    }),
  ),
  tablasEstilo: z.array(
    z.object({
      nombre: z.string(),
      coste: z.number(),
      repetible: z.boolean(),
      descripcion: z.string(),
      descripcionMultiple: z.string(),
    }),
  ),
  arsMagnus: z.array(
    PdfMetaSchema.extend({
      fila: z.number().int(),
      nombre: z.string(),
      categoria: z.string(),
      pd: z.number(),
      cm: z.number(),
      descripcion: z.string(),
    }),
  ),
  listaArtesMarciales: z.array(z.string()),
  gradosBasicas: z.array(z.string()),
  gradosAvanzadas: z.array(z.string()),
});

export const KiAbilitySchema = PdfMetaSchema.extend({
  fila: z.number().int(),
  nombre: z.string(),
  costeCM: z.number().int(),
  profundidad: z.number().int().optional(),
  rama: z.enum(['Ki', 'Némesis']),
});

export const KiTechniquesSchema = z.object({
  efectosOpciones: z.array(
    z.object({
      fila: z.number().int(),
      grupo: z.string(),
      efecto: z.string(),
      opcion: z.string(),
      costeKi1: z.number(),
      costeKi2: z.number(),
      cm: z.number(),
      mantenimiento: z.number(),
      sostenimientoMenor: z.number(),
      sostenimientoMayor: z.number(),
      nivelMinimo: z.number(),
      referencia: z.string(),
    }),
  ),
  efectosDefs: z.array(
    z.object({
      nombre: z.string(),
      categoria: z.string(),
      refOpciones: z.string(),
      tipo: z.string(),
      clase: z.string(),
      caracteristicas: z.string(),
      elementos: z.array(z.string()),
      todosElementos: z.string(),
    }),
  ),
  desventajasOpciones: z.array(
    z.object({
      fila: z.number().int(),
      grupo: z.string(),
      desventaja: z.string(),
      opcion: z.string(),
      cm: z.number(),
      nivelMinimo: z.number(),
      referencia: z.string(),
    }),
  ),
  desventajasDefs: z.array(
    z.object({
      nombre: z.string(),
      refOpciones: z.string(),
      clase: z.string(),
    }),
  ),
  reduccionCM: z.array(z.number()),
  reduccionKi: z.array(z.number()),
  elementos: z.array(z.string()),
  habilidadesKi: z.array(KiAbilitySchema),
  habilidadesNemesis: z.array(KiAbilitySchema),
});

export const SpellSchema = PdfMetaSchema.extend({
  fila: z.number().int(),
  id: z.string(),
  nombre: z.string(),
  seccion: z.string(),
  via: z.string(),
  nivel: z.number(),
  diario: z.string(),
  tipo: z.string(),
  accion: z.string(),
  intReq: z.object({
    base: z.number(),
    intermedio: z.number(),
    avanzado: z.number(),
    arcano: z.number(),
  }),
  zeon: z.object({
    base: z.number(),
    intermedio: z.number(),
    avanzado: z.number(),
    arcano: z.number(),
  }),
  mantenimiento: z.object({
    base: z.string(),
    intermedio: z.string(),
    avanzado: z.string(),
    arcano: z.string(),
  }),
  grados: z.object({
    base: z.string(),
    intermedio: z.string(),
    avanzado: z.string(),
    arcano: z.string(),
  }),
  efecto: z.string(),
  viasCerradas: z.array(z.string()),
});

export const MagicSchema = z.object({
  vias: z.array(
    z.object({ nombre: z.string(), tipo: z.string(), opuestas: z.array(z.string()) }),
  ),
  subviasProhibidas: z.array(
    z.object({ nombre: z.string(), viasProhibidas: z.array(z.string()) }),
  ),
  subviasPermitidasPorVia: z.record(z.string(), z.array(z.string())),
  nivelMagia: z.array(z.object({ int: z.number(), nivelMagia: z.number() })),
  numConjurosLA: z.array(
    z.object({ nivelVia: z.number(), viaMayor: z.number(), viaMenor: z.number() }),
  ),
  magiaInnata: z.array(z.object({ act: z.number(), potencial: z.number() })),
  costeConjuros: z.array(z.object({ nivelConjuro: z.number(), coste: z.number() })),
  magiaNaturalDifBase: z.array(z.object({ nivelEfecto: z.number(), controlPod: z.number() })),
  teoremas: z.array(z.string()),
  especialidadesConjurador: z.array(z.string()),
  tiposConjuro: z.array(z.string()),
  invocaciones: z.array(z.object({ nombre: z.string(), categoria: z.string() })),
  conjuros: z.array(SpellSchema),
});

export const MetamagicSchema = z.array(
  z.object({
    fila: z.number().int(),
    col: z.number().int(),
    nombre: z.string(),
    costeNivel: z.number(),
    nivelArquetipo: z.number().nullable(),
  }),
);

export const SheeleSchema = z.object({
  tipos: z.array(
    z.object({
      tipo: z.string(),
      nombrePorDefecto: z.string(),
      stats: z.record(z.string(), z.number()),
    }),
  ),
  vinculadaOpciones: z.array(z.string()),
  escalaZeon: z.array(z.object({ controlar: z.number(), zeonMaximo: z.number() })),
  mejoras: z.array(
    z.object({
      fila: z.number().int(),
      nombre: z.string(),
      grupo: z.string(),
      enCuadroPoderes: z.boolean(),
      descripcion: z.string(),
    }),
  ),
  poderesBase: z.array(
    z.object({
      tipo: z.string(),
      poderes: z.array(z.string()),
      descripciones: z.record(z.string(), z.string()),
    }),
  ),
});

export const PsychicPowerSchema = PdfMetaSchema.extend({
  fila: z.number().int(),
  nombre: z.string(),
  disciplina: z.string(),
  nivel: z.number(),
  mantenido: z.string(),
  accion: z.string(),
  efectos: z.record(z.string(), z.string()),
  bonos: z.record(z.string(), z.string()).nullable(),
});

export const PsychicSchema = z.object({
  disciplinas: z.array(z.object({ nombre: z.string(), modificador: z.string() })),
  potencialPorVol: z.array(z.object({ vol: z.number(), potencial: z.number() })),
  potencialPorCV: z.array(z.object({ cvs: z.number(), bonusPotPsi: z.number() })),
  patronesMentales: z.array(
    z.object({
      nombre: z.string(),
      coste: z.number(),
      coste2: z.number(),
      descripcion: z.string(),
      opuesto: z.string(),
      penalizador: z.string(),
      bonos: z.string(),
    }),
  ),
  poderes: z.array(PsychicPowerSchema),
  poderesMatriciales: z.array(z.string()),
});

export const CreaturesSchema = z.object({
  habilidadesEsenciales: z.array(
    z.object({
      fila: z.number().int(),
      nombre: z.string(),
      categoria: z.string(),
      gnosis: z.number(),
      coste: z.number(),
      implementada: z.string(),
      descripcion: z.string().optional(),
    }),
  ),
  poderesCriatura: z.array(
    z.object({
      fila: z.number().int(),
      nombre: z.string(),
      categoria: z.string(),
      gnosis: z.number(),
      coste: z.number(),
      descripcion: z.string().optional(),
    }),
  ),
  listaPoderesCriatura: z.array(z.string()),
  listaHabilidadesEsenciales: z.array(z.string()),
});

export const ElanSchema = z.object({
  deidades: z.array(
    z.object({
      nombre: z.string(),
      dones: z.array(
        z.object({
          fila: z.number().int(),
          nombre: z.string(),
          elanMin: z.number(),
          requisito: z.string(),
          coste: z.number(),
          descripcion: z.string(),
        }),
      ),
    }),
  ),
  modificadores: z.array(
    z.object({
      deidad: z.string(),
      menor50: z.array(z.object({ evento: z.string(), valor: z.number() })),
      mayor50: z.array(z.object({ evento: z.string(), valor: z.number() })),
      penalizadores: z.array(z.object({ evento: z.string(), valor: z.number() })),
    }),
  ),
  listaLuzYOscuridad: z.array(z.string()),
});

export const PrereqRuleEntrySchema = z.object({
  minStats: z.record(z.string(), z.number()).default({}),
  minSkills: z.record(z.string(), z.number()).default({}),
  minHA: z.number().nullable().default(null),
  minHD: z.number().nullable().default(null),
  minTurnoSinArmas: z.number().nullable().default(null),
  requiredKi: z.array(z.string()).default([]),
  requiredArtsAny: z.array(z.string()).default([]),
  requiredArsMagnus: z.array(z.string()).default([]),
  requiredStyleTable: z.string().nullable().default(null),
  requiredWeaponTable: z.string().nullable().default(null),
  requiresAnyAdvancedMA: z.boolean().default(false),
  requiresKnownHeavyWeapon: z.boolean().default(false),
  requiresMedicineSpecAnatomiaAlt: z.number().nullable().default(null),
  requiresOtherFlag: z.string().nullable().default(null),
  rawFormula: z.string().default(''),
});

export const PrerequisitesRulesSchema = z.object({
  artesMarciales: z.record(z.string(), PrereqRuleEntrySchema),
  arsMagnus: z.record(z.string(), PrereqRuleEntrySchema),
  kiParents: z.record(z.string(), z.array(z.string())),
  nemesisParents: z.record(z.string(), z.array(z.string())),
  subviaForbiddenParents: z.record(z.string(), z.array(z.string())),
  supernaturalLevels: z.record(
    z.string(),
    z.object({
      maxNivelVia: z.number().nullable(),
      pctNivelMagia: z.number().nullable(),
      accesoCM: z.number().nullable(),
      maxInvocaciones: z.number().nullable(),
    }),
  ),
  mentalPatternOpposites: z.record(z.string(), z.string()),
  advantageIncompatibilities: z.array(
    z.object({
      a: z.string(),
      b: z.string(),
      reason: z.string(),
    }),
  ),
  armaExclusivaBannedClasses: z.array(z.string()),
});

export type CoreTables = z.infer<typeof CoreTablesSchema>;
export type Race = z.infer<typeof RaceSchema>;
export type CategoriesData = z.infer<typeof CategoriesSchema>;
export type SecondarySkillDef = z.infer<typeof SecondarySkillSchema>;
export type CulturalRootsData = z.infer<typeof CulturalRootsSchema>;
export type AdvantagesData = z.infer<typeof AdvantagesSchema>;
export type AdvantageItem = z.infer<typeof AdvantageItemSchema>;
export type BloodLegacy = z.infer<typeof BloodLegacySchema>;
export type EquipmentData = z.infer<typeof EquipmentSchema>;
export type CombatArtsData = z.infer<typeof CombatArtsSchema>;
export type KiTechniquesData = z.infer<typeof KiTechniquesSchema>;
export type KiAbilityDef = z.infer<typeof KiAbilitySchema>;
export type MagicData = z.infer<typeof MagicSchema>;
export type SpellDef = z.infer<typeof SpellSchema>;
export type MetamagicNode = z.infer<typeof MetamagicSchema>[number];
export type SheeleData = z.infer<typeof SheeleSchema>;
export type PsychicData = z.infer<typeof PsychicSchema>;
export type PsychicPowerDef = z.infer<typeof PsychicPowerSchema>;
export type CreaturesData = z.infer<typeof CreaturesSchema>;
export type ElanData = z.infer<typeof ElanSchema>;
export type PrereqRuleEntry = z.infer<typeof PrereqRuleEntrySchema>;
export type PrerequisitesRulesData = z.infer<typeof PrerequisitesRulesSchema>;
