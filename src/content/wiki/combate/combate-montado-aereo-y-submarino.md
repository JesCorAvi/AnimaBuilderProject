---
slug: combate-montado-aereo-y-submarino
title: Combate Montado, Aéreo y Submarino
aliases: [Combate montado, A caballo, Montar en combate, Carga montada, Combate aéreo, Vuelo en combate, Levitando, Combate submarino, Bajo el agua]
namespace: reglas
category: combate
bookTheme: core
priority: 81
tldr: "Combate montado (Core p. 92): sin Montar (-20 HA/HP), con Montar > 40 (+20 posición superior), Esquiva limitada a Montar y carga con asta (+2× bono FUE montura con Montar Media). Combate aéreo (Tabla 43): Levitando (-20/-20/-40), Vuelo 7–14 (+10) y Vuelo 15+ (+15/+10/+20/+10). En agua/submarino no existe tabla oficial separada en Core Exxet: se aplican controles de Nadar y asfixia."
tldrSteps:
  - "Montado: comprobar nivel de Montar (0 → -20 HA/HP; > 40 → +20 HA por posición superior; tope de HE = Montar)."
  - "Carga montada con lanza/asta (crítico PEN): superar Montar Media para sumar ×2 el bono de FUE de la montura al daño base."
  - "Aéreo / levitando: aplicar modificadores de Tabla 43 según Tipo de Vuelo (7–14 o 15+) siempre que haya espacio amplio."
  - "Submarino: no hay tabla dedicada en Core Exxet; aplicar controles de Nadar, falta de aire y penalizadores ambientales a criterio del DJ."
quickTable:
  caption: "Resumen de combate montado y aéreo (Core Exxet pp. 89, 92)"
  headers: [Entorno / condición, HA, HP, HE, Turno / Nota]
  rows:
    - ["Montado sin Montar", "-20", "-20", "0", "Esquiva limitada a Montar"]
    - ["Montado (Montar > 40)", "+20*", "0", "≤ Montar", "*Posición superior"]
    - ["Levitando", "-20", "-20", "-40", "Acc. física -60"]
    - ["Vuelo tipo 7–14", "+10", "+10", "+10", "+10 Turno (espacio amplio)"]
    - ["Vuelo tipo 15+", "+15", "+10", "+20", "+10 Turno (espacio amplio)"]
    - ["Submarino / acuático", "DJ", "DJ", "DJ", "Sin tabla oficial; ver Nadar y Asfixia"]
infobox:
  tipo: Reglas de entorno
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "89, 92, 230"
    section: "Tabla 43, Montar en combate y Falta de aire"
  terminosClave: [Montar, Carga montada, Vuelo, Levitando, Submarino, Nadar, Asfixia]
  formulasRapidas:
    - etiqueta: Carga montada con asta
      formula: "Daño base + (2 × bono FUE de montura) tras Montar Media"
references:
  - book: Core Exxet
    pages: "74, 89, 92"
    section: "Astas en carga, Tabla 43 y La habilidad de Montar en combate"
  - book: Core Exxet
    pages: "230"
    section: "Falta de aire"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Errata tramo Vuelo 7–14"
status: revisado
lot: R5
---

## Combate montado (Core Exxet, p. 92)

Luchar a lomos de una montura se rige por la habilidad secundaria *Montar* (ver [[secundarias-atleticas|Secundarias Atléticas]]):

- **Sin entrenamiento:** combatir a caballo sin puntos en *Montar* aplica **`-20`** a cualquier ataque o parada.
- **Posición superior (`Montar > 40`):** otorga dominio suficiente para aplicar el bono de **`+20` a `HA`** frente a rivales a pie (ver [[modificadores-de-situacion|Modificadores de Situación]]).
- **Límite a la Esquiva:** mientras cabalga, la **Esquiva** máxima del jinete nunca puede superar su puntuación en **`Montar`** (ej. `HE 120` y `Montar 70` → esquiva efectiva **`70`**).
- **Carga con arma de asta:** al declarar *Carga* (ver [[maniobras-de-combate|Maniobras de Combate]]) con un arma de asta de crítico **`PEN`** y superar un control de *Montar* **Media (`80`)**, el jinete suma **el doble del bono de `FUE` de la montura** al daño base (*Core Exxet*, p. 74).

## Combate aéreo y levitación (Tabla 43)

En el aire la maniobrabilidad depende de si el personaje flota sin propulsión (*Levitando*) o posee un *Tipo de Vuelo* activo (*errata CW2 p. 1*: primer tramo es `7 a 14`):

- **Levitando (o suspendido contra su voluntad):** `-20 HA`, `-20 HP`, `-40 HE`, `-60` en acciones físicas enfrentadas.
- **Vuelo Tipo `7–14`:** `+10 HA`, `+10 HP`, `+10 HE`, `+10 Turno` (solo con espacio amplio para maniobrar).
- **Vuelo Tipo `15+`:** `+15 HA`, `+10 HP`, `+20 HE`, `+10 Turno` (solo con espacio amplio).
- **Caídas desde altura:** si alguien pierde el vuelo o es derribado en pleno aire, consulta [[caidas|Caídas]] (*Tabla 71*). Para impacto/choque en pleno vuelo, ver [[desequilibrio-y-entorno-de-alto-nivel|Desequilibrio y Entorno de Alto Nivel]].

## Combate submarino y acuático (nota de cobertura)

*Core Exxet* **no** publica una tabla específica de penalizadores para combate submarino ni armas bajo el agua. En mesa se resuelve combinando las reglas oficiales existentes:

- **Desplazamiento y estabilidad:** controles de *Nadar* (ver [[secundarias-de-vigor|Secundarias de Vigor]]).
- **Respiración:** la secuencia obligatoria de *CON* cada `10` asaltos y `RF 80` cada `3` asaltos de [[asfixia-y-falta-de-aire|Asfixia y Falta de Aire]].
- **Modificadores situacionales:** aplicar penalizadores de espacio/visibilidad o ataques bajo agua (p. ej. `Ceguera parcial` `-30/-30/-15` en aguas turbias y `Espacio reducido` o reducción de velocidad de armas contundentes/disparos) a criterio del Director de Juego.
