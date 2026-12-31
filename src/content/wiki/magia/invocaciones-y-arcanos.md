---
slug: invocaciones-y-arcanos
title: Invocaciones, Arcanos, Grandes Bestias y Pandora
aliases: [Arcanos, La Rueda, Tabla 67, Pandora, Tabla 11 Arcana, Grandes Bestias, Aeones, Invocación inicial, Pactos de arcanos]
namespace: reglas
category: magia
bookTheme: arcana
priority: 89
tldr: "Las Invocaciones (22 Arcanos de Core Exxet, Grandes Bestias y Aeones de Arcana Exxet) se ejecutan con Convocar (+20 turno), solo aceptan modificadores de tiempo de la Tabla 65 (no Tabla 66) y exigen pacto previo. Incluye la Tabla 67 (La Rueda), la Tabla 11 (Pandora) y las erratas de Byakko, Kagutsuchi y Kirin."
tldrSteps:
  - "Convocar inicialmente para recibir el pacto (si se intenta sellar sin cumplirlo, se pierde acceso permanente)."
  - "Especialización Invocadores (Arcana p. 011): renuncia a convocar criaturas para pagar ½ Zeón en toda Invocación."
  - "Aplicar únicamente la Tabla 65 (tiempo) — nunca la Tabla 66 ni El Loco sobre Encarnaciones."
  - "Si se invoca a La Rueda o a Pandora, resolver con Tabla 67 (Core p. 202) o Tabla 11 (Arcana p. 064)."
quickTable:
  caption: "Tabla 67: La Rueda (Core Exxet p. 202) — resumen por rangos"
  headers: [1d100, Arcano, 1d100, Arcano]
  rows:
    - ["01–05", "El Loco", "51–55", "La Justicia"]
    - ["06–10", "El Hierofante (Mago)", "56–60", "El Colgado"]
    - ["11–15", "La Suma Sacerdotisa", "61–65", "La Muerte"]
    - ["16–20", "La Emperatriz", "66–70", "La Templanza"]
    - ["21–25", "El Emperador", "71–75", "El Diablo"]
    - ["26–30", "El Sumo Sacerdote", "76–80", "La Torre"]
    - ["31–35", "Los Enamorados", "81–85", "La Estrella"]
    - ["36–40", "El Carro", "86–90", "La Luna"]
    - ["41–45", "La Fuerza", "91–95", "El Sol"]
    - ["46–50", "El Ermitaño", "96–99 / 100", "El Juicio / El Mundo"]
infobox:
  tipo: Subsistema de invocación
  subsistema: Convocatoria (Core + Arcana)
  libroPrincipal:
    book: Core Exxet
    pages: "200–208"
    section: "Los Arcanos (Tabla 67: La Rueda)"
  terminosClave: [Arcanos, La Rueda, Tabla 67, Pandora, Tabla 11, Grandes Bestias, Aeones, Pactos]
  formulasRapidas:
    - etiqueta: Especialización Invocador
      formula: "Coste Zeón ÷ 2 en Arcanos, Grandes Bestias, Aeones y Encarnaciones"
authorFaqs:
  - id: faq-inv-rueda-pandora-erratas
    question: "¿Qué erratas tipográficas contienen la Tabla 67 (La Rueda) y la Tabla 11 (Pandora)?"
    summary: "En Core Exxet p. 202, La Rueda solapa el valor 5 en '1 a 5 / 5 a 10' (se usa 01–05 / 06–10). En Arcana Exxet p. 064, Pandora imprime '36-30 Ira' (corresponde a 26–30 Ira)."
    sourceRef: "Core Exxet, p. 202; Arcana Exxet, p. 064"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "200–208"
    section: "Arcanos y Tabla 67"
  - book: Arcana Exxet
    pages: "011, 058–071"
    section: "Invocadores, Grandes Bestias, Aeones y Tabla 11 (Pandora)"
  - book: Complemento Web Vol. 3
    pages: "2, 4"
status: revisado
lot: R7
---

## Reglas clave de Arcanos, Grandes Bestias y Aeones

Para consultar los pactos, dificultades, costes y efectos exactos de cada entidad (ausentes en los nombres planos de `magic.json`), abre los dos compendios completos:
- **[[compendio-de-arcanos|Compendio de los 44 Arcanos]]** (*Core Exxet* pp. 200–209: 22 Puros + 22 Invertidos).
- **[[compendio-de-grandes-bestias-y-aeones|Compendio de Grandes Bestias, Aeones y Guardianes]]** (*Arcana Exxet* pp. 58–71: Menores, Intermedios, [[entidades-superiores-y-dragones|Grandes Potencias]], Trinidad, Cardinales, El Vendedor y Tawil At-U'mr).

- **Incompatibilidad de opuestos:** jamás pueden sellarse pactos con dos versiones opuestas del mismo Arcano (p. ej. *La Justicia* y *La Justicia Inversa*).
- **Dificultad inicial ausente:** si una entidad (*Kagutsuchi*, etc.) no lista dificultad inicial de pacto, usa la de su invocación de menor nivel (*Kagutsuchi*: Dif. `200`, `350` Zeón).
- **Grandes Potencias (*Arcana*, pp. 064–065):** entidades casi divinas (*Forseti* Dif. `320` / `600 Z`, *Druaga* Dif. `320` / `550 Z`).
- **Aclaraciones oficiales (*CW3* pp. 2 y 4):** *Kirin* solo exige haber cumplido los requisitos de las otras bestias (no firmar sus pactos); *La Bestia Definitiva* (*Byakko*) otorga Defensa **`300`**.
- **Daño contra energía:** salvo indicación expresa en contra, las invocaciones pueden dañar energía (*El Círculo de Bardos*, 12/05/2020).

## Tabla 11: Pandora, el Castigo Divino (Arcana Exxet p. 064)

Al fallar `RM` (`120`, `+5` por cada `+10` sobre `280` hasta `260`) dentro del radio de `20 m` (`+10 m` c/`+10`), tanto enemigos como el propio invocador (que puede repetir una vez) tiran `1d100`:

| `1d100` | Estado | `1d100` | Estado | `1d100` | Estado |
| --- | --- | --- | --- | --- | --- |
| `1–5` | Recupera `200 PV` | `36–40` | Ceguera | `71–75` | Alucinaciones |
| `6–10` | Fascinación | `41–45` | Sordera | `76–80` | Debilidad |
| `11–15` | `+20` Toda Acción | `46–50` | Euforia | `81–85` | Paralización completa |
| `16–20` | Dolor | `51–55` | Mudez | `86–90` | Miedo |
| `21–25` | Daño | `56–60` | Inconsciencia | `91–95` | Terror |
| `26–30` | Ira (errata PDF: `36-30`) | `61–65` | Coma | `96–99` | `+50` Toda Acción |
| `31–35` | `+40` Resistencias | `66–70` | Éxtasis | `100` | Muerte |

*(En el PDF original figura la errata tipográfica `36-30` para `Ira`.)*

:::author-faq{id="faq-inv-rueda-pandora-erratas"}:::

:::catalog{type="magic-invocations" title="Invocaciones oficiales en vivo (magic.json)" limit="16"}:::
