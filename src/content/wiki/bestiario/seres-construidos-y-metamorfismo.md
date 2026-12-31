---
slug: seres-construidos-y-metamorfismo
title: Seres Construidos, Metamorfismo y Nuevos Poderes
aliases: [Seres construidos, Metamorfismo, Metamorfismo y PV, Creación de nuevos poderes, Valores de Gnosis orientativos]
namespace: reglas
category: bestiario
bookTheme: core
priority: 92
tldr: "Los que Caminaron con Nosotros (p. 172) fija tres reglas complementarias de creación: los Seres Construidos (Exención física gratis, Reg. 0 e inmunes a Convocatoria salvo sincronía sobrenatural), el recálculo de PV al cambiar de tamaño con Metamorfismo (dividiendo por el múltiplo antiguo y multiplicando por el nuevo) y el rango orientativo para inventar poderes nuevos (10–30 PD simples a 200–250 PD muy poderosos)."
tldrSteps:
  - "Para Seres Construidos, usar base Entre Mundos con Exención física gratuita, Reg. 0 e inmunidad a Convocatoria (salvo afinidad mística)."
  - "Si una criatura con Acumulación cambia de tamaño, restar PV base (CON + Categoría), dividir por el múltiplo viejo y multiplicar por el nuevo."
  - "Si alterna entre defensa convencional y Acumulación, convertir los PD de HP/HE en PV multiplicados por el nuevo múltiplo."
  - "Al inventar poderes de monstruo nuevos, asignar 10–30 PD para efectos menores y 200–250 PD para capacidades extremas."
quickTable:
  caption: "Reglas de Los que Caminaron con Nosotros p. 172"
  headers: [Regla, Base / Fórmula, Límite o excepción]
  rows:
    - ["Seres construidos", "Entre Mundos + Exención física + Reg. 0", "Inmune Convocatoria (nunca si 100 % científico)"]
    - ["Valores de Gnosis", "Guía orientativa para DJ", "Obligatorios solo en seres creados con magia"]
    - ["Nuevos poderes (simples)", "10–30 PD + GN acorde", "Sin tabla cerrada; criterio DJ"]
    - ["Nuevos poderes (extremos)", "200–250 PD + GN acorde", "Sin tabla cerrada; criterio DJ"]
    - ["Metamorfismo (tamaño)", "(PV - Base) / Múlt_viejo × Múlt_nuevo", "Mantiene heridas escaladas"]
    - ["Convencional ↔ Acumulación", "PD de HP/HE × Múlt_nuevo", "No supera topes de Ataque/Defensa"]
infobox:
  tipo: Reglas avanzadas de criaturas
  subsistema: Bestiario (LQC)
  libroPrincipal:
    book: Los que Caminaron con Nosotros
    pages: "172"
    section: "Capítulo III: Habilidades y Poderes"
  terminosClave: [Seres construidos, Metamorfismo, Múltiplo de Acumulación, Sincronía, Nuevos poderes]
  formulasRapidas:
    - etiqueta: Cambio de tamaño en Acumulación
      formula: "PV_nuevo = Base + ((PV_actual - Base) / Múlt_antiguo) * Múlt_nuevo"
    - etiqueta: Paso Defensa → Acumulación
      formula: "PV_extra = PD_invertidos_en_HP_o_HE * Múlt_nuevo"
authorFaqs:
  - id: faq-sc-gnosis-libre
    question: "¿Está obligado el DJ a respetar los mínimos de Gnosis de cada poder en sus propios PNJ?"
    summary: "No. LQC p. 172 aclara que son orientativos para el DJ; solo las criaturas engendradas por conjuros (como Crear Ser) deben cumplir estrictamente los requisitos de Gnosis."
    sourceRef: "Los que Caminaron con Nosotros, p. 172"
    sourceType: complemento
    impact: aclara
references:
  - book: Los que Caminaron con Nosotros
    pages: "172"
    section: "Seres Construidos, Sobre los Valores de Gnosis, Creación de Nuevos Poderes y Metamorfismo"
status: revisado
lot: R11
---

## Seres Construidos y sincronía de convocatoria

Los **seres construidos** (autómatas, golems, marionetas) forman una subcategoría de *Entre Mundos*. Reciben gratis **Exención física**, arrancan con **Regeneración `0`** (solo se reparan) y son **inmunes a Convocatoria** por quedar fuera del [[cosmologia-y-la-vigilia|Flujo de Almas]]. Solo alguien cuya esencia sincronice con el elemento sobrenatural empleado en su creación (p. ej., chamán Jayán con un *[[humbaba|Humbaba]]*, o *Sangre Antigua* con autómatas de [[solomon|Sólomon]]) puede ignorar esta inmunidad; los diseños puramente científicos nunca son convocables. Ver [[reglas-de-constructos-y-golems|Reglas de Constructos y Golems]].

## Metamorfismo y Puntos de Vida (p. 172)

- **Entre dos tamaños de Acumulación:** se resta la base de `CON` y Categoría, se divide entre el *Múltiplo de Acumulación* previo y se multiplica por el nuevo (ver [[acumulacion-de-dano|Acumulación de Daño]] y [[comparativa-de-tamanos-y-escala|Comparativa de Tamaños]]). Así se conserva el daño recibido de forma proporcional.
- **Entre defensa convencional y Acumulación:** los `PD` gastados en `HP` o `HE` se multiplican por el nuevo múltiplo para obtener `PV` (y a la inversa al pasar a defensa normal, respetando siempre los topes máximos de Ataque y Defensa).

## Valores de Gnosis y nuevos poderes

:::author-faq{id="faq-sc-gnosis-libre"}:::

Cuando un poder no figure en *Core Exxet* ni en *LQC*, el DJ fija su coste orientativo entre **`10–30 PD`** (efectos menores o situacionales) y **`200–250 PD`** (capacidades muy poderosas o desequilibrantes), asignándole un `GN` coherente.

Consulta [[creacion-de-seres-y-monstruos|Creación de Seres y Monstruos]] y [[poderes-y-capacidades-de-monstruo|Poderes y Capacidades de Monstruo]].
