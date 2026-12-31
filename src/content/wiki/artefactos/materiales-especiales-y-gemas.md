---
slug: materiales-especiales-y-gemas
title: Materiales Especiales, Gemas y Componentes
aliases: [Materiales, Materiales especiales, Acero negro, Acero blanco, Acero blanco de Shivath, Elektra, Iluminati, Madera de Ghestal, Malebolgia, Metal estelar, Polvo de hada, Sangre de paloma, Corazón de dragón, Mandrágora, Semilla de Ramalen, Calidad magistral, Obra única, Contenedores]
namespace: reglas
category: artefactos
bookTheme: core
priority: 94
tldr: "Core Exxet (Recuadro IV, p. 057) define 12 materiales de forja que modifican la dificultad y fijan la calidad máxima (+0 a +15). Prometheus Exxet añade el bono de Presencia de materiales y calidad para contenedores no marciales (p. 012), además de 10 Componentes Únicos de Gaïa que aportan PP directos (p. 014)."
tldrSteps:
  - "Para armas o armaduras: elegir material en Recuadro IV (ajusta dificultad de Forja y pone tope de calidad +0, +5, +10 o +15)."
  - "Para contenedores no marciales (anillos, báculos, gemas): sumar Presencia base + bono de material + bono de calidad (p. 012)."
  - "Opcional: incrustar o consumir un Componente Único de Gaïa (p. 014) para aportar PP de Nivel 1–4."
quickTable:
  caption: "Los 12 materiales de forja (Core Exxet p. 057) y Presencia de contenedores (Prometheus p. 012)"
  headers: [Material, Dif. Forja, Calidad máx., Disp. / Presencia cont.]
  rows:
    - ["Piedra / Hueso", "-80 / -60", "+0", "Común / +0"]
    - ["Bronce / Hierro", "-20 / +10", "+0", "Común / +0"]
    - ["Acero / Acero Negro", "-20 / +20", "+5", "Común / B (+5 Pres.)"]
    - ["Iluminati", "+80", "+5", "NA / +15 Pres."]
    - ["Acero Blanco (Shivath)", "-40", "+10", "B / +10 Pres."]
    - ["Elektra / Madera Ghestal", "+20 / -40*", "+10", "A / NA (+20 Pres.)"]
    - ["Malebolgia / Metal Estelar", "+20 / +80", "+15", "NA (+50 Pres. / 100 PP Nv 1–3)"]
    - ["Diamante / Perla Negra", "Orfebrería", "—", "Pres. +10 / +30"]
infobox:
  tipo: Referencia de materiales
  subsistema: Forja y Artefactos
  libroPrincipal:
    book: Core Exxet
    pages: "057"
    section: "Recuadro IV: Lista de Materiales"
  terminosClave: [Acero Negro, Acero Blanco, Elektra, Malebolgia, Metal Estelar, Componentes Únicos]
  formulasRapidas:
    - etiqueta: Presencia objeto no marcial
      formula: "Pres. base + Bono Material + Bono Calidad (-10 pésima / +50 +5 / +100 +10)"
authorFaqs:
  - id: faq-mat-acero-blanco-elektra
    question: "¿El Acero Blanco se extrae directamente de las minas y el Elektra es una simple fundición homogénea?"
    summary: "No exactamente: el autor matiza que en Shivat se extrae el mineral refinado para producir el Acero Blanco, mientras que el Elektra es una aleación compleja y laminada entre Acero Negro y Acero Blanco guardada en secreto."
    sourceRef: "El Círculo de Bardos, 04/09/2026"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-mat-no-metales
    question: "¿Existen tablas oficiales extendidas de materiales no metálicos (gemas, pieles, maderas) para otras habilidades de creación?"
    summary: "El autor reconoce que esa área quedó poco desarrollada en los libros oficiales y deja en manos del DJ adaptar dificultades similares usando los materiales de Core Exxet p. 057 y los precios de p. 070."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-mat-aquarius-guardarropa
    question: "¿Si combinas el Arma Imposible Aquarius con el conjuro Guardarropa, qué calidad máxima alcanza?"
    summary: "Sí es combinable, hasta calidad +15."
    sourceRef: "El Círculo de Bardos, 2019 (antes de Animaladas)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "057, 070"
    section: "Recuadro IV: Materiales y Tabla de Gemas"
  - book: Prometheus Exxet
    pages: "012, 014"
    section: "Calidad, Materiales, Contenedores y Componentes Únicos en Gaïa"
  - book: El Círculo de Bardos
    pages: "2019; Parte II (2020); 04/09/2026"
status: revisado
lot: E
---

## Materiales y límites de calidad (Core, p. 057)

Por alta que sea la tirada de **Forja**, ningún arma o armadura supera la **calidad máxima** de su material (ver bonos por `+5` en [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]). *[[los-illuminati|Madera de Ghestal]]* exige especialización [[cultura-dukzarist|Duk'zarist]] (`-40` → `+40` a costa de no poder trabajar otros materiales). Para contenedores no marciales (*Prometheus*, p. 012), la **calidad** suma **`-10`** (pésima), **`+0`** (normal), **`+50`** (magistral `+5`) o **`+100`** (obra única `+10`).

:::author-faq{id="faq-mat-acero-blanco-elektra"}:::
:::author-faq{id="faq-mat-no-metales"}:::
:::author-faq{id="faq-mat-aquarius-guardarropa"}:::

## Componentes Únicos en Gaïa (Prometheus, p. 014)

| Componente | Aporte en PP | Restricción / nota |
| --- | --- | --- |
| **Polvo de hada** | 50 g: `50 Nv 2`; 100 g: `100 Nv 2`; 250 g: `20 Nv 3`; 1 kg+: `50 Nv 3` | Vital para las hadas |
| **Sangre de paloma** (gema) | Pequeña: `100 Nv 2`; Grande: `250 Nv 2` | Debe engarzarse visible |
| **Lágrimas de banshee** | Lamento menor: `20 Nv 3`; Mayor: `60 Nv 3` | Metal plateado |
| **Mandrágora** | `100 Nv 1` | Sin importar cantidad |
| **Metal estelar** | Adornos: `100 Nv 1`; Mitad: `100 Nv 2`; Completo: `100 Nv 3` | También permite calidad `+15` |
| **Corazón de dragón** | Cría `50 Nv 3`; Adulto `100 Nv 3`; Antiguo `20 Nv 4`; Ancestral `50 Nv 4` | Según edad |
| **Semilla de Ramalen** | Fragmento: `100 Nv 2`; Completa: `50 Nv 3` | **Solo poderes de fuego** |
| **Cuerno de Oni** | Menor 1/2: `50/100 Nv 2`; Mayor 1/2: `50/100 Nv 3` | Del mismo Oni para pareja |
| **Elementos de pureza** | `50 Nv 3` | **Solo ese elemento** |
| **Sangre de emperador antiguo** | `<0,5 L`: `50 Nv 2`; ~½: `250 Nv 2`; toda: `150 Nv 3` | En metal o cristal |

Consulta los precios de gemas mundanas en [[raices-culturales-y-economia|Raíces Culturales y Economía]] y el proceso de fabricación en [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]].
