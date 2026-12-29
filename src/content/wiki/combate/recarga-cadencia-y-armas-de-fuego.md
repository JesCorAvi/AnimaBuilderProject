---
slug: recarga-cadencia-y-armas-de-fuego
title: Recarga, Cadencia de Fuego y Armas de Fuego
aliases: [Índice de recarga, Recarga, Cadencia de fuego, CF, Armas de fuego, Pólvora, Arcabuz, Pistola de mecha, Lluvia de proyectiles, Arco de balas, Daikyu, Uchi-ne, Kunai]
namespace: reglas
category: combate
bookTheme: core
priority: 89
tldr: "Las armas de disparo usan Índice de Recarga (cada 100 pts en la mayor entre HA y Trucos de manos reducen 1 asalto con -30 acumulable a todos los disparos). Las arrojadizas usan Cadencia de Fuego (CF: 1 proyectil por cada CF pts, -10 extra por proyectil adicional). Incluye la Tabla 34, armas de pólvora (encallado/explosión) y las 4 incorporaciones de Complemento Web Vol. 3 p. 5."
tldrSteps:
  - "Disparo: comprobar Recarga en Tabla 34; restar -1 asalto por cada 100 en max(HA, Trucos de manos), aplicando -30 acumulable a cada disparo."
  - "Lanzamiento: dividir max(HA, Trucos de manos) entre CF (mín. 1); restar -10 por cada proyectil extra a todos los lanzamientos."
  - "Objetos improvisados: CF 80 (Pequeño/Medio) o CF 120 (Grande)."
  - "Lluvia de proyectiles (>10 tiradores, ΔHA ≤ 60): una sola tirada HA mejor + 150 y daño base ×4."
quickTable:
  caption: "Recarga y CF clave (Tabla 34 + CW3 p. 5)"
  headers: [Arma, Tipo, Recarga / CF, Alcance, Nota]
  rows:
    - ["Arco corto / largo / comp.", "Disparo", "Recarga 1", "40 / 60 / 90 m", "A dos manos"]
    - ["Ballesta / pesada / mano", "Disparo", "Recarga 2", "60 / 80 / 30 m", "Repetición: Recarga 3"]
    - ["Pistola de mecha / Arcabuz", "Disparo", "Recarga 4", "50 / 80 m", "FUE 9 / 11; Compleja"]
    - ["Estilete / Shuriken", "Lanzable", "CF 30", "30 / 20 m", "Muy rápido"]
    - ["Daga / Kunai (CW3)", "Lanzable", "CF 50 / 40", "20 m", "Kunai 20 MP, 0,4 kg"]
    - ["Jabalina / Lanza", "Lanzable", "CF 80", "30 m", "Errata CW2: Jabalina 80"]
    - ["Arco de balas / Daikyu (CW3)", "Disparo", "Recarga 1", "40 / 90 m", "5 MO / 80 MO"]
    - ["Uchi-ne (CW3)", "Lanzable", "CF 100", "30 m", "1 MO, 0,6 kg"]
infobox:
  tipo: Mecánica de proyectiles
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "77–79, 93, 95"
    section: "Tablas 34–35, Lluvia de proyectiles, Índice de recarga y CF"
  terminosClave: [Recarga, CF, Trucos de manos, Arcabuz, Pistola de mecha, Lluvia de proyectiles, CW3]
  formulasRapidas:
    - etiqueta: Reducir Recarga
      formula: "-1 asalto por cada 100 en max(HA, Trucos de manos) · -30 c/u"
    - etiqueta: Múltiples lanzables
      formula: "floor(max(HA, Trucos de manos) / CF) · -10 por extra a todos"
references:
  - book: Core Exxet
    pages: "77–80, 95"
    section: "Tablas 34–35 y Recarga / CF"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Errata CF Jabalina (80)"
  - book: Complemento Web Vol. 3
    pages: "5"
    section: "Cadencia y alcance de nuevas armas"
status: revisado
lot: R5
---

## Índice de recarga (armas de disparo)

El **Índice de recarga** indica cuántos asaltos tarda el arma en quedar lista para volver a disparar (`1` = un disparo por asalto; `2` = un asalto sí y otro no; `4` = cada cuatro asaltos).

- **Acelerar la recarga:** por cada **`100` puntos** en la mayor entre `HA` y *Trucos de manos*, puedes reducir **`1` asalto** la recarga aplicando **`-30` acumulable** a todos tus disparos de ese asalto.
- **Múltiples disparos por asalto:** si la recarga baja por debajo de `1`, realizas disparos adicionales en el mismo turno (ej. `HA 120` con arco `Recarga 1` dispara `2` flechas con `-30` a ambas; con ballesta `Recarga 2` dispara `1` por asalto con `-30`).
- **Munición infinita o de Ki:** hereda la calidad del arma y sí permite reducir el tiempo de recarga asumiendo el penalizador a `HA` (*Compilación de los Foros*, p. 36).

## Cadencia de fuego (armas lanzables)

Cada arma arrojadiza tiene una **CF** (`30`–`100`). Divide tu valor más alto entre `HA` y *Trucos de manos* por la `CF` de los objetos que deseas arrojar (mínimo `1` lanzamiento por asalto).

- **Penalizador por volumen:** cada proyectil adicional aplica **`-10` a todos los lanzamientos** de ese asalto.
- **Ejemplo combinado:** con `170` de habilidad puedes lanzar `1` hacha (`CF 80`) y `3` estiletes (`CF 30`, total `80 + 90 = 170`); al ser `4` proyectiles, todos se tiran con **`140`** (`170 - 30`, *Errata CW2 p. 1*).
- **Mezcla prohibida:** no puedes combinar la `CF` múltiple con el ataque extra de segunda mano (*Compilación de los Foros*, pp. 5–6).
- **Objetos improvisados:** `CF 80` (Pequeños o Medios) y `CF 120` (Grandes).

## Armas de fuego y pólvora

- **Pistola de mecha:** `FUE` propia `9` (no usa la del portador), bala `60 PEN`, Recarga `4`, alcance `50 m`, `Compleja` (`1–5` pifia), `600 MO` (`Disp. A`).
- **Arcabuz:** `FUE` propia `11` (`+20` al daño base `60 PEN`), Recarga `4`, alcance `80 m`, `Compleja`, `500 MO` (`Disp. A`).
- **Encasquillado y explosión:** en arcabuz y pistola, pifia `< 80` encasquilla; `≥ 80` estalla (`+15` al umbral por cada `+5` de calidad). En **cañón**, `< 70` bloquea y `≥ 70` estalla (ver [[armas-improvisadas-y-de-asedio|Armas Improvisadas, Especiales y de Asedio]]).
- **Lluvia de proyectiles (andanada):** más de `10` tiradores (diferencia `HA ≤ 60`) atacan con una sola tirada `HA del mejor + 150` fijo y **daño base ×4**. Para la versión individual de nivel maestro, ver [[maniobras-avanzadas-y-maestras|Maniobras Avanzadas y Maestras]].

## Incorporaciones de Complemento Web Vol. 3 (p. 5)

| Arma | Tipo | Recarga / CF | Alcance | Coste | Peso | Disp. |
| --- | --- | --- | --- | --- | --- | --- |
| **Arco de balas** | Disparo | Recarga `1` | `40 m` | `5 MO` *(Balas `10 MP`)* | `0,8 kg` | `B` |
| **Daikyu** | Disparo | Recarga `1` | `90 m` | `80 MO` | `2 kg` | `B` |
| **Uchi-ne** | Lanzable | `CF 100` | `30 m` | `1 MO` | `0,6 kg` | `B` |
| **Kunai** | Lanzable | `CF 40` | `20 m` | `20 MP` | `0,4 kg` | `—` |

Para alcance efectivo, dificultades (*Tabla 48*), cobertura y defensas (*Tabla 49*), consulta [[combate-a-distancia|Combate a Distancia]].
