---
slug: asfixia-y-falta-de-aire
title: Asfixia y Falta de Aire
aliases: [Asfixia, Ahogamiento, Falta de aire, Aguantar la respiración, Estrangulamiento]
namespace: reglas
category: sistema
bookTheme: core
priority: 81
tldr: "Contener la respiración exige un control de CON cada 10 asaltos (30 s), restando -1 acumulable tras cada éxito (-3 inicial si no hubo tiempo de tomar aire). Al fallar, exige RF 80 cada 3 asaltos (-5 acumulable; recupera 10/asalto al respirar): el primer fallo deja inconsciente y el segundo mata."
tldrSteps:
  - "Tirar CON cada 10 asaltos (30 s) con -1 acumulable por cada éxito (-3 inicial si no tomó aire)."
  - "Si falla CON: tirar RF 80 cada 3 asaltos (-5 acumulable tras cada tirada)."
  - "Primer fallo de RF: inconsciente. Segundo fallo inconsciente: muerte por asfixia."
quickTable:
  caption: Secuencia de asfixia (Core Exxet p. 230)
  headers: [Fase, Intervalo, Control, Fallo / Modificador]
  rows:
    - ["Contener aire", "10 asaltos (30 s)", "CON (normal 10+)", "-1 CON acum. (-3 si no tomó aire)"]
    - ["Con Uso energía nec. (Ki)", "30 minutos", "CON", "Sustituye el intervalo de 30 s"]
    - ["Sin aire (consciente)", "3 asaltos", "RF 80", "-5 RF acum. → inconsciente"]
    - ["Sin aire (inconsciente)", "3 asaltos", "RF 80", "Fallo → muerte"]
    - ["Recuperación al respirar", "Por asalto", "—", "Penalizador RF baja 10/asalto"]
infobox:
  tipo: Regla de peligro ambiental
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "230"
    section: "Capítulo 14: Falta de aire"
  terminosClave: [Asfixia, Ahogamiento, CON, RF 80, Estrangulamiento]
references:
  - book: Core Exxet
    pages: "230"
    section: "Falta de aire"
status: revisado
lot: R3
---

## Mecánica completa de falta de aire

Se aplica en ahogamientos, salas sin oxígeno, gases o estrangulamientos (ver también [[presa|Presa]] y [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]]):

- **Preparación y aguante:** si el personaje tuvo tiempo de inhalar, realiza un control de **`CON`** (dificultad normal `10+`) cada **`10` asaltos (`30 segundos`)**. Tras cada éxito, resta **`-1`** temporal a su `CON` para el siguiente control.
- **Sin aire previo:** si fue sorprendido o no logró tomar aire, aplica **`-3`** inicial a su `CON`.
- **Excepción de Ki:** la habilidad *Uso de la energía necesaria* (ver [[habilidades-del-ki|Habilidades del Ki]]) alarga el intervalo a un control cada **`30` minutos**.
- **Agotamiento de oxígeno:** tras fallar `CON`, el personaje debe superar **`RF` contra `80` cada `3` asaltos** (aplicando **`-5`** acumulable por cada tirada, incluso exitosa). El primer fallo provoca **inconsciencia automática**; un segundo fallo estando inconsciente provoca la **muerte**.
- **Recuperación:** al volver a respirar, los penalizadores acumulados de `RF` desaparecen a un ritmo de **`10` puntos por asalto**.
