---
slug: armas-improvisadas-y-de-asedio
title: Armas Improvisadas, Especiales y de Asedio
aliases: [Armas de asedio, Balista, Balista ligera, Balista pesada, Cañón, Tabla 36, Armas improvisadas, Armas enormes, Armas gigantes, Pólvora, Arcabuz, Pistola de mecha, Reglas especiales de armas]
namespace: reglas
category: combate
bookTheme: core
priority: 86
tldr: "Reúne la Tabla 36 de armas de asedio (Balista ligera, Balista pesada y Cañón), las reglas de explosión y encasquillado de armas de fuego (Arcabuz, Pistola de mecha y Cañón), el escalado de armas Enormes (×1,5 daño, +2 FUE) y Gigantes (×2 daño, +5 FUE), las 7 reglas especiales de armas (Precisa, Compleja, Presa, Traba el arma...) y criterios para objetos improvisados."
tldrSteps:
  - "Para armas de asedio (Tabla 36): comprobar dotación (3/5 operarios), Fuerza propia del ingenio (12/13/14) y tiempo de recarga (10–12 asaltos)."
  - "En cañones: impactar el punto (Tabla 48); esquivar o parar la explosión (5–10 m) exige Absurdo (>½ radio) o Casi Imposible (≤½ radio)."
  - "En armas de pólvora: pifia < 70/80 bloquea o encasquilla; superior hace estallar el arma (+15 al umbral por cada +5 de calidad)."
  - "Para objetos improvisados: asignar tipología más cercana (-20/-40/-60 según Tabla 29) y CF 80 (P/M) o 120 (G) si se arrojan."
quickTable:
  caption: "Tabla 36: Armas de asedio oficiales (Core Exxet p. 79)"
  headers: [Ingenio, Turno, Recarga / Alcance, FUE propia, Enter. / Pres., Regla especial]
  rows:
    - ["Balista ligera", "-80", "10 as. / 150 m", "12 (+20 daño)", "18 / 25", "3 oper.; línea 3 m"]
    - ["Balista pesada", "-100", "12 as. / 200 m", "13 (+25 daño)", "20 / 30", "5 oper.; línea 5 m"]
    - ["Cañón", "-100", "12 as. / 250 m", "14* (+25 daño)", "24 / 30", "Explosión 5–10 m; pifia"]
infobox:
  tipo: Equipo especial
  subsistema: Combate y Equipo
  libroPrincipal:
    book: Core Exxet
    pages: "74, 77–80"
    section: "Armas enormes/gigantes, Reglas especiales, Descripción y Tabla 36"
  terminosClave: [Tabla 36, Balista, Cañón, Arcabuz, Armas enormes, Armas gigantes, Improvisadas, Precisa, Compleja]
  formulasRapidas:
    - etiqueta: Escalado Enorme / Gigante
      formula: "Enorme: ×1,5 daño (red. abajo ×5), +2 FUE, +6 Ent., +3 Rot. | Gigante: ×2 daño, +5 FUE, +16 Ent., +8 Rot."
    - etiqueta: Fuerza insuficiente
      formula: "-10 HA/HP por cada punto de FUE bajo el requisito"
references:
  - book: Core Exxet
    pages: "74, 77–80"
    section: "Armas enormes y gigantes, Reglas especiales y Tabla 36"
  - book: Core Exxet
    pages: "93"
    section: "Cadencia de objetos no listados"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Erratas de FUE y armas"
status: revisado
lot: R4
---

## Armas de asedio (Tabla 36)

Las máquinas de asedio emplean su propia característica de **Fuerza** (no la de sus operarios) para sumar al daño de la munición; cada **`+5`** de calidad incrementa su precisión, suma **`+1`** a su Fuerza interna (y **`+15`** al umbral de pifia de explosión en pólvora):

| Arma / Munición | Daño / Turno | Crít. | Entereza / Rotura / Pres. | Detalles clave |
| --- | --- | --- | --- | --- |
| **Balista ligera** | Turno `-80` | — | `18` / — / `25` | `3` operarios; `FUE 12` (`+20`); recarga `10`, alcance `150 m` |
| *Virote ligero* | Daño `120` | `PEN` | `16` / `8` / `15` | Área en línea recta de **`3 m`** desde el primer impacto |
| **Balista pesada** | Turno `-100` | — | `20` / — / `30` | `5` operarios; `FUE 13` (`+25`); recarga `12`, alcance `200 m` |
| *Virote pesado* | Daño `150` | `PEN` | `18` / `12` / `15` | Área en línea recta de **`5 m`** desde el primer impacto |
| **Cañón** | Turno `-100` | — | `24` / — / `30` | `FUE 14` en Tabla 36 (`13` en texto p. 79; `+25`); recarga `12`, `250 m` |
| *Bala de cañón* | Daño `150` | `CON` | `20` / `14` / `15` | Metralla en radio de **`5–10 m`** |

*(Nota de errata/diferencia interna: la descripción de Core Exxet p. 79 cita Fuerza `13` para el cañón, mientras que la Tabla 36 indica `Fuerza 14`; en ambos casos se recomienda fijar el valor antes de la batalla.)*

## Explosión de cañones y fallos de armas de fuego

- **Metralla de cañón:** la bala impacta como un disparo normal según [[combate-a-distancia|Tabla 48]] para fijar el punto. La explosión posterior abarca `5–10 m` de radio: eludirla exige *Esquiva* o *Atletismo* contra **Absurdo (`180`)** si se está en la mitad exterior del radio, o contra **Casi Imposible (`240`)** si se está a mitad o menos del epicentro.
- **Pifia en cañón:** nivel de pifia **`< 70`** bloquea el arma; **`≥ 70`** hace estallar el cañón (`+15` al umbral por cada `+5` de calidad).
- **Pifia en arcabuz / pistola de mecha:** el arcabuz tiene `FUE 11` (`+20`), bala `60 PEN`, recarga `4`, alcance `80 m` y arma `Compleja`. Una pifia **`< 80`** lo encasquilla; **`≥ 80`** lo hace estallar (`+15` al umbral por cada `+5` de calidad). Ver también [[combate-a-distancia|Combate a Distancia]] y las notas de *CW3* sobre recarga avanzada.

## Armas improvisadas y objetos no listados

*Core Exxet* no incluye una tabla aislada de armas improvisadas; se resuelven aplicando el marco general del capítulo de armas (pp. 73–74, 93):

- **Dominio y penalizador (*Tabla 29*):** usa la tipología más parecida (palo o pata de mesa → *Maza* o *Vara*; botella rota o cuchillo de cocina → *Arma corta*). Sin la tabla correspondiente se aplica `-20` (similar), `-40` (mixta) o **`-60`** (distinta/desarmado).
- **Calidad mediocre (`-5`):** un objeto gastado o mal equilibrado aplica `-5` a `HA`/`HP`/`Turno` y `-10` al daño, **sin reducir su Presencia** (ver [[armas-escudos-y-rotura|Armas, Escudos y Rotura]]).
- **Lanzar objetos improvisados (*Core Exxet*, p. 93):** todo objeto no incluido en la *Tabla 34* tiene **`CF 80`** si es Pequeño o Medio y **`CF 120`** si es Grande.
- **Daño estructural:** para derribar puertas, muros o carros con armas improvisadas o de asedio, consulta [[barrera-de-dano-y-dano-estructural|Barrera de Daño y Daño Estructural]] y [[presencia-de-objetos-y-estructuras|Presencia de Objetos y Estructuras]].

## Escalado de armas enormes y gigantes

| Tamaño del arma | Daño base | FUE req. | Entereza / Rotura | Usuarios naturales | Pen. turno (menor) |
| --- | --- | --- | --- | --- | ---: |
| **Normal** | `×1` | Base | `+0` / `+0` | Pequeño / Medio | `0` |
| **Enorme** (×2 a ×5) | `×1,5` (red. abajo ×5) | `+2` | `+6` / `+3` | Grande o superior | `-40` esp. (Medio) |
| **Gigante** (> ×5) | `×2` | `+5` | `+16` / `+8` | Gigante / Colosal | `-40` esp. (Grande/Enorme) |

Los bonificadores de calidad (`+10` daño por cada `+5`) se suman **después** de multiplicar el daño base por el tamaño (ej. espada larga gigante `+5`: `50 × 2 = 100`, luego `+10` → **`110`**).

## Las siete reglas especiales de las armas

- **Precisa:** divide a la mitad los penalizadores de [[ataques-apuntados-y-puntos-vulnerables|ataques apuntados]] y de *Engatillar* (solo cuerpo a cuerpo, nunca proyectiles lanzados).
- **A dos manos:** obliga a empuñarla con ambas manos; dobla el bono de `FUE` (salvo arcos, cerbatanas y ciertas armas dobles).
- **A una o dos manos:** muestra dos requisitos de `FUE` (`dos manos / una mano`); solo dobla el bono de `FUE` si se empuña con las dos.
- **Compleja:** amplía el rango de pifia en `2` puntos (**pifia en `1–5`**); desaparece por completo al alcanzar **Maestría** (`> 200`).
- **Lanzable:** permite arrojar el arma sin necesidad de comprar la *Tabla de lanzamiento*.
- **Presa:** permite ejecutar [[presa|Presa]] utilizando la **Fuerza propia del arma** (`+1` por cada `+5` de calidad) en vez de la del portador.
- **Traba el arma:** al lograr contraataque parando con ella, permite intentar *Desarmar* sin penalizador.
- **Asta + carga montada:** con crítico `PEN`, suma el doble del bono de `FUE` de la montura al daño base (*Montar* Media).

:::catalog{type="core-table" filter="armasEnormes" title="Escalado oficial en el motor (core_tables.json)"}:::
:::catalog{type="weapons" filter="ballesta" title="Muestra de proyectiles oficiales (equipment.json)" limit="10"}:::
