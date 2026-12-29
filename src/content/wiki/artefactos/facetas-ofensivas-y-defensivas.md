---
slug: facetas-ofensivas-y-defensivas
title: Facetas de Calidad, Ofensiva y Defensiva
aliases: [Faceta de calidad, Faceta ofensiva, Faceta defensiva, Calidad de combate, Daño incrementado, Arma encantada, Ataques elementales, Exterminador, Embate, Munición ilimitada, Ataque especial artefacto, Vorpal, Destrucción de armadura, Armadura innata]
namespace: reglas
category: artefactos
bookTheme: core
priority: 91
tldr: "Prometheus Exxet (pp. 018–022) reúne las tres facetas marciales de creación de artefactos: Generales de Calidad (+5 a +25 sin apilar con forja), Ofensiva (HA, Daño, Encantada/Sobrenatural, Elementales, Exterminador, Embate, Munición, Ataque Especial, Crítico, Recuperación, -TA y Reglas Especiales) y Defensiva (Calidad de Armadura, Armadura Innata y HD)."
tldrSteps:
  - "Recordar que Calidad y bonos de HA/HD no se apilan con el bono previo de forja: se conserva solo el más elevado."
  - "En armas elementales, el daño extra no viene gratis: exige combinar Ataques Elementales con Daño Incrementado."
  - "En Ataque Especial, todos sus bloques (Distancia, Daño, Área, HA) cuentan como un solo poder del nivel más alto."
  - "Para munición sobrenatural (p. 021), todos los poderes de combate o calidad bajan 1 Nivel de PP."
quickTable:
  caption: "Facetas de Calidad, Ofensiva y Defensiva — costes base (Prometheus Exxet pp. 018–022)"
  headers: [Poder, Rango / Efecto, Coste PP (Nv), Regla de apilamiento]
  rows:
    - ["Calidad de Combate", "+5 / +10 / +15 / +20 / +25", "50/100 (2), 50(3), 50(4), 50(5)", "No apila con forja"]
    - ["Calidad General", "+5 / +10 / +15 / +20 / +25", "50/100 (1), 50(2), 50(3), 50(4)", "No apila con forja"]
    - ["Arma Atq. / Def. Incr.", "+5 / +10 / +15 / +20 / +25", "50(1), 20(2), 20(3), 20(4), 10(5)", "No apila con Calidad"]
    - ["Potenciación Of. / Def.", "+5 / +10 / +15 / +20 (incl. PM/PP)", "60/120 (2), 60(3), 60(4)", "No apila con Calidad"]
    - ["Daño Incrementado", "+10..+100 daño base", "20–80(1), 50–100(2), 50–100(3), 40–80(4)", "Sí suma a Calidad"]
    - ["Arma Encantada / Sobrenat.", "Intangibles / ENE primario", "50(2) / 80(3)", "—"]
    - ["Calidad de Armadura", "+5..+25 (def. ENE incl.)", "50/100(2), 50(3), 50(4), 50(5)", "No apila; Abierta -10"]
    - ["Armadura Innata", "TA 1..6 (Completa +20 +1 Nv)", "40–80(2), 40–120(3), 40(4)", "Cuenta como capa (máx. 3)"]
infobox:
  tipo: Catálogo de poderes PP
  subsistema: Artefactos (Prometheus Exxet)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "018–022"
    section: "Facetas de Calidad, Ofensiva y Defensiva"
  terminosClave: [Calidad de Combate, Ataques Elementales, Exterminador, Ataque Especial, Vorpal, Armadura Innata]
  formulasRapidas:
    - etiqueta: Munición sobrenatural (p. 021)
      formula: "Nivel de PP de combate o calidad = Nivel - 1"
references:
  - book: Prometheus Exxet
    pages: "018–022"
    section: "Facetas Generales de Calidad, Ofensiva y Defensiva"
status: revisado
lot: R10
---

## Facetas Generales de Calidad y Defensa (pp. 018 y 022)

- **Calidad de Combate / Calidad General / Calidad de Armadura:** `+5` a `+25`; nunca se apilan con la calidad de forja (queda el valor mayor). La de Armadura protege también frente a `ENE` y admite la debilidad **Abierta (`-10 PP`, TA 0 frente a un tipo)**.
- **Armadura Innata:** `TA 1` (`40 Nv 2`), `2` (`80 Nv 2`), `3` (`40 Nv 3`), `4` (`80 Nv 3`), `5` (`120 Nv 3`), `6` (`40 Nv 4`). Modificadores: *Física* (`+80`), *Elemental* (`+80`), *Mística* (`+40`, permite elegir `ENE`), *Enfocada* (`+80`, mitad contra el resto) y *Completa* (`+20`, `+1 Nv`). Se apila respetando el límite de `3` capas (ver [[objetos-curativos-y-capas-de-armadura|Objetos Curativos y Capas de Armadura]]).
- **Potenciación Ofensiva / Defensiva** (incluye PM y PP) y **Arma con Ataque / Defensa Incrementado:** no se apilan con Calidad ni entre objetos similares.

## Faceta Ofensiva (pp. 018–021)

| Poder | Costes en PP (Nivel) | Notas clave |
| --- | --- | --- |
| **Daño Incrementado** | `+10`: 20(1); `+20`: 80(1); `+30`: 50(2); `+40`: 100(2); `+50`: 50(3); `+60`: 100(3); `+80`: 40(4); `+100`: 80(4) | Se **suma** a la calidad |
| **Ataques Elementales** | Frío/Fuego/Elec.: 30(2); Luz/Osc.: 60(2); ENE: 20(3) | Mod.: *Variable* `+20`, *Combinado* `+40`, *Primario* `+50` |
| **Exterminador** | Raza: 50(3); Ser: 20(2); Condición: 100(2) | `+50 %` daño base (redondeo arriba a 10); *Mayor* `+50`: **×2** |
| **Embate** | Base (máx. FUE 12): 100(2); Mayor: 50(3); `8/10/12/15`: 20(2)/100(2)/20(3)/100(3) | Coste doble si no es contundente |
| **Munición Ilimitada** | `10/25/100/∞`: 20(1)/50(1)/20(2)/50(2); siempre Recarga 1 | *Arma de fuego* `+20`, *Combinable* `+20` |
| **Crítico Incrementado** | `+10`: 40(1); `+20`: 40(2); `+30`: 80(2); `+40`: 20(3); `+50`: 60(3); `+60`: 150(3); Auto: 100(4) | En Acumulación: todo el cuerpo es vulnerable |
| **Recuperación** | Lanz. activo 50(2) / pasivo 50(3); Vista 100(2); 1 km 40(3); Ilimitado 50(4) | Activo exige Trucos de Manos `140` |
| **Destrucción Armadura** | `-1`: 40(1); `-2`: 20(2); `-3`: 40(2); `-4`: 120(2); `-5`: 20(3); `-6`: 40(3); `-8`: 20(4); Ignora: 150(4) | No apila con Calidad |
| **Reglas Especiales** | Precisa 50(2); Vorpal 50(3); Crít. variable 40(2); Transf. lim. 100(2) / compl. 50(3); Control daño 100(2) | *Vorpal*: `-10` cuello, `+40` crítico |

## Ataque Especial (pp. 020–021)

Todos sus parámetros se suman como **un solo poder** del Nivel más alto (usa la mitad del daño del arma salvo *Daño completo*):

- **Distancia:** `25m` 20(2), `50m` 40(2), `100m` 80(2), `250m` 40(3), `1km` 40(4), `Visible` 80(4).
- **Daño:** `40` 10(2), `60` 40(2), `80` 10(3), `100` 20(3), `120` 40(3), `150` 20(4), `200` 40(4), `250` 80(4), *Completo* 80(2).
- **Área (radio):** `1m` 20(2), `3m` 40(2), `5m` 80(2), `10m` 20(3), `25m` 40(3), `100m` 40(4), `250m` 80(4), `500m` 40(5).
- **HA propia:** `80` 100(2), `120` 150(2), `140` 250(2), `180` 100(3), `240` 200(3), `320` 100(4), `440` 100(5). Debilidades: *X Asaltos* (`-5/as.`, máx. 10), *1/3/5 al día* (`-40/-20/-10`), *Habilidad final* (`-40`).

Ver [[fracasos-debilidades-y-cargas|Fracasos, Debilidades y Cargas]] y [[facetas-magicas-psiquicas-y-de-conjuracion|Facetas de Protección, Magia, Psíquicos y Conjuración]].
