---
slug: entre-la-vida-y-la-muerte
title: Entre la Vida y la Muerte
aliases: [Desangrarse, Muerte, RF 120, El llamamiento, PV negativos]
namespace: reglas
category: sistema
bookTheme: core
priority: 91
tldr: "Todo crítico genera desangramiento (1 PV/min, -10 cada 5 PV perdidos; Medicina Fácil detiene). Bajar de 0 PV deja inconsciente Entre la Vida y la Muerte (RF 120 cada hora o -1 PV; fallo > 60 o bajar de -(CON×5) mata). Al estabilizarse (RF o Medicina Media) sube a 0 PV con -60 continuo. Tras morir, el alma permanece POD horas (El llamamiento)."
tldrSteps:
  - "Si recibe crítico (incluso sin efectos): 1 PV/min de desangramiento hasta Medicina Fácil (o bajar a 0 PV)."
  - "Con PV < 0: inconsciente. Tirar RF 120 cada hora (-1 PV si falla; fallo > 60 mata). Medicina Media estabiliza (1/h)."
  - "Muerte definitiva si PV < -(CON × 5) o por crítico de amputación en cabeza/corazón."
  - "El espíritu permanece POD horas junto al cuerpo o lugar de la muerte (El llamamiento)."
quickTable:
  caption: Umbrales de supervivencia (Core Exxet pp. 58–59)
  headers: [Estado / Evento, Condición, Resolución]
  rows:
    - ["Desangrarse", "Tras cualquier crítico", "-1 PV/min; -10 c/5 PV; Medicina FAC (40)"]
    - ["Entre la Vida y la Muerte", "PV < 0 hasta -(CON×5)", "Inconsciente; RF 120 c/h o -1 PV (fallo >60 mata)"]
    - ["Estabilizado", "Superar RF 120 o Medicina MED", "Pasa a 0 PV, consciente, -60 (-5/día)"]
    - ["Muerte definitiva", "PV < -(CON×5) o decap./corazón", "Irreversible sin poder sobrenatural"]
    - ["El llamamiento", "Tras fallecer", "El alma aguarda POD horas antes de partir"]
infobox:
  tipo: Regla crítica de supervivencia
  subsistema: Core / Sistema
  libroPrincipal:
    book: Core Exxet
    pages: "58–59"
    section: "Capítulo 5: Entre la Vida y la Muerte"
  terminosClave: [Desangrarse, Entre la Vida y la Muerte, RF 120, El llamamiento, Muerte]
  formulasRapidas:
    - etiqueta: Límite mortal de PV
      formula: "-(CON × 5) PV  (ej. CON 5 → -25  |  CON 8 → -40)"
    - etiqueta: Permanencia del espíritu
      formula: "POD horas tras la muerte"
references:
  - book: Core Exxet
    pages: "58–59"
    section: "Desangrarse, La Muerte, Entre la vida y la muerte y El llamamiento"
  - book: Pantalla del Director
    pages: "014"
    section: "Capítulo 2: Entre la vida y la muerte (regla alternativa)"
status: revisado
lot: R3
---

## Desangramiento por críticos

Recibir un [[criticos-y-localizaciones|crítico]] (incluso si no produce efectos adicionales) abre una hemorragia grave:

- **Pérdida continua:** **`1 PV` por minuto** hasta detener la hemorragia o alcanzar `0 PV` (donde se detiene el sangrado al caer inconsciente).
- **Penalizador acumulado:** cada **`5 PV`** perdidos por sangrado imponen **`-10` a toda acción**.
- **Detención:** control de [[medicina-y-tratamiento-de-heridas|Medicina]] **Fácil (`40`)**, o cierre natural a criterio del DJ pasado cierto tiempo. (Regeneración **`6+`** ignora automáticamente el desangramiento.)

## Entre la vida y la muerte y muerte definitiva

- **Inconsciencia:** cuando los PV caen por debajo de `0`, el personaje pierde el conocimiento de inmediato.
- **Límite mortal:** se sobrevive hasta **`-(CON × 5)` PV** (p. ej. `CON 5 → -25`, `CON 8 → -40`). También producen muerte instantánea los críticos de amputación en cabeza o corazón (salvo rasgos como *Sangre Eterna* en [[legados-de-sangre|Legados de Sangre]]).
- **Control horario:** cada hora en este estado exige **`RF` contra `120`**. Fallar resta **`1 PV`**; fallar por **más de `60`** mata en el acto.
- **Estabilización:** al superar la `RF 120` (o un control de *Medicina* **Media `80`**, `1` intento/hora; o automáticamente con *Regeneración `9+`*), el personaje sube a **`0 PV`**, recupera la consciencia y sufre **`-60` continuo a toda acción** (se reduce **`5/día`** salvo mejor *Regeneración*).

## El llamamiento (p. 59)

Tras morir, el espíritu permanece en el mundo **`POD` horas** (junto al cuerpo o en el lugar de la muerte, según el DJ) antes de transmigrar definitivamente al más allá. *(Ver también [[curacion-natural-y-regeneracion|Curación Natural y Regeneración]] y [[cansancio-y-recuperacion|Cansancio y Recuperación]].)*

## Regla alternativa de PV negativos — Regla opcional — Pantalla del Director (2005, pre-Core Exxet)

No sustituye la regla vigente de *Core Exxet* (pp. 58–59), pero *La Pantalla del Director* (p. 014) ofrece un método más cinematográfico para quienes caen por debajo de `0 PV`:

- **Sin límite fijo `-5 × CON` ni inconsciencia automática:** se realiza un control de **`RF`** contra **`40 + |PV negativos|`** para seguir vivo y **`100 + |PV negativos|`** para seguir consciente.
- **Resultados:** fallar el primer umbral mata; fallar solo el segundo deja inconsciente *Entre la vida y la muerte*. Si supera ambos, actúa con un **penalizador igual a sus PV negativos** y repite la tirada de `RF` **cada minuto** o cada vez que vuelva a perder PV.
- **Ajustes raciales y de monstruo:**
  - *Duk'zarist — Aguante a la muerte:* **`+20`** a estos controles de `RF`.
  - *Duk'zarist — Aguante extremo a la muerte:* **mitad del penalizador** a toda acción y **`+20`** a los controles de `RF`.
  - *No muertos:* nunca caen inconscientes; siguen actuando con penalizador hasta fallar la tirada mortal y ser destruidos.
  - *Acumulación de daño:* **mitad del penalizador** a toda acción y **`+40`** a los controles de `RF`.
  - *Ventajas de 2005:* [[ventajas-pantalla-del-director|Difícil de matar]] suma **`+10/+20/+30`** a estos controles de `RF` y *Superviviente* suma **`+40`**.
