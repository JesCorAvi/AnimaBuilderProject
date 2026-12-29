---
slug: tipo-de-movimiento-e-indice-de-peso
title: Tipo de Movimiento e Índice de Peso
aliases: [Tipo de movimiento, TM, Velocidad, Índice de peso, Peso natural, Carga máxima, Tabla 25, Tabla 26, Movimiento máximo]
namespace: reglas
category: sistema
bookTheme: core
priority: 86
tldr: "El Tipo de Movimiento (TM, derivado de AGI, Tabla 25) fija cuántos metros por asalto recorre un personaje (5 = 20 m, 10 = 35 m, 15 = 250 m con Zen). El Índice de Peso (derivado de FUE, Tabla 26) marca su peso natural y carga máxima. Superar 10 en cualquiera de los dos exige Inhumanidad (11–13) o Zen (14+)."
tldrSteps:
  - "Consultar Tabla 25 con AGI para metros por asalto (recordando que > 10 exige Inhumanidad/Zen)."
  - "Consultar Tabla 26 con FUE para peso natural (exceso: -2 Mov. y -1 Cans./30 min) y carga máxima (-5 Mov. y -1 Cans./asalto)."
  - "Correr en movimiento normal o máximo consume Cansancio según Tabla 8 de Atletismo."
quickTable:
  caption: Valores clave — Tipo de Movimiento (T25) e Índice de Peso (T26)
  headers: [Nivel, Distancia / asalto (T25), Peso natural / Máx. (T26), Requisito]
  rows:
    - ["1 / 3 / 5", "<1 m / 8 m / 20 m", "<1/1 · 10/20 · 25/60 kg", "Normal"]
    - ["7 / 8 / 10", "25 m / 28 m / 35 m", "60/180 · 80/260 · 150/420 kg", "Normal"]
    - ["11 / 12 / 13", "40 m / 50 m / 80 m", "200/600 · 350/1t · 1t/3t", "Inhumanidad"]
    - ["14 / 15 / 17", "150 m / 250 m / 1 km", "5/25t · 15/100t · 500/2.500t", "Zen"]
    - ["19 / 20", "25 km / Especial", "10.000/150.000t · Especial", "Zen"]
infobox:
  tipo: Capacidades físicas
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "60–61"
    section: "Capítulo 6: Las Capacidades Físicas (Tablas 25–26)"
  terminosClave: [Tipo de Movimiento, Índice de Peso, Peso natural, Carga máxima, Tabla 25, Tabla 26]
references:
  - book: Core Exxet
    pages: "60–61"
    section: "Tablas 25 y 26: Tipo de movimiento, Índice de peso y Carreras"
status: revisado
lot: R3
---

## Penalizaciones de sobrepeso y ritmos de carrera

- **Superar *Peso Natural*:** reduce **`-2` al Tipo de Movimiento** y resta **`1` punto de Cansancio cada `30 min`** de marcha (ver [[cansancio-y-recuperacion|Cansancio y Recuperación]]).
- **Alcanzar *Carga Máxima*:** reduce **`-5` al Tipo de Movimiento** y resta **`1` punto de Cansancio por asalto**.
- **Velocidades de marcha:** **corriendo** pierde `1` Cansancio según control de *Atletismo* en la *Tabla 8* (media `1` cada `5 min`); a **movimiento máximo** pierde `1` Cansancio según *Tabla 8* (media `1` cada `2` asaltos). Ver [[secundarias-atleticas|Secundarias Atléticas]].
- **Negativos a toda acción:** cada **`-20`** baja temporalmente en **`1`** tanto el *Tipo de Movimiento* como el *Índice de Peso*.

## Tablas completas 25 y 26 (Core Exxet p. 60)

| Nivel | `T25` Distancia máxima/asalto | `T26` Peso natural | `T26` Carga máxima | Requisito |
| --- | --- | --- | --- | --- |
| `1` | `< 1 m` | `< 1 kg` | `1 kg` | `—` |
| `2` | `4 m` | `5 kg` | `10 kg` | `—` |
| `3` | `8 m` | `10 kg` | `20 kg` | `—` |
| `4` | `15 m` | `15 kg` | `40 kg` | `—` |
| `5` | `20 m` | `25 kg` | `60 kg` | `—` |
| `6` | `22 m` | `40 kg` | `120 kg` | `—` |
| `7` | `25 m` | `60 kg` | `180 kg` | `—` |
| `8` | `28 m` | `80 kg` | `260 kg` | `—` |
| `9` | `32 m` | `100 kg` | `350 kg` | `—` |
| `10` | `35 m` | `150 kg` | `420 kg` | `—` |
| `11` | `40 m` | `200 kg` | `600 kg` | [[inhumano-y-zen\|Inhumanidad]] |
| `12` | `50 m` | `350 kg` | `1 ton.` | Inhumanidad |
| `13` | `80 m` | `1 ton.` | `3 ton.` | Inhumanidad |
| `14` | `150 m` | `5 ton.` | `25 ton.` | [[inhumano-y-zen\|Zen]] |
| `15` | `250 m` | `15 ton.` | `100 ton.` | Zen |
| `16` | `500 m` | `100 ton.` | `500 ton.` | Zen |
| `17` | `1 km` | `500 ton.` | `2.500 ton.` | Zen |
| `18` | `5 km` | `1.000 ton.` | `10.000 ton.` | Zen |
| `19` | `25 km` | `10.000 ton.` | `150.000 ton.` | Zen |
| `20` | Especial | Especial | Especial *(con apoyo)* | Zen |
