---
slug: creacion-de-personajes
title: Creación de Personajes
aliases: [Crear personaje, PD, PDs, Puntos de Desarrollo, Nivel 0, Nivel 1, Límites de PD, Checklist ficha, Generación de características]
namespace: reglas
category: creacion
bookTheme: core
priority: 97
tldr: "Un personaje de nivel 1 nace con 600 PD (400 PD en nivel 0), 3 PC base (hasta 3 desventajas) y Presencia 30. Sus primarias respetan el límite de categoría (50 % o 60 %), HA+HP/HE no superan el 50 % de los PD totales ni 50 puntos de diferencia base entre ataque y defensa, y la Proyección no supera la mitad del límite místico o psíquico."
tldrSteps:
  - "Generar las 8 características (Tipos I–IV), Apariencia y Tamaño (FUE + CON)."
  - "Elegir raza/Nephilim, categoría y gastar los PC en ventajas y desventajas (máx. 3 desventajas)."
  - "Repartir los 600 PD (400 en nivel 0) respetando límites de categoría, HA/HD y Proyección."
  - "Aplicar Mejora Natural (+10 a 5 secundarias + 2 bonos naturales) y bonos de categoría."
  - "Calcular PV, Turno base (20 + DES + AGI + bono cat. + arma/armadura), Presencia (30) y las 5 Resistencias."
quickTable:
  caption: Topes obligatorios en Nivel 1 (600 PD)
  headers: [Concepto, Límite, Ejemplo Nv 1]
  rows:
    - ["PD totales (Nv 0 / Nv 1)", "400 / 600 PD", "600 PD base"]
    - ["Primaria (50 % / 60 %)", "Por categoría", "300 / 360 PD"]
    - ["HA + Defensa (HP/HE)", "50 % PD totales", "300 PD máx."]
    - ["Diferencia base HA vs HD", "≤ 50 pts", "90 HA → máx. 140 HD"]
    - ["Solo Ataque o solo Defensa", "25 % PD totales", "150 PD (ignora brecha 50)"]
    - ["Proyección mágica / psi", "½ del límite cat.", "180 PD si límite 60 %"]
infobox:
  tipo: Guía de proceso
  subsistema: Creación
  libroPrincipal:
    book: Core Exxet
    pages: "10–17, 25–26"
    section: "Capítulo 1: Creación de Personajes"
  terminosClave: [PD, PC, Nivel 0, Nivel 1, Límites de PD, Mejora Natural]
  formulasRapidas:
    - etiqueta: PD iniciales
      formula: "Nivel 0: 400 PD  |  Nivel 1: 600 PD  |  +100 PD/nivel"
    - etiqueta: Presencia y PV base
      formula: "Presencia = PD / 20  |  PV = 20 + CON×10 + bono CON + cat."
authorFaqs:
  - id: faq-crea-gnosis-pd
    question: "¿Los PD o PC extra otorgados por un Gnosis alto suben el Nivel del personaje?"
    summary: "No. Los puntos de desarrollo obtenidos gracias al Gnosis de una criatura no modifican su Nivel."
    sourceRef: "El Círculo de Bardos, 13/12/2006"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-crea-cambios-core
    question: "¿Cambió la Mejora Natural y los bonos de nivel en Core Exxet frente a la edición anterior?"
    summary: "Sí. Core Exxet reemplazó el sistema previo de bonos naturales y bonos especiales por nivel, fijando las 5 habilidades naturales (+10 c/u), los 2 bonificadores naturales (físico y psíquico) y el tope de +100."
    sourceRef: "Complemento Web Vol. 3, p. 3"
    sourceType: complemento
    impact: aclara
references:
  - book: Core Exxet
    pages: "10–17"
    section: "Generación, Primarias, PD y Mejora Natural"
  - book: Core Exxet
    pages: "25–26"
    section: "Orden de creación, Nivel 0 y límites"
  - book: El Círculo de Bardos
    pages: "13/12/2006"
  - book: Complemento Web Vol. 3
    pages: "3"
status: revisado
lot: B
---

## Métodos de generación de características

El DJ acuerda el método para las 8 [[caracteristicas-y-resistencias|características primarias]]:

| Método | Procedimiento | Perfil resultante |
| --- | --- | --- |
| **Tipo I** *(recomendado)* | Tirar `8d10`, repetir `1–3` y cambiar la menor por un `9`; repartir libremente. | Héroes excepcionales equilibrados. |
| **Tipo II** | Tirar `2d10` ocho veces, quedarse el dado mayor de cada par y repartir. | Media alta con posibles puntos débiles. |
| **Tipo III** | Tirar `8d10` en orden estricto, aceptando todo resultado. | Personas comunes sin optimizar. |
| **Tipo IV** | Tirar `7d10`, sumar (entre `7` y `70`) y repartir sin pasar de `10`. | Total control táctico de puntos. |

Tras repartirlas, calcula **Apariencia** (`1d10` o elección, tope `10`), **Tamaño** (`FUE + CON`, `-1` opcional para mujeres), **Tipo de Movimiento** (`AGI`) y **[[cansancio-y-recuperacion|Cansancio]]** (`CON`).

## Orden oficial de creación (10 pasos)

1. Generar y anotar las [[caracteristicas-y-resistencias|características primarias]], bonos y capacidades físicas.
2. Elegir [[razas-y-nephilim|raza o Nephilim]] (ajuste de nivel si aplica).
3. Elegir [[categorias-y-arquetipos|categoría y arquetipo]].
4. Gastar los `3 PC` base (y hasta `3` desventajas) en [[ventajas-desventajas-y-legados|ventajas, desventajas y Legados]].
5. Invertir `PD` en **habilidades primarias** (combate, místicas o psíquicas) respetando límites.
6. Invertir `PD` en [[habilidades-secundarias-y-dificultades|habilidades secundarias]] (sin tope de porcentaje; coste `1–3 PD/pto`; mínimo base `5` al aprender una nueva) y múltiplos de PV.
7. Asignar la **Mejora Natural** (`+10` a 5 secundarias distintas + 1 bono físico + 1 bono psíquico; tope combinado **`+100`**).
8. Sumar los **bonos de categoría** (en combate tienen tope de **`+50`**; en el resto no tienen límite).
9. Calcular **PV** (`Tabla 4 + bono cat. + múltiplos`), **[[iniciativa|Turno base]]** (`20 + bono DES + bono AGI + bono cat. + arma/armadura`) y **[[raices-culturales-y-economia|equipo inicial y raíces culturales]]**.
10. Calcular **Presencia** (`PD / 20`, `30` en nivel 1) y las 5 **[[caracteristicas-y-resistencias|Resistencias]]**.

## Nivel Cero y límites de PD

- **Nivel 0:** usa **`400 PD`**, **no** suma bonos de categoría (solo Mejora Natural) y asciende a nivel 1 cuando el DJ lo considere apropiado narrativamente, sin coste fijo de [[experiencia-y-subida-de-nivel|PX]].
- **Costes de subida en primarias:** `Zeón` sube de `5` en `5` por cada bloque de coste; `HA/HP/HE` y demás habilidades `1d100` suben `1` punto por coste (`1–3 PD`).
- **Tope de `HA`/`HD`:** máximo `50 %` de `PD` totales y diferencia base `≤ 50` entre `HA` y `HD`. Quien invierte solo en ataque *o* solo en defensa se limita al `25 %` de `PD` totales pero ignora la brecha de `50`.

:::author-faq{id="faq-crea-gnosis-pd"}:::
:::author-faq{id="faq-crea-cambios-core"}:::

## Consulta rápida de tablas base

:::catalog{type="core-table" filter="valoresBase" title="Valores base de PV/Zeón y ACT (core_tables.json)" limit="15"}:::
