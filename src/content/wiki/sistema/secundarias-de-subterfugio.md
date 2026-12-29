---
slug: secundarias-de-subterfugio
title: Secundarias de Subterfugio
aliases: [Cerrajería, Disfraz, Ocultarse, Robo, Sigilo, Tabla 16, Tabla 17, Esconderse]
namespace: reglas
category: sistema
bookTheme: core
priority: 89
tldr: "Subterfugio comprende Cerrajería (DES, -40 sin ganzúa), Disfraz (DES, T16), Ocultarse (PER, armadura, T17), Robo (DES) y Sigilo (AGI, armadura reducible solo a la mitad). Detectar a alguien oculto o disfrazado requiere +80 con Advertir o +20 con Buscar (mitad si ya conoces al disfrazado)."
tldrSteps:
  - "Disfraz y Ocultarse se enfrentan a Advertir (+80 necesario) o Buscar (+20 necesario)."
  - "Sigilo en movimiento exige -4 al Tipo de Movimiento o -80 a la habilidad; permite sorprender si supera Advertir."
  - "Aplicar penalizador por armadura en Ocultarse y Sigilo (en Sigilo Llevar Armadura solo reduce la mitad)."
quickTable:
  caption: Modificadores críticos — Disfraz (T16) y Ocultarse (T17)
  headers: [Disfraz T16, Bono, Ocultarse T17, Bono]
  rows:
    - ["< 1 min / sin material", "-20 / -40", "Delante de un individuo", "-200"]
    - ["Material improvisado", "-20", "Zona vacía", "-80"]
    - ["1 h / material apropiado", "+20 c/u", "Tamaño grande (18+) / luz", "-20 c/u"]
    - ["Varias h / trajes y maq.", "+40 c/u", "Tamaño peq. (≤9) / sombras", "+20 c/u"]
    - ["Conoce al imitado", "Margen ½", "Lugar propicio (bosque/cajas)", "+40"]
infobox:
  tipo: Habilidades secundarias
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "53–54"
    section: "Capítulo 4: Subterfugio (Tablas 16–17)"
  terminosClave: [Cerrajería, Disfraz, Ocultarse, Robo, Sigilo, Tabla 16, Tabla 17]
  formulasRapidas:
    - etiqueta: Detectar Ocultarse / Disfraz
      formula: "Advertir: +80  |  Buscar: +20  (Disfraz conocido: +40 / +10)"
    - etiqueta: Moverse en Sigilo
      formula: "-4 TM o -80 Sigilo  |  Armadura solo -½"
authorFaqs:
  - id: faq-sub-sigilo-ciego
    question: "¿Qué penalizador aplicar al Sigilo si no existe punto ciego posible?"
    summary: "Como referencia del autor, alrededor de -200 a Sigilo (o +200 a Advertir), ajustado a la situación."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: matiza
references:
  - book: Core Exxet
    pages: "53–54"
    section: "Subterfugio (Tablas 16 y 17)"
  - book: Compilación de los Foros
    pages: "36"
status: revisado
lot: R2
---

## Las cinco habilidades de Subterfugio

*(Para Trampería y Venenos, consulta* [[tramperia-y-trampas|Trampería y Trampas]] *y* [[venenos-y-antidotos|Venenos y Antídotos]]*.)*

- **Cerrajería (`DES`):** abrir o cerrar cerraduras sin llave. Sin ganzúa en cerraduras o candados tradicionales: **`-40`**.
- **Disfraz (`DES` — Tabla 16):** caracterización, voz y gestos. Para descubrir que hay algo raro, un desconocido debe superar el enfrentado por **`+80`** con *Advertir* o **`+20`** con *Buscar*; si ya vio antes al individuo, ambas márgenes se reducen **a la mitad (`+40` / `+10`)**.
- **Ocultarse (`PER`, penalizador armadura — Tabla 17):** esconderse uno mismo u ocultar objetos/personas. Quieto en su escondite, exige **`+80`** con *Advertir* o **`+20`** con *Buscar*.
- **Robo (`DES`):** hurto de objetos pequeños enfrentado directamente al *Advertir* de la víctima. Objetos pegados a la piel (anillos, pendientes) sufren penalizadores a criterio del DJ. Un tercero observando la escena aplica **`-40`** a su *Advertir*.
- **Sigilo (`AGI`, armadura reducible solo a la mitad):** desplazarse, trepar o desenfundar en silencio. Enfrentado a *Advertir* (concede **Sorpresa** si supera a quien ignora su presencia) o a *Rastrear* (para no dejar huellas, sin modificador). Moverse en silencio exige **`-4` al Tipo de Movimiento** o **`-80` a Sigilo**. *Llevar Armadura* solo elimina **la mitad** del penalizador por armadura.

## Tablas completas 16 y 17

| Disfraz (`T16`) | Mod. | Ocultarse (`T17`) | Mod. |
| --- | --- | --- | --- |
| Menos de `1` minuto de preparación | `-20` | Tamaño grande (`18+`) | `-20` |
| Sobre `1` hora de preparación | `+20` | Tamaño pequeño (`≤ 9`) | `+20` |
| Varias horas de preparación | `+40` | Delante de un individuo *(solo vs él)* | `-200` |
| Sin material para disfrazarse | `-40` | Lugar propicio (bosque, almacén) | `+40` |
| Material improvisado | `-20` | Zona con sombras | `+20` |
| Material apropiado | `+20` | Lugar iluminado | `-20` |
| Trajes y maquillaje preparados | `+40` | Zona vacía | `-80` |

:::author-faq{id="faq-sub-sigilo-ciego"}:::
