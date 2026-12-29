---
slug: personajes-de-nivel-cero
title: Personajes de Nivel Cero
aliases: [Nivel 0, Nivel cero, Personaje nivel cero, Aprendiz, 400 PD]
namespace: reglas
category: creacion
bookTheme: core
priority: 82
tldr: "Los personajes de nivel 0 representan individuos comunes o en su primera etapa de entrenamiento. Se crean igual que un nivel 1 pero con solo 400 PD, Presencia 20 y sin bonos de categoría (conservando únicamente la Mejora Natural). Pasar a nivel 1 no requiere PX fijos, sino decisión narrativa del DJ."
tldrSteps:
  - "Generar características, raza, categoría y PC como en un personaje de nivel 1."
  - "Repartir 400 PD (aplicando los topes porcentuales sobre esos 400 PD) y calcular Presencia base 20."
  - "Aplicar únicamente Mejora Natural (+10 a 5 secundarias y 2 bonificadores naturales); omitir bonos de categoría."
  - "Ascender a nivel 1 cuando el DJ lo considere apropiado narrativamente (+200 PD, bonos de cat. y Presencia 30)."
quickTable:
  caption: Comparativa Nivel 0 vs Nivel 1 (Core Exxet pp. 25–26)
  headers: [Parámetro, Nivel 0, Nivel 1]
  rows:
    - ["PD totales", "400 PD", "600 PD"]
    - ["Límite primaria (50 % / 60 %)", "200 / 240 PD", "300 / 360 PD"]
    - ["HA + Defensa (50 %)", "200 PD máx.", "300 PD máx."]
    - ["Presencia base", "20", "30"]
    - ["Bonos de categoría", "No se suman", "Sí (combate ≤ +50)"]
    - ["Mejora Natural", "Sí (+10×5 + 2 bonos)", "Sí (+10×5 + 2 bonos)"]
infobox:
  tipo: Regla opcional / etapa
  subsistema: Core / Creación
  libroPrincipal:
    book: Core Exxet
    pages: "25–26"
    section: "Tabla 6 y Los Personajes de Nivel cero"
  terminosClave: [Nivel 0, 400 PD, Presencia 20, Sin bonos de categoría]
  formulasRapidas:
    - etiqueta: PD y Presencia Nivel 0
      formula: "400 PD  |  Presencia = 400 / 20 = 20"
references:
  - book: Core Exxet
    pages: "25–26"
    section: "Tabla 6 y Los Personajes de Nivel cero"
status: revisado
lot: R1
---

## Qué representa el nivel cero

En Anima, un personaje de nivel `1` ya es alguien netamente superior a la población corriente. El **nivel cero** cubre el periodo inicial de entrenamiento, la juventud o la vida cotidiana de personas ordinarias —y permite al Director de Juego iniciar una campaña con protagonistas inexpertos antes de que despierten su verdadero potencial (*Core Exxet*, p. 26).

## Diferencias mecánicas exactas frente al nivel 1

Salvo tres excepciones, un personaje de nivel cero sigue los mismos pasos de [[creacion-de-personajes|Creación de Personajes]]:

- **Puntos de Desarrollo:** solo dispone de **`400 PD`** (en lugar de `600`). Todos los límites porcentuales (`50 %` o `60 %` por primaria, `50 %` en `HA+HD`, `25 %` si solo sube ataque o defensa, mitad en Proyección) se calculan sobre `400 PD`.
- **Sin bonos de categoría:** aunque escoge una [[categorias-y-arquetipos|categoría]] para fijar sus costes de PD, **no** aplica sus bonificadores innatos de nivel. Únicamente recibe la **Mejora Natural** (`+10` a `5` habilidades secundarias distintas y los `2` bonificadores naturales: uno físico y uno psíquico).
- **Presencia y Resistencias:** la Presencia base vale **`20`** (`400 / 20`), lo que reduce automáticamente en `10` puntos las cinco [[caracteristicas-y-resistencias|Resistencias]] respecto a nivel 1.

La mayoría de habitantes comunes de Gaïa permanecen estancados en nivel cero toda su vida porque no atraviesan situaciones que los empujen a mejorar.

## Paso de nivel 0 a nivel 1

Ascender de nivel cero a primer nivel **no exige una cantidad fija de [[experiencia-y-subida-de-nivel|PX]]**. El salto se produce por decisión del Director de Juego cuando ocurre un hito de entrenamiento o un suceso narrativo trascendente que prepara al personaje para el mundo heroico (al hacerlo, pasa a `600 PD` totales, suma sus bonos de categoría y ajusta su Presencia base a `30`).
