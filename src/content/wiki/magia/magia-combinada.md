---
slug: magia-combinada
title: Magia Combinada (Arcana Tabla 10)
aliases: [Magia combinada, Arcana Tabla 10, Lanzar conjuro en grupo, Enlazar conjuro combinado, Círculo de magia]
namespace: reglas
category: magia
bookTheme: arcana
priority: 86
tldr: "La esfera metamágica Magia Combinada (Potestas Archanum, Arcana Exxet p. 024) permite sumar el Zeón de varios magos cercanos que conozcan el mismo conjuro (mín. ½ coste base c/u, diferencia de PM ≤ 100), usando la PM más alta, el turno más lento y la mayor INT + bono de la Tabla 10 (+0 con 2 hasta +9 con 101+)."
tldrSteps:
  - "Verificar que todos poseen la esfera Magia Combinada, están próximos, conocen el conjuro y aportan ≥ ½ del Zeón base."
  - "Ajustar PM si la diferencia entre el más alto y el más bajo supera 100."
  - "Sumar el Zeón válido, usar la mayor PM, el turno más lento y el mayor POD para dirigir."
  - "Calcular grado máximo posible usando max(INT) + bono de grupo de la Tabla 10."
quickTable:
  caption: "Tabla 10: Bono a la Inteligencia en Magia Combinada (Arcana Exxet p. 024)"
  headers: [Componentes, Bono INT, Componentes, Bono INT]
  rows:
    - ["2", "+0", "12", "+5"]
    - ["3 a 4", "+1", "13 a 20", "+6"]
    - ["5 a 6", "+2", "21", "+7"]
    - ["7", "+3", "22 a 100", "+8"]
    - ["8 a 11", "+4", "101+", "+9"]
infobox:
  tipo: Esfera metamágica
  subsistema: Magia (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "024"
    section: "Potestas Archanum: Magia Combinada (Tabla 10)"
  terminosClave: [Magia Combinada, Tabla 10, Potestas Archanum, Enlazar Conjuros, Proyección Mágica]
  formulasRapidas:
    - etiqueta: Requisitos por mago
      formula: "Zeón aportado ≥ ½ coste Base | ΔPM ≤ 100"
references:
  - book: Arcana Exxet
    pages: "024"
    section: "Magia Combinada y Tabla 10"
status: revisado
lot: R6
---

## Requisitos y resolución del círculo mágico

Esta esfera de la rama *Potestas [[logias-perdidas|Archanum]]* (ver [[metamagia-y-esferas|Metamagia y Esferas]]) permite fusionar la energía mística de dos o más hechiceros en un único sortilegio masivo:

- **Proximidad y conocimiento:** todos deben estar cerca y conocer el conjuro que se lanza.
- **Aporte mínimo:** cada participante debe acumular al menos **la mitad del coste en Grado Base** (quien no alcance ese mínimo no logra enlazar su Zeón al conjunto).
- **Límite de `PM` (`100`):** si entre el mejor y el peor hay más de `100` puntos de `PM`, el superior debe rebajarla hasta quedar a `100` de distancia.
- **Parámetros resultantes:** se suma todo el Zeón aportado, se usa la **mayor `PM`**, el **turno más lento** (si es activo), el **mayor `POD`** para dirigir el conjuro (cedible) y **`max(INT) + bono Tabla 10`** para determinar el grado máximo lanzable.

## Combinación con Enlazar Conjuros

Si dos magos poseen tanto *Magia Combinada* como *Enlazar Conjuros*, pueden preparar sortilegios diferentes por separado y fusionarlos al lanzarse, empleando siempre el **turno más lento** de ambos lanzadores (*Arcana Exxet*, p. 024).
