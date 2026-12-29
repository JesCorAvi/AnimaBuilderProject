---
slug: convocacion-en-masa
title: Convocación en Masa (Core vs. Arcana Tabla 2)
aliases: [Convocación en masa, Convocatoria en masa, Arcana Tabla 2, Múltiples seres convocados, Convocador de masas]
namespace: reglas
category: magia
bookTheme: arcana
priority: 86
tldr: "Existen dos métodos oficiales compatibles por separado (no acumulables entre sí): Core Exxet p. 196 aplica -50 a la habilidad pagando el Zeón de cada ser idéntico; Arcana Exxet p. 010 (Tabla 2) permite convocar, controlar o desconvocar de 2 hasta 1.000 seres si superas su nivel por 5–13, subiendo la dificultad (+1 a +9 niveles) y doblando el Zeón. Atar es siempre individual."
tldrSteps:
  - "Comprobar que la habilidad NO es Atar (Atar solo admite un objetivo a la vez)."
  - "Elegir un solo método (Core -50 o Arcana Tabla 2); nunca acumular ambos sobre la misma tirada."
  - "En Tabla 2: comprobar diferencia de niveles (5 a 13; ventaja Convocador de Masas suma +1/+2/+3 niveles teóricos)."
  - "Aplicar el incremento de dificultad (+1 a +9 niveles en Tabla 64) y pagar el doble de Zeón de un solo ser."
quickTable:
  caption: "Tabla 2: Convocación en Masa (Arcana Exxet p. 010)"
  headers: [Seres afectados, Dif. nivel req., Incr. dificultad, Coste Zeón]
  rows:
    - ["2", "5 niveles", "+1 nivel", "×2 de 1 ser"]
    - ["5", "6 niveles", "+2 niveles", "×2 de 1 ser"]
    - ["10", "7 niveles", "+3 niveles", "×2 de 1 ser"]
    - ["25", "8 niveles", "+4 niveles", "×2 de 1 ser"]
    - ["50", "9 niveles", "+5 niveles", "×2 de 1 ser"]
    - ["100", "10 niveles", "+6 niveles", "×2 de 1 ser"]
    - ["250", "11 niveles", "+7 niveles", "×2 de 1 ser"]
    - ["500", "12 niveles", "+8 niveles", "×2 de 1 ser"]
    - ["1.000", "13 niveles", "+9 niveles", "×2 de 1 ser"]
infobox:
  tipo: Regla avanzada
  subsistema: Convocatoria (Core + Arcana)
  libroPrincipal:
    book: Arcana Exxet
    pages: "010–011"
    section: "Convocatoria en Masa (Tabla 2) y Ventaja Convocador de Masas"
  terminosClave: [Convocación en masa, Tabla 2, Atar individual, Convocador de Masas]
authorFaqs:
  - id: faq-cmasa-no-stack
    question: "¿Se pueden combinar el -50 de Core Exxet y la Tabla 2 de Arcana Exxet en la misma llamada?"
    summary: "No. Ambos métodos conviven según el caso, pero nunca se acumulan simultáneamente para multiplicar la misma tirada."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: matiza
references:
  - book: Core Exxet
    pages: "196"
    section: "Convocación de múltiples seres"
  - book: Arcana Exxet
    pages: "010–011"
    section: "Tabla 2 y Convocador de Masas"
  - book: El Círculo de Bardos
    pages: "13/01/2011"
status: revisado
lot: R7
---

## Comparativa de los dos métodos oficiales

| Método | Habilidades válidas | Requisito | Dificultad | Coste en Zeón |
| --- | --- | --- | --- | --- |
| **Core Exxet (p. 196)** | Convocar, Controlar, Desconvocar | Seres del mismo tipo | **`-50`** a la habilidad | Zeón de **cada** criatura |
| **Arcana Tabla 2 (p. 010)** | Convocar, Controlar, Desconvocar | Diferencia de `5–13` niveles | **`+1` a `+9` niveles** | **`×2`** el coste de `1` ser |

- **Excepción absoluta (*Atar*):** *Atar* es un vínculo espiritual individual y **nunca** puede aplicarse en masa, sin importar la diferencia de nivel.
- **No muertos:** sigue vigente la regla de que solo un no muerto (o un ser con **Gnosis `≥ 35`**) puede usar convocatoria sobre no muertos (*Arcana Exxet*, p. 010).
- **Ejemplo oficial (*Genma*, Nivel 9):** al convocar `5` *Sombras* (Nivel `3`, dif. `6` niveles), aplica **`+2` niveles** (como Nivel `5`: Dif. **`240`**) y paga el doble de Zeón (**`200`**).
- **Ventaja *Convocador de Masas* (`1 / 2 / 3 PC`):** cuenta como `+1 / +2 / +3` niveles superiores al calcular la diferencia de la *Tabla 2*.

:::author-faq{id="faq-cmasa-no-stack"}:::

Ver también [[convocacion-y-pactos|Convocación, Invocaciones y Pactos]].
