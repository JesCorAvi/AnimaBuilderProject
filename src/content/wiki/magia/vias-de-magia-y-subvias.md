---
slug: vias-de-magia-y-subvias
title: Vías de Magia y Sub-vías
aliases: [Vías, Vía opuesta, Vías opuestas, Sub-vía, Sub-vías, Libre Acceso, LA, Luz, Oscuridad, Creación, Destrucción, Fuego, Agua, Tierra, Aire, Esencia, Ilusión, Nigromancia]
namespace: reglas
category: magia
bookTheme: arcana
priority: 96
tldr: "Existen 11 vías principales (5 Mayores y 6 Menores) más 14 sub-vías especializadas introducidas en Arcana Exxet. Cada 2 niveles de vía dan 1 conjuro; las vías opuestas cuestan el doble de NM. Las vías Mayores tienen pocos huecos de Libre Acceso (10 hasta Nv 100) y las Menores el doble (20). Una sub-vía sustituye los huecos de LA por 10 conjuros temáticos propios."
tldrSteps:
  - "Comprobar el NM máximo disponible según INT (Tabla 59) y elegir vía(s) principal(es)."
  - "Si añades una vía opuesta (o Nigromancia frente a cualquier otra), pagar ×2 en NM por cada nivel de esa vía."
  - "Rellenar los huecos de Libre Acceso (sin exceder el nivel del hueco ni usar vías cerradas) o vincular una sub-vía compatible."
  - "Alternativa: seleccionar conjuros sueltos pagando su coste en Tabla 60."
quickTable:
  caption: Pares de vías opuestas y tipos (Core Exxet pp. 118, 123)
  headers: [Vía, Tipo, Vía opuesta (×2 NM), Huecos LA (Nv 100)]
  rows:
    - ["Luz ↔ Oscuridad", "Mayor", "Entre sí + Nigromancia", "10"]
    - ["Creación ↔ Destrucción", "Mayor", "Entre sí + Nigromancia", "10"]
    - ["Fuego ↔ Agua", "Menor", "Entre sí + Nigromancia", "20"]
    - ["Tierra ↔ Aire", "Menor", "Entre sí + Nigromancia", "20"]
    - ["Esencia ↔ Ilusión", "Menor", "Entre sí + Nigromancia", "20"]
    - ["Nigromancia", "Mayor", "Opuesta a las otras 10", "10"]
infobox:
  tipo: Catálogo estructurado
  subsistema: Magia
  libroPrincipal:
    book: Core Exxet
    pages: "118–119, 123"
    section: "Las vías, Libre Acceso y Selección de conjuros"
  terminosClave: [Vía Mayor, Vía Menor, Vía Opuesta, Libre Acceso, Sub-vía, Selección de conjuros]
  formulasRapidas:
    - etiqueta: Conjuros por vía
      formula: "floor(Nivel de vía / 2) conjuros"
    - etiqueta: Vía opuesta
      formula: "Coste en NM * 2"
    - etiqueta: Selección directa (Tabla 60)
      formula: "2 NM (Nv 2-10) .. +2 NM cada 10 niveles .. 20 NM (Nv 92-100)"
authorFaqs:
  - id: faq-via-esencia-errata
    question: "¿Cuál es realmente la vía opuesta a Esencia?"
    summary: "Ilusión. El Complemento Web Vol. 2 (p. 1) corrige la errata de descripción en la página 119 de Core Exxet."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Core p. 119)"
    sourceType: complemento
    impact: errata
  - id: faq-via-conjuros-erratas
    question: "¿Qué erratas oficiales afectan a conjuros concretos de las vías de Core Exxet?"
    summary: "Destacan: Crear Fuego es de nivel 2; Drenar Vida (Nigromancia 12) y Destrucción de Matrices (Destrucción 22) son Pasivos; Escudo Magnético (Tierra 30) es Pasivo/Defensa; Desproteger (LA 50-60) es Automático; Confusión (Ilusión 36) pide RM 120; Resistencia (Tierra 56) añade +50 PV; Homúnculo (Creación 26) no puede tener el Don; Invisibilidad Ilusoria pide INT 12/15 en Avanzado/Arcano; Creación Menor tiene presencia máx. 30 en Arcano; y El Despertar afecta hasta nivel 15 en Arcano."
    sourceRef: "Complemento Web Vol. 2, pp. 1–2; Vol. 3, p. 2"
    sourceType: complemento
    impact: errata
  - id: faq-via-anadidos-inc
    question: "¿Qué significa 'añadido incrementado' en suplementos previos a Core Exxet?"
    summary: "Cada añadido incrementado equivale a reducir en 10 puntos de Zeón el coste del conjuro (sin importar el grado en el que se lance)."
    sourceRef: "Complemento Web Vol. 3, p. 4 (Aclaraciones Core Exxet)"
    sourceType: complemento
    impact: matiza
  - id: faq-via-elementales
    question: "¿Los conjuros que controlan elementales afectan también a cualquier Ser Entre Mundos parecido?"
    summary: "Por lo general solo afectan a elementales puros creados con las reglas de elemental (ej. titán o señor de las tinieblas); los seres entre mundos que no sean explícitamente elementales (cuasielementales) suelen ser inmunes a ese control."
    sourceRef: "Compilación de los Foros, p. 38 (Preguntas de Edge)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "118–119, 123"
    section: "Tablas 59 y 60"
  - book: Arcana Exxet
    pages: "030–057"
    section: "Capítulo IV: Sub-vías de Magia"
  - book: Complemento Web Vol. 2
    pages: "1–2"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
  - book: Compilación de los Foros
    pages: "38"
catalogRefs:
  - magic-vias
  - magic-table
status: revisado
lot: C
---

## Vías Mayores, Menores y opuestas

- **5 Vías Mayores** (`Luz`, `Oscuridad`, `Creación`, `Destrucción`, `Nigromancia`): dominan principios fundamentales y tienen **10 huecos de Libre Acceso** hasta nivel 100.
- **6 Vías Menores** (`Fuego`, `Agua`, `Tierra`, `Aire`, `Esencia`, `Ilusión` — también citada como *Mentira* en la tabla inicial): tienen **20 huecos de Libre Acceso** hasta nivel 100.
- **Regla de oposición:** estudiar una vía opuesta cuesta el **doble de NM**. **Nigromancia** se considera opuesta a las otras **10 vías** (y viceversa).
- **Conjuros de Libre Acceso (LA):** se eligen al desbloquear cada hueco respetando el nivel máximo del tramo (ej. el hueco de nivel 24 admite un conjuro LA de nivel 1–30) y sin violar las *vías cerradas* del conjuro.
- **Selección directa (*Tabla 60*):** permite comprar conjuros sueltos en lugar de subir una vía (muy útil para conjuros de [[alta-magia-rituales-y-grimorios|Libre Acceso de nivel 82–100]], que evitan el requisito de Gnosis de Alta Magia y Magia Divina).

:::author-faq{id="faq-via-esencia-errata"}:::
:::author-faq{id="faq-via-conjuros-erratas"}:::

## Sub-vías de Magia (*Arcana Exxet*, pp. 030–057)

Una **sub-vía** reúne **10 conjuros temáticos** en posiciones terminadas en **`4`** (`4, 14, 24, ..., 94`). Al elegir una sub-vía al desarrollar una vía compatible:
- En una **vía Mayor**, ocupa **los 10 espacios de Libre Acceso** de esa vía.
- En una **vía Menor**, ocupa solo los espacios acabados en **`4`**, dejando libres los 10 acabados en **`8`** para seguir eligiendo conjuros de Libre Acceso.
- **Irreversible:** una vez vinculada a una vía, no puede cambiarse más adelante. Cada sub-vía lista sus *Vínculos Cerrados* (vías a las que no puede unirse).

:::author-faq{id="faq-via-anadidos-inc"}:::
:::author-faq{id="faq-via-elementales"}:::

## Catálogo en vivo de vías, sub-vías y selección (`magic.json`)

*(Los 640 conjuros completos se consultan directamente en la pestaña **Magia / Grimorio** de la ficha o con `Ctrl+K` — aquí no se duplican.)*

:::catalog{type="magic-vias" title="Las 11 vías oficiales y sus opuestas" limit="15"}:::
:::catalog{type="magic-vias" filter="subvias" title="Las 14 sub-vías oficiales y sus vínculos cerrados" limit="20"}:::
:::catalog{type="magic-table" filter="costeConjuros" title="Tabla 60: Coste de selección directa de conjuros" limit="12"}:::

Ver también [[fundamentos-de-la-magia|Fundamentos de la Magia]], [[metamagia-y-esferas|Metamagia y Esferas]] y [[teoremas-magicos|Teoremas Mágicos]].
