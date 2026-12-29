---
slug: anulacion-de-nemesis
title: Anulación de Némesis (Tablas 10 a 14)
aliases: [Anulación de Némesis, Anulación de Ki, Anulación de magia, Anulación de matrices, Anulación de lazos, Dominus Tabla 10, Dominus Tabla 11, Dominus Tabla 12, Dominus Tabla 13, Dominus Tabla 14, Radio Némesis]
namespace: reglas
category: ki
bookTheme: dominus
priority: 85
tldr: "Las habilidades de Anulación de Némesis (Dominus Exxet pp. 023–024) suprimen Ki, Magia, Matrices Psíquicas y Lazos de Convocación dentro del radio fijado por POD (Tabla 10: 1 m a 25 km), con potencia dictada por la suma total de Acumulaciones (Tablas 11–14). Incluye la aclaración CW3 p. 4 para el sistema de 4 grados de magia de Core Exxet."
tldrSteps:
  - "Comprobar el radio por POD en la Tabla 10 (1 m con POD 1–3 hasta 25 km con POD 20)."
  - "Sumar todas las Acumulaciones de Ki para leer la reducción Menor o Mayor (Tablas 11–14)."
  - "Pagar 2 Ki/asalto en área (5 mayor) o 5 Ki/asalto sobre un único blanco (10 mayor)."
  - "En magia Core Exxet (4 grados): si Zeón cae bajo su umbral baja de grado; si cae bajo Base se destruye."
quickTable:
  caption: "Tabla 10 completa: Radio de Anulación por POD (Dominus Exxet p. 024)"
  headers: [POD, Radio, POD, Radio, POD, Radio]
  rows:
    - ["1–3", "1 m", "10", "15 m", "16–17", "500 m"]
    - ["4–5", "3 m", "11–12", "25 m", "18", "1 km"]
    - ["6–7", "5 m", "13–14", "50 m", "19", "5 km"]
    - ["8–9", "10 m", "15", "100 m", "20", "25 km"]
infobox:
  tipo: Tablas de anulación
  subsistema: Némesis (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "023–024"
    section: "Tablas 10–14: Anulación de Ki, Magia, Matrices y Lazos"
  terminosClave: [Tabla 10, Tabla 11, Tabla 12, Tabla 13, Tabla 14, Anulación, Némesis]
authorFaqs:
  - id: faq-anem-cw3-grados
    question: "¿Cómo afecta Anulación de Magia a los conjuros de 4 grados de Core Exxet?"
    summary: "CW3 p. 4 precisa que si la reducción baja el valor zeónico por debajo del umbral de su grado, el conjuro desciende al grado inferior; si cae por debajo del coste Base, se destruye de inmediato. El mago puede sobrecargar Zeón extra para amortiguarlo."
    sourceRef: "Complemento Web Vol. 3, p. 4 (Aclaraciones Core Exxet)"
    sourceType: complemento
    impact: aclara
references:
  - book: Dominus Exxet
    pages: "023–024"
    section: "Tablas 10–14 de Anulación"
  - book: Complemento Web Vol. 3
    pages: "4"
status: revisado
lot: R9A
---

## Tablas 11 a 14: Reducción por Acumulaciones totales

| Suma Acum. | Ki (`T11` Men/May) | Magia Zeón (`T12` Men/May) | Matrices (`T13` Men/May) | Lazos Conv. (`T14`) |
| --- | :---: | :---: | :---: | :---: |
| **`6–8`** | `0 / -1` | `-10 / -20` | `-10 / -20` | `-20` |
| **`9–10`** | `-1 / -2` | `-20 / -30` | `-20 / -40` | `-40` |
| **`11–12`** | `-1 / -2` | `-30 / -50` | `-40 / -80` | `-60` |
| **`13`** | `-2 / -3` | `-30 / -50` | `-40 / -80` | `-60` |
| **`14–16`** | `-2 / -3` | `-40 / -70` | `-60 / -100` | `-80` |
| **`17–20`** | `-3 / -4` | `-50 / -80` | `-80 / -120` | `-100` |
| **`21–22`** | `-4 / -5` | `-50 / -80` | `-80 / -120` | `-100` |
| **`23–24`** | `-4 / -5` | `-60 / -100` | `-100 / -160` | `-140` |
| **`25–27`** | `-5 / -6` | `-60 / -100` | `-100 / -160` | `-140` |
| **`28+`** | `-6 / -7` | `-80 / -140` | `-120 / -200` | `-180` |

## Reglas de apilamiento y recuperación

- **No se apilan dos usuarios iguales:** ante dos anulaciones del mismo tipo prevalece únicamente la mayor; sí pueden activarse simultáneamente **tipos distintos** (p. ej. Ki + Magia).
- **Coste sobre el propio usuario:** *Anulación de Ki* divide por `2` las acumulaciones propias (la *Mayor* impide usar Técnicas); *Anulación de Magia* resta ese valor de Zeón al propio `ACT`.
- **Tras cesar el aura:** los conjuros mantenidos recuperan `1 grado/efecto por asalto`; los poderes psíquicos recuperan **`10` de Potencial por asalto** (y fallar por anulación **no** inflige Fatiga). *Anulación de Lazos* no rompe pactos ni ataduras previas.

:::author-faq{id="faq-anem-cw3-grados"}:::

Ver también [[nemesis|Némesis y el Vacío]].
