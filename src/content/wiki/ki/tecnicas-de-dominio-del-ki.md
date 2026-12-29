---
slug: tecnicas-de-dominio-del-ki
title: Técnicas de Dominio en Combate
aliases: [Técnica, Técnica de Dominio, Técnicas de Ki, Técnica improvisada, Técnicas improvisadas, Escuelas de Ki, Insuficiente CM, Aprendizaje de Ki, Reflejar ataque]
namespace: reglas
category: ki
bookTheme: dominus
priority: 98
tldr: "Las Técnicas de Dominio requieren Control del Ki y haber acumulado el Ki exacto de cada característica. Los efectos de Acción modifican un único golpe o defensa; los de Asalto duran todo el turno. Las Técnicas Improvisadas permiten emular 1 efecto de Nv 1 usando su coste Secundario, pero suben el rango de pifia +2 y no pueden mantenerse."
tldrSteps:
  - "Comprobar la Clase del efecto (Ataque=activa, Defensa=pasiva, Contra=en contraataque, Variable=según unión)."
  - "Acumular el Ki exacto pedido por la técnica y declararla antes de tirar dados."
  - "Al lanzarla, todo Ki acumulado sobrante regresa inmediatamente a la reserva."
  - "Aplicar modificadores de proyectil si es ataque en área y resolver según Tabla de Daño / Armadura."
quickTable:
  caption: Aprendizaje de Ki y Técnicas (Dominus Exxet Tabla 6, p. 014) y límites de Improvisadas
  headers: [CM total (Grado), Dif. 1 (10–40), Dif. 2 (45–80), Dif. 3 (85–120), Dif. 4 (125+)]
  rows:
    - ["50+ (1.º)", "1 CM/mes", "NA", "NA", "NA"]
    - ["100+ (2.º)", "1 CM/sem", "1 CM/mes", "NA", "NA"]
    - ["200+ (3.º)", "1 CM/día", "1 CM/sem", "1 CM/mes", "NA"]
    - ["300+ (4.º)", "1 CM/hora", "1 CM/día", "1 CM/sem", "1 CM/mes"]
    - ["400+ (5.º)", "1 CM/min", "1 CM/hora", "1 CM/día", "1 CM/sem"]
    - ["500+ (6.º)", "Automático", "1 CM/min", "1 CM/hora", "1 CM/día"]
    - ["600+ (7.º)", "Automático", "Automático", "1 CM/min", "1 CM/hora"]
infobox:
  tipo: Resolución de turno
  subsistema: Ki / Combate (Dominus)
  libroPrincipal:
    book: Dominus Exxet
    pages: "014, 046–048"
    section: "El Aprendizaje y Tipos/Clases de Técnicas"
  terminosClave: [Acción vs Asalto, Técnicas Improvisadas, Insuficiente CM, Escuelas, Absorción de Ki]
  formulasRapidas:
    - etiqueta: Insuficiente CM (máx. +50)
      formula: "Control de POD (-1 cada 10 CM extra); fallo = ×2 Ki"
    - etiqueta: Pifia en Improvisada
      formula: "Rango de pifia +2 (5 o menos; 4 con Maestría)"
authorFaqs:
  - id: faq-tec-area-proyectiles
    question: "¿Las Técnicas de Ki de ataque en área aplican penalizadores por proyectiles disparados?"
    summary: "Sí. Al ser equivalentes a los conjuros de ataque en área, sí aplican los penalizadores defensivos por proyectiles."
    sourceRef: "El Círculo de Bardos, 15/08/2025 (General)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-tec-absorcion-ki
    question: "¿Cuánto Ki absorbe una técnica con Absorción de Ki frente a una técnica mantenida o en área?"
    summary: "Frente a una técnica mantenida solo absorbe su coste de mantenimiento (no genera Ki de la nada); en un ataque en área donde varios absorben Ki, la cantidad se reparte entre todos."
    sourceRef: "El Círculo de Bardos, 19/04/2019 (Animaladas 2019)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-tec-proy-contra
    question: "¿Se puede lanzar una técnica de Ki usando Proyección en un contraataque?"
    summary: "Sí. A diferencia de los conjuros activos, las técnicas de Ki de proyección sí pueden ejecutarse en un contraataque (y sumar el bono)."
    sourceRef: "El Círculo de Bardos, 22/12/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-tec-ataque-especial
    question: "¿Es posible combinar un ataque especial de criatura con una Técnica de Ki (p. ej. Bakuretsu)?"
    summary: "En principio sí, aunque depende del poder concreto de la criatura."
    sourceRef: "El Círculo de Bardos, 12/06/2020 (Parte II: Círculo de Bardos)"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-tec-el-colmillo
    question: "¿Cuál es la errata oficial de la técnica predeterminada El Colmillo (El Dragón)?"
    summary: "Reduce en -50 los negativos a la habilidad por realizar ataques apuntados."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Core p. 109)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "104–112"
    section: "Uso de Técnicas de Dominio"
  - book: Dominus Exxet
    pages: "014, 046–047"
    section: "Tabla 6, Técnicas Improvisadas y Efectos"
  - book: Complemento Web Vol. 2
    pages: "1"
  - book: El Círculo de Bardos
    pages: "19/04/2019; 22/12/2019; 12/06/2020; 15/08/2025"
catalogRefs:
  - ki-schools
status: revisado
lot: D
---

## Acción vs. Asalto y Clases de técnica

- **Tipo Acción:** afecta **una única acción** (ej. el primer ataque, aunque sea mantenida). **Tipo Asalto:** dura **todo el turno** (todos los golpes o impactos recibidos). **Mixto:** cada efecto respeta su propio tipo.
- **Clase:** *Ataque* (activa), *Defensa* (pasiva), *Contra* (solo en contraataque válido; ver [[ataque-y-defensa|Ataque y Defensa]]) o *Variable* (hereda la del resto de la técnica).
- **Límite de técnicas por turno:** si acumulaste Ki suficiente para pagar dos técnicas antes de ejecutar la primera, puedes ejecutarlas el mismo asalto; pero **todo Ki no usado al ejecutar la primera regresa a tu reserva** (*El Círculo de Bardos*, 01/11/2026).

:::author-faq{id="faq-tec-area-proyectiles"}:::
:::author-faq{id="faq-tec-absorcion-ki"}:::
:::author-faq{id="faq-tec-proy-contra"}:::
:::author-faq{id="faq-tec-ataque-especial"}:::

## Técnicas Improvisadas (5 reglas clave, Dominus, p. 047)

Requieren únicamente la habilidad *Técnicas Improvisadas* (`50 CM`, *Dominus* p. 019):
1. Solo **1 efecto de Nv 1**, pagando su coste **Secundario** en su característica **primaria** (sin redistribuir).
2. Máximo **1 improvisada por turno** (no combinable con otras técnicas normales).
3. Prohibido elegir **ventajas opcionales**.
4. **Rango de pifia `+2`** (`1–5`; `1–4` con Maestría).
5. Inmediata: **no** puede mantenerse ni sostenerse.

## Aprendizaje e Insuficiente CM (Dominus, p. 014)

- **Modificadores a *Tabla 6*:** Instructor (`+1 Grado`), Maestro (`+2 Grados`), *Aprendizaje Marcial* (`+2 Grados`, `1 PC`), partida sobrenatural muy alta (`+1 Grado`), entrenamiento parcial (`-1 Grado`).
- **Insuficiente CM (máx. `+50 CM`):** control de **POD** con `-1` cada `10 CM` extra antes de usarla; fallar cuesta `×2 Ki` (o `1` Cansancio si no usa Ki). Tus siguientes CM libres pagan obligatoriamente esa deuda.

:::author-faq{id="faq-tec-el-colmillo"}:::

## Escuelas oficiales en vivo (preset_ki_techniques.json)

*(Las 127 técnicas oficiales en 22 escuelas se exploran completas en la pestaña **Ki → Escuelas y Técnicas** de la ficha web.)*

:::catalog{type="ki-schools" title="Muestra de técnicas predeterminadas oficiales (22 escuelas)" limit="20"}:::

Ver también [[creacion-de-tecnicas-del-ki|Creación de Técnicas de Ki]], [[tecnicas-mantenidas-sostenidas-y-combinables|Técnicas Mantenidas, Sostenidas y Combinables]], [[tecnicas-de-complemento-web-1|Técnicas de Complemento Web Vol. 1]], [[arte-marcial-sirius|Sirius (CW1 p. 6)]], [[fundamentos-del-ki|Fundamentos del Ki]] y [[habilidades-del-ki|Habilidades del Ki]].
