---
slug: caidas
title: Caídas
aliases: [Caída, Caídas, Tabla 71, Daño por caída]
namespace: reglas
category: sistema
bookTheme: core
priority: 82
tldr: "Las caídas (Tabla 71, de 2 m a +50 m) se resuelven como un ataque contra Acrobacias (o Saltar a +1 grado de dificultad). Si el control falla, la diferencia menos la Absorción CON es el porcentaje aplicado al daño base (20 a 160). Pinchos o terreno hostil añaden +10 a +40 daño o cambian el crítico."
tldrSteps:
  - "Consultar dificultad y daño base según altura en la Tabla 71."
  - "Tirar Acrobacias (o Saltar con +1 grado de dificultad)."
  - "Si falla: aplicar (dificultad − resultado − Absorción CON) % del daño base."
quickTable:
  caption: Tabla 71 — Caídas (Core Exxet p. 230)
  headers: [Distancia, Dificultad, Daño base]
  rows:
    - ["2 m", "Fácil (40)", "20"]
    - ["5 m", "Media (80)", "40"]
    - ["10 m", "Difícil (120)", "60"]
    - ["15 m", "Muy difícil (140)", "80"]
    - ["20 m", "Absurdo (180)", "100"]
    - ["30 m", "Casi imposible (240)", "120"]
    - ["50 m", "Imposible (280)", "140"]
    - ["+50 m", "Inhumano (320)", "160"]
infobox:
  tipo: Regla de peligro ambiental
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "230"
    section: "Capítulo 14: Caídas (Tabla 71)"
  terminosClave: [Caída, Tabla 71, Acrobacias, Saltar, TA CON]
  formulasRapidas:
    - etiqueta: Cálculo de daño
      formula: "(Dif. − Acrobacias − Absorción CON) % × Daño base"
references:
  - book: Core Exxet
    pages: "230"
    section: "Caídas y Tabla 71"
status: revisado
lot: R3
---

## Resolución paso a paso

Cuando un personaje cae desde cierta altura (p. ej. tras fallar *Trepar* o arrojarse desde un tejado):

- **Control:** lanza **`Acrobacias`** contra la dificultad de la **Tabla 71**. Con permiso del DJ puede usarse **`Saltar`**, pero aumentando **un grado** la dificultad (ver [[secundarias-atleticas|Secundarias Atléticas]]).
- **Éxito:** cae sin daño ni consecuencias adicionales.
- **Fallo:** la caída actúa exactamente como un ataque contundente: resta la **Absorción `CON`** (`20 + TA × 10`) de la diferencia `(dificultad − resultado)` para hallar el porcentaje de daño sobre el daño base (ver [[dano-y-armadura|Daño y Armadura]]).
- **Superficies peligrosas:** un foso con pinchos o rocas afiladas añade **`+10` a `+40`** al daño base o sustituye el crítico primario por *FIL* o *PEN*.

:::callout{variant="ejemplo" title="Caída de 20 metros (Core p. 230)"}
Un personaje con *Acrobacias* `60` y `TA 1` (*CON*) cae `20 m` (*Absurdo `180`*, daño base `100`). Saca `25` → total `85`. Diferencia: `180 − 85 = 95`. Restando Absorción `30` queda `65` → **`60 %` de `100` = `60 PV`**.
:::

*(Ver hub en [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].)*
