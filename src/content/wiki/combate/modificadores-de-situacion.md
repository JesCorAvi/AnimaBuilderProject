---
slug: modificadores-de-situacion
title: Modificadores de Situación
aliases: [Situaciones especiales, Flanco, Flanqueo, Modificadores de combate, Espalda, Posición superior, Espacio reducido, Amenazado, Vuelo, Desenfundar, Tabla 43]
namespace: reglas
category: combate
bookTheme: core
priority: 95
tldr: Tabla completa de los modificadores situacionales de combate cuerpo a cuerpo (Tabla 43 de Core Exxet). Todos los penalizadores se aplican al personaje que sufre la condición y se acumulan íntegramente entre sí sin tope máximo.
tldrSteps:
  - "Identificar la posición relativa (flanco: 4.º–5.º rival; espalda: 6.º rival), visibilidad, terreno y estado del combatiente."
  - Sumar todos los bonificadores y penalizadores aplicables a HA, HP, HE, Turno y acciones físicas enfrentadas.
  - Comprobar la interacción con Estados Alterados y modificadores de proyectiles.
quickTable:
  caption: Modificadores situacionales más consultados (Tabla 43)
  headers: [Situación, HA, HP, HE, Turno]
  rows:
    - ["Flanco (4.º–5.º rival)", "-10", "-30", "-30", "—"]
    - ["Espalda (6.º rival)", "-30", "-80", "-80", "—"]
    - ["Sorpresa", "NA", "-90", "-90", "NA"]
    - ["Posición superior", "+20", "—", "—", "—"]
    - ["Derribado", "-30", "-30", "-30", "-10"]
    - ["Amenazado (Engatillar)", "-20", "-120", "-120", "-50"]
    - ["Cargando", "+10", "-10", "-20", "—"]
    - ["Desenfundar", "-25", "-25", "—", "—"]
    - ["Espacio reducido", "-40*", "-40*", "-40", "—"]
infobox:
  tipo: Tabla de referencia
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "88–89"
    section: "Las situaciones de combate (Tabla 43)"
  terminosClave: [Tabla 43, Flanco, Espalda, Sorpresa, Espacio reducido, Vuelo, Desenfundar]
  formulasRapidas:
    - etiqueta: Acumulación
      formula: "Sin tope máximo (ej. Sorpresa -90 + Espalda -80 + Desarmado -60 = -230)"
    - etiqueta: Capacidad frontal
      formula: "1–3 enemigos: frente  |  4.º–5.º: flanco  |  6.º+: espalda"
authorFaqs:
  - id: faq-mod-no-cap
    question: "¿Existe un penalizador máximo acumulado por situaciones de combate?"
    summary: "No. Se suman todos los modificadores aplicables sin techo: por ejemplo, sorpresa + espalda (-170) junto a arma distinta/desarmado (-60) aplica -230."
    sourceRef: "Compilación de los Foros, p. 37 (Recopilación Edge)"
    sourceType: foros
    impact: aclara
  - id: faq-mod-vuelo-errata
    question: "¿Cuál es el rango correcto del primer modificador de vuelo en la tabla?"
    summary: "La fe de erratas oficial del Core Exxet precisa que el tramo de vuelo es de Tipo de Vuelo 7 a 14."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata Tabla 40/43)"
    sourceType: complemento
    impact: errata
  - id: faq-mod-oscuridad
    question: "¿Existe una dificultad fija de Advertir/Buscar para anular la oscuridad ambiental?"
    summary: "No hay un valor universal fijo; depende de la intensidad de la oscuridad y queda a criterio del Director de Juego."
    sourceRef: "Compilación de los Foros, p. 39"
    sourceType: foros
    impact: matiza
references:
  - book: Core Exxet
    pages: "88–89"
    section: "Tabla 43: Situaciones especiales de combate"
  - book: Compilación de los Foros
    pages: "37, 39"
  - book: Complemento Web Vol. 2
    pages: "1"
status: revisado
lot: A
---

## Tabla completa de situaciones especiales (Tabla 43)

| Situación | Ataque | Parada | Esquiva | Turno | Acc. Física | Notas clave |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **Flanco** | `-10` | `-30` | `-30` | — | — | 4.º y 5.º adversario que rodean |
| **Espalda** | `-30` | `-80` | `-80` | — | — | 6.º adversario o ataque trasero |
| **Sorpresa** | NA | `-90` | `-90` | NA | `-90` | Sin acción activa; ver [[iniciativa|Iniciativa]] |
| **Ceguera parcial** | `-30` | `-30` | `-15` | — | `-30` | Penumbra o deslumbrado |
| **Ceguera absoluta** | `-100` | `-80` | `-80` | — | `-90` | Oscuridad total o rival invisible |
| **Posición superior** | `+20` | — | — | — | — | Altura o montura (Montar > 40) |
| **Derribado** | `-30` | `-30` | `-30` | `-10` | `-30` | Apilable con posición superior |
| **Parálisis menor** | `-20` | `-20` | `-40` | `-20` | `-40` | Ver [[presa|Presa]] |
| **Parálisis parcial** | `-80` | `-80` | `-80` | `-30` | `-60` | Movilidad muy restringida |
| **Parálisis completa** | `-200` | `-200` | `-200` | `-100` | `-200` | Inmóvil; sin acciones activas |
| **Amenazado** | `-20` | `-120` | `-120` | `-50` | `-100` | Solo vs quien lo tiene [[maniobras-de-combate|engatillado]] |
| **Levitando** | `-20` | `-20` | `-40` | — | `-60` | Flotación sobrenatural o suspendido |
| **Vuelo (tipo 7–14)** | `+10` | `+10` | `+10` | `+10` | — | Requiere espacio amplio para maniobrar |
| **Vuelo (tipo 15+)** | `+15` | `+10` | `+20` | `+10` | — | Requiere espacio amplio |
| **Cargando** | `+10` | `-10` | `-20` | — | — | Declarar antes de iniciativa |
| **Desenfundar** | `-25` | `-25` | — | — | `-25` | Prohibido en sorpresa |
| **Espacio reducido** | `-40*` | `-40*` | `-40` | — | `-20` | `*` HA/HP solo armas Grandes |
| **Adversario pequeño** | `-10` | — | — | — | — | ≤ ½ del tamaño (no aplica en área) |
| **Adversario diminuto** | `-20` | `-10` | — | — | — | ≤ 1/10 del tamaño (no aplica en área) |

*(Los penalizadores de [[estados-alterados|Estados Alterados]] en vivo —Miedo, Terror, Dolor, Sangrado— se consultan también en esa entrada. Para reglas ampliadas y casos avanzados consulta: [[subterfugio-en-combate|Subterfugio en Combate]], [[combate-montado-aereo-y-submarino|Combate Montado, Aéreo y Submarino]], [[combate-en-oscuridad-y-detecciones|Combate en Oscuridad, Invisibilidad y Detecciones]], [[diferencia-de-tamano-en-combate|Diferencia de Tamaño en Combate]], [[desequilibrio-y-entorno-de-alto-nivel|Desequilibrio, Impactos y Entorno de Alto Nivel]], [[aprendizaje-marcial-y-de-tecnicas|Aprendizaje de Técnicas, Ki y Artes Marciales]] y [[regla-del-cero-y-tabla-de-combate|Regla del Cero y Tabla de Combate]].)*

:::author-faq{id="faq-mod-no-cap"}:::
:::author-faq{id="faq-mod-vuelo-errata"}:::
:::author-faq{id="faq-mod-oscuridad"}:::

## Interacción con magia y proyección

En *Core Exxet*, p. 97, los conjuros de ataque **ignoran** la mayoría de modificadores de la Tabla 43 salvo **ceguera parcial o absoluta**, aunque sí sufren los penalizadores globales a la acción y los de [[criticos-y-localizaciones|ataques apuntados]]. Consulta el detalle en [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]] y [[escudos-y-defensa-magica|Escudos y Defensa Mágica]].
