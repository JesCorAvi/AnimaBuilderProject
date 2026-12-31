---
slug: categorias-y-arquetipos
title: Categorías y Arquetipos
aliases: [Categoría, Cat, Arquetipo, Arquetipos, Cambio de categoría, Sin categoría, Novel, Múltiplos de vida, Bonos de categoría]
namespace: reglas
category: creacion
bookTheme: core
priority: 95
tldr: "Anima agrupa 22 categorías (20 del Core Exxet más variantes) en 6 arquetipos (Luchador, Místico, Psíquico, Acechador, Domine y Sin Categoría). Determinan costes de PD, topes de primarias (50 % o 60 %), bonos por nivel (máx. +50 en combate) y múltiplos de vida. Cambiar de categoría requiere 2 niveles de preaviso y 20/40/60 PD."
tldrSteps:
  - "Elegir arquetipo principal y categoría según costes de desarrollo y bonos innatos."
  - "Aplicar límites de PD en primarias (50 % o 60 %) y tope de +50 en bonos de categoría de combate."
  - "Para cambiar de categoría: avisar 2 niveles antes, dejar pasar tiempo narrativo y pagar 20 / 40 / 60 PD según afinidad de arquetipo."
quickTable:
  caption: Coste de Cambio de Categoría (Core Exxet p. 26)
  headers: [Relación entre categorías, Preaviso, Coste PD]
  rows:
    - ["Mismo arquetipo (ej. Guerrero → Maestro)", "2 niveles antes", "20 PD"]
    - ["Mixta con 1 arquetipo común (ej. Asesino ↔ Sombra)", "2 niveles antes", "40 PD"]
    - ["Arquetipos distintos (ej. Hechicero → Guerrero)", "2 niveles antes", "60 PD"]
infobox:
  tipo: Progresión y clases
  subsistema: Creación
  libroPrincipal:
    book: Core Exxet
    pages: "13–14, 25–26, 35"
    section: "Capítulo 3: Las Categorías y Cambio de categoría"
  terminosClave: [Categoría, Arquetipo, Cambio de categoría, Novel, Bono de categoría]
  formulasRapidas:
    - etiqueta: Tope bonos de categoría en combate
      formula: "+50 máximo (incluso tras cambiar de categoría)"
    - etiqueta: Cambio de categoría
      formula: "2 niveles preaviso + 20 / 40 / 60 PD"
authorFaqs:
  - id: faq-cat-guardar-pd
    question: "¿Es legal guardar PDs antes de un cambio de categoría para gastarlos después con la nueva?"
    summary: "Sí puedes guardarlos, pero los PDs acumulados siguen gastándose con los costes de la categoría que te los otorgó, no con los de la categoría nueva."
    sourceRef: "El Círculo de Bardos, 13/04/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-cat-no-inventar
    question: "¿Hace falta crear una nueva categoría para conceptos híbridos o sacerdotes?"
    summary: "No. Core Exxet recomienda usar la categoría más afín (o Novel) y personalizarla con PC (por ejemplo bajando costes de secundarias o comprando Elan para representar clérigos)."
    sourceRef: "Core Exxet, p. 35 (Creación de nuevas categorías)"
    sourceType: complemento
    impact: aclara
references:
  - book: Core Exxet
    pages: "13–16, 25–26, 35"
    section: "Recuadro III, Cambio de categoría y Cap. 3"
  - book: El Círculo de Bardos
    pages: "13/04/2019"
catalogRefs:
  - categories
status: revisado
lot: R1
---

## Los seis arquetipos

| Arquetipo | Enfoque principal | Categorías típicas |
| --- | --- | --- |
| **Luchador** | Habilidades primarias de combate (`HA`, `HP`, `HE`, armas). | Guerrero, Guerrero acróbata, Paladín, Paladín oscuro, Maestro en armas. |
| **Místico** | Zeón, `ACT`, [[lanzamiento-y-proyeccion-magica|Proyección Mágica]] y Convocatoria (ver [[fundamentos-de-la-magia|Fundamentos de la Magia]] y [[convocacion-y-pactos|Convocación]]). | Hechicero, Ilusionista, Conjurador, Warlock, Hechicero mentalista. |
| **Psíquico** | `CV` y [[uso-y-proyeccion-psiquica|Proyección Psíquica]] (ver [[fundamentos-psiquicos|Fundamentos Psíquicos]] y [[disciplinas-y-patrones-mentales|Disciplinas y Patrones Mentales]]). | Mentalista, Guerrero mentalista, Hechicero mentalista. |
| **Acechador** | Subterfugio, habilidades secundarias y versatilidad física. | Ladrón, Asesino, Sombra, Explorador, Ilusionista. |
| **Domine** | Ki, CM, acumulaciones y técnicas de combate (ver [[fundamentos-del-ki|Fundamentos del Ki]], [[artes-marciales|Artes Marciales]] y [[tecnicas-de-dominio-del-ki|Técnicas de Dominio]]). | Tao, Tecnicista. |
| **Sin Categoría** | Sin especialización rígida ni bonos extremos. | Novel (aprendices, artesanos, eruditos y conceptos abiertos). |

Las categorías que figuran en dos arquetipos se consideran **categorías mixtas**. Si valoras diseñar una profesión desde cero o representar sacerdotes/clérigos, consulta [[creacion-de-nuevas-categorias|Creación de Nuevas Categorías]].

## Bonos de categoría y múltiplos de vida

- **Bonos por nivel:** a diferencia de la Mejora Natural (tope `+100`), los bonos de categoría no tienen límite en habilidades secundarias ni sobrenaturales. En **habilidades de combate** (`HA`, `HP`, `HE`) nunca pueden superar **`+50`**, incluso tras un cambio de categoría.
- **Nivel 0:** las fichas de [[personajes-de-nivel-cero|nivel cero]] no suman bonos de categoría hasta ascender a nivel 1.
- **Múltiplos de vida:** invertir el coste en `PD` (`CosteMultiploPV`) suma tantos PV como la **`CON`** del personaje. No consume límite de primaria (es habilidad especial).

## Reglas del cambio de categoría

1. **Preaviso de 2 niveles:** si lo declaras en nivel `2`, se efectúa al alcanzar nivel `4`. Requiere además paso efectivo de tiempo de juego y entrenamiento (ver [[experiencia-y-subida-de-nivel|Experiencia y Subida de Nivel]]).
2. **Coste en PD según afinidad de arquetipo:** **`20 PD`** (mismo arquetipo), **`40 PD`** (una o ambas categorías mixtas con al menos un arquetipo en común) o **`60 PD`** (arquetipos distintos).
3. **Conservación total:** el personaje no olvida ninguna habilidad previa ni pierde nivel; conserva todo lo adquirido y desde ese momento aplica los costes y bonos innatos de la nueva categoría (siempre respetando el tope global `+50` de combate).

:::author-faq{id="faq-cat-guardar-pd"}:::
:::author-faq{id="faq-cat-no-inventar"}:::

## Catálogo oficial en vivo (categories.json)

:::catalog{type="categories" title="Todas las categorías oficiales (22)" limit="25"}:::
