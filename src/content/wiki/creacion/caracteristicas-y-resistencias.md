---
slug: caracteristicas-y-resistencias
title: Características, Presencia y Resistencias
aliases: [Características, AGI, CON, DES, FUE, INT, PER, POD, VOL, Resistencias, RF, RM, RP, RE, RV, Presencia, Presencia base]
namespace: reglas
category: creacion
bookTheme: core
priority: 98
tldr: "Las 8 características primarias (1–10 en humanos normales) generan un bono (-30 a +45) para habilidades y controles de 1d10 + característica (sin regla del 1 en Core Exxet; el 10 suma +12). La Presencia base (PD/20) más el bono de CON/POD/VOL determina las 5 Resistencias (RF, RE, RV, RM, RP)."
tldrSteps:
  - "Consultar el bono de característica (Tabla 2; 5 = 0, 6–7 = +5, 8–9 = +10, 10 = +15)."
  - "Controles de característica: 1d10 + valor (dificultad por defecto 10+; un 10 suma +12)."
  - "En controles enfrentados con diferencia base > 4, cada punto extra cuenta doble."
  - "Controles de Resistencia: 1d100 sin Tirada Abierta + RF/RM/RP/RE/RV (100 natural siempre supera)."
quickTable:
  caption: Bonos de características (Tabla 2) y base de Resistencias
  headers: [Valor, Bono, Resistencia, Atributo base]
  rows:
    - ["1 / 2 / 3", "-30 / -20 / -10", "RF (Física)", "Presencia + CON"]
    - ["4 / 5", "-5 / 0", "RE (Enfermedades)", "Presencia + CON"]
    - ["6–7 / 8–9", "+5 / +10", "RV (Venenos)", "Presencia + CON"]
    - ["10", "+15", "RM (Mágica)", "Presencia + POD"]
    - ["11–12 / 13–14", "+20 / +25", "RP (Psíquica)", "Presencia + VOL"]
    - ["15 / 16–17 / 20", "+30 / +35 / +45", "Base Nv 1", "30 (+5 / nivel)"]
infobox:
  tipo: Fundamentos de ficha
  subsistema: Core / Creación
  libroPrincipal:
    book: Core Exxet
    pages: "8, 10–12, 17, 235"
    section: "Tablas 1–3, Tabla 5 y Presencia"
  terminosClave: [AGI, CON, DES, FUE, INT, PER, POD, VOL, RF, RM, RP, RE, RV, Presencia]
  formulasRapidas:
    - etiqueta: Presencia base
      formula: "PD totales / 20  (Nv 1: 30  |  +5 por nivel)"
    - etiqueta: Tamaño y Apariencia
      formula: "Tamaño = FUE + CON (-1 mujer opc.)  |  Apariencia ≤ 10"
authorFaqs:
  - id: faq-car-res-auto
    question: "¿Cuánta ventaja hace falta para superar una Resistencia automáticamente?"
    summary: "Según la fe de erratas oficial del Core Exxet (p. 8), si tu Resistencia base supera la dificultad del control, lo superas automáticamente (no hace falta superarla por 20 puntos)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Core p. 8)"
    sourceType: complemento
    impact: errata
  - id: faq-car-regla10
    question: "¿Sigue existiendo la regla del 1 en controles de 1d10?"
    summary: "No. En Core Exxet los controles de 1d10 suman siempre el dado a la característica, la regla del 1 quedó eliminada y la Regla del 10 permite sumar +12 al sacar un 10 natural."
    sourceRef: "Complemento Web Vol. 3, pp. 2 y 4"
    sourceType: complemento
    impact: errata
  - id: faq-car-inhum-criaturas
    question: "¿Por qué hay criaturas con Inhumanidad cuyas características son inferiores a 10?"
    summary: "Representa su potencial: aunque de base no superen 10, si sus atributos llegan a crecer por encima del límite humano sí obtienen plenos beneficios inhumanos."
    sourceRef: "El Círculo de Bardos, Los Bardos Que Caminaron Con Nosotros"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "8, 10–12, 17"
    section: "Características, Controles, Tablas 1–5"
  - book: Core Exxet
    pages: "235"
    section: "Presencia en objetos y Tabla 80"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
  - book: El Círculo de Bardos
    pages: "Los Bardos Que Caminaron Con Nosotros"
status: revisado
lot: R1
---

## Las ocho características primarias

| Sigla | Nombre | Tipo | Impacto principal en juego |
| --- | --- | --- | --- |
| `FUE` | Fuerza | Física | Daño cuerpo a cuerpo, carga/peso, rotura, controles de [[presa|Presa]]/Derribo. |
| `DES` | Destreza | Física | `HA`, `HP`, [[lanzamiento-y-proyeccion-magica|Proyección Mágica]]/Psíquica, [[iniciativa|Turno]], motricidad fina. |
| `AGI` | Agilidad | Física | `HE`, [[iniciativa|Turno]], Tipo de Movimiento, acrobacias y equilibrio. |
| `CON` | Constitución | Física | PV base, [[cansancio-y-recuperacion|Cansancio]], Regeneración, `RF`, `RE` y `RV`. |
| `INT` | Inteligencia | Psíquica/mental | Conocimiento, idiomas, aprendizaje de conjuros y ciencias. |
| `POD` | Poder | Psíquica/espiritual | Zeón, Convocar/Atar/Desconvocar, `RM` y fuerza espiritual. |
| `VOL` | Voluntad | Psíquica/mental | Poderes psíquicos, Dominar, `RP`, tenacidad mental. |
| `PER` | Percepción | Psíquica/sensorial | Advertir, Buscar, Rastrear y agudeza sensorial. |

Para los métodos de tirada (`Tipos I–IV`), la escala cualitativa (`1` a `11+`), Apariencia, Tamaño y los bloqueos por encima de `10`, consulta [[generacion-de-caracteristicas-y-limites-humanos|Generación de Características y Límites Humanos]].

:::author-faq{id="faq-car-inhum-criaturas"}:::

## Controles de característica (1d10)

- **Dificultades (Tabla 1):** Simple `6+`, Normal `10+` *(por defecto)*, Complejo `15+`, Extremo `20+`.
- **Regla del 10 (errata oficial):** al sacar un `10` en el dado se suma `+12` en lugar de `+10`. No existe regla del `1`.
- **Controles enfrentados con diferencia mayor de 4:** cada punto de diferencia por encima de `4` entre los dos atributos se **dobla** (ej. `FUE 5` vs `FUE 11` → `11` actúa como `13`).

:::author-faq{id="faq-car-regla10"}:::

## Presencia y las cinco Resistencias

La **Presencia** mide el peso existencial de un ser u objeto: en personajes vale `PD totales / 20` (`20` en nivel 0, `30` en nivel 1, `+5` por cada nivel adicional). Sobre ella se suma el bono del atributo correspondiente:

| Resistencia | Fórmula | Uso principal |
| --- | --- | --- |
| **`RF` (Física)** | `Presencia + CON` | [[criticos-y-localizaciones|Críticos]], shocks eléctricos/frío, [[accidentes-venenos-y-enfermedades|asfixia]], estabilización. |
| **`RE` (Enfermedades)** | `Presencia + CON` | Contagio y curación de enfermedades. |
| **`RV` (Venenos)** | `Presencia + CON` | Toxinas y antídotos. |
| **`RM` (Mágica)** | `Presencia + POD` | Conjuros y efectos místicos. |
| **`RP` (Psíquica)** | `Presencia + VOL` | Poderes mentales y efectos sobre la mente. |

**Tirada y éxito automático:** se tira `1d100 + Resistencia` **sin [[pifias-y-tiradas-abiertas|Tirada Abierta]]**. Un `100` natural siempre supera el control; si la Resistencia base ya supera la dificultad, se aprueba automáticamente (ver errata abajo).

:::author-faq{id="faq-car-res-auto"}:::

## Tablas en vivo del motor (core_tables.json)

:::catalog{type="core-table" filter="bonoStats" title="Tabla completa de bonos de característica (1–20)" limit="20"}:::
:::catalog{type="core-table" filter="fuerza" title="Bono de rotura, peso natural y carga máxima por FUE" limit="15"}:::
