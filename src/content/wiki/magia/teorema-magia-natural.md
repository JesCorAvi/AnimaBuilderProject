---
slug: teorema-magia-natural
title: Teorema de Magia Natural (Tablas 6 a 9)
aliases: [Magia Natural, Efecto místico natural, Un paso atrás, Arcana Tabla 6, Arcana Tabla 7, Arcana Tabla 8, Arcana Tabla 9, Especialidades magia natural]
namespace: reglas
category: magia
bookTheme: arcana
priority: 87
tldr: "La Magia Natural (Arcana Exxet pp. 017–019) prescinde de vías y conjuros fijos para improvisar efectos (Niveles 1–5) mediante un Control de Poder (Tablas 6–9). Incluye la regla opcional Un paso atrás (-4 POD para magos estándar), PM = 2×Presencia + bono DES + X, límite de 1 día, 1 efecto anímico/día por blanco y 8 especialidades (+2/-2 o +4 a un elemento)."
tldrSteps:
  - "El DJ asigna Nivel de Efecto (1–5) según Tabla 6 (14 / 18 / 24 / 30 / 36)."
  - "Sumar modificadores de Distancia y Duración de la Tabla 7 (Toque +0 .. Proy.+120 +4; Instantáneo +0 .. 1 día +5)."
  - "Acumular y gastar Zeón para sumar el bono de la Tabla 8 (-8 en 0+ hasta +16 en 1.000+)."
  - "Resolver Control de Poder contra Dificultad Final y consultar resultado en la Tabla 9."
quickTable:
  caption: "Tablas 6 y 9 de Magia Natural (Arcana Exxet pp. 017–018)"
  headers: [Nivel (T6), Dif. POD, Resultado (T9), Efecto]
  rows:
    - ["1", "14", "3+", "Éxito limpio sin coste"]
    - ["2", "18", "1 a 2", "Éxito perdiendo Nivel en Cansancio"]
    - ["3", "24", "0", "Éxito parcial más débil"]
    - ["4", "30", "-1 a -4", "Fracaso + Nivel en Cansancio"]
    - ["5", "36", "-5 a -8", "½ Zeón perdido + -80 acción (10/h)"]
    - ["Un paso atrás", "-4 POD", "-9 o menos", "Inconsciente días y pierde Nivel POD"]
infobox:
  tipo: Teorema mágico
  subsistema: Magia (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "017–019"
    section: "Capítulo II: Magia Natural (Tablas 6–9)"
  terminosClave: [Magia Natural, Tabla 6, Tabla 7, Tabla 8, Tabla 9, Un paso atrás, Especialidades]
  formulasRapidas:
    - etiqueta: Proyección Natural
      formula: "PM = 2 × Presencia base + bono DES + X (0/40/80/120)"
    - etiqueta: Dificultad Final
      formula: "Dif_Nivel (14..36) + Distancia + Duración"
authorFaqs:
  - id: faq-nat-pm-errata
    question: "¿Cuál es la errata del ejemplo de Proyección Mágica Natural en Arcana Exxet p. 17?"
    summary: "Complemento Web Vol. 3 (p. 2) aclara que el modificador de proyección del ejemplo es +40 para alcanzar una Proyección Mágica total de 120."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Arcana Exxet p. 17)"
    sourceType: complemento
    impact: errata
references:
  - book: Arcana Exxet
    pages: "017–019"
    section: "Magia Natural y Tablas 6–9"
  - book: Complemento Web Vol. 3
    pages: "2"
status: revisado
lot: R6
---

## Tablas 7 y 8: Distancia, Duración y Zeón gastado

| Distancia (`T7`) | Mod. | Duración (`T7`) | Mod. | Zeón gastado (`T8`) | Bono POD | Zeón gastado (`T8`) | Bono POD |
| --- | ---: | --- | ---: | --- | ---: | --- | ---: |
| Toque | `+0` | Instantáneo | `+0` | `0+` | `-8` | `200+` | `+6` |
| Objeto | `+1` | `5` asaltos | `+1` | `20+` | `-4` | `300+` | `+8` |
| Proyectado `+0` | `+1` | `1` minuto | `+2` | `50+` | `0` | `400+` | `+10` |
| Proyectado `+40` | `+2` | `10` minutos | `+3` | `100+` | `+2` | `500+` | `+12` |
| Proyectado `+80` | `+3` | `1` hora | `+4` | `150+` | `+4` | `750+` / `1.000+` | `+14` / `+16` |
| Proyectado `+120` | `+4` | `1` día | `+5` | — | — | — | — |

## Límites, regla opcional y especialidades

- **Un paso atrás (opcional):** cualquier mago de otro [[teoremas-magicos|Teorema]] puede improvisar magia natural con **`-4`** a sus controles de `POD`.
- **Tres límites estrictos:** duración máxima **`1 día`** (salvo consecuencias irreversibles como la muerte); **no** repetir el mismo efecto anímico sobre un mismo blanco más de `1 vez/día`; **prohibida** a seres creados mediante magia.
- **8 Especialidades opcionales (`+2` al principio elegido, `-2` a todos los demás):** *Creador, Destructor, Transmutador, Controlador, Animista, Sanador, Elementalista* (puede elegir un único elemento para **`+4`** sin bono al resto) e *Ilusionista*.

:::author-faq{id="faq-nat-pm-errata"}:::
:::catalog{type="magic-table" filter="magiaNaturalDifBase" title="Tabla 6 en el motor (magic.json)" limit="6"}:::
