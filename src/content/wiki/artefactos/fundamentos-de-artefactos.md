---
slug: fundamentos-de-artefactos
title: Fundamentos de Artefactos Sobrenaturales
aliases: [Artefacto, Artefactos, Objeto mágico, Objetos mágicos, Prometheus, Prometheum, Ventaja Artefacto, Niveles de artefacto, Objeto vinculado, Armas elementales, Fábula, Análisis sobrenatural, Noción de uso, Afinidad de uso, Capas de armadura]
namespace: reglas
category: artefactos
bookTheme: core
priority: 99
tldr: "Tol Rauko clasifica los artefactos en 5 niveles de poder (y Nivel+, cerca del grado superior). Casi todo el mundo puede usar poderes innatos sin saberlo, pero los poderes de Protocolo/Ritual exigen conocer la fórmula y los de Noción de Uso requieren tiempo según Afinidad (POD + Análisis Sobrenatural) y Complejidad (1–5, reducida por Fábula)."
tldrSteps:
  - "En creación de personaje, la ventaja Artefacto (Tabla 1) cruza nivel de PJ y PC (1–3 PC). Vincularlo a un solo dueño añade +1 ajuste de nivel."
  - "Identificar un objeto mediante dos controles opcionales: Fábula (Ocultismo: historia, Rituales y -1/-2 Complejidad) y Análisis Sobrenatural (Valoración Mágica: +1/+2/+4 Afinidad)."
  - "Consultar Tabla 3 (Noción de Uso) para calcular cuánto se tarda en dominar cada poder activo complejo."
  - "Respetar topes generales: máx. 3 capas de armadura activas, curación de objetos POD/4 usos al día (redondeo arriba) y límite de calidad en armas elementales (Tabla 2)."
quickTable:
  caption: "Ventaja Artefacto (Tabla 1) y Armas Elementales (Tabla 2) — Prometheus Exxet pp. 006–007"
  headers: [Nivel PJ, 1 / 2 / 3 PC, Intensidades elem., Daño / Calidad mín.]
  rows:
    - ["0 – 3", "1+ / 2 / 2+", "1 – 4", "+5 / +0"]
    - ["4 – 6", "2 / 2+ / 3", "5 – 8", "+10 / +0"]
    - ["6 – 9", "2+ / 3 / 3+", "9 – 15", "+20 / +5"]
    - ["10 – 12", "3 / 3+ / 4", "16 – 25", "+30 / +10"]
    - ["13+", "3+ / 4 / 4+", "26 – 40 / 40+", "+40 (+15) / +50 (+20)"]
infobox:
  tipo: Subsistema de objetos
  subsistema: Artefactos (Prometheus Exxet)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "004–009, 034"
    section: "Capítulo I: Los Artefactos Sobrenaturales (Tablas 1–3)"
  terminosClave: [Niveles 1–5+, Fábula, Análisis Sobrenatural, Noción de Uso, Afinidad de Uso, Infección]
  formulasRapidas:
    - etiqueta: Curación diaria por objetos
      formula: "ceil(POD / 4) usos al día (por artefacto o categoría)"
    - etiqueta: Infección sobrenatural
      formula: "Suma Presencias > 10× Presencia PJ (Interferencia) / 20× (Infección)"
authorFaqs:
  - id: faq-art-elem-portador
    question: "¿Un arma elemental daña también a su propio portador?"
    summary: "Por regla general depende de la naturaleza del arma: si es un filo imbuido de fuego se diseña para no herir al portador; en cambio, empuñar una llama solidificada pura o superar la calidad soportada en la Tabla 2 sí puede afectarlo."
    sourceRef: "El Círculo de Bardos, 01/11/2026"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-art-no-apilar-calidad
    question: "¿El poder Calidad sobrenatural se suma a la Calidad de forja de un arma o armadura?"
    summary: "No. En armas, armaduras y objetos generales de Prometheus Exxet, si el objeto ya poseía un bono por forja, conserva únicamente el más elevado de los dos (no se apilan)."
    sourceRef: "Prometheus Exxet, pp. 018, 022 (Facetas Calidad y Defensiva)"
    sourceType: complemento
    impact: aclara
  - id: faq-art-calidad-escudo-esq
    question: "¿El bono de calidad de un escudo se suma completo a la Esquiva?"
    summary: "Siempre se suma a la mitad."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-art-nivel5-actualidad
    question: "¿Sigue siendo posible fabricar artefactos de Nivel 5 en la Gaïa actual?"
    summary: "Sí. El límite no es el Ocultismo sino reunir la materia prima excepcional necesaria para sostener un objeto de ese calibre."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Prometheus Exxet
    pages: "004–009, 018, 022, 034"
    section: "Cap. I (Tablas 1–3), Facetas y Niveles Sobrenaturales"
  - book: Arcana Exxet
    pages: "120"
    section: "Infección sobrenatural (Tabla 16)"
  - book: El Círculo de Bardos
    pages: "Parte II (2020); 01/11/2026"
status: revisado
lot: E
---

## Origen y niveles de poder (Prometheus, pp. 004–006 y 034)

En Gaïa, nueve de cada diez artefactos tienen más de siete siglos (anteriores a la Máquina de Rah) y Tol Rauko custodia cerca de la mitad; solo la Orden de Magus y Sol Negro producen objetos de forma organizada. Nacen por tres vías: **Magia pura** (Zeón en bruto, perecedero), **Artefactos elaborados** (runas, alquimia, animismo, ocultismo) y **Creación fortuita** (exclusiva del DJ).

Tol Rauko los divide en cinco niveles (**`+`** indica que roza el grado superior): **Nv 1** (menores o curiosidad), **Nv 2** (comunes en partida: armas encantadas, conjuros básicos), **Nv 3** (armas de leyenda muy peligrosas), **Nv 4** (escala casi divina) y **Nv 5** (teóricos, capaces de amenazar al mundo).

- **Ventaja Artefacto (*Tabla 1*):** con `alto nivel sobrenatural`, el personaje cuenta como `+3` niveles. **Objeto vinculado** (no se pierde, acude al llamarlo): suma **`+1` ajuste de nivel** como un Legado (solo al comprarlo con PC, ver [[ventajas-desventajas-y-legados|Ventajas y PC]]).
- **Límites generales:** los topes de `Armas Elementales` (*Tabla 2*), curación diaria **`⌈POD/4⌉`** y máximo **`3` capas de armadura** se detallan en [[objetos-curativos-y-capas-de-armadura|Armas Elementales, Curativos y Capas de Armadura]]. El exceso de artefactos provoca *Infección Sobrenatural* (ver [[ambientes-sobrenaturales-e-infeccion|Ambientes Sobrenaturales e Infección]]).

:::author-faq{id="faq-art-elem-portador"}:::
:::author-faq{id="faq-art-no-apilar-calidad"}:::
:::author-faq{id="faq-art-calidad-escudo-esq"}:::

## Mapa de reglas de artefactos

- **Identificación y uso:** [[fabula-analisis-y-nocion-de-uso|Fábula, Análisis Sobrenatural y Noción de Uso]] (*Tabla 3*, *Afinidad de Uso* y *Rituales*).
- **Fabricación y fallos:** [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]], [[fracasos-debilidades-y-cargas|Fracasos, Debilidades y Cargas]] (*Tablas 8–10*), [[runas-tatuajes-y-animismo|Runas, Tatuajes y Animismo]] y [[alquimia-pocimas-y-consumibles|Alquimia y Pócimas]].
- **Catálogo de poderes (PP):** [[facetas-ofensivas-y-defensivas|Calidad, Ofensiva y Defensiva]], [[facetas-magicas-psiquicas-y-de-conjuracion|Protección, Magia, Psíquicos y Conjuración]], [[facetas-de-mejora-y-domine|Mejoras y Domine]], [[faceta-esoterica-ego-y-portales|Esotérica, Ego y Portales]] y [[protesis-sobrenaturales|Prótesis Sobrenaturales]] (*Tabla 11*).
- **Mercado, maldiciones y especiales:** [[objetos-malditos-y-lazos-animicos|Objetos Malditos]], [[precios-de-sol-negro-y-costes-de-poderes|Precios de Sol Negro]], [[tecnomagia-logias-y-jurgand|Tecnomagia, Logias y Jürgand]], [[objetos-de-complemento-web-1|Objetos CW1]] y [[reliquias-maldiciones-y-complementos|Reliquias y Maldiciones]].

:::author-faq{id="faq-art-nivel5-actualidad"}:::

Ver también [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]] y [[combate-con-artefactos-y-tecnomagia|Combate con Artefactos y Tecnomagia]].
