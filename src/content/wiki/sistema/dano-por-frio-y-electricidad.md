---
slug: dano-por-frio-y-electricidad
title: Daño por Frío y Electricidad
aliases: [Frío, Electricidad, Shock eléctrico, Congelación, Tabla 78, Tabla 79, Intensidades de frío, Intensidades de electricidad]
namespace: reglas
category: sistema
bookTheme: core
priority: 83
tldr: "Ni el frío ni la electricidad provocan sangrado, pero ambos exigen una RF independiente de los críticos contra el daño recibido en PV. Frío: curación ×2 y negativo = fracaso (-5/asalto; acum. ÷5). Electricidad: negativo = fracaso (-10/asalto) e inconsciencia si falla por > 60."
tldrSteps:
  - "Tras perder PV por frío o electricidad, tirar RF contra la cantidad de daño sufrida."
  - "Frío: aplicar negativo a toda acción = fallo (baja 5/asalto); daño orgánico tarda ×2 en curar."
  - "Electricidad: aplicar negativo a toda acción = fallo (baja 10/asalto); fallo > 60 = inconsciente."
quickTable:
  caption: Tablas 78 (Frío) y 79 (Electricidad) — Core Exxet p. 235
  headers: [Intensidad, Frío T78 (equiv. / base), Electricidad T79 (equiv. / base)]
  rows:
    - ["1 / 3", "Escarcha (5) / —", "Chispa (5) / Elec. estática (15)"]
    - ["5 / 7", "Nieve (25) / —", "Peq. descarga (25) / Anguila (35)"]
    - ["10 / 20", "Hielo (50) / Iceberg (100)", "— / Rayo (100)"]
    - ["30 / 40", "Tormenta polar (150) / —", "— / Tormenta eléctrica (200)"]
    - ["50", "Zona glacial (250)", "—"]
infobox:
  tipo: Regla de daño elemental
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "234–235"
    section: "Capítulo 14: Frío, Electricidad e Intensidades (Tablas 78–79)"
  terminosClave: [Frío, Electricidad, RF, Shock eléctrico, Tabla 78, Tabla 79]
  formulasRapidas:
    - etiqueta: Control de shock
      formula: "RF vs PV perdidos  |  Frío: -5/as. (acum. ÷5)  |  Elec.: -10/as. (>60 inconsciente)"
references:
  - book: Core Exxet
    pages: "234–235"
    section: "Daño por frío, Daño eléctrico y Tablas 78–79"
status: revisado
lot: R3
---

## Efectos secundarios del frío (FRI)

- **Sin desangramiento**, pero las lesiones en seres orgánicos tardan **el doble de tiempo** en curarse.
- **Control térmico:** tras perder PV por frío, tira **`RF`** contra la cantidad de **PV perdidos** (independiente de cualquier [[criticos-y-localizaciones|crítico]]). Criaturas con [[acumulacion-de-dano|Acumulación de Daño]] **dividen el daño entre `5`** para esta dificultad.
- **Consecuencia:** negativo a toda acción igual al margen de fallo; se disipa a razón de **`5` puntos por asalto**.
- **Intensidades de frío (*Tabla 78*):** no causan daño automático directo en humanos (salvo exposición prolongada que provoca enfermedades o muerte a criterio del DJ). Para seres especialmente vulnerables al frío se usa `Intensidad × 5`: `1` escarcha (`5`), `5` nieve (`25`), `10` hielo (`50`), `20` iceberg (`100`), `30` tormenta polar (`150`), `50` zona glacial (`250`).

## Efectos secundarios de la electricidad (ELE)

- **Sin desangramiento.**
- **Shock eléctrico:** ante **cualquier** pérdida de PV eléctricos (por mínima que sea), tira **`RF`** contra el **daño sufrido en PV** (independiente de críticos).
- **Consecuencia:** negativo a toda acción igual al fallo; se disipa a razón de **`10` puntos por asalto**. **Fallar por más de `60` puntos** deja al personaje **automáticamente inconsciente**.
- **Intensidades de electricidad (*Tabla 79*):** el contacto directo causa daño base `Intensidad × 5`: `1` chispa (`5`), `3` electricidad estática (`15`), `5` pequeña descarga (`25`), `7` anguila eléctrica (`35`), `20` rayo (`100`), `40` potente tormenta eléctrica (`200`).

*(Ver [[dano-por-fuego-e-intensidades|Daño por Fuego e Intensidades]] y [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].)*
