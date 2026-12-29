---
slug: tiradas-regla-del-10-y-maestria
title: Tiradas, Regla del 10 y Maestría
aliases: [Tirada de dados, Controles, Control de habilidad, Control de resistencia, Control de característica, Regla del 10, Maestría, Nivel de pifia, Regla del 1]
namespace: reglas
category: sistema
bookTheme: core
priority: 97
tldr: "Anima emplea tres controles base: Habilidad (1d100 abierto + hab., pifia en 1–3), Resistencia (1d100 sin abierta, éxito si base > dif. o 100 natural) y Característica (1d10 + atr.; sin regla del 1 en Core Exxet, un 10 suma +12). Superar 200 en una habilidad otorga Maestría (el 3 deja de ser pifia)."
tldrSteps:
  - "Identificar tipo de control: Habilidad (1d100 abierto), Resistencia (1d100 cerrado) o Característica (1d10)."
  - "En controles de Habilidad, aplicar Tirada Abierta (90+) o Pifia (1–3; solo 1–2 con Maestría > 200)."
  - "En controles de 1d10, aplicar la Regla del 10 (10 natural suma +12); en enfrentados, doblar puntos por encima de 4 de diferencia."
quickTable:
  caption: Los tres tipos de control oficial (Core Exxet p. 8 y erratas CW3)
  headers: [Control, Dado, Abierta / Especial, Pifia / Fallo]
  rows:
    - ["Habilidad", "1d100", "Sí (90+ / Maestría > 200)", "1–3 (1–2 con Maestría)"]
    - ["Resistencia", "1d100", "No (100 natural = éxito; base > dif. auto)", "No pifia"]
    - ["Característica", "1d10", "Regla del 10 (10 suma +12; sin regla del 1)", "Def. dif. 10+"]
infobox:
  tipo: Regla fundamental
  subsistema: Sistema base
  libroPrincipal:
    book: Core Exxet
    pages: "8–9, 47"
    section: "Tipos de controles, Pifia y Maestría"
  terminosClave: [1d100, 1d10, Regla del 10, Maestría, Nivel de Pifia, Éxito automático]
  formulasRapidas:
    - etiqueta: Maestría
      formula: "Habilidad final > 200  →  el 3 deja de ser Pifia"
    - etiqueta: Regla del 10 (errata)
      formula: "10 en 1d10 → suma +12 (sin regla del 1)"
authorFaqs:
  - id: faq-tir-regla10-cw3
    question: "¿Cómo quedó redactada oficialmente la Regla del 10 y la regla de éxito automático en Resistencias?"
    summary: "CW3 p. 2 corrige ambas en Core Exxet p. 8: en 1d10 no existe regla del 1 y sacar un 10 suma +12; en Resistencias, si tu Resistencia base supera la dificultad (no hace falta +20), se supera automáticamente."
    sourceRef: "Complemento Web Vol. 3, pp. 2 y 4"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "8–9, 47"
    section: "La Pifia, Maestría y Controles"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
status: revisado
lot: R2
---

## Los tres tipos de control del sistema

- **Controles de Habilidad (`1d100 + habilidad`):** admiten [[pifias-y-tiradas-abiertas|Tirada Abierta]] (`90+` en el primer dado, `91+`, `92+`...) y Pifia (`1–3`). Pueden ser **contra dificultad** (*Tabla 7* en [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]]) o **enfrentados** entre dos contendientes (a veces con márgenes mínimos obligatorios).
- **Controles de Resistencia (`1d100 + Resistencia`):** **no** admiten Tirada Abierta ni Pifia. Un **`100` natural** siempre tiene éxito, independientemente de la dificultad. Según la errata de *CW3* (p. 2), basta que la Resistencia base **supere la dificultad** para aprobar automáticamente (ya no exige `+20`).
- **Controles de Característica (`1d10 + característica`):** si no se indica dificultad, se asume **Normal (`10+`)**. La *Tabla 1* marca `6+` (Simple), `10+` (Normal), `15+` (Complejo) y `20+` (Extremo). En **enfrentados**, gana quien logre la mayor diferencia sobre su rival (empate si coinciden).

## Regla del 10 y eliminación de la regla del 1

En la edición original existía penalizador por sacar `1` en `1d10`; *Core Exxet* y *Complemento Web Vol. 3* (pp. 2, 4) lo eliminan por completo. En su lugar rige la **Regla del 10**: obtener un `10` natural en `1d10` suma **`+12`** a la característica (p. ej. `DES 9` + `10` natural = `21`, no `19`).

:::author-faq{id="faq-tir-regla10-cw3"}:::

## Nivel de Pifia fuera de combate

Al obtener `1`, `2` o `3` en un `1d100` (solo `1` o `2` con Maestría), la acción fracasa automáticamente y se lanza `1d100` **sin Tirada Abierta** para determinar el **Nivel de Pifia**:

- **Habilidad enfrentada:** el Nivel de Pifia se **resta** directamente de la habilidad final.
- **Acción directa (*Core Exxet*, p. 47):** de `1` a `50` la acción simplemente falla; valores mayores escalan en consecuencias graves acordes al contexto (ver también [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]] en combate).

## Maestría (habilidad final superior a 200)

Cuando una habilidad final supera **`200`**, el personaje alcanza el grado de **Maestría**: reduce un grado su rango de pifia, de modo que sacar un **`3`** natural **deja de ser pifia** y se suma con normalidad.
