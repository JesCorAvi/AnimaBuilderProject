---
slug: venenos-y-antidotos
title: Venenos y Antídotos
aliases: [Venenos, Antídotos, Tabla 20, Tabla 73, Tabla 74, RV, Curare, Cianuro, Belladona, Arsénico real, Savia de Ramalen]
namespace: reglas
category: sistema
bookTheme: core
priority: 89
tldr: "Venenos (INT, conocimiento) identifica y prepara toxinas y antídotos (T20: 40=Nv10 hasta 440=Nv90). La RV requerida es 2 × nivel del efecto base (los modificadores Mortal +10, Contacto +10, Rápido +5, etc. elevan el nivel total pero NO la RV). Un antídoto específico anula el veneno; uno genérico da 1 nueva RV con bono 2 × (Nv antídoto − Nv veneno)."
tldrSteps:
  - "Calcular la RV = 2 × nivel base del efecto (antes de sumar modificadores de velocidad, vía o mortalidad)."
  - "Si falla la RV: activación por defecto en 1 h; duración en horas = fracaso (efecto adicional: RV -20)."
  - "Un mismo veneno solo puede inocularse de nuevo cada 5 asaltos."
  - "Aplicar antídoto específico (anulación total) o genérico (una única nueva RV con ±2 × diferencia de nivel)."
quickTable:
  caption: Modificadores de nivel (NO suben la RV) y tabla rápida (T20/T73)
  headers: [Modificador de veneno, Ajuste de nivel, Nivel Veneno, Dificultad T20 / RV T73]
  rows:
    - ["Veneno mortal", "+10", "10 / 20", "FAC (40) / MED (80) → RV 20 / 40"]
    - ["Coma o paralización completa", "+5", "30 / 40", "DIF (120) / MDF (140) → RV 60 / 80"]
    - ["Efecto rápido (unos min.) / automático (2–3 as.)", "+5 / +10", "50 / 60", "ABS (180) / CIM (240) → RV 100 / 120"]
    - ["Contacto o inhalación", "+10", "70 / 80", "IMP (280) / INH (320) → RV 140 / 160"]
    - ["Duración larga (días) / efecto añadido", "+5 c/u", "90 / 100", "ZEN (440) / — → RV 180 / 200"]
    - ["Efecto retardado (días)", "-10", "Inmun. nat.", "Inmune a Nv ≤70 (salvo Gnosis >25/magia)"]
infobox:
  tipo: Regla de peligro y habilidad
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "55, 232–234"
    section: "Venenos (T20) y Cap. 14: Venenos y Antídotos (T73–T74)"
  terminosClave: [Venenos, Antídotos, RV, Tabla 20, Tabla 73, Tabla 74, Efecto añadido]
  formulasRapidas:
    - etiqueta: RV del veneno
      formula: "RV = 2 × nivel base (antes de modificadores)"
    - etiqueta: Antídoto genérico
      formula: "1 nueva RV con bono/penalizador = 2 × (Nv antídoto − Nv veneno)"
references:
  - book: Core Exxet
    pages: "55, 232–234"
    section: "Venenos (T20), T73, T74 y Antídotos"
status: revisado
lot: R2
---

## Mecánica general de los venenos

*Venenos* (`INT`, **conocimiento académico**) permite reconocer toxinas por aspecto, sabor o síntomas y elaborar compuestos o antídotos según la **Tabla 20** (`40` Fácil = nivel `10`, hasta `440` Zen = nivel `90`). Ver [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]].

- **Resistencia (`RV`):** `RV = 2 × nivel base del efecto` (*Tabla 73*). Los **modificadores** listados abajo alteran el nivel de creación/potencia, **pero NO aumentan la `RV`** (ej. un veneno mortal de nivel `70` tiene nivel de efecto `60 + 10` por mortal, así que exige **`RV 120`**, no `140`).
- **Valores por defecto:** activación **`1 hora`**, duración en **horas = margen de fallo** en la `RV`, inoculación por **ingestión o herida sangrante**.
- **Frecuencia de inoculación:** un mismo veneno solo puede intentar afectar a un blanco **una vez cada `5` asaltos**.
- **Rangos de origen:** `10–20` plantas/animales menores; `30–50` especies mortíferas; `60–70` compuestos complejos; **`80+`** necesariamente de origen sobrenatural.
- **Inmunidad a venenos naturales:** protege contra todo veneno de nivel **`≤ 70`**, salvo producidos por magia o seres de `Gnosis > 25`.

## Modificadores oficiales (p. 233)

| Modificador | Ajuste de nivel | Efecto exacto |
| --- | --- | --- |
| **Veneno mortal** | `+10` | Muerte si falla la `RV` y no recibe antídoto antes de la activación. |
| **Coma o paralización completa** | `+5` | Deja inconsciente en coma o totalmente paralizado. |
| **Efecto rápido** | `+5` | Activación en un par de minutos. |
| **Efecto automático** | `+10` | Activación en `2–3` asaltos. |
| **Duración larga** | `+5` | Dura **días** (en vez de horas) por cada punto de fracaso; acumulable para doblar duración. |
| **Por contacto / inhalación** | `+10` | Basta rozar la piel u olerlo. |
| **Efecto retardado** | `-10` | Tarda varios días en activarse. |
| **Efecto añadido** | `+5` | Segunda secuela con una sola tirada: el efecto añadido se resiste a **`RV - 20`** (si es mortal, la muerte siempre usa la `RV` más baja). |

## Antídotos (p. 234)

- **Antídoto específico:** creado para ese veneno concreto; suministrado a tiempo, **anula automáticamente** sus efectos.
- **Antídoto genérico:** posee un nivel (`10–100`) y otorga **una única nueva tirada de `RV`** aplicando un modificador igual al **doble de la diferencia de nivel** (`2 × [Nv antídoto − Nv veneno]`).

## Lista oficial de venenos (Tabla 74)

| Veneno | Nivel | Efectos y `RV` | Activación | Duración | Vía |
| --- | --- | --- | --- | --- | --- |
| **Talio** | `20` | Dolor (`RV 40`) | Normal | Normal | Sangre |
| **Cantaridina** | `30` | Ira (`RV 60`) | Normal | Normal | Sangre |
| **Vinagre de saturno** | `40` | Dolor (`RV 60`), Ceguera (`RV 40`) | Normal | Larga | Ingestión |
| **Muscarina** | `40` | Alucinaciones (`RV 60`) | Normal | Normal | Olfativa |
| **Acqua Toffana** | `40` | Debilidad (`RV 80`), Neg. a toda acción (`RV 60`) | Retardada | Larga | Ingestión |
| **De serpiente** | `40` | Muerte (`RV 60`) | Normal | Normal | Sangre |
| **Atropina** | `50` | Alucinaciones (`RV 80`) | Normal | Normal | Contacto |
| **Arsénico real** | `50` | Muerte (`RV 80`) | Normal | Normal | Ingestión |
| **Belladona** | `50` | Inconsciencia (`RV 80`) | Rápida | Larga | Ingestión |
| **Cianuro** | `50` | Muerte (`RV 60`) | Instantánea | Normal | Ingestión |
| **Curare** | `60` | Paralización (`RV 80`), Muerte (`RV 60`) | Rápida | Normal | Sangre |
| **Al-Baladín** | `60` | Daño (`RV 100`), Neg. a toda acción (`RV 80`) | Rápida | Normal | Sangre |
| **Cobra blanca** | `70` | Muerte (`RV 100`) | Instantánea | Normal | Sangre |
| **Savia de Ramalen** | `80` | Terror (`RV 120`), Ceguera (`RV 100`) | Rápida | Normal | Contacto |
