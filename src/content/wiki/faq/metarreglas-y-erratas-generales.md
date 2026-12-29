---
slug: metarreglas-y-erratas-generales
title: Metarreglas, Índice de Fuentes y Erratas Generales
aliases: [FAQ, FAQ Autor, Erratas, Fe de erratas, Metarreglas, Compilación de los Foros, El Círculo de Bardos, Complemento Web, Contradicciones, Regla del 10]
namespace: reglas
category: faq
bookTheme: core
priority: 98
tldr: "Este artículo sirve como índice maestro de las fuentes oficiales de aclaraciones integradas en la Wiki (Compilación de los Foros, El Círculo de Bardos y Complementos Web Vol. 1–3) y resume las metarreglas transversales que afectan a todos los subsistemas. Usa la faceta «FAQ Autor» en el índice o Ctrl+K para listar todos los artículos con aclaraciones integradas."
tldrSteps:
  - "Para dudas de un subsistema concreto, consultar directamente el bloque ⚠️ Aclaración del Autor dentro de su artículo."
  - "Para conflictos entre libros: Core Exxet manda en reglas base; las Fe de Erratas oficiales y las respuestas directas del autor corrigen erratas puntuales."
  - "En la Wiki, las 44+ entradas con FAQ integrada aparecen automáticamente bajo la faceta «FAQ Autor»."
quickTable:
  caption: "Jerarquía de fuentes oficiales y erratas transversales"
  headers: [Fuente oficial, Tipo, Ejemplos clave integrados]
  rows:
    - ["Core Exxet (pp. 7–8)", "Reglas base", "Tirada Abierta, Maestría, Resistencias (+0 para auto)"]
    - ["Complemento Web Vol. 1", "Suplemento", "Legislador, Eru Pelegrí, Las Cadenas, conjuros"]
    - ["Complemento Web Vol. 2", "Erratas Rev.", "Pifia, Cansancio, armas enormes, Telepatía/Balística"]
    - ["Complemento Web Vol. 3", "Erratas global", "Sin regla del 1 en 1d10; Armas Imp. (Ki+Inhum.); Némesis"]
    - ["Compilación de los Foros", "Q&As foros", "41 págs. de dudas Edge/EN (combate, magia, Ki, GN)"]
    - ["El Círculo de Bardos", "Q&As autor", "Respuestas fechadas 2005–2026 (reglas y lore Gaïa)"]
infobox:
  tipo: Índice de metarreglas
  subsistema: Transversal / FAQ Autor
  libroPrincipal:
    book: Complemento Web Vol. 3
    pages: "2–4"
    section: "Fe de Erratas y Aclaraciones Core Exxet"
  terminosClave: [FAQ Autor, Errata, Regla del 10, Resistencia, Combate de Masas, Combate Dramático]
  formulasRapidas:
    - etiqueta: Control de 1d10 (Fe de Erratas)
      formula: "1d10 + Característica  (10 → +12; NO existe regla del 1)"
    - etiqueta: Calidad de armas (Rotura)
      formula: "+2 Rotura por cada +5 Calidad (no +5)"
authorFaqs:
  - id: faq-meta-cambios-core
    question: "¿Qué cambios globales introdujo Core Exxet respecto al libro básico original?"
    summary: "Complemento Web Vol. 3 (p. 4) resume los cambios troncales: controles de 1d10 suman directamente al atributo y desaparece la regla del 1; se añaden tablas para habilidades secundarias; la calidad de armas suma +2 a Rotura en vez de +5; y la magia pasa de añadidos libres a 4 grados (Base, Intermedio, Avanzado, Arcano)."
    sourceRef: "Complemento Web Vol. 3, p. 4 (Aclaraciones de la edición Core Exxet)"
    sourceType: complemento
    impact: errata
  - id: faq-meta-resistencias-errata
    question: "¿Cuándo se supera automáticamente un control de Resistencia sin tirar dado?"
    summary: "La fe de erratas oficial (Vol. 3 p. 2) corrige Core Exxet p. 8: si tu Resistencia base iguala o supera la dificultad del control, se supera automáticamente sin exigir +20 por encima (salvo que la tabla de un libro antiguo mantenga esa redacción)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Core Exxet p. 8)"
    sourceType: complemento
    impact: errata
  - id: faq-meta-regla-10
    question: "¿Cómo funciona exactamente la Regla del 10 en 1d10?"
    summary: "Si obtienes un 10 natural en el d10 de un control de característica, en lugar de sumar 10 sumas 12 a tu característica (ej. DES 9 + 10 natural = 21, no 19)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Core Exxet p. 8)"
    sourceType: complemento
    impact: errata
  - id: faq-meta-incapaz-errar
    question: "¿Qué errata afecta a la ventaja Incapaz de Errar y a las secundarias en Core 2.0?"
    summary: "La fe de erratas descarta la regla de chequeos enfrentados de características en Incapaz de Errar (p. 292). Sobre la transición a futuras ediciones, el autor indica en El Círculo de Bardos que el esquema de subida de secundarias y Mejora Natural se concibe compatible."
    sourceRef: "Complemento Web Vol. 3, p. 2; El Círculo de Bardos, Parte II (2020)"
    sourceType: complemento
    impact: corrige
references:
  - book: Complemento Web Vol. 1
    pages: "002–017"
  - book: Complemento Web Vol. 2
    pages: "1–2"
  - book: Complemento Web Vol. 3
    pages: "2–5"
  - book: Compilación de los Foros
    pages: "1–41"
  - book: El Círculo de Bardos
    pages: "2005–2026"
  - book: Los que Caminaron con Nosotros
    pages: "180–183"
    section: "Capítulo 4: Combate Dramático y Combate de Masas"
status: revisado
lot: F
---

## Cómo se integran las aclaraciones del autor en esta Wiki

A diferencia de un anexo separado, todas las respuestas relevantes de **`Compilación de los Foros.pdf`**, **`El Círculo de Bardos.md`** y las fe de erratas de **`Complementos Web Vol. 1–3`** se encuentran incrustadas justo debajo de la regla que afectan en forma de bloque destacado (`Aclaración del Autor`).

- **Etiquetas de impacto:** *Aclara* (resuelve ambigüedad), *Matiza* (añade condición/excepción), *Corrige* (invalida una lectura extendida) y *Errata* (reemplaza texto o cifra impresa).
- **Precedencia de fuentes:** `Core Exxet` y sus subsistemas (`Dominus`, `Arcana`, `Prometheus`, `LQC`) → Fe de erratas de *Complementos Web Vol. 2–3* → Respuestas directas del autor (*Foros* y *El Círculo de Bardos*).

:::author-faq{id="faq-meta-cambios-core"}:::
:::author-faq{id="faq-meta-resistencias-errata"}:::
:::author-faq{id="faq-meta-regla-10"}:::
:::author-faq{id="faq-meta-incapaz-errar"}:::

## Sistemas alternativos y sub-índices de erratas

- **Fe de erratas por libro:** [[fe-de-erratas-core-exxet|Core Exxet y Edición Revisada]], [[fe-de-erratas-dominus-exxet|Dominus Exxet]] y [[fe-de-erratas-arcana-y-prometheus|Arcana, Prometheus y LQC]].
- **Índices de Q&As del autor:** [[compilacion-de-los-foros-reglas|Compilación de los Foros]] (incluye la contradicción de la p. 37) e [[indice-de-reglas-en-el-circulo-de-bardos|Índice de El Círculo de Bardos]].
- **Sistemas alternativos (*LQC*, pp. 180–183):** [[combate-dramatico|Combate Dramático]] y [[combate-de-masas|Combate de Masas]].

## Accesos rápidos por subsistema

[[creacion-de-personajes|Creación]] · [[labor-del-director-y-reglas-especiales|Dirección]] · [[ataque-y-defensa|Combate]] · [[fundamentos-de-la-magia|Magia]] · [[fundamentos-del-ki|Ki y Némesis]] · [[fundamentos-psiquicos|Psíquicos]] · [[fundamentos-de-artefactos|Artefactos]] · [[gnosis-y-natura|Gnosis y Bestiario]] · [[cosmologia-y-la-vigilia|Cosmología y Gaïa]].
