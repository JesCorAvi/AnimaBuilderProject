---
slug: subterfugio-en-combate
title: Subterfugio en Combate
aliases: [Subterfugio en combate, Ataque asesino, Ataques asesinos, Ataque sigiloso, Ocultarse luchando, Esconderse en combate, Bomba de humo]
namespace: reglas
category: combate
bookTheme: core
priority: 88
tldr: "Reúne los Ataques Asesinos (Sigilo vs Advertir; errata oficial CW3 p. 2: impone -170 a la Defensa rival por Espalda + Sorpresa, NO +170 al ataque) y Ocultarse Luchando (Maestría en Esconderse vs Advertir con -200 a 1 rival o -250 a varios, reducidos a -100/-125 con distracción como bombas de humo)."
tldrSteps:
  - "Ataque asesino: superar Sigilo vs Advertir del objetivo para acercarse sin ser detectado."
  - "Aplicar errata CW3 p. 2: -170 a la Defensa del objetivo (Espalda -80 + Sorpresa -90), y ½ ACT/Ki/PP si no esperaba ningún peligro."
  - "Opcional ataque sigiloso: limitar HA al valor de Sigilo para que el entorno no note el derribo."
  - "Ocultarse luchando: Maestría en Esconderse; tirar Esconderse (-200/-250, o -100/-125 con humo) vs Advertir rival."
quickTable:
  caption: "Modificadores de subterfugio en combate (Core Exxet p. 99 + CW3 p. 2)"
  headers: [Maniobra, Habilidad exigida, Modificador oficial, Efecto clave]
  rows:
    - ["Ataque asesino", "Sigilo vs Advertir", "-170 a HD rival (errata CW3)", "Espalda (-80) + Sorpresa (-90)"]
    - ["Defensa sobrenatural inesperada", "ACT / Ki / PP", "Mitad de capacidad", "Salvo que estuviera prevenido"]
    - ["Ataque sigiloso", "HA limitada a Sigilo", "—", "Nadie alrededor nota la caída"]
    - ["Ocultarse (1 rival)", "Maestría Esconderse", "-200 (-100 con humo)", "Sale del combate trabado"]
    - ["Ocultarse (varios)", "Maestría Esconderse", "-250 (-125 con humo)", "No puede actuar ese turno y el sig."]
infobox:
  tipo: Regla táctica
  subsistema: Combate y Subterfugio
  libroPrincipal:
    book: Core Exxet
    pages: "99"
    section: "Capítulo IX: El subterfugio en combate"
  terminosClave: [Ataque asesino, Errata -170, Sigilo, Esconderse, Advertir, Ocultarse luchando]
  formulasRapidas:
    - etiqueta: Errata CW3 (Ataque asesino)
      formula: "Defensa rival: -80 (Espalda) - 90 (Sorpresa) = -170"
    - etiqueta: Ocultarse luchando
      formula: "1 rival: -200 (-100 distracción) | 2+ rivales: -250 (-125 distracción)"
authorFaqs:
  - id: faq-subt-errata-170
    question: "¿El ataque asesino otorga +170 al ataque o -170 a la defensa del objetivo?"
    summary: "La fe de erratas oficial de Complemento Web Vol. 3 (p. 2) corrige Core Exxet p. 99: NO es un bonificador de +170 al Ataque, sino un penalizador combinado de -170 a la Defensa del adversario (Espalda -80 + Sorpresa -90). Además, la espalda también resta -30 al ataque del sorprendido si llega a actuar."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Core p. 99)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "99"
    section: "El subterfugio en combate"
  - book: Complemento Web Vol. 3
    pages: "2"
    section: "Errata Ataque asesino (p. 99)"
status: revisado
lot: R5
---

## Ataques asesinos (con errata oficial CW3)

Cualquier personaje puede intentar un ataque asesino contra un blanco inconsciente de su presencia (ver también [[secundarias-de-subterfugio|Secundarias de Subterfugio]] y [[modificadores-de-situacion|Modificadores de Situación]]):

1. **Aproximación:** superar un control enfrentado de **`Sigilo`** contra **`Advertir`** de la víctima.
2. **Impacto por Espalda y Sorpresa:** una vez al alcance cuerpo a cuerpo, el objetivo sufre **Espalda (`-80 HD`)** y **Sorpresa (`-90 HD`)**, es decir, **`-170` a su Defensa** (errata oficial *CW3*, p. 2; ver recuadro abajo). Puede usarse para matar, [[ataques-apuntados-y-puntos-vulnerables|dejar inconsciente]] o *Engatillar*.
3. **Defensa sobrenatural imprevista:** si el blanco no está trabado en combate ni espera peligro alguno, conserva la opción de defenderse con magia, psíquica o Ki, pero ve **reducidos a la mitad su `ACT`, sus acumulaciones de Ki y su [[fundamentos-psiquicos|Potencial Psíquico]]** (no ocurre si estaba prevenido).
4. **Ataque sigiloso:** si además desea que nadie alrededor note lo ocurrido al matar o noquear al objetivo (salvo quien mire directamente a la víctima), debe **limitar su `HA` máxima al valor de su `Sigilo`** (ej. `HA 140` y `Sigilo 80` → ataca con `80`).

:::author-faq{id="faq-subt-errata-170"}:::

## Ocultarse luchando

Un maestro en infiltración puede desvanecerse a plena vista en medio de una refriega (*Core Exxet*, p. 99):

- **Requisito previo:** poseer **Maestría en *Esconderse*** (`> 200`), disponer de iniciativa y no haber sido puesto a la defensiva.
- **Control enfrentado:** `Esconderse` frente a `Advertir` de los rivales aplicando **`-200`** si hay un único enemigo o **`-250`** si hay dos o más.
- **Con distracción (bomba de humo u similar):** el penalizador se reduce a la mitad (**`-100`** frente a uno, **`-125`** frente a varios).
- **Consecuencia:** al vencer, el personaje **abandona automáticamente** cualquier combate trabado sin ataques de oportunidad, pero **no puede actuar durante ese turno ni el siguiente** (actuar revela su posición de inmediato).
