---
slug: aura-de-combate-y-cambio-fisico
title: Aura de Combate y Cambio Físico (Dominus T8–T9)
aliases: [Aura de combate, Instinto asesino, Dominus Tabla 8, Dominus Tabla 9, Cambio físico, Cambio superior, Multiplicación de cuerpos, CW3 Cambio superior]
namespace: reglas
category: ki
bookTheme: dominus
priority: 87
tldr: "Dominus Exxet (pp. 019–020) añade tres habilidades clave de Ki: Aura de Combate (40 CM; radio Presencia/5 m, Frialdad aplicable, Tablas 8–9), Cambio Físico / Superior (30 / 20 CM; con aclaración CW3 p. 5: alas creadas NO permiten volar) y Multiplicación de Cuerpos (30 CM; copias con -80 a toda acción y 1/3 POD máximo)."
tldrSteps:
  - "Aura de combate (pasiva, 1 Ki cada 5 turnos): sumar bono de Acumulaciones (Tabla 8) a la Presencia base; solo afecta si la Presencia rival es >10 pts inferior."
  - "Los afectados tiran Presencia base + Frialdad; el fallo determina Afectado, Miedo, Paralización o Desvanecimiento (Tabla 9)."
  - "Cambio físico (10 Ki + 1/min, ±20 cm, -80 Ocultación Ki) / Cambio superior (20 Ki + 2/min; aclaración CW3: no otorga poderes nuevos salvo tamaño)."
  - "Multiplicación de cuerpos (acción completa): hasta floor(POD/3) copias (-80 acción, -4 stats, sin poderes de equipo); 4 Ki + 1 cada 5 asaltos."
quickTable:
  caption: "Tablas 8 y 9: Aura de Combate (Dominus Exxet p. 020)"
  headers: [Suma Acumulaciones, Bono Dificultad (T8), Fracaso (T9), Efecto]
  rows:
    - ["6 a 8", "+0", "0 a -19", "Afectado (-10 acc.; repite c/5 as.)"]
    - ["9 a 10", "+10", "-20 a -49", "Miedo (hasta hallar motivo)"]
    - ["11 a 13", "+20", "-50 a -99", "Paralización (repite en peligro mortal)"]
    - ["14 a 16", "+30", "-100 o menos", "Desvanecimiento (horas)"]
    - ["17 a 22 / 23–27 / 28+", "+40 / +50 / +60", "Radio", "Presencia / 5 metros"]
infobox:
  tipo: Habilidades del Ki
  subsistema: Ki (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "019–020"
    section: "Capítulo III: Aura de combate (T8–9), Cambio físico y Multiplicación"
  terminosClave: [Aura de combate, Tabla 8, Tabla 9, Cambio físico, Cambio superior, Multiplicación de cuerpos]
  formulasRapidas:
    - etiqueta: Dificultad Aura de combate
      formula: "Presencia base + bono T8 (acum.) - pen. acción"
    - etiqueta: Máx. copias Multiplicación
      formula: "floor(POD / 3) · 4 Ki c/u + 1 Ki cada 5 asaltos"
authorFaqs:
  - id: faq-aura-cambio-sup-cw3
    question: "¿Cambio Superior permite volar si creas alas u obtener poderes especiales de la forma adoptada?"
    summary: "No. Complemento Web Vol. 3 (p. 5) aclara que Cambio Superior es una modificación física real pero no otorga poderes ajenos al tamaño: unas alas no sirven para volar, aunque cambiar mucho de tamaño sí modifica turno y daño de armas naturales."
    sourceRef: "Complemento Web Vol. 3, p. 5 (Aclaraciones Dominus Exxet)"
    sourceType: complemento
    impact: aclara
references:
  - book: Dominus Exxet
    pages: "019–020"
    section: "Tablas 8 y 9, Cambio físico y Multiplicación de cuerpos"
  - book: Complemento Web Vol. 3
    pages: "5"
status: revisado
lot: R8
---

## Aura de Combate (40 CM, req. Control del Ki)

La *Aura de Combate* exterioriza la presencia espiritual como instinto asesino en un radio de **`Presencia / 5` metros**. Los penalizadores a Toda Acción reducen su dificultad; no afecta a objetivos cuya Presencia esté a `≤ 10` puntos de la del usuario.

- **Control de resistencia:** los afectados tiran `Presencia base + bono de Frialdad` (si la poseen). Quien lo supera queda inmune durante varias horas.
- **Coste y activación:** es **pasiva** (suele dispararse sola al acumular Ki o excitarse en combate) y consume **`1 Ki` genérico cada `5` turnos** activos.

## Cambio Físico (30 CM) y Cambio Superior (20 CM)

- **Cambio Físico (req. *Dominio físico*):** modifica rasgos superficiales sin cambiar el sexo real ni variar la altura más de **`±20 cm`** (`10 Ki` + `1 Ki/min`; `-80` a *Ocultación del Ki*). Detectarlo exige *Advertir* `Imposible`, *Buscar* `Absurdo` o *Detección del Ki* `Difícil` (`Absurdo` revela la forma real).
- **Cambio Superior (req. *Cambio físico*):** permite crecer hasta tamaño Grande, encoger a la mitad o imitar formas no humanas o inanimadas simples (`20 Ki` + `2 Ki/min`).

:::author-faq{id="faq-aura-cambio-sup-cw3"}:::

## Multiplicación de Cuerpos (30 CM)

Consume **todo un turno** (acción activa completa, **sin poder defenderse** ese asalto) para generar hasta `floor(POD / 3)` copias tangibles (`4 Ki` c/u + `1 Ki` cada `5` asaltos).

- **Atributos de las copias:** heredan apariencia y equipo sin propiedades mágicas/especiales, sufren **`-80` a Toda Acción** (`-4` en características) y se dirigen como acción pasiva.
- **Detección:** visualmente *Advertir* `Imposible` / *Buscar* `Absurdo`; *Detección del Ki* las distingue al instante salvo *Ocultación del Ki* con **`-100`**.

Ver también [[habilidades-del-ki|Habilidades del Ki]] y [[deteccion-y-ocultacion-del-ki|Detección y Ocultación del Ki]].
