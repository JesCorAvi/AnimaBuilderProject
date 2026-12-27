---
slug: estados-alterados
title: Estados Alterados
aliases: [Estados, Penalizadores, Miedo, Terror, Dolor, Parálisis, Ceguera, Derribado, Sangrado]
namespace: reglas
category: combate
bookTheme: core
priority: 92
tldr: Tabla viva de los penalizadores de situación y estados físicos, mentales y sensoriales aplicados en combate (HA, HP, HE, Turno y acciones físicas). Los penalizadores se acumulan entre sí sin tope máximo.
tldrSteps:
  - Identificar el estado activo impuesto por maniobra, herida o efecto sobrenatural.
  - Aplicar sus penalizadores directamente a HA, HP, HE, Turno, acciones físicas o proyección según corresponda.
  - Comprobar si impide acciones activas (Terror, Parálisis completa o Sorpresa).
infobox:
  tipo: Tabla de referencia
  subsistema: Combate y Estados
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
lot: A
---

## Resumen de aplicación en mesa

Muchos estados derivan directamente de [[maniobras-de-combate|Maniobras de Combate]] (como [[presa|Presa]] o *Derribo*), de diferencias elevadas en [[iniciativa|Iniciativa]] (**Sorpresa**), de heridas graves en [[criticos-y-localizaciones|Críticos]] (**Sangrado**), de peligros ambientales en [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]] o de agotamiento en [[cansancio-y-recuperacion|Cansancio y Recuperación]]. Para modificadores posicionales completos (flanco, espalda, vuelo, espacio reducido), consulta [[modificadores-de-situacion|Modificadores de Situación]].

La siguiente tabla **se renderiza en vivo desde el motor de reglas (`STATUS_EFFECT_DEFS`)**, por lo que refleja exactamente los valores aplicados en *Modo Partida*.

:::catalog{type="status-effects" title="Todos los estados alterados y situaciones especiales" limit="30"}:::

## Reglas adicionales clave

- **Miedo frente a Terror:** ambos imponen `-60`, pero quien sufre *Miedo* conserva el control y puede quedarse a luchar; quien sufre *Terror* queda obligado a huir o paralizado por aprehensión. Si el origen es sobrenatural y no indica otra cosa, duran **1 hora por cada 10 puntos** que no superaron la Resistencia.
- **Dolor graduado:** el dolor estándar impone `-40` a toda acción, pudiendo reducirse a la mitad en casos leves o doblarse a **`-80`** en dolor extremo.
- **Parálisis completa y Sorpresa:** bloquean acciones activas del personaje mientras estén vigentes.

:::author-faq{id="faq-estados-no-cap"}:::
:::author-faq{id="faq-estados-proyeccion"}:::
