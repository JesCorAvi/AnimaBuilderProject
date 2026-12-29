---
slug: teoremas-magicos
title: Teoremas Mágicos
aliases: [Teorema, Teoremas, Teorema estándar, Onmyodo, Onmyoji, Ofuda, Caligrafía Ritual, Vodoun, Vínculo físico, Chamanismo, Shamanica, Zona espiritual, Llamar espíritus, Magia Natural, Efecto místico]
namespace: reglas
category: magia
bookTheme: arcana
priority: 95
tldr: "Arcana Exxet introduce 4 teoremas alternativos al Teorema Estándar de Core Exxet: Onmyodo (talismanes Ofuda con ½ mantenimiento pero ×2 coste sin ellos), Vodoun (vínculos físicos que automatizan conjuros anímicos a cambio de +RM y ½ daño ofensivo), Chamánica (depende del poder y afinidad espiritual de la zona, sin Nigromancia) y Magia Natural (efectos libres con Control de POD sin conjuros)."
tldrSteps:
  - "Elegir el Teorema al crear al hechicero (no suele combinarse libremente salvo la regla opcional Un paso atrás)."
  - "Aplicar las mecánicas propias de preparación (Ofuda en Onmyodo, vínculo físico en Vodoun, zona espiritual en Chamánica o Control de POD en Magia Natural)."
  - "Verificar restricciones específicas (p. ej. sin Nigromancia para chamanes, ½ daño en Ataque para Vodoun, máx. 1 día en Magia Natural)."
quickTable:
  caption: Comparativa rápida de los 5 Teoremas mágicos (Core Exxet y Arcana Exxet pp. 012–019)
  headers: [Teorema, Fortaleza clave, Restricción / Desventaja principal]
  rows:
    - ["Estándar (Core)", "Equilibrado, sin ataduras de objeto ni zona", "Base de referencia"]
    - ["Onmyodo", "Adelanta ½ Zeón base con Ofuda; mantenimiento / 2", "Sin Ofuda: solo Base y ×2 Zeón; bloquea Zeón máx."]
    - ["Vodoun", "Anímicos automáticos con vínculo físico; ritual larga dist.", "Daño de conjuros de Ataque / 2; RM extra por vínculo"]
    - ["Chamánica", "Excepcional/Poderosa: Zeón / 2 (+30 ACT/PM en Exc.)", "Débil: solo Base; Vacía: no lanza; sin Nigromancia"]
    - ["Magia Natural", "Improvisa cualquier efecto (Nvs 1–5) sin vías", "Impredecible; máx. 1 día; no sirve a seres creados"]
infobox:
  tipo: Variantes de subsistema
  subsistema: Magia (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "012–019"
    section: "Capítulo II: Teoremas de Magia"
  terminosClave: [Onmyodo, Ofuda, Vodoun, Vínculos, Chamánica, Magia Natural]
  formulasRapidas:
    - etiqueta: Ofuda (Onmyodo)
      formula: "Sella 50% Zeón base (resta del Zeón máx.); mant. / 2"
    - etiqueta: PM Magia Natural
      formula: "2 * Presencia base + bono DES + Proyectado (+0..+120)"
    - etiqueta: Dif. Magia Natural
      formula: "Dif_nivel(14..36) + mod_Distancia + mod_Duración"
authorFaqs:
  - id: faq-teo-vodoun-momento
    question: "En Vodoun, ¿puedes tirar Proyección primero y decidir después usar el vínculo si fallas?"
    summary: "No. Debe decidirse previamente antes de lanzar el conjuro si se emplea el vínculo físico para hacerlo automático."
    sourceRef: "Compilación de los Foros, p. 37 (Preguntas de Edge)"
    sourceType: foros
    impact: aclara
  - id: faq-teo-erratas-arcana
    question: "¿Qué erratas oficiales afectan a Onmyodo, Chamánica y Magia Natural en Arcana Exxet?"
    summary: "1) Caligrafía Ritual es una habilidad secundaria del grupo Creativas basada en DES. 2) En el ejemplo de Llamar Espíritus, el coste de conversión es 200 Zeón en ambas transiciones (Débil→Normal y Normal→Poderosa). 3) En el ejemplo de Proyección Mágica Natural, el bono es +40 para alcanzar PM 120."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Arcana Exxet pp. 13, 16, 17)"
    sourceType: complemento
    impact: errata
  - id: faq-teo-mas-teoremas
    question: "¿Existen más teoremas mágicos oficiales además de los 5 publicados?"
    summary: "No. El autor confirmó que esos son los únicos desarrollados oficialmente; crear teoremas adicionales queda a discreción de cada mesa."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Arcana Exxet
    pages: "012–019"
    section: "Teoremas de Magia y Tablas 3–9"
  - book: Complemento Web Vol. 3
    pages: "2, 5"
  - book: Compilación de los Foros
    pages: "37"
  - book: El Círculo de Bardos
    pages: "13/01/2011"
catalogRefs:
  - magic-table
status: revisado
lot: C
---

## Índice de fichas dedicadas

Cada teorema alternativo dispone de su propia ficha con tablas completas y erratas oficiales:

- **[[teorema-onmyodo|Teorema Onmyodo]]** (*Tablas 3–4*, Ofuda y *Caligrafía Ritual*)
- **[[teorema-vodoun|Teorema Vodoun]]** (*Tabla 5*, Vínculos Físicos y rituales a distancia)
- **[[teorema-chamanismo|Teorema Chamánico]]** (Zonas Espirituales, *Llamar Espíritus* y nota *CW3* p. 5)
- **[[teorema-magia-natural|Teorema de Magia Natural]]** (*Tablas 6–9*, *Un paso atrás* y 8 especialidades)

## Onmyodo (Arcana Exxet, pp. 012–013)

Los *onmyoji* sellan magia en talismanes de papel (**Ofuda**) usando la habilidad secundaria **Caligrafía Ritual** (**Creativas, DES**).

| Nivel conjuro | Dif. Caligrafía (*Tabla 3*) | Tiempo (*Tabla 4*) | Mod. |
| --- | ---: | --- | ---: |
| 2–20 / 22–30 | `40` / `80` | 1 min / 5 min | `-40` / `-20` |
| 32–40 / 42–50 | `120` / `140` | 30 min / 1 h | `0` / `+20` |
| 52–60 / 62–70 | `180` / `240` | 1 día / 1 semana | `+40` / `+80` |
| 72–80 / 82–90 | `320` / `440` | 1 mes | `+120` |

- **Regla de Ofuda:** sellar un conjuro cuesta exactamente **la mitad de su Zeón Base** y **reduce temporalmente tu Zeón máximo** esa misma cifra hasta que se gaste o destruya. Al lanzar con el Ofuda apropiado recibes ese Zeón ya acumulado (sacarlo no divide tu ACT) y el **mantenimiento se reduce a la mitad** (destruirlo rompe el conjuro).
- **Sin Ofuda / Ofuda impropio:** sin talismán, solo puedes lanzar en **Grado Base al doble de Zeón**. Con un Ofuda de la misma vía y nivel igual o superior, puedes lanzar en cualquier grado, pero sin su Zeón precargado y pagando **×2 Zeón**.

## Vodoun (Arcana Exxet, pp. 014–015)

Especialistas en lazos espirituales (**Vínculos físicos**). Permiten lanzar un conjuro **Anímico** como **Automático** (sin PM) gastando un vínculo del objetivo; el blanco obtiene un bono a su **RM** según *Tabla 5*:
- **`+10` RM:** pelo, objeto personal, retrato o restos de un familiar directo.
- **`+20` RM:** sangre, pedazo de cuerpo u objeto personal mayor.
- **`+30` RM:** un familiar directo vivo.

- **Larga distancia:** sin línea de visión, requiere nombre, aspecto aproximado, ritual de **1 h cada 25 km** y añade **`+100` RM** adicional (no atraviesa lugares sellados sobrenaturalmente).
- **Desventaja:** todos los conjuros de **Ataque** hacen la **mitad de daño final** (redondeado hacia arriba en grupos de 5).

:::author-faq{id="faq-teo-vodoun-momento"}:::

## Magia Chamánica (Arcana Exxet, pp. 015–016)

Canaliza espíritus del entorno; no permite aprender ni usar **Nigromancia**.

| Zona Espiritual | Efecto mecánico | Llamar Espíritus (subir 1 grado) |
| --- | --- | --- |
| **Excepcional** | Energía espiritual (invisible), **Zeón / 2**, **`+30` ACT y PM** | No aplicable |
| **Poderosa** | **Zeón / 2** (como *Zeón Ilimitado*) | `500` Zeón (a Excepcional) |
| **Normal** | Sin modificadores, **sin grado Arcano** | `200` Zeón (a Poderosa) |
| **Débil** | 1 asalto + `10` Zeón/hora para contactar; **solo Base** | `200` Zeón (a Normal) |
| **Vacía** | Imposible lanzar conjuros | `1.000` Zeón (a Débil) |

- **Afinidad espiritual:** *Afines* suben **+1 grado** (saltándose el límite de zona); *Neutrales* igual; *Opuestos* bajan **-1 grado** (si era Base, falla). *Llamar Espíritus* solo mejora **1 grado sobre la condición original** del lugar.

## Magia Natural (Arcana Exxet, pp. 017–019)

Lanza efectos improvisados (**Niveles 1–5**) mediante un **Control de POD** contra `Dif_nivel + Distancia + Duración`. (Un mago estándar puede usar la regla opcional *Un paso atrás* con **`-4` a POD**).

- **Mod. por Zeón gastado (*Tabla 8*):** `0+ → -8`, `20+ → -4`, `50+ → 0`, `100+ → +2`, `150+ → +4`, `200+ → +6`, `300+ → +8`, `400+ → +10`, `500+ → +12`, `750+ → +14`, `1000+ → +16`.
- **Mod. de Distancia/Duración (*Tabla 7*):** Toque `+0`, Objeto / Proyectado `+0` → `+1`, Proy. `+40/+80/+120` → `+2/+3/+4`; Instantáneo `+0`, 5 asaltos `+1`, 1 min `+2`, 10 min `+3`, 1 h `+4`, 1 día `+5`.
- **Resultado (*Tabla 9*):** `≥ +3` éxito limpio; `+1/+2` éxito perdiendo *Nivel* Cansancio; `0` éxito parcial; `-1 a -4` falla + Cansancio; `-5 a -8` pierde ½ Zeón y `-80` toda acción (`10/h`); `≤ -9` inconsciente días y pierde *Nivel* puntos de **POD**.
- **Límites:** duración máx. **1 día**, un mismo efecto anímico **1 vez/día por blanco**, prohibida a seres creados mágicamente. **Especialidad opcional:** `+2` al principio elegido (`-2` al resto; o `+4` a un solo elemento sin bono al resto).

:::catalog{type="magic-table" filter="magiaNaturalDifBase" title="Dificultad base por Nivel de Efecto (magic.json)" limit="6"}:::

:::author-faq{id="faq-teo-erratas-arcana"}:::
:::author-faq{id="faq-teo-mas-teoremas"}:::

Ver también [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]] y [[vias-de-magia-y-subvias|Vías de Magia y Sub-vías]].
