---
slug: fundamentos-psiquicos
title: Fundamentos de los Poderes Psíquicos
aliases: [Psíquicos, Mentalismo, Mentalista, CV, CVs, Capacidad Psíquica, Potencial Psíquico, Matriz, Matrices psíquicas, Poderes matriciales, Afinidad psíquica, Fortalecer poder, Concentración, Recuperación de CVs]
namespace: reglas
category: psiquicos
bookTheme: psychic
priority: 99
tldr: "Los poderes psíquicos alteran la realidad generando matrices con la Voluntad (sin límite de usos diarios ni Zeón). Tu Potencial Psíquico base sale de VOL (Tabla 68) y se suma a 1d100 para alcanzar la dificultad de cada poder; los CV compran afinidades, poderes, potencial, fortalezas e innatos, o se gastan temporalmente (recuperan 1 CV/hora)."
tldrSteps:
  - "Comprobar acceso psíquico (ventaja o categoría) y consultar el Potencial Psíquico base por VOL (Tabla 68)."
  - "Invertir CV permanentes (Recuadro XII): 1 CV afinidad a disciplina, 1 CV dominar poder (secuencial Nv 1→2→3), Potencial (Tabla 70), Fortalecer (+10/CV, máx. +100) o Innato (2 CV)."
  - "Reservar CV libres para usos temporales (se recuperan a 1 CV/hora): +10 PP/CV, +20 Potencial/CV, evitar fatiga, acceso temporal o potenciar un innato (+20/CV)."
  - "En partida, usar Concentración (Tabla 69) como acción activa completa si necesitas +10 a +50 al Potencial."
quickTable:
  caption: "Potencial base por VOL (Tabla 68), Concentración (Tabla 69) y usos de CV (Recuadro XII)"
  headers: [VOL / Esfuerzo, Bono Potencial, CV libres (1/hora), Efecto temporal]
  rows:
    - ["VOL 4− / 5 / 6 / 7", "+0 / +10 / +20 / +30", "1 CV → PP (máx. 5)", "+10 Proyección Psíquica"]
    - ["VOL 8 / 9 / 10 / 11", "+40 / +50 / +60 / +70", "1 CV → Pot. (máx. 5)", "+20 Potencial Psíquico"]
    - ["VOL 12 / 13 / 14", "+80 / +90 / +100", "1 CV → Sin fatiga", "Anula pérdida de Cansancio"]
    - ["VOL 15 / 16 / 17", "+120 / +140 / +160", "1 CV → Acceso temp.", "1 poder afín (no innato)"]
    - ["VOL 18 / 19 / 20", "+180 / +200 / +220", "1 CV → Innato (máx. 5)", "+20 Pot. (retenido)"]
    - ["Concentración 1 as. / 1 min / 1 h", "+10 / +40 / +50", "3 as. / 5 as.", "+20 / +30 Potencial"]
infobox:
  tipo: Subsistema sobrenatural
  subsistema: Poderes Psíquicos (Core)
  libroPrincipal:
    book: Core Exxet
    pages: "210–213"
    section: "Capítulo XIII: Las Disciplinas Psíquicas (Tablas 68–70 y Recuadro XII)"
  terminosClave: [CV, Potencial Psíquico, Matriz, Afinidad, Concentración, Voluntad]
  formulasRapidas:
    - etiqueta: Cálculo de Potencial
      formula: "1d100 + Potencial Psíquico (≥ dificultad del poder)"
    - etiqueta: Fortalecer un poder concreto
      formula: "+10 Potencial por CV (máx. 10 CV = +100)"
    - etiqueta: Recuperación CV libres
      formula: "1 CV / hora (10 / 5 / 1 min con ventaja)"
authorFaqs:
  - id: faq-psi-ver-matriz-despertar
    question: "¿Se puede detectar con Ver lo Sobrenatural a un personaje con potencial latente antes de despertar sus poderes?"
    summary: "No. Antes de que el personaje despierte sus poderes psíquicos, no genera matriz detectable por Ver lo Sobrenatural."
    sourceRef: "El Círculo de Bardos, 13/12/2006"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-psi-elim-cansancio-natural
    question: "¿Sirve el poder Eliminación de Cansancio para recuperar el cansancio de Acceso poder psíquico natural?"
    summary: "No. El autor descarta usar Eliminación de Cansancio para anular el coste de repetir Acceso poder psíquico natural más de una vez por minuto y generar cansancio infinito."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-psi-prometheus-potencial
    question: "¿Cuál es el coste real en PP del poder de Prometheus Exxet para +30 al Potencial Psíquico?"
    summary: "El coste impreso de 50 PP de Nivel 2 es una errata (duplicaba el de +20): el coste oficial correcto para +30 al Potencial Psíquico en un artefacto es 150 PP de Nivel 2."
    sourceRef: "Compilación de los Foros, p. 36 (Prometheus)"
    sourceType: foros
    impact: errata
references:
  - book: Core Exxet
    pages: "21–22, 210–213"
    section: "Ventajas para psíquicos y Cap. XIII (Tablas 68–70, Recuadro XII)"
  - book: Compilación de los Foros
    pages: "36"
  - book: El Círculo de Bardos
    pages: "13/12/2006; Parte II (2020)"
catalogRefs:
  - psychic-table
status: revisado
lot: E
---

## Las matrices psíquicas y el cálculo de potencial

A diferencia de la [[fundamentos-de-la-magia|magia]] o el [[fundamentos-del-ki|Ki]], los poderes psíquicos **no gastan Zeón ni tienen límite de usos diarios**: nacen de la **Voluntad (`VOL`)**, que proyecta energía mental (**matriz**). En partida, cada uso sigue el *cálculo de potencial*: `1d100 + Potencial Psíquico` (admite [[pifias-y-tiradas-abiertas|tiradas abiertas y pifias]]). Si igualas o superas la dificultad mínima, el poder funciona con los efectos del tramo alcanzado (ver [[habilidades-secundarias-y-dificultades|escala de dificultades `20–440`]]).

- **Requisito previo:** todo personaje empieza en nivel 1 con **`1 CV`**, pero necesita una categoría con acceso o ventaja de acceso psíquico (ver [[ventajas-desventajas-y-legados|Ventajas y PC]] y [[categorias-y-arquetipos|Categorías]]).
- **Orden de aprendizaje en cada disciplina:** debes invertir `1 CV` en **afinidad** a esa [[disciplinas-y-patrones-mentales|disciplina]], y después `1 CV` por poder respetando la cadena (un poder de **Nv 2** exige dominar uno de **Nv 1** de esa misma disciplina; uno de **Nv 3**, uno de **Nv 2**).
- **Sin tope de afinidades ni poderes:** puedes abrir tantas disciplinas y aprender tantos poderes como CV consigas.

:::author-faq{id="faq-psi-ver-matriz-despertar"}:::

## Usos permanentes vs. libres de los CV (*Recuadro XII*)

- **Permanentes (no se recuperan):** *Afinidad a una disciplina* (`1 CV`), *Dominar un poder* (`1 CV`), *Incrementar Potencial Psíquico* (coste escalonado en *Tabla 70*: `1, 3, 6, 10... 55 CV` totales para `+10` a `+100`), *Fortalecer un poder concreto* (`+10/CV`, máx. `10 CV = +100`) y *Adquirir un innato* (`2 CV`; ver [[mantenimiento-y-poderes-innatos|Mantenimiento y Poderes Innatos]]).
- **Libres (temporales, `1 CV / hora`):** *Mejorar [[uso-y-proyeccion-psiquica|Proyección Psíquica]]* (`+10/CV`, máx. `5 CV = +50`), *Mejorar Potencial* (`+20/CV`, máx. `5 CV = +100`), *Eliminar fatiga* (`1 CV` declarado antes de tirar anula la pérdida de [[cansancio-y-recuperacion|Cansancio]] de ese uso), *Acceso temporal* (`1 CV` permite usar un poder no dominado de una disciplina afín, sin poder mantenerlo innato) e *Incrementar un innato* (`+20/CV` retenido mientras dure).

## Concentración y ventajas psíquicas (*Core*, pp. 21–22 y 211)

**Concentrarse** exige una **acción activa completa**: si realizas otra acción o recibes daño, pierdes todo el bono acumulado (*Tabla 69*: `1 asalto +10`, `3 asaltos +20`, `5 asaltos +30`, `1 minuto +40`, `1 hora +50`). Las ventajas psíquicas refinan estas bases: **Calibre** (`1 PC`, `+20/CV` en PP), **Concentración extrema** (`2 PC`, dobla bono), **Concentración pasiva** (`2 PC`, permite concentrarse actuando), **Mantenimiento añadido** (`2 PC`, `+1` grado en innatos), **Resistencia a la fatiga psíquica** (`2 PC`, sin pérdida de Cansancio hasta Nv 2), **Recuperación de CVs** (`1/2/3 PC`: `1 CV` cada `10/5/1 min`) y **Desequilibrio psíquico** (`2 PC`, `+1` grado en una disciplina).

:::author-faq{id="faq-psi-elim-cansancio-natural"}:::
:::author-faq{id="faq-psi-prometheus-potencial"}:::

## Tablas numéricas en vivo (`psychic.json`)

:::catalog{type="psychic-table" filter="vol" title="Tabla 68 — Potencial Psíquico base por Voluntad" limit="20"}:::
:::catalog{type="psychic-table" filter="cv" title="Tabla 70 — CV totales para incrementar Potencial Psíquico" limit="12"}:::

Consulta también [[uso-y-proyeccion-psiquica|Uso y Proyección Psíquica]], [[mantenimiento-y-poderes-innatos|Mantenimiento y Poderes Innatos]] y [[disciplinas-y-patrones-mentales|Disciplinas y Patrones Mentales]].
