---
slug: deteccion-y-ocultacion-del-ki
title: Detección y Ocultación del Ki (Recuadro VIII)
aliases: [Detección del Ki, Ocultación del Ki, Erudición Ki, Recuadro VIII, Alcance detección Ki, Ocultar aura Ki]
namespace: reglas
category: ki
bookTheme: dominus
priority: 87
tldr: "Detección del Ki (20 CM, media entre CM total y Advertir) localiza energías a través de muros sólidos salvo sellos energéticos (Recuadro VIII: de contacto hasta cientos de km en Zen). Ocultación del Ki (10 CM, media entre CM total y Ocultarse) resta -10 por cada punto de Ki acumulado y aporta la mitad de su valor contra detecciones mágicas o psíquicas."
tldrSteps:
  - "Calcular Detección del Ki = floor((CM total + Advertir) / 2) y consultar el alcance por dificultad en Recuadro VIII."
  - "Calcular Ocultación del Ki = floor((CM total + Ocultarse) / 2) - (10 × Ki acumulado)."
  - "En combate contra invisibles: éxito baja Ceguera absoluta a parcial y divide Flanco/Espalda; con Erudición +40 anula Ceguera y Flanco (Espalda -20)."
  - "Recordar que Detección del Ki NO localiza individuos en Forma Astral."
quickTable:
  caption: "Recuadro VIII: Alcance de Detección del Ki (Core Exxet p. 101)"
  headers: [Dificultad, Alcance, Dificultad, Alcance]
  rows:
    - ["Rutinario (20)", "Contacto físico", "Absurdo (180)", "50 m"]
    - ["Fácil (40)", "1 m", "Casi Imposible (240)", "100 m"]
    - ["Media (80)", "5 m", "Imposible (280)", "250 m"]
    - ["Difícil (120)", "10 m", "Inhumano (320)", "1 km (req. Inhum.)"]
    - ["Muy Difícil (140)", "20 m", "Zen (440)", "Cientos de km (req. Zen)"]
infobox:
  tipo: Habilidades sensoriales
  subsistema: Ki (Core + Dominus)
  libroPrincipal:
    book: Core Exxet
    pages: "101"
    section: "Detección del Ki, Erudición y Recuadro VIII"
  terminosClave: [Detección del Ki, Ocultación del Ki, Erudición, Recuadro VIII, Forma Astral]
  formulasRapidas:
    - etiqueta: Detección / Ocultación
      formula: "Det: (CM + Adv.)/2 | Ocult: (CM + Ocult.)/2 - 10 × Ki acum."
authorFaqs:
  - id: faq-detki-astral
    question: "¿Detección del Ki permite localizar a alguien en Forma Astral?"
    summary: "No. Al no existir cuerpo físico vinculado, Detección del Ki no detecta Forma Astral (se requieren detecciones mágicas o visiones especiales)."
    sourceRef: "Compilación de los Foros, p. 37 (Preguntas de Edge)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "101"
    section: "Detección del Ki, Erudición y Recuadro VIII"
  - book: Dominus Exxet
    pages: "009, 020"
    section: "Detecciones especiales en combate y penalizadores de Ocultación"
  - book: Compilación de los Foros
    pages: "37"
status: revisado
lot: R8
---

## Detección del Ki, Erudición y Ocultación

- **Detección del Ki (`20 CM`, req. *Control del Ki*):** atraviesa paredes y recintos cerrados, pero **no** barreras selladas con energía. Sin *Erudición*, solo avisa de la presencia de una fuente (sin forma, tamaño ni intensidad).
- **Erudición (`10 CM`, req. *Detección del Ki*):** permite distinguir la potencia, forma, concentración de Ki e identidad concreta de un aura conocida (y reduce drásticamente los penalizadores de combate; ver [[combate-en-oscuridad-y-detecciones|Combate en Oscuridad, Invisibilidad y Detecciones]]).
- **Ocultación del Ki (`10 CM`, req. *Uso de la energía necesaria*):** resta **`-10`** por cada punto de Ki acumulado (`-80` con *Cambio físico*; `-100` para camuflar copias de *Multiplicación de cuerpos*). Contra detecciones mágicas o psíquicas, suma la **mitad** de su valor.
- **No muertos y seres sin alma:** en lugar de calor espiritual, emiten un **intenso frío anímico** igualmente detectable (ver [[habilidades-del-ki|Habilidades del Ki]]).

:::author-faq{id="faq-detki-astral"}:::
