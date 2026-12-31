---
slug: gnosis-y-natura
title: Gnosis y Natura
aliases: [Gnosis, Natura, Escala de Gnosis, Auspice, Áuspice, Avatar, Inmortalidad, Caminar entre mundos, Presencia sobrenatural]
namespace: reglas
category: bestiario
bookTheme: elan
priority: 99
tldr: "El Gnosis (0–50) mide el peso de un ser en la realidad espiritual y el Flujo de Almas; otorga habilidades acumulativas desde Gnosis 25 (Poderes de monstruo libres) hasta Gnosis 50 (divinidad y concesión de Elan). La Natura (0, +5 o +10 en las razas jugables) refleja el grado de atadura sobrenatural de un ser natural."
tldrSteps:
  - "Comprobar la Natura base del personaje (0 humanos/Nephilim/Jayán/Tuan Dalyr; +5 razas místicas; +10 Ebudan puros)."
  - "Asignar Gnosis según tipo (Naturales 0–10; PJ recomendados 10; Entre Mundos y Ánimas mínimo 10; entidades casi divinas 35–50)."
  - "Aplicar los rasgos acumulativos de Gnosis 25–50 (salvo Bonos de Creación, que no se apilan entre tramos)."
quickTable:
  caption: "Escala de Gnosis 0–50 (Core Exxet pp. 296–297)"
  headers: [Gnosis, Referencia típica, Rasgo principal desbloqueado, Bono creación]
  rows:
    - ["0 – 5", "Naturales / razas místicas", "Sin efectos mecánicos (Natura 0/5/10)", "—"]
    - ["10 – 20", "PJ (10), espíritus/EM menores", "Mínimo de Entre Mundos y Ánimas", "—"]
    - ["25", "Espíritus/EM mayores", "Compra libre de poderes de monstruo", "—"]
    - ["30", "Dragones, ángeles/demonios", "Percepción expandida; Control elem. ⅓/⅙", "1 PC / 50 PD"]
    - ["35", "Semidioses / potencias menores", "Inmortal (solo muere vs GN−25); Infl. real.", "3 PC / 150 PD"]
    - ["40", "Grandes potencias", "Áuspice (+10/5 GN); Avatar (−5/−10 Nv, −15 GN)", "6 PC / 300 PD"]
    - ["45", "Dioses menores", "Caminar entre mundos; reencarna", "10 PC / 500 PD"]
    - ["50", "Deidades mayores", "Casi omnipotencia; otorga Elan pleno", "15 PC / 750 PD"]
infobox:
  tipo: Regla metafísica
  subsistema: Bestiario / Presencia Sobrenatural
  libroPrincipal:
    book: Core Exxet
    pages: "296–297"
    section: "Capítulo 24: Presencia Sobrenatural (Gnosis)"
  terminosClave: [Gnosis, Natura, Inmortal, Áuspice, Avatar, Flujo de Almas]
  formulasRapidas:
    - etiqueta: Matar a un Inmortal (GN ≥ 35)
      formula: "Atacante requiere Gnosis ≥ (Gnosis del Inmortal - 25)"
    - etiqueta: Áuspice enfrentado (GN ≥ 40)
      formula: "+10 por cada 5 puntos de Gnosis sobre el rival"
    - etiqueta: Control elemental (GN ≥ 30)
      formula: "floor(GN / 3) intensidades afín  |  floor(GN / 6) otras"
authorFaqs:
  - id: faq-gno-no-absoluto
    question: "¿Los valores de Gnosis publicados en Bestiario y Los que Caminaron son reglas rígidas?"
    summary: "No. Los que Caminaron con Nosotros (p. 172) aclara que sirven como guía orientativa para el DJ; únicamente los seres creados por magia (como un conjuro de Crear Ser) están obligados estrictamente a cumplir los mínimos de Gnosis indicados."
    sourceRef: "Los que Caminaron con Nosotros, p. 172 (Sobre los Valores de Gnosis)"
    sourceType: complemento
    impact: aclara
  - id: faq-gno-sin-gnosis-auspice
    question: "¿Cómo funciona Áuspice (Gnosis 40+) frente a entidades sin Gnosis o ajenas a sus reglas?"
    summary: "En Compilación de los Foros (p. 17) se explica que las entidades especiales que ignoran las reglas de Gnosis (como los Godkillers o casos excepcionales fuera del Flujo) no reciben el penalizador frente a Áuspice: este simplemente no surte efecto contra ellas."
    sourceRef: "Compilación de los Foros, p. 17"
    sourceType: foros
    impact: aclara
  - id: faq-gno-jared-anulador
    question: "¿Qué bloquea exactamente el poder Anulador Divino (como el del Legislador Jared Apocrytus)?"
    summary: "Anula los poderes sobrenaturales que requieren un Gnosis elevado para ser adquiridos o activados (no todo poder de monstruo ni la ventaja Don por sí sola)."
    sourceRef: "Compilación de los Foros, p. 36 (Prometheus)"
    sourceType: foros
    impact: aclara
  - id: faq-gno-convocar-alto
    question: "¿Puede un jugador convocar y atar normalmente a criaturas con Gnosis mayor de 35?"
    summary: "No. Core Exxet impide atar criaturas con Gnosis superior a 35; en El Círculo de Bardos se ratifica que cualquier artefacto que insinúe lo contrario contiene una errata y que convocar entidades tan altas solo procede por trama si el DJ lo autoriza."
    sourceRef: "El Círculo de Bardos, Parte II (2020) y 2019"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "296–297"
    section: "Capítulo 24: Presencia Sobrenatural"
  - book: Los que Caminaron con Nosotros
    pages: "172"
    section: "Sobre los Valores de Gnosis"
  - book: Compilación de los Foros
    pages: "17, 36"
  - book: El Círculo de Bardos
    pages: "2019; Parte II (2020)"
catalogRefs:
  - races
status: revisado
lot: F
---

## Diferencia entre Gnosis y Natura

- **Natura (`0`, `+5`, `+10`):** mide cuán sobrenatural es la raza de origen en el nacimiento (*Humanos, Nephilim, Jayán, [[alberia|Tuan Dalyr]]*: `0`; *[[cultura-sylvain|Sylvain]], [[cultura-danjayni|D'Anjayni]], [[cultura-daimah|Daimah]], [[cultura-dukzarist|Duk'zarist]], Devah, [[cultura-vetala|Vetala]], Turak*: `+5`; *[[cultura-ebudan|Ebudan]] puros*: `+10`). Determina el nivel de los PP si se sacrifica esa vida ([[creacion-y-forja-de-artefactos|Creación de Artefactos]], *Prometheus* `p. 011`).
- **Gnosis (`0–50`):** mide la importancia existencial en el [[cosmologia-y-la-vigilia|Flujo de Almas]]. Los personajes jugadores suelen tener **Gnosis `10`** (héroes singulares); los *Seres entre Mundos* y *Ánimas* parten siempre de un mínimo de **`10`**.

:::author-faq{id="faq-gno-no-absoluto"}:::

## Poderes acumulativos por escalón (Core, p. 297)

Cada tramo incluye los poderes de los anteriores, **excepto** los *Bonos de Creación* (`+1` a `+15 PC` / `+50` a `+750 PD`):
- **Gnosis 35 (*Influir en la realidad / Inmortal / Presencia*):** altera objetos inanimados con Presencia `< 2 × GN` (no en contacto con seres vivos, `GN` veces/día). Al bajar de *Entre la Vida y la Muerte*, queda inconsciente en lugar de morir salvo frente a un ser con al menos **`GN − 25`**.
- **Gnosis 40 (*Áuspice / Avatar*):** éxito automático en secundarias sin conocimiento ni oposición (sin superar *Inhumano*) y **`+10` cada `5` de Gnosis** en enfrentamientos. Proyecta `⌊GN/10⌋` avatares (`−5/−10` niveles, `−15 GN`, nunca dos en el mismo sitio).
- **Gnosis 45 (*Caminar entre mundos*):** viaja entre el mundo material, el espiritual y la [[cosmologia-y-la-vigilia|Vigilia]]; puede reaparecer tras morir salvo si destruyen su alma o lo mata un Gnosis superior.
- **Gnosis 50:** umbral clásico para otorgar [[elan-y-dones|Elan]] pleno (aunque algunos dioses menores de `GN 45` conceden dones limitados).

:::author-faq{id="faq-gno-sin-gnosis-auspice"}:::
:::author-faq{id="faq-gno-jared-anulador"}:::
:::author-faq{id="faq-gno-convocar-alto"}:::

## Natura racial en vivo (races.json)

:::catalog{type="races" title="Razas jugables y Nephilim oficiales (21 entradas)" limit="25"}:::

Consulta también [[creacion-de-seres-y-monstruos|Creación de Seres y Monstruos]], [[entidades-superiores-y-dragones|Entidades Superiores y Dragones]] y [[razas-y-nephilim|Razas y Nephilim]].
