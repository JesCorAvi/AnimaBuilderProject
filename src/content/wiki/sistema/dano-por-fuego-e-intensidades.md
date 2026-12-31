---
slug: dano-por-fuego-e-intensidades
title: Daño por Fuego e Intensidades
aliases: [Fuego, Calor, Combustión, En llamas, Prendido, Ardiendo, Calcinado, Tabla 76, Tabla 77, Intensidades de fuego]
namespace: reglas
category: sistema
bookTheme: core
priority: 88
tldr: "El daño por calor/fuego no sangra pero tarda el doble en curarse en seres orgánicos. Además exige tirar 1d100 (sin abierta) + PV recibidos en la Tabla 76 (Prendido 100–179, Ardiendo 180–239 = 10 PV/as., En llamas 240–299 = 25 PV/as., Calcinado 300+ = 50 PV/as. sin TA). El daño base de fuentes ambientales es Intensidad × 5 (Tabla 77)."
tldrSteps:
  - "Sumar 1d100 (sin abierta) + daño sufrido + ropa (+10..+40 inflamable / hasta -60 ignífuga) − 20 por intensidad reducida (÷5 si acumulación)."
  - "Consultar estado en la Tabla 76; cada asalto sin apagar sube +10."
  - "Restar 2 PV/pto TA calor en Ardiendo/En llamas (5 si acumulación); Calcinado ignora armadura no natural."
quickTable:
  caption: Tabla 76 (En llamas) y Tabla 77 (Intensidades de fuego)
  headers: [Total T76, Estado (PV/as. | acum.), Intensidad T77, Equivalencia (Daño base)]
  rows:
    - ["100–179", "Prendido (0 PV/as.)", "1 / 3 / 5", "Vela (5) · Antorcha (15) · Hoguera peq. (25)"]
    - ["180–239", "Ardiendo (10 | 50 PV)", "7 / 20", "Gran hoguera (35) · Incendio casa (100)"]
    - ["240–299", "En llamas (25 | 125 PV)", "30", "Grandes hornos (150)"]
    - ["300+", "Calcinado (50 | 250 PV, sin TA)", "40 / 50", "Castillo en llamas (200) · Volcán (250)"]
infobox:
  tipo: Regla de daño elemental
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "234–235"
    section: "Capítulo 14: Daño por calor e Intensidades (Tablas 76–77)"
  terminosClave: [Fuego, Calor, Prendido, Ardiendo, En llamas, Calcinado, Tabla 76, Tabla 77]
  formulasRapidas:
    - etiqueta: Tirada de combustión
      formula: "Daño + 1d100 (sin abierta) + mod. ropa − (20 × int. reduc.)  [acum.: ÷5]"
    - etiqueta: Daño por intensidad
      formula: "Daño base = Intensidad × 5"
references:
  - book: Core Exxet
    pages: "234–235"
    section: "Daño por calor, Intensidades de fuego (Tablas 76 y 77)"
status: revisado
lot: R3
---

## Mecánica de combustión (Tabla 76)

Los ataques en la `TA` de **Calor (`CAL`)** nunca producen desangramiento, pero las heridas orgánicas tardan **el doble de tiempo** en curarse. Cada vez que un personaje recibe daño de fuego:

- **Tirada:** `1d100` *(sin [[pifias-y-tiradas-abiertas|Tirada Abierta]])* + daño sufrido en PV.
- **Modificadores:** ropajes inflamables **`+10` a `+40`**; armaduras/ropajes excepcionales o ignífugos **hasta `-60`**; cada intensidad reducida resta **`-20`**. Criaturas con [[acumulacion-de-dano|Acumulación de Daño]]: **dividir el resultado final entre `5`**.
- **Progresión:** cada asalto sin intentar apagar el fuego suma **`+10`** al nivel en la Tabla 76.

## Estados de combustión y cómo apagarlos

| Resultado | Estado | Daño / asalto *(Acum.)* | Armadura (`TA` Calor) | Cómo apagar |
| --- | --- | --- | --- | --- |
| **`100–179`** | **Prendido** | `0 PV` | — | Quitarse la ropa o rodar/manos: resta **`1d10 + DES` o `AGI`** del valor `T76`. |
| **`180–239`** | **Ardiendo** | `10 PV` *(`50`)* | `-2 PV` por pto `TA` *(`-5` acum.)* | Igual que *Prendido*. |
| **`240–299`** | **En llamas** | `25 PV` *(`125`)* | `-2 PV` por pto `TA` *(`-5` acum.)* | Agua, arena, rodar o quitarse ropa/armadura (**`-60`** instantáneo). |
| **`300+`** | **Calcinado** | `50 PV` *(`250`)* | **No protege** salvo armadura natural | Agua, arena o rodar (muy difícil). |

## Intensidades de fuego (Tabla 77)

Toda fuente ambiental inflige un **daño base = `Intensidad × 5`**, resuelto contra la habilidad apropiada según decida el DJ:

`1` vela (`5`) · `3` antorcha (`15`) · `5` pequeña hoguera (`25`) · `7` gran hoguera (`35`) · `20` incendio de una casa (`100`) · `30` grandes hornos (`150`) · `40` castillo en llamas (`200`) · `50` volcán (`250`).

*(Ver también [[dano-por-frio-y-electricidad|Daño por Frío y Electricidad]] y [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].)*
