---
slug: cordura-y-locura
title: Salud Mental, Cordura y Locura
aliases: [Cordura, Salud Mental, SM, Control de Shock, Umbral de locura, Shock Físico, Trastorno temporal, Rehabilitación mental, Psicosis, Paranoia, Fobias, Depresión, Esquizofrenia]
namespace: reglas
category: direccion
bookTheme: core
priority: 82
tldr: "Regla opcional — Pantalla del Director (2005, pre-Core Exxet): mide la cordura en puntos de Salud Mental (SM = según tabla de INT+VOL+POD) con un Umbral de locura. Las situaciones traumáticas exigen Frialdad o Control de Shock (VOL + mod.); fallar resta SM y puede provocar Shock Físico (RF) o trastornos temporales/permanentes (Paranoia, Fobias, Depresión, Esquizofrenia)."
tldrSteps:
  - "Sumar INT + VOL + POD y consultar la Tabla 5 para obtener Salud Mental (SM) máxima y Umbral de locura (si la suma es 3–8, no aplica)."
  - "Ante un evento traumático, permitir tirada de Frialdad (si aplica) para ignorar el susto; si falla o es NA, ejecutar Control de Shock (VOL + modificador)."
  - "En caso de fallo, aplicar la Tabla 6 (pérdida de SM, Shock Físico por RF —fallo > 40 mata de infarto— y trastornos temporales)."
  - "Bajo el Umbral de locura o por shock grave aparece demencia transitoria; con 0 SM la locura es permanente. Recuperar SM con rehabilitación (Recuadro II)."
quickTable:
  caption: "Tabla 5 — La Cordura (Pantalla del Director, p. 016)"
  headers: [INT + VOL + POD, Salud Mental (SM), Umbral de locura]
  rows:
    - ["3–8", "No aplicable†", "No aplicable†"]
    - ["9–12", "20", "5"]
    - ["13–15", "30", "10"]
    - ["16–18", "50", "15"]
    - ["19–21", "80", "20"]
    - ["22–24", "120", "25"]
    - ["25–28", "150", "30"]
    - ["29–31", "200", "40"]
    - ["32–34", "350", "50"]
    - ["35+", "500", "60"]
infobox:
  tipo: Regla opcional de dirección
  subsistema: Dirección / Horror y Suspense
  libroPrincipal:
    book: Pantalla del Director
    pages: "016–019"
    section: "Capítulo 2: Salud Mental"
  terminosClave: [Salud Mental, SM, Umbral de locura, Control de Shock, Frialdad, Trastornos, Rehabilitación]
  formulasRapidas:
    - etiqueta: Base de cordura
      formula: "INT + VOL + POD → Tabla 5 (SM y Umbral)"
    - etiqueta: Control de Shock
      formula: "VOL + modificador (si falla Frialdad)"
    - etiqueta: Infarto por Shock Físico
      formula: "Fallar RF indicada por > 40 puntos"
references:
  - book: Pantalla del Director
    pages: "016–019"
    section: "Capítulo 2: Salud Mental (Tablas 5–6 y Recuadros I–II)"
status: revisado
lot: D1
---

:::callout{variant="regla" title="Regla opcional — Pantalla del Director (2005, pre-Core Exxet)"}
Sistema opcional diseñado para partidas de **investigación, misterio o terror** con grandes dosis de tensión y miedo (innecesario en campañas de pura acción). No fue reeditado en *Core Exxet* y solo se aplica si el Director de Juego y el grupo lo acuerdan.
:::

## La cordura y Salud Mental (Tabla 5)

La estabilidad psicológica del personaje se mide en puntos de **Salud Mental (SM)**, calculados sumando **`INT + VOL + POD`** y consultando la *Tabla 5*:

| Suma (`INT + VOL + POD`) | Salud Mental (SM) | Umbral de locura |
| --- | --- | --- |
| `3–8` | No aplicable† | No aplicable† |
| `9–12` | `20` | `5` |
| `13–15` | `30` | `10` |
| `16–18` | `50` | `15` |
| `19–21` | `80` | `20` |
| `22–24` | `120` | `25` |
| `25–28` | `150` | `30` |
| `29–31` | `200` | `40` |
| `32–34` | `350` | `50` |
| `35+` | `500` | `60` |

† Si la suma es inferior a `9`, no es necesario aplicar esta regla: el personaje es demasiado ignorante como para sufrir repercusiones en su salud mental.

Al crear el personaje empieza con su SM máxima (salvo que el trasfondo justifique un valor menor). Cuando incrementa `INT`, `VOL` o `POD` (por nivel o medios sobrenaturales), su **máximo de SM aumenta**, aunque no gana ni recupera puntos perdidos automáticamente. El **Umbral de locura** indica la puntuación por debajo de la cual cae en un serio trastorno psíquico; mientras permanezca igual o por encima (y no sufra un trastorno directo por shock), se considera cuerdo.

## Control de Shock y Tabla 6

Ante un evento traumático, el personaje efectúa primero una tirada de **Frialdad** (ver [[secundarias-de-vigor|Secundarias de Vigor]]) si la situación admite esa defensa; si la supera, **ignora el Control de Shock**. Si falla o la dificultad es `NA`, realiza un **Control de Shock** (`1d10` contra **`VOL + modificador`** de la situación):

- **Ventajas y desventajas influyentes:**
  - *Inmune a psicología* *(sic en el original; nota de compatibilidad: corresponde a [[ventajas-pantalla-del-director|Inmunidad psíquica]] de p. 004, no confundir con la ventaja homónima de Core Exxet)*: **`+4`** a los Controles de Shock.
  - *Resistencia Psíquica excepcional*: suma su nivel de ventaja (**`+1` o `+2`**).
  - *Adicción grave*: resta **`1` SM por día** sin satisfacer el vicio; tras una semana, la pérdida sube a **`2` SM por día**.
- **Desgaste paulatino:** sustancias tóxicas, adicciones o influjos sobrenaturales pueden mermar SM a criterio del DJ sin exigir Control de Shock.

| Nivel de fracaso en el control | Efectos en la Salud Mental | Efectos físicos | Trastornos |
| --- | --- | --- | --- |
| Diferencia de `1` | `-1` SM | `NA` | `NA` |
| Diferencia de `2` | `-2` SM | `NA` | `NA` |
| Diferencia de `3` | `-3` SM | `NA` | `NA` |
| Diferencia de `4` | `-5` SM | `NA` | `NA` |
| Diferencia de `5` | `-8` SM | `NA` | `NA` |
| Diferencia de `6` | `-10` SM | `NA` | `NA` |
| Diferencia de `7` | `-15` SM | Shock Físico `RF 60` | `NA` |
| Diferencia de `8` | `-20` SM | Shock Físico `RF 80` | Trastorno temporal menor |
| Diferencia de `9` | `-30` SM | Shock Físico `RF 100` | Trastorno temporal menor |
| Diferencia de `10` | `-40` SM | Shock Físico `RF 120` | Trastorno temporal acrecentado |
| Diferencia de `11` o superior | `-50` SM | Shock Físico `RF 140` | Trastorno temporal acrecentado |

- **Shock Físico:** la impresión puede hacer perder la consciencia; obliga a superar un control de `RF` contra la dificultad indicada. **Fallar por más de `40` puntos provoca la muerte instantánea por ataque al corazón.**

### Situaciones genéricas de Shock (pp. 017–018)

Los modificadores son orientativos y dependen de la exposición previa del personaje (p. ej., un mago habituado a lanzar conjuros deja de asustarse por ver magia cotidiana).

| Situación | Mod. control | Frialdad | Descripción / ejemplos |
| --- | --- | --- | --- |
| **Pánico** | **`+2`** | Medio | Susto intenso sin llegar a extremos (un cadáver colgando cae sobre ti, asesino enmascarado gritando). |
| **Pánico mayor** | **`0`** | Difícil | Conmoción acentuada y sorpresiva (un cadáver aparentemente inanimado te agarra del cuello al examinarlo). |
| **Varios días sin dormir** | **`+0`** *(acum. `-1`)* | `NA` | Tras 3–4 días sin descanso (en seres que necesitan dormir); se repite **1 vez/semana** con **`-1` acumulativo** cada vez. |
| **Situación tensa** | **`0`** *(variable)* | Difícil | Tensión prolongada (esconderse en un armario mientras una criatura olisquea la habitación). |
| **Presenciar un acontecimiento horrible** | **`-2`** | `MDF/ABS` | Algo terrible y personal (ver morir desnucado a un ser querido, habitación decorada con cuerpos cosidos). |
| **Presenciar un acontecimiento horrible mayor** | **`-6`** | Casi Imposible | Horror extremo cercano (ver asesinar a tu familia mientras te obligan a elegir el orden). |
| **Presenciar lo inexplicable** | **`+0`** | Difícil | Primer contacto con magia o seres no humanos monstruosos (puede dejar de aplicarse con el tiempo, salvo casos muy extraños). |
| **Ante lo aterrador** | **`-2`** | Muy Difícil | Encuentro cara a cara con una criatura sobrenatural horrible (zombi putrefacto, *Lagor* cazando). |
| **Ante una pesadilla** | **`-6`** | Absurdo | Dragones oscuros, pesadillas vivientes en forma real u horrores primigenios fuera de toda comprensión. |
| **Más allá de la abominación** | **`-10`** | Imposible | Grado máximo: la realidad se resquebraja con horrores cósmicos o *Filisnogos* ejecutando una ceremonia en plena ciudad. |

:::callout{variant="ejemplo" title="Ejemplo de resolución (p. 018)"}
Celia (`VOL 4`, *Frialdad* `60`) escucha su nombre en una mansión vacía: supera *Frialdad Difícil* y evita el control por *Situación tensa*. Al doblar un pasillo ve una figura espectral cubierta de sangre (*Ante lo aterrador*: `-2`, *Frialdad Muy Difícil*). Falla *Frialdad*, saca `9` en `1d10` frente a `VOL 4 - 2 = 2` (fracaso de `7`): pierde **`15` SM** (sin cruzar su Umbral) y debe superar **Shock Físico `RF 60`**; saca `55` y pierde la consciencia.
:::

## La locura y trastornos (Recuadro I)

Existen dos formas de perder la cordura:
1. **Caer por debajo del Umbral de locura** (SM `< Umbral`).
2. **Fallar un Control de Shock por `8` o más** (impone un trastorno temporal de inmediato).

En ambos casos aparece una **demencia transitoria** cuyo tipo decide el DJ según el shock. Si los puntos de SM llegan a **`0`**, el personaje cae en **locura permanente** irreversible: todo trastorno temporal se vuelve definitivo y se acentúa. Aunque nada prohíbe seguir jugando un personaje loco, suele recomendarse retirarlo (o convertirlo en PNJ recurrente).

### Recuadro I: Ejemplos de Psicosis y Traumas (p. 019)

| Trastorno | Efectos y evolución | Causas típicas |
| --- | --- | --- |
| **Paranoia** | Ve perseguidores y peligros por todas partes (*«ellos»* van a por él). Propenso a histeria, compulsiones y ataques de miedo o rabia; suele sufrir **`2–3` puntos de cansancio** menos de lo normal por dormir mal. Puede evolucionar a psicosis homicida o autismo. | Encuentro sobrenatural, situación tensa llevada al extremo. |
| **Fobias** | Similar a la desventaja homónima pero **superable**. Miedo terrible normalmente ligado al origen del trauma (p. ej. agorafobia, hematofobia). En fase aguda induce conducta compulsiva o autista. | Sustos o shocks, acontecimiento horrible, lo inexplicable. |
| **Depresión** | Pérdida total de autoestima y tristeza constante. Para ponerse en acción debe superar un **control de Voluntad** o aplicar **`-10` a `-30`** durante un rato (incluso en peligro mortal). En casos agudos deriva en conducta suicida. | Acontecimiento horrible, pérdida de seres queridos, falta de sueño o descanso. |
| **Esquizofrenia** | Serio trastorno social, cambios bruscos de ánimo, conductas estrafalarias y psicosis. Suele restar **`-2` a `VOL` y sumar `+1` a `INT`** (o viceversa). En grado agudo provoca delirios, visiones, percepción alterada y ausencia de valores morales. | Cualquiera de los motivos anteriores. |

## La rehabilitación (Recuadro II)

### Recuadro II: Ideas de Rehabilitación (p. 019)

| Método | Recuperación de SM |
| --- | --- |
| **Por cada semana sin sobresaltos** | **`+1` SM** |
| **Por cada semana de completo reposo** | **`+2` SM** |
| **Destruir la criatura que causó la pérdida** | **Mitad de la SM** perdida por ese ser |
| **Por una terapia apropiada** | **`1` a `5` SM** |

**Superar un trastorno temporal:**
- Si lo provocó bajar del **Umbral de locura**, debe alcanzar **`Umbral + 10` SM** (ej. con Umbral `20`, llegar a `30+` SM).
- Si lo causó un **shock automático**, debe recuperar **toda la SM perdida en esa situación concreta**.
- Si ocurrieron ambas cosas a la vez, debe alcanzar **la más elevada** de las dos metas.

Consulta también [[labor-del-director-y-reglas-especiales|Labor del Director y Reglas Especiales]] y el poder homónimo [[patron-mental-locura|Patrón Mental: Locura]].
