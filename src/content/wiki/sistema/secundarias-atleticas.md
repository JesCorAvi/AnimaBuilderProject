---
slug: secundarias-atleticas
title: Secundarias Atléticas
aliases: [Acrobacias, Atletismo, Montar, Nadar, Saltar, Trepar, Tabla 8, Tabla 9, Tabla 10]
namespace: reglas
category: sistema
bookTheme: core
priority: 86
tldr: "El grupo Atléticas reúne 6 habilidades físicas (5 con Agilidad y Saltar con Fuerza). Todas sufren penalizador por armadura (excepto Montar); en Nadar no puede reducirse con Llevar Armadura. Atletismo (T8), Nadar (T9) y Saltar (T10) fijan mejoras de Tipo de Movimiento y resistencia al cansancio."
tldrSteps:
  - "Aplicar el penalizador por armadura salvo en Montar (en Nadar nunca se reduce con Llevar Armadura)."
  - "Usar Tabla 8 para correr/resistir cansancio, Tabla 9 para nadar y Tabla 10 para saltar."
  - "Ningún modificador de Atletismo o Saltar eleva el Tipo de Movimiento por encima de 10 sin Inhumanidad o Zen."
quickTable:
  caption: Tablas 8, 9 y 10 — Atletismo, Nadar y Saltar (Core Exxet p. 49)
  headers: [Resultado, Atletismo (Mov / Corriendo / Máx), Nadar (TM), Saltar (TM)]
  rows:
    - ["Base (< 40)", "— / 1 min / 1 asalto", "-8", "-1"]
    - ["FAC (40) / MED (80)", "— / 5 min / 2 as. | 10 min / 5 as.", "-5 / -4", "+0 / +0"]
    - ["DIF (120) / MDF (140)", "— / 20 min / 10 as. | 40 min / 15 as.", "-3 / -3", "+1 / +1"]
    - ["ABS (180) / CIM (240)", "+1 / 1 h / 1 min | 2 h / 2 min", "-2 / -2", "+2 / +2"]
    - ["IMP (280) / INH (320)", "+2 / 5 h / 3 min | 1 día / 5 min", "-1 / 0", "+4 / +5"]
infobox:
  tipo: Habilidades secundarias
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "49"
    section: "Capítulo 4: Atléticas (Tablas 8–10)"
  terminosClave: [Acrobacias, Atletismo, Montar, Nadar, Saltar, Trepar]
  formulasRapidas:
    - etiqueta: Velocidad trepando
      formula: "⌊TM / 4⌋  (+1 TM por cada grado sobre la dificultad)"
    - etiqueta: Equipo de escalada
      formula: "+40 a Trepar"
references:
  - book: Core Exxet
    pages: "49"
    section: "Atléticas (Tablas 8, 9 y 10)"
status: revisado
lot: R2
---

## Resumen de las seis habilidades atléticas

Todas forman parte de [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]] y aplican **`-30`** si no están entrenadas.

- **Acrobacias (`AGI`, penalizador armadura):** volteretas, equilibrio (cuerda floja) y reducción de daño en caídas.
- **Atletismo (`AGI`, penalizador armadura):** resistencia corriendo y velocidad punta según la **Tabla 8**. Correr por encima del *Tipo de Movimiento* natural cuesta automáticamente **`1` punto de Cansancio por asalto** (ver [[cansancio-y-recuperacion|Cansancio y Recuperación]]). No supera `TM 10` sin [[inhumano-y-zen|Inhumanidad o Zen]].
- **Montar (`AGI`):** equitación y manejo de monturas alteradas (saltos, marchas forzadas, acrobacias desde la grupa; válido para caballos, camellos, elefantes, etc.).
- **Nadar (`AGI`, penalizador armadura NO reducible):** desplazamiento acuático según la **Tabla 9**. *Llevar Armadura* **no reduce** su penalizador. Agua revuelta resta `-1` a `-4` al `TM`; si `TM ≤ 0`, el personaje se hunde irremisiblemente.
- **Saltar (`FUE`, penalizador armadura):** amplía el `TM` solo a efectos de distancia de salto (horizontal y vertical) según la **Tabla 10**. No supera `TM 10` sin *Inhumanidad* o *Zen*.
- **Trepar (`AGI`, penalizador armadura):** escalada de muros y árboles. Equipo apropiado otorga **`+40`**. La velocidad base es **`TM / 4`** redondeado hacia abajo; cada grado de dificultad superado por encima del requerido suma **`+1` al `TM`** de escalada.

## Tablas completas de movimiento (Core Exxet p. 49)

| Resultado | Atletismo: bono TM | Corriendo (-1 Cans.) | Mov. máx. (-1 Cans.) | Nadar (mod. TM) | Saltar (mod. TM) |
| --- | --- | --- | --- | --- | --- |
| **Sin éxito (`< 40`)** | `—` | `1 min` | `1 asalto` | `-8` | `-1` |
| **Fácil (`40`)** | `—` | `5 min` | `2 asaltos` | `-5` | `+0` |
| **Media (`80`)** | `—` | `10 min` | `5 asaltos` | `-4` | `+0` |
| **Difícil (`120`)** | `—` | `20 min` | `10 asaltos` | `-3` | `+1` |
| **Muy Difícil (`140`)** | `—` | `40 min` | `15 asaltos` | `-3` | `+1` |
| **Absurdo (`180`)** | `+1` | `1 hora` | `1 min` | `-2` | `+2` |
| **Casi Imposible (`240`)** | `+1` | `2 horas` | `2 min` | `-2` | `+2` |
| **Imposible (`280`)** | `+2` | `5 horas` | `3 min` | `-1` | `+4` |
| **Inhumano (`320`)** | `+2` | `1 día` | `5 min` | `0` | `+5` |
