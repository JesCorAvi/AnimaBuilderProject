---
slug: dano-y-armadura
title: Daño y Armadura (TDA y TA)
aliases: [TDA, TA, Tipo de Armadura, Absorción, Tabla de daño, Tipos de ataque, Arma a dos manos, Dos manos, FIL, CON, PEN, CAL, FRI, ELE, ENE, Armaduras, Yelmos]
namespace: reglas
category: combate
bookTheme: core
priority: 97
tldr: Tras impactar en combate, se resta la Absorción del defensor (20 base + 10 por cada punto de TA frente al tipo de daño) al Resultado del Asalto. Si quedan al menos 10 puntos, cada decena completa equivale a un 10 % del daño final del arma.
tldrSteps:
  - Identificar el tipo de daño (FIL, CON, PEN, CAL, FRI, ELE o ENE) y consultar la TA correspondiente.
  - Calcular Absorción = 20 + (TA × 10).
  - Restar Absorción al Resultado del Asalto (Resultado neto = Resultado - Absorción).
  - Si es < 10 → no causa heridas (aunque sí pone a la defensiva); si es ≥ 10 → truncar a múltiplos de 10 para obtener el % de daño (ej. 62 → 60 %).
quickTable:
  caption: Porcentajes rápidos de la Tabla de Daño (Tabla 42)
  headers: [Resultado neto, "%", "Daño 40", "Daño 60", "Daño 80"]
  rows:
    - ["0 a 9", "0 %", "0", "0", "0"]
    - ["20 a 29", "20 %", "8", "12", "16"]
    - ["50 a 59", "50 %", "20", "30", "40"]
    - ["80 a 89", "80 %", "32", "48", "64"]
    - ["100 a 109", "100 %", "40", "60", "80"]
    - ["150 a 159", "150 %", "60", "90", "120"]
    - ["200 a 209", "200 %", "80", "120", "160"]
infobox:
  tipo: Resolución de daño
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "81–83, 86–87"
    section: "Las armaduras, Absorción y Tabla 42"
  terminosClave: [TDA, TA, Absorción, FIL, CON, PEN, CAL, FRI, ELE, ENE]
  formulasRapidas:
    - etiqueta: Absorción total
      formula: "20 + (TA × 10)"
    - etiqueta: Porcentaje de daño
      formula: "floor((Resultado - Absorción) / 10) × 10%"
    - etiqueta: Combinar armaduras
      formula: "TA_max + floor(TA_otra / 2)"
authorFaqs:
  - id: faq-dano-sagrado
    question: "¿La luz y la oscuridad son automáticamente sagradas o impías?"
    summary: "No. Los elementos no equivalen al alineamiento espiritual: el doble daño por armas sagradas solo se aplica a criaturas explícitamente vulnerables a lo sagrado, no a personas simplemente malvadas ni por ser daño luminoso."
    sourceRef: "Compilación de los Foros, pp. 37–38 (Tema Sagrado/Impío)"
    sourceType: foros
    impact: aclara
  - id: faq-dano-yelmos-errata
    question: "¿Qué clase (dura o blanda) corresponde a los yelmos?"
    summary: "La fe de erratas oficial fija como Duros los yelmos de Anilla, Frentón, Coronilla y Completo Abierto (además de Completo Cerrado), y como Blanda la Capucha de Malla (y Capucha de Cuero)."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata p. 79)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "73, 81–83"
    section: "Tipos de ataque y Tablas 37–40"
  - book: Core Exxet
    pages: "86–87"
    section: "Absorción y Tabla 42: Daños calculados"
  - book: Compilación de los Foros
    pages: "37–38"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Errata Yelmos y Clases"
status: revisado
lot: A
---

## Absorción y cálculo porcentual

Todo golpe que supera la [[ataque-y-defensa|Defensa Final]] pasa por la **Absorción** antes de restar PV:

:::formula{label="Cálculo de PV perdidos"}
Absorción       = 20 + (TA frente al tipo de ataque × 10)
Resultado neto  = Resultado del Asalto − Absorción
% de daño       = floor(Resultado neto / 10) × 10 %   (0 % si Resultado neto < 10)
PV perdidos     = Daño final del arma × (% de daño / 100)
:::

- **Menos de 10 puntos netos:** no se produce herida (el golpe rebota o rasga ropa), pero el defensor igualmente queda **puesto a la defensiva**.
- **Daño final del arma:** `Daño base + bono de FUE` (redondeado hacia arriba a múltiplos de `10`). Si el arma se usa a dos manos cuando lo permite, el bono de `FUE` se **dobla**.
- **Umbral de crítico:** si los PV perdidos en un único impacto alcanzan la **mitad de los PV actuales** (o el `10 %` en un punto vulnerable), se dispara un [[criticos-y-localizaciones|Crítico]].

## Los siete tipos de ataque (TA)

| Código | Nombre | Origen habitual |
| --- | --- | --- |
| `FIL` | Filo | Espadas, hachas, garras cortantes, tajos. |
| `CON` | Contundente | Mazas, martillos, escudos, puños, caídas, presas. |
| `PEN` | Penetrante | Lanzas, estoques, flechas, balas. |
| `CAL` | Calor | Fuego, magma, quemaduras. |
| `FRI` | Frío | Hielo, ventiscas, temperaturas extremas. |
| `ELE` | Electricidad | Rayos, descargas eléctricas. |
| `ENE` | Energía | Ataques místicos o espirituales que afectan la esencia (ver [[escudos-y-defensa-magica|Escudos y Defensa Mágica]] y [[lanzamiento-y-proyeccion-magica|Proyección Mágica]]). |

:::author-faq{id="faq-dano-sagrado"}:::

## Llevar armadura y combinaciones

- **Requerimiento (`Llevar Armadura`):** si no alcanzas el requisito, sufres un penalizador físico igual a la diferencia. Cada punto **por encima** del requisito reduce el penalizador natural al turno/secundarias; cada **50 puntos** por encima reduce `1` punto la restricción de movimiento.
- **Capas múltiples:** máximo **1 armadura dura** más hasta **2 blandas**. Cada capa adicional (salvo naturales) impone **`-20` fijo** al turno y secundarias afectadas (no reducible con *Llevar Armadura*), y suma requerimientos, penalizadores naturales y restricciones de movimiento.
- **Cálculo de TA combinada:** toma la TA más alta de cada columna y suma la **mitad redondeada hacia abajo** de cada otra TA (ej. `TA 6` + `TA 5` → `6 + 2 = 8`).
- **Yelmos:** solo protegen la **cabeza** (golpes apuntados o localización `91–00`). No cuentan como capa extra de combinación, pero sí suman requerimientos y penalizan *Advertir/Buscar*.

:::author-faq{id="faq-dano-yelmos-errata"}:::

## Catálogo oficial en vivo (equipment.json)

:::catalog{type="armors" title="Armaduras oficiales y sus TA (FIL..ENE)" limit="25"}:::
