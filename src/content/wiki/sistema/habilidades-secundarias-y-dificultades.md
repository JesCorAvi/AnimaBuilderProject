---
slug: habilidades-secundarias-y-dificultades
title: Habilidades Secundarias y Dificultades
aliases: [Dificultad, Dificultades, Secundarias, Sin entrenar, Rutinaria, Fácil, Media, Difícil, Muy difícil, Absurdo, Casi imposible, Imposible, Inhumano, Zen, Tabla 7, Especialización, Habilidades de conocimiento]
namespace: reglas
category: sistema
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
  tipo: Hub de subsistema
  subsistema: Core / Secundarias
  libroPrincipal:
    book: Core Exxet
    pages: "47–57"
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
    pages: "12–13, 47–57"
    section: "Controles de Dificultad y Cap. 4: Habilidades Secundarias"
  - book: Complemento Web Vol. 3
    pages: "2"
  - book: Compilación de los Foros
    pages: "36"
catalogRefs:
  - secondary-skills
  - core-table
status: revisado
lot: R2
---

## Mecánicas transversales de las habilidades secundarias

- **Controles y tiradas:** `1d100` abierto + habilidad final frente a la **Tabla 7** (ver [[tiradas-regla-del-10-y-maestria|Tiradas, Regla del 10 y Maestría]] y [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]]).
- **Sin entrenar (`-30`):** toda secundaria sin `PD` invertidos (o base `< 5`) parte de `-30`. Las **habilidades de conocimiento académico** no admiten `-30`: directamente **no pueden tirarse** sin haberlas estudiado con libros o maestros.
- **Márgenes de éxito:** superar por `+40` otorga **Gran Éxito**; superar por `+80`, **Éxito Absoluto**.
- **Habilidades pasivas:** se resuelven automáticamente cuando el DJ lo requiere, sin necesidad de declararlas (p. ej. *Advertir*, *Estilo*, *Liderazgo*, *Frialdad*, *Valoración mágica*).
- **Enfrentadas y márgenes especiales:** ciertas oposiciones exigen superar al rival por una ventaja mínima (p. ej. `+80` con *Advertir* frente a *Ocultarse* o *Disfraz*, `+20` con *Buscar*).
- **Especialización:** en las habilidades que lo admiten, elegir un subcampo concede un bono (habitualmente `+40`) a cambio de la misma penalización en el resto de la disciplina.
- **Penalizador por armadura:** afecta a habilidades físicas como *Acrobacias*, *Atletismo*, *Nadar*, *Saltar*, *Trepar*, *Proezas de fuerza*, *Sigilo*, *Ocultarse* y *Baile* (se reduce con *Llevar Armadura*, con las restricciones propias de *Nadar* y *Sigilo*).
- **Umbrales sobrenaturales:** las dificultades `320` (*Inhumano*) y `440` (*Zen*) exigen capacidad sobrenatural; ver [[inhumano-y-zen|Inhumano y Zen]].

## Índice atómico por grupo y subsistema

| Grupo / mecánica | Artículo dedicado | Tablas incluidas |
| --- | --- | --- |
| **Atléticas** | [[secundarias-atleticas|Secundarias Atléticas]] | T8 (*Atletismo*), T9 (*Nadar*), T10 (*Saltar*) |
| **Sociales** | [[secundarias-sociales|Secundarias Sociales]] | *Estilo, Intimidar, Liderazgo, Persuasión* |
| **Perceptivas** | [[secundarias-perceptivas|Secundarias Perceptivas]] | T11 (*Modificadores a la percepción*) |
| **Intelectuales** | [[secundarias-intelectuales|Secundarias Intelectuales]] | *Animales, Ciencia, Herbolaria, Historia, Memorizar, Navegación, Ocultismo, Tasación, Valoración mágica* |
| **Medicina** | [[medicina-y-tratamiento-de-heridas|Medicina y Tratamiento de Heridas]] | T12 (*Tratamiento de heridas*) |
| **Vigor** | [[secundarias-de-vigor|Secundarias de Vigor]] | T13 (*Frialdad*), T14 (*Proezas de fuerza*), T15 (*Resistir el dolor*) |
| **Subterfugio** | [[secundarias-de-subterfugio|Secundarias de Subterfugio]] | T16 (*Disfraz*), T17 (*Ocultarse*) |
| **Trampería** | [[tramperia-y-trampas|Trampería y Trampas]] | T18, T19 y T72 (*Trampas*) |
| **Venenos** | [[venenos-y-antidotos|Venenos y Antídotos]] | T20, T73 y T74 + antídotos |
| **Creativas y Forja** | [[secundarias-creativas-y-forja|Secundarias Creativas y Forja]] | T21, T22 y lista de materiales |
| **Especiales y Gaïa** | [[habilidades-especiales-y-de-gaia|Habilidades Especiales y de Gaïa]] | *Calles, Etiqueta, Táctica* y nuevas habilidades |

:::author-faq{id="faq-dif-4to-grado"}:::
:::author-faq{id="faq-dif-caligrafia"}:::
:::author-faq{id="faq-dif-sigilo-ciego"}:::

## Catálogo oficial en vivo (secondary_skills.json)

:::catalog{type="secondary-skills" title="Todas las habilidades secundarias (56 registros)" limit="60"}:::
