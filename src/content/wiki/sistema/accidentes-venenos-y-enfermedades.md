---
slug: accidentes-venenos-y-enfermedades
title: Accidentes, Venenos y Enfermedades
aliases: [Caída, Caídas, Asfixia, Ahogamiento, Falta de aire, Trampas, Veneno, Venenos, Antídotos, Enfermedad, Enfermedades, Fuego, En llamas, Prendido, Ardiendo, Calcinado, Electricidad, Frío extremo, Edad]
namespace: reglas
category: sistema
bookTheme: core
priority: 94
tldr: "Índice maestro del Capítulo 14 (Estados y Accidentes) de Core Exxet: caídas (T71), asfixia, trampas (T72), venenos (RV = Nivel×2, T73–74), enfermedades (RE diaria; +40 cura, T75), envejecimiento, fuego/combustión (T76–77), frío y electricidad (T78–79), presencia de objetos (T80) y barrera de daño (T81)."
tldrSteps:
  - "Seleccionar el artículo atómico específico según el peligro de la escena."
  - "Aplicar siempre la fe de erratas de Resistencias (basta que base > dificultad para superar automáticamente)."
  - "Comprobar si la fuente usa daños con acumulación (÷5 en combustión y shock por frío)."
quickTable:
  caption: Mapa rápido de peligros del Capítulo 14 (Core Exxet pp. 230–236)
  headers: [Peligro, Artículo dedicado, Regla rápida]
  rows:
    - ["Caídas", "caidas", "Acrobacias vs T71 · TA CON"]
    - ["Falta de aire", "asfixia-y-falta-de-aire", "CON c/10 as. → RF 80 c/3 as."]
    - ["Trampas", "tramperia-y-trampas", "Nivel 10–100 (T18/T19/T72)"]
    - ["Venenos y antídotos", "venenos-y-antidotos", "RV = Nivel × 2 (T20/T73/T74)"]
    - ["Enfermedades", "enfermedades-y-contagio", "RE diaria · +40 cura (T75)"]
    - ["Fuego / Frío / Elec.", "dano-por-fuego-e-intensidades", "T76 combustión · T77–79"]
infobox:
  tipo: Hub de peligros ambientales
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "230–236"
    section: "Capítulo 14: Estados y Accidentes (Tablas 71–81)"
  terminosClave: [Caída, Asfixia, Veneno, Enfermedad, Fuego, Frío, Electricidad, Edad, Barrera de daño]
  formulasRapidas:
    - etiqueta: RV / RE según Nivel
      formula: "Dificultad = Nivel × 2  (Nivel 10..100 → 20..200)"
    - etiqueta: Intensidades elementales
      formula: "Daño base = Intensidad × 5"
authorFaqs:
  - id: faq-acc-negativo-global
    question: "¿Cómo afecta un negativo a toda acción a la Iniciativa, ACT, Ki y controles de característica?"
    summary: "Reduce la Iniciativa a la mitad, el ACT a la mitad (redondeado arriba en ×5), y baja en 1 todas las características, Movimiento, Índice de Peso y Acumulaciones de Ki por cada -20. No afecta a las Resistencias."
    sourceRef: "Core Exxet, p. 230 (Efectos: Negativo a toda acción)"
    sourceType: complemento
    impact: aclara
  - id: faq-acc-res-auto
    question: "¿Cuándo se supera automáticamente una RV, RE o RF?"
    summary: "La fe de erratas del Core Exxet precisa que basta con que la Resistencia base supere la dificultad del control (no hace falta superarla por +20)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Core p. 8)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "230–236"
    section: "Capítulo 14: Tablas 71–81"
  - book: Complemento Web Vol. 3
    pages: "2"
status: revisado
lot: R3
---

## Índice atómico del Capítulo 14

Cada peligro ambiental y condición física dispone ahora de su propia ficha de consulta rápida con tablas íntegras:

- **[[caidas|Caídas]]:** Tabla 71 (`2 m` a `+50 m`), control de *Acrobacias* / *Saltar*, Absorción `CON` y fosos con pinchos.
- **[[asfixia-y-falta-de-aire|Asfixia y Falta de Aire]]:** intervalos de `30 s` (`CON`), penalizador `-3` sin aire, `RF 80` cada `3` asaltos y *Uso de la energía necesaria*.
- **[[tramperia-y-trampas|Trampería y Trampas]]:** complejidad vs ocultación, Tablas 18, 19 y 72, desactivación y efectos.
- **[[venenos-y-antidotos|Venenos y Antídotos]]:** Tablas 20, 73 y 74, modificadores de nivel y antídotos específicos/genéricos.
- **[[enfermedades-y-contagio|Enfermedades y Contagio]]:** Tabla 75, regla de `+40` para curar definitivamente, *Contagiosa* y *Plaga*.
- **[[envejecimiento-y-edad|Envejecimiento y Edad]]:** penalizadores por vejez (`60+`) y ancianidad (`80+`).
- **[[dano-por-fuego-e-intensidades|Daño por Fuego e Intensidades]]:** Tabla 76 (*Prendido* a *Calcinado*) y Tabla 77 (*Intensidades de fuego*).
- **[[dano-por-frio-y-electricidad|Daño por Frío y Electricidad]]:** shocks térmicos/eléctricos y Tablas 78–79.
- **[[miedo-terror-y-trastornos|Miedo, Terror y Trastornos]]:** todos los efectos no numéricos (*Miedo, Terror, Dolor, Debilidad, Paralización, Ira, Coma, Ceguera, Sordera, Mudez, Fascinación, Daño, Inconsciencia, Alucinaciones*).
- **[[presencia-de-objetos-y-estructuras|Presencia de Objetos y Estructuras]]:** Tabla 80 y regla espiritual de objetos inanimados.
- **[[barrera-de-dano-y-dano-estructural|Barrera de Daño y Daño Estructural]]:** Tabla 81 completa, daño energía y rotura de armas al golpear muros.

:::author-faq{id="faq-acc-negativo-global"}:::
:::author-faq{id="faq-acc-res-auto"}:::
