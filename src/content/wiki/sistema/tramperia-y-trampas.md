---
slug: tramperia-y-trampas
title: Trampería y Trampas
aliases: [Trampería, Trampas, Tabla 18, Tabla 19, Tabla 72, Desactivar trampa, Ocultación de trampa]
namespace: reglas
category: sistema
bookTheme: core
priority: 86
tldr: "Trampería (DES) monta y desactiva trampas de nivel 10 a 100 (Tablas 18 y 72). Cada trampa tiene complejidad (efectividad) y ocultación (dificultad de Advertir; -1 grado con Buscar). Desactivar exige 1 grado menos que montarla (fallar por > 40 la activa por error). Se puede subir +1 grado la complejidad bajando -1 la ocultación o viceversa."
tldrSteps:
  - "Fijar el nivel de la trampa con Trampería (T18) aplicando tiempo y material (T19)."
  - "Opcional: intercambiar +1 grado de complejidad por -1 de ocultación (no altera nivel ni desactivación)."
  - "Localizar: Advertir vs T72 (Buscar baja 1 grado). Desactivar: 1 grado menos que montarla (fallo > 40 la dispara)."
  - "Resolver efecto: flecha/ataque, foso o Presa (FUE = nivel / 5)."
quickTable:
  caption: Niveles y tiempos de trampas (Tablas 18, 19 y 72)
  headers: [Nivel, Dif. montaje T18, Dif. efecto/ocult. T72, Preparación T19]
  rows:
    - ["10 / 20", "RUT (20) / FAC (40)", "Rutinaria / Fácil", "< 1 min: -60"]
    - ["30 / 40", "MED (80) / DIF (120)", "Media / Difícil", "Unas horas: +0"]
    - ["50 / 60", "MDF (140) / ABS (180)", "Muy difícil / Absurdo", "Unos días: +40"]
    - ["70 / 80", "CIM (240) / IMP (280)", "Casi imp. / Imposible", "Semanas: +80"]
    - ["90 / 100", "INH (320) / ZEN (440)", "Inhumano / Zen", "Improv. -40 / Prep. +40"]
infobox:
  tipo: Regla de peligro y habilidad
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "55, 231–232"
    section: "Trampería (T18–T19) y Trampas (T72)"
  terminosClave: [Trampería, Complejidad, Ocultación, Tabla 18, Tabla 19, Tabla 72]
  formulasRapidas:
    - etiqueta: Fuerza de presa
      formula: "FUE trampa = nivel / 5"
    - etiqueta: Desactivación fallida
      formula: "Fallo > 40 → la activa por error"
references:
  - book: Core Exxet
    pages: "55, 231–232"
    section: "Trampería (T18–T19) y Cap. 14: Trampas (T72)"
status: revisado
lot: R2
---

## Montaje, detección y desactivación

- **Montaje (`DES`, Tabla 18 + Tabla 19):** la tirada final de *Trampería* determina el nivel (`10–100`) del artilugio. El tiempo empleado y la calidad del material modifican el control según la **Tabla 19**.
- **Complejidad frente a ocultación (*Tabla 72*):** toda trampa posee dos parámetros iguales por defecto al nivel (ej. nivel `40` = *Difícil* tanto para evitarla como para detectarla). Quien la diseña puede **subir `+1` grado** la efectividad y **bajar `-1` grado** la ocultación (o al revés), **sin** cambiar el nivel de la trampa ni la dificultad para desactivarla.
- **Detección:** *Advertir* contra la dificultad de ocultación de la *Tabla 72*; usar ***Buscar*** reduce en **un grado** esa dificultad (ver [[secundarias-perceptivas|Secundarias Perceptivas]]).
- **Desactivación:** localizada la trampa, desarmarla cuesta **un grado menos** que el necesario para montarla (salvo indicación del DJ). **Fracasar por más de `40` puntos la dispara automáticamente.**

## Resolución de efectos frecuentes (p. 232)

- **Presa:** retiene a la víctima con una **Fuerza igual a `nivel / 5`** (p. ej. nivel `40` → `FUE 8`). Ver [[presa|Presa]].
- **Foso:** profundidad fijada por el terreno y la preparación; suele evitarse con *Saltar* o *Atletismo*.
- **Daño directo (flechas, cuchillas, mecanismos):** se resuelve como un ataque cuya **habilidad de ataque equivale a la dificultad de evitar la trampa** (frente a la defensa del objetivo). El daño base puede llegar al **doble del nivel** de la trampa.

## Tablas completas 18, 19 y 72

| Nivel trampa | Montaje (`T18`) | Efecto / Ocultación (`T72`) | Modificador de preparación (`T19`) | Bono |
| --- | --- | --- | --- | --- |
| `10` | `20` (*RUT*) | Rutinaria | Menos de `1` minuto | `-60` |
| `20` | `40` (*FAC*) | Fácil | Unas horas | `+0` |
| `30` | `80` (*MED*) | Media | Unos días | `+40` |
| `40` | `120` (*DIF*) | Difícil | Semanas | `+80` |
| `50` | `140` (*MDF*) | Muy difícil | Material improvisado | `-40` |
| `60` | `180` (*ABS*) | Absurdo | Material exclusivamente preparado | `+40` |
| `70` | `240` (*CIM*) | Casi imposible | — | — |
| `80` | `280` (*IMP*) | Imposible | — | — |
| `90` | `320` (*INH*) | Inhumano | — | — |
| `100` | `440` (*ZEN*) | Zen | — | — |
