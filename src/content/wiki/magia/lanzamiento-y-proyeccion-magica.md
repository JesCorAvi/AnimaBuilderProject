---
slug: lanzamiento-y-proyeccion-magica
title: Lanzamiento y Proyección Mágica
aliases: [PM, Proyección Mágica, Desequilibrio ofensivo, Choque de conjuros, Choque de descargas, Acumular magia pura, Preparar conjuro, Daño acumulando, Pifia mágica, Grados de conjuro]
namespace: reglas
category: magia
bookTheme: arcana
priority: 99
tldr: "Acumular Zeón es una acción pasiva (mitad de ACT si haces otra acción, o si estás amordazado/maniatado). Puedes acumular magia pura (sin declarar conjuro; al parar pierdes 10 Zeón y el resto vuelve a tu reserva) o preparar un conjuro concreto (sostenible POD asaltos). Los conjuros se lanzan en 4 grados (Base, Intermedio, Avanzado, Arcano) limitados por INT, con tirada de Proyección Mágica (PM) y sin penalizadores de combate ni de acciones adicionales."
tldrSteps:
  - "Declarar si acumulas magia pura o preparas un conjuro concreto y su grado (comprobar INT requerida)."
  - "Al recibir daño mientras acumulas: superar Resistir el Dolor contra 2 × daño (+40 si preparabas un conjuro concreto) o perder la acumulación."
  - "En tu iniciativa (turno arma desarmada +20) o como acción pasiva si el conjuro es pasivo, tirar 1d100 abierto + PM."
  - "Comparar alcance (Recuadro X) o enfrentar como proyectil contra la HD del rival; si pifias >90 el conjuro sale fuera de control."
quickTable:
  caption: Alcances de Proyección Mágica (Core Exxet Recuadro X) y Choque de descargas (Tabla 57)
  headers: [Dificultad PM, Alcance máx., Dif. Choque, Efecto]
  rows:
    - ["Rutinario (20)", "Personal / contacto (+40 PM)", "1–50", "Ambas descargas se anulan"]
    - ["Fácil (40)", "5 m", "51–100", "Gana la mayor con daño base / 2"]
    - ["Media (80)", "25 m", "+100", "Gana la mayor con daño pleno"]
    - ["Difícil (120)", "100 m", "Fórmula choque", "1d100 + Daño base + bono POD"]
    - ["Muy Difícil (140)", "250 m", "Sin visión", "Casi Imp. (1 km) / Imp. (5 km)"]
    - ["Absurdo (180)", "500 m", "Contacto físico", "+40 PM incluso en Ataque/Anímico"]
infobox:
  tipo: Resolución de turno
  subsistema: Magia / Combate
  libroPrincipal:
    book: Core Exxet
    pages: "97–99, 115–120"
    section: "Las Habilidades Sobrenaturales en Combate y Cap. XI"
  terminosClave: [PM, Acumulación pura, Conjuro preparado, Desequilibrio, Choque, Pifia mágica]
  formulasRapidas:
    - etiqueta: Interrupción por daño
      formula: "Resistir el Dolor vs 2 * daño (+40 si conjuro preparado)"
    - etiqueta: Choque de descargas
      formula: "1d100 + Daño base + bono POD"
    - etiqueta: Rotura de descarga
      formula: "floor(Daño base / 20)"
authorFaqs:
  - id: faq-pm-ha-tabla
    question: "¿Qué ocurre al usar una tabla de armas místicas para sustituir Proyección Mágica por HA?"
    summary: "Solo sustituyes el valor de la habilidad: no puedes gastar puntos de Cansancio para mejorarla ni sumar bonos de calidad de armas. Se siguen aplicando todas las reglas y límites propios de la Proyección Mágica."
    sourceRef: "El Círculo de Bardos, 13/04/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-pm-bono-toda-accion
    question: "¿Los bonos globales a Toda Acción se aplican también a la Proyección Mágica?"
    summary: "Sí, salvo que el efecto concreto indique lo contrario."
    sourceRef: "Compilación de los Foros, p. 39 (Dudas respondidas a Griffith)"
    sourceType: foros
    impact: aclara
  - id: faq-pm-contra-conjuros
    question: "¿Se puede contraatacar usando un conjuro o proyectiles guardados?"
    summary: "No puedes usar la Acción Respuesta para lanzar conjuros ni aplicar el bono de contraataque a tu PM. Únicamente si el conjuro actúa directamente como un arma física empuñada (p. ej. Negra Hoja de Perdición con HA) puedes realizar un contraataque con ella."
    sourceRef: "El Círculo de Bardos, 22/12/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-pm-nemesis-grados
    question: "¿Cómo interactúa el Némesis con el sistema de 4 grados de Core Exxet?"
    summary: "Si una habilidad de Némesis reduce el valor zeónico de un conjuro por debajo del umbral de su grado, desciende al grado inferior; si baja del coste Base, el conjuro queda destruido. El lanzador puede sobrecargar Zeón extra para amortiguar la reducción."
    sourceRef: "Complemento Web Vol. 3, p. 4 (Aclaraciones Core Exxet)"
    sourceType: complemento
    impact: aclara
  - id: faq-pm-mina-flecha
    question: "¿Puede colocarse una Mina de Fuego en una flecha u objeto móvil?"
    summary: "Por regla general no. Como regla oficial propuesta por el autor en espera de complemento, puede permitirse reduciendo dos grados enteros el potencial de la mina (ej. lanzada en Arcano estalla como Intermedio)."
    sourceRef: "Compilación de los Foros, p. 38 (Preguntas de Edge)"
    sourceType: foros
    impact: matiza
references:
  - book: Core Exxet
    pages: "97–99, 115–120"
    section: "Cap. IX y XI, Recuadro X, Tabla 57"
  - book: Arcana Exxet
    pages: "118"
    section: "Sacrificios y Zonas Encantadas"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
  - book: Compilación de los Foros
    pages: "38–39"
  - book: El Círculo de Bardos
    pages: "13/04/2019; 22/12/2019"
status: revisado
lot: C
---

## Acumulación: magia pura vs. conjuro preparado

Acumular Zeón es una **acción pasiva**, pero sufres **ACT a la mitad** si:
- Realizas cualquier otra acción distinta de lanzar un conjuro ese asalto (incluyendo atacar físicamente, que además recibe `-25` a HA como acción adicional).
- No puedes hablar **ni/o** gesticular (amordazado o maniatado). Incluso sufriendo ambas a la vez, conservas **ACT / 2** salvo que tengas desventaja de *Obligación semántica/oral*.

| Aspecto | Acumular magia pura | Preparar un conjuro concreto |
| --- | --- | --- |
| Declarar hechizo | No (eliges al lanzar) | Sí (conjuro y grado exacto) |
| Flexibilidad | Puedes lanzar **varios** conjuros en el mismo asalto sin penalizador | Solo puedes lanzar ese conjuro |
| ¿Puedo retenerlo? | **No**: al dejar de acumular o terminar el asalto tras lanzar, el sobrante vuelve a tu reserva (**`-10` Zeón**) | **Sí**, hasta **POD asaltos**; si lo cancelas al final, pierdes **10 Zeón** |
| Interrupción por daño | *Resistir el Dolor* vs **`2 × daño`** | Igual, pero con **`+40`** a la tirada |

Si fallas *Resistir el Dolor*, **no acumulas ese asalto** y, si tu resultado queda por debajo del **daño sufrido**, pierdes además todo el Zeón ya acumulado (si igualas o superas el daño, conservas lo previo). La esfera [[metamagia-y-esferas|Concentración Mística]] reduce estas dificultades a la mitad.

:::author-faq{id="faq-pm-nemesis-grados"}:::

## Grados, Proyección Mágica (PM) y desequilibrio

Cada conjuro tiene **4 grados**: **Base, Intermedio, Avanzado y Arcano**, cada uno con su coste de Zeón e **Inteligencia Requerida (Int. R.)**. No puedes superar el grado que permita tu INT permanente (salvo [[alta-magia-rituales-y-grimorios|rituales]], *Maximización de Conjuros* o *Conjuro Especialista*).

- **Sin penalizadores de combate:** la PM **no** sufre penalizadores por ataques/acciones múltiples, por proyectiles ni por la mayoría de situaciones de la *Tabla 43* (ver [[modificadores-de-situacion|Modificadores de Situación]]). **Sí** la afectan **ceguera parcial/total** y los **penalizadores a Toda Acción**, y en conjuros de *Ataque* también el penalizador por **apuntar** (sin obtener bonos por apuntar).
- **Contacto físico:** `+40` a PM (incluso en conjuros de *Ataque* o *Anímicos*).
- **Desequilibrio ofensivo mágico (*Core*, p. 117):** solo si compras PM con **PD** (no mediante tablas de armas místicas). Permite ajustar entre **`-30` y `+30`** (ej. `+15` ofensivo / `-15` defensivo). Puede cambiarse a razón de **10 puntos por nivel**.
- **Los 6 tipos de conjuros (*Core*, p. 120):** *Ataque* (equivalente a proyectil; rotura = `Daño base / 20`; solo la TA **ENE** daña seres inmateriales salvo mención expresa), *Defensa* (ver [[escudos-y-defensa-magica|Escudos y Defensa Mágica]]), *Anímico* (obliga a superar **RM**), *Efecto*, *Automático* y *Detección*.

:::author-faq{id="faq-pm-ha-tabla"}:::
:::author-faq{id="faq-pm-bono-toda-accion"}:::
:::author-faq{id="faq-pm-contra-conjuros"}:::

## Choque de descargas y pifia mágica

Consulta el desglose completo y la aclaración sobre la ausencia de *counterspell* genérico en [[choque-de-descargas-y-contraconjuros|Choque de Descargas y Contraconjuros]].

- **Choque de descargas (*Tabla 57*):** si dos lanzadores logran un disparo paralelo en [[iniciativa|Iniciativa]] e intentan interceptarse, la segunda PM debe acercarse al menos a **50 puntos** de la primera (o superarla). Después ambos tiran **`1d100 + Daño base + bono POD`** (solo los magos suman bono de POD; si se suman aliados, la 2.ª descarga aporta `½`, la 3.ª `⅓`, etc.). Diferencia `1–50`: se anulan; `51–100`: la mayor pasa a mitad de daño; `+100`: pasa íntegra.
- **Pifia mágica:** pifiar la tirada de PM al lanzar hace fracasar el conjuro perdiendo el Zeón. Si el nivel de pifia es **`> 90`**, el hechizo se descontrola a criterio del DJ (ver [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]]). En conjuros **ya activos** (escudos mantenidos), la pifia **no** anula el conjuro: solo resta el nivel de pifia a la PM defensiva.
- **Conjuros de ataque con *Mezzo Forte*:** *Complemento Web Vol. 3* (p. 2) aclara que ataca en **Energía** y no tiene mantenimiento; *Compilación de los Foros* (p. 34) confirma que, al ser sónico, es invisible para quienes no ven magia.

:::author-faq{id="faq-pm-mina-flecha"}:::

Ver también [[ataque-y-defensa|Ataque y Defensa]], [[dano-y-armadura|Daño y Armadura]], [[mantenimiento-y-magia-innata|Mantenimiento y Magia Innata]] y [[nemesis|Némesis (Anulación de Magia)]].
