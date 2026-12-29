---
slug: secundarias-de-vigor
title: Secundarias de Vigor
aliases: [Frialdad, Proezas de fuerza, Resistir el dolor, Tabla 13, Tabla 14, Tabla 15, Vigor]
namespace: reglas
category: sistema
bookTheme: core
priority: 85
tldr: "El grupo Vigor reúne tres habilidades de temple y aguante: Frialdad (VOL, pasiva, T13: +5 a +40 a Resistencias ante miedo/emociones), Proezas de fuerza (FUE, armadura, T14: +1 a +4 FUE temporal 2–5 asaltos; máx. 10 sin Inhumanidad/Zen) y Resistir el dolor (VOL, T15: anula -10 a -80 de negativos por dolor o cansancio)."
tldrSteps:
  - "Frialdad (pasiva): añadir el bono de la Tabla 13 a la Resistencia contra miedo o alteraciones emocionales."
  - "Proezas de fuerza: aplicar Tabla 14 durante 2–5 asaltos (-1 Cansancio si se usa más de 1 vez por minuto)."
  - "Resistir el dolor: aplicar Tabla 15 para restar únicamente negativos causados por dolor o cansancio (nunca sobrenaturales ni carencias)."
quickTable:
  caption: Tablas 13, 14 y 15 — Vigor (Core Exxet pp. 52–53)
  headers: [Dificultad, Frialdad T13, Proezas FUE T14, Resistir dolor T15]
  rows:
    - ["FAC (40) / MED (80)", "+5 / +10", "— / —", "— / -10"]
    - ["DIF (120) / MDF (140)", "+15 / +20", "+1 FUE / —", "-20 / -30"]
    - ["ABS (180) / CIM (240)", "+25 / +30", "+2 FUE / +3 FUE", "-40 / -50"]
    - ["IMP (280) / INH (320)", "+35 / +40", "+4 FUE / —", "-60 / -70"]
    - ["ZEN (440)", "—", "—", "-80"]
infobox:
  tipo: Habilidades secundarias
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "52–53"
    section: "Capítulo 4: Vigor (Tablas 13–15)"
  terminosClave: [Frialdad, Proezas de fuerza, Resistir el dolor, Tabla 13, Tabla 14, Tabla 15]
  formulasRapidas:
    - etiqueta: Coste Proezas de fuerza
      formula: "Duración 2–5 asaltos | >1 uso/min → -1 Cansancio"
authorFaqs:
  - id: faq-vig-vuln-dolor
    question: "¿Resistir el dolor u otros poderes de anulación suprimen por completo desventajas como Vulnerable al dolor?"
    summary: "No en el caso de poderes que eliminan penalizadores derivados de desventajas: el autor aclara que nunca se suprime por completo el efecto propio de la desventaja."
    sourceRef: "El Círculo de Bardos, 19/06/2020 (Matthew Gaul)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "52–53"
    section: "Vigor (Tablas 13, 14 y 15)"
  - book: El Círculo de Bardos
    pages: "19/06/2020"
status: revisado
lot: R2
---

## Las tres habilidades de Vigor

Todas integran [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]] (`-30` si no están entrenadas).

### Frialdad (VOL, pasiva — Tabla 13)

Mide la entereza en situaciones extremas. Cuando el personaje sufre un efecto sobrenatural que ataque su ánimo o sus emociones (como miedo o pánico), añade el bono de la **Tabla 13** a la Resistencia correspondiente.

### Proezas de fuerza (FUE, penalizador armadura — Tabla 14)

Permite exprimir la potencia muscular durante **`2–5` asaltos** (doblar barrotes, levantar rejas o superar el peso máximo temporalmente).

- **Cansancio:** usarla más de **una vez por minuto** consume **`1` punto de Cansancio** por intento adicional (ver [[cansancio-y-recuperacion|Cansancio y Recuperación]]).
- **Límite humano:** no permite superar **`FUE 10`** sin [[inhumano-y-zen|Inhumanidad o Zen]].
- **Repetición:** queda a criterio del DJ permitir repetir una tirada fallida.

### Resistir el dolor (VOL — Tabla 15)

Reduce los penalizadores a la acción causados **exclusivamente por dolor o cansancio** (no sirve contra carencias físicas ni efectos sobrenaturales puros).

:::author-faq{id="faq-vig-vuln-dolor"}:::

## Tablas completas 13, 14 y 15

| Dificultad | Valor | Frialdad (`T13`) | Proezas de Fuerza (`T14`) | Resistir el Dolor (`T15`) |
| --- | --- | --- | --- | --- |
| **Fácil (`FAC`)** | `40` | `+5` | `—` | `—` |
| **Media (`MED`)** | `80` | `+10` | `—` | `-10` anulado |
| **Difícil (`DIF`)** | `120` | `+15` | `+1 FUE` | `-20` anulado |
| **Muy Difícil (`MDF`)** | `140` | `+20` | `—` | `-30` anulado |
| **Absurdo (`ABS`)** | `180` | `+25` | `+2 FUE` | `-40` anulado |
| **Casi Imposible (`CIM`)** | `240` | `+30` | `+3 FUE` | `-50` anulado |
| **Imposible (`IMP`)** | `280` | `+35` | `+4 FUE` | `-60` anulado |
| **Inhumano (`INH`)** | `320` | `+40` | `—` | `-70` anulado |
| **Zen (`ZEN`)** | `440` | `—` | `—` | `-80` anulado |
