---
slug: convocacion-y-pactos
title: Convocación, Invocaciones y Pactos
aliases: [Convocación, Convocatoria, Convocar, Controlar, Dominar, Atar, Desconvocar, Invocación, Invocaciones, Pacto, Pactos, Arcanos, Grandes Bestias, Encarnaciones, Aeon, El Loco, Gnosis convocatoria, Círculo de convocadores]
namespace: reglas
category: magia
bookTheme: arcana
priority: 98
tldr: "La convocatoria no exige El Don: usa 4 habilidades místicas (mínimo base 5) con turno +20 — Convocar (POD), Controlar/Dominar (VOL), Atar (POD) y Desconvocar (POD) — solo sobre Seres Entre Mundos y Espíritus atados al flujo de almas. Las Invocaciones (Arcanos, Grandes Bestias y Encarnaciones) exigen sellar un pacto previo y se ejecutan con Convocar usando solo los bonos de tiempo de la Tabla 65."
tldrSteps:
  - "Comprobar que la criatura es convocable (Entre Mundos / Espíritu) y respetar sus límites de Gnosis (>30 no se controla, >35 no se ata, >40 no se convoca/desconvoca)."
  - "Sumar bonos especiales de RM de la criatura a la dificultad base de la Tabla 64."
  - "Aplicar modificadores por tiempo (Tabla 65) y de convocatoria (Tabla 66, NO válidos para invocaciones)."
  - "Tirar 1d100 abierto + habilidad y gastar el Zeón indicado (si fallas, consultar Recuadro XI según margen de fracaso)."
quickTable:
  caption: Dificultades y costes de Convocación (Core Exxet Tabla 64, selección) y límites de Gnosis
  headers: [Nivel, Convocar (Dif/Z), Controlar (Dif/Z), Atar (Dif/Z), Desconvocar (Dif/Z)]
  rows:
    - ["0", "140 / 10", "180 / 20", "160 / 5", "100 / 5"]
    - ["1", "160 / 20", "200 / 40", "180 / 10", "120 / 5"]
    - ["3", "200 / 60", "240 / 120", "220 / 30", "160 / 15"]
    - ["5", "240 / 100", "280 / 200", "260 / 50", "200 / 25"]
    - ["7", "280 / 140", "320 / 280", "300 / 70", "240 / 40"]
    - ["10", "340 / 200", "380 / 400", "360 / 100", "300 / 80"]
    - ["12", "380 / 240", "420 / 480", "400 / 140", "340 / 120"]
    - ["15", "440 / 300", "480 / 600", "460 / 200", "400 / 180"]
infobox:
  tipo: Subsistema místico
  subsistema: Convocatoria (Core + Arcana)
  libroPrincipal:
    book: Core Exxet
    pages: "194–200"
    section: "Capítulo XII: La Convocatoria"
  terminosClave: [Convocar, Controlar, Atar, Desconvocar, Gnosis, Pacto, Arcanos, Grandes Bestias, Encarnaciones]
  formulasRapidas:
    - etiqueta: Límites de Gnosis
      formula: "Controlar ≤30 | Atar ≤35 | Convocar/Desconvocar ≤40"
    - etiqueta: Círculo de convocadores
      formula: "dif. máx. 50 hab. | +10 por ayudante (mín. 10 Zeón c/u)"
authorFaqs:
  - id: faq-conv-desconvocar-destino
    question: "¿Adónde vuelve un Ser Entre Mundos al ser desconvocado?"
    summary: "En la gran mayoría de ocasiones regresa a la Vigilia; solo si posee un poder existencial muy elevado puede terminar en el Flujo de Almas o un Interregno."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-conv-masa-sistemas
    question: "¿Cómo conviven el sistema de masas de Core Exxet (-50) y la Tabla 2 de Arcana Exxet?"
    summary: "Ambos pueden usarse por separado según caso, pero nunca acumulados simultáneamente para multiplicar la misma tirada."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-conv-el-loco
    question: "¿Qué anula exactamente El Loco, funciona con Encarnaciones y deja lanzar infinitas invocaciones?"
    summary: "Solo elimina bonos/penalizadores de rituales o efectos de área/invocación (no los malus de acción por daños). No funciona con Encarnaciones y solo permite realizar una invocación sin penalizador en un asalto."
    sourceRef: "Compilación de los Foros, p. 35; El Círculo de Bardos, 13/01/2011, 20/04/2019 y Parte II"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-conv-juicio-y-malus
    question: "¿Los penalizadores del invocador afectan a sus invocaciones, y qué recupera El Juicio?"
    summary: "No: las invocaciones son independientes de los penalizadores del invocador. El Juicio restaura el Zeón y Ki gastado durante ese minuto, salvo el Zeón empleado en invocar al propio El Juicio."
    sourceRef: "Compilación de los Foros, p. 35 (Invocaciones)"
    sourceType: foros
    impact: aclara
  - id: faq-conv-kirin-y-kagutsuchi
    question: "¿Qué aclaraciones oficiales afectan a Kirin, Byakko y al pacto inicial con Kagutsuchi?"
    summary: "Kirin solo requiere haber cumplido los requisitos de las otras bestias (no firmar pacto con ellas). Byakko (La Bestia Definitiva) otorga Defensa 300. Si una invocación no indica dificultad inicial de pacto (como Kagutsuchi), usa la de su invocación más baja (Kagutsuchi: Dif. 200, 350 Zeón)."
    sourceRef: "Complemento Web Vol. 3, pp. 2 y 4; El Círculo de Bardos, 13/01/2011"
    sourceType: complemento
    impact: corrige
  - id: faq-conv-gnosis-pandora
    question: "¿Contradice la Prisión de Pandora (Prometheum) el límite de Gnosis 35 para Atar de Core Exxet?"
    summary: "No cambia la regla de Core Exxet: el autor confirmó que la redacción del artefacto es un error."
    sourceRef: "El Círculo de Bardos, 17/02/2023 (Discord Internacional)"
    sourceType: circulo_bardos
    impact: errata
  - id: faq-conv-rituales-defensa
    question: "¿Defenderte durante un ritual de convocatoria corta la preparación o exige materiales?"
    summary: "En general sí conviene cortarlo si entras en defensa; los rituales simples y rápidos bastan con gestos y voz, mientras que los largos para seres complejos requieren componentes."
    sourceRef: "El Círculo de Bardos, 28/04/2023 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "194–202"
    section: "Cap. XII: Tablas 64–66, Recuadro XI y Arcanos"
  - book: Arcana Exxet
    pages: "010–011, 058–073"
    section: "Tabla 2 (Masas), Invocadores, Grandes Bestias y Encarnaciones"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
  - book: Compilación de los Foros
    pages: "35"
  - book: El Círculo de Bardos
    pages: "13/01/2011; 20/04/2019; 17/02/2023; 28/04/2023"
catalogRefs:
  - magic-invocations
status: revisado
lot: C
---

## Las cuatro habilidades y enfrentamientos

Requieren **mínimo base `5`**, son acciones **activas** (turno **`+20`**) y admiten maestría. Puedes usar varias distintas en un asalto sin penalizador, pero **solo un control de cada habilidad por turno**.

- **Convocar (POD):** atrae criaturas del flujo de almas (si solo tienes una idea aproximada del ser: **`-50`**).
- **Controlar / Dominar (VOL):** subyuga a la criatura sin coste de mantenimiento; puede intentar liberarse **1 vez/hora** o ante órdenes contrarias a su naturaleza. Absorber Zeón de un ser dominado rompe el vínculo al instante.
- **Atar (POD):** encierra la esencia en un objeto físico (Presencia ≥ criatura) o ser vivo (hasta `2 × Presencia`). Requiere **mantenimiento diario** igual al coste original (la criatura absorbe ese Zeón como regeneración). Atada y dentro del contenedor es inmune a convocatoria y no sube de nivel.
- **Desconvocar (POD):** expulsa al ser; el margen sobre la dificultad indica los **días** hasta poder regresar por sí mismo.
- **Resistencia especial y Gnosis:** la criatura suma únicamente sus **bonos especiales de RM** a las dificultades de *Tabla 64*. Los seres con **Gnosis > 30** no pueden ser controlados; **> 35** no pueden ser atados; **> 40** no pueden ser convocados ni desconvocados sin consentimiento (salvo mayor Gnosis del convocador).
- **Habilidades enfrentadas:** `Convocar` se enfrenta a `Convocar/Desconvocar`, y `Controlar` solo a `Controlar`; quien saque más gana (ambos pagan Zeón). Un amo protege automáticamente a sus seres controlados.

:::author-faq{id="faq-conv-desconvocar-destino"}:::
:::author-faq{id="faq-conv-gnosis-pandora"}:::

## Rituales, círculos, masas y especializaciones

Para el desglose completo de estos subsistemas consulta: **[[convocacion-en-masa|Convocación en Masa (Core vs. Arcana T2)]]**, **[[invocaciones-y-arcanos|Invocaciones, Arcanos y Pandora (T67 y T11)]]** y **[[encarnaciones|Encarnaciones (T12)]]**.

- **Tiempo de ritual (*Tabla 65*):** Inmediato `-100` · 1 asalto `-50` · 3 asaltos `-20` · 5 asaltos `0` · 1 min `+10` · 1 h `+20` · 6 h `+30` · 1 día `+40` · 1 sem `+50` · 1 mes `+60` · 6 meses `+70` · 1 año `+80` · 5 años `+90` · 10 años `+100` · +50 años `+120`.
- **Modificadores (*Tabla 66*):** Nombre verdadero **`+20`**, pertenencia **`+10`** (no apilable), parte del cuerpo **`+20`**, desconocer tipo **`-50`**.
- **Círculos:** diferencia máx. de habilidad **`50`**; mismo tiempo de ritual; **`+10`** por asistente al líder y reparto libre de Zeón (mín. `10` c/u). No valen seres atados o controlados.
- **Convocación en masa (*Core* vs. *Arcana*):** *Atar* es siempre individual. *Core* (p. 196) permite afectar a varios del mismo tipo con **`-50`** pagando el Zeón de cada uno. *Arcana* (*Tabla 2*, p. 010) sube la dificultad (`+1` a `+9` niveles para `2` hasta `1.000` seres si superas por `5–13` niveles) y **duplica el Zeón base**.
- **Especialización *Elementalismo* (*Core*, p. 198):** `+30` a tu elemento, `-30` a otros, `-60` al opuesto (permanente).
- **Especialización *Invocadores* (*Arcana*, p. 011):** renuncias a convocar criaturas para pagar **½ Zeón** en todas tus Invocaciones.
- **Fracasos (*Recuadro XI*, *Core* p. 198):** `-1 a -10` falla sin perder Zeón; `-11 a -25` pierde Zeón; `-26 a -50` pierde `×2` Zeón; `-51 a -75` inversión/inmunidad (`×2` Zeón; en *Atar* libera a todos); `-76 a -100` inversión masiva (`×4` Zeón); `> -100` resultado catastrófico (pierde todo Zeón, traslado/marioneta/atadura inversa/legión).

:::author-faq{id="faq-conv-masa-sistemas"}:::
:::author-faq{id="faq-conv-rituales-defensa"}:::

## Invocaciones, Pactos, Grandes Bestias y Encarnaciones

Las invocaciones (*Arcanos*, *Grandes Bestias/Aeones* de *Arcana* pp. 058–071 y *Encarnaciones* de *Arcana* pp. 072–073) son inmunes a la convocatoria común y **solo usan la *Tabla 65* de tiempo** (no la *Tabla 66*). Pueden ser activas o pasivas (turno **`+20`**), pueden **dañar energía** salvo indicación contraria (*El Círculo de Bardos*, 12/05/2020) y **nunca** pueden sellarse dos Arcanos opuestos (p. ej. *La Justicia* y *La Justicia Inversa*).

1. Convocar por primera vez para recibir la propuesta de **pacto**.
2. Cumplir la condición y volver a invocar para **sellar el pacto** (si intentas sellarlo sin haberlo cumplido, pierdes el acceso para siempre).

:::author-faq{id="faq-conv-el-loco"}:::
:::author-faq{id="faq-conv-juicio-y-malus"}:::
:::author-faq{id="faq-conv-kirin-y-kagutsuchi"}:::

## Resumen en vivo (magic.json)

:::catalog{type="magic-invocations" title="Grupos de invocaciones oficiales catalogadas" limit="20"}:::

Ver también [[familiares-y-vinculos|Familiares y Vínculos]], [[sheele-y-espiritus|Sheele y Espíritus]], [[fundamentos-de-la-magia|Fundamentos de la Magia]], [[gnosis-y-natura|Gnosis y Natura]], [[entidades-superiores-y-dragones|Entidades Superiores y Dragones]] y [[eurakia-y-los-interregnos|Eurakia y los Interregnos]].
