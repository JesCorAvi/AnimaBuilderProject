---
slug: estados-alterados
title: Estados Alterados
aliases: [Estados, Penalizadores, Miedo, Terror, Dolor, Parálisis, Ceguera, Derribado, Sangrado, Negativo a toda acción, Bono a toda acción]
namespace: reglas
category: sistema
bookTheme: core
priority: 92
tldr: "Tabla viva de los penalizadores de situación y estados físicos, mentales y sensoriales (HA, HP, HE, Turno y acciones). Los penalizadores se acumulan sin tope máximo. Un Negativo a toda acción reduce Turno y ACT a la mitad y baja en 1 atributos, Mov., Peso y Acum. Ki por cada -20 (sin afectar Resistencias)."
tldrSteps:
  - "Identificar el estado activo impuesto por maniobra, herida o efecto sobrenatural."
  - "Aplicar sus penalizadores (sin tope al acumular varios estados)."
  - "Si es Negativo a toda acción: dividir Iniciativa y ACT por 2, y restar 1 por cada -20 a características enfrentadas, Mov., Peso y Acum. Ki."
quickTable:
  caption: Efecto de Negativo / Bono a toda acción (Core Exxet p. 230)
  headers: [Aspecto afectado, Negativo a toda acción, Bono a toda acción]
  rows:
    - ["Tiradas 1d100 (prim./sec./proy.)", "Aplica íntegro", "Aplica íntegro"]
    - ["Iniciativa", "Mitad del negativo", "Sin bono"]
    - ["Resistencias", "NO afecta", "NO afecta"]
    - ["ACT / Acum. Ki / Potencial Psi", "ACT ÷2 (↑×5) · -1 Acum. cada -20", "NO afecta"]
    - ["Car. enfrent. / Mov. / Peso", "-1 cada -20", "+1 car. cada +20 (no Mov./Peso)"]
infobox:
  tipo: Hub y tabla en vivo
  subsistema: Sistema y Estados
  libroPrincipal:
    book: Core Exxet
    pages: "89, 230–231"
    section: "Tabla 43 y Capítulo 14: Estados y Accidentes"
  terminosClave: [HA, HP, HE, Turno, Miedo, Terror, Dolor, Parálisis, Sorpresa, Sangrado]
  formulasRapidas:
    - etiqueta: Acumulación
      formula: "Penalizador total = suma de todos los estados activos (sin tope)"
    - etiqueta: Duración sobrenatural (Miedo/Terror)
      formula: "1 hora por cada 10 pts fallados en la Resistencia"
authorFaqs:
  - id: faq-estados-no-cap
    question: "¿Existe un límite máximo al sumar varios estados o penalizadores de combate?"
    summary: "No hay techo para penalizadores acumulados. Si se juntan varios efectos (por ejemplo sorpresa, espalda y desarmado), se aplica la suma total."
    sourceRef: "Compilación de los Foros, p. 37 (Recopilación Edge)"
    sourceType: foros
    impact: aclara
  - id: faq-estados-proyeccion
    question: "¿Los bonos o penalizadores a toda acción afectan a la Proyección?"
    summary: "Salvo que un efecto concreto indique lo contrario, los modificadores globales a toda acción sí se aplican a la Proyección Mágica o Psíquica."
    sourceRef: "Compilación de los Foros, p. 39"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "89"
    section: "Tabla 43: Situaciones especiales de combate"
  - book: Core Exxet
    pages: "230–231"
    section: "Capítulo 14: Estados y Accidentes"
  - book: Compilación de los Foros
    pages: "37, 39"
catalogRefs:
  - status-effects
status: revisado
lot: R3
---

## Catálogo en vivo de estados alterados (STATUS_EFFECT_DEFS)

Muchos estados derivan de [[maniobras-de-combate|Maniobras de Combate]] ([[presa|Presa]], *Derribo*), [[iniciativa|Iniciativa]] (**Sorpresa**), [[criticos-y-localizaciones|Críticos]] (**Sangrado**), [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]] o [[cansancio-y-recuperacion|Cansancio y Recuperación]]. Para la ficha detallada de *Miedo*, *Terror*, *Dolor*, *Debilidad*, *Paralización*, *Ira*, *Coma*, *Ceguera*, *Sordera*, *Mudez*, *Fascinación*, *Inconsciencia* y *Alucinaciones*, consulta [[miedo-terror-y-trastornos|Miedo, Terror y Trastornos]].

:::catalog{type="status-effects" title="Todos los estados alterados y situaciones especiales" limit="30"}:::

## Negativo y Bono a toda acción (p. 230)

- **Negativo a toda acción:** se resta de cualquier tirada de `1d100` (secundarias, combate, convocación, proyección mágica/psíquica, cálculo del potencial psíquico). En la **Iniciativa** se reduce **a la mitad** y **no afecta a las Resistencias**. Además, cada **`-20`** baja en `1` todas las características en controles enfrentados, el *Tipo de Movimiento*, el *Índice de Peso* y todas las *Acumulaciones de Ki*; y el **`ACT`** se reduce a la **mitad** (redondeado arriba en múltiplos de `5`).
- **Bono a toda acción:** suma a tiradas de `1d100` de secundarias y combate, y otorga **`+1`** a controles enfrentados de características por cada `+20`. **No** incrementa `ACT`, *Acumulaciones de Ki*, potencial psíquico, convocación, *Tipo de Movimiento* ni *Índice de Peso*.

:::author-faq{id="faq-estados-no-cap"}:::
:::author-faq{id="faq-estados-proyeccion"}:::
