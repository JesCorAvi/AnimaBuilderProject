---
slug: habilidades-secundarias-y-dificultades
title: Habilidades Secundarias y Dificultades
aliases: [Dificultad, Dificultades, Secundarias, Sin entrenar, Rutinaria, Fácil, Media, Difícil, Muy difícil, Absurdo, Casi imposible, Imposible, Inhumano, Zen, Tabla 7, Especialización, Habilidades de conocimiento]
namespace: reglas
category: creacion
bookTheme: core
priority: 99
tldr: "Las 51 habilidades secundarias oficiales (7 grupos) usan la escala de 10 dificultades de la Tabla 7: de Rutinaria (20) a Imposible (280), más Inhumano (320) y Zen (440), que exigen capacidad sobrenatural. No entrenar una habilidad impone base -30 (o imposibilidad en conocimientos académicos)."
tldrSteps:
  - "Identificar la dificultad en la Tabla 7 (20–280 normal; 320 Inhumano y 440 Zen requieren acceso especial)."
  - "Tirar 1d100 abierto + habilidad final (si no tiene PD invertidos, parte de base -30)."
  - "Superar por +40 es Gran Éxito; superar por +80 es Éxito Absoluto."
  - "En habilidades enfrentadas (ej. Ocultarse vs Advertir) pueden existir márgenes mínimos especiales."
quickTable:
  caption: Escala oficial de dificultades (Core Exxet Tabla 7)
  headers: [Dificultad, Código, Valor, Acceso]
  rows:
    - ["Rutinario", "RUT", "20", "Normal"]
    - ["Fácil", "FAC", "40", "Normal"]
    - ["Media", "MED", "80", "Normal"]
    - ["Difícil", "DIF", "120", "Normal"]
    - ["Muy difícil", "MDF", "140", "Límite humano común"]
    - ["Absurdo", "ABS", "180", "Normal (campeón)"]
    - ["Casi imposible", "CIM", "240", "Normal (heroico)"]
    - ["Imposible", "IMP", "280", "Normal (borde real)"]
    - ["Inhumano", "INH", "320", "Requiere Inhumanidad"]
    - ["Zen", "ZEN", "440", "Requiere Zen"]
infobox:
  tipo: Mecánica y catálogo
  subsistema: Core / Secundarias
  libroPrincipal:
    book: Core Exxet
    pages: "47–48"
    section: "Capítulo 4: Habilidades Secundarias (Tabla 7)"
  terminosClave: [Dificultad, Inhumano, Zen, Sin entrenar, Especialización, Tabla 7]
  formulasRapidas:
    - etiqueta: Habilidad final
      formula: "Base (PD) [o -30] + bono car. + Mejora Natural (≤100) + Cat. + Esp."
    - etiqueta: Márgenes de éxito
      formula: "+40 Gran Éxito  |  +80 Éxito Absoluto"
authorFaqs:
  - id: faq-dif-4to-grado
    question: "¿Qué valores corresponden exactamente a Imposible e Inhumano?"
    summary: "La fe de erratas oficial reconfirma que 280 es Imposible (IMP) y 320 es Inhumano (INH)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Aclaración Dominus Exxet p. 11)"
    sourceType: complemento
    impact: errata
  - id: faq-dif-caligrafia
    question: "¿A qué grupo y característica pertenece Caligrafía Ritual?"
    summary: "Caligrafía Ritual se considera habilidad secundaria del grupo Creativas y depende de Destreza (DES)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Arcana p. 13)"
    sourceType: complemento
    impact: errata
  - id: faq-dif-sigilo-ciego
    question: "¿Qué penalizador aplicar al Sigilo si es prácticamente imposible acercarse desde un punto ciego?"
    summary: "Como referencia del autor, alrededor de -200 al Sigilo (o bono equivalente a Advertir), ajustado según la situación concreta."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: matiza
references:
  - book: Core Exxet
    pages: "12–13, 47–48"
    section: "Recuadro II, Controles de Dificultad y Tabla 7"
  - book: Complemento Web Vol. 3
    pages: "2"
  - book: Compilación de los Foros
    pages: "36"
catalogRefs:
  - secondary-skills
  - core-table
status: revisado
lot: B
---

## Cómo resolver controles y grados de éxito

- **Controles de dificultad:** `1d100` abierto + habilidad final frente al umbral de la **Tabla 7** (ver [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]]).
- **Sin entrenar (`-30`):** cualquier habilidad sin `PD` invertidos (o base `< 5`) parte de `-30`. En **habilidades de conocimiento académico** no se aplica `-30`: directamente **no pueden tirarse** sin haberlas estudiado.
- **Éxito y fracaso:** superar por `+40` da **Gran Éxito**; por `+80`, **Éxito Absoluto**. En habilidades pasivas (como *Advertir*), el DJ tira o solicita el control de forma automática.
- **Especialización:** en disciplinas amplias se puede declarar una especialidad para sumar bono en ese subcampo a cambio del mismo penalizador fuera de él.
- **Penalizador por armadura:** ciertas secundarias físicas sufren el penalizador natural de la coraza (ver [[dano-y-armadura|Daño y Armadura]]). Para habilidades místicas como *Valoración Mágica* o *Caligrafía Ritual*, consulta [[fundamentos-de-la-magia|Fundamentos de la Magia]] y [[teoremas-magicos|Teoremas Mágicos]].
- **Inhumano (`320`) y Zen (`440`):** aunque una [[pifias-y-tiradas-abiertas|Tirada Abierta]] alcance `320+` o `440+`, no se superan dificultades **Inhumano** o **Zen** sin poseer acceso sobrenatural a ese umbral (p. ej. vía Ki/Némesis). En [[caracteristicas-y-resistencias|características físicas]], la Inhumanidad habilita rasgos plenos hasta `13` y Zen de `14` en adelante.

:::author-faq{id="faq-dif-4to-grado"}:::
:::author-faq{id="faq-dif-caligrafia"}:::
:::author-faq{id="faq-dif-sigilo-ciego"}:::

## Catálogo oficial en vivo (`secondary_skills.json`)

:::catalog{type="secondary-skills" title="Todas las habilidades secundarias (56 registros)" limit="60"}:::
