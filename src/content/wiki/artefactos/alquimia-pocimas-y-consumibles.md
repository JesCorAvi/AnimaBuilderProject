---
slug: alquimia-pocimas-y-consumibles
title: Alquimia, Pócimas y Brebajes Místicos
aliases: [Alquimia, Pócima, Pócimas, Poción, Pociones, Brebaje, Brebajes, Elixir, Livanne, Nill, Frenesí, Sombra de la Muerte, Esencia de Fascinación, Qiyamah, Danu, Incienso espiritual, Nigredo, Albedo, Rubedo]
namespace: reglas
category: artefactos
bookTheme: arcana
priority: 92
tldr: "Alquimia (Creativa, INT) es la única habilidad del Ritual de Creación capaz de alcanzar Poderes de Nivel 5 (dif. 440), a cambio de exigir siempre Equipo Básico y reducir a la mitad los bonos de equipo (Prometheus Exxet p. 016). En pp. 084–086 se recogen los 8 consumibles místicos oficiales: desde Livanne (poción de vida) y Nill (antídoto) hasta Qiyamah, Danu e Incienso Espiritual."
tldrSteps:
  - "Usar Alquimia (Nigredo → Albedo → Rubedo) para el Ritual de Creación: 160 / 240 / 300 / 340 / 440 para Nv 1–5."
  - "Asegurar al menos Equipo Básico (obligatorio) y dividir entre 2 cualquier bono de equipamiento de la Tabla 7."
  - "En consumibles, verificar vía de aplicación (ingerida, olfativa, baño o inhalación), control de RV e Intoxicación por abuso."
quickTable:
  caption: "Los 8 consumibles místicos oficiales (Prometheus Exxet pp. 084–086)"
  headers: [Consumible (Nv.), Efecto principal, Riesgo / Límite]
  rows:
    - ["Livanne (1+ / 2 / 2+)", "Regen. 16 (5/10 as.) o 17 (10 as.)", ">2/h o >3/24h: RV 140 o Dolor"]
    - ["Nill (2)", "Antídoto 80 o +80 RV (-10/h)", "Uso diario resta -10/día"]
    - ["Frenesí (2)", "½ pen. dolor/cans., +10 atq / -10 def", "-30 precisión; 2–3 h (RV 140)"]
    - ["Sombra de la Muerte (2+)", "Coma «muerto» (Med. Casi Imp.)", "Máx. 1 siglo (RV 140)"]
    - ["Esencia Fascinación (2)", "Olfativa (3 as.): VOL 12 para atacar", "RV 140 (dur. = fracaso min.)"]
    - ["Qiyamah (2+)", "+2 FUE/DES/AGI/PER, +20 Turno, Inhum.", "RV 60 (Dolor; >40 muerte)"]
    - ["Danu (3+)", "Anima objetos o resucita muertos", "1 sola vez/ser (2.ª = fuego)"]
    - ["Incienso Espiritual (1)", "Forma astral (½ ACT y Pot. Psi)", "Ocult. 180 / Herb. 120 / Anim. 80"]
infobox:
  tipo: Habilidad y consumibles
  subsistema: Artefactos / Alquimia (Prometheus)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "016, 084–086"
    section: "Alquimia y Pociones y Brebajes Místicos"
  terminosClave: [Alquimia, Nigredo, Albedo, Rubedo, Livanne, Nill, Qiyamah, Danu]
  formulasRapidas:
    - etiqueta: Dificultad Ritual (Alquimia)
      formula: "Nv1: 160 | Nv2: 240 | Nv3: 300 | Nv4: 340 | Nv5: 440"
    - etiqueta: Intoxicación Qiyamah
      formula: "RV vs 60 (+10 acum. si < 1 mes; baja -5/año)"
authorFaqs:
  - id: faq-alq-no-fma
    question: "¿Existen reglas oficiales de alquimia de combate tipo transmutación instantánea en los libros de Anima?"
    summary: "No. El autor aclaró antes de la publicación de Prometheus Exxet que la alquimia oficial en Anima se centra en las tres fases (Nigredo, Albedo, Rubedo) para fabricar objetos y pócimas, no en conjuración alquímica instantánea de combate."
    sourceRef: "El Círculo de Bardos, 2005 (pregunta sobre alquimia)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-alq-cuerpo-sal
    question: "¿Cómo se vincula el simbolismo alquímico (Sal, Mercurio, Azufre) con la metafísica de Anima?"
    summary: "El autor describe el Cuerpo físico como la Sal en la estructura de un personaje (junto a Espíritu y Alma en las tradiciones herméticas de Gaïa)."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: matiza
references:
  - book: Prometheus Exxet
    pages: "015–016, 084–086"
    section: "Tabla 6, Alquimia y Pociones y Brebajes Místicos"
  - book: El Círculo de Bardos
    pages: "2005; Parte II (2020)"
status: revisado
lot: E
---

## La habilidad Alquimia (Prometheus, p. 016)

**Alquimia** (*Creativa, `INT`*) transforma la materia en tres fases (**Nigredo, Albedo y Rubedo**) y es el método más científico de [[creacion-y-forja-de-artefactos|Creación de Artefactos]]:

- **Ventaja única:** es la **única** habilidad de creación que permite crear artefactos de **Nivel 5** (dificultad `440`).
- **Restricción de laboratorio:** sin al menos **Equipo Básico** es imposible fabricar nada, y todos los bonos de la columna *Equipamiento* (*Tabla 7*) se **dividen entre dos**.

:::author-faq{id="faq-alq-no-fma"}:::
:::author-faq{id="faq-alq-cuerpo-sal"}:::

## Pócimas y brebajes místicos (pp. 084–086)

A diferencia de los artefactos permanentes, las pócimas se consumen al usarse y suelen activar controles de **[[caracteristicas-y-resistencias|RV]]**:

- **[[livanne-pocion-de-vida|Livanne]] (Poción de Vida):** dosis completa da *Regeneración 16* durante `5` asaltos (*Intermedia* Nv 2: `10` asaltos; *Mayor* Nv 2+: *Regeneración 17* `10` asaltos). Dosis parcial solo dura `2` asaltos pero cuenta entera para **Intoxicación** (`>2/h` o `>3/24h` → `RV 140` o *Dolor*).
- **Nill ([[nill-antidoto-absoluto|Antídoto Absoluto]]):** cura como antídoto nivel `80` o previene con `+80 RV` (`-10/hora`). Tomarlo un mes entero da **`+20 RV` permanente**, pero anula para siempre cualquier antídoto futuro (ver [[accidentes-venenos-y-enfermedades|Venenos y Enfermedades]]).
- **[[qiyamah|Qiyamah]] y [[frenesi|Frenesí]]:** drogas de combate; *Qiyamah* da `10–12 h` de `+2 FUE/DES/AGI/PER`, `+20` Turno y acciones **Inhumanas**, con altísimo riesgo de muerte y toxicidad residual (`+10 RV` si no esperas `1` mes; `-5/año`).
- **Danu ([[danu-agua-de-la-vida|Agua de la Vida]]):** anima materia o resucita un cadáver (si el alma aún no se separó); segunda exposición la incinera.
- **Incienso Espiritual:** **no requiere PP**, solo **`180` Ocultismo, `120` Herbolaria y `80` Animales** con flora/insectos del [[eurakia-y-los-interregnos|Nuevo Continente]]; separa alma y cuerpo (sin Ki, `½ ACT` y `½ Potencial Psíquico`).

Ver también [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]], [[estados-alterados|Estados Alterados]] y [[cansancio-y-recuperacion|Cansancio y Recuperación]].
