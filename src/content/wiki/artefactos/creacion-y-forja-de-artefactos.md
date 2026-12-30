---
slug: creacion-y-forja-de-artefactos
title: Creación y Forja de Artefactos
aliases: [Creación de artefactos, Contenedor, Presencia libre, Puntos de poder, PP de artefacto, Materia prima, Ritual de creación]
namespace: reglas
category: artefactos
bookTheme: core
priority: 97
tldr: "Crear un artefacto sigue cinco pasos (Prometheus Exxet pp. 010–017): elegir contenedor (Tabla 4), reunir Puntos de Poder (PP niveles 1–5), asignar poderes por Facetas (+10 PP/poder adicional), aplicar debilidades/cargas (en ficha dedicada) y superar el Ritual de Creación (Tablas 6–7)."
tldrSteps:
  - "Elegir contenedor (Tabla 4: poderes Nv 1–5 ocupan 10 / 15 / 25 / 60 / 100 de Presencia libre; +40 exclusivo, +20 afín)."
  - "Reunir materia prima para PP (Vidas, Gnosis, sacrificio de POD, Zeón ÷ 5 Extinguible, Objetos o Componentes únicos)."
  - "Asignar poderes por Facetas (+10 PP por poder adicional de la misma Faceta)."
  - "Superar el Ritual de Creación (Tablas 6–7); fallos en Fracasos, Debilidades y Cargas."
quickTable:
  caption: "Contenedor (Tabla 4) y Ritual de Creación (Tabla 6) — Prometheus Exxet pp. 010–016"
  headers: [Nv. Poder, Pres. req., Ocultismo, Runas, Alquimia, Animismo]
  rows:
    - ["Nivel 1", "10", "180", "120", "160", "140"]
    - ["Nivel 2", "15", "240", "160", "240", "240"]
    - ["Nivel 3", "25", "320", "240", "300", "320"]
    - ["Nivel 4", "60", "440", "320", "340", "380"]
    - ["Nivel 5", "100", "—", "—", "440", "—"]
infobox:
  tipo: Reglas de creación
  subsistema: Artefactos (Prometheus Exxet)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "010–016"
    section: "Capítulo II: Creación de Artefactos (Tablas 4–7)"
  terminosClave: [Contenedor, PP, Ritual de Creación, Materia Prima, Tabla 4, Tabla 6, Tabla 7]
  formulasRapidas:
    - etiqueta: Bajar nivel de PP
      formula: "1 nivel abajo = ×2 PP  (nunca hacia arriba)"
    - etiqueta: Sacrificio de POD (con Don)
      formula: "PP = floor5(Presencia PJ / Nivel del poder) por punto de POD"
    - etiqueta: Zeón en bruto
      formula: "PP Nv 1 = Zeón / 5  (siempre Extinguible)"
authorFaqs:
  - id: faq-cre-pollos-sacrificio
    question: "¿Se puede fabricar un artefacto sacrificando animales de granja o criaturas invocadas con magia?"
    summary: "No. En Compilación de los Foros (p. 38) el autor rechaza obtener PP con pollos o quimeras creadas mágicamente; además Prometheus p. 011 precisa que las criaturas cuya alma fue creada por magia solo generan PP de Nivel 1 sea cual sea su Gnosis."
    sourceRef: "Compilación de los Foros, p. 38; Prometheus Exxet, p. 011"
    sourceType: foros
    impact: aclara
  - id: faq-cre-orden-magus
    question: "¿Qué materia prima emplea la Orden de Magus para producir objetos en serie?"
    summary: "Zeón en bruto: por eso casi toda su producción masiva consiste en componentes menores y «piedras de maná» de un solo uso o extinguibles."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-cre-armas-imp-forja
    question: "¿Qué habilidades secundarias exige forjar un Arma Imposible?"
    summary: "Cada Arma Imposible tiene alguna habilidad secundaria adicional específica asociada (o sustituible como refuerzo narrativo), aunque el autor recuerda que no existe una tabla fija única."
    sourceRef: "El Círculo de Bardos, 2019 (Dificultad forja Armas Imposibles)"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-cre-tecnica-prometheus-calidad
    question: "¿Qué errata afecta al bono de Entereza por +5 de calidad en armas?"
    summary: "Aunque en las fichas de ejemplo de Prometheus Exxet algunas armas parecen sumar solo +5, el autor confirma que el valor correcto de Core Exxet es +10 a la Entereza por cada +5 de calidad en armas (+5 en armaduras)."
    sourceRef: "El Círculo de Bardos, 2020 (duda Core vs Prometheus)"
    sourceType: circulo_bardos
    impact: errata
references:
  - book: Prometheus Exxet
    pages: "010–016"
    section: "Cap. II: Contenedor, Materia Prima y Ritual (Tablas 4–7)"
  - book: Compilación de los Foros
    pages: "38"
  - book: El Círculo de Bardos
    pages: "2019; Parte II (2020)"
status: revisado
lot: F1
---

## Contenedor, Presencia y Puntos de Poder (pp. 010–014)

- **Contenedor:** determina cuánta **Presencia base** está disponible (*Tabla 4*). Un objeto creado expresamente para contener magia gana **`+40` Presencia virtual**, y usar un contenedor afín (*p. 012*, p. ej. anillo para conjuros innatos o báculo para PM) suma **`+20`**. La **Presencia final** suma los costes de Presencia de todos los poderes, pero para [[convocacion-y-pactos|atar criaturas]] sigue contando la Presencia **base**.
- **Materia prima (`PP Nv 1–5`):**
  - **Vidas (`p. 011`):** `2 × Presencia`. Nivel 1 base, `+1` nivel cada `5` de Gnosis sobre Natura (o sobre `15` en seres espirituales/entre mundos). Sacrificio **voluntario**: `+1` nivel adicional. El artífice que se sacrifica muere justo al concluir el ritual.
  - **Poder (`p. 013`, solo con El Don):** `⌊Presencia ÷ Nivel⌋` (múltiplos de `5` hacia abajo) por punto de `POD` sacrificado. Mínimo `POD` natural (*Tabla 5*): Nv 1 **`6+`**, Nv 2 **`8+`**, Nv 3 **`10+`**, Nv 4 **`14+`**, Nv 5 **`16+`**.
  - **Zeón (`p. 013`):** `Zeón ÷ 5` en PP **Nv 1**, siempre *Extinguible*.
  - **Objetos de poder (`p. 013`):** dan **`½ PP`** del poder de mayor nivel o **todos los PP un nivel por debajo**. Hasta Nv 2 se desmantelan; Nv 3+ se engarzan físicamente.
  - **Componentes únicos (`p. 014`):** ver [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]].

:::author-faq{id="faq-cre-pollos-sacrificio"}:::
:::author-faq{id="faq-cre-orden-magus"}:::
:::author-faq{id="faq-cre-armas-imp-forja"}:::

## Ritual de Creación (Tablas 6 y 7, pp. 015–016)

Toma la dificultad base del **poder de nivel más alto** (*Tabla 6*) y aplica *Tabla 7*:
- **Tiempo:** `1 min -120`, `1 h -80`, `varias h -60`, `1 día -40`, `1 sem. +0`, `1 mes +20`, `6 meses +40`, `1 año +80`, `1 década +120`.
- **Poderes adicionales:** `-10 / -20 / -30 / -40 / -50` por cada poder extra de Nv `1 / 2 / 3 / 4 / 5`.
- **Equipamiento y ayuda:** sin equipo `-80`, básico `0`, intermedio `+20`, avanzado `+40`, superior `+80`; asistencia `+20`, experta `+40`, consorcio `+80`.

:::author-faq{id="faq-cre-tecnica-prometheus-calidad"}:::

## Fichas dedicadas (especialidades, fallos y Facetas PP)

- **Especialidades:** [[runas-tatuajes-y-animismo|Runas, Tatuajes y Animismo]] · [[alquimia-pocimas-y-consumibles|Alquimia y Pócimas]].
- **Fallos y debilidades:** [[fracasos-debilidades-y-cargas|Fracasos, Debilidades y Cargas]] (*Tablas 8–10*) · [[objetos-malditos-y-lazos-animicos|Objetos Malditos y Lazos Anímicos]].
- **Catálogos de Facetas PP:** [[facetas-ofensivas-y-defensivas|Calidad, Ofensiva y Defensiva]] · [[facetas-magicas-psiquicas-y-de-conjuracion|Protección, Magia, Psíquicos y Conjuración]] · [[facetas-de-mejora-y-domine|Mejoras y Domine]] · [[faceta-esoterica-ego-y-portales|Esotérica, Ego y Portales]] · [[protesis-sobrenaturales|Prótesis Sobrenaturales]].

Ver también [[fundamentos-de-artefactos|Fundamentos de Artefactos]] y [[armas-escudos-y-rotura|Armas, Escudos y Rotura]].
