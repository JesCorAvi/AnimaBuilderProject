---
slug: fundamentos-de-la-magia
title: Fundamentos de la Magia
aliases: [Don, El Don, Zeón, ACT, Nivel de Magia, NM, Regeneración zeónica, Valoración mágica, Contenedores, Amplificadores, Múltiplos de ACT]
namespace: reglas
category: magia
bookTheme: arcana
priority: 99
tldr: "Lanzar conjuros exige poseer El Don (o Don Incompleto). El poder mágico se apoya en tres pilares: Reserva de Zeón (energía máxima según POD + PD en grupos de 5), ACT (Zeón acumulado por asalto y regeneración diaria base) y Nivel de Magia (NM según INT para aprender vías, sub-vías o esferas metamágicas)."
tldrSteps:
  - "Comprobar El Don y calcular Zeón base (Tabla 55) y ACT base (Tabla 56) según Poder."
  - "Multiplicar ACT base por el número de múltiplos de ACT (mínimo 1); regeneras tu ACT Final de Zeón al día."
  - "Determinar tu Nivel de Magia (NM) máximo según Inteligencia (Tabla 59)."
  - "Repartir NM en vías, sub-vías, conjuros seleccionados o esferas del Arcana Shephirah."
quickTable:
  caption: Valores clave de Zeón, ACT y Nivel de Magia (Core Exxet Tablas 55, 56 y 59)
  headers: [Atributo, Zeón base (POD), ACT base (POD), NM máx. (INT)]
  rows:
    - ["5", "70", "5", "0"]
    - ["7", "95", "5", "20"]
    - ["8", "110", "10", "30"]
    - ["9", "120", "10", "40"]
    - ["10", "135", "10", "50"]
    - ["12", "160", "15", "100"]
    - ["15", "200", "20", "300"]
    - ["16", "215", "25", "400"]
    - ["18", "240", "30", "600"]
    - ["20", "265", "35", "800"]
infobox:
  tipo: Subsistema central
  subsistema: Magia
  libroPrincipal:
    book: Core Exxet
    pages: "114–118, 122–123"
    section: "Capítulo XI: La Magia"
  terminosClave: [Don, Zeón, ACT, Nivel de Magia, Regeneración Zeónica, Valoración Mágica]
  formulasRapidas:
    - etiqueta: ACT Final
      formula: "ACT_base(POD) * multiplos_ACT"
    - etiqueta: Regeneración zeónica
      formula: "(ACT_final * suma_multiplicadores) + bonos_planos"
    - etiqueta: Ocultar poder acumulando
      formula: "Valoración Mágica - (2 * Zeón acumulado)"
authorFaqs:
  - id: faq-mag-regen-mult
    question: "¿Cómo se acumulan varios multiplicadores y bonos planos de Regeneración Zeónica?"
    summary: "Según Arcana Exxet, los multiplicadores se suman entre sí en lugar de multiplicarse (dos efectos de ×2 equivalen a ×3), y los bonos planos (como Regeneración Zeónica Avanzada o un amplificador) se aplican después."
    sourceRef: "Arcana Exxet, p. 118 (Reglas Opcionales)"
    sourceType: complemento
    impact: aclara
  - id: faq-mag-seres-creados
    question: "¿Un ser creado con magia puede regenerar Zeón por sí mismo para crear otros seres?"
    summary: "No. Solo los seres con alma regeneran Zeón de forma natural. Un constructo o entidad creada requiere que su creador le transfiera Zeón manualmente y, si llega a tener alma propia, no está ligada automáticamente a él."
    sourceRef: "El Círculo de Bardos, 16/06/2022 (Discord Internacional)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-mag-vm-errata
    question: "¿De qué característica depende la habilidad secundaria Valoración Mágica?"
    summary: "De Poder (POD), junto con Arte y Música (corregido frente a versiones previas de la edición revisada)."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Core p. 49/51/52)"
    sourceType: complemento
    impact: errata
  - id: faq-mag-arcana-nm-ref
    question: "¿Qué tabla de Nivel de Magia cita erróneamente Arcana Exxet p. 7?"
    summary: "La referencia correcta es la Tabla 59 de Core Exxet (Tabla 56 en la edición original de Anima Beyond Fantasy)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Arcana Exxet p. 7)"
    sourceType: complemento
    impact: errata
  - id: faq-mag-mea-tablas
    question: "¿Reducen los Maestros en Armas o Estilos el coste de tablas sobrenaturales como Proyección Mágica?"
    summary: "No. Esas reducciones no se aplican a tablas sobrenaturales de Proyección Mágica o Psíquica."
    sourceRef: "El Círculo de Bardos, 14/06/2020 (Hringham)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "114–118, 122–123"
    section: "Tablas 55, 56, 59, 62 y 63"
  - book: Arcana Exxet
    pages: "008–011, 118–120"
    section: "Aprendizaje, Múltiplos de Regeneración y Ambientes"
  - book: Complemento Web Vol. 2
    pages: "1"
  - book: Complemento Web Vol. 3
    pages: "2"
  - book: El Círculo de Bardos
    pages: "14/06/2020; 16/06/2022"
catalogRefs:
  - magic-table
status: revisado
lot: C
---

## Los tres pilares: Zeón, ACT y Nivel de Magia

- **El Don:** rasgo innato necesario para usar conjuros (ver [[ventajas-desventajas-y-legados|Ventajas, Desventajas y Legados]]). La variante *Don Incompleto* habilita *Valoración Mágica* y ventajas *Con Don*, pero con restricciones propias.
- **Zeón (Reserva mágica):** energía mística máxima. Parte de la *Tabla 55* según **POD** y aumenta comprando con **PD** en bloques de **5 puntos** (es decir, invertir 10 PD a coste 1 añade `+100` Zeón). Recomendación orientativa de *Core Exxet*: mantener una reserva aproximada de `10 × ACT`.
- **ACT (Acumulación por Turno):** velocidad a la que reúnes Zeón por asalto. Todo personaje parte con **1 múltiplo de ACT**; comprar múltiplos adicionales con **PD** multiplica `ACT_base(POD)`.
- **Regeneración zeónica diaria:** recuperas tu **ACT Final** cada día de descanso. *Arcana Exxet* (p. 011) añade la compra de **Múltiplos de Regeneración Zeónica** a **mitad del coste en PD** de un múltiplo de ACT (aumenta solo la regeneración, no la acumulación en combate).
- **Transferencia de Zeón:** dos seres con el Don en contacto (o a distancia con la esfera *Transmisión de Magia*) pueden cederse Zeón al ritmo del **ACT Final** del donante.

:::formula{label="Relación base de magia"}
ACT Final = ACT_base(POD) × Múltiplos de ACT
Regeneración diaria = (ACT_final × Suma de multiplicadores) + Bonos planos
:::

:::author-faq{id="faq-mag-regen-mult"}:::
:::author-faq{id="faq-mag-seres-creados"}:::

## Contenedores y amplificadores mágicos

- **Contenedores (pilas):** almacenan Zeón (habitualmente 50–100, hasta 500+ en artefactos mayores). No se regeneran solos; se cargan y drenan al ritmo del **ACT** del mago en contacto.
- **Amplificadores:** otorgan de **`+5` a `+25` al ACT Final** y **también aumentan la regeneración zeónica**. **No se apilan entre sí** (solo puede usarse un amplificador a la vez), pero sí combinan con objetos que suban **POD**.

## Valoración mágica y detección

**Valoración Mágica** (secundaria basada en **POD**) permite detectar magia, analizar conjuros (*Tabla 63*: Fácil = naturaleza, Media = Nv 20, Difícil = Nv 40, Muy Difícil = Nv 60, Absurdo = Nv 70, Casi Imposible = Nv 80, Imposible = Nv 90, Inhumano = Nv 100) y ocultar tu propia aura de forma pasiva:

| Distancia / Entorno (*Tabla 62*) | Mod. | Resultado enfrentado (Ocultación) | Efecto |
| --- | ---: | --- | --- |
| > 20 m / > 50 m | `-20` / `-40` | `+41` a `+80` | Percibe presencia de aura mágica |
| > 100 m / > 1 km | `-80` / `-120` | `+81` o más | Estima el potencial relativo |
| Ambiente ligera / fuertemente cargado | `-40` / `-80` | Acumulando Zeón | **`-2` × Zeón acumulado** a ocultar |

*Arcana Exxet* (p. 118) aclara que la ventaja **Ver lo Sobrenatural** no revela automáticamente a un mago ni sus conjuros mantenidos discretos: para identificarlos sigue haciendo falta **Valoración Mágica**. Ver también [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]].

:::author-faq{id="faq-mag-vm-errata"}:::
:::author-faq{id="faq-mag-arcana-nm-ref"}:::
:::author-faq{id="faq-mag-mea-tablas"}:::

## Aprendizaje mágico y Nivel de Magia (Arcana Exxet, pp. 008–009)

Tener NM libre no otorga conjuros instantáneamente en partida: aprender una nueva vía o conjuro requiere estudio, salvo si el personaje empieza ya creado (orientación *Core*: hasta ½ de su NM para arquetipo *Místico*, ¼ para mixtos).

- **Modificadores de aprendizaje (*Arcana*, p. 008):** Instructor (`+1 grado`), Maestro (`+2 grados`), textos místicos (`+1 grado`), entorno de poder muy alto (`+1 grado`), estudio parcial no dedicado (`-1 grado`).
- **Aprender esferas metamágicas:** equivale a estudiar un conjuro de nivel `10 × Requisito de nivel` de la esfera (ver [[metamagia-y-esferas|Metamagia y Esferas]]). Para las tablas íntegras consulta [[aprendizaje-magico-y-maestros|Aprendizaje Mágico y Maestros]] y [[valoracion-deteccion-y-analisis-magico|Valoración, Detección y Análisis Mágico]].

:::catalog{type="magic-table" filter="nivelMagia" title="Tabla 59 completa: Nivel de Magia máximo por INT (magic.json)" limit="25"}:::

Continúa en [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]], [[mantenimiento-y-magia-innata|Mantenimiento y Magia Innata]] y [[vias-de-magia-y-subvias|Vías de Magia y Sub-vías]].
