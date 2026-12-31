---
slug: iniciativa
title: Iniciativa
aliases: [Turno, Orden de turno, Sorpresa, Asalto, Pifia en turno]
namespace: reglas
category: combate
bookTheme: core
priority: 95
tldr: Cada asalto dura 3 segundos. Todos tiran 1d100 abierto + turno final (con el arma declarada o +20 desarmado) y actúan de mayor a menor. Una ventaja de 150 puntos o más sobre otro combatiente otorga Sorpresa (-90 a la primera defensa/acción enfrentada).
tldrSteps:
  - Declarar previamente el arma o acción si el personaje tiene varios turnos finales (desarmado +20; con dos armas, la más lenta).
  - Tirar 1d100 (con Tirada Abierta) + Turno final al inicio de cada asalto.
  - Ordenar de mayor a menor resultado; en empate actúa primero quien tenga mayor turno final.
  - Diferencia ≥ 150 entre dos combatientes genera Sorpresa personal sobre el más lento.
quickTable:
  caption: Reglas clave de Iniciativa y Sorpresa
  headers: [Situación, Efecto en mesa]
  rows:
    - ["Desarmado", "Turno de arma +20"]
    - ["Dos armas a la vez", "Se usa la iniciativa del arma más lenta"]
    - ["Escudos", "Penalizador especial (-15 / -25 / -40)"]
    - ["Empate en tirada", "Actúa primero quien tenga mayor turno final"]
    - ["Diferencia ≥ 150", "Sorpresa: -90 a acciones enfrentadas (1.ª acción)"]
    - ["Pifia 01 / 02 / 03", "Actúa último; -125 / -100 / -75 para Sorpresa"]
infobox:
  tipo: Secuencia del asalto
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "84–85"
    section: "Capítulo IX: La secuencia del Asalto"
  terminosClave: [Turno, Asalto, Sorpresa, Tirada Abierta, Pifia]
  formulasRapidas:
    - etiqueta: Iniciativa del asalto
      formula: "1d100 (abierto) + Turno final"
    - etiqueta: Umbral de Sorpresa
      formula: "Init_A - Init_B >= 150"
authorFaqs:
  - id: faq-iniciativa-pen
    question: "¿Qué pasa si el personaje sorprendido también sufre otros penalizadores?"
    summary: "No existe un tope máximo para los penalizadores de situación en combate. Sorpresa (-90) se suma íntegramente a espalda, desarmado u otros estados activos."
    sourceRef: "Compilación de los Foros, p. 37 (Recopilación Edge)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "84–85, 97"
    section: "El cálculo de la iniciativa, La sorpresa y Tabla 52"
  - book: Core Exxet
    pages: "89"
    section: "Tabla 43: Situaciones especiales de combate"
  - book: Compilación de los Foros
    pages: "37"
catalogRefs:
  - status-effects
status: revisado
lot: A
---

## Cálculo paso a paso

Al inicio de cada asalto del [[flujo-del-asalto|Flujo del Asalto]] (3 segundos), cada participante vuelve a determinar su iniciativa:

:::formula{label="Iniciativa"}
Iniciativa = 1d100 (con Tirada Abierta) + Turno final del arma o acción declarada
:::

- **Múltiples turnos finales:** declara antes de tirar qué arma o habilidad usarás.
- **Desarmado o preparado para disparar:** turno de arma **`+20`** (ver [[combate-a-distancia|Combate a Distancia]]).
- **Armadura, dos armas o escudo:** el **penalizador natural de armadura** (reducido con *Llevar Armadura* por encima del requisito; más **`-20`** fijo por cada capa adicional, ver [[dano-y-armadura|Daño y Armadura]]) también se resta del Turno final. Con dos armas se usa la iniciativa de la más lenta; los escudos añaden su penalizador especial (`-15`/`-25`/`-40`, ver [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]).
- **Empates:** actúa primero quien posea el **turno final** más alto.
- **Pifia (`01–03`):** actúa en último lugar y resta `-125` / `-100` / `-75` para comprobar Sorpresa (ver [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]]).
- **Reservar acción:** puedes ceder el turno para actuar más tarde; si varios reservan, el menor resultado actúa antes.

## Sorpresa

Superar la iniciativa de otro individuo en **150 puntos o más** otorga **Sorpresa** personal frente a ese objetivo (ver [[modificadores-de-situacion|Modificadores de Situación]] y [[estados-alterados|Estados Alterados]]): `-90` a cualquier acción enfrentada directa, incluida la defensa, limitado a la **primera acción** de quien sorprende.

Si reservas tu acción tras obtener Sorpresa, renuncias al `-90` defensivo pero ganas la capacidad de **interrumpir** cualquier acción del sorprendido ese asalto, incluso después de que haya lanzado los dados —muy eficaz contra [[maniobras-de-combate|Maniobras de Combate]] o [[presa|Presa]]—. También permite [[flujo-del-asalto|retirarse del combate]] sin ataques de oportunidad.

:::author-faq{id="faq-iniciativa-pen"}:::

:::catalog{type="status-effects" filter="sorpresa" title="Estado Sorpresa (Tabla 43)"}:::
