---
slug: facetas-de-mejora-y-domine
title: Facetas de Mejoras y Domine (Ki)
aliases: [Faceta de mejoras, Faceta domine, Incremento del turno artefacto, Sustitución de características, Potenciador de acumulaciones de Ki, Técnica especial artefacto, Reserva de Ki artefacto]
namespace: reglas
category: artefactos
bookTheme: core
priority: 89
tldr: "Prometheus Exxet (pp. 029–030) detalla las mejoras personales del portador (Turno +5..+30, Regeneración 4..16 o +1..+6, Movimiento +1..+4, Secundarias +10..+100 o Campo +10..+50, Mejora +1..+5 y Sustitución 8..16 de características) y la Faceta Domine (Acumulaciones +1..+5, Técnicas Especiales Nv 1–2 a CM×4 y Reserva de Ki 12..300)."
tldrSteps:
  - "La mayoría de mejoras de esta faceta no se apilan con poderes similares (se toma siempre el mayor valor)."
  - "Para otorgar bono a secundarias intelectuales, el creador o ayudante necesita al menos 140 en esas habilidades."
  - "Sustitución de características no admite bonos posteriores encima (los bonos se suman al atributo original del portador)."
  - "En Técnica Especial (Domine), pagar CM × 4 en PP (Nv 3 para técnicas Nv 1; Nv 4 para Nv 2), sin poder alterar el CM subiendo/bajando Ki."
quickTable:
  caption: "Facetas de Mejoras y Domine (Prometheus Exxet pp. 029–030)"
  headers: [Poder, Rango, Coste PP (Nv), Nota crítica]
  rows:
    - ["Incremento del Turno", "+5..+30", "50(1), 20–80(2), 20–40(3)", "No apila"]
    - ["Regeneración fija / +X", "4–16 / +1..+6", "50(1–3), 150(3), 20(4)", "+X respeta tope Gnosis"]
    - ["Mejora Movimiento", "+1..+4 (solo a pie)", "50(1–3), 150(3)", "Permite Inhumanidad"]
    - ["Habilidades Secundarias", "+10..+100 / Campo +10..+50", "40(1)–60(3) / 40(2)–40(4)", "Intelect.: mín. 140"]
    - ["Mejora Características", "+1..+5", "60(2), 80(3), 40/120(4), 30(5)", "Solo enfr.: -20, -1 Nv"]
    - ["Sustitución Característ.", "8 / 10 / 11 / 12 / 14 / 15 / 16", "50(2), 20/50/80(3), 20/80(4), 20(5)", "Absoluta (sin sumar bonos)"]
    - ["Potenc. Acumulaciones Ki", "+1..+5 (1 stat; grupo +50)", "150(2), 50/150(3), 100(4), 50(5)", "No rec. -10 / Solo rec. -1 Nv"]
    - ["Técnica Especial (Domine)", "Nv 1 (CM×4) / Nv 2 (CM×4)", "Var. (3) / Var. (4)", "No suma a técnicas Ki"]
    - ["Reserva de Ki", "12..300 Ki", "100(1), 50–250(2), 50–150(3), 50–250(4)", "Exige Transmisión Ki"]
infobox:
  tipo: Catálogo de poderes PP
  subsistema: Artefactos / Ki (Prometheus)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "029–030"
    section: "Facetas de Mejoras y Domine"
  terminosClave: [Turno, Regeneración, Sustitución de características, Acumulaciones Ki, Reserva de Ki]
  formulasRapidas:
    - etiqueta: Coste PP Técnica Especial
      formula: "CM * 4  (Nv 3 si técnica Nv 1  |  Nv 4 si técnica Nv 2)"
references:
  - book: Prometheus Exxet
    pages: "029–030"
    section: "Faceta de Mejoras y Faceta Domine"
status: revisado
lot: R10
---

## Faceta de Mejoras (p. 029)

Salvo *Mejora de Características* aplicada a atributos distintos, estos poderes **no se apilan** con otros equivalentes (prevalece el mayor):

- **Incremento del Turno:** `+5` 50(1), `+10` 20(2), `+15` 40(2), `+20` 80(2), `+25` 20(3), `+30` 40(3).
- **Regeneración:** fija `4/8/12/14/16` (`50(1), 50(2), 50(3), 150(3), 20(4)`) o bono `+1/+2/+4/+6` (`50(1), 50(2), 50(3), 150(3)` — no supera el tope de Gnosis ni se apila con otros efectos sobrenaturales).
- **Mejora del Movimiento:** `+1/+2/+3/+4` solo a pie (`50(1), 50(2), 50(3), 150(3)`); sí permite alcanzar *Inhumanidad* al desplazarse.
- **Habilidades Secundarias:** individual `+10` 40(1), `+25` 20(2), `+50` 40(2), `+75` 20(3), `+100` 60(3); campo completo `+10` 40(2), `+20` 20(3), `+30` 40(3), `+40` 20(4), `+50` 40(4). Las intelectuales exigen que creador o ayudante tengan al menos **`140`** en ella(s).
- **Mejora vs. Sustitución de Características:** *Mejora* suma `+1..+5`; *Sustitución* reemplaza el atributo si es menor (`8..16`), habilita *Inhumanidad/Zen* pero **es absoluta** (cualquier bono externo se suma al valor *original*, no al sustituido).

## Faceta Domine — Ki (p. 030)

- **Potenciador de Acumulaciones de Ki:** `+1` 150(2), `+2` 50(3), `+3` 150(3), `+4` 100(4), `+5` 50(5) sobre una acumulación. Modificadores de pareja (`+50`): *Físicos* (FUE/CON), *Habilidad* (AGI/DES), *Anímicos* (POD/VOL). Debilidades: *No Recuperación* (`-10`) y *Solo Recuperación* (`-1 Nv`).
- **Técnica Especial:** emula una [[tecnicas-de-dominio-del-ki|técnica de Ki]] (`CM × 4` en PP, Nv 3 para técnicas Nv 1 y Nv 4 para Nv 2; **1 uso/día**, no apila con técnicas Ki reales). Modificadores: *Uso adicional* (`+20`, mín. 5 as. entre usos), *Recarga 1 h* (`+50`), *Sin límite (5 as.)* (`+50`, `+1 Nv`). Debilidades: *X Asaltos* (`-5/as.`, máx. 10), *Consume Ki* (`-50`).
- **Reserva de Ki:** `12` 100(1), `24` 50(2), `36` 150(2), `48` 250(2), `60` 50(3), `120` 150(3), `180` 50(4), `240` 100(4), `300` 250(4). Exige **Transmisión del Ki** para cargar o extraer. Debilidades: *Fuga* (`-40`, pierde `1 Ki/h`), *Filtro debilitador* (`-25`, divide a la mitad el Ki guardado).

Consulta [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]] y [[facetas-ofensivas-y-defensivas|Facetas Ofensivas y Defensivas]].
