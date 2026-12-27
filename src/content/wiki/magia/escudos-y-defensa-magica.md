---
slug: escudos-y-defensa-magica
title: Escudos y Defensa Mágica
aliases: [Escudo Mágico, Escudos sobrenaturales, Cubrir en área, Cubrir a terceros, Parar energía, Ataques de esencia, Ataques en área]
namespace: reglas
category: magia
bookTheme: arcana
priority: 96
tldr: "Un escudo mágico o psíquico usa la Proyección (PM o PP) como defensa pasiva sin penalizadores por ataques múltiples ni por proyectiles (solo le afectan sorpresa, amenazado, ceguera y penalizadores a Toda Acción). Cada golpe detenido resta su daño base a la resistencia del escudo; si se rompe, el ataque entra con el daño sobrante y no se puede combinar con parada o esquiva."
tldrSteps:
  - "Lanzar el escudo (acción pasiva si el conjuro lo es) o mantenerlo activo pagando su mantenimiento."
  - "Ante cada ataque, tirar 1d100 + PM (sin pen. de defensas adicionales) — nunca combinar con HP o HE contra el mismo golpe."
  - "Si detiene el ataque, restar el daño base del golpe a la resistencia actual del escudo."
  - "Si el daño supera el aguante restante, el escudo se rompe y solo pasa la diferencia de daño base."
quickTable:
  caption: Defensa contra ataques sobrenaturales (Core Exxet pp. 98–99 y Arcana p. 118)
  headers: [Tipo de ataque, Parada (HP), Esquiva (HE), Escudo sobrenatural]
  rows:
    - ["Energía intangible", "Imposible (0) sin parar energía", "Normal (con pen. proyectil)", "Normal si detiene energía"]
    - ["Fuego / Frío / Electricidad", "-120 sin parar energía", "Normal (con pen. proyectil)", "Normal"]
    - ["Ataque en área", "-120 sin parar energía", "0 si sale del área; -80 si no", "Normal"]
    - ["Ataque de esencia (RM/RP)", "Ceguera total (-100) si no ve magia/matrices", "Igual (-90 extra si sorpresa)", "Normal si es pasivo/activo previo"]
    - ["Cubrir a 1 tercero", "—", "—", "-40 PM (acción activa/reserva)"]
    - ["Cubrir a varios en área", "—", "—", "-40 PM; daño × blancos"]
infobox:
  tipo: Regla táctica
  subsistema: Combate / Magia / Psíquicos
  libroPrincipal:
    book: Core Exxet
    pages: "98–99"
    section: "Los escudos mágicos y psíquicos / Los ataques sobrenaturales"
  terminosClave: [Escudo sobrenatural, Parar energía, Área, Esencia, Cubrir en área]
  formulasRapidas:
    - etiqueta: Desgaste del escudo
      formula: "Resistencia restante = Resistencia - Daño base del ataque"
    - etiqueta: Cubrir área con 1 escudo
      formula: "PM - 40  |  Daño al escudo = Daño base * N.º protegidos"
authorFaqs:
  - id: faq-esc-roto-def0
    question: "¿Cuando rompen un escudo sobrenatural, recibes el golpe completo como defensa 0?"
    summary: "No. En Compilación de los Foros (p. 34) el autor niega rotundamente comer el ataque con defensa 0 y aclara que el daño extra específico contra escudos se ignora al pasar al cuerpo. En El Círculo de Bardos (20/09/2019) precisa además que solo pasa el daño base sobrante (ej. hacha de 100 contra escudo de 50 → daño base 50) y puedes tirar el dado con habilidad 0."
    sourceRef: "Compilación de los Foros, p. 34; El Círculo de Bardos, 20/09/2019"
    sourceType: foros
    impact: corrige
  - id: faq-esc-guardian
    question: "¿Funciona la habilidad Guardián con escudos mágicos?"
    summary: "No. Guardián no se aplica cuando proteges con escudos mágicos."
    sourceRef: "Compilación de los Foros, p. 37 (Preguntas de Edge)"
    sourceType: foros
    impact: aclara
  - id: faq-esc-cubrir-varios
    question: "¿Al defender a otros de un ataque en área de varios enemigos se tira una vez por turno o por ataque?"
    summary: "Una tirada por cada ataque, y cada defensa para cubrir a terceros cuenta como una acción activa independiente."
    sourceRef: "Compilación de los Foros, p. 37 (Preguntas de Edge)"
    sourceType: foros
    impact: aclara
  - id: faq-esc-redondeo
    question: "¿Cómo afecta el redondeo del daño de armas a las Barreras de Daño y a los escudos?"
    summary: "Para superar Barreras de Daño no se aplica el redondeo; para dañar escudos sobrenaturales, sí."
    sourceRef: "El Círculo de Bardos, 22/02/2025 (General y Stravos)"
    sourceType: circulo_bardos
    impact: matiza
references:
  - book: Core Exxet
    pages: "98–99"
    section: "Los escudos mágicos y psíquicos"
  - book: Arcana Exxet
    pages: "118"
    section: "Cubrir en Área con Escudos Sobrenaturales"
  - book: Compilación de los Foros
    pages: "34, 37"
  - book: El Círculo de Bardos
    pages: "20/09/2019; 22/02/2025"
status: revisado
lot: C
---

## Mecánica de escudos sobrenaturales

Los escudos mágicos (y psíquicos) permiten defender usando **PM** (o **PP**) en lugar de [[ataque-y-defensa|HP o HE]]:
- **Inmunidad a penalizadores habituales:** no reciben negativos por **defensas adicionales** (*Tabla 44*) ni por **proyectiles** (*Tabla 49*). Solo les afectan **sorpresa, amenazado, ceguera parcial/total** y **penalizadores a Toda Acción**.
- **Desgaste:** cada ataque detenido resta su **daño base** de la resistencia del escudo (un enemigo rápido con ataques múltiples lo agota más rápido).
- **Sin doble defensa:** no puedes combinar un escudo con una parada o esquiva contra el mismo golpe.
- **Acumulación de daño:** las criaturas con [[acumulacion-de-dano|Acumulación de Daño]] pueden usar escudos aplicando **`-80`** a su Proyección, pero si la defensa falla pierden su acción.
- **Pifia en escudo mantenido:** no destruye el conjuro; solo resta el nivel de pifia a la PM defensiva. La esfera [[metamagia-y-esferas|Seguridad Defensiva]] evita que una pifia anule el lanzamiento inicial.

:::author-faq{id="faq-esc-roto-def0"}:::
:::author-faq{id="faq-esc-redondeo"}:::

## Cubrir a terceros y cubrir en área

- **Proteger a un aliado (*Core*, p. 98):** exige haber colocado el escudo antes sobre él o reservar iniciativa declarándolo antes de la tirada. Aplica **`-40` a PM**. Si el escudo falla, el ataque continúa y el aliado conserva su propia defensa.
- **Cubrir a varios ante un ataque en área (*Arcana Exxet*, p. 118):** tiras **una sola defensa** con **`-40` a PM** (también para ti mismo), pero el escudo recibe el **`Daño base × número de blancos protegidos`** (incluyéndote). Los protegidos deben estar próximos entre sí.

:::author-faq{id="faq-esc-guardian"}:::
:::author-faq{id="faq-esc-cubrir-varios"}:::

## Parar energía, áreas y ataques de esencia

- **Dañar energía vs. basado en energía:** un arma mágica que *daña energía* sigue siendo física (puede pararse normalmente). En cambio, una descarga intangible de **Energía pura** reduce la parada normal a **`0`**, salvo que el defensor posea un arma capaz de dañar energía, [[habilidades-del-ki|habilidades de Ki]] (*Extrusión de presencia* / *Extensión del aura*), [[nemesis|Extrusión de vacío]] o un escudo apto. Los ataques de **fuego, frío o electricidad** imponen **`-120`** a parada si no puedes parar energía.
- **Ataques en área:** parar sin capacidad de parar energía sufre **`-120`**. Esquivar no tiene penalizador si tu movimiento máximo te permite **salir realmente del área** en un asalto (si el espacio lo impide o no llegas, **`-80`**).
- **Ataques de esencia:** los efectos que exigen **RM/RP** sin componente físico visible imponen **ceguera total** a quien no perciba magia (o matrices psíquicas), más **`-90`** si son inesperados.

Consulta también [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]], [[dano-y-armadura|Daño y Armadura]], [[uso-y-proyeccion-psiquica|Uso y Proyección Psíquica]] y [[mantenimiento-y-poderes-innatos|Mantenimiento y Poderes Innatos]].
