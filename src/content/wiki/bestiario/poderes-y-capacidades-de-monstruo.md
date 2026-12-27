---
slug: poderes-y-capacidades-de-monstruo
title: Poderes y Capacidades de Monstruo
aliases: [Poderes de monstruo, Habilidades esenciales, Exención física, Ataque independiente, Imparable, Reflejar ataques, Reducción de daño, Inmunidad crítica, Existencia compacta, Espacio cerrado, Barreras existenciales, Daño existencial, Desventajas de criatura]
namespace: reglas
category: bestiario
bookTheme: core
priority: 94
tldr: "Las criaturas sustituyen las ventajas/desventajas de PC por Habilidades Esenciales y Poderes de Monstruo comprados con PD y sujetos a mínimos de Gnosis (Core Exxet pp. 304–316 y Los que Caminaron pp. 173–179). Las 198 esenciales y 494 opciones de poder viven estructuradas en creatures.json y en el Creador de Criaturas de la app."
tldrSteps:
  - "Seleccionar primero Habilidades Esenciales (características sobrehumanas/sobrenaturales/divinas, Don, acceso psíquico, Exención física, Inmunidades o desventajas)."
  - "Añadir Poderes de Combate, Varios, Mágicos/Psíquicos o Divinos (GN 30–45) respetando costes en PD y prohibiciones elementales."
  - "Para ataques naturales, calcular daño por tamaño (Base Medio = 10 tras errata Vol. 2 p. 2) y usar el Creador de Criaturas integrado sin duplicar listas."
quickTable:
  caption: "Poderes destacados de Los que Caminaron con Nosotros (pp. 173–179)"
  headers: [Poder / Grupo, Coste PD, GN mín., Efecto táctico]
  rows:
    - ["Ataque independiente", "20 PD", "5", "Ataca incluso puesto a la defensiva"]
    - ["Imparable (-80/-60/-40 def)", "20/40/60", "0/10/30", "No pierde acción (salvo crítico)"]
    - ["Reflejar ataques (Dist./CaC)", "30 / 40", "10 / 15", "Redirige golpe renunciando a contraataque"]
    - ["Reducción de daño (-10 a -50)", "30–140", "10–35", "Resta daño base de cada ataque recibido"]
    - ["Estilo defensivo", "20 PD", "5", "Anula ataques extra para evitar pen. def."]
    - ["Maestría sobrenatural (+1 a +5)", "20–80", "10–35", "Añadidos gratis en conjuros de una vía"]
    - ["Barrera existencial", "50 PD", "35+", "Tope de PV por impacto (GN igual lo ignora)"]
    - ["Daño existencial", "40 PD", "30", "Daño recuperado como sacrificio (10 PV/día)"]
infobox:
  tipo: Catálogo de reglas (DJ)
  subsistema: Bestiario / Criaturas
  libroPrincipal:
    book: Core Exxet
    pages: "304–316"
    section: "Capítulo 26: Habilidades Esenciales y Poderes"
  terminosClave: [Habilidades Esenciales, Exención física, Poderes de Combate, Poderes Divinos, Barreras Existenciales]
  formulasRapidas:
    - etiqueta: Límites de características (Esenciales)
      formula: "Normal: 10 | Sobrehum.: 13 (20 PD) | Sobrenat.: 15 (40 PD) | Div.: ∞ (80 PD)"
    - etiqueta: Barreras existenciales máx.
      formula: "GN 35: 2 | GN 40: 3 | GN 45: 5"
authorFaqs:
  - id: faq-pod-ojos-muerte-barreras
    question: "¿Ojos de la Muerte (u efectos similares) atraviesa Barreras Existenciales?"
    summary: "Depende del Gnosis de la entidad: el autor aclara que frente a Barreras Existenciales de un Gnosis no muy excesivo sí puede ignorarlas."
    sourceRef: "Compilación de los Foros, p. 37 (preguntas varias)"
    sourceType: foros
    impact: matiza
  - id: faq-pod-miedos-cardinales
    question: "¿Qué erratas afectan a Miedos Cardinales, Lagor, Silfo y Hecatondies?"
    summary: "El Complemento Web Vol. 2 (p. 2) corrige: miedo cardinal Maiyer (RM/RP vs 140), Lagor (Escaneo de zona RP 100 / Detección mov. RF 120), Silfos (sin Reacción Incrementada) y Hecatondies (Vuelo místico 12)."
    sourceRef: "Complemento Web Vol. 2, p. 2"
    sourceType: complemento
    impact: errata
  - id: faq-pod-poder-psi-natural
    question: "¿El poder de monstruo Poder Psíquico Natural puede usar HA, HD o PM en lugar de Proyección Psíquica?"
    summary: "No: siempre usa Proyección Psíquica salvo que la criatura compre una tabla específica de sustitución."
    sourceRef: "El Círculo de Bardos, 20/09/2019"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "304–316"
    section: "Habilidades Esenciales, Desventajas y Poderes"
  - book: Los que Caminaron con Nosotros
    pages: "173–179"
    section: "Capítulo 3: Nuevas Habilidades Esenciales y Poderes"
  - book: Complemento Web Vol. 2
    pages: "2"
  - book: Compilación de los Foros
    pages: "37"
  - book: El Círculo de Bardos
    pages: "20/09/2019"
status: revisado
lot: F
---

## Habilidades Esenciales y Desventajas (*Core*, pp. 304–305)

- **Límites de atributos:** *Sobrehumanas* (hasta `13`, `20 PD`), *Sobrenaturales* (hasta `15`, `40 PD`), *Divinas* (sin tope, `80 PD`; físicas `GN 30`, anímicas `GN 35`).
- **Exención física (`50 PD`, `GN 20`):** agrupa *Sin inconsciencia, Incansable, No respira, No se alimenta, No duerme, Inmune a venenos/enfermedades naturales* e *Inmune a climas*. Recuerda que *Incansable* impide gastar Cansancio para potenciar tiradas físicas.
- **Desventajas esenciales:** no hay límite de elecciones (*Vicio racial +10*, *Miembros atrofiados +20*, *Ciego +20*, *Necesidad física/extrema +10/+20*, *Vulnerabilidad elemental +50 % / ×2* = `+10 / +20 PD`, *Vulnerable a tipo de ataque +20 PD*, y en *LQC* p. 173 *Vulnerable al daño* `-30`/bono — muere con cualquier crítico — y *Punto vulnerable adicional*).
- **Novedades *LQC* (`p. 173`):** *Inmune al dolor* (`20 PD`), *Poder innato* (calcula Ki solo por `POD`, `20 PD`), *Sentido del peligro* (`40 PD`, `GN 20`) y equivalentes de ventajas mágicas/psíquicas.

## Poderes tácticos y divinos (*LQC*, pp. 173–179)

Además de los poderes físicos/elementales/sobrenaturales base de *Core* (`pp. 306–316`), *Los que Caminaron con Nosotros* incorpora herramientas para jefes finales y seres de alto nivel:
- **Combate:** *Ataque adicional independiente, Ataque retardado, Ataque camuflado, Ataque mantenido, Imparable, Reflejar ataques, Arma natural a distancia, Impactos de fuerza, Ataque automático condicionado, Bonos a la rotura, Crítico automático, Acumular ataque, Ataques adicionales aleatorios (D5/D10), Carga natural, Reducción de daño, Estilo defensivo* y *Escudo (físico o místico hasta irrompible)*.
- **Varios y mágicos:** *Visión radial/gnóstica, Ojos de la realidad, Planear, Efecto permanente, Transformación/evolución, Maestría sobrenatural, Magia natural* y *Mente sistemática*.
- **Divinos (`GN 30–45`):** *Inmunidad crítica, Existencia compacta, Espacio cerrado, Barreras existenciales* (`50 PD`, frenan todo exceso de daño salvo contra `GN ≥` propio) y *Daño existencial* (`40 PD`, curación de sacrificio `10 PV/día`).

:::author-faq{id="faq-pod-ojos-muerte-barreras"}:::
:::author-faq{id="faq-pod-miedos-cardinales"}:::
:::author-faq{id="faq-pod-poder-psi-natural"}:::

> **Sin duplicación:** las **198 habilidades esenciales** y **494 opciones de poderes** están indexadas en `src/data/creatures.json` y listas para usar en el **Creador de Criaturas** del Bestiario de la app.

Ver también [[creacion-de-seres-y-monstruos|Creación de Seres y Monstruos]], [[gnosis-y-natura|Gnosis y Natura]] y [[taxonomia-de-seres-sobrenaturales|Taxonomía de Seres Sobrenaturales]].
