---
slug: artes-marciales
title: Artes Marciales
aliases: [AM, Arte Marcial, Artes Marciales Básicas, Artes Marciales Avanzadas, Combate desarmado, Tao, Shotokan, Aikido, Kung Fu, Kempo, Tae Kwon Do, Dumah, Godhand, Selene]
namespace: reglas
category: ki
bookTheme: dominus
priority: 97
tldr: "Dominus Exxet divide las Artes Marciales en grados acumulativos: Básicas (Base / Avanzado / Supremo: 20 / 30 / 50 PD, mitad para la primera y 10 / 10 / 20 para Tao) y Avanzadas (Base / Arcano: 50 / 50 PD, 20 / 20 Tao). Límite: 1 arte marcial por cada 40 puntos de HA+HD desarrollados. Los bonos HA/HP/HE se suman hasta el tope innato de +50, pero el daño base no se apila."
tldrSteps:
  - "Comprobar límite total: floor((HA desarrollada + HD desarrollada) / 40) artes marciales máximas (sin importar su grado)."
  - "Cumplir los requisitos finales (habilidades secundarias, HA/HD y grado previo) antes de pagar PD."
  - "Sumar bonos de HA/HP/HE dentro del tope global de +50 innato y elegir únicamente el mayor Daño Base entre todos tus estilos."
  - "Si quieres usar un arma asociada con los bonos HA/HP/HE del estilo, compra su Tabla de Armas de AM (Dominus p. 043)."
quickTable:
  caption: Costes de Artes Marciales (Dominus Exxet Tabla 15, p. 029)
  headers: [Tipo / Grado, Coste normal (2.ª+), 1.er estilo desarmado, Tao (2.ª+ / 1.ª)]
  rows:
    - ["Básica · Base", "20 PD", "10 PD", "10 / 5 PD"]
    - ["Básica · Avanzado", "30 PD", "15 PD", "10 / 5 PD"]
    - ["Básica · Supremo", "50 PD", "25 PD", "20 / 10 PD"]
    - ["Avanzada · Base", "50 PD", "50 PD", "20 PD"]
    - ["Avanzada · Arcano", "50 PD", "50 PD", "20 PD"]
    - ["Equiv. Core Exxet", "Grado Avanzado", "1 único grado (50/25 PD)", "Tao: 10 PD"]
infobox:
  tipo: Estilos desarmados
  subsistema: Combate / Ki (Core + Dominus)
  libroPrincipal:
    book: Dominus Exxet
    pages: "028–030, 043"
    section: "Capítulo IV: Las Artes Marciales (Tabla 15)"
  terminosClave: [Básicas, Avanzadas, Tao, Daño Base, Coderas, Armas en AM]
  formulasRapidas:
    - etiqueta: N.º máx. de AM
      formula: "floor((HA_desarrollada + HD_desarrollada) / 40)"
    - etiqueta: Tope de bonos HA/HP/HE
      formula: "+50 innato (compartido con categoría)"
authorFaqs:
  - id: faq-am-ha-hd-cap
    question: "¿Los bonos de Artes Marciales cuentan para la diferencia máxima de 50 entre HA y HD, y se aplican con armas?"
    summary: "Sí cuentan para la diferencia máxima de 50 entre ataque y defensa. Con un arma solo aplican si es una de las admitidas por el estilo (comprando su Tabla de Armas), y entonces solo otorgan los bonos de HA/HP/HE (no las ventajas especiales del estilo)."
    sourceRef: "Compilación de los Foros, pp. 34 y 36 (Edge #1)"
    sourceType: foros
    impact: aclara
  - id: faq-am-batto-esquiva
    question: "¿Alguien con Batto Jutsu conserva los bonos de Artes Marciales al defender mientras su arma sigue enfundada?"
    summary: "El autor se inclina por permitirlo mientras no haya desenfundado aún, pero pierde el bono una vez la desenfunda."
    sourceRef: "Compilación de los Foros, p. 34 (Artes Marciales)"
    sourceType: foros
    impact: matiza
  - id: faq-am-tkd-patada
    question: "¿La patada adicional de Tae Kwon Do usa el daño de tu mejor Arte Marcial o solo el de Tae Kwon Do?"
    summary: "Al combatir desarmado usa el daño base de tu Arte Marcial más dañina (más bonos aplicables como Hakyokuken o Extensión del aura), pero NUNCA permite pegar un golpe extra con arma."
    sourceRef: "El Círculo de Bardos, 29/09/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-am-godhand-tkd
    question: "¿Se puede cargar Godhand con la patada adicional de Tae Kwon Do?"
    summary: "No."
    sourceRef: "Compilación de los Foros, p. 39 (Dudas respondidas a Griffith)"
    sourceType: foros
    impact: aclara
  - id: faq-am-cambio-clase
    question: "¿Al cambiar de categoría se pueden intercalar PDs guardados para pagar distintos grados de Artes Marciales?"
    summary: "Sí es posible pagar grados distintos con PDs de clases distintas (Base con clase 1, Avanzado con clase 2), aunque no mezclar mitad y mitad dentro de un mismo grado."
    sourceRef: "El Círculo de Bardos, 19/04/2019 (Animaladas 2019)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "64"
    section: "Las Artes Marciales (sistema de 1 grado)"
  - book: Dominus Exxet
    pages: "028–030, 043"
    section: "Capítulo IV: Grados, Costes, Coderas y Armas en AM"
  - book: Compilación de los Foros
    pages: "34, 36, 39"
  - book: El Círculo de Bardos
    pages: "19/04/2019; 29/09/2019"
catalogRefs:
  - martial-arts
status: revisado
lot: D
---

## *Core Exxet* vs. *Dominus Exxet*: grados y combinación

- **Compatibilidad:** si no usas los grados de *Dominus*, el **Grado Avanzado** de cada Arte Marcial Básica equivale al estilo único de *Core Exxet* (p. 64).
- **Qué SÍ se apila:** todas las ventajas especiales de distintos estilos (y de grados inferiores del mismo), **CM otorgado** (una única vez al comprar el grado, nunca por nivel) y bonos a **HA/HP/HE** (sometidos al **tope de `+50` innato** junto a tu categoría).
- **Qué NO se apila:** el **Daño Base** (siempre eliges uno único, el más alto).
- **Protecciones físicas (*Dominus*, p. 030):** brazales, coderas o guanteletes pesados pueden dar **`+10` Daño** (a cambio de `-10` Turno o `-5` HA/HD) o **`+20` Daño** (`-20` Turno o `-10` HA/HD). La calidad del guantelete **nunca** otorga bonos positivos a HA/HD desarmado.
- **Armas asociadas (*Dominus*, p. 043):** comprar la tabla de armas de un estilo (mitad de coste para *Tao*) permite aplicar **únicamente sus bonos de HA/HP/HE** con esas armas (no sus ventajas desarmadas). Ver [[modulos-y-tablas-de-combate|Módulos y Tablas de Combate]].

:::author-faq{id="faq-am-ha-hd-cap"}:::
:::author-faq{id="faq-am-batto-esquiva"}:::
:::author-faq{id="faq-am-tkd-patada"}:::
:::author-faq{id="faq-am-godhand-tkd"}:::
:::author-faq{id="faq-am-cambio-clase"}:::

## Catálogo en vivo (`combat_arts.json`)

*(Las 88 entradas completas por grado y sus prerrequisitos exactos se gestionan en la pestaña **Combate** de la ficha web.)*

:::catalog{type="martial-arts" filter="basicas" title="Artes Marciales Básicas (muestra por grado)" limit="24"}:::
:::catalog{type="martial-arts" filter="avanzadas" title="Artes Marciales Avanzadas (Base y Arcano)" limit="24"}:::

Ver también [[ataque-y-defensa|Ataque y Defensa]], [[fundamentos-del-ki|Fundamentos del Ki]] y [[modulos-y-tablas-de-combate|Módulos y Tablas de Combate]].
