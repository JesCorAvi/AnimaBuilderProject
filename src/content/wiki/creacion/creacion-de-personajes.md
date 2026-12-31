---
slug: creacion-de-personajes
title: Creación de Personajes
aliases: [Crear personaje, PD, PDs, Puntos de Desarrollo, Nivel 1, Límites de PD, Checklist ficha, Pasos de creación]
namespace: reglas
category: creacion
bookTheme: core
priority: 97
tldr: "Un personaje de nivel 1 nace con 600 PD (400 PD en nivel 0), 3 PC base (hasta 3 desventajas) y Presencia 30. Las primarias respetan el límite de categoría (50 % o 60 %), HA+HP/HE no superan el 50 % de los PD totales ni 50 pts de diferencia base entre ataque y defensa, y la Proyección no supera la mitad del límite místico o psíquico."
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
      formula: "Presencia = PD / 20  |  PV = Tabla 4 (20 + CON×10 + bono CON; CON 1 = 5) + cat. + múltiplos"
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
lot: R1
---

## Orden oficial de creación (10 pasos)

El proceso completo de *Core Exxet* (p. 25) sirve como índice maestro hacia cada subsistema de creación:

1. Generar y anotar las 8 características con sus bonos, Apariencia, Tamaño, Tipo de Movimiento y Cansancio (ver [[generacion-de-caracteristicas-y-limites-humanos|Generación de Características y Límites Humanos]] y [[caracteristicas-y-resistencias|Características, Presencia y Resistencias]]).
2. Elegir [[razas-y-nephilim|raza o Nephilim]] (o alguna de las [[razas-perdidas-devah-vetala-tuan-dalyr|razas perdidas: Devah, Vetala y Tuan Dalyr]]) y anotar su ajuste de nivel.
3. Elegir [[categorias-y-arquetipos|categoría y arquetipo]] (o personalizar con PC antes de considerar [[creacion-de-nuevas-categorias|nuevas categorías]]).
4. Gastar los `3 PC` base (y hasta `3` desventajas) en [[ventajas-desventajas-y-legados|Ventajas, Desventajas y Legados]], [[ventajas-de-arcana-y-dominus|Ventajas de Arcana y Dominus]] y [[legados-de-sangre|Legados de Sangre]].
5. Invertir `PD` en **habilidades primarias** (combate, místicas o psíquicas) respetando límites de categoría.
6. Invertir `PD` en [[habilidades-secundarias-y-dificultades|habilidades secundarias]] (sin tope de porcentaje; coste `1–3 PD/pto`; mínimo base `5` al aprender una nueva) y múltiplos de PV.
7. Asignar la **Mejora Natural** (`+10` a 5 secundarias distintas + 1 bono físico + 1 bono psíquico; tope combinado **`+100`** en la casilla de BONO).
8. Sumar los **bonos de categoría** (tope **`+50`** en combate; sin tope en el resto).
9. Calcular **PV** (`Tabla 4 + bono cat. + múltiplos`), **[[iniciativa|Turno base]]** (`20 + bono DES + bono AGI + bono cat. + arma/armadura`) y equipo inicial (ver [[raices-culturales-y-economia|Raíces Culturales y Economía]] y [[valores-monetarios-y-divisas-de-gaia|Valores Monetarios y Divisas de Gaïa]]).
10. Calcular **Presencia** (`PD / 20`, `30` en nivel 1) y las 5 **[[caracteristicas-y-resistencias|Resistencias]]**.

## Límites obligatorios de inversión de PD

| Concepto | Regla oficial | Nivel 1 (`600 PD`) | Nivel 2 (`700 PD`) |
| --- | --- | --- | --- |
| **Rama primaria (Límite cat.)** | `50 %` o `60 %` de los PD totales según categoría | `300` o `360 PD` | `350` o `420 PD` |
| **HA + Defensa (HP o HE)** | Máximo `50 %` de los PD totales (combate) | `300 PD` | `350 PD` |
| **Brecha base HA vs HD** | Diferencia de puntos comprados `≤ 50` | `80 HA` → máx. `130 HD` | `100 HA` → máx. `150 HD` |
| **Solo Ataque o solo Defensa** | Máx. `25 %` de los PD totales; **ignora** brecha `50` | `150 PD` | `175 PD` |
| **Proyección mágica o psíquica** | Mitad del límite místico o psíquico | `150` o `180 PD` | `175` o `210 PD` |
| **Zeón comprado** | `+5 Zeón` por cada bloque de coste de categoría | Varía por cat. | Varía por cat. |
| **Habilidades `1d100`** | `+1 pto` por cada bloque de coste (`1–3 PD`) | `10–300 pts` | Sigue acumulando |

- **Múltiplos de PV:** no consumen el tope de habilidades primarias (se computan como habilidad especial); cada múltiplo suma tantos PV como la `CON`.
- **Habilidades secundarias:** no tienen tope porcentual y pueden recibir todo el PD restante.
- **Nivel 0:** las campañas de iniciación arrancan con `400 PD` sin bonos de categoría; ver [[personajes-de-nivel-cero|Personajes de Nivel Cero]].
- **Progresión posterior:** el reparto de los `+100 PD` por nivel y la subida en niveles pares se detallan en [[experiencia-y-subida-de-nivel|Experiencia y Subida de Nivel]].

## Regla de interpretación y trasfondo

Antes de distribuir cifras, *Core Exxet* (pp. 10, 35) subraya que Anima no emplea alineamientos rígidos: el jugador define **personalidad**, **ética**, **modus operandi** y **origen** como punto de partida coherente antes de elegir categoría o ventajas.

:::author-faq{id="faq-crea-gnosis-pd"}:::
:::author-faq{id="faq-crea-cambios-core"}:::

## Consulta rápida de tablas base

:::catalog{type="core-table" filter="valoresBase" title="Valores base de PV/Zeón y ACT (core_tables.json)" limit="15"}:::
