---
slug: valoracion-deteccion-y-analisis-magico
title: Valoración, Detección y Análisis Mágico
aliases: [Valoración Mágica, Detección mágica, Análisis mágico, Tabla 62, Tabla 63, Ocultar magia, Detectar magia, Ver lo sobrenatural vs Valoración]
namespace: reglas
category: magia
bookTheme: arcana
priority: 91
tldr: "Valoración Mágica (secundaria basada en POD, errata CW2) permite detectar pasivamente presencias mágicas (Tabla 62), ocultar tu aura (-2 × Zeón acumulado), distinguir auras (+41/+81 en enfrentada) y analizar el nivel exacto de conjuros (Tabla 63, +40 si lo conoces). Ver lo Sobrenatural no sustituye a Valoración Mágica."
tldrSteps:
  - "Para detectar magia: tirar Valoración Mágica con los modificadores de distancia y ambiente de la Tabla 62."
  - "Si el blanco oculta su poder: enfrentada de VM (el blanco resta -2 × Zeón que esté acumulando); +41 percibe aura, +81 mide potencial relativo."
  - "Para identificar un conjuro concreto: superar la dificultad de la Tabla 63 (+40 si conoces el conjuro)."
  - "Recordar que acumular grandes reservas de Zeón (150/300/500/900+) genera fenómenos visibles salvo que se enmascaren con VM."
quickTable:
  caption: "Tablas 62 (Detección) y 63 (Análisis mágico, Core Exxet pp. 122–123)"
  headers: [Tabla 62 — Situación, Mod., Tabla 63 — Dificultad, Nivel identificado]
  rows:
    - ["> 20 m", "-20", "Fácil (40)", "Naturaleza mágica"]
    - ["> 50 m", "-40", "Media (80)", "Nivel de magia 20"]
    - ["> 100 m", "-80", "Difícil (120)", "Nivel de magia 40"]
    - ["> 1 km", "-120", "Muy Difícil (140)", "Nivel de magia 60"]
    - ["Ambiente ligeramente cargado*", "-40", "Absurdo (180)", "Nivel de magia 70"]
    - ["Ambiente fuertemente cargado*", "-80", "Casi Imposible (240)", "Nivel de magia 80"]
    - ["Ocultar acumulando Zeón", "-2 × Zeón", "Imposible / Inhumano", "Nivel 90 / Nivel 100"]
infobox:
  tipo: Habilidad sobrenatural
  subsistema: Magia (Core + Arcana)
  libroPrincipal:
    book: Core Exxet
    pages: "122–123"
    section: "Valoración mágica (Tablas 62 y 63)"
  terminosClave: [Valoración Mágica, Tabla 62, Tabla 63, Ver lo Sobrenatural, Ocultar aura, Acumular Zeón]
  formulasRapidas:
    - etiqueta: Ocultación mientras acumulas
      formula: "VM - (2 × Zeón acumulado)"
    - etiqueta: Enfrentada detección
      formula: "> +40: percibe aura | > +80: compara potencial"
references:
  - book: Core Exxet
    pages: "122–123"
    section: "Valoración mágica, Tablas 62 y 63"
  - book: Arcana Exxet
    pages: "007, 118"
    section: "Consecuencias de acumular Zeón y VM contra Ver lo Sobrenatural"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Errata característica de VM (POD)"
status: revisado
lot: R6
---

## Detección y ocultación de auras (Tabla 62)

*Valoración Mágica* es una habilidad secundaria pasiva y activa regida por **`POD`** (corregida por *CW2* p. 1; ver [[fundamentos-de-la-magia|Fundamentos de la Magia]]):

- **Pasiva constante:** incluso dormido, el mago oculta de forma pasiva su poder sobrenatural (y los conjuros discretos que mantenga). Si alguien está atento a fluctuaciones mágicas, tiene derecho a una tirada al acercarse a una fuente.
- **Resultado enfrentado:** si el detector supera por **`> 40`** puntos la ocultación del objetivo, percibe que existe un aura mágica (sin conocer su fuerza). Si supera por **`> 80`**, estima además su **potencial relativo** comparado con el propio.
- **Ambiente cargado (`*`):** los penalizadores `-40` / `-80` se aplican únicamente al intentar aislar un elemento concreto dentro de ese ambiente saturado.
- **Acumulando Zeón:** cada punto de Zeón acumulado impone **`-2`** al control de *Valoración Mágica* para ocultar el poder.

## Análisis de conjuros y objetos (Tabla 63)

Para identificar la vía, grado y efecto de un conjuro observado se utiliza la *Tabla 63*:

- **Bono por conocimiento:** **`+40`** si el analizador ya conoce ese conjuro concreto.
- **Conjuro oculto:** si el lanzador intenta camuflar su hechizo, puede oponer su *Valoración Mágica*.
- **Objetos místicos:** el DJ fija la dificultad de análisis (para el análisis formal de artefactos de *Prometheus Exxet*, también existe el valor de Presencia / *[[fabula-analisis-y-nocion-de-uso|Noción de Uso]]* en [[fundamentos-de-artefactos|Fundamentos de Artefactos]]).

## Efectos visibles al acumular Zeón y Ver lo Sobrenatural

Según *Arcana Exxet* (p. 007), acumular grandes cantidades de Zeón provoca fenómenos físicos crecientes (**`150`** aire/temblores leves; **`300`** runas visibles para quien ve magia y velas alteradas; **`500`** visible ante cualquiera; **`900+`** fuerza a superar `FUE` vs `POD` para acercarse sin *Inhumanidad*). Restar un control de `VM` al Zeón acumulado permite ocultar dichos efectos.

Por su parte, *Arcana Exxet* (p. 118) recuerda que **Ver lo Sobrenatural** permite evitar la ceguera contra ataques de esencia visibles al ojo místico, pero **no** revela automáticamente si alguien es mago ni si mantiene conjuros discretos: esa función pertenece exclusivamente a *Valoración Mágica*.
