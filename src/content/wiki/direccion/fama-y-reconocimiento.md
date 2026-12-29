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

## Ganancia escalonada y los cinco grupos (pp. 290–291)

La fama depende de lo que **la gente sabe**, no de hazañas secretas. *Ejemplo oficial (p. 291):* con `18` puntos (*Conocido*, `-1`) y un premio de `+10`, descuentas `1` (`9` sobrantes), subes a *Popular* (`20`, quedan `7`), y restas la nueva dificultad `-3` → **`24` puntos**. Los cinco grupos (*Audacia, Cobardía, Honorabilidad, Infamia, Habilidad*) describen *cómo* percibe la sociedad la suma total.

- **Derrotar rival célebre:** mitad de su fama solo si su nivel de reconocimiento es **`≥`** al propio.
- **Ventaja Fama:** `1 PC = 40 pts` (*Famoso*), `2 PC = 65 pts` (*Célebre*).

Consulta [[trasfondo-ventajas-y-desventajas-gaia|Trasfondo, Ventajas y Desventajas de Gaïa]] y [[contactos-y-aliados|Contactos y Aliados]].
