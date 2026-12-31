---
slug: elan-y-dones
title: Elan, Beryls, Shajads y Dones
aliases: [Elan, Beryls, Shajads, Dones, Sincronización, Mikael, Zemial, Uriel, Jedah, Gabriel, Rafael, Erebus, Azrael, Abbadon, Barakiel, Eriol, Edamiel, Meseguis]
namespace: reglas
category: magia
bookTheme: elan
priority: 96
tldr: "El Elan mide de 0 a 100 la sincronización de un alma con una de las 7 Beryls (Hijas de la Luz) o los 7 Shajads (Señores de la Oscuridad). Los puntos de Elan permiten adquirir Dones (sin descontarse del Elan total), sujetos a requisito mínimo y a un tope de sincronizados simultáneos en Gaïa (solo 1 encarnación en Elan 100)."
tldrSteps:
  - "Comprobar si el personaje sincroniza por conducta excepcional o ventaja Elan con una Beryl o Shajad."
  - "Distinguir tramo tenue (<50, más fácil subir/bajar) y tramo especial (≥50, acceso restringido)."
  - "Elegir Dones cumpliendo Elan mínimo y coste (los puntos gastados siguen sumando para el total)."
  - "Si baja el Elan por actos contrarios, se pierden primero los Dones de mayor coste; vigilar el límite en otras deidades (Tabla 83)."
quickTable:
  caption: Tabla 83 — Límites de sincronización de Elan (Core Exxet p. 281)
  headers: [Elan actual, Sincronizados máx. en Gaïa, Límite en otras deidades]
  rows:
    - ["0 – 49", "Ilimitado", "Elan 50"]
    - ["50 – 59", "1.000", "Elan 50"]
    - ["60 – 69", "500", "Elan 40"]
    - ["70 – 79", "100", "Elan 30"]
    - ["80 – 89", "10", "Elan 20"]
    - ["90 – 99", "3", "Elan 10"]
    - ["100", "1 (encarnación)", "Elan 0"]
infobox:
  tipo: Subsistema divino
  subsistema: Elan (Core Exxet)
  libroPrincipal:
    book: Core Exxet
    pages: "280–281"
    section: "Capítulo XXIII: La Luz y las Tinieblas"
  terminosClave: [Elan, Beryl, Shajad, Sincronización, Dones, C'iel, Gaira]
  formulasRapidas:
    - etiqueta: Coste de Dones
      formula: "Suma(coste Dones) ≤ Elan total (no resta del Elan)"
    - etiqueta: Dos grados
      formula: "< 50 (tenue)  |  ≥ 50 (especial / restringido)"
authorFaqs:
  - id: faq-elan-jedah-errata
    question: "¿Qué errata oficial corrige el Elan de Jedah?"
    summary: "El don Señor de las Sombras de Jedah tiene un requerimiento de Elan 65."
    sourceRef: "Complemento Web Vol. 2, p. 2 (Core Exxet p. 267)"
    sourceType: complemento
    impact: errata
  - id: faq-elan-ventaja-core
    question: "¿Qué cambió Core Exxet respecto a la ventaja Elan?"
    summary: "Core Exxet revisó las cantidades de Elan otorgadas por los distintos grados de la ventaja Elan respecto a la primera edición."
    sourceRef: "Complemento Web Vol. 3, p. 3 (Cambios Core Exxet)"
    sourceType: complemento
    impact: matiza
  - id: faq-elan-desventajas
    question: "¿Un poder de Elan que elimina penalizadores suprime por completo desventajas como Vulnerable al dolor?"
    summary: "No. Nunca elimina por completo los efectos derivados de una desventaja de ese tipo."
    sourceRef: "El Círculo de Bardos, 19/06/2020 (Matthew Gaul)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "280–295"
    section: "Capítulo XXIII: Tabla 83 y lista de las 14 potencias"
  - book: Complemento Web Vol. 2
    pages: "2"
  - book: Complemento Web Vol. 3
    pages: "3"
  - book: El Círculo de Bardos
    pages: "19/06/2020"
catalogRefs:
  - elan-deities
status: revisado
lot: C
---

## Mecánica de sincronización y Dones

- **Dos potencias primordiales:** *C'iel* (Luz, representada por las **7 Beryls**: *[[mikael|Mikael]], [[uriel|Uriel]], Gabriel, [[rafael|Rafael]], [[azrael|Azrael]], [[barakiel|Barakiel]], [[edamiel|Edamiel]]*) y *Gaira* (Oscuridad, representado por los **7 Shajads**: *[[zemial|Zemial]], [[jedah|Jedah]], [[meseguis|Meseguis]], [[erebus|Erebus]], [[abbadon|Abbadon]], [[eriol|Eriol]], Noah*). No exigen adoración explícita: se sincroniza actuando en consonancia con sus principios.
- **Gasto sin pérdida:** los puntos invertidos en **Dones** siguen contando para tu total de Elan (`0–100`). Cada don exige un **Elan mínimo** y a veces otro don previo.
- **Pérdida de Elan:** si tus actos reducen tu Elan y el total ya no cubre los Dones adquiridos, se disipan empezando por los de **mayor coste**.
- **Múltiples deidades:** puedes acumular Elan de varias potencias (incluso Beryls y Shajads a la vez), pero superar `50` en una reduce el techo máximo permitido en las demás (*Tabla 83*).
- **Ganancia, pérdida y oposición (*Core Exxet*, pp. 280–281):** cada potencia define qué acciones elevan o reducen su Elan (`+1` a `+5` habitual; infracciones graves restan el doble). Un individuo puede sincronizar simultáneamente con una Beryl y un Shajad siempre que no supere los techos de la *Tabla 83* (a partir de Elan `50`, cada escalón reduce en `-10` el máximo en cualquier otra deidad, hasta `0` en Elan `100`).
- **Errata oficial de Jedah (*CW2*, p. 2):** el don *Señor de las Sombras* exige **Elan `65`**.
- **Uso por el DJ:** *Core Exxet* (p. 281) recomienda reservar el Elan para conductas extraordinarias (sacerdotes, agentes o héroes excepcionales) y permitir llevar el recuento de puntos en secreto.

:::author-faq{id="faq-elan-jedah-errata"}:::
:::author-faq{id="faq-elan-ventaja-core"}:::
:::author-faq{id="faq-elan-desventajas"}:::

## Catálogo en vivo (elan.json)

*(Los dones completos, modificadores `<50`/`≥50` y penalizadores de las 14 deidades se consultan directamente en la pestaña **Ventajas y Elan** de la ficha web.)*

:::catalog{type="elan-deities" title="Las 14 Beryls y Shajads oficiales y número de dones" limit="16"}:::
:::catalog{type="elan-deities" filter="Mikael" title="Ejemplo en vivo: Dones de Mikael (Beryl)" limit="15"}:::

Ver también [[ventajas-desventajas-y-legados|Ventajas, Desventajas y Legados]], [[caracteristicas-y-resistencias|Características y Resistencias]], [[sheele-y-espiritus|Sheele y Espíritus]], [[gnosis-y-natura|Gnosis y Natura]] y [[entidades-superiores-y-dragones|Entidades Superiores y Dragones]].
