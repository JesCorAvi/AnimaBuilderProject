---
slug: sheele-y-espiritus
title: Sheele y Espíritus del Alma
aliases: [Sheele, Sheeles, Reflejo del alma, Forma de Alma, Potenciación mística, Defensa conjunta]
namespace: reglas
category: magia
bookTheme: arcana
priority: 94
tldr: "Una Sheele es un elemental puro de magia vinculado al alma de su señor (excepto Nigromancia, Creación y Destrucción). Invocarla exige Convocar y Atar a Nivel + 1 con Zeón ×10 y sacrificar 1 POD; usa PV y PM iguales a 2 × Presencia del amo (sin bono DES), gana 1 punto de mejora por nivel (+2 si es Familiar) y puede luchar en Defensa Conjunta."
tldrSteps:
  - "Invocar y Atar con dificultad de Nivel + 1 (Nivel + 2 si es para otro) y coste de Zeón ×10; el señor gasta 1 POD."
  - "Determinar tipo con la Tabla 13 corregida (Complemento Web Vol. 3 p. 2)."
  - "Mantenerla diariamente como un familiar (si no pagas: -10 Presencia y toda acción/día; a Presencia 0 muere)."
  - "Asignar mejoras (1 por nivel del amo; +2 si también es Familiar) y ceder parte de tu ACT cuando lance conjuros."
quickTable:
  caption: Tabla 13 CORREGIDA — Tipo de Sheele (Complemento Web Vol. 3, p. 2)
  headers: [1d100, Tipo de Sheele, 1d100, Tipo de Sheele]
  rows:
    - ["01–10", "Luz", "51–60", "Ilusión"]
    - ["11–20", "Aire", "61–70", "Agua"]
    - ["21–30", "Naturaleza", "71–80", "Oscuridad"]
    - ["31–40", "Tierra", "81–100", "A elección del personaje"]
    - ["41–50", "Fuego", "Excluidas", "Nigromancia, Creación, Destrucción"]
infobox:
  tipo: Compañero sobrenatural
  subsistema: Magia / Convocatoria (Arcana)
  libroPrincipal:
    book: Arcana Exxet
    pages: "088–090"
    section: "Capítulo VII: Sheele, Espíritus del Alma"
  terminosClave: [Sheele, Forma de Alma, Potenciación mística, Defensa conjunta]
  formulasRapidas:
    - etiqueta: PV y PM de la Sheele
      formula: "2 * Presencia base del señor (PM sin bono DES)"
    - etiqueta: Forma de Alma
      formula: "150 Zeón activar + Presencia de la Sheele / asalto"
    - etiqueta: Invocar / Atar Sheele
      formula: "Dif(Nv + 1), Zeón * 10, -1 POD (Nv + 2 para tercero)"
authorFaqs:
  - id: faq-shl-tabla13-errata
    question: "¿Qué errata oficial tiene la Tabla 13 de tipo de Sheele en Arcana Exxet p. 89?"
    summary: "Complemento Web Vol. 3 (p. 2) sustituye el orden de la tabla: 1–10 Luz, 11–20 Aire, 21–30 Naturaleza, 31–40 Tierra, 41–50 Fuego, 51–60 Ilusión, 61–70 Agua, 71–80 Oscuridad y 81–100 a elección."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Arcana Exxet p. 89)"
    sourceType: complemento
    impact: errata
  - id: faq-shl-atributo-subida
    question: "¿Las Sheele ganan +1 automático a una característica en cada nivel?"
    summary: "No. El autor aclaró que la redacción era ambigua: ese bono solo se obtiene adquiriendo el poder de mejora Atributo potenciado."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: corrige
  - id: faq-shl-vinculo-elan-desconvocar
    question: "¿Puede desvincularse, desconvocarse o ganar Elan/psíquicos una Sheele?"
    summary: "No puedes desvincularla voluntariamente (vínculo de por vida), es inmune a Desconvocar por estar ligada al alma del señor, y no puede ganar Elan, poderes psíquicos ni convocatoria mientras siga vinculada (solo si sobrevive a su amo y se vuelve independiente)."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-shl-defensa-contra
    question: "¿Si un guerrero usa Defensa Conjunta con su Sheele, puede contraatacar?"
    summary: "No. Solo puedes contraatacar cuando te defiendes con tu propia habilidad, nunca usando el escudo o defensa de la Sheele."
    sourceRef: "El Círculo de Bardos, 12/06/2020 (Discord Internacional)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-shl-multiples-y-esencia
    question: "¿Se puede tener más de una Sheele y qué elemento corresponde a Esencia/Ilusión?"
    summary: "Por defecto solo 1 Sheele vinculada (el DJ podría autorizar más). Las Sheele de Esencia e Ilusión no tienen elemento asociado para forma elemental."
    sourceRef: "El Círculo de Bardos, 13/01/2011; 08/11/2013"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Arcana Exxet
    pages: "088–090"
    section: "Sheele, Tablas 13 y 14"
  - book: Complemento Web Vol. 3
    pages: "2"
  - book: El Círculo de Bardos
    pages: "13/01/2011; 08/11/2013; 12/06/2020"
catalogRefs:
  - sheele-types
status: revisado
lot: C
---

## Reglas esenciales de juego

Una Sheele **no usa PD** ni tiene fichas convencionales (comparte **Resistencias** y **Turno sin armas** con su señor, y nunca puede separarse a más de **100 m** sin la mejora *Desvinculado Espacialmente*).

- **Mantenimiento:** sigue las reglas de [[familiares-y-vinculos|Familiar]] (pero **no puede estancarse**). Si muere, el señor pierde **1 POD irreversible** y sufre **`-50` a ACT** (recupera `5/día`), además de las secuelas de familiar si lo era.
- **Lanzamiento de conjuros:** el señor cede parte o todo su **ACT** para que la Sheele lance los conjuros de su propia vía usando su propia **PM** (`2 × Presencia`, sin DES) y eligiendo entre su **INT** o **POD** para calcular grados.
- **Potenciación mística (*Tabla 14*):** gastar Zeón otorga `+1` bono por Zeón a una acción de la Sheele hasta el tope fijado por tu **Controlar** (en *Forma de Alma*, el bono se reduce a la mitad).
- **Defensa conjunta:** si están cerca, el amo y la Sheele eligen quién defiende por ambos; si impacta, el amo sufre daño pleno y la Sheele la mitad.
- **Forma de Alma:** ficha de Ser Entre Mundos elemental con **Gnosis 20** al nivel del amo; activar cuesta **`150 Zeón`** y mantener **`Presencia de la Sheele / asalto`**.
- **Secundarias:** sin bono de característica, +10 a cinco secundarias cada nivel del amo (nunca supera al señor en habilidades de conocimiento).

:::author-faq{id="faq-shl-tabla13-errata"}:::
:::author-faq{id="faq-shl-atributo-subida"}:::
:::author-faq{id="faq-shl-vinculo-elan-desconvocar"}:::
:::author-faq{id="faq-shl-defensa-contra"}:::
:::author-faq{id="faq-shl-multiples-y-esencia"}:::

## Aspecto y personalidad de las 8 Sheele (Arcana Exxet, pp. 92–99)

*(Los atributos base, poderes iniciales, Tabla 14 y 95 mejoras ya residen estructurados en `sheele.json` y se muestran abajo en vivo.)*

| Elemento / Nombre | Aspecto habitual | Personalidad típica |
| --- | --- | --- |
| **Aire (*Haley*)** | Niña élfica de pelo azul/eléctrico rodeada de vientos | Altiva y voluble; oculta su afecto tras actitud brusca |
| **Agua (*Corale*)** | Sirena diminuta alada (o humanoide de hielo) | Tranquila, agradable y amable con su señor |
| **Fuego (*Faren*)** | Jovencita élfica envuelta en llamas cálidas inocuas | Muy activa, fanfarrona y amante de la acción |
| **Tierra (*Emerald*)** | Jovencita regordeta cubierta de gemas y roca | Cabezona y simple, pero la más devota a su amo |
| **Luz (*Shina*)** | Hada tradicional con vestido lujoso y corona luminosa | Educada, serena y curiosa por aprender |
| **Oscuridad (*Xianne*)** | Piel azulada/blanca, plumas negras y atuendo gótico | Maliciosa, fría y distante salvo respeto hacia su amo |
| **Naturaleza (*Quinn*)** | *Niña de las flores* con pétalos y pelo verdoso | Respetuosa de la vida y sosegada, aunque irascible |
| **Ilusión (*Mesmeria*)** | Alas llenas de ojos y largos cabellos blancos | Juguetona, mentirosa, traviesa e inestable |

## Catálogo en vivo (sheele.json)

:::catalog{type="sheele-types" title="Los 8 tipos oficiales de Sheele y sus atributos base" limit="10"}:::
:::catalog{type="sheele-types" filter="escala" title="Tabla 14: Potenciación Mística por habilidad Controlar" limit="12"}:::
:::catalog{type="sheele-types" filter="mejoras:esotericas" title="Mejoras esotéricas generales (Arcana Exxet p. 090)" limit="12"}:::

Ver también [[convocacion-y-pactos|Convocación, Invocaciones y Pactos]], [[familiares-y-vinculos|Familiares y Vínculos]] y [[taxonomia-de-seres-sobrenaturales|Taxonomía de Seres Sobrenaturales]].
