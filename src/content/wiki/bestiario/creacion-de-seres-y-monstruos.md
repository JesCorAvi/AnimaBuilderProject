---
slug: creacion-de-seres-y-monstruos
title: Creación de Seres y Monstruos
aliases: [Creación de seres, Crear ser, Seres naturales, Seres entre mundos, Ánimas, No muertos, Seres construidos, Elementales, Metamorfismo, Tabla 84, Recuadro XVIII]
namespace: reglas
category: bestiario
bookTheme: core
priority: 96
tldr: "Crear una criatura sigue 10 pasos (Recuadro XVIII, Core Exxet pp. 302–303): fijar tipo (Natural, Entre Mundos, Ánima, No Muerto o Construido) y Gnosis, elegir nivel/categoría, asignar características (máx. 10 sin Habilidades Esenciales), comprar Habilidades Esenciales y Poderes con PD, y completar Mejora Natural, bonos y Resistencias."
tldrSteps:
  - "Elegir tipología (Natural, Entre Mundos, Ánima +100 PD, No Muerto o Construido) y Gnosis mínimo (10+ si no es Natural)."
  - "Fijar características hasta 10 (si nace de conjuro, pagar PD según Tabla 84 y dejar 100–200 PD al criterio del DJ)."
  - "Comprar Habilidades Esenciales y Poderes (elementales pagan −10 PD por poder; −20 Res. y ×2 daño al elemento opuesto)."
  - "Si usa Acumulación de Daño: tope de ¼ PD totales en HA y PV escalados por Múltiplo de Acumulación (Tamaño)."
quickTable:
  caption: "Comparativa de tipos de criatura (Core pp. 303 y LQC p. 172)"
  headers: [Tipología, Gnosis mín., Coste / Regen. inicial, Rasgo clave]
  rows:
    - ["Natural", "0 (rec. 0–10)", "Normal", "Se reproduce; sin tope elemental"]
    - ["Entre Mundos", "10", "Normal", "Cuerpo físico, origen espiritual/ritual"]
    - ["Ánima / Espíritu", "10", "100 PD (+1 Nv)", "Intangible, invisible, POD=CON, sin EV/M"]
    - ["No muerto animado", "10", "Exención física gratis / Reg. 0", "Sin alma; no cura de forma natural"]
    - ["No muerto espectro", "10", "Reglas Ánima (Cuerpo esp. 25 PD)", "Independiente del Flujo; destruido = fin"]
    - ["Ser construido", "10", "Exención física gratis / Reg. 0", "Inmune a Convocatoria (salvo afinidad)"]
infobox:
  tipo: Reglas de diseño (DJ)
  subsistema: Bestiario / Creación de Seres
  libroPrincipal:
    book: Core Exxet
    pages: "302–303"
    section: "Capítulo 26: La Creación de Seres (Recuadro XVIII y Tabla 84)"
  terminosClave: [Natural, Entre Mundos, Ánima, Elemental, Acumulación de Daño, Metamorfismo]
  formulasRapidas:
    - etiqueta: Acumulación de Daño
      formula: "Máx. PD en HA = PD totales / 4  |  PV = base + (PD_PV * Múltiplo)"
    - etiqueta: Ser Elemental (descuento)
      formula: "-10 PD por poder  |  +20 Res. afín / -20 opuesto / ×2 daño opuesto"
authorFaqs:
  - id: faq-ser-hidra-regen
    question: "¿Cómo se diseña una criatura tipo hidra que regenere cabezas o miembros concretos?"
    summary: "Basta con asignar un Nivel de Regeneración adecuado o definir un poder específico con coste en PD y requisito de Gnosis según Los que Caminaron p. 172 (10–30 PD simples, 200–250 PD muy poderosos)."
    sourceRef: "El Círculo de Bardos, 2005; Los que Caminaron con Nosotros, p. 172"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-ser-turak-tamano
    question: "¿Un Turak con Descomunal o un humano con Tamaño Innatural pueden alcanzar tamaño Grande?"
    summary: "El autor indica que sí para el Turak con Descomunal y no para el humano con Tamaño Innatural estándar."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: aclara
  - id: faq-ser-petrificacion
    question: "¿Existe el efecto Petrificación en la creación de seres de Core Exxet?"
    summary: "No. El Complemento Web Vol. 2 (p. 2) elimina oficialmente el efecto Petrificación de las páginas 290 y 297 (y fija en 10 el daño base de los ataques físicos de tamaño Medio)."
    sourceRef: "Complemento Web Vol. 2, p. 2"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "302–303"
    section: "Capítulo 26: Recuadro XVIII y Tabla 84"
  - book: Los que Caminaron con Nosotros
    pages: "172"
    section: "Seres Construidos, Creación de Nuevos Poderes y Metamorfismo"
  - book: Complemento Web Vol. 2
    pages: "2"
  - book: Compilación de los Foros
    pages: "36"
  - book: El Círculo de Bardos
    pages: "2005"
status: revisado
lot: F
---

## Reglas para seres creados por magia (*Tabla 84*)

Un hechicero que engendre una criatura mediante conjuros **no** elige características gratis: las compra con PD (`1–8` = `1–8 PD`, `9` = `10`, `10` = `15`, `11` = `20`, `12` = `30`, `13` = `40` [`GN 5`], `14` = `50` [`GN 15`], `15` = `60` [`GN 25`]). La criatura nunca supera al creador en habilidades intelectuales/conocimiento ni en *Convocatoria*, ni conoce conjuros ajenos a su señor; además, el **DJ** distribuye libremente **`100–200 PD`** de sus poderes o desventajas.

## Elementales, Acumulación de Daño y Metamorfismo

- **Elementales (*Core*, p. 303):** solo *Entre Mundos* o *Ánimas* pueden atarse a un elemento. Pagan **`−10 PD`** en cada poder (solo una vez en poderes compuestos), ganan **`+20`** a resistencias de su elemento, **`−20`** a su opuesto y sufren **`×2` daño** del elemento contrario.
- **Acumulación de Daño:** desarrolla PV mediante el *Múltiplo de Acumulación* por tamaño (también multiplica bonos de categoría, curación y regeneración) y limita su **HA a `¼` de los PD totales**. Ver mecánica completa en [[acumulacion-de-dano|Acumulación de Daño]].
- **Seres Construidos (*LQC*, p. 172):** marionetas, autómatas y golems. Exención física gratuita, *Regeneración 0* (requieren reparación) e inmunes a *Convocatoria* salvo sincronía sobrenatural específica (nunca si son puramente científicos).
- **Metamorfismo (*LQC*, p. 172):** al cambiar de tamaño, divide los PV invertidos (tras restar base de CON y categoría) por el múltiplo antiguo y multiplica por el nuevo. Pasar de defensa convencional a Acumulación convierte los PD invertidos en HP/HE en PV multiplicados por el nuevo tamaño.

:::author-faq{id="faq-ser-hidra-regen"}:::
:::author-faq{id="faq-ser-turak-tamano"}:::
:::author-faq{id="faq-ser-petrificacion"}:::

Consulta también [[gnosis-y-natura|Gnosis y Natura]], [[poderes-y-capacidades-de-monstruo|Poderes y Capacidades de Monstruo]] y [[taxonomia-de-seres-sobrenaturales|Taxonomía de Seres Sobrenaturales]].
