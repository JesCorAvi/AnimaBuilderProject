---
slug: defensas-adicionales-y-ataques-multiples
title: Defensas Adicionales y Ataques Múltiples
aliases: [Defensas adicionales, Ataques adicionales, Ataques múltiples, Tabla 44, Múltiples ataques, Múltiples defensas]
namespace: reglas
category: combate
bookTheme: core
priority: 92
tldr: "Defensas adicionales (Tabla 44): cada defensa extra tras la 1.ª penaliza -30 (2.ª), -50 (3.ª), -70 (4.ª) y -90 (5.ª+, tope). Ataques adicionales: cada 100 puntos de HA permiten un golpe extra aplicando a TODOS los golpes -20 (P), -30 (M) o -40 (G) por cada ataque extra declarado; todos cuentan como una sola acción activa."
tldrSteps:
  - "En defensa: contar cuántas agresiones distintas recibe el personaje en el asalto y restar Tabla 44 (-30 / -50 / -70 / -90)."
  - "En ataque múltiple: comprobar 1 + floor(HA / 100) golpes máximos y declarar el número al inicio de la acción."
  - "Restar el penalizador por tamaño de arma (-20 P / -30 M / -40 G) multiplicado por los ataques adicionales a TODOS los golpes."
  - "Si el atacante es puesto a la defensiva antes de ejecutar los golpes restantes, los pierde (pero cada golpe sirve para contraatacar)."
quickTable:
  caption: "Tabla 44 (Defensas adicionales) y penalizadores por tamaño de arma"
  headers: [Defensa n.º, Pen. HD, Tamaño arma, Pen. HA por atq. extra]
  rows:
    - ["1.ª", "0", "Pequeña (P)", "-20 a todos"]
    - ["2.ª", "-30", "Media (M)", "-30 a todos"]
    - ["3.ª", "-50", "Grande (G)", "-40 a todos"]
    - ["4.ª", "-70", "Mixta", "Tamaño de la mayor"]
    - ["5.ª o más", "-90 (tope)", "Dos armas", "Tamaño de la mayor"]
infobox:
  tipo: Regla de combate
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "88–89"
    section: "Capítulo IX: Defensas adicionales (Tabla 44) y Ataques adicionales"
  terminosClave: [Tabla 44, Defensas adicionales, Ataques adicionales, Acción Respuesta, Tamaño de arma]
  formulasRapidas:
    - etiqueta: Ataques máximos
      formula: "1 + floor(HA final / 100)"
    - etiqueta: HA efectiva en secuencia
      formula: "HA - (ataques_extra × pen_tamaño)"
references:
  - book: Core Exxet
    pages: "88–89"
    section: "Defensas adicionales (Tabla 44) y Ataques adicionales"
  - book: Core Exxet
    pages: "87–88"
    section: "Contraataques múltiples (ejemplo Celia)"
status: revisado
lot: R4
---

## Defensas adicionales (Tabla 44)

Aunque defenderse es siempre una **acción pasiva** (ver [[flujo-del-asalto|Flujo del Asalto]]), soportar varias acometidas en `3` segundos agota la guardia. Por cada ataque adicional que el personaje deba parar o esquivar en un mismo asalto se aplica el penalizador acumulado de la *Tabla 44*:

| Ataque recibido | Penalizador defensivo | Incremento |
| --- | ---: | ---: |
| 1.º | `0` | — |
| 2.º | `-30` | `-30` |
| 3.º | `-50` | `-20` |
| 4.º | `-70` | `-20` |
| 5.º o posterior | `-90` (tope) | `-20` hasta límite |

- El penalizador de defensas adicionales **sí se acumula** con [[modificadores-de-situacion|flanco, espalda, sorpresa o estados alterados]].
- No existe tope combinado entre la *Tabla 44* y los modificadores de situación.
- En *Resistir el golpe* (ver [[maniobras-de-combate|Maniobras de Combate]]), la *Tabla 44* sigue restándose antes de bajar el mínimo a `0`.

## Ataques adicionales

Todo combatiente puede ejecutar normalmente un ataque por asalto, pero un guerrero experimentado puede encadenar **un golpe adicional por cada `100` puntos de Habilidad de Ataque** final:

- **HA `1–99`:** máximo `1` ataque.
- **HA `100–199`:** máximo `2` ataques (`1` adicional).
- **HA `200–299`:** máximo `3` ataques (`2` adicionales).
- **HA `300+`:** `1 + floor(HA / 100)` ataques.

Para representar la pérdida de precisión al acelerar el ritmo, cada ataque extra declarado aplica un penalizador **a todos los ataques de la secuencia** según el tamaño del arma (ver [[ataque-y-defensa|Ataque y Defensa]]):

- **Pequeña (P):** `-20` por cada ataque adicional.
- **Media (M):** `-30` por cada ataque adicional.
- **Grande (G):** `-40` por cada ataque adicional.

## Reglas operativas y contraataques múltiples

- **Una sola acción activa:** sin importar cuántos golpes declares (`2`, `3` o `4`), la secuencia completa consume **una única acción activa** y no sufre el `-25` por acciones activas distintas.
- **Reparto de objetivos y maniobras:** puedes repartir los golpes entre distintos rivales al alcance, mezclar [[maniobras-de-combate|Maniobras de Combate]] o ejecutar [[ataques-apuntados-y-puntos-vulnerables|ataques apuntados]], sumando los modificadores pertinentes.
- **Pérdida por contraataque:** si eres impactado y puesto a la defensiva antes de completar la secuencia, pierdes automáticamente todos los ataques restantes.
- **Múltiples Acciones Respuesta:** cada ataque adicional declarado puede reservarse como **contraataque** (ver ejemplo clásico de [[celia|Celia]] en *Core Exxet*, p. 88). Una vez agotados los ataques declarados, aunque sigas defendiendo con éxito no podrás devolver más golpes ese asalto.
- **Combinación con dos armas:** el golpe extra de [[combate-con-dos-armas-y-escudos|combate con dos armas]] se suma *después* de calcular el penalizador de ataques múltiples (tomando siempre el tamaño del arma mayor).

:::callout{variant="ejemplo" title="Tres ataques con arma Media frente a dos armas"}
Un guerrero con `HA 220` y espada larga (`M`, `-30`) que declara `3` ataques (`2` extras) ataca tres veces con **`160`** (`220 - 60`). Con un mandoble (`G`, `-40`), los tres golpes bajan a **`140`** (`220 - 80`).
:::
