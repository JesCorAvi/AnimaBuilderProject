---
slug: flujo-del-asalto
title: Flujo del Asalto
aliases: [Secuencia del asalto, Turno de combate, Acciones activas, Acciones pasivas, Retirarse del combate]
namespace: reglas
category: combate
bookTheme: core
priority: 98
tldr: "Cada asalto dura 3 segundos y sigue cuatro fases fijas: iniciativa, declaración y ejecución de acciones de mayor a menor, resolución de daños/críticos y paso al siguiente asalto. Las acciones activas requieren iniciativa (penalizador -25 acumulativo por cada extra); las pasivas son reacciones ilimitadas."
tldrSteps:
  - Calcular la Iniciativa de todos los contendientes (1d100 abierto + turno final).
  - Resolver las acciones en orden descendente de iniciativa (comprobar Sorpresa si hay diferencia ≥ 150).
  - Aplicar resultados de Ataque y Defensa, daños y críticos.
  - Cerrar el asalto y volver a tirar iniciativa en el siguiente.
quickTable:
  caption: Límite de acciones activas por asalto (DES + AGI)
  headers: [DES + AGI, Acciones máx., Penalizador extra]
  rows:
    - ["1 a 10", "1", "—"]
    - ["11 a 14", "2", "-25 en la 2.ª"]
    - ["15 a 19", "3", "-25 / -50"]
    - ["20 a 22", "4", "-25 / -50 / -75"]
    - ["23 a 25", "5", "-25 acumulable"]
    - ["26 a 28", "6", "-25 acumulable"]
    - ["29 a 31", "8", "-25 acumulable"]
    - ["32+", "10", "-25 acumulable"]
infobox:
  tipo: Regla central
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "84–85, 92"
    section: "Capítulo IX: La secuencia del Asalto y Las Acciones"
  terminosClave: [Asalto, Iniciativa, Acción activa, Acción pasiva, Movimiento, Retirarse]
  formulasRapidas:
    - etiqueta: Duración del asalto
      formula: "3 segundos (acciones simultáneas)"
    - etiqueta: Movimiento pasivo
      formula: "Hasta 1/4 del Tipo de Movimiento"
    - etiqueta: Acción activa adicional
      formula: "-25 acumulable por cada acción distinta"
authorFaqs:
  - id: faq-flujo-sin-defensa
    question: "¿Cómo funciona la desventaja de Técnica «Sin Defensa» respecto al asalto?"
    summary: "No permite defenderse ni siquiera con una tirada reducida: la defensa efectiva se considera 0 sin lanzar dados; el atacante tira normalmente y se resta TA + Absorción."
    sourceRef: "Compilación de los Foros, pp. 3–4"
    sourceType: foros
    impact: aclara
  - id: faq-flujo-area-acciones
    question: "¿Al defender a otros de ataques múltiples o en área, cada defensa consume una acción diferente?"
    summary: "Sí. Al cubrir o interponerse ante varios enemigos en área se realiza una tirada por cada ataque y cada defensa cuenta como una acción activa distinta (no funciona con Guardián sobre escudos mágicos)."
    sourceRef: "Compilación de los Foros, p. 37 (Recopilación Edge)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "84–85"
    section: "Recuadro V, Recuadro VI y Tabla 41"
  - book: Core Exxet
    pages: "92"
    section: "Retirarse del combate"
  - book: Compilación de los Foros
    pages: "3–4, 37"
status: revisado
lot: A
---

## Las cuatro fases del asalto

En *Anima: Beyond Fantasy* todo el asalto representa **3 segundos** de combate simultáneo. La [[iniciativa|Iniciativa]] no implica turnos congelados, sino décimas de segundo de ventaja en la reacción.

1. **Cálculo de iniciativa:** todos tiran `1d100` abierto + turno final del arma o acción declarada (ver [[iniciativa|Iniciativa]]).
2. **Declaración y ejecución:** se actúa de mayor a menor iniciativa. Un personaje puede **reservar su acción** para más tarde; si varios reservan, el de menor iniciativa actúa antes.
3. **Daños y críticos:** cada intercambio resuelve [[ataque-y-defensa|Ataque y Defensa]], [[dano-y-armadura|Daño y Armadura]] y posibles [[criticos-y-localizaciones|Críticos]] o [[pifias-y-tiradas-abiertas|Pifias]].
4. **Reinicio:** cuando todos han actuado (o perdido la acción por ser puestos a la defensiva), termina el asalto y comienza uno nuevo recalculando iniciativa.

## Acciones activas frente a pasivas

| Tipo | Regla clave | Ejemplos habituales |
| --- | --- | --- |
| **Activa** | Exige tener la iniciativa y no haber sido puesto a la defensiva. Solo una de cada tipo por asalto (salvo [[ataque-y-defensa|ataques adicionales]]). | Atacar, conjuro o poder psíquico activo, moverse > 1/4 del Tipo de Movimiento, habilidad secundaria activa, retirarse. |
| **Pasiva** | Reacción instantánea sin consumir iniciativa ni acumular penalizadores. | Defenderse de un ataque, desenfundar arma (con `-25` si combate en el mismo asalto), moverse ≤ 1/4 del Tipo de Movimiento, hablar, control enfrentado, conjuro/poder pasivo. |

El máximo de acciones activas distintas en un mismo asalto depende de **DES + AGI** (ver tabla rápida de este artículo). Cada acción activa diferente posterior a la primera sufre **`-25` acumulable** (`0`, `-25`, `-50`...).

:::callout{variant="ejemplo" title="Tres acciones distintas en un asalto"}
Un explorador con `DES + AGI = 16` (máximo `3` acciones) corre más de `1/4` de su Tipo de Movimiento (`0`), ataca con espada (`-25`) y realiza un control activo de Buscar (`-50`). No puede declarar tres acciones activas para hacer tres ataques sueltos: para golpear varias veces debe usar [[ataque-y-defensa|ataques adicionales]].
:::

## Movimiento y retirada en combate

- **Desplazamiento gratuito (pasivo):** hasta **un cuarto** de tu Tipo de Movimiento actual sin penalizador. Superarlo convierte el movimiento en acción activa (`-25` a acciones posteriores, salvo al declarar **Carga** en [[maniobras-de-combate|Maniobras de Combate]]).
- **Retirarse del combate:** es una acción activa. Cada adversario trabado que conserve capacidad de ataque obtiene una **Acción Respuesta** con bonificador de [[modificadores-de-situacion|flanco]] antes de que el fugitivo escape; si cualquiera le causa daño, no logra retirarse ese asalto.
- **Excepciones a la retirada:** obtener **Sorpresa** en la iniciativa permite retirarse sin ataques de oportunidad. También puede intentarse con `Acrobacias` enfrentada a la `HA` de los rivales: ganar por más de `40` evita sus ataques.

:::author-faq{id="faq-flujo-sin-defensa"}:::
:::author-faq{id="faq-flujo-area-acciones"}:::

## Consulta rápida del motor

:::catalog{type="core-table" filter="numAcciones" title="Tabla base de acciones activas (core_tables.json)"}:::
:::catalog{type="core-table" filter="tipoMovimiento" title="Tipo de Movimiento por Agilidad (core_tables.json)" limit="15"}:::
