---
slug: creacion-y-forja-de-artefactos
title: Creación y Forja de Artefactos
aliases: [Forja, Creación de artefactos, Contenedor, Presencia libre, Puntos de poder, PP de artefacto, Materia prima, Ritual de creación, Runas, Animismo, Debilidades de artefacto, Facetas sobrenaturales, Extinguible, Cargas de energía, Tatuaje mágico, Tatuajes]
namespace: reglas
category: artefactos
bookTheme: core
priority: 97
tldr: "Crear un artefacto sigue cinco pasos (Prometheus Exxet pp. 010–017): elegir contenedor (su Presencia base fija cuántos poderes caben; +40 si es exclusivo), reunir Puntos de Poder (PP niveles 1–5; bajar 1 nivel duplica cantidad), seleccionar poderes por Facetas (+10 PP/poder adicional en la misma Faceta), aplicar debilidades/Extinguible/Cargas y superar el Ritual de Creación (Ocultismo, Runas, Alquimia o Animismo)."
tldrSteps:
  - "Elegir contenedor (Tabla 4: poderes Nv 1–5 ocupan 10 / 15 / 25 / 60 / 100 de Presencia libre; +40 si fue creado exclusivamente para contener poderes, +20 si es afín)."
  - "Reunir materia prima para obtener PP (Vidas, Gnosis, sacrificio de POD, Zeón ÷5 Extinguible, Objetos de poder o Componentes únicos)."
  - "Asignar poderes respetando Facetas (+10 PP/poder extra de la misma Faceta) y posibles debilidades (mínimo ½ coste original)."
  - "Superar el Ritual de Creación (Tabla 6) ajustado por tiempo, poderes adicionales, equipo y asistencia (Tabla 7); fallar remite a las Tablas 8–9."
quickTable:
  caption: "Contenedor (Tabla 4), Ritual de Creación (Tabla 6) y Cargas de Energía (Tabla 10)"
  headers: [Nv. Poder, Pres. req., Ocult. / Runas / Alq. / Anim., Cargas (Zeón / Ki / CV / PV)]
  rows:
    - ["Nivel 1", "10", "180 / 120 / 160 / 140", "10 / 1 / 1 / 1 PV"]
    - ["Nivel 2", "15", "240 / 160 / 240 / 240", "30 / 3 / 2 / 5 PV"]
    - ["Nivel 3", "25", "320 / 240 / 300 / 320", "60 / 6 / 4 / 15 PV"]
    - ["Nivel 4", "60", "440 / 320 / 340 / 380", "150 / 15 / 8 / 50 PV"]
    - ["Nivel 5", "100", "— / — / 440 / —", "250 / 25 / 12 / 150 PV"]
infobox:
  tipo: Reglas de creación
  subsistema: Artefactos (Prometheus Exxet)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "010–017"
    section: "Capítulo II: Creación de Artefactos (Tablas 4–10)"
  terminosClave: [Contenedor, PP, Facetas, Ritual de Creación, Runas, Alquimia, Animismo, Extinguible]
  formulasRapidas:
    - etiqueta: Bajar nivel de PP
      formula: "1 nivel abajo = ×2 PP  (nunca hacia arriba)"
    - etiqueta: Sacrificio de POD (con Don)
      formula: "PP = floor5(Presencia PJ / Nivel del poder) por punto de POD"
    - etiqueta: Zeón en bruto
      formula: "PP Nv 1 = Zeón / 5  (siempre Extinguible)"
authorFaqs:
  - id: faq-cre-pollos-sacrificio
    question: "¿Se puede fabricar un artefacto sacrificando animales de granja o criaturas invocadas con magia?"
    summary: "No. En Compilación de los Foros (p. 38) el autor rechaza obtener PP con pollos o quimeras creadas mágicamente; además Prometheus p. 011 precisa que las criaturas cuya alma fue creada por magia solo generan PP de Nivel 1 sea cual sea su Gnosis."
    sourceRef: "Compilación de los Foros, p. 38; Prometheus Exxet, p. 011"
    sourceType: foros
    impact: aclara
  - id: faq-cre-orden-magus
    question: "¿Qué materia prima emplea la Orden de Magus para producir objetos en serie?"
    summary: "Zeón en bruto: por eso casi toda su producción masiva consiste en componentes menores y «piedras de maná» de un solo uso o extinguibles."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-cre-armas-imp-forja
    question: "¿Qué habilidades secundarias exige forjar un Arma Imposible?"
    summary: "Cada Arma Imposible tiene alguna habilidad secundaria adicional específica asociada (o sustituible como refuerzo narrativo), aunque el autor recuerda que no existe una tabla fija única."
    sourceRef: "El Círculo de Bardos, 2019 (Dificultad forja Armas Imposibles)"
    sourceType: circulo_bardos
    impact: matiza
  - id: faq-cre-tecnica-prometheus-calidad
    question: "¿Qué errata afecta al bono de Entereza por +5 de calidad en armas?"
    summary: "Aunque en las fichas de ejemplo de Prometheus Exxet algunas armas parecen sumar solo +5, el autor confirma que el valor correcto de Core Exxet es +10 a la Entereza por cada +5 de calidad en armas (+5 en armaduras)."
    sourceRef: "El Círculo de Bardos, 2020 (duda Core vs Prometheus)"
    sourceType: circulo_bardos
    impact: errata
references:
  - book: Prometheus Exxet
    pages: "010–018"
    section: "Cap. II: Contenedor, Materia Prima, Ritual, Debilidades y Facetas"
  - book: Compilación de los Foros
    pages: "38"
  - book: El Círculo de Bardos
    pages: "2019; Parte II (2020)"
status: revisado
lot: E
---

## Contenedor, Presencia y Puntos de Poder (`pp. 010–012`)

- **Contenedor:** determina cuánta **Presencia base** está disponible (`Tabla 4`). Un objeto creado expresamente para contener magia gana **`+40` Presencia virtual**, y usar un contenedor afín (*p. 012*, p. ej. anillo para conjuros innatos o báculo para PM) suma **`+20`**. La **Presencia final** suma los costes de Presencia de todos los poderes (en calidad, queda la más alta), pero para [[convocacion-y-pactos|atar criaturas]] sigue contando la Presencia **base**.
- **Tatuajes mágicos (`p. 012`):** Presencia base `20` (simple), `40` (complejo), `60` (obra maestra), `+20` (gran tamaño). Máximo poderes **Nv 3**, y todo poder **cuesta el doble de PP**.
- **Materia prima (PP Nv 1–5):**
  - **Vidas (`p. 011`):** `2 × Presencia`. Nivel 1 base, `+1` nivel cada `5` de Gnosis sobre Natura (o sobre `15` en seres espirituales/entre mundos). Sacrificio **voluntario**: `+1` nivel adicional. El artífice que se sacrifica muere justo al concluir el ritual.
  - **Poder (`p. 013`, solo con El Don):** `⌊Presencia ÷ Nivel⌋` (redondeado en múltiplos de 5 hacia abajo) por punto de `POD` sacrificado. Mínimo `POD` natural (*Tabla 5*): Nv 1 **`6+`**, Nv 2 **`8+`**, Nv 3 **`10+`**, Nv 4 **`14+`**, Nv 5 **`16+`**.
  - **Zeón (`p. 013`):** `Zeón ÷ 5` en PP **Nv 1**, siempre con regla *Extinguible*.
  - **Objetos de poder (`p. 013`):** dan **½ PP** del poder de mayor nivel o **los mismos PP un nivel por debajo**. Hasta Nv 2 se desmantelan; Nv 3+ se engarzan físicamente.
  - **Componentes únicos (`p. 014`):** ver [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]].

:::author-faq{id="faq-cre-pollos-sacrificio"}:::
:::author-faq{id="faq-cre-orden-magus"}:::
:::author-faq{id="faq-cre-armas-imp-forja"}:::

## Ritual de Creación y especialidades (`pp. 015–016`)

Se toma como dificultad base el **poder de nivel más alto** (*Tabla 6*) y se suman los modificadores de *Tabla 7*:
- **Tiempo:** `1 min -120`, `1 h -80`, `varias h -60`, `1 día -40`, `1 sem. +0`, `1 mes +20`, `6 meses +40`, `1 año +80`, `1 década +120`.
- **Poderes adicionales:** `-10 / -20 / -30 / -40 / -50` por cada poder extra de Nv `1 / 2 / 3 / 4 / 5`.
- **Equipamiento y ayuda:** sin equipo `-80`, básico `0`, intermedio `+20`, avanzado `+40`, superior `+80`; asistencia `+20`, experta `+40`, consorcio `+80`.
- **Habilidades alternativas a Ocultismo:** **Runas** (`DES`, siempre reconocibles), **Alquimia** (`INT`, única que alcanza Nv 5, exige Equipo Básico y divide a la mitad bonos de equipo; ver [[alquimia-pocimas-y-consumibles|Alquimia y Pócimas]]) y **Animismo** (`POD`, ignora tiempo —1 min/nivel—, no usa otros artefactos como materia prima, no alcanza Nv 5 y **dobla coste** de Nv 4).
- **Fracaso (*Tablas 8–9*):** `-1 a -20` *Fallo Intrínseco* (maldito), `-21 a -50` *Fracaso Menor* (1d100: Cargas, mitad perdidos + Extinguible, o 2–3 maldiciones), `-50 a -100` *Fracaso Absoluto* (pierde todo), `-101 o menos` *Catástrofe* explosiva. Ver [[reliquias-maldiciones-y-complementos|Reliquias y Maldiciones]].

## Facetas y Debilidades (`pp. 017–033`)

Más de un poder de la misma **Faceta** (Calidad, Ofensiva, Defensiva, Protección, Potenciación Mágica/Psíquica/Conjuración, Conjuros Innatos, Mejoras, Domine, Esotérica) **encarece `+10 PP` todos los poderes** de esa Faceta por cada adicional. Las **Debilidades** descuentan PP (mínimo `½` del coste base). **Extinguible** divide el coste a la mitad (`-1 PP/día` uso continuo o `-5 PP/uso` activo); **Cargas de energía** descuenta **`-30 PP`** exigiendo Zeón/Ki/CV/PV para 5 asaltos (*Tabla 10*).

:::author-faq{id="faq-cre-tecnica-prometheus-calidad"}:::

Ver también [[fundamentos-de-artefactos|Fundamentos de Artefactos]] y [[armas-escudos-y-rotura|Armas, Escudos y Rotura]].
