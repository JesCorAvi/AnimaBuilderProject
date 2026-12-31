/**
 * Normalizador sin tildes/mayúsculas y diccionario bidireccional de alias y abreviaturas
 * oficiales de Anima: Beyond Fantasy para el buscador "Modo Partida".
 *
 * Módulo puro (sin React ni DOM).
 */

export function normalizeWikiText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[·—–/\\()[\]{}:;.,!?¿¡"'«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface AliasGroup {
  canonical: string;
  terms: string[];
}

export const ANIMA_ALIAS_GROUPS: AliasGroup[] = [
  { canonical: 'TA', terms: ['ta', 'tipo de armadura', 'armadura', 'at', 'armor type'] },
  { canonical: 'HA', terms: ['ha', 'habilidad de ataque', 'ataque'] },
  { canonical: 'HD', terms: ['hd', 'habilidad de defensa', 'defensa'] },
  { canonical: 'HP', terms: ['hp', 'habilidad de parada', 'parada', 'detener'] },
  { canonical: 'HE', terms: ['he', 'habilidad de esquiva', 'esquiva', 'esquivar'] },
  { canonical: 'PV', terms: ['pv', 'pvs', 'puntos de vida', 'vida', 'lp', 'life points'] },
  { canonical: 'RF', terms: ['rf', 'resistencia fisica', 'resistencia física'] },
  { canonical: 'RM', terms: ['rm', 'resistencia magica', 'resistencia mágica', 'resistencia mistica'] },
  { canonical: 'RP', terms: ['rp', 'resistencia psiquica', 'resistencia psíquica'] },
  { canonical: 'RE', terms: ['re', 'resistencia a enfermedades', 'enfermedad', 'enfermedades'] },
  { canonical: 'RV', terms: ['rv', 'resistencia a venenos', 'veneno', 'venenos'] },
  { canonical: 'CM', terms: ['cm', 'conocimiento marcial', 'mk', 'martial knowledge'] },
  { canonical: 'ACT', terms: ['act', 'acumulacion de zeon', 'acumulacion por turno', 'acumulacion magica'] },
  { canonical: 'TDA', terms: ['tda', 'tabla de dano', 'tabla de daño', 'resolucion de dano', 'resultado combate'] },
  { canonical: 'PD', terms: ['pd', 'pds', 'puntos de desarrollo', 'desarrollo'] },
  { canonical: 'PC', terms: ['pc', 'pcs', 'puntos de creacion', 'cp'] },
  { canonical: 'CV', terms: ['cv', 'cvs', 'capacidad psiquica', 'puntos psiquicos libres'] },
  { canonical: 'NM', terms: ['nm', 'nivel de magia', 'nivel magico'] },
  { canonical: 'FUE', terms: ['fue', 'fuerza'] },
  { canonical: 'DES', terms: ['des', 'destreza'] },
  { canonical: 'AGI', terms: ['agi', 'agilidad'] },
  { canonical: 'CON', terms: ['con', 'constitucion'] },
  { canonical: 'POD', terms: ['pod', 'poder'] },
  { canonical: 'INT', terms: ['int', 'inteligencia'] },
  { canonical: 'VOL', terms: ['vol', 'voluntad'] },
  { canonical: 'PER', terms: ['per', 'percepcion'] },
  { canonical: 'Iniciativa', terms: ['iniciativa', 'turno', 'orden de turno', 'velocidad'] },
  { canonical: 'Crítico', terms: ['critico', 'crítico', 'herida critica', 'localizacion'] },
  { canonical: 'Pifia', terms: ['pifia', 'fumble', 'fallo critico'] },
  { canonical: 'Presa', terms: ['presa', 'agarre', 'inmovilizar', 'grapple'] },
  { canonical: 'Derribo', terms: ['derribo', 'derribar', 'derribado', 'tumble', 'trip'] },
  { canonical: 'Desarmar', terms: ['desarmar', 'desarme', 'soltar arma'] },
  { canonical: 'Flanco', terms: ['flanco', 'flanqueo', 'flanquear'] },
  { canonical: 'Sorpresa', terms: ['sorpresa', 'sorprendido', 'emboscada', 'desprevenido'] },
  { canonical: 'Cansancio', terms: ['cansancio', 'fatiga', 'puntos de cansancio'] },
  { canonical: 'Maniobra', terms: ['maniobra', 'maniobras', 'maniobras de combate'] },
  { canonical: 'Zeón', terms: ['zeon', 'zeón', 'energia magica', 'mana'] },
  { canonical: 'Ki', terms: ['ki', 'puntos de ki', 'acumulacion de ki', 'dominio del ki'] },
  { canonical: 'Némesis', terms: ['nemesis', 'némesis', 'uso del nemesis', 'vacio'] },
  { canonical: 'Elan', terms: ['elan', 'deidades', 'dones divinos', 'sincronia'] },
  { canonical: 'Gnosis', terms: ['gnosis', 'naturaleza', 'esencia'] },
  { canonical: 'Sheele', terms: ['sheele', 'esencia vinculada', 'familiar'] },
  { canonical: 'Metamagia', terms: ['metamagia', 'arcana shephirah', 'esferas metamagicas'] },
  { canonical: 'Entereza', terms: ['entereza', 'rotura', 'romper arma', 'quebrar'] },
  { canonical: 'Estado', terms: ['estado', 'estados alterados', 'penalizador', 'miedo', 'terror', 'dolor', 'paralisis', 'ceguera', 'sangrado'] },
  { canonical: 'PX', terms: ['px', 'ex', 'exp', 'experiencia', 'puntos de experiencia', 'subir de nivel', 'subida de nivel', 'nivel'] },
  { canonical: 'MO/MP/MC', terms: ['mo', 'mp', 'mc', 'moneda', 'monedas', 'oro', 'plata', 'cobre', 'dinero', 'economia', 'fondos iniciales'] },
  { canonical: 'Categoría', terms: ['cat', 'categoria', 'categorias', 'arquetipo', 'arquetipos', 'cambio de categoria', 'sin categoria', 'novel'] },
  { canonical: 'Inhumano', terms: ['inhumano', 'inhumanidad', 'inh', '320', 'limites humanos'] },
  { canonical: 'Zen', terms: ['zen', '440', 'limites sobrehumanos'] },
  { canonical: 'Nephilim', terms: ['nephilim', 'raza', 'razas', 'almas perdidas', 'sylvain', 'jayan', 'danjayni', 'ebudan', 'daimah', 'dukzarist', 'tuan dalyr', 'turak'] },
  { canonical: 'Legado', terms: ['legado', 'legados', 'legado de sangre', 'legados de sangre', 'sangre antigua'] },
  { canonical: 'Veneno', terms: ['veneno', 'venenos', 'toxina', 'antidoto', 'rv'] },
  { canonical: 'Enfermedad', terms: ['enfermedad', 'enfermedades', 'plaga', 'contagio', 're'] },
  { canonical: 'Caída', terms: ['caida', 'caidas', 'dano por caida', 'foso', 'accidente', 'accidentes'] },
  { canonical: 'Asfixia', terms: ['asfixia', 'ahogamiento', 'falta de aire', 'respiracion', 'aguantar respiracion'] },
  { canonical: 'Dificultad', terms: ['dificultad', 'dificultades', 'rutinario', 'facil', 'media', 'dificil', 'muy dificil', 'absurdo', 'casi imposible', 'imposible', 'tabla 7', '20', '440'] },
  { canonical: 'Secundarias', terms: ['secundaria', 'secundarias', 'habilidades secundarias', 'sin entrenar', 'especializacion', 'mejora natural', 'habilidades naturales'] },
  { canonical: 'Raíces Culturales', terms: ['raices', 'raices culturales', 'origen cultural', 'clase social'] },
  { canonical: 'Presencia', terms: ['presencia', 'presencia base', 'resistencias', 'tamaño', 'tamano', 'apariencia'] },
  { canonical: 'PM', terms: ['pm', 'proyeccion magica', 'proyeccion', 'proyeccion ofensiva', 'proyeccion defensiva'] },
  { canonical: 'Don', terms: ['el don', 'don', 'don incompleto', 'valoracion magica', 'regeneracion zeonica'] },
  { canonical: 'Teorema', terms: ['teorema', 'teoremas', 'teorema magico', 'teoremas magicos', 'teorema estandar'] },
  { canonical: 'Onmyodo', terms: ['onmyodo', 'onmyoji', 'ofuda', 'ofudas', 'caligrafia ritual', 'talisman'] },
  { canonical: 'Vodoun', terms: ['vodoun', 'vudu', 'vinculo fisico', 'vinculos fisicos', 'ritual de vinculacion'] },
  { canonical: 'Chamanismo', terms: ['chamanismo', 'chaman', 'shaman', 'shamanica', 'zona espiritual', 'llamar espiritus'] },
  { canonical: 'Magia Natural', terms: ['magia natural', 'efecto mistico', 'efectos misticos', 'magia salvaje'] },
  { canonical: 'Convocación', terms: ['convocacion', 'convocatoria', 'convocar', 'invocar', 'invocacion', 'invocaciones'] },
  { canonical: 'Controlar', terms: ['controlar', 'dominar', 'dominacion', 'lazos de control'] },
  { canonical: 'Atar', terms: ['atar', 'atadura', 'lazo de atadura', 'contenedor', 'receptaculo'] },
  { canonical: 'Desconvocar', terms: ['desconvocar', 'expulsar', 'destierro sobrenatural', 'desconvocacion'] },
  { canonical: 'Familiar', terms: ['familiar', 'familiares', 'lazo de union', 'estancar familiar'] },
  { canonical: 'Encarnación', terms: ['encarnacion', 'encarnaciones', 'grandes bestias', 'aeon', 'aeones', 'arcanos'] },
  { canonical: 'Beryl', terms: ['beryl', 'beryls', 'mikael', 'uriel', 'gabriel', 'rafael', 'azrael', 'edamiel', 'barakiel', 'c iel'] },
  { canonical: 'Shajad', terms: ['shajad', 'shajads', 'zemial', 'jedah', 'meseguis', 'abbadon', 'eriol', 'erebus', 'noah', 'gaira'] },
  { canonical: 'Grimorio', terms: ['grimorio', 'grimorios', 'ritual', 'rituales', 'ritual mistico', 'in momentum', 'alta magia', 'magia divina'] },
  { canonical: 'Innata', terms: ['innata', 'magia innata', 'conjuro innato', 'conjuros innatos', 'sin gastar zeon'] },
  { canonical: 'Mantenimiento', terms: ['mantenimiento', 'mantener conjuro', 'diario', 'mantenimiento diario', 'zeon retenido'] },
  { canonical: 'Desequilibrio', terms: ['desequilibrio', 'desequilibrio ofensivo', 'sobrecarga', 'choque de conjuros', 'choque de descargas'] },
  { canonical: 'Escudo Mágico', terms: ['escudo magico', 'escudos sobrenaturales', 'escudo sobrenatural', 'barrera magica', 'cubrir en area'] },
  { canonical: 'Libre Acceso', terms: ['libre acceso', 'la', 'subvia', 'subvias', 'sub via', 'sub vias', 'via opuesta', 'vias opuestas'] },
  { canonical: 'Sanctum', terms: ['sanctum', 'sanctum sanctorum', 'santuario', 'nodo', 'nodos', 'zona estanca', 'zona afin', 'infeccion ambiental'] },
  { canonical: 'Reserva Unificada', terms: ['reserva unificada', 'unificacion', 'unificacion de ki', 'reserva de ki', 'puntos de ki'] },
  { canonical: 'Técnica', terms: ['tecnica', 'tecnicas', 'tecnica de dominio', 'tecnicas de dominio', 'tecnica de ki', 'tecnicas improvisadas', 'tecnica mantenida', 'tecnica sostenida', 'combinable'] },
  { canonical: 'AM', terms: ['am', 'arte marcial', 'artes marciales', 'combate desarmado', 'tao', 'shotokan', 'aikido', 'kung fu', 'kempo', 'dumah', 'godhand'] },
  { canonical: 'Ars Magnus', terms: ['ars magnus', 'magnus', 'grandes artes', 'berserker', 'kiai', 'mundus', 'shinkyou', 'umbra', 'etherial', 'sellos del dragon'] },
  { canonical: 'Arma Imposible', terms: ['arma imposible', 'armas imposibles', 'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricornius', 'aquarius', 'piscis', 'ophiucos', 'monofilo', 'monofilos'] },
  { canonical: 'Armadura de Vacío', terms: ['armadura de vacio', 'noht', 'extrusion de vacio', 'forma de vacio', 'cuerpo de vacio', 'esencia de vacio', 'uno con la nada', 'sin esencia'] },
  { canonical: 'Cancelación', terms: ['cancelacion', 'anulacion', 'anulacion de ki', 'anulacion de magia', 'anulacion de matrices', 'anulacion de lazos', 'aura de vacio', 'indeteccion'] },
  { canonical: 'Extrusión', terms: ['extrusion', 'extrusion de presencia', 'extrusion de aura', 'extension del aura', 'aura', 'color de aura', 'armadura de energia'] },
  { canonical: 'Límite', terms: ['limite', 'limites', 'mors', 'cenobus', 'caelum', 'agon', 'custodium', 'cruor', 'terminus', 'limite de muerte', 'limite de sangre'] },
  { canonical: 'Detección de Ki', terms: ['deteccion de ki', 'deteccion del ki', 'erudicion', 'ocultacion del ki', 'ocultacion de ki'] },
  { canonical: 'Tabla de Estilo', terms: ['tabla de estilo', 'tablas de estilo', 'modulo', 'modulos', 'modulo de arma', 'modulos de arma', 'batto jutsu', 'battojutsu', 'arma similar', 'arma mixta', 'arma distinta'] },
  { canonical: 'Sellos de Invocación', terms: ['sellos de invocacion', 'sello de invocacion', 'invocacion por ki', 'samsara', 'varja'] },
  { canonical: 'Potencial Psíquico', terms: ['potencial psiquico', 'potencial', 'calculo de potencial', 'disciplina psiquica', 'disciplinas psiquicas', 'matriz', 'matrices psiquicas', 'psiquico', 'psiquicos', 'mentalista'] },
  { canonical: 'Proyección Psíquica', terms: ['pp', 'proyeccion psiquica', 'escudo psiquico', 'fatiga psiquica', 'fracaso psiquico', 'desequilibrio psiquico', 'concentracion'] },
  { canonical: 'Poder Innato', terms: ['poder innato', 'poderes innatos', 'innato psiquico', 'mantenimiento psiquico', 'acceso temporal'] },
  { canonical: 'Patrón Mental', terms: ['patron mental', 'patrones mentales', 'introversion', 'extroversion', 'locura', 'psicopatia', 'compasion', 'cobardia', 'valentia'] },
  { canonical: 'Telequinesis', terms: ['telequinesis', 'telekinesis', 'telequinetico', 'vuelo telequinetico', 'balistica', 'balistico'] },
  { canonical: 'Telepatía', terms: ['telepatia', 'escaneo de zona', 'lectura mental', 'muerte psiquica', 'sentiente', 'telemetria', 'hipersensibilidad'] },
  { canonical: 'Piroquinesis', terms: ['piroquinesis', 'crioquinesis', 'electromagnetismo', 'teletransporte', 'causalidad', 'ergogenesis', 'energia psiquica', 'incremento fisico'] },
  { canonical: 'Artefacto', terms: ['artefacto', 'artefactos', 'objeto magico', 'objetos magicos', 'artefacto sobrenatural', 'prometheus', 'prometheum', 'prometheus exxet', 'prometheum exxet'] },
  { canonical: 'Forja', terms: ['forja', 'creacion de artefactos', 'orfebreria', 'confeccion', 'contenedor', 'puntos de poder', 'ritual de creacion', 'extinguible', 'cargas de energia', 'tatuaje', 'tatuajes'] },
  { canonical: 'Calidad', terms: ['calidad', 'calidad de armas', 'calidad de armaduras', 'materiales', 'materiales especiales', 'acero negro', 'acero blanco', 'elektra', 'iluminati', 'malebolgia', 'metal estelar', 'ghestal'] },
  { canonical: 'Fábula', terms: ['fabula', 'analisis sobrenatural', 'nocion de uso', 'afinidad de uso', 'identificar artefacto', 'valoracion magica'] },
  { canonical: 'Runas', terms: ['runas', 'runa', 'animismo', 'objeto runico'] },
  { canonical: 'Alquimia', terms: ['alquimia', 'pocima', 'pocimas', 'pocion', 'pociones', 'brebaje', 'elixir', 'livanne', 'nill', 'frenesi', 'qiyamah', 'danu', 'incienso espiritual', 'nigredo', 'albedo', 'rubedo'] },
  { canonical: 'Tecnomagia', terms: ['tecnomagia', 'logia', 'logias', 'logias perdidas', 'ciencia', 'cristal psiquico', 'combate sobrenatural', 'tecnica caracteristica', 'tecnica mayor'] },
  { canonical: 'Maldición', terms: ['maldicion', 'maldiciones', 'objeto maldito', 'objetos malditos', 'fallo intrinseco', 'lazo animico', 'presencia infecciosa', 'reliquia', 'reliquias', 'clase omega', 'legislador', 'legisladores', 'armas de leyenda', 'corte feerica', 'sol negro'] },
  { canonical: 'Gnosis', terms: ['gnosis', 'escala de gnosis', 'auspice', 'avatar', 'inmortal', 'caminar entre mundos'] },
  { canonical: 'Natura', terms: ['natura', 'naturaleza sobrenatural', 'seres naturales', 'ser entre mundos', 'seres entre mundos', 'anima', 'animas', 'espiritu', 'espiritus', 'seres construidos'] },
  { canonical: 'Creación de Seres', terms: ['creacion de seres', 'crear ser', 'poderes de monstruo', 'habilidades esenciales', 'monstruo', 'monstruos', 'criatura', 'criaturas', 'bestiario'] },
  { canonical: 'Dragón', terms: ['dragon', 'dragones', 'c iel', 'ciel', 'gaira', 'eon', 'eones', 'aeon', 'aeones', 'senor de pesadilla', 'senores de pesadilla', 'senor de las pesadillas', 'no muerto', 'no muertos', 'espectro', 'espectros', 'demons', 'demonios'] },
  { canonical: 'Vigilia', terms: ['vigilia', 'la vigilia', 'flujo de almas', 'mar de almas', 'la barrera', 'barrera', 'khalis', 'lunaris', 'interregno', 'interregnos'] },
  { canonical: 'Gaïa', terms: ['gaia', 'viejo continente', 'nuevo continente', 'eurakia', 'aveh', 'ruptura de los cielos', 'guerra de dios', 'cronologia', 'historia de gaia'] },
  { canonical: 'Abel', terms: ['abel', 'sacro santo imperio', 'arkangel', 'elisabetta', 'giovanni', 'inquisicion', 'sumo inquisidor', 'el dominio', 'albidion', 'orden del cielo'] },
  { canonical: 'Alianza Azur', terms: ['alianza azur', 'togarini', 'remo', 'bellafonte', 'lucrecio', 'ilmora', 'gabriel', 'phaion', 'varja', 'lannet', 'shivat', 'kushistan', 'baho', 'estigia', 'moth', 'dwanhof', 'goldar', 'haufman', 'hendell'] },
  { canonical: 'Organizaciones', terms: ['wissenschaft', 'samael', 'sol negro', 'imperium', 'tecnocracia', 'illuminati', 'tol rauko', 'selene', 'orden de magus', 'orden de yehudah', 'el consorcio', 'poderes en la sombra', 'jurgand'] },
  { canonical: 'FAQ', terms: ['faq', 'foros', 'aclaracion del autor', 'aclaracion', 'autor', 'errata', 'erratas', 'circulo de bardos', 'complemento web', 'metarreglas'] },
];

const TERM_TO_GROUP = new Map<string, AliasGroup[]>();
for (const group of ANIMA_ALIAS_GROUPS) {
  for (const term of group.terms) {
    const key = normalizeWikiText(term);
    if (!key) continue;
    const existing = TERM_TO_GROUP.get(key) ?? [];
    if (!existing.includes(group)) existing.push(group);
    TERM_TO_GROUP.set(key, existing);
  }
}

/**
 * Añade términos relacionados a un array de palabras/alias al indexar documentos.
 */
export function expandAliasesForTerms(rawTerms: string[]): string[] {
  const out = new Set<string>();
  for (const raw of rawTerms) {
    const norm = normalizeWikiText(raw);
    if (!norm) continue;
    out.add(norm);
    const groups = TERM_TO_GROUP.get(norm);
    if (groups) {
      for (const g of groups) {
        out.add(normalizeWikiText(g.canonical));
        for (const t of g.terms) {
          out.add(normalizeWikiText(t));
        }
      }
    }
    // También comprobar tokens individuales (ej. "HA / HD")
    for (const tok of norm.split(' ')) {
      const tokGroups = TERM_TO_GROUP.get(tok);
      if (tokGroups) {
        for (const g of tokGroups) {
          out.add(normalizeWikiText(g.canonical));
        }
      }
    }
  }
  return Array.from(out);
}

export interface ExpandedQuery {
  normalized: string;
  tokens: string[];
  expandedQueries: string[];
  matchedAliasLabels: string[];
}

/**
 * Expande la consulta del usuario con alias bidireccionales de Anima.
 * Ejemplo: "TA" -> busca también "tipo de armadura", "armadura".
 */
export function expandSearchQuery(rawQuery: string): ExpandedQuery {
  const normalized = normalizeWikiText(rawQuery);
  if (!normalized) {
    return { normalized: '', tokens: [], expandedQueries: [], matchedAliasLabels: [] };
  }
  const tokens = normalized.split(' ').filter(Boolean);
  const expandedSet = new Set<string>([normalized]);
  const labelsSet = new Set<string>();

  // Coincidencia por frase completa
  const phraseGroups = TERM_TO_GROUP.get(normalized);
  if (phraseGroups) {
    for (const g of phraseGroups) {
      labelsSet.add(g.canonical);
      for (const t of g.terms) {
        const nt = normalizeWikiText(t);
        if (nt) expandedSet.add(nt);
      }
    }
  }

  // Coincidencia por cada token (especialmente siglas de 2-3 letras: ta, ha, hd, pv, rf, cm, act, tda)
  for (const tok of tokens) {
    const groups = TERM_TO_GROUP.get(tok);
    if (!groups) continue;
    for (const g of groups) {
      labelsSet.add(g.canonical);
      // Limitar la expansión de frase a términos representativos para no diluir precisión
      for (const t of g.terms.slice(0, 4)) {
        const nt = normalizeWikiText(t);
        if (nt) expandedSet.add(nt);
      }
    }
  }

  return {
    normalized,
    tokens,
    expandedQueries: Array.from(expandedSet),
    matchedAliasLabels: Array.from(labelsSet),
  };
}
