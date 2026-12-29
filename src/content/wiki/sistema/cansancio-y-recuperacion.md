---
slug: cansancio-y-recuperacion
title: Cansancio, Recuperación y Muerte
aliases: [Cansancio, Fatiga, Agotamiento, Puntos de Vida, PV, Muerte, Entre la vida y la muerte, Regeneración, Curación, Necesidades físicas]
namespace: reglas
category: sistema
bookTheme: core
priority: 93
tldr: "Los Puntos de Cansancio equivalen a la CON y pueden gastarse (máx. 2/asalto) para sumar +15 a habilidades físicas/combate (DES/AGI), +1 a controles de característica, +15 ACT o +1 Acumulación de Ki. Bajar a ≤ 4 impone penalizadores crecientes (hasta -120 en 0). Los PV negativos permiten sobrevivir hasta -(CON × 5)."
tldrSteps:
  - "Declarar el gasto de Cansancio (máx. 2 pts/asalto) antes de tirar los dados (o antes de la tirada rival)."
  - "Aplicar penalizador de agotamiento si el Cansancio actual queda en 4 o menos (Tabla 27)."
  - "Al bajar de 0 PV: inconsciente entre la vida y la muerte (RF 120 cada hora; muerte en -(CON × 5) o si falla por > 60)."
quickTable:
  caption: Penalizadores por agotamiento (Tabla 27) y recuperación
  headers: [Cansancio, Pen. acción, Gasto / Recuperación, Efecto]
  rows:
    - ["4", "-10", "Trabajo duro / ligero", "-1 cada 30 min / 2 h"]
    - ["3", "-20", "Gasto voluntario", "Máx. 2 pts/asalto"]
    - ["2", "-40", "Bono físico / Ki / ACT", "+15 hab/ACT · +1 Acum./car."]
    - ["1", "-80", "Reposo completo", "+1 cada 30 min (3 pts = 1 h 30–3 h)"]
    - ["0", "-120", "Actividad ligera", "+1 cada 1 h"]
infobox:
  tipo: Hub de recursos y supervivencia
  subsistema: Core / Sistema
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
    pages: "58–61"
    section: "La Vida, La Muerte, Regeneración (T23–T24), Peso y Cansancio (T25–T28)"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Erratas Cansancio"
status: revisado
lot: R3
---

## Gasto, agotamiento y recuperación de Cansancio

El máximo de **Cansancio** equivale a la **Constitución (`CON`, ver [[caracteristicas-y-resistencias|Características y Resistencias]])**. Se pierde `1` punto cada **`30 min`** de trabajo duro (`2 h` si es ligero), al correr o por sobrepeso (ver [[tipo-de-movimiento-e-indice-de-peso|Tipo de Movimiento e Índice de Peso]]).

**Gasto voluntario (máximo `2` puntos por asalto, declarado antes de tirar o antes de la tirada rival):**
- **`+15`** por punto a habilidades secundarias basadas en `FUE` o `AGI`, y a habilidades de combate basadas en **`DES` o `AGI`**.
- **`+1`** por punto al margen de éxito en controles de `FUE`, `DES` o `AGI`.
- **`+15 ACT`** o **`+1` a todas las Acumulaciones de Ki** durante ese asalto (ver [[fundamentos-del-ki|Fundamentos del Ki]]).
- *No aplicable* a Proyección Mágica ni Psíquica.

**Agotamiento (*Tabla 27*):** `4 → -10`, `3 → -20`, `2 → -40`, `1 → -80`, `0 → -120` a toda acción. Si la `CON` base ya es `< 5`, el penalizador solo comienza al perder el primer punto. **Recuperación:** `1` punto cada **`30 min`** de reposo completo o cada **`1 h`** sin grandes esfuerzos.

:::author-faq{id="faq-can-errata-combate"}:::

## Sub-artículos enlazados

- **[[entre-la-vida-y-la-muerte|Entre la Vida y la Muerte]]:** desangramiento, PV negativos, `RF 120/hora`, estabilización, muerte y *El llamamiento*.
- **[[curacion-natural-y-regeneracion|Curación Natural y Regeneración]]:** Tablas 23–24 completas (`1–20`), regeneración de miembros y Gnosis `40/45`.
- **[[hambre-sed-y-necesidades-fisicas|Hambre, Sed y Necesidades Físicas]]:** Tabla 28 completa de inanición, sed e insomnio.
- **[[tipo-de-movimiento-e-indice-de-peso|Tipo de Movimiento e Índice de Peso]]:** Tablas 25–26, distancias por asalto y carga máxima.
- **[[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]]:** índice de peligros ambientales.
