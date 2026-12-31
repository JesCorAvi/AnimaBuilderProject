---
slug: combate-a-distancia
title: Combate a Distancia y Proyectiles
aliases: [Proyectiles, Arco, Ballesta, Lanzamiento, Cobertura, Bocajarro, Disparos paralelos]
namespace: reglas
category: combate
bookTheme: core
priority: 94
tldr: Los proyectiles siguen el flujo cuerpo a cuerpo pero con tope de ataque final de 280 (salvo extensión de Ki al arma), dificultad mínima según distancia (Tabla 48) y duros penalizadores defensivos (Parada -80 / Esquiva -30 contra disparos; Escudo -30). Las armas de disparo usan Índice de Recarga; las lanzables, Cadencia de Fuego (CF).
tldrSteps:
  - "Comprobar alcance efectivo (fuera de él: -30 HA y daño ×½) y si el blanco está a bocajarro (< 1 m: +30 HA, defensa normal)."
  - Aplicar modificadores de Tabla 47 (apuntar +10/+20/+30, cobertura -40, movimiento, cambio de blanco -10).
  - Superar la dificultad de disparo (Tabla 48); si no se alcanza, el proyectil falla sin que el rival defienda.
  - Resolver la defensa con penalizadores de Tabla 49 y el daño y armadura correspondientes.
quickTable:
  caption: Defensa contra proyectiles (Tabla 49) y dificultades (Tabla 48)
  headers: [Defensa, Vs Disparos, Vs Lanzam., Distancia (Dificultad)]
  rows:
    - ["Parada normal", "-80", "-50", "< 1 m: Fácil (40)"]
    - ["Esquiva normal", "-30", "NA", "2–10 m: Media (80)"]
    - ["Parada + Maestría", "-20", "NA", "11–50 m: Difícil (120)"]
    - ["Esquiva + Maestría", "NA", "NA", "51–150 m: Muy Difícil (140)"]
    - ["Parada con Escudo", "-30", "NA", "151–500 m: Absurdo (180)"]
    - ["Escudo + Maestría", "NA", "NA", "500 m–1 km: Casi Imp. (240)"]
infobox:
  tipo: Subsistema de combate
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "77–78, 93–95"
    section: "El combate con proyectiles (Tablas 34, 46–49)"
  terminosClave: [Proyectiles, Recarga, CF, Bocajarro, Cobertura, Tope 280, Escudo]
  formulasRapidas:
    - etiqueta: Tope ataque proyectiles
      formula: "Máximo 280 tras modificadores (superable con Ki)"
    - etiqueta: Reducir recarga / múltiples lanzables
      formula: "-1 asalto por cada 100 HA/Trucos (-30 c/u)  |  1 lanzable por CF (-10 extra c/u)"
authorFaqs:
  - id: faq-dist-cf-dual
    question: "¿Se puede combinar la Cadencia de Fuego (lanzar varias armas) con Ataque con Arma Adicional?"
    summary: "No. Puedes lanzar varios proyectiles usando la CF, o lanzar uno y golpear con el arma secundaria, pero nunca mezclar cadencia múltiple con ataque de segunda mano."
    sourceRef: "Compilación de los Foros, pp. 5–6"
    sourceType: foros
    impact: aclara
  - id: faq-dist-ki-area
    question: "¿Las técnicas de Ki de ataque en área aplican penalizadores defensivos de proyectiles disparados?"
    summary: "Sí. Al ser equivalentes a los conjuros ofensivos, aplican los penalizadores correspondientes frente a disparos."
    sourceRef: "El Círculo de Bardos, 15/08/2025 (General)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-dist-municion-ki
    question: "¿La munición infinita o creada por Ki hereda la calidad del arma y permite bajar recarga?"
    summary: "Sí a ambas cuestiones: comparte la calidad del arma y puede reducir su tiempo de recarga asumiendo el penalizador a HA."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: aclara
  - id: faq-dist-errata
    question: "¿Qué correcciones oficiales afectan a Jabalina y ejemplo de lanzamiento?"
    summary: "La fe de erratas fija la Cadencia de Fuego de la Jabalina en 80, precisa que Arco Largo y Arco Largo Compuesto son a dos manos, y corrige el penalizador de lanzar 4 proyectiles a -30."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Erratas pp. 73, 74, 91)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "77–78, 92–95"
    section: "Tablas 34–35, 46–49 y Trucos de manos"
  - book: Compilación de los Foros
    pages: "5–6, 36"
  - book: El Círculo de Bardos
    pages: "15/08/2025"
  - book: Complemento Web Vol. 2
    pages: "1"
status: revisado
lot: A
---

## Límite, alcance y disparos paralelos

- **Tope de `280`:** los ataques a distancia (lanzados o disparados) nunca superan un resultado final de `280` (los penalizadores por apuntar se aplican *antes* del tope). Extender el Ki al arma elimina este límite.
- **Sin bono de contraataque:** fuera de *a bocajarro*, un contraataque con proyectil no recibe bono defensivo.
- **Alcance efectivo y máximo:** el máximo es el **doble** del efectivo (modificado por `FUE` del portador o del arma en ballestas; *Tabla 46*: `FUE 3` `-30 m`, `4` `-10 m`, `5–6` `0`, `7` `+10 m`, `8` `+20 m`, `9` `+30 m`, `10` `+50 m`). Disparar más allá del alcance efectivo impone **`-30 HA` y daño a la mitad**.
- **Disparos paralelos:** si dos contendientes difieren en `< 25` de [[iniciativa|iniciativa]], el atacado a distancia puede disparar simultáneamente antes de defenderse (no aplica a bocajarro ni contra cuerpo a cuerpo).
- **Preparado para disparar:** esperar con el arco tenso o arma lista cambia el turno del arma a **`+20`**.

## Modificadores a la puntería (Tabla 47)

| Situación | Mod. HA | Situación | Mod. HA |
| --- | ---: | --- | ---: |
| Moverse > 1/4 Tipo Mov. | `-10` | Blanco a vel. > 10 | `-60` |
| Correr al máximo | `-50` | Haber defendido este asalto | `-40` |
| Escasa visibilidad | `-20` | Fuera de alcance efectivo | `-30` |
| Blanco con cobertura | `-40` | Blanco grande (> 2,5 m) | `+30` |
| Cambiar de blanco | `-10` | Apuntar (1 / 2 / 3 turnos) | `+10 / +20 / +30` |
| Blanco a vel. > 8 / = 10 | `-20 / -40` | A bocajarro (< 1 m) | `+30` |

## Recarga, cadencia de fuego y lluvia de proyectiles

Para las tablas completas de armas de disparo, armas de pólvora, *Arco de balas*, *Daikyu*, *Uchi-ne* y *Kunai* (*CW3* p. 5), consulta [[recarga-cadencia-y-armas-de-fuego|Recarga, Cadencia de Fuego y Armas de Fuego]] y las maniobras avanzadas de [[maniobras-avanzadas-y-maestras|Maniobras Avanzadas, Maestras y Sacrificios]]. Para el bono de `+30` contra blancos grandes (`> 2,5 m`), ver [[diferencia-de-tamano-en-combate|Diferencia de Tamaño en Combate]].

- **Disparo (Índice de recarga):** `1` = cada asalto (arco); `2` = un asalto sí y otro no (ballesta). Cada **`100` puntos** en la mayor entre `HA` y *Trucos de manos* reduce `1` asalto la recarga con **`-30` acumulable** a todos los disparos del asalto (si baja de `1`, permite disparar más de una vez por asalto).
- **Lanzamiento (CF):** divide tu mayor valor entre `HA` y *Trucos de manos* por la `CF` del arma (mín. 1 lanzamiento/asalto). Cada proyectil adicional impone **`-10`** a todos los lanzamientos del asalto. Objetos no listados usan `CF 80` (P/M) o `CF 120` (G).
- **Lluvia de proyectiles:** más de `10` tiradores (diferencia `HA ≤ 60`) pueden agruparse en una sola tirada: `HA del mejor + 150` fijo y **daño base ×4**.

:::author-faq{id="faq-dist-cf-dual"}:::
:::author-faq{id="faq-dist-ki-area"}:::
:::author-faq{id="faq-dist-municion-ki"}:::
:::author-faq{id="faq-dist-errata"}:::

## Escudos, calidad y proyectiles atrapados

- **En armas de disparo de calidad**, el bono del arma suma a **`HA`** (no daño), y el bono de la **munición** suma al **daño** (no `HA`). *(En `equipment.json`, los arcos listan daño `0` porque el daño base —p. ej. `30`/`40 PEN`— reside en las flechas bajo categoría `MUNICIÓN`.)*
- **Atrapar en el aire (*Trucos de manos*):** natural lanzado = *Absurdo*; disparado = *Casi Imposible*; arma de fuego = *Maestría + Inhumano*; sobrenatural = enfrentada a `HA`. Cada intento adicional en el asalto penaliza `-25`; fallar aún deja esquivar con **`-50`**.
- Los **escudos físicos** reducen el penalizador a parada contra disparos a **`-30`** (`0` con Maestría) y `0` contra lanzamientos (ver [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]).
