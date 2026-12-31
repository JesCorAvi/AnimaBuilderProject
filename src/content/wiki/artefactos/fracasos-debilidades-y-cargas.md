---
slug: fracasos-debilidades-y-cargas
title: Fracasos de Creación, Debilidades y Cargas de Energía
aliases: [Tabla 8 Fracaso creación, Tabla 9 Fracaso menor, Tabla 10 Cargas de energía, Debilidades de artefacto, Extinguible, Fallo intrínseco, Facetas sobrenaturales]
namespace: reglas
category: artefactos
bookTheme: core
priority: 95
tldr: "Prometheus Exxet (pp. 015 y 017) regula el sobrecoste por Facetas (+10 PP en todos los poderes de esa Faceta por cada adicional), el tope de Debilidades (nunca bajan de ½ del coste original), Extinguible (½ coste: -1 PP/día o -5 PP/uso), Cargas de Energía (-30 PP, exige Zeón/Ki/CV/PV para 5 asaltos en Tabla 10) y los fallos del Ritual (Tablas 8 y 9)."
tldrSteps:
  - "Si un artefacto tiene más de un poder de la misma Faceta, sumar +10 PP a todos los poderes de esa Faceta por cada poder adicional."
  - "Aplicar Debilidades asociadas a un poder (sin bajar nunca de ½ del coste original); Extinguible reduce ½ y Cargas reduce -30 PP."
  - "Si fallas el Ritual de Creación, consultar Tabla 8 (-1..-20 Intrínseco, -21..-50 Menor en Tabla 9, -50..-100 Absoluto, -101+ Catástrofe)."
quickTable:
  caption: "Tabla 10: Cargas de Energía (5 asaltos por carga) — Prometheus Exxet p. 017"
  headers: [Energía, Nv 1, Nv 2, Nv 3, Nv 4, Nv 5]
  rows:
    - ["Zeón (con ACT)", "10", "30", "60", "150", "250"]
    - ["Ki (acumular)", "1", "3", "6", "15", "25"]
    - ["CV", "1", "2", "4", "8", "12"]
    - ["Energía Vital (sacrificio)", "1 PV", "5 PV", "15 PV", "50 PV", "150 PV"]
infobox:
  tipo: Reglas de coste y fallo
  subsistema: Artefactos (Prometheus Exxet)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "015, 017"
    section: "Tablas 8–10, Debilidades, Facetas, Extinguible y Cargas"
  terminosClave: [Facetas, Debilidades, Extinguible, Cargas de Energía, Fallo Intrínseco, Catástrofe]
  formulasRapidas:
    - etiqueta: Sobrecoste por Faceta
      formula: "+10 PP a TODOS los poderes de la Faceta por cada adicional"
    - etiqueta: Suelo de Debilidades
      formula: "Coste final ≥ 0,5 * Coste original"
references:
  - book: Prometheus Exxet
    pages: "015, 017"
    section: "Tablas 8, 9 y 10; Debilidades, Facetas, Extinguible y Cargas"
status: revisado
lot: R10
---

## Facetas sobrenaturales y Debilidades (p. 017)

- **Recargo por Faceta:** concentrar poderes de la misma Faceta encarece su distribución energética. Si un objeto reúne más de una habilidad de la misma Faceta, **todos** los poderes de esa Faceta suman **`+10 PP` por cada poder adicional**. *Ejemplo oficial:* tres poderes ofensivos de `30 / 25 / 50 PP` suben `+20` cada uno hasta **`50 / 45 / 70 PP`**.
- **Debilidades:** siempre ligadas a un poder concreto (admiten varias por poder), descuentan PP pero **nunca pueden bajar el coste por debajo de la mitad (`½`) del valor original** (ej.: `60 PP` con `-15` y `-25` queda en `30 PP`, no `20`).
- **Extinguible:** reduce a la **mitad** el coste en PP del poder a cambio de degradarse: **`-1 PP/día`** en uso continuo (cesa al llegar a `0`) o **`-5 PP` por cada activación**. El Zeón en bruto usado como materia prima siempre impone *Extinguible* sin rebaja adicional.
- **Cargas de Energía (`Tabla 10`):** rebaja **`-30 PP`** por poder afectado y exige verter una única clase de energía (fija por artefacto: Zeón, Ki, CV o PV) para operar **5 asaltos** tomando como referencia el poder de **mayor nivel**. En seres con [[acumulacion-de-dano|Acumulación de Daño]], el coste en PV se multiplica por su múltiplo y se recupera como daño de sacrificio.

### Debilidades comunes por poder (Prometheus Exxet, pp. 20–32)

| Debilidad | Descuento PP / Nivel | Aplicación típica |
| --- | :---: | --- |
| **1 / 3 / 5 veces al día** | `-40 / -20 / -10 PP` *(Portales: `-30/-20/-10`)* | Ataques especiales, poderes activos y portales |
| **X Asaltos** *(recarga/uso)* | `-5 PP/asalto` (o `-Var.`) | Ataque especial, técnicas Ki y convocación |
| **Habilidad Final** | `-40 PP` o `-1 Nv` | Ataque especial y conjuros innatos (sin dado) |
| **Limitado / Única vía / Única disciplina** | `-20 PP` o `-1 Nv` | Inmunidades, resistencias, ACT, PM o Zeón |
| **Solo ante un tipo de magia / disciplina psi** | `-20 PP` | Bonos de resistencia (`RF..RP`) |
| **Condicionado** | `-10 a -40 PP` | Requisito narrativo/situacional de activación |
| **Solo enfrentamientos** | `-20 PP` y `-1 Nv` | Mejora de característica (no da bonos pasivos) |
| **No recuperación / Solo recuperación** | `-10 PP` / `-1 Nv` | Acumulación de Ki en artefacto |
| **Consume Ki** | `-50 PP` | Técnicas de Ki incrustadas |
| **Fuga de poder / Filtro debilitador** | `-40 PP` / `-25 PP` | Reserva de Ki (`-1 Ki/h` o carga a la mitad) |
| **Objeto dividido** | `-25 PP` | Poderes que exigen reunir piezas (p. ej. portales) |

*(Recuerda que el descuento acumulado de Debilidades nunca reduce el poder por debajo de **`½`** de su coste original.)*

## Tablas 8 y 9: fallos en el Ritual de Creación (p. 015)

| Nivel de fracaso (T8) | Consecuencia |
| --- | --- |
| **-1 a -20** | **Fallo Intrínseco:** el objeto parece funcionar, pero al menos 1 poder (al azar, en secreto) se corrompe en maldición |
| **-21 a -50** | **Fracaso Menor:** la energía no sella bien; tirar **`1d100`** en secreto en la **Tabla 9** |
| **-50 a -100** | **Fracaso Absoluto:** se pierden por completo el contenedor y la materia prima |
| **-101 o menos** | **Catástrofe:** liberación violenta de energía sobre el creador y las inmediaciones |

| 1d100 (T9 — Fracaso Menor) | Resultado |
| --- | --- |
| **1–30** | Funciona, pero todos sus poderes adquieren **Cargas de Energía** (*Tabla 10*) |
| **31–60** | Se pierde la **mitad** de los poderes (empezando por el mayor); el resto se vuelve **Extinguible** |
| **61–90** | **2 poderes** se corrompen y gana alguna maldición de [[objetos-malditos-y-lazos-animicos|Objetos Malditos]] |
| **91–100** | **3 poderes** se corrompen y gana **2 o 3 maldiciones** |

*(Nota editorial: Prometheus p. 015 solapa literalmente el valor `-50` entre Fracaso Menor y Fracaso Absoluto; conviene acordar en mesa si `-50` entra en Menor o Absoluto.)*

Consulta [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]] y [[objetos-malditos-y-lazos-animicos|Objetos Malditos y Lazos Anímicos]].
