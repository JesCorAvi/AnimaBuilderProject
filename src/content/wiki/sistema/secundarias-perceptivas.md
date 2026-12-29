---
slug: secundarias-perceptivas
title: Secundarias Perceptivas
aliases: [Advertir, Buscar, Rastrear, Tabla 11, Modificadores a la percepción, Punto ciego]
namespace: reglas
category: sistema
bookTheme: core
priority: 89
tldr: "Perceptivas agrupa Advertir (PER, pasiva), Buscar (PER, activa) y Rastrear (PER). Advertir y Buscar comparten los modificadores de los 5 sentidos de la Tabla 11 (desde -80 por ruido estridente o -60 en oscuridad total hasta +40 por contraste o sabor conocido). Buscar reduce un nivel la dificultad para localizar trampas."
tldrSteps:
  - "Usar Advertir de forma pasiva (el DJ tira o solicita) y Buscar cuando el jugador declara una inspección concreta."
  - "Aplicar los modificadores sensoriales de la Tabla 11 (-20 a -40 adicional si está distraído)."
  - "Recordar que detectar a alguien oculto o disfrazado requiere +80 con Advertir o +20 con Buscar."
quickTable:
  caption: Modificadores clave de Percepción (Core Exxet Tabla 11)
  headers: [Sentido / situación, Modificador, Sentido / situación, Modificador]
  rows:
    - ["Parcialmente oscura", "-30", "Color contrasta / sabor conocido", "+40"]
    - ["Oscuridad completa", "-60", "Posición elevada / olor obvio", "+30"]
    - ["Ruido fondo / hablando / estridente", "-20 / -40 / -80", "Preparado", "+20"]
    - ["Lluvia", "-20", "Guantes (tacto) / paladar inactivo", "-40"]
    - ["Parcialmente visible / camuflado", "-30 c/u", "Distraído (fuera de tabla)", "-20 a -40"]
infobox:
  tipo: Habilidades secundarias
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "50–51"
    section: "Capítulo 4: Perceptivas (Tabla 11)"
  terminosClave: [Advertir, Buscar, Rastrear, Tabla 11, Privación sensorial]
  formulasRapidas:
    - etiqueta: Sentido perdido
      formula: "Advertir a la mitad (salvo si solo importa ese sentido)"
authorFaqs:
  - id: faq-per-sigilo-ciego
    question: "¿Qué bono a Advertir (o penalizador a Sigilo) aplicar si no hay punto ciego posible?"
    summary: "Como referencia del autor, en torno a +200 a Advertir (o -200 a Sigilo), ajustado al caso concreto."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: matiza
references:
  - book: Core Exxet
    pages: "50–51"
    section: "Perceptivas y Tabla 11"
  - book: Compilación de los Foros
    pages: "36"
status: revisado
lot: R2
---

## Las tres habilidades perceptivas

Todas dependen de `PER` y forman parte de [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]].

- **Advertir (`PER`, pasiva):** percepción general mediante los cinco sentidos (por defecto vista y oído). Si el personaje carece de uno de estos dos sentidos, reduce su habilidad **a la mitad** (salvo en pruebas dependientes de un único sentido). Un personaje distraído sufre además **`-20` a `-40`**.
- **Buscar (`PER`, activa):** inspección consciente y declarada (objetos escondidos, puertas secretas, un libro concreto). Puede descubrir algo distinto a lo buscado. Frente a [[tramperia-y-trampas|trampas]], **reduce un nivel de dificultad** respecto a *Advertir*. Frente a *Ocultarse* o *Disfraz* exige **`+20`** (en lugar de `+80` de *Advertir*; ver [[secundarias-de-subterfugio|Secundarias de Subterfugio]]).
- **Rastrear (`PER`):** seguir huellas y deducir número y antigüedad del grupo. Incluye también la **orientación** para no perderse y reconocer señales del entorno.

## Tabla 11 completa: modificadores a la percepción

| Sentido | Situación | Modificador |
| --- | --- | --- |
| **Vista** | Zona parcialmente oscura | `-30` |
| **Vista** | Oscuridad completa | `-60` |
| **Vista** | Lluvia | `-20` |
| **Vista** | Blanco solo visible en parte | `-30` |
| **Vista** | Blanco camuflado con el ambiente | `-30` |
| **Vista** | Color contrasta con el ambiente | `+40` |
| **Vista** | Personaje preparado | `+20` |
| **Vista** | Posición superior o elevada | `+30` |
| **Oído** | Ligero ruido de fondo | `-20` |
| **Oído** | Personas hablando | `-40` |
| **Oído** | Ruidos estridentes | `-80` |
| **Olfato** | Olor obvio | `+30` |
| **Olfato** | Varios olores presentes | `-30` |
| **Tacto** | Llevando guantes | `-40` |
| **Gusto** | Sabor conocido | `+40` |
| **Gusto** | Paladar inactivo | `-40` |

:::author-faq{id="faq-per-sigilo-ciego"}:::
