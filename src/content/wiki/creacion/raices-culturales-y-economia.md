---
slug: raices-culturales-y-economia
title: Raíces Culturales y Economía
aliases: [Raíces culturales, Economía, Dinero, Monedas, MO, MP, MC, Oro, Plata, Cobre, Fondos iniciales, Equipo inicial, Disponibilidad, Clase social]
namespace: reglas
category: creacion
bookTheme: elan
priority: 86
tldr: "Gaïa usa tres monedas decimales/centesimales: 1 MO = 100 MP y 1 MP = 10 MC. El dinero inicial depende de la clase social (Pobre 5 MC, Media 1 MO, Alta 20 MO, Baja nobleza 150 MO). El impuesto imperial encarece las armas un 70–90 % en gran parte del Viejo Continente (con excepciones regionales)."
tldrSteps:
  - "Definir región y clase social (elección o 1d10: 1 Pobre, 2–5 Media, 6–9 Alta, 0 Baja nobleza)."
  - "Aplicar los bonos de la raíz cultural correspondiente (si el DJ usa esa regla opcional)."
  - "Comprobar fondos iniciales, disponibilidad (Común / B / A), impuesto sobre armas y tipo de cambio regional."
quickTable:
  caption: Conversión monetaria y fondos iniciales (Core Exxet p. 68)
  headers: [Clase social, Tirada 1d10, Fondos iniciales, Cambio]
  rows:
    - ["Pobre", "1", "5 MC", "1 MP = 10 MC"]
    - ["Media", "2–5", "1 MO", "1 MO = 100 MP"]
    - ["Alta", "6–9", "20 MO", "1 MO = 1.000 MC"]
    - ["Baja nobleza", "0 (10)", "150 MO", "Común / B / A"]
infobox:
  tipo: Trasfondo y equipo
  subsistema: Creación y Economía
  libroPrincipal:
    book: Core Exxet
    pages: "68"
    section: "Capítulo 8: El dinero y Fondos iniciales"
  terminosClave: [MO, MP, MC, Disponibilidad, Raíces culturales, Clase social, Impuesto sobre armas]
  formulasRapidas:
    - etiqueta: Equivalencias de monedas
      formula: "1 MO = 100 MP = 1.000 MC"
    - etiqueta: Impuesto imperial sobre armas
      formula: "+70 % a +90 % (Viejo Continente; var. por nación)"
authorFaqs:
  - id: faq-eco-precios-errata
    question: "¿Qué precios oficiales fueron corregidos en la fe de erratas del Core Exxet?"
    summary: "Pólvora (2 disparos): 10 MO. Catalejo: 150 MO. Libro en blanco grande: 1 MO."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata p. 68)"
    sourceType: complemento
    impact: errata
  - id: faq-eco-precios-equipo
    question: "¿Dónde figuran los precios y pesos de las armas orientales y armaduras adicionales?"
    summary: "El Complemento Web Vol. 3 añade tablas oficiales de precios, pesos y disponibilidad para decenas de armas y armaduras adicionales (p. ej. Naginata 35 MO, Katana/Wakizasi 20 MO, Brigantina 30 MO, O-Yoroi 400 MO)."
    sourceRef: "Complemento Web Vol. 3, p. 5"
    sourceType: complemento
    impact: aclara
references:
  - book: Core Exxet
    pages: "68"
    section: "El dinero, Fondos iniciales y Disponibilidad"
  - book: Gaïa Vol. I
    pages: "14"
    section: "Impuesto sobre armas"
  - book: Gaïa Vol. II
    pages: "9"
    section: "Países con valores monetarios alterados"
  - book: Complemento Web Vol. 2
    pages: "1"
  - book: Complemento Web Vol. 3
    pages: "5"
catalogRefs:
  - cultural-roots
status: revisado
lot: R1
---

## Monedas, disponibilidad y equipo inicial

Las monedas de Gaïa (*Escudos*) se dividen en **cobre (`MC`)**, **plata (`MP`)** y **oro (`MO`)**, con conversión estándar **`1 MO = 100 MP = 1.000 MC`**. Para las excepciones de divisa en [[eurakia-y-los-interregnos|Eurakia]] e Islas Lejanas (*Ygdramar, Corinia, Itzi, [[bekent|Beckent]]*) y el desglose del impuesto sobre armas, consulta [[valores-monetarios-y-divisas-de-gaia|Valores Monetarios y Divisas de Gaïa]].

- **Disponibilidad:** sin marca = común (aldeas/ciudades); **`B`** = raro (grandes capitales); **`A`** = muy raro (casi imposible de encontrar). El equipo regional (como armas orientales) suele subir de rareza fuera de su tierra de origen.
- **Armas y armaduras iniciales:** quienes poseen habilidades de combate comienzan con su arma básica (y opcionalmente armadura ligera económica) además de sus fondos.
- **Catálogo de precios:** usa la pestaña **Tienda** de tu ficha o el buscador `Ctrl+K`. Para calidad y rotura, ver [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]; para materiales, gemas y precios de Sol Negro, consulta [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]] y [[reliquias-maldiciones-y-complementos|Reliquias, Maldiciones y Complementos Web]].

:::author-faq{id="faq-eco-precios-errata"}:::
:::author-faq{id="faq-eco-precios-equipo"}:::

## Catálogo oficial en vivo (cultural_roots.json)

*(Las 102 raíces culturales se muestran parcialmente abajo; usa filtros en tu ficha al elegir origen cultural.)*

:::catalog{type="cultural-roots" title="Muestra de raíces culturales oficiales (Abel)" limit="20"}:::
