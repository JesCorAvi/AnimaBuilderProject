---
slug: experiencia-y-subida-de-nivel
title: Experiencia y Subida de Nivel
aliases: [PX, EX, Experiencia, Subida de nivel, Subir de nivel, Progresión, Tabla 6, Mejora Natural, Aumento de características, Nivel 15]
namespace: reglas
category: creacion
bookTheme: core
priority: 95
tldr: "Al acumular los PX indicados en la Tabla 6 (100 PX para nivel 2, +25 incremental por nivel hasta 3.675 en Nv 15; +450/nivel después), el personaje gana +100 PD, +5 de Presencia base, bonos de categoría, Mejora Natural (+10 a 5 secundarias y 2 bonos naturales) y +1 a una característica en cada nivel par."
tldrSteps:
  - "Comprobar PX acumulados frente a la Tabla 6 (ajustar si es Nephilim o raza con ajuste de nivel)."
  - "Invertir los +100 PD respetando topes de categoría (50/60 PD), HA/HD (50 PD) y Proyección."
  - "En niveles pares: sumar +1 a una característica primaria (recalcular bonos, PV y Zeón si cambia CON o POD)."
  - "Aplicar Mejora Natural (tope +100), bonos de categoría (combate ≤ +50), múltiplos/PV, Turno y +5 Presencia/Resistencias."
quickTable:
  caption: Progresión oficial por nivel (Core Exxet Tabla 6)
  headers: [Nivel, PD, "+Car.", PX totales, Presencia]
  rows:
    - ["0", "400", "—", "—", "20"]
    - ["1", "600", "—", "0", "30"]
    - ["2", "700", "+1", "100", "35"]
    - ["3", "800", "—", "225", "40"]
    - ["4", "900", "+1", "375", "45"]
    - ["5", "1000", "—", "550", "50"]
    - ["10", "1500", "+1", "1800", "75"]
    - ["15", "2000", "—", "3675", "100"]
    - ["+1 nivel", "+100", "+1 (par)", "+450", "+5"]
infobox:
  tipo: Progresión de campaña
  subsistema: Creación y Progresión
  libroPrincipal:
    book: Core Exxet
    pages: "25–26"
    section: "Tabla 6 y La Subida de Nivel"
  terminosClave: [PX, PD, Nivel, Nivel par, Presencia, Mejora Natural]
  formulasRapidas:
    - etiqueta: Subida estándar
      formula: "+100 PD · +5 Presencia · +1 característica en niveles pares"
    - etiqueta: Tope de Mejora Natural
      formula: "Bono car. + hab. natural + bono natural ≤ +100"
authorFaqs:
  - id: faq-px-pc-16
    question: "¿Se continúan obteniendo PC adicionales en los niveles pares a partir del nivel 16?"
    summary: "Sí."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: aclara
  - id: faq-px-guardar-cat
    question: "¿Puedo ahorrar PDs de un nivel para gastarlos tras un cambio de categoría?"
    summary: "Sí, pero los PD guardados siempre se invierten con los costes de la categoría en la que fueron obtenidos."
    sourceRef: "El Círculo de Bardos, 13/04/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "25–26"
    section: "Tabla 6: Progresión por nivel, Límites y Aumento de características"
  - book: Compilación de los Foros
    pages: "36"
  - book: El Círculo de Bardos
    pages: "13/04/2019"
catalogRefs:
  - core-table
status: revisado
lot: B
---

## Los seis pasos de subida de nivel

1. **Repartir los `+100 PD`:** manteniendo los topes de [[creacion-de-personajes|Creación de Personajes]] (`50` o `60 PD` en una primaria, `50 PD` en `HA+HD`, `25–30 PD` en Proyección). Puedes reservar `PD` sin gastar para niveles posteriores.
2. **Niveles pares (`2, 4, 6...`):** suma **`+1`** a una característica primaria. Si sube `CON` o `POD`, recalcula inmediatamente PV base/múltiplos o Zeón base (ver [[caracteristicas-y-resistencias|Características y Resistencias]]).
3. **Mejora Natural:** elige 5 secundarias distintas (`+10` c/u) y 2 bonificadores naturales (uno físico y uno psíquico). El bloque **BONO** (incluyendo el bono de característica) nunca supera **`+100`**.
4. **Bonos de categoría:** vuelve a sumar los bonos de tu [[categorias-y-arquetipos|categoría]] (máximo **`+50`** en combate; sin tope en el resto).
5. **PV y Turno:** añade los PV y Turno innatos del nivel.
6. **Presencia y Resistencias:** suma **`+5`** a la Presencia base y a las 5 Resistencias.

:::callout{variant="ejemplo" title="Ahorro de PD y cambio de categoría"}
Si un *Guerrero* guarda `40 PD` en nivel 3 para gastarlos al pasar a *Hechicero* en nivel 4, esos `40 PD` mantienen los costes de *Guerrero* (p. ej. si compra *Zeón*, paga la tarifa de *Guerrero*, no la de *Hechicero*).
:::

:::author-faq{id="faq-px-pc-16"}:::
:::author-faq{id="faq-px-guardar-cat"}:::

## Tabla viva de experiencia (`core_tables.json`)

:::catalog{type="core-table" filter="expTotal" title="Experiencia acumulada necesaria por nivel (1–30)" limit="20"}:::
