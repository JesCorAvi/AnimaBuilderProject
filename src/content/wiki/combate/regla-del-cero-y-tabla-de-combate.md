---
slug: regla-del-cero-y-tabla-de-combate
title: Regla del Cero y Aclaraciones de la Tabla de Combate
aliases: [Regla del cero, Resultado 0, Empate en combate, Tabla de combate, Empate ataque defensa]
namespace: reglas
category: combate
bookTheme: core
priority: 82
tldr: "Complemento Web Vol. 1 (p. 3) resuelve el caso borde omitido en Core Exxet cuando Ataque Final - Defensa Final = 0 exacto: el defensor NO sufre daño, NO es puesto a la defensiva y conserva su acción normal, pero TAMPOCO obtiene contraataque. También reitera que no es obligatorio desarrollar Parada y Esquiva a la vez (usar la opuesta penaliza -60)."
tldrSteps:
  - "Si Resultado del Asalto > 0: impacta y pone a la defensiva (Tabla 42)."
  - "Si Resultado del Asalto = 0 exacto: ni daño, ni puesta a la defensiva, ni contraataque."
  - "Si Resultado del Asalto < 0: fallo y contraataque opcional (Acción Respuesta)."
quickTable:
  caption: "Tres desenlaces exactos de la Tabla de Combate (CW1 p. 3)"
  headers: [Resultado (AF - DF), Daño / Absorción, Puesto a defensiva, Contraataque]
  rows:
    - ["> 0", "Sí (neto ≥ 10 → %)", "Sí (siempre)", "No"]
    - ["= 0 (exacto)", "No (0 PV)", "No (actúa normal)", "No"]
    - ["< 0", "No (0 PV)", "No (actúa normal)", "Sí (+½ dif., máx. +150)"]
infobox:
  tipo: Aclaración oficial
  subsistema: Combate
  libroPrincipal:
    book: Complemento Web Vol. 1
    pages: "3"
    section: "Preguntas Frecuentes: La Tabla de Combate y Habilidad de defensa"
  terminosClave: [Regla del cero, Empate, Tabla de Combate, Parada, Esquiva, "-60"]
references:
  - book: Complemento Web Vol. 1
    pages: "3"
    section: "Resultado 0 en Tabla de Combate y Habilidad de defensa"
  - book: Core Exxet
    pages: "86–87"
    section: "Resultado del Asalto"
status: revisado
lot: R5
---

## Qué ocurre al obtener exactamente 0 en combate

*Core Exxet* (p. 87) detalla los resultados positivos y negativos, pero omite el empate exacto (`Ataque Final = Defensa Final`). *Complemento Web Vol. 1* (p. 3) cierra ese vacío de forma oficial:

- **Sin daño:** el defensor no sufre pérdida de PV ni se comprueba la Absorción.
- **Sin pérdida de acción:** **no** queda *puesto a la defensiva* y podrá actuar con normalidad cuando llegue su turno por [[iniciativa|Iniciativa]].
- **Sin contraataque:** tampoco obtiene *Acción Respuesta* ni bono alguno contra su atacante.

## Recordatorio sobre Parada y Esquiva opuestas

En la misma página (*CW1*, p. 3), se recuerda que **no** es obligatorio desarrollar simultáneamente *Parada* y *Esquiva* (ambas cumplen la misma función narrativa y mecánica). Quien desarrolle solo una y quiera usar la otra en una ocasión puntual aplica **`-60`** (además del cambio de característica `DES`/`AGI`, ver [[ataque-y-defensa|Ataque y Defensa]]).
