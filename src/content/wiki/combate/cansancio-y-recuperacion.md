---
slug: cansancio-y-recuperacion
title: Cansancio, Recuperación y Muerte
aliases: [Cansancio, Fatiga, Agotamiento, Puntos de Vida, PV, Muerte, Entre la vida y la muerte, Regeneración, Curación, Necesidades físicas]
namespace: reglas
category: combate
bookTheme: core
priority: 93
tldr: Los Puntos de Cansancio equivalen a la CON y pueden gastarse (máx. 2/asalto) para sumar +15 a habilidades físicas/combate (DES/AGI), +1 a controles de característica, +15 ACT o +1 Acumulación de Ki. Bajar a ≤ 4 impone penalizadores crecientes (hasta -120 en 0). Los PV negativos permiten sobrevivir hasta -(CON × 5).
tldrSteps:
  - Declarar el gasto de Cansancio (máx. 2 pts/asalto) antes de tirar los dados (o antes de la tirada rival).
  - Aplicar penalizador de agotamiento si el Cansancio actual queda en 4 o menos (Tabla 27).
  - 'Al bajar de 0 PV: inconsciente "entre la vida y la muerte" (RF 120 cada hora; muerte en -(CON × 5) o si falla por > 60).'
quickTable:
  caption: Penalizadores por agotamiento (Tabla 27) y necesidades (Tabla 28)
  headers: [Cansancio, Pen. acción, Necesidad física, Pen.]
  rows:
    - ["4", "-10", "Comida/bebida mínimas", "-5"]
    - ["3", "-20", "Un día sin comer", "-10"]
    - ["2", "-40", "Dormir < 1 hora", "-10"]
    - ["1", "-80", "Un día sin beber", "-15"]
    - ["0", "-120", "No dormir", "-20"]
infobox:
  tipo: Recursos y supervivencia
  subsistema: Core / Combate
  libroPrincipal:
    book: Core Exxet
    pages: "58–61"
    section: "Capítulos 5 y 6: Vida, Muerte, Recuperación y Cansancio"
  terminosClave: [Cansancio, Fatiga, PV, Regeneración, RF, Muerte]
  formulasRapidas:
    - etiqueta: Bono por punto gastado (máx. 2/asalto)
      formula: "+15 hab. FUE/AGI/DES  |  +15 ACT  |  +1 Acum. Ki  |  +1 ctrl car."
    - etiqueta: Límite de PV negativos (muerte)
      formula: "-(CON × 5) PV"
authorFaqs:
  - id: faq-can-errata-combate
    question: "¿Qué habilidades de combate permiten gastar Puntos de Cansancio?"
    summary: "La fe de erratas oficial confirma que el Cansancio puede aplicarse a habilidades de combate basadas tanto en Destreza como en Agilidad (no a Proyección Mágica ni Psíquica). Además, recuperar 3 puntos requiere entre 1 h 30 y 3 h de reposo."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Erratas p. 57)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "58–59"
    section: "La Vida, La Muerte, Regeneración (Tablas 23–24)"
  - book: Core Exxet
    pages: "60–61"
    section: "Índice de peso, Cansancio y Tablas 26–28"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Erratas Cansancio"
status: revisado
lot: A
---

## Gasto y pérdida de Cansancio

El valor máximo de **Cansancio** equivale a la **Constitución (`CON`, ver [[caracteristicas-y-resistencias|Características y Resistencias]])**. Se pierde 1 punto por cada `30 min` de esfuerzo intenso (`2 h` ligero), por marchas/carreras o por sobrepeso (*Tabla 26*: por encima del *peso natural* `-2` mov. y `1` pto/`30 min`; en *carga máxima* `-5` mov. y `1` pto/asalto). Para riesgos como asfixia, caídas o quemaduras, ver [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].

También puede **gastarse voluntariamente** (máximo **`2` puntos por asalto**, declarados antes de tirar):
- **`+15`** por punto a habilidades secundarias basadas en `FUE` o `AGI`, y a habilidades de combate basadas en **`DES` o `AGI`**.
- **`+1`** al margen de éxito en controles de `FUE`, `DES` o `AGI`.
- **`+15 ACT`** o **`+1` a todas las Acumulaciones de Ki** durante ese asalto (ver [[fundamentos-del-ki|Fundamentos del Ki]]).
- *No aplicable* a Proyección Mágica ni Psíquica.

**Agotamiento (*Tabla 27*):** quedar en `4` o menos penaliza toda acción (`4 → -10`, `3 → -20`, `2 → -40`, `1 → -80`, `0 → -120`). Si la `CON` base ya es `< 5`, el penalizador solo comienza al perder el primer punto. **Recuperación:** `1` punto cada **`30 min`** de reposo completo o cada **`1 h`** de actividad ligera.

:::author-faq{id="faq-can-errata-combate"}:::

## Puntos de Vida, muerte y recuperación

- **Desangrarse:** los [[criticos-y-localizaciones|críticos]] causan `1 PV/min` (`-10` por cada `5 PV` perdidos por sangrado) hasta estabilizar con *Medicina* **Fácil**.
- **Entre la vida y la muerte (`< 0 PV`):** pérdida automática de consciencia. Se tira **`RF` contra `120` cada hora** (fallar resta `1 PV`; fallar por `> 60` mata). También estabiliza *Medicina* **Media**. Al estabilizarse pasa a `0 PV`, consciente con `-60` continuo (reduce `5/día` salvo Regeneración mayor).
- **Muerte definitiva:** al alcanzar menos de **`-(CON × 5)` PV** (ej. `CON 5 → -25`, `CON 8 → -40`) o por crítico de amputación en cabeza o corazón. El espíritu permanece `POD` horas antes de partir.
- **Nivel de Regeneración:** depende de `CON` (sin requerir Inhumanidad hasta `CON 20` → Reg. `12`; Reg. `19–20` requieren Gnosis `40/45`). Los seres con [[acumulacion-de-dano|Acumulación de Daño]] multiplican por `5` los PV recuperados.

## Tabla viva de Regeneración (`core_tables.json`)

:::catalog{type="core-table" filter="regeneracion" title="Índices de curación y Regeneración (Tabla 24)" limit="20"}:::
