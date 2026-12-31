---
slug: secundarias-creativas-y-forja
title: Secundarias Creativas y Forja
aliases: [Creativas, Arte, Baile, Forja, Calidad de forja, Música, Trucos de manos, Tabla 21, Tabla 22, Materiales de forja, Piedra, Bronce]
namespace: reglas
category: sistema
bookTheme: core
priority: 87
tldr: "Creativas incluye Arte (POD), Baile (AGI, conocimiento, armadura), Música (POD, conocimiento), Trucos de manos (DES) y Forja (DES, conocimiento; T21 tiempo, T22 objetos y Recuadro IV materiales). En Forja, cada 2 grados sobre la dificultad añaden +5 calidad (máx. +15 natural, limitado por material) y cada grado inferior resta -5."
tldrSteps:
  - "Consultar la dificultad base del objeto en la Tabla 22 (FAC 40 a ABS 180)."
  - "Sumar el modificador de tiempo (Tabla 21; 1 día = 12 h en forja) y el de material (Recuadro IV)."
  - "Por cada 2 grados sobre la base: +5 calidad (máx. +15 no sobrenatural y limitado por material); por cada grado bajo: -5."
quickTable:
  caption: Tiempos de Forja (T21) y dificultades base (T22)
  headers: [Tiempo T21, Bono, Dificultad T22, Ejemplos]
  rows:
    - ["1 h / 3–4 h / 1 día", "-60 / -40 / -20", "FAC (40)", "Garrote, vara, flechas, cubiertos"]
    - ["2–3 días / 1 semana", "-10 / +0", "MED (80)", "Daga, lanza, maza, cuero, piel"]
    - ["2 semanas / 1 mes", "+10 / +20", "DIF (120)", "Espadas, arco, escudo, mallas, peto"]
    - ["2–3 meses / 6 meses", "+40 / +60", "MDF (140)", "Katana, mandoble, placas, semicompleta"]
    - ["1 año / 3–4 años / 10 años", "+80 / +100 / +120", "ABS (180)", "Arcabuz, completa pesada, relojes"]
infobox:
  tipo: Habilidades secundarias
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "55–57"
    section: "Capítulo 4: Creativas (Tablas 21–22 y Recuadro IV)"
  terminosClave: [Forja, Calidad, Tabla 21, Tabla 22, Arte, Baile, Música, Trucos de manos, Caligrafía Ritual]
  formulasRapidas:
    - etiqueta: Calidad resultante en Forja
      formula: "+5 cada 2 grados sobre dif. (máx. +15 / tope material) | -5 por grado bajo"
authorFaqs:
  - id: faq-cre-caligrafia
    question: "¿Qué grupo y característica rigen Caligrafía Ritual de Arcana Exxet?"
    summary: "Pertenece al grupo Creativas y usa Destreza (DES)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Arcana p. 13)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "55–57"
    section: "Creativas, Tablas 21–22 y Recuadro IV: Materiales"
  - book: Complemento Web Vol. 3
    pages: "2"
status: revisado
lot: R2
---

## Las habilidades creativas

Todas admiten **especialización (`+40`)** en una disciplina, instrumento, danza, truco o tipo de objeto.

- **Arte (`POD`):** pintura, escultura y artes plásticas.
- **Baile (`AGI`, conocimiento, penalizador armadura):** danzas y estilos (especialización `+40`).
- **Música (`POD`, conocimiento):** ejecución instrumental, composición y lectura de partituras (especialización en un instrumento `+40`).
- **Trucos de manos (`DES`):** malabares y prestidigitación (especialización `+40`).
- **Caligrafía Ritual (`DES`):** habilidad introducida por *Arcana Exxet* (clasificada oficialmente en *Creativas* según *CW3* p. 2).
- **Forja (`DES`, conocimiento):** creación, reparación y mantenimiento de armas, armaduras, madera, cuero y utensilios.

:::author-faq{id="faq-cre-caligrafia"}:::

## Reglas de calidad y tiempo en Forja (Tablas 21 y 22)

- **Cálculo de calidad:** superar la dificultad base (*Tabla 22*) produce calidad `+0`. Cada **dos grados por encima** añaden **`+5`** (hasta un máximo natural de **`+15`**; `+20` y `+25` requieren medios sobrenaturales — ver también [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]] y [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]). Cada grado por debajo resta **`-5`**.
- **Jornada de trabajo:** `1` día equivale a `12` horas efectivas en una forja equipada (*Tabla 21*: `-60` por `1 h`, `-40` `3–4 h`, `-20` `1 día`, `-10` `2–3 días`, `+0` `1 semana`, `+10` `2 semanas`, `+20` `1 mes`, `+40` `2–3 meses`, `+60` `6 meses`, `+80` `1 año`, `+100` `3–4 años`, `+120` `10 años`).
- **Categorías de dificultad (Tabla 22):**
  - **`FAC (40)`:** flecha descarga/fajo, garrote, vara, anilla, capucha cuero, frentón, herraduras, cubiertos, sartenes.
  - **`MED (80)`:** arpón, bala, bolas, cadena, daga, dardos, garfio, guadaña, gran martillo, hacha de mano, honda, jabalina, lanza, lazo, mangual, martillo, mayal, maza, tonga; acolchada, cuero, piel, coronilla, bisutería, candelabros.
  - **`DIF (120)`:** abanico, alabarda, arcos corto/largo, boleadoras, cerbatana, cimitarra, cuervo, daga de parada, escudos, espadas ancha/bastarda/corta/larga, estilete, flecha mella, garras, hachas, kusari-gama, lanza caballería, látigo, nunchaku, red, rodela, shuriken, tridente; anillas, cuero tachonado, gabardina armada, mallas, peto, piezas, capucha mallas, yelmo abierto, bardas.
  - **`MDF (140)`:** arco compuesto, ballestas normal/pesada, bumerán, cestus, estoque, florete, katana, katar, mandoble, no-dachi, quebradora, sable, sai, shuko, tanto; escamas, placas, semicompleta, yelmo cerrado, artesanía fina.
  - **`ABS (180)`:** anciano de primavera, katana de dos hojas, turcus, arcabuz, ballestas de mano/repetición, pistola de mecha; completa, completa pesada, completa de campaña, lentes, relojes, catalejos, brújulas.

## Materiales de forja (Recuadro IV, p. 57)

La calidad final **nunca supera la calidad máxima del material** empleado:

| Material | Mod. dif. Forja | Calidad máx. | Disponibilidad |
| --- | --- | --- | --- |
| **Piedra** | `-80` | `+0` | Común |
| **Hueso** *(animal común)* | `-60` | `+0` | Común |
| **Bronce** | `-20` | `+0` | Común |
| **Hierro** | `+10` | `+0` | Común |
| **Acero** | `-20` | `+5` | Común |
| **Acero Negro** | `+20` | `+5` | `B` |
| **Iluminati** | `+80` | `+5` | No accesible |
| **Acero Blanco de Shivath** | `-40` | `+10` | `B` |
| **Elektra** *(negro + blanco)* | `+20` | `+10` | `A` |
| **[[los-illuminati|Madera de Ghestal]]** *([[cultura-dukzarist|Duk'zarist]])* | `-40` *(`+40` solo)* | `+10` | No accesible |
| **[[tuwileh|Malebolgia]]** *(hueso de dragón)* | `+20` | `+15` | No accesible |
| **Metal Estelar** | `+80` | `+15` | No accesible |
