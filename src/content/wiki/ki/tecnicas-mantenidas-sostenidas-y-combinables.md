---
slug: tecnicas-mantenidas-sostenidas-y-combinables
title: Técnicas Mantenidas, Sostenidas y Combinables
aliases: [Técnicas mantenidas, Técnicas sostenidas, Técnicas combinables, Dominus Tabla 17, Dominus Tabla 18, Dominus Tabla 19, Alterar coste CM Ki]
namespace: reglas
category: ki
bookTheme: dominus
priority: 86
tldr: "Dominus Exxet (pp. 046–048) desarrolla las tres modalidades persistentes y compuestas de Técnicas de Ki: Mantenidas (+10/+20/+30 CM y pago Ki por asalto), Sostenidas (Nv 2–3, efectos inferiores, 5 ó 20 asaltos sin pago por turno; prohibido mezclarlas con Mantenidas) y Combinables (+3/+6/+9 Ki y +10/+20/+30 CM; no suman efectos iguales). Incluye el canje CM ↔ Ki con errata CW3."
tldrSteps:
  - "Declarar la modalidad (Mantenida, Sostenida o Combinable) en el momento exacto de crear la Técnica."
  - "Mantenida: paga el extra de Ki al activar y el mismo extra cada asalto posterior de forma innata."
  - "Sostenida (Nv 2–3): solo admite efectos de nivel estrictamente inferior y nunca se mezcla con efectos Mantenidos."
  - "Combinable: permite ejecutar varias combinables en una sola acción (en efectos duplicados prevalece el mayor)."
quickTable:
  caption: "Sobrecostes de Técnicas Mantenidas, Sostenidas y Combinables (Dominus Exxet T17–19)"
  headers: [Nivel, Mantenida (T17), Sostenida Menor / Mayor (T18), Combinable (T19)]
  rows:
    - ["1 (Básica)", "+10 CM (+Ki mant.)", "No disponible", "+3 Ki / +10 CM"]
    - ["2 (Mayor)", "+20 CM (+Ki mant.)", "+40 / +60 CM (ef. Nv 1)", "+6 Ki / +20 CM"]
    - ["3 (Arcana)", "+30 CM (+Ki mant.)", "+60 / +90 CM (ef. Nv 1–2)", "+9 Ki / +30 CM"]
infobox:
  tipo: Reglas de creación avanzada
  subsistema: Ki (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "046–048"
    section: "Capítulo V: Alterar coste Ki/CM y Tablas 17–19"
  terminosClave: [Mantenida, Sostenida Menor, Sostenida Mayor, Combinable, Canje Ki CM]
  formulasRapidas:
    - etiqueta: Canje CM ↔ Ki
      formula: "+10 CM → -1 Ki (máx. -5 Ki; ≥½ base↑; ≥3 stats) | +2 Ki → -5 CM (máx. -20 CM)"
authorFaqs:
  - id: faq-tmsc-errata-p46
    question: "¿Qué errata oficial corrige el ejemplo de reducción de Ki en Dominus Exxet p. 46?"
    summary: "Complemento Web Vol. 3 (p. 3) aclara que la reducción del ejemplo (base AGI 7, DES 7, POD 3 gastando +50 CM) queda en AGI 5, DES 5 y POD 2."
    sourceRef: "Complemento Web Vol. 3, p. 3 (Dominus Exxet p. 46)"
    sourceType: complemento
    impact: errata
references:
  - book: Dominus Exxet
    pages: "046–048"
    section: "Alterar coste y Tablas 17–19"
  - book: Complemento Web Vol. 3
    pages: "3"
status: revisado
lot: R8
---

## Mantenidas vs. Sostenidas

- **Técnicas Mantenidas (*Tabla 17*):** añaden un coste extra de mantenimiento (`+10 / +20 / +30 CM` según nivel) al coste de activación; después cuestan **ese mismo extra cada asalto** de forma **innata** (no requiere acumular ni consume tu acción). Puedes elegir mantener solo algunos efectos.
- **Técnicas Sostenidas (*Tabla 18*):** disponibles solo para **Nivel 2 y 3**, usando exclusivamente efectos de **nivel inferior**. No cuestan Ki cada asalto: duran automáticamente **`5` asaltos (`15 s`, Menor)** o **`20` asaltos (`1 min`, Mayor)**. **Prohibido mezclar efectos *Mantenidos* y *Sostenidos* en la misma técnica.**

## Técnicas Combinables (Tabla 19)

Permiten activar dos o más técnicas *Combinables* en una **única acción** pagando siempre su recargo inherente (`+3 Ki / +10 CM` en Nv 1, `+6 / +20` en Nv 2, `+9 / +30` en Nv 3, repartible libremente entre sus características), incluso cuando se lanzan solas. Si dos combinables comparten el mismo efecto (p. ej. `+HA`), **no se suman: prevalece el mayor**.

## Alterar coste en Ki y CM (con errata CW3 p. 3)

- **Abaratar Ki:** `+10 CM` reduce **`-1 Ki`** (máx. `-5 Ki / +50 CM`). Exige **≥ 3 características** y ninguna puede bajar de la **mitad de su coste base redondeada hacia arriba**.
- **Abaratar CM:** `+2 Ki` reduce **`-5 CM`** (máx. `-20 CM / +8 Ki`). Nunca puede violar los topes mínimo/máximo de CM de su nivel.

:::author-faq{id="faq-tmsc-errata-p46"}:::

Consulta [[creacion-de-tecnicas-del-ki|Creación de Técnicas de Ki]] y [[tecnicas-de-dominio-del-ki|Técnicas de Dominio en Combate]].
