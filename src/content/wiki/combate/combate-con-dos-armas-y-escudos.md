---
slug: combate-con-dos-armas-y-escudos
title: Combate con Dos Armas y Escudos
aliases: [Dos armas, Arma adicional, Segunda mano, Mano torpe, Ambidiestría, Uso de escudos, Rodela, Escudo medio, Escudo corporal, Tabla 33]
namespace: reglas
category: combate
bookTheme: core
priority: 91
tldr: "Empuñar dos armas otorga 1 ataque extra con -40 solo en el segundo golpe (-10 con Ambidiestría), usando la iniciativa de la más lenta y el penalizador de ataques múltiples de la mayor. Los escudos (Tabla 33) no cuentan como segunda arma al defender ni sufren mano torpe en parada; aplican penalizador especial al Turno y reducen la parada de disparos a -30 (0 con Maestría)."
tldrSteps:
  - "Con dos armas: usar el turno del arma más lenta y aplicar -40 (-10 con Ambidiestría) solo al ataque de la mano torpe."
  - "Si además se declaran ataques adicionales, usar el tamaño del arma más grande para restar -20/-30/-40 a toda la secuencia."
  - "Con escudo defensivo: restar su penalizador especial al Turno y sumar su bono de HP/HE (si ataca con él, pierde el bono defensivo ese turno)."
quickTable:
  caption: "Tabla 33 (Escudos oficiales) y mano torpe"
  headers: [Equipo, Turno esp., Bono HP, Bono HE, Entereza / Rot. / FUE]
  rows:
    - ["Rodela", "-15", "+10", "+5", "14 / 0 / FUE 5"]
    - ["Escudo", "-25", "+20", "+10", "16 / 0 / FUE 7"]
    - ["Escudo corporal", "-40", "+30", "+15", "18 / 1 / FUE 10"]
    - ["2.ª arma (normal)", "Más lenta", "-30 parar*", "—", "-40 al 2.º ataque"]
    - ["2.ª arma (Ambidiestro)", "Más lenta", "0", "—", "-10 al 2.º ataque"]
infobox:
  tipo: Regla de combate
  subsistema: Combate y Equipo
  libroPrincipal:
    book: Core Exxet
    pages: "77, 89"
    section: "Los escudos (Tabla 33) y Ataques con armas adicionales"
  terminosClave: [Dos armas, Ambidiestría, Mano torpe, Escudo, Rodela, Turno especial]
  formulasRapidas:
    - etiqueta: Mano torpe (ataque / parada)
      formula: "Normal: -40 ataque, -30 parada (arma) | Ambidiestro: -10 ataque, 0 parada"
    - etiqueta: Parada con escudo vs proyectil
      formula: "-30 disparos (0 con Maestría) | 0 lanzamientos"
references:
  - book: Core Exxet
    pages: "77"
    section: "Los escudos y Tabla 33"
  - book: Core Exxet
    pages: "89"
    section: "Ataques con armas adicionales"
  - book: Compilación de los Foros
    pages: "6, 34"
  - book: Pantalla del Director
    pages: "008"
    section: "Capítulo 1: El turno al usar dos armas"
status: revisado
lot: R4
---

## Combate con dos armas

Empuñar un arma en cada mano permite ejecutar **un ataque adicional** con la mano torpe (ver [[ataque-y-defensa|Ataque y Defensa]] y [[defensas-adicionales-y-ataques-multiples|Defensas Adicionales y Ataques Múltiples]]):

- **Penalizador normal:** **`-40`** aplicado **únicamente** al ataque realizado con la segunda arma (el primer golpe conserva la habilidad completa).
- **Con ventaja Ambidiestría:** el penalizador del ataque secundario se reduce a **`-10`**.
- **Iniciativa:** se utiliza siempre la velocidad del **arma más lenta** (ver [[iniciativa|Iniciativa]]).
- **Combinación con ataques múltiples:** el tamaño del **arma más grande** fija el penalizador (`-20`/`-30`/`-40`) para todos los golpes de la secuencia; además, el ataque extra de la segunda mano también puede reservarse como **Acción Respuesta** (contraataque adicional).
- **Parar con la mano torpe:** sin *Ambidiestría*, parar con un arma en la mano torpe aplica **`-30`** (*Compilación de los Foros*, p. 34). Sin embargo, llevar una daga de parada puede combinarse con una rodela (no con un escudo controlado por telequinesis menor).
- **Dos armas imposibles:** oficialmente no se pueden empuñar dos armas imposibles a la vez salvo permiso expreso del Director de Juego (*Compilación de los Foros*, p. 6).

:::callout{variant="ejemplo" title="Dos espadas cortas con Ambidiestría"}
Un esgrimista con `HA 140`, dos espadas cortas (`P`, `-20`) y *Ambidiestría* puede ejecutar dos golpes a `140` y `130`. Si añade además un ataque adicional por `HA ≥ 100`, tira los dos primeros a **`120`** (`140 - 20`) y el tercero de la mano izquierda a **`110`** (`140 - 20 - 10`).
:::

## Uso táctico de los escudos (Tabla 33)

Los escudos son piezas primordialmente defensivas con un comportamiento diferente al de las armas adicionales:

- **Sin mano torpe al defender:** salvo la rodela (pequeña y sujeta al antebrazo), los escudos medios y corporales ocupan una mano, pero **no sufren penalizador de mano torpe al parar** (sí al atacar con ellos).
- **No cuentan como segunda arma defensiva:** llevar un escudo de forma protectora **no** cuenta como arma adicional. Si se utiliza para golpear como segunda arma en ese asalto (daño `CON`), el portador **pierde su bono defensivo** durante todo ese turno.
- **Penalizador especial al Turno:** se resta directamente del turno final en cada asalto (`-15` Rodela, `-25` Escudo, `-40` Escudo corporal).
- **Defensa contra proyectiles:** parar un disparo con escudo reduce el penalizador de `-80` a **`-30`** (`0` con **Maestría** en parada). Contra armas lanzadas el penalizador es **`0`** (ver [[combate-a-distancia|Combate a Distancia]]).
- **Cuervo (arma oriental):** mientras gira en la mano, permite detener proyectiles como si fuera una rodela (*Core Exxet*, p. 79).
- **Parar con calidad:** recuerda que los escudos de calidad y su entereza/rotura se rigen por las tablas de [[armas-escudos-y-rotura|Armas, Escudos y Rotura]].

## Armas dobles especiales

*Core Exxet* (pp. 79–80) incluye armas a dos manos diseñadas para girar como si fueran dos armas (**Anciano de primavera** y **Katana de doble hoja**): requieren ambas manos, **no doblan el bono de Fuerza**, y permiten realizar un segundo ataque aplicando únicamente **`-10`** a ese golpe.

### Regla opcional — El turno al usar dos armas (Pantalla del Director, 2005, pre-Core Exxet)

Además de usar el turno del arma más lenta (*Core Exxet*), *La Pantalla del Director* (p. 008) introduce un penalizador adicional cuando **ambas armas son idénticas o del mismo tamaño**:

- **Velocidad positiva:** **`-10`** al turno del arma *(ej.: dos dagas de turno `+20` → turno final `+10`)*.
- **Velocidad negativa:** **`-20`** al turno del arma *(ej.: dos espadas bastardas de turno `-30` → turno final `-50`)*.
