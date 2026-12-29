---
slug: medicina-y-tratamiento-de-heridas
title: Medicina y Tratamiento de Heridas
aliases: [Medicina, Tabla 12, Tratamiento de heridas, Primeros auxilios, Hemorragia, Diagnóstico, Estabilizar, Autocuración]
namespace: reglas
category: sistema
bookTheme: core
priority: 88
tldr: "Medicina (INT, conocimiento: no tirarse sin PD) cumple tres funciones: diagnosticar enfermedades (dif. = 3 × nivel de la dolencia, dando +margen a la nueva RE), primeros auxilios (Fácil 40 detiene hemorragia; Media 80 estabiliza de Entre la Vida y la Muerte a 0 PV) y curar heridas recientes según la Tabla 12 (+10 % a +70 % del daño). Sin instrumental aplica -40; tratarse a sí mismo aplica -20."
tldrSteps:
  - "Comprobar instrumental (sin gasas/vendas: -40) y si el médico se trata a sí mismo (-20)."
  - "Para heridas: tirar una única vez en las horas posteriores y aplicar la Tabla 12 (% sobre el daño sufrido)."
  - "Para enfermedades: superar 3 × nivel de enfermedad para dar +margen a una nueva tirada de RE."
  - "Para emergencias: Fácil (40) detiene hemorragias; Media (80) saca de Entre la Vida y la Muerte (1 intento/hora)."
quickTable:
  caption: Tratamiento de heridas (Core Exxet Tabla 12)
  headers: [Dificultad, Valor, Efecto / Recuperación]
  rows:
    - ["Fácil (FAC)", "40", "Detener hemorragia"]
    - ["Media (MED)", "80", "Estabilizar (PV → 0)"]
    - ["Difícil (DIF)", "120", "+10 % del daño reciente"]
    - ["Muy Difícil (MDF)", "140", "+20 % del daño reciente"]
    - ["Absurdo (ABS)", "180", "+30 % del daño reciente"]
    - ["Casi Imposible (CIM)", "240", "+40 % del daño reciente"]
    - ["Imposible (IMP) / Inhumano (INH)", "280 / 320", "+50 % / +70 % del daño"]
infobox:
  tipo: Regla de habilidad
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "51–52"
    section: "Capítulo 4: Medicina (Tabla 12)"
  terminosClave: [Medicina, Tabla 12, Primeros auxilios, Hemorragia, Diagnóstico, RE]
  formulasRapidas:
    - etiqueta: Diagnóstico enfermedad
      formula: "Dificultad = 3 × nivel de enfermedad  →  +margen a nueva RE"
    - etiqueta: Penalizadores
      formula: "Sin instrumental: -40  |  Autocuración: -20"
references:
  - book: Core Exxet
    pages: "51–52"
    section: "Medicina y Tabla 12"
status: revisado
lot: R2
---

## Los tres usos mecánicos de Medicina

*Medicina* (`INT`) es una habilidad de **conocimiento académico** (ver [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]]): con `0 PD` no puede tirarse ni con `-30`.

### Diagnóstico y tratamiento de enfermedades

- **Dificultad:** el **triple del nivel** de la enfermedad (p. ej. pulmonía de nivel `40` → dificultad **`120`**).
- **Beneficio:** si el diagnóstico acierta y el paciente sigue el tratamiento, obtiene derecho a una **nueva tirada de `RE`** sumando un **bonificador igual al margen** por el que el médico superó la dificultad (ej. sacar `145` frente a `120` → **`+25`** a la nueva `RE`). Ver [[accidentes-venenos-y-enfermedades|Accidentes, Venenos y Enfermedades]].

### Curación de heridas recientes (Tabla 12)

- **Una sola tirada por herida o conjunto de heridas**, únicamente durante las escasas horas posteriores al combate.
- **Cálculo:** el porcentaje de la **Tabla 12** se aplica sobre el **daño total perdido** en ese conjunto (ej. recibir `50 + 40 = 90` PV y sacar `150` [*MDF*, `+20 %`] recupera `18 PV`).
- **Sin instrumental adecuado** (gasas, vendas, suturas): **`-40`**.
- **Autocuración** (tratarse a sí mismo): **`-20`** (acumulable con `-40` si no lleva equipo).

### Primeros auxilios en emergencia

- **Detener hemorragia:** dificultad **Fácil (`40`)**.
- **Estabilizar (*Entre la Vida y la Muerte*):** un personaje con PV negativos sale del estado mortal si alguien supera dificultad **Media (`80`)**; sus PV suben inmediatamente a **`0`**. Se permite **`1` intento por hora** hasta estabilizarlo o hasta que muera.

## Tabla 12 completa: tratamiento de heridas

| Resultado | Dificultad | Efecto / PV recuperados |
| --- | --- | --- |
| **`40`** | Fácil (`FAC`) | Detener hemorragia |
| **`80`** | Media (`MED`) | Estabilizar (saca de Entre la Vida y la Muerte a `0 PV`) |
| **`120`** | Difícil (`DIF`) | `+10 %` del daño sufrido |
| **`140`** | Muy Difícil (`MDF`) | `+20 %` del daño sufrido |
| **`180`** | Absurdo (`ABS`) | `+30 %` del daño sufrido |
| **`240`** | Casi Imposible (`CIM`) | `+40 %` del daño sufrido |
| **`280`** | Imposible (`IMP`) | `+50 %` del daño sufrido |
| **`320`** | Inhumano (`INH`) | `+70 %` del daño sufrido |
