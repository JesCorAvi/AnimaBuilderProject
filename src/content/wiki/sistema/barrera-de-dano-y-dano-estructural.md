---
slug: barrera-de-dano-y-dano-estructural
title: Barrera de Daño y Daño Estructural
aliases: [Barrera de daño, Daño estructural, Puntos estructurales, Tabla 81, Romper muros, Derribar puertas]
namespace: reglas
category: sistema
bookTheme: core
priority: 87
tldr: "Los objetos y edificios tienen Puntos Estructurales (sus PV) y Barrera de Daño (daño base mínimo para deteriorarlos), recogidos en la Tabla 81. Los ataques contra cosas usan Acumulación de daño sin defensa. Todo ataque capaz de dañar energía ignora la Barrera de Daño. El arma agresora tira rotura (-2 blando, 4 duro, 12 excepcional)."
tldrSteps:
  - "Comprobar que el daño base del ataque alcanza la Barrera de Daño de la Tabla 81 (o que el ataque daña energía)."
  - "Resolver como ataque con Acumulación de daño sin tirada de defensa del objeto hasta agotar sus Puntos Estructurales."
  - "Aplicar rotura al arma atacante según dureza del blanco (-2 blando, 4 duro, 12 consistencia excepcional)."
quickTable:
  caption: Ejemplos clave de la Tabla 81 (Core Exxet p. 236)
  headers: [Elemento, Presencia, Puntos Est., Barrera]
  rows:
    - ["Mesa / Silla / Barril", "20 / 15 / 20", "60 / 50 / 70", "20 / 20 / 30"]
    - ["Puerta normal / recia / metálica", "20 / 30 / 40", "100 / 200 / 300", "40 / 80 / 120"]
    - ["Muro troncos / piedra / macizo", "40 / 50 / 60", "300 / 400 / 450", "60 / 100 / 120"]
    - ["Casa / Mansión / Castillo", "70 / 120 / 160", "600 / 3.000 / 5.000", "80 / 100 / 140"]
    - ["Barca / Velero / Crucero / Gigante", "40 / 80 / 100 / 120", "200 / 600 / 1.000 / 2.000", "40 / 70 / 80 / 80"]
infobox:
  tipo: Regla de combate estructural
  subsistema: Sistema / Objetos
  libroPrincipal:
    book: Core Exxet
    pages: "236"
    section: "Capítulo 14: Barrera de Daño y Daño Estructural (Tabla 81)"
  terminosClave: [Barrera de daño, Puntos estructurales, Tabla 81, Rotura de arma]
  formulasRapidas:
    - etiqueta: Rotura al golpear objetos
      formula: "-2 blando  |  4 duro  |  12 consistencia excepcional"
references:
  - book: Core Exxet
    pages: "236"
    section: "Barrera de Daño y Tabla 81"
status: revisado
lot: R3
---

## Mecánica de destrucción de objetos

- **Puntos Estructurales:** equivalen a los PV del objeto; a `0` queda destrozado. Se atacan usando [[acumulacion-de-dano|Acumulación de Daño]] sin tirada de defensa.
- **Barrera de Daño:** es el **daño base mínimo** necesario para causar deterioro en un golpe directo. Una daga (`30` + `FUE 8` = `40`) nunca derribará un muro de piedra (`Barrera 100`); un mandoble (`90 + 20 = 110`) sí.
- **Excepción de energía:** cualquier ataque capaz de **dañar energía** ignora automáticamente la *Barrera de Daño*.
- **Rotura del arma agresora:** al golpear objetos, el arma debe soportar rotura según dureza: **`-2`** si es blando, **`4`** si es duro y **`12`** si tiene consistencia excepcional (ver [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]).
- **Desgaste paciente:** fuera de ataques directos (p. ej. serrar un barrote con cuchillo), el DJ aplica sentido común.

## Tabla 81 completa (Core Exxet p. 236)

| Elemento | Presencia | Puntos Est. | Barrera | Elemento | Presencia | Puntos Est. | Barrera |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Piedra pequeña | `10` | `40` | `60` | Rejas metálicas | `40` | `200` | `120` |
| Roca enorme | `30` | `300` | `100` | Árbol pequeño | `30` | `200` | `40` |
| Mesa | `20` | `60` | `20` | Árbol grande | `60` | `500` | `60` |
| Silla | `15` | `50` | `20` | Choza | `50` | `400` | `50` |
| Barril | `20` | `70` | `30` | Casa | `70` | `600` | `80` |
| Arcón | `20` | `70` | `50` | Caserón | `100` | `2.000` | `100` |
| Arcón reforzado | `25` | `150` | `80` | Mansión | `120` | `3.000` | `100` |
| Carro | `40` | `300` | `40` | Palacio | `140` | `4.000` | `120` |
| Carruaje | `50` | `350` | `60` | Castillo | `160` | `5.000` | `140` |
| Muro de troncos | `40` | `300` | `60` | Poblado | `140` | `NA` | `NA` |
| Muro de piedra | `50` | `400` | `100` | Ciudad | `160` | `NA` | `NA` |
| Muro piedra macizo | `60` | `450` | `120` | Metrópolis | `200` | `NA` | `NA` |
| Puente | `60` | `400` | `90` | Barca | `40` | `200` | `40` |
| Puente macizo | `80` | `800` | `120` | Velero | `80` | `600` | `70` |
| Puerta normal | `20` | `100` | `40` | Crucero | `100` | `1.000` | `80` |
| Puerta recia | `30` | `200` | `80` | Barco gigantesco | `120` | `2.000` | `80` |
| Puerta metálica | `40` | `300` | `120` | Rastrillo | `60` | `500` | `120` |

*(Ver [[presencia-de-objetos-y-estructuras|Presencia de Objetos y Estructuras]] y [[legados-de-sangre|Ojos de la Muerte]].)*
