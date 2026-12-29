---
slug: objetos-curativos-y-capas-de-armadura
title: Armas Elementales, Objetos Curativos y Capas de Armadura
aliases: [Armas elementales, Tabla 2 Armas elementales, Objetos curativos, Límite de curación por objetos, Capas de armadura, Tres capas de armadura]
namespace: reglas
category: artefactos
bookTheme: core
priority: 97
tldr: "Prometheus Exxet (p. 007) establece tres límites transversales: las Armas Elementales (Tabla 2) suman +5 a +50 al daño según intensidades pero exigen calidad mínima (+0 a +20) o pueden dañar al portador; los objetos curativos admiten como máximo ceil(POD / 4) usos/día por persona (sin limitar regeneración continua); y solo pueden acumularse 3 capas de armadura activas (se descartan las peores)."
tldrSteps:
  - "En armas con carga elemental (magia, Ki, psíquicos), cruzar las intensidades con la Tabla 2 para fijar bono de daño y calidad mínima soportada."
  - "Si las intensidades superan la calidad del arma, el exceso no suma daño (y el arma puede fundirse o dañar al portador)."
  - "En curación por artefactos o pociones curativas instantáneas, limitar usos/día por sujeto a ceil(POD / 4)."
  - "Al sumar armaduras físicas, conjuros y Armadura Innata, conservar únicamente las 3 capas más altas."
quickTable:
  caption: "Tabla 2: Armas Elementales (Prometheus Exxet p. 007)"
  headers: [Intensidades elementales, Bono de Daño Base, Calidad mínima necesaria]
  rows:
    - ["1 – 4", "+5", "+0"]
    - ["5 – 8", "+10", "+0"]
    - ["9 – 15", "+20", "+5"]
    - ["16 – 25", "+30", "+10"]
    - ["26 – 40", "+40", "+15"]
    - ["40+", "+50", "+20"]
infobox:
  tipo: Reglas límite transversales
  subsistema: Artefactos / Combate (Prometheus)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "007"
    section: "Capítulo I: Armas Elementales (T2), Objetos Curativos y Capas"
  terminosClave: [Tabla 2, Intensidades elementales, Curación diaria, POD/4, Capas de armadura]
  formulasRapidas:
    - etiqueta: Usos curativos diarios por objeto/categoría
      formula: "ceil(POD / 4)  [ej. POD 8 → 2 usos/día]"
    - etiqueta: Máximo de capas de armadura
      formula: "3 capas activas simultáneas (descarta las menores)"
authorFaqs:
  - id: faq-cap-elem-portador
    question: "¿Un arma elemental daña también a quien la empuña?"
    summary: "Depende de su naturaleza: una espada imbuida mágicamente de fuego suele diseñarse para no herir a su portador; en cambio, empuñar un elemento puro o sobrepasar la calidad soportada en la Tabla 2 sí puede engullir al usuario."
    sourceRef: "El Círculo de Bardos, 01/11/2026"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-cap-calidad-forja
    question: "¿Los bonos de Calidad sobrenatural de Prometheus se apilan con la calidad de forja?"
    summary: "No. En armas, armaduras y objetos generales se conserva únicamente el más elevado de ambos valores."
    sourceRef: "Prometheus Exxet, pp. 018 y 022"
    sourceType: complemento
    impact: aclara
references:
  - book: Prometheus Exxet
    pages: "007, 018, 022"
    section: "Tabla 2, Objetos Curativos y Capas de Armadura"
  - book: El Círculo de Bardos
    pages: "01/11/2026"
status: revisado
lot: R10
---

## Armas de energía o elementales (Tabla 2, p. 007)

Cuando un poder mágico, psíquico o de Ki dota a un arma de carga elemental, su daño base aumenta según la **Tabla 2** (*quickTable*). **Límite de calidad:** un arma solo aprovecha las intensidades que su forja soporta. Por ejemplo, una espada **`+5`** expuesta a `30` intensidades solo suma **`+20` al daño base** (y si se excede brutalmente su resistencia, la carga puede fundirla o herir al portador).

:::author-faq{id="faq-cap-elem-portador"}:::

## Objetos curativos y tope diario (p. 007)

Todo artefacto o consumible que cure **Puntos de Vida** de forma directa solo surte efecto sobre una misma persona hasta **`⌈POD / 4⌉` veces por día** (con `POD 8`, un máximo de `2` veces al día por un mismo objeto o categoría). Los efectos que aumentan de manera continua el tipo de **Regeneración** no quedan sujetos a este límite.

## Límite de capas de armadura (p. 007)

Sumando armadura física, conjuros, poderes psíquicos y *Armadura Innata* ([[facetas-ofensivas-y-defensivas|Facetas Ofensivas y Defensivas]]), un personaje nunca puede mantener más de **`3` capas de armadura** activas a la vez. Si obtiene una cuarta, las capas que ofrezcan menor protección se descartan (ver [[dano-y-armadura|Daño y Armadura]]).

:::author-faq{id="faq-cap-calidad-forja"}:::

Consulta [[fundamentos-de-artefactos|Fundamentos de Artefactos]] y [[alquimia-pocimas-y-consumibles|Alquimia, Pócimas y Brebajes Místicos]].
