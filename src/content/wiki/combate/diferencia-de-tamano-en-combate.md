---
slug: diferencia-de-tamano-en-combate
title: Diferencia de Tamaño en Combate
aliases: [Tamaño en combate, Enemigo pequeño, Enemigo diminuto, Blanco grande, Diferencia de tamaño, Tamaño adulto]
namespace: reglas
category: combate
bookTheme: core
priority: 79
tldr: "En combate cuerpo a cuerpo, golpear a un adversario pequeño (≤ ½ tamaño) aplica -10 HA y a uno diminuto (≤ 1/10) aplica -20 HA / -10 HP (salvo ataques en área). A distancia, un blanco grande (> 2,5 m) da +30 HA (no contra acumulación). Además, el tamaño físico adulto se calcula SIN bonos por nivel, y un arma desproporcionada penaliza -40 al turno."
tldrSteps:
  - "Calcular el tamaño real adulto usando FUE y CON sin bonos por nivel (sí cuentan los de Puntos de Creación)."
  - "Cuerpo a cuerpo: aplicar -10 HA (pequeño ≤ ½) o -20 HA / -10 HP (diminuto ≤ 1/10); ignorar en ataques en área."
  - "Proyectiles: sumar +30 HA si el blanco supera los 2,5 m (excepto criaturas con Acumulación de Daño)."
  - "Armas desproporcionadas: -40 esp. al Turno si un ser Medio usa un arma Enorme o un Grande/Enorme usa una Gigante."
quickTable:
  caption: "Modificadores por diferencia de tamaño (Core Exxet pp. 74, 89, 94)"
  headers: [Situación, HA, HP, Turno, Excepción]
  rows:
    - ["Adversario pequeño (≤ ½)", "-10", "—", "—", "Ignorado en área"]
    - ["Adversario diminuto (≤ 1/10)", "-20", "-10", "—", "Ignorado en área"]
    - ["Blanco grande (> 2,5 m, dist.)", "+30", "—", "—", "No vs Acumulación"]
    - ["Usar arma Enorme (ser Medio)", "—", "—", "-40 esp.", "+2 FUE req., ×1,5 daño"]
    - ["Usar arma Gigante (Grande/Enorme)", "—", "—", "-40 esp.", "+5 FUE req., ×2 daño"]
infobox:
  tipo: Regla de combate
  subsistema: Combate y Creación
  libroPrincipal:
    book: Core Exxet
    pages: "74, 89, 94, 242"
    section: "Tabla 43, Tabla 47, Armas enormes/gigantes y Tamaño de personajes"
  terminosClave: [Tamaño, Enemigo pequeño, Enemigo diminuto, Blanco grande, Arma enorme, Arma gigante]
  formulasRapidas:
    - etiqueta: Tamaño en adultos
      formula: "Tamaño = FUE + CON (sin bonos de nivel; sí PC)"
references:
  - book: Core Exxet
    pages: "74, 89, 94, 242"
    section: "Tablas 43 y 47, Armas desproporcionadas y El tamaño de los personajes"
status: revisado
lot: R5
---

## Impacto de la diferencia de tamaño en combate

- **Adversario pequeño (`≤ ½` de tu tamaño):** **`-10` a `HA`**. El penalizador desaparece al usar un ataque en área (*Core Exxet*, p. 89).
- **Adversario diminuto (`≤ 1/10` de tu tamaño):** **`-20` a `HA`** y **`-10` a `HP`**. También se anula en ataques en área.
- **Blanco grande a distancia (`> 2,5 m`):** **`+30` a `HA`** con proyectiles (*Tabla 47*). **No** se aplica contra criaturas con [[acumulacion-de-dano|Acumulación de Daño]].
- **Impactos masivos y peso:** en [[desequilibrio-y-entorno-de-alto-nivel|Impactos]] (*Dominus Exxet*, p. 10), el DJ puede conceder **`+1` a `+6`** al control de `FUE` del defensor si su masa/tamaño es desproporcionadamente superior a la del golpe.
- **Tamaño adulto y niveles (*Core Exxet*, p. 242):** una vez adulto, la categoría de tamaño se calcula siempre con `FUE + CON` **excluyendo los bonos por nivel** (aunque sí se incluyen las mejoras de Puntos de Creación).
- **Armas enormes y gigantes:** el detalle completo de multiplicadores de daño (`×1,5` y `×2`), requisitos de `FUE` (`+2` / `+5`) y penalizador **`-40` esp.** al Turno figura en [[armas-improvisadas-y-de-asedio|Armas Improvisadas, Especiales y de Asedio]].

Para la tabla completa de alturas y escalas de criaturas monstruosas (*Los que Caminaron con Nosotros*, Apéndice I), consulta el artículo de bestiario correspondiente. *(Además, ver [[caracteristicas-y-resistencias|Características y Resistencias]] para el cálculo base del Tamaño.)*
