---
slug: agilizar-el-combate-y-equilibrio
title: Agilizar el Combate y Equilibrio en Mesa
aliases: [Agilizar el combate, Contraataque reglas DJ, Calculadora daño, Acumulación de bonos, Negativos por no tener habilidad, Equilibrio combate]
namespace: reglas
category: direccion
bookTheme: core
priority: 81
tldr: "Core Exxet (p. 242) reúne cuatro arbitrajes que evitan combates lentos o rotos: calcular daño con fórmula decimal (Daño × %/100), limitar cada contraataque a 1 acción ofensiva propia y solo contra el agresor directo (sin técnicas en área), no apilar bonos especiales similares (queda el mayor) y no restar -30 en habilidades primarias con base 0."
tldrSteps:
  - "Sustituir las tablas por calculadora o Modo Partida: Daño base × (% / 100) [ej. 60 × 0,7 = 42 PV]."
  - "Controlar la economía de contraataques: cada contra consume 1 ataque del asalto, solo golpea al agresor directo y prohíbe técnicas en área."
  - "Aplicar siempre la regla de no apilamiento (dos objetos con bono especial igual → solo vale el mayor) y omitir el -30 en primarias (HA, HD, LA)."
  - "Delegar esbirros numerosos en Combate de Masas y reservar el asalto completo para duelos y jefes."
quickTable:
  caption: "Reglas rápidas de fluidez y arbitraje (Core Exxet p. 242)"
  headers: [Punto conflictivo, Regla exacta en mesa]
  rows:
    - ["Cálculo decimal de daño", "Daño base × (% / 100)  [ej. 60 × 0,7 = 42]"]
    - ["Objetivo del contraataque", "Solo contra el agresor directo (no en área ni terceros)"]
    - ["Cupo de contraataques", "Máximo 1 por ataque que puedas hacer ese asalto"]
    - ["Técnica en área como contra", "No permitido (renunciar a la contra y esperar turno)"]
    - ["Bonos especiales similares", "No se acumulan salvo excepción (queda el más elevado)"]
    - ["Penalizador -30 sin PD", "Solo en secundarias (nunca en HA, HD ni Llevar Armadura)"]
infobox:
  tipo: Guía de dirección en combate
  subsistema: Dirección / Combate (Core)
  libroPrincipal:
    book: Core Exxet
    pages: "242"
    section: "Capítulo XVI: Dudas y Recomendaciones"
  terminosClave: [Contraataque, Acumulación de bonos, Agilizar combate, Modo Partida, Penalizador -30]
references:
  - book: Core Exxet
    pages: "242"
status: revisado
lot: R12C
---

## Economía y restricciones del contraataque (p. 242)

El **contraataque** devuelve la acción al defensor para ejecutar cualquier ataque contra su atacante **incluso antes de que llegue su iniciativa**, pero obedece tres límites estrictos:

- **Solo contra el agresor directo:** no puede dirigirse contra otros enemigos que aún no hayan actuado ni incluir **Técnicas de Ki en área** que alcancen a terceros. Si el personaje quiere lanzar un ataque en área, debe **renunciar al contraataque** y esperar su turno (si todavía conserva la capacidad de actuar).
- **Cupo ligado a los ataques propios:** solo puede ejecutarse **un contraataque por cada ataque** que el personaje pueda realizar en ese asalto. *Ejemplo:* un guerrero con `2` ataques que ejecuta `2` contraataques antes de su iniciativa **no puede realizar ninguna acción ofensiva** cuando llegue su turno.
- **Acciones místicas en respuesta:** sobre si un hechicero puede lanzar un conjuro o técnica por Proyección en contraataque, revisa [[ataque-y-defensa|Ataque y Defensa]] y [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]].

## No apilamiento de bonos y exención de primarias (p. 242)

- **Acumulación de bonos especiales:** por norma general, los **bonificadores especiales a la acción no se suman** salvo indicación explícita. Si un PJ porta dos objetos que bonifican la misma acción, solo aplica el **más alto**.
- **Sin `-30` en primarias:** el penalizador de `-30` por no tener PD invertidos afecta **exclusivamente a habilidades secundarias**. Ninguna primaria (*Ataque, Defensa, Llevar Armadura*, etc.) recibe penalizador aunque su base sea `0`.

## Ritmo de mesa y herramientas

- **Cálculo rápido de daño:** usa la multiplicación decimal (`Daño Base × (% ÷ 100)`, ej. `60 × 0,7 = 42 PV`) con calculadora o la herramienta integrada en **Modo Partida** de la app para evitar búsquedas en tablas.
- **Separar protagonismo y relleno:** resuelve grupos grandes de enemigos menores mediante [[combate-de-masas|Combate de Masas]] o [[combate-dramatico|Combate Dramático]], reservando el asalto detallado para duelos clave y jefes.

Consulta [[flujo-del-asalto|Flujo del Asalto]] y [[labor-del-director-y-reglas-especiales|Labor del Director]].
