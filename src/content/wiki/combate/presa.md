---
slug: presa
title: Presa
aliases: [Agarre, Inmovilizar, Grapple]
namespace: reglas
category: combate
bookTheme: core
priority: 90
tldr: Maniobra cuerpo a cuerpo para inmovilizar al rival. Aplica -40 al ataque y se resuelve contra TA 0; si alcanza al menos un 10 % de resultado, se disputa un control enfrentado de características que impone parálisis menor, parcial o completa.
tldrSteps:
  - Declarar la maniobra con -40 a HA (solo desarmado o armas que permitan presar) frente a TA 0.
  - Exigir un resultado mínimo de 10 % en la tirada de ataque contra la HD rival.
  - Disputar control enfrentado de FUE o DES (atacante) frente a FUE o AGI (defensor).
  - Aplicar penalizador -3 al atacante si no superó el 100 %, o bono +3 si superó el 200 %.
quickTable:
  caption: Grados de inmovilización según diferencia en el control
  headers: [Diferencia, Estado en el defensor, Escape posterior]
  rows:
    - ["< 3 pts", "Parálisis menor", "Control con -3"]
    - ["3 a 10 pts", "Parálisis parcial", "Control con -3"]
    - ["> 10 pts", "Parálisis completa (perfecta)", "No puede liberarse"]
infobox:
  tipo: Maniobra de combate
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "90"
    section: "Ataques específicos"
  terminosClave: [HA, HD, TA, FUE, DES, AGI, Parálisis]
  formulasRapidas:
    - etiqueta: Tirada previa
      formula: "1d100 + HA - 40 vs HD (contra TA 0)"
    - etiqueta: Control enfrentado
      formula: "FUE|DES (±3) vs FUE|AGI"
authorFaqs:
  - id: faq-presa-crit-con
    question: "¿Qué tipo de crítico aplican los ataques de Presa en las tablas de armas?"
    summary: "La fe de erratas oficial confirma que los críticos de Presa listados en las tablas de armas corresponden a críticos Contundentes (CON)."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata pp. 71, 72, 74)"
    sourceType: complemento
    impact: errata
  - id: faq-presa-stack
    question: "¿Existe un tope para los penalizadores acumulados de situación en combate?"
    summary: "No. Los modificadores por situaciones adversas se acumulan íntegramente sin límite máximo (por ejemplo, combinar sorpresa, espalda y desarmado suma todo el penalizador correspondiente)."
    sourceRef: "Compilación de los Foros, p. 37 (Recopilación Edge)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "88–90"
    section: "Tabla 43 y Ataques específicos"
  - book: Compilación de los Foros
    pages: "37"
  - book: Complemento Web Vol. 2
    pages: "1"
catalogRefs:
  - status-effects
status: revisado
lot: A
---

## Requisitos y resolución

La Presa forma parte de las [[maniobras-de-combate|Maniobras de Combate]] y solo puede ejecutarse **desarmado** o con armas diseñadas específicamente para inmovilizar. Al declarar esta maniobra, el atacante aplica **`-40`** a su `HA` (ver [[ataque-y-defensa|Ataque y Defensa]]), ignorando la armadura (`TA 0`) para comprobar si consigue agarrar al objetivo.

:::formula{label="Secuencia de resolución"}
1) 1d100 + HA - 40 vs HD del defensor (TA 0) -> requiere mínimo 10 %
2) Control enfrentado (1d10): (FUE o DES) + mod vs (FUE o AGI)
   - Resultado < 100 %: -3 al atacante
   - Resultado > 200 %: +3 al atacante
:::

Si el atacante también desea infligir daño al apresar, el daño base se reduce a la **mitad** y sí interviene la [[dano-y-armadura|armadura del defensor]] de forma habitual. *(Recuerda la regla de desigualdad `> 4` en [[pifias-y-tiradas-abiertas|controles de característica]].)*

## Efectos según el margen del control

Si el atacante gana el enfrentamiento, impone un grado de parálisis acorde a la diferencia (ver [[estados-alterados|Estados Alterados]] y [[modificadores-de-situacion|Modificadores de Situación]]):

| Margen ganador | Estado impuesto al defensor | Estado en el atacante |
| --- | --- | --- |
| Menos de 3 puntos | Parálisis menor | Parálisis menor |
| Entre 3 y 10 puntos | Parálisis parcial | Parálisis menor |
| Más de 10 puntos | Parálisis completa (presa perfecta) | Parálisis menor |

*(Nota editorial: el texto general de Core Exxet p. 88 menciona por error la presa completa como ejemplo de parálisis parcial; prevalece la regla específica de la p. 90, que asigna **Parálisis completa**.)*

Mientras mantenga sujeto al rival, **el propio atacante sufre también Parálisis menor**. En asaltos posteriores (ver [[iniciativa|Iniciativa]]), el apresado puede intentar liberarse con un nuevo control enfrentado aplicando **`-3` a su característica**; incluso si no dispone de acción activa ese asalto, conserva el derecho a intentarlo al final del turno. Una **presa perfecta** impide zafarse por fuerza propia.

:::callout{variant="ejemplo" title="Ejemplo breve en mesa"}
Un luchador con `FUE 8` realiza una Presa (`-40`) contra un guardia con `FUE 7` y logra un resultado del `120 %` (sin modificador `±3`). En el control enfrentado vence por `5` puntos: el guardia queda en **Parálisis parcial** y el luchador asume **Parálisis menor** mientras no lo suelte.
:::

:::author-faq{id="faq-presa-crit-con"}:::
:::author-faq{id="faq-presa-stack"}:::

## Penalizadores en vivo (datos del motor)

:::catalog{type="status-effects" filter="presa" title="Estado Presa"}:::
:::catalog{type="status-effects" filter="paralisis" title="Grados de Parálisis"}:::
