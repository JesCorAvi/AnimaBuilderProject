---
slug: fundamentos-del-ki
title: Fundamentos del Ki
aliases: [Ki, CM, Conocimiento Marcial, Acumulación de Ki, Reserva Unificada, Reserva de Ki, Unificación de Ki, Recuperación de Ki, Aura, Colores de aura, Seres sin alma]
namespace: reglas
category: ki
bookTheme: dominus
priority: 99
tldr: "El Ki mide la unión entre cuerpo y espíritu en 6 características (AGI, CON, DES, FUE, POD, VOL): cada punto hasta 10 aporta 1 Ki, y cada punto por encima de 10 aporta 2 Ki. El Conocimiento Marcial (CM) solo compra habilidades del Ki/Némesis, Técnicas, Ars Magnus o Sellos (nunca Ki ni acumulaciones, que se compran con PD). Dominus Exxet permite unificar todo en una sola Reserva de Ki."
tldrSteps:
  - "Calcular Ki base por característica (1–10 → 1 c/u; 11+ → +2 c/u) o sumarlos en Reserva Unificada (opcional Dominus p. 006)."
  - "Calcular Acumulación base según Tabla 53 (1–9→1, 10–12→2, 13–15→3, 16+→4) y ampliar Ki/Acumulación con PD."
  - "Acumular es pasivo (a mitad redondeando arriba si haces otra acción, incluso defender); parar de acumular devuelve todo y pierdes 1 Ki (más si reúnes 40/80/120+)."
  - "Vigilar reservas bajas (Ki ≤10 → -1 Cansancio/5 min; Ki = 0 → -1 Cansancio/5 asaltos)."
quickTable:
  caption: Ki base, Acumulación base (Core Tabla 53) y consecuencias de acumulación (Dominus pp. 006–007)
  headers: [Valor stat, Ki base, Acum. base, Ki acumulado, Efecto ambiental / pérdida si paras]
  rows:
    - ["1 – 9", "1 por punto", "1", "20+", "Aura visible para todos (-1 Ki si paras)"]
    - ["10", "10", "2", "40+", "Temblores/piedras flotan (-5 Ki si paras)"]
    - ["11 – 12", "12 – 14", "2", "80+", "Tormentas; FUE vs POD acercarse (-10 Ki)"]
    - ["13 – 15", "16 – 20", "3", "120+", "Efectos extremos DJ (pierde ½ Ki)"]
    - ["16+", "22+", "4", "Ki ≤ 10 / 0", "-1 Cansancio cada 5 min / 5 asaltos"]
infobox:
  tipo: Subsistema central
  subsistema: Ki (Core + Dominus)
  libroPrincipal:
    book: Dominus Exxet
    pages: "004–007"
    section: "Capítulo I: El Origen del Ki"
  terminosClave: [Ki, CM, Acumulación, Reserva Unificada, Recuperación, Aura]
  formulasRapidas:
    - etiqueta: Ki base por atributo
      formula: "stat ≤ 10 ? stat : 10 + (stat - 10) * 2"
    - etiqueta: Comprar CM con PD
      formula: "5 PD → 5 CM (tope 10 % de PD totales)"
    - etiqueta: Recuperación natural
      formula: "1/h por atributo (6/h o 1 cada 10 min unif.)"
authorFaqs:
  - id: faq-ki-sin-control
    question: "¿Sin Control del Ki tus acumulaciones bajan a 1 o conservan la base de tu característica?"
    summary: "Conservan la base otorgada por tus características (y también aplica a técnicas improvisadas que no requieren Control del Ki)."
    sourceRef: "Compilación de los Foros, p. 35 (Dominios del Ki)"
    sourceType: foros
    impact: aclara
  - id: faq-ki-acumular-mundus
    question: "¿Se puede acumular plenamente sin inutilidad somática mientras usas Mundus, Ophiucos o Umbra?"
    summary: "Sí."
    sourceRef: "El Círculo de Bardos, 14/08/2022 (Animaladas 2022)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-ki-reaprender-nemesis
    question: "¿Puede un PJ reaprender en Némesis todo el CM que invirtió en Ki tras convertirse en no muerto?"
    summary: "Solo si muere y conserva consciencia (no muerto mayor) y nunca de forma instantánea: requiere un largo periodo de readaptación a criterio del DJ."
    sourceRef: "El Círculo de Bardos, 14/06/2020 (Hringham)"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-ki-restante
    question: "¿Al ejecutar una Técnica habiendo acumulado Ki de más, el sobrante queda disponible hasta el final del turno?"
    summary: "No. Todo el Ki acumulado no utilizado vuelve inmediatamente a tu reserva al ejecutar la Técnica. Solo puedes lanzar otra en ese turno si acumulaste suficiente para ambas."
    sourceRef: "El Círculo de Bardos, 01/11/2026 (General: Parte 5)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-ki-bucle-existencial
    question: "¿El Bucle Existencial de Metamagia permite acumular Ki o concentrar poderes psíquicos?"
    summary: "No. El tiempo aislado dentro de un Bucle Existencial solo sirve para magia."
    sourceRef: "El Círculo de Bardos, 19/04/2019 (Animaladas 2019)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "100–101"
    section: "Capítulo X: Los Dominios del Ki y Tabla 53"
  - book: Dominus Exxet
    pages: "004–007"
    section: "Capítulo I: El Origen del Ki"
  - book: Compilación de los Foros
    pages: "35"
  - book: El Círculo de Bardos
    pages: "19/04/2019; 14/06/2020; 14/08/2022; 01/11/2026"
status: revisado
lot: D
---

## Ki, Conocimiento Marcial (CM) y Reserva Unificada

- **Ki vs. CM:** el **Ki** y la **Acumulación** se compran con **PD** (según costes de tu categoría). El **CM** nunca compra Ki ni acumulaciones: solo sirve para habilidades del Ki/Némesis, [[creacion-de-tecnicas-del-ki|Técnicas de Dominio]], [[ars-magnus|Ars Magnus]] y [[limites-y-reglas-avanzadas-del-ki|Sellos de Invocación]].
- **Cuatro fuentes de CM (*Dominus*, p. 006):** categoría (nivel 1 + por nivel), ventaja *Maestro Marcial* (solo en creación), grados de [[artes-marciales|Artes Marciales]] (una sola vez al dominarlos) y compra directa (**`5 PD → 5 CM`**, dentro del límite de primaria de combate y tope del **`10 %` de los PD totales**).
- **Reserva Unificada (*opcional Dominus*, p. 006):** suma los 6 pools en una única reserva de Ki (sigues acumulando por atributo, pero descuentas del total). Simplifica mucho la contabilidad en partida y permite la ventaja *Poder Innato* (`POD_Ki × 6`).
- **Seres sin alma (*Dominus*, pp. 004–005):** gólems, no muertos básicos y constructos no tienen Ki ni CM (si pierden Ki reciben **`5 PV` de daño por punto**). Si un alma se desvincula parcialmente, Ki y acumulaciones caen a la **mitad**. Los espectros y no muertos mayores carecen de Ki, pero sí pueden usar [[nemesis|Némesis]].

:::author-faq{id="faq-ki-reaprender-nemesis"}:::

## Acumulación, recuperación y gasto de Cansancio

- **Acumular Ki en combate:** es una acción **pasiva e innata**, pero acumular plenamente exige **Acción Completa**: si haces cualquier otra acción (incluso defenderte), los puntos acumulados ese asalto caen a la **mitad redondeando hacia arriba** (*al finalizar el asalto*, por lo que puedes disparar tu técnica antes de perderlos). La ventaja *Acumulación Plena* (`2 PC`, *Dominus* p. 016) elimina esta reducción.
- **No detenerse:** si dejas de acumular un asalto sin usar el Ki, todo vuelve a tu reserva perdiendo **1, 5, 10 puntos o ½ Ki** según el umbral acumulado (`<40 / 40+ / 80+ / 120+`).
- **Recuperación:** **`1 punto/hora` por característica** (`6/h` en total, o **`1 cada 10 min`** con Reserva Unificada). Meditar **duplica** el ritmo, pero impide actuar y **no recupera Cansancio** (ver [[cansancio-y-recuperacion|Cansancio y Recuperación]]).

:::author-faq{id="faq-ki-sin-control"}:::
:::author-faq{id="faq-ki-acumular-mundus"}:::
:::author-faq{id="faq-ki-restante"}:::
:::author-faq{id="faq-ki-bucle-existencial"}:::

## Colores de aura (guía estética, *Dominus*, p. 007)

No es vinculante en reglas: **Blanco** (pureza/luz/calma), **Rojo** (pasión/ira/fuego), **Azul** (equilibrio/fuerza/frío), **Verde** (serenidad/naturaleza), **Amarillo** (energía/arrojo), **Violeta** (crueldad/arrogancia), **Negro** (oscuridad/vacío), **Rosa** (delicadeza).

Ver también [[habilidades-del-ki|Habilidades del Ki]], [[tecnicas-de-dominio-del-ki|Técnicas de Dominio]] y [[nemesis|Némesis]].
