---
slug: patron-mental-locura
title: "Patrón Mental: Locura"
aliases: [Locura patrón mental, Tabla 15 Locura, Salud mental psíquicos, Modificador aleatorio locura]
namespace: reglas
category: psiquicos
bookTheme: psychic
priority: 92
tldr: "Locura (Arcana Exxet p. 101, Tabla 15) cuesta 20 PD (30 PD si ya tienes otro Patrón) y se cancela por 10 PD. Cada activación tira 1d10 para sumar entre -40 (resultado 1) y +50 (resultado 10) al Potencial Psíquico; además otorga inmunidad a efectos de locura y fija la Salud Mental en 0 si se usa dicha regla."
tldrSteps:
  - "Invertir 20 PD de Primarias Psíquicas (30 PD si ya posees otro Patrón; cancelación 10 PD)."
  - "Cada vez que actives un poder psíquico, lanzar 1d10 y aplicar el modificador de la Tabla 15 al Potencial Psíquico."
  - "Al intentar adquirir un nuevo Patrón Mental adicional, lanzar un dado: resultado par bloquea la compra."
  - "Aplicar inmunidad a todo efecto de locura y fijar Salud Mental (SM) en 0 si la mesa emplea esa regla."
quickTable:
  caption: "Tabla 15: Patrón Mental Locura (Arcana Exxet p. 101)"
  headers: [1d10, Modificador al Potencial, 1d10, Modificador al Potencial]
  rows:
    - ["1", "-40", "6", "+10"]
    - ["2", "-30", "7", "+20"]
    - ["3", "-20", "8", "+30"]
    - ["4", "-10", "9", "+40"]
    - ["5", "+0", "10", "+50"]
infobox:
  tipo: Patrón mental especial
  subsistema: Poderes Psíquicos (Arcana)
  libroPrincipal:
    book: Arcana Exxet
    pages: "101"
    section: "Capítulo VIII: Patrón Mental Locura (Tabla 15)"
  terminosClave: [Locura, Tabla 15, 1d10, Salud Mental, Primarias Psíquicas]
  formulasRapidas:
    - etiqueta: Modificador Tabla 15
      formula: "(1d10 - 5) * 10  →  de -40 a +50 al Potencial"
    - etiqueta: Coste / Cancelación
      formula: "20 PD (1.º) / 30 PD (extra)  |  Cancelación: 10 PD"
references:
  - book: Arcana Exxet
    pages: "101"
    section: "Patrón Mental: Locura y Tabla 15"
  - book: El Círculo de Bardos
    pages: "15/08/2025"
status: revisado
lot: R9B
---

## Efecto mecánico y Tabla 15

El **Patrón Mental: Locura** representa mentes completamente desconectadas de la causalidad ordinaria, cuyas matrices resultan cambiantes e inconexas (*Arcana Exxet*, p. 101). Es el único Patrón con coste reducido (**`20 PD`** si es el primero, **`30 PD`** si ya se posee otro) y comparte el coste estándar de cancelación (**`10 PD`** de Primarias Psíquicas).

Cada vez que el psíquico activa un poder mental, lanza **`1d10`** y aplica el modificador de la **Tabla 15** (equivalente lineal a `(d10 - 5) × 10`, desde **`-40`** con un `1` hasta **`+50`** con un `10`; media esperada **`+5`**):

| 1d10 | Mod. [[fundamentos-psiquicos|Potencial Psíquico]] |
| --- | --- |
| 1 | -40 |
| 2 | -30 |
| 3 | -20 |
| 4 | -10 |
| 5 | +0 |
| 6 | +10 |
| 7 | +20 |
| 8 | +30 |
| 9 | +40 |
| 10 | +50 |

## Compatibilidad, Salud Mental y división de potencial

- **Patrones opuestos aleatorios:** al intentar desarrollar cualquier otro Patrón Mental teniendo *Locura*, tira un dado. Si el resultado es **par**, el nuevo Patrón resulta opuesto a tu morfología actual y **no** puede adquirirse.
- **Salud Mental e inmunidades:** el personaje es **inmune a todo efecto de locura** (ya está loco). Si la campaña utiliza reglas opcionales de Salud Mental (`SM`), se considera directamente que tiene **`0` puntos de SM**.
- **División de Potencial:** igual que otros patrones (ver [[patrones-mentales|Patrones Mentales]] y [[uso-y-proyeccion-psiquica|Uso y Proyección Psíquica]]), los bonos de Patrón Mental no se multiplican en cada poder individual cuando se divide el Potencial entre varias matrices en el mismo asalto (*El Círculo de Bardos*, 15/08/2025).

Consulta [[patrones-mentales|Patrones Mentales]] y [[disciplinas-y-patrones-mentales|Disciplinas y Patrones Mentales]].
