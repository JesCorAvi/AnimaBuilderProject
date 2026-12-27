---
slug: mantenimiento-y-magia-innata
title: Mantenimiento y Magia Innata
aliases: [Mantenimiento, Diario, Zeón retenido, Magia Innata, Conjuro innato, Innata, Sin gastar Zeón]
namespace: reglas
category: magia
bookTheme: arcana
priority: 97
tldr: "Mantener conjuros es innato: el hechizo drena directamente tu reserva de Zeón cada asalto (o cada 24 h en conjuros diarios) sin afectar tu ACT ni impedir que sigas actuando incluso inconsciente o dormido. La Magia Innata permite lanzar 1 conjuro gratis por asalto usando energía ambiental hasta el límite de Zeón de tu ACT Final (Tabla 58)."
tldrSteps:
  - "Para mantenimiento por asalto: restar automáticamente el coste del grado lanzado cada turno posterior mientras el conjuro siga activo."
  - "Para mantenimiento diario: declarar al empezar la jornada si se paga el coste para conservarlo 24 horas."
  - "Para magia innata: comprobar el límite en Tabla 58 según ACT Final; no puedes acumular Zeón ni lanzar otros conjuros ese asalto."
  - "Solo 1 conjuro innato puede mantenerse gratis a la vez (mientras lo hagas no puedes lanzar otro innato)."
quickTable:
  caption: Tabla 58 — Límite de Magia Innata según ACT Final (Core Exxet p. 117)
  headers: [ACT Final del mago, Zeón máx. innato, Notas]
  rows:
    - ["10 – 50", "10 Zeón", "1 conjuro innato/asalto"]
    - ["55 – 70", "20 Zeón", "No acumulas ni lanzas otros"]
    - ["75 – 90", "30 Zeón", "Sin gasto de tu reserva"]
    - ["95 – 110", "40 Zeón", "Solo 1 innato mantenido"]
    - ["115 – 130", "50 Zeón", "Regla aplicable a cada vía"]
    - ["135 – 150", "60 Zeón", "Si hay bono ACT por vía"]
    - ["155 – 180", "70 Zeón", "El DJ puede variar según zona"]
    - ["185 – 200", "80 Zeón", "—"]
    - ["+200", "90 Zeón", "Tope de la tabla"]
infobox:
  tipo: Gestión de energía
  subsistema: Magia
  libroPrincipal:
    book: Core Exxet
    pages: "117, 120"
    section: "Magia innata (Tabla 58) y El mantenimiento de los conjuros"
  terminosClave: [Mantenimiento, Diario, Magia Innata, ACT Final, Conjuro Innato Superior]
  formulasRapidas:
    - etiqueta: Límite de conjuros mantenidos
      formula: "Sin límite mientras quede Zeón en reserva"
    - etiqueta: Innato mantenido
      formula: "1 a la vez gratis (bloquea nuevos innatos)"
authorFaqs:
  - id: faq-mant-proy-predet
    question: "¿Si aplicas Proyección Mágica Determinada a un escudo mantenido, pagas el Zeón cada turno o solo al lanzarlo?"
    summary: "Solo una vez en el momento del lanzamiento. El escudo conserva esa proyección predeterminada mientras siga activo, hasta que lo canceles o sea destruido."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-mant-ver-sobrenatural
    question: "¿Quien tiene Ver lo Sobrenatural detecta automáticamente todos los conjuros mantenidos?"
    summary: "No. Salvo que el efecto sea evidente, no revela que un conjuro esté activo ni quién es mago; para eso se requiere Valoración Mágica."
    sourceRef: "Arcana Exxet, p. 118 (Valoración Mágica contra Ver lo Sobrenatural)"
    sourceType: complemento
    impact: aclara
  - id: faq-mant-erratas-arcana
    question: "¿Qué conjuros de Arcana Exxet tenían errata oficial en su mantenimiento?"
    summary: "Diario de Viaje tiene 15/20/25/30; Maestro de la Guerra tiene 10/15/20/25 (tipo Efecto); y tanto Mezzo Forte como Paz Absoluta no poseen mantenimiento."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Arcana Exxet)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "117, 120"
    section: "Tabla 58 y El mantenimiento de los conjuros"
  - book: Arcana Exxet
    pages: "027, 029, 118–120"
    section: "Metamagia y Zonas Estancas"
  - book: Complemento Web Vol. 3
    pages: "2"
  - book: El Círculo de Bardos
    pages: "13/01/2011"
catalogRefs:
  - magic-table
status: revisado
lot: C
---

## Mantenimiento por asalto y diario

Muchos conjuros permiten prolongar sus efectos tras ser lanzados pagando un coste de Zeón ligado al **grado exacto** en que se lanzaron (`Base / Intermedio / Avanzado / Arcano`).

- **Acción innata sin coste de ACT:** el conjuro drena automáticamente el Zeón de tu reserva cada asalto posterior sin alterar tu **ACT** ni requerir concentración. Sigue activo **incluso si duermes o quedas inconsciente**; para apagarlo debes anularlo conscientemente (o quedarte sin Zeón).
- **Sin tope de conjuros activos:** puedes mantener tantos hechizos simultáneos como soporte tu reserva de Zeón.
- **Mantenimiento diario:** se declara al comienzo de cada jornada y dura **24 horas** hasta el siguiente pago.
- **Efectos modificadores:**
  - En una **Zona Estanca** (*Arcana*, p. 120), el coste de mantenimiento se **duplica** y la regeneración zeónica cae a la mitad.
  - Con un **Ofuda** apropiado de [[teoremas-magicos|Onmyodo]], el mantenimiento se **reduce a la mitad** (pero destruir el Ofuda rompe el conjuro).
  - La esfera *Mantenimiento Añadido* (*Arcana*, p. 027) convierte el pago por asalto en pago cada **5 turnos** y el diario en **semanal** (máx. `POD / 2` conjuros).

:::author-faq{id="faq-mant-proy-predet"}:::
:::author-faq{id="faq-mant-ver-sobrenatural"}:::

## Magia Innata (energía ambiental)

Un mago puede moldear la energía ambiental para lanzar conjuros pequeños **sin gastar su propio Zeón**, siguiendo la *Tabla 58* (*Core*, p. 117):

- **Restricciones del asalto:** mientras lanzas un conjuro innato **no** puedes acumular Zeón ni ejecutar ningún otro hechizo ese turno (salvo con las esferas *Conjuro Innato Superior* o *Doble Conjuro Innato* de [[metamagia-y-esferas|Metamagia y Esferas]]).
- **Mantenimiento innato gratuito:** puedes sostener **un único** conjuro innato sin pagar mantenimiento, pero mientras siga activo **no** podrás lanzar ningún otro conjuro innato (incluso con *Doble Conjuro Innato* el límite de innatos mantenidos sigue siendo **1**).
- **Bonos por vía y entorno:** los bonos de ACT exclusivos de una vía solo cuentan para usar magia innata de esa vía. El DJ puede reducir o ampliar el límite en zonas estancas o muy cargadas de magia.

:::author-faq{id="faq-mant-erratas-arcana"}:::

## Tabla numérica en vivo (`magic.json`)

:::catalog{type="magic-table" filter="magiaInnata" title="Tabla 58 oficial: Magia Innata por ACT" limit="12"}:::

Ver también [[fundamentos-de-la-magia|Fundamentos de la Magia]] y [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]].
