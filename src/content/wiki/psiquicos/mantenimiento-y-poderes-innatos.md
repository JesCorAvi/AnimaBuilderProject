---
slug: mantenimiento-y-poderes-innatos
title: Mantenimiento y Poderes Innatos Psíquicos
aliases: [Poder innato, Poderes innatos, Mantenimiento psíquico, Innato psíquico, Incrementar innato, Ranura innata, Acceso temporal psíquico]
namespace: reglas
category: psiquicos
bookTheme: psychic
priority: 95
tldr: "Un espacio de poder innato cuesta 2 CV permanentes, no queda atado a un poder fijo y mantiene un poder activo de forma pasiva (incluso durmiendo o inconsciente) en la dificultad natural de tu Potencial Psíquico sin dado ni bonos externos —o en la dificultad mínima del poder si esta es mayor. Puedes retener hasta 5 CV libres (+20/CV) para subir esa dificultad mantenida."
tldrSteps:
  - "Gastar 2 CV permanentes para abrir una ranura de innato (puedes comprar varias)."
  - "Activar primero un poder mantenible con éxito (nunca por Acceso Temporal) y declarar que pasa a innato."
  - "A partir del siguiente asalto, permanece activo sin tirar en la dificultad de tu Potencial base (o la mínima del poder si es mayor)."
  - "Opcional: al activarlo, retener de 1 a 5 CV libres (+20/CV al Potencial de mantenimiento); esos CV no se recuperan hasta soltar el poder."
quickTable:
  caption: "Regla rápida de poderes innatos psíquicos (Core Exxet p. 212–213)"
  headers: [Concepto, Coste / Límite, Dificultad mantenida, Recuperación CV]
  rows:
    - ["Adquirir 1 innato", "2 CV permanentes", "Potencial base sin dado", "Permanente"]
    - ["Ranura libre", "No ligada a 1 poder", "Puedes cambiar de poder", "N/A"]
    - ["Poder con mín. > Pot.", "Permitido", "Dificultad mínima del poder", "N/A"]
    - ["Incrementar innato", "1–5 CV libres (+20/CV)", "Pot. base + (20 × CV)", "Tras cesar (1 CV/h)"]
    - ["Acceso temporal", "1 CV libre", "No se puede mantener", "1 CV/h"]
    - ["Cansancio ≤ 0 (shock)", "Automático", "Se apagan todos los innatos", "—"]
infobox:
  tipo: Regla de persistencia
  subsistema: Poderes Psíquicos (Core)
  libroPrincipal:
    book: Core Exxet
    pages: "212–213"
    section: "Adquirir un innato e Incrementar un innato"
  terminosClave: [Innato, Mantenimiento, CV retenidos, Acceso temporal, Potencial base]
  formulasRapidas:
    - etiqueta: Dificultad mantenida incrementada
      formula: "Potencial base + (20 * CV libres retenidos)  [máx. 5 CV = +100]"
    - etiqueta: Coste de ranura innata
      formula: "2 CV permanentes por ranura simultánea"
authorFaqs:
  - id: faq-inn-dividir-menor
    question: "Si divides tu Potencial (p. ej. 180 en 90 + 90) y pasas un poder a innato, ¿se mantiene con 180 o con 90?"
    summary: "Siempre conserva el menor valor (en el ejemplo, 90; o el mínimo del poder si fuese más alto). No vuelve a subir a 180 aunque luego dejes de dividir."
    sourceRef: "El Círculo de Bardos, 13/04/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-inn-no-apila-patron
    question: "¿El bono de +20 por cada CV libre retenido se apila con Mantenimiento añadido o el Patrón Mental Introversión?"
    summary: "No. El autor confirma que invertir CV libres en incrementar un innato no se apila con la ventaja o el patrón mental que elevan en un grado los poderes mantenidos."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: corrige
  - id: faq-inn-incremento-total
    question: "¿Qué ocurre al mantener Incremento Total en niveles por encima de característica 10?"
    summary: "Según el Complemento Web Vol. 2, en el poder Incremento Total la progresión se reduce a la mitad en los atributos que superen valor 10."
    sourceRef: "Complemento Web Vol. 2, p. 2 (Errata Core p. 208)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "21–22, 212–213"
    section: "Adquirir un innato, Incrementar un innato y Ventajas psíquicas"
  - book: Complemento Web Vol. 2
    pages: "2"
  - book: El Círculo de Bardos
    pages: "13/04/2019; Parte II (2020)"
status: revisado
lot: E
---

## Cómo funcionan las ranuras de poder innato

A diferencia de la [[mantenimiento-y-magia-innata|Magia Innata]] (donde la *ACT* fija conjuros automáticos y el mantenimiento retiene Zeón), un psíquico mantiene poderes mediante **ranuras innatas** compradas a **`2 CV` permanentes** cada una:

- **Ranuras flexibles:** una ranura no está atada a un poder fijo; hoy puedes mantener *Vuelo telequinético* y mañana *Escudo psíquico*.
- **Pasivo y subconsciente:** una vez activado y declarado innato, sigue funcionando incluso mientras **duermes o estás inconsciente** (solo cae si lo sueltas voluntariamente, sufres [[uso-y-proyeccion-psiquica|shock por Cansancio `≤ 0`]] o te anula [[nemesis|Némesis]]).
- **Sin tirada ni bonos puntuales:** al pasar a innato, el poder deja de sumar el `1d100`, [[fundamentos-psiquicos|Concentración]] o mejoras temporales de ese turno. Solo conserva tu **Potencial Psíquico natural** —o la **dificultad mínima** del poder si es mayor (p. ej. mantener *Vuelo telequinético* con Potencial `+80` lo conserva en *Difícil*, `120`).
- **Excepción de Acceso Temporal:** los poderes usados gastando `1 CV` libre de *Acceso temporal* **nunca** pueden mantenerse como innatos.

:::author-faq{id="faq-inn-dividir-menor"}:::

## Incrementar un innato con CV retenidos

En el instante exacto de dejar un poder como innato, puedes **retener entre `1` y `5` CV libres** para sumar **`+20` por CV** (hasta `+100`) a tu Potencial *solo para calcular su tramo de mantenimiento*. Ejemplo: con Potencial `+80` (*Media*), retener `2 CV` sube el mantenimiento a `120` (*Difícil*). Si ni siquiera `+100` supera el tramo mínimo del poder (como *Incremento Total* en *Absurdo* `180`), gastar CV en retenerlo no produce mejora alguna.

Estos CV **no empiezan a recuperarse** (`1 CV/hora`) hasta que **dejas de mantener** el poder.

:::author-faq{id="faq-inn-no-apila-patron"}:::
:::author-faq{id="faq-inn-incremento-total"}:::

## Poderes simultáneos e interacción con Némesis

Tener varias ranuras innatas permite mantener varios poderes a la vez (escudo + incremento + vuelo), y seguir usando tus acciones psíquicas activas en cada turno con tu Potencial completo. Si un usuario de [[nemesis|Némesis]] activa *Anulación de Matrices*, el poder mantenido pierde potencia según las Tablas 11–14 y recupera `10` de Potencial por asalto al salir del aura.

Consulta también [[fundamentos-psiquicos|Fundamentos Psíquicos]] y [[disciplinas-y-patrones-mentales|Disciplinas y Patrones Mentales]].
