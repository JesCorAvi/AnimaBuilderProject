---
slug: enfermedades-y-contagio
title: Enfermedades y Contagio
aliases: [Enfermedad, Enfermedades, Contagio, Plaga, Tabla 75, RE]
namespace: reglas
category: sistema
bookTheme: core
priority: 82
tldr: "Las enfermedades (Nivel 10–100, Tabla 75) exigen una RE diaria = Nivel × 2. Pasar la RE solo alivia temporalmente los síntomas; para curarse del todo hace falta superarla por +40 puntos. Los modificadores Contagiosa (+10 nivel) y Plaga (+20 nivel) expanden el riesgo de infección."
tldrSteps:
  - "Consultar RE = Nivel × 2 en la Tabla 75."
  - "Tirar RE cada día: superar alivia síntomas; superar por +40 cura definitivamente."
  - "Un médico puede diagnosticar (Medicina vs 3 × Nivel) y otorgar +margen a una nueva RE."
quickTable:
  caption: Tabla 75 y modificadores de contagio (Core Exxet p. 234)
  headers: [Nivel, RE diaria, Cura definitiva (+40), Modificador]
  rows:
    - ["10 / 20 / 30", "20 / 40 / 60", "60 / 80 / 100", "Contacto sangre/saliva → misma RE"]
    - ["40 / 50 / 60", "80 / 100 / 120", "120 / 140 / 160", "Contagiosa: +10 nivel (convivencia)"]
    - ["70 / 80", "140 / 160", "180 / 200", "Plaga: +20 nivel (50 m / > 3 h)"]
    - ["90 / 100", "180 / 200", "220 / 240", "Errata CW3: base > dif. aprueba auto"]
infobox:
  tipo: Regla de peligro ambiental
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "234"
    section: "Capítulo 14: Enfermedades (Tabla 75)"
  terminosClave: [Enfermedad, RE, Contagiosa, Plaga, Tabla 75]
  formulasRapidas:
    - etiqueta: RE diaria / curación
      formula: "RE = Nivel × 2  |  Cura definitiva: superar por +40"
    - etiqueta: Diagnóstico médico
      formula: "Medicina vs (3 × Nivel) → +margen a nueva RE"
references:
  - book: Core Exxet
    pages: "234"
    section: "Enfermedades y Tabla 75"
  - book: Core Exxet
    pages: "51–52"
    section: "Medicina: diagnóstico"
status: revisado
lot: R3
---

## Dinámica diaria y curación

A diferencia de los venenos (ver [[venenos-y-antidotos|Venenos y Antídotos]]), una enfermedad puede prolongarse semanas o meses:

- **Resistencia diaria (`RE`):** equivale a **`Nivel × 2`** (*Tabla 75*: `10 → 20`, `20 → 40`, `30 → 60`, `40 → 80`, `50 → 100`, `60 → 120`, `70 → 140`, `80 → 160`, `90 → 180`, `100 → 200`).
- **Alivio vs curación:** superar la `RE` diaria solo suspende temporalmente los efectos ese día. Para **librarse definitivamente** de la enfermedad es necesario **superar la `RE` por `+40` puntos**.
- **Tratamiento médico:** un diagnóstico exitoso de [[medicina-y-tratamiento-de-heridas|Medicina]] (dificultad `3 × nivel`) otorga una nueva tirada de `RE` con un **bono igual al margen** obtenido sobre la dificultad.

## Contagio y modificadores de nivel

Por defecto, entrar en contacto con **sangre o saliva** del enfermo obliga a superar la misma `RE`.

- **Contagiosa (`+10` al nivel):** cualquiera que permanezca cierto tiempo junto al enfermo debe tirar `RE` incluso sin contacto directo.
- **Plaga (`+20` al nivel):** cualquiera que esté a **`50 m`** del enfermo o visite un lugar donde haya permanecido **más de `3` horas** debe tirar `RE`.

*(Hub de peligros en [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].)*
