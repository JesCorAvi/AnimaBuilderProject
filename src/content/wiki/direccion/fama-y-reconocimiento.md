---
slug: fama-y-reconocimiento
title: Fama y Reconocimiento (Tabla 34)
aliases: [Fama, Puntos de fama, Tabla 34 Fama, Reconocimiento, Audacia, Cobardía, Honorabilidad, Infamia, Habilidad fama]
namespace: reglas
category: direccion
bookTheme: core
priority: 88
tldr: "Gaïa Vol. I (pp. 290–291, Tabla 34) mide la notoriedad entre 0 (Desconocido) y 100 (Más allá de las leyendas), aplicando un penalizador creciente (-0 a -25/NA) al ganar nuevos puntos según el escalón. La fama se reparte en cinco grupos (Audacia, Cobardía, Honorabilidad, Infamia y Habilidad) y decae -1 punto cada dos meses de inactividad."
tldrSteps:
  - "Clasificar el acto (menor 1–15, importante 15–25, máximo 25–40, leyenda 40–60, obra 10–40 o duelo = ½ fama del rival si ≥ propia)."
  - "Restar la Dificultad del tramo actual (Tabla 34); si el sobrante cruza al siguiente tramo, aplicar también la Dificultad del nuevo escalón."
  - "Repartir los puntos ganados entre Audacia, Cobardía, Honorabilidad, Infamia y Habilidad según lo que realmente se cuente."
  - "Descontar 1 punto cada 2 meses sin hechos notables (a criterio del DJ)."
quickTable:
  caption: "Tabla 34: Fama y reconocimiento (Gaïa Vol. I p. 290)"
  headers: [Puntos, Nivel de reconocimiento, Dificultad, Notas]
  rows:
    - ["0", "Desconocido", "-0", "Sin notoriedad"]
    - ["10", "Conocido", "-1", "Círculo local o profesional"]
    - ["20", "Popular", "-3", "Poblaciones cercanas"]
    - ["30", "Renombrado", "-5", "Dentro de su país o gremio"]
    - ["40", "Famoso", "-10", "Trasciende fronteras (Fama 1 PC)"]
    - ["50", "Célebre", "-15", "Celebridad mundial (Fama 2 PC = 65)"]
    - ["70", "Legendario", "-25", "Múltiples versiones de su leyenda"]
    - ["100", "Más allá de las leyendas", "NA", "Mito universal"]
infobox:
  tipo: Regla opcional social
  subsistema: Dirección / Trasfondo (Gaïa I)
  libroPrincipal:
    book: Gaïa Vol. I
    pages: "290–291"
    section: "Capítulo VII: Fama y Reconocimiento (Tabla 34)"
  terminosClave: [Fama, Tabla 34, Reconocimiento, Audacia, Infamia, Honorabilidad]
  formulasRapidas:
    - etiqueta: Pérdida natural
      formula: "-1 punto de fama cada 2 meses sin hechos llamativos"
references:
  - book: Gaïa Vol. I
    pages: "290–291"
    section: "Fama y Reconocimiento (Tabla 34)"
status: revisado
lot: R12A
---

## Ganancia escalonada y ejemplo oficial (pp. 290–291)

La fama mide **lo que la gente conoce o rumorea**, nunca proezas secretas (evitar el despertar del *Filisnogos* sin testigos da `0` puntos). Al cruzar de un escalón a otro en la **Tabla 34**, el resto aplica también la dificultad del **nuevo** nivel (sin bajar jamás de él):

- **Ejemplo oficial (p. 291):** con **`18` puntos** (*Conocido*, dif. `-1`), realizas un acto de **`+10` puntos**. Pagas `-1` (`9` sobrantes), subes a *Popular* (`20`, quedan `7`), restas la nueva dificultad `-3` (`4` restantes) y terminas en **`24` puntos**.
- **Ejemplos de premios:**
  - *Actos menores (`1–15`):* destacar en batalla, salvar una aldea de bandidos, ganar un torneo regional.
  - *Actos importantes (`15–25`):* evitar en público el asesinato de un príncipe, atentado sonado, robar una obra célebre.
  - *Máxima trascendencia (`25–40`):* contener un ejército en las puertas de una fortaleza, salvar una ciudad de un cataclismo, ganar el *Tao Zan*.
  - *Actos de leyenda (`40–60`):* asesinar públicamente a la Emperatriz o arrasar *Albidion* a lomos de un dragón.
  - *Derrotar rival prestigioso:* **`½` de su fama** solo si su nivel de reconocimiento es **`≥`** al propio (y es conocido por combatir).
  - *Obra famosa (`10–40`):* paseo de esculturas (`10`), pieza en el Museo Imperial (`25–30`), palacio de la Emperatriz (`40`).

## Pérdida y los cinco grupos de fama (p. 291)

La fama se desvanece lentamente: por defecto **`-1` punto cada `2` meses** sin hazañas llamativas (el DJ puede acelerar o congelar este olvido). La puntuación total se desglosa en cinco facetas que indican *cómo* se percibe al personaje (*ej.:* `55` total = `30` Infamia + `20` Habilidad + `5` Audacia → alguien cruel y temible):

- **Audacia:** actos valientes y arriesgados.
- **Cobardía:** conducta pusilánime o huida del peligro.
- **Honorabilidad:** honestidad, rectitud y virtud (admiración positiva).
- **Infamia:** crueldad y actos desalmados (miedo e intimidación).
- **Habilidad:** pericia reconocida (combate, forja, arte o ciencia).

*Ventaja Fama:* `1 PC = 40 pts` (*Famoso*), `2 PC = 65 pts` (*Célebre*). Consulta [[trasfondo-ventajas-y-desventajas-gaia|Trasfondo de Gaïa]] y [[contactos-y-aliados|Contactos y Aliados]].
