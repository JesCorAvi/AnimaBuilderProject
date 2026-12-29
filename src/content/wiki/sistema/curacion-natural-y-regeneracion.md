---
slug: curacion-natural-y-regeneracion
title: Curación Natural y Regeneración
aliases: [Regeneración, Nivel de regeneración, Tabla 23, Tabla 24, Curación natural, Amputación, Reimplante, Gnosis 40, Gnosis 45]
namespace: reglas
category: sistema
bookTheme: core
priority: 87
tldr: "El Nivel de Regeneración (1–12 según CON 3–20 en Tabla 23; sin requerir Inhumanidad) fija cuántos PV y negativos físicos recupera al día/minuto/asalto (Tabla 24). Desde nivel 6 evita sangrado, desde 7–18 reimplanta o regenera miembros amputados y los niveles 19 y 20 exigen Gnosis 40 y 45. Seres con Acumulación de daño multiplican PV ×5."
tldrSteps:
  - "Consultar Tabla 23 con CON para obtener el nivel de Regeneración (sin necesidad de Inhumanidad)."
  - "Sumar bonos externos (ej. Legado Toa +1, Vetala +4, poderes) respetando Gnosis 40/45 para niveles 19 y 20."
  - "Aplicar Tabla 24 según si el personaje descansa o sigue activo (×5 PV en criaturas con Acumulación de daño)."
quickTable:
  caption: Resumen rápido de Regeneración (Core Exxet Tablas 23–24)
  headers: [Regen. (CON base), Descanso / Sin desc., Red. neg., Capacidad especial]
  rows:
    - ["1–4 (CON 3–10+)", "10–40 / 5–20 al día", "-5 a -10/día", "—"]
    - ["5–6 (CON 12–13)", "50–75 / 25–30 al día", "-10 a -15/día", "Sin cicatrices (5) · No sangra (6)"]
    - ["7–10 (CON 14–17)", "100–500/d (10: 1/min)", "-20 a -40/día", "Reimplantar limpio · Autoestab. (9)"]
    - ["14–18 (bonos)", "1–50 PV/asalto", "-15/h a -25/as.", "Miembros rebrotan (15–18)"]
    - ["19* / 20* (Gn. 40/45)", "100 / 250 PV/asalto", "Todos", "Anula críticos físicos (20)"]
infobox:
  tipo: Tabla de referencia
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "59"
    section: "Capítulo 5: La Recuperación (Tablas 23 y 24)"
  terminosClave: [Regeneración, CON, Tabla 23, Tabla 24, Gnosis 40, Gnosis 45, Acumulación de daño]
  formulasRapidas:
    - etiqueta: Acumulación de daño
      formula: "PV regenerados × 5"
references:
  - book: Core Exxet
    pages: "59"
    section: "Tablas 23 y 24: Índice de regeneración y curación"
catalogRefs:
  - core-table
status: revisado
lot: R3
---

## Reglas de aplicación

- **Sin bloqueo humano:** no hace falta [[inhumano-y-zen|Inhumanidad]] para obtener el nivel de Regeneración correspondiente a una `CON > 10`.
- **Requisitos divinos:** Regeneración **`19`** exige **`Gnosis ≥ 40`**; Regeneración **`20`** exige **`Gnosis ≥ 45`** (*Tabla 24*).
- **Descanso:** implica pasar el día con cuidados y movimiento mínimo.
- **Negativos continuos:** reduce penalizadores físicos de lesiones (huesos rotos, conmociones, críticos `> 50` sin amputación).
- **Acumulación de daño:** las criaturas con [[acumulacion-de-dano|Acumulación de Daño]] multiplican por **`5`** los PV curados.

## Tabla 23 (CON → Regeneración) y Tabla 24 completa

`CON 1–2`: ninguna · `3–7`: `1` · `8–9`: `2` · `10`: `3` · `11`: `4` · `12`: `5` · `13`: `6` · `14`: `7` · `15`: `8` · `16`: `9` · `17`: `10` · `18`: `11` · `19–20`: `12`.

| Nivel | Descansando | Sin descanso | Red. negativos | Capacidades especiales |
| --- | --- | --- | --- | --- |
| `1` | `10`/día | `5`/día | `-5`/día | — |
| `2` | `20`/día | `10`/día | `-5`/día | — |
| `3` | `30`/día | `15`/día | `-5`/día | — |
| `4` | `40`/día | `20`/día | `-10`/día | — |
| `5` | `50`/día | `25`/día | `-10`/día | No quedan cicatrices. |
| `6` | `75`/día | `30`/día | `-15`/día | No sufre efectos de desangramiento. |
| `7` | `100`/día | `50`/día | `-20`/día | Miembro limpiamente amputado se une en `1` semana. |
| `8` | `250`/día | `100`/día | `-25`/día | Como `7`, en `5` días. |
| `9` | `500`/día | `200`/día | `-30`/día | Como `7`, en `3` días. Supera *Entre la vida y la muerte* auto. |
| `10` | `1`/minuto | `NA` | `-40`/día | Como `7`, en `1` día. |
| `11` | `2`/minuto | `NA` | `-50`/día | Cualquier miembro amputado se une en `1` semana. |
| `12` | `5`/minuto | `NA` | `-5`/hora | Como `11`, en `3` días. |
| `13` | `10`/minuto | `NA` | `-10`/hora | Como `11`, en `1` día. |
| `14` | `1`/asalto | `NA` | `-15`/hora | Como `11`, en pocas horas. |
| `15` | `5`/asalto | `NA` | `-20`/hora | Unión en `1` asalto; rebrota en `1` semana (salvo cabeza). |
| `16` | `10`/asalto | `NA` | `-10`/minuto | Rebrota en `1` día (salvo cabeza). |
| `17` | `25`/asalto | `NA` | `-10`/asalto | Rebrota en pocos minutos (salvo cabeza). |
| `18` | `50`/asalto | `NA` | `-25`/asalto | Rebrota en pocos asaltos (salvo cabeza). |
| `19` (Gn. 40) | `100`/asalto | `NA` | Todos | Seccionado crece funcional en `1` asalto (*Gnosis ≥ 40*). |
| `20` (Gn. 45) | `250`/asalto | `NA` | Todos | Todos los críticos físicos anulados (*Gnosis ≥ 45*). |

:::catalog{type="core-table" filter="regeneracion" title="Tabla viva de Regeneración (core_tables.json)" limit="20"}:::
