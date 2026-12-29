---
slug: creacion-de-tecnicas-del-ki
title: Creación de Técnicas de Ki
aliases: [Crear técnica, Creación de técnicas, Efectos de técnica, Desventajas de técnica, Técnica mantenida, Técnica sostenida, Técnica combinable, Alterar CM Ki]
namespace: reglas
category: ki
bookTheme: dominus
priority: 96
tldr: "Dominus Exxet estructura la creación de Técnicas de Dominio en 3 niveles: Nv 1 (20–50 CM, máx. 1 desventaja), Nv 2 (40–100 CM, 2 desv.; exige 2 técnicas Nv 1 previas) y Nv 3 (60–200 CM, 3 desv.; exige 2 de Nv 2 previas). Toda técnica tiene 1 Efecto Primario (coste Ki menor), Efectos Secundarios opcionales y puede hacerse Mantenida, Sostenida o Combinable."
tldrSteps:
  - "Elegir Nivel 1, 2 o 3 (respetando la regla de árbol 2→1 salvo ventaja Técnicas Desvinculadas)."
  - "Seleccionar exactamente 1 Efecto Primario (columna 1.º) y tantos Secundarios (columna 2.º) como quieras."
  - "Sumar CM (y añadir desventajas o Mantenimiento/Sostenimiento/Combinable); ajustar dentro del rango del nivel."
  - "Repartir el coste en Ki entre las características primarias y opcionales (sumando su recargo) y opcionalmente canjear CM por Ki."
quickTable:
  caption: Límites por Nivel de Técnica (Dominus Exxet Tablas 16–19, pp. 044–048)
  headers: [Nivel, CM mín–máx, Máx. desv., Mant., Sostenida (Men / May), Combinable]
  rows:
    - ["1 (Básica)", "20 – 50", "1", "+10 CM", "No disponible", "+3 Ki / +10 CM"]
    - ["2 (Mayor)", "40 – 100", "2", "+20 CM", "+40 / +60 CM (ef. Nv 1)", "+6 Ki / +20 CM"]
    - ["3 (Arcana)", "60 – 200", "3", "+30 CM", "+60 / +90 CM (ef. Nv 1–2)", "+9 Ki / +30 CM"]
infobox:
  tipo: Reglas de creación
  subsistema: Ki (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "044–048, 069"
    section: "Capítulo V: Creación de Técnicas de Ki"
  terminosClave: [Nivel 1/2/3, Efecto Primario, Mantenida, Sostenida, Combinable, Desventajas]
  formulasRapidas:
    - etiqueta: Reducir coste Ki (máx. -5)
      formula: "+10 CM → -1 Ki (tope ≥ ½ base↑; ≥3 atributos)"
    - etiqueta: Reducir coste CM (máx. -20)
      formula: "+2 Ki → -5 CM (respeta CM mín. del nivel)"
authorFaqs:
  - id: faq-ctk-erratas-costes
    question: "¿Qué erratas oficiales corrigen los costes y textos de creación en Core y Dominus Exxet?"
    summary: "Core: ejemplo de distancia mantenida 20 m = 20 CM y costes CM de Ataque a Distancia = 5, 10, 10, 15, 20, 25, 30, 35, 40, 45, 50. Dominus: Parada en Área usa VOL +3 (no POD +3); Efecto Añadido Ceguera es +8 y Daño +5; Proyectiles replica la recarga del arma; Control (solo Nv 2/3) dura 1 h cada 10 pts de fallo RF y da nueva RP ante orden opuesta; en Interrupción cuenta el daño completo aunque sea reducido; y el ejemplo p. 46 reduce a AGI 5, DES 5, POD 2."
    sourceRef: "Complemento Web Vol. 2, p. 1; Vol. 3, p. 3"
    sourceType: complemento
    impact: errata
  - id: faq-ctk-matrix-final
    question: "¿Puedes usar la desventaja Técnica Final sacrificando una copia del Ars Magnus Matrix?"
    summary: "No. Tienes que sacrificarte tú mismo (y mueres). No obstante, morir por una Técnica Final sí permite dejar una Encarnación salvo destrucción absoluta de alma por entes muy poderosos."
    sourceRef: "El Círculo de Bardos, 14/08/2022 (Animaladas 2022)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-ctk-forzar-hab-pred
    question: "¿Cómo funciona forzar una técnica con Habilidad Predeterminada e Impacto de Fuerza?"
    summary: "Se calcula la diferencia respecto al grado anterior de la habilidad y se suma al efecto (ej. Impacto de Fuerza 20 vs grado previo 16 → diferencia 4 → resultado 24)."
    sourceRef: "El Círculo de Bardos, 14/08/2022 (Animaladas 2022)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "105–112"
    section: "Creación de Técnicas de Dominio (base)"
  - book: Dominus Exxet
    pages: "044–073"
    section: "Capítulo V: Tablas 16–19, Efectos y Desventajas"
  - book: Complemento Web Vol. 2
    pages: "1"
  - book: Complemento Web Vol. 3
    pages: "3"
  - book: El Círculo de Bardos
    pages: "14/08/2022"
catalogRefs:
  - ki-technique-effects
status: revisado
lot: D
---

## Árbol, canje Ki/CM y características opcionales

- **Regla de árbol:** aprender una técnica de **Nv 2** exige dominar antes **2 de Nv 1**; para **Nv 3**, antes **2 de Nv 2**. (*Técnicas Desvinculadas*, `1 PC`, elimina este requisito.) Las técnicas copiadas con *Imitación de Técnicas* **no** cuentan para desbloquear niveles superiores.
- **Un único Efecto Primario:** solo uno usa la columna `1.º`; todos los demás usan `2.º`. Su coste en **CM** es idéntico en ambos casos.
- **Redistribución de Ki:** cada efecto lista características opcionales con recargo (`+1`, `+2`, etc.). Al repartir entre varias, suma cada recargo.
- **Canjear CM ↔ Ki (*Dominus*, p. 046):** `+10 CM` rebaja **`-1 Ki`** (máx. `-5 Ki / +50 CM`, nunca por debajo de la **mitad redondeada arriba** de cada atributo y requiere **≥ 3 atributos**). Inversamente, `+2 Ki` rebaja **`-5 CM`** (máx. `-20 CM / +8 Ki`). Nunca se pueden vulnerar los topes de CM del nivel.

## Mantenidas, Sostenidas y Combinables

Consulta la guía dedicada con ejemplos y la errata de canje *CW3* p. 3 en [[tecnicas-mantenidas-sostenidas-y-combinables|Técnicas Mantenidas, Sostenidas y Combinables]].

- **Mantenida (*Tabla 17*):** añade **`+10/+20/+30 CM`** y un coste extra de Ki al valor base; después cuesta ese mismo Ki añadido por asalto (de forma **innata**, sin depender de tu acumulación). Puedes mantener solo parte de los efectos.
- **Sostenida (*Tabla 18*):** solo **Nv 2 y 3**, usando exclusivamente efectos de **nivel inferior**. No paga mantenimiento por asalto: dura **5 asaltos (Menor)** o **20 asaltos / 1 min (Mayor)**. **No** puede mezclarse con efectos *Mantenidos* en la misma técnica.
- **Combinable (*Tabla 19*):** añade `+3/+6/+9 Ki` y `+10/+20/+30 CM`. Permite disparar dos o más técnicas *Combinables* en una sola acción; si comparten el mismo efecto, **no se suman** (prevalece el mayor).

:::author-faq{id="faq-ctk-erratas-costes"}:::
:::author-faq{id="faq-ctk-matrix-final"}:::
:::author-faq{id="faq-ctk-forzar-hab-pred"}:::

## Resumen en vivo (ki_techniques.json)

*(El creador interactivo con validación automática de las 11 reglas `AM33:AM43` está en la pestaña **Ki** de la ficha web.)*

:::catalog{type="ki-technique-effects" filter="resumen" title="Categorías de Efectos para Técnicas (ki_techniques.json)" limit="15"}:::
:::catalog{type="ki-technique-effects" filter="desventajas" title="Las 28 Desventajas oficiales de Técnica" limit="30"}:::

Ver también [[tecnicas-de-dominio-del-ki|Uso de Técnicas en Combate]] y [[fundamentos-del-ki|Fundamentos del Ki]].
