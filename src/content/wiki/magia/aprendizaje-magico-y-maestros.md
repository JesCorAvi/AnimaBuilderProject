---
slug: aprendizaje-magico-y-maestros
title: Aprendizaje Mágico, Conjuros Improvisados y Maestros
aliases: [Aprendizaje mágico, Arcana Tabla 1, Conjuro improvisado, Insuficiente conocimiento mágico, Maestro mágico, Instructor mágico, Aprender esferas metamágicas, Textos místicos]
namespace: reglas
category: magia
bookTheme: arcana
priority: 90
tldr: "Arcana Exxet (pp. 008–009) define el tiempo necesario para aprender conjuros y esferas metamágicas según el Grado de Aprendizaje (NM total 2–500, Grados 1–6) frente al nivel del conjuro (2–100) en la Tabla 1. Incluye la regla de conjuro improvisado (INT vs 10 + dif/2; fallo gasta Zeón Arcano) y la distinción exacta entre Instructor y Maestro (+3 Grados)."
tldrSteps:
  - "Determinar Grado de aprendizaje según NM total (1.º 2–28 .. 6.º 300–500)."
  - "Cruzar con el tramo del conjuro (o 10 × Requisito de nivel si es esfera metamágica) en la Tabla 1."
  - "Aplicar modificadores: +1 Grado (nivel sobrenatural, Instructor, Textos místicos no apilable, Maestría en Ocultismo), +2 (Maestro), +1 nivel dif. (estudio parcial, seleccionado, vía opuesta)."
  - "Si aún no lo dominas pero tienes NM libre: control de INT vs 10 + (dif/2) para improvisarlo en grado Base."
quickTable:
  caption: "Resumen de tiempos en Tabla 1 (Arcana Exxet p. 008)"
  headers: [Grado (NM total), Nv 2–20, Nv 22–40, Nv 42–60, Nv 62–80, Nv 82–100]
  rows:
    - ["1.º (2–28)", "Diario / Sem.", "Mes / Trim.", "Semes. / Anual", "Década / —", "—"]
    - ["2.º (30–48)", "Hora / Diario", "Sem. / Mes", "Trim. / Semes.", "Anual / Década", "—"]
    - ["3.º (50–68)", "Min. / Hora", "Diario / Sem.", "Mes / Trim.", "Semes. / Anual", "Década / NA"]
    - ["4.º (70–148)", "Auto. / Min.", "Hora / Diario", "Sem. / Mes", "Trim. / Semes.", "Anual / Década"]
    - ["5.º (150–298)", "Auto. / Auto.", "Min. / Hora", "Diario / Sem.", "Mes / Trim.", "Semes. / Anual"]
    - ["6.º (300–500)", "Auto. / Auto.", "Auto. / Min.", "Hora / Diario", "Sem. / Mes", "Trim. / Semes."]
infobox:
  tipo: Regla de campaña
  subsistema: Magia (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "008–009"
    section: "Capítulo I: Aprendizaje Mágico (Tabla 1)"
  terminosClave: [Tabla 1 Arcana, Grado de aprendizaje, Conjuro improvisado, Instructor, Maestro, Ocultismo]
  formulasRapidas:
    - etiqueta: Conjuro improvisado
      formula: "INT vs 10 + floor((Nv_conjuro - Nv_via) / 2)"
    - etiqueta: Esfera metamágica
      formula: "Nivel equivalente = Requisito de nivel × 10"
references:
  - book: Arcana Exxet
    pages: "008–009"
    section: "Aprendizaje Mágico y Tabla 1"
  - book: Arcana Exxet
    pages: "011"
    section: "Ventaja Hechicero Nato (+2 Grados)"
status: revisado
lot: R6
---

## Tabla 1 completa: Aprendizaje de los Conjuros

Disponer de `NM` libre no concede automáticamente conjuros avanzados en mitad de una campaña (ver [[fundamentos-de-la-magia|Fundamentos de la Magia]]):

| Grado (NM total) | `2–10` | `12–20` | `22–30` | `32–40` | `42–50` | `52–60` | `62–70` | `72–80` | `82–90` | `92–100` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **1.º (`2–28`)** | Diario | Sem. | Mes | Trim. | Semes. | Anual | Década | — | — | — |
| **2.º (`30–48`)** | Hora | Diario | Sem. | Mes | Trim. | Semes. | Anual | Década | — | — |
| **3.º (`50–68`)** | Min. | Hora | Diario | Sem. | Mes | Trim. | Semes. | Anual | Década | NA |
| **4.º (`70–148`)** | Auto. | Min. | Hora | Diario | Sem. | Mes | Trim. | Semes. | Anual | Década |
| **5.º (`150–298`)** | Auto. | Auto. | Min. | Hora | Diario | Sem. | Mes | Trim. | Semes. | Anual |
| **6.º (`300–500`)** | Auto. | Auto. | Auto. | Min. | Hora | Diario | Sem. | Mes | Trim. | Semes. |

## Modificadores al aprendizaje

- **Partida de nivel sobrenatural extremo:** `+1` Grado.
- **Instructor:** `+1` Grado. **Maestro:** `+2` Grados.
- **Textos místicos:** `+1` Grado (no se apila con Instructor ni Maestro).
- **Maestría en *Ocultismo* (`> 200`):** `+1` Grado. **Ventaja *Hechicero Nato*:** `+2` Grados.
- **Estudio no exclusivo (en aventura):** `+1` tramo de Dificultad.
- **Conjuro seleccionado suelto:** `+1` tramo de Dificultad (`+2` tramos en total si pertenece a una [[vias-de-magia-y-subvias|vía opuesta]]).
- **Esferas metamágicas:** su nivel equivalente en la *Tabla 1* es **`10 × Requisito de nivel`** (ver [[metamagia-y-esferas|Metamagia y Esferas]]).

## Insuficiente conocimiento mágico (conjuro improvisado)

En una emergencia, un mago con suficiente **`NM` libre** para alcanzar ese conjuro en una vía que ya conoce puede intentar formularlo sin haberlo estudiado:

- **Control requerido:** `INT` contra **`10 + (Nivel_conjuro - Nivel_vía_actual) / 2`** (ej. vía `30` intentando *Rayo* nivel `46` → `10 + 8 = 18`).
- **Resultado:** con éxito lanza el conjuro en **grado Base**; si falla, pierde el coste en **Zeón de grado Arcano**.
- **Obligación posterior:** los siguientes puntos de `NM` que adquiera deberán destinarse a avanzar por esa vía hasta alcanzar ese conjuro.

## Instructor frente a Maestro

- **Instructor:** cualquier hechicero que domine un conjuro o mayor nivel de vía que el aprendiz desconoce.
- **Maestro:** alguien que **además** supera al aprendiz en al menos **`3` Grados de aprendizaje** en la *Tabla 1*.
