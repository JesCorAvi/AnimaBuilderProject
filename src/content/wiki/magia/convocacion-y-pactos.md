---
slug: convocacion-y-pactos
title: Convocación, Invocaciones y Pactos
aliases: [Convocación, Convocatoria, Convocar, Controlar, Dominar, Atar, Desconvocar, Gnosis convocatoria, Círculo de convocadores]
namespace: reglas
category: magia
bookTheme: arcana
priority: 98
tldr: "La convocatoria no exige El Don: usa 4 habilidades místicas (mínimo base 5, turno +20) — Convocar (POD), Controlar/Dominar (VOL), Atar (POD) y Desconvocar (POD) — solo sobre Seres Entre Mundos y Espíritus ligados al flujo de almas. Para convocación en masa, Arcanos/Grandes Bestias/Pandora, Encarnaciones, Familiares y Sheele, abre sus fichas dedicadas."
tldrSteps:
  - "Comprobar que la criatura es convocable (Entre Mundos / Espíritu) y respetar límites de Gnosis (Controlar ≤30, Atar ≤35, Convocar/Desconvocar ≤40)."
  - "Sumar bonos especiales de RM de la criatura a la dificultad base de la Tabla 64."
  - "Aplicar tiempo (Tabla 65) y modificadores de vínculo (Tabla 66, NO válidos para Invocaciones)."
  - "Tirar 1d100 abierto + habilidad y pagar el Zeón; si fallas, consultar Recuadro XI."
quickTable:
  caption: Dificultades y costes de Convocación (Core Exxet Tabla 64, selección)
  headers: [Nivel, Convocar (Dif/Z), Controlar (Dif/Z), Atar (Dif/Z), Desconvocar (Dif/Z)]
  rows:
    - ["0", "140 / 10", "180 / 20", "160 / 5", "100 / 5"]
    - ["1", "160 / 20", "200 / 40", "180 / 10", "120 / 5"]
    - ["3", "200 / 60", "240 / 120", "220 / 30", "160 / 15"]
    - ["5", "240 / 100", "280 / 200", "260 / 50", "200 / 25"]
    - ["7", "280 / 140", "320 / 280", "300 / 70", "240 / 40"]
    - ["10", "340 / 200", "380 / 400", "360 / 100", "300 / 80"]
    - ["12", "380 / 240", "420 / 480", "400 / 140", "340 / 120"]
    - ["15", "440 / 300", "480 / 600", "460 / 200", "400 / 180"]
infobox:
  tipo: Subsistema místico (hub)
  subsistema: Convocatoria (Core + Arcana)
  libroPrincipal:
    book: Core Exxet
    pages: "194–200"
    section: "Capítulo XII: La Convocatoria"
  terminosClave: [Convocar, Controlar, Atar, Desconvocar, Gnosis, Tabla 64, Tabla 65, Tabla 66]
  formulasRapidas:
    - etiqueta: Límites de Gnosis
      formula: "Controlar ≤30 | Atar ≤35 | Convocar/Desconvocar ≤40"
    - etiqueta: Círculo de convocadores
      formula: "dif. máx. 50 hab. | +10 por ayudante (mín. 10 Zeón c/u)"
authorFaqs:
  - id: faq-conv-desconvocar-destino
    question: "¿Adónde vuelve un Ser Entre Mundos al ser desconvocado?"
    summary: "En la gran mayoría de ocasiones regresa a la Vigilia; solo si posee un poder existencial muy elevado puede terminar en el Flujo de Almas o un Interregno."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-conv-el-loco
    question: "¿Qué anula exactamente El Loco, funciona con Encarnaciones y deja lanzar infinitas invocaciones?"
    summary: "Solo elimina bonos/penalizadores de rituales o efectos de área/invocación (no los malus de acción por daños). No funciona con Encarnaciones y solo permite realizar una invocación sin penalizador en un asalto."
    sourceRef: "Compilación de los Foros, p. 35; El Círculo de Bardos, 13/01/2011, 20/04/2019 y Parte II"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-conv-juicio-y-malus
    question: "¿Los penalizadores del invocador afectan a sus invocaciones, y qué recupera El Juicio?"
    summary: "No: las invocaciones son independientes de los penalizadores del invocador. El Juicio restaura el Zeón y Ki gastado durante ese minuto, salvo el Zeón empleado en invocar al propio El Juicio."
    sourceRef: "Compilación de los Foros, p. 35 (Invocaciones)"
    sourceType: foros
    impact: aclara
  - id: faq-conv-gnosis-pandora
    question: "¿Contradice la Prisión de Pandora (Prometheum) el límite de Gnosis 35 para Atar de Core Exxet?"
    summary: "No cambia la regla de Core Exxet: el autor confirmó que la redacción del artefacto es un error."
    sourceRef: "El Círculo de Bardos, 17/02/2023 (Discord Internacional)"
    sourceType: circulo_bardos
    impact: errata
  - id: faq-conv-rituales-defensa
    question: "¿Defenderte durante un ritual de convocatoria corta la preparación o exige materiales?"
    summary: "En general sí conviene cortarlo si entras en defensa; los rituales simples y rápidos bastan con gestos y voz, mientras que los largos para seres complejos requieren componentes."
    sourceRef: "El Círculo de Bardos, 28/04/2023 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "194–200"
    section: "Cap. XII: Tablas 64–66 y Recuadro XI"
  - book: Arcana Exxet
    pages: "010–011"
  - book: Compilación de los Foros
    pages: "35"
  - book: El Círculo de Bardos
    pages: "13/01/2011; 20/04/2019; 17/02/2023; 28/04/2023"
status: revisado
lot: F1
---

## Las cuatro habilidades y enfrentamientos

Requieren **mínimo base `5`**, son acciones **activas** (turno **`+20`**) y admiten maestría. Puedes usar varias distintas en un asalto sin penalizador, pero **solo un control de cada habilidad por turno**.

- **Convocar (`POD`):** atrae criaturas del flujo de almas (idea aproximada: **`-50`**).
- **Controlar / Dominar (`VOL`):** subyuga sin mantenimiento; puede intentar liberarse `1 vez/hora` o ante órdenes contrarias. Absorber su Zeón rompe el vínculo al instante.
- **Atar (`POD`):** encierra la esencia en un objeto (Presencia ≥ criatura) o ser vivo (hasta `2 × Presencia`). Mantenimiento diario igual al coste original; atada en el contenedor es inmune a convocatoria y no sube nivel.
- **Desconvocar (`POD`):** expulsa al ser; el margen sobre la dificultad fija los **días** hasta poder regresar.
- **RM especial y Gnosis:** la criatura suma sus **bonos especiales de RM** a la *Tabla 64*. `Gnosis > 30` no se controla; `> 35` no se ata; `> 40` no se convoca ni desconvoca sin consentimiento (salvo mayor Gnosis del convocador).
- **Enfrentadas:** `Convocar` vs. `Convocar/Desconvocar`, y `Controlar` vs. `Controlar` (ambos pagan Zeón; el amo protege automáticamente a sus seres controlados).

:::author-faq{id="faq-conv-desconvocar-destino"}:::
:::author-faq{id="faq-conv-gnosis-pandora"}:::

## Tabla 64 completa: dificultades y costes de Convocación (Core Exxet, p. 194)

| Nivel | Convocar (Dif. / Z) | Controlar (Dif. / Z) | Atar (Dif. / Z) | Desconvocar (Dif. / Z) |
| :---: | :---: | :---: | :---: | :---: |
| **`0`** | `140 / 10` | `180 / 20` | `160 / 5` | `100 / 5` |
| **`1`** | `160 / 20` | `200 / 40` | `180 / 10` | `120 / 5` |
| **`2`** | `180 / 40` | `220 / 80` | `200 / 20` | `140 / 10` |
| **`3`** | `200 / 60` | `240 / 120` | `220 / 30` | `160 / 15` |
| **`4`** | `220 / 80` | `260 / 160` | `240 / 40` | `180 / 20` |
| **`5`** | `240 / 100` | `280 / 200` | `260 / 50` | `200 / 25` |
| **`6`** | `260 / 120` | `300 / 240` | `280 / 60` | `220 / 30` |
| **`7`** | `280 / 140` | `320 / 280` | `300 / 70` | `240 / 40` |
| **`8`** | `300 / 160` | `340 / 320` | `320 / 80` | `260 / 50` |
| **`9`** | `320 / 180` | `360 / 360` | `340 / 90` | `280 / 60` |
| **`10`** | `340 / 200` | `380 / 400` | `360 / 100` | `300 / 80` |
| **`11`** | `360 / 220` | `400 / 440` | `380 / 120` | `320 / 100` |
| **`12`** | `380 / 240` | `420 / 480` | `400 / 140` | `340 / 120` |
| **`13`** | `400 / 260` | `440 / 520` | `420 / 160` | `360 / 140` |
| **`14`** | `420 / 280` | `460 / 560` | `440 / 180` | `380 / 160` |
| **`15`** | `440 / 300` | `480 / 600` | `460 / 200` | `400 / 180` |

## Rituales, círculos, especializaciones y fracasos

- **Tiempo (*Tabla 65*):** Inmediato `-100` · 1 asalto `-50` · 3 asaltos `-20` · 5 asaltos `0` · 1 min `+10` · 1 h `+20` · 6 h `+30` · 1 día `+40` · 1 sem `+50` · 1 mes `+60` · 6 meses `+70` · 1 año `+80` · 5 años `+90` · 10 años `+100` · +50 años `+120`.
- **Modificadores (*Tabla 66*, no válidos en Invocaciones):** Nombre verdadero **`+20`**, pertenencia **`+10`** (no apilable), parte del cuerpo **`+20`**, desconocer tipo **`-50`**.
- **Círculos:** diferencia máx. de habilidad **`50`**, mismo tiempo, **`+10`** por asistente al líder y reparto libre de Zeón (mín. `10` c/u).
- **Especializaciones:** *Elementalismo* (*Core* p. 198: `+30` elemento, `-30` otros, `-60` opuesto); *Invocadores* (*Arcana* p. 011: renuncia a convocar criaturas para pagar **½ Zeón** en Invocaciones).
- **Fracasos (*Recuadro XI*, *Core* p. 198):** `-1..-10` sin pérdida; `-11..-25` pierde Zeón; `-26..-50` pierde `×2` Zeón; `-51..-75` inversión/inmunidad (`×2` Zeón; en *Atar* libera a todos); `-76..-100` inversión masiva (`×4` Zeón); `> -100` catástrofe.

:::author-faq{id="faq-conv-rituales-defensa"}:::
:::author-faq{id="faq-conv-el-loco"}:::
:::author-faq{id="faq-conv-juicio-y-malus"}:::

## Sub-sistemas y fichas dedicadas

- **[[convocacion-en-masa|Convocación en Masa]]** (*Core* `-50` vs. *Arcana Tabla 2*).
- **[[invocaciones-y-arcanos|Invocaciones, Arcanos, Grandes Bestias y Pandora]]** (*Tabla 67*, *Tabla 11* y catálogo en vivo).
- **[[encarnaciones|Encarnaciones]]** (*Arcana* pp. 072–073, *Tabla 12*).
- **[[familiares-y-vinculos|Familiares y Vínculos]]** y **[[sheele-y-espiritus|Sheele y Espíritus]]** (*Tablas 13–14*).

Ver también [[fundamentos-de-la-magia|Fundamentos de la Magia]], [[gnosis-y-natura|Gnosis y Natura]] y [[entidades-superiores-y-dragones|Entidades Superiores y Dragones]].
