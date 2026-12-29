---
slug: armas-escudos-y-rotura
title: Armas, Escudos y Rotura
aliases: [Escudos, Rodela, Escudo corporal, Dos armas, Ambidiestría, Entereza, Rotura, Calidad de armas, Armas enormes, Parada sin armas, Penalizador por arma]
namespace: reglas
category: combate
bookTheme: core
priority: 93
tldr: Los escudos suman bonos a Parada/Esquiva (sin penalizador de mano torpe al parar) a cambio de un penalizador especial a Turno, y permiten parar disparos con solo -30. Al chocar armas o armaduras, la rotura compara 1d10 + Rotura frente a la Entereza; las armas de calidad pierden un paso (+5) en vez de destruirse.
tldrSteps:
  - Comprobar si el personaje domina la tipología (similar -20, mixta -40, distinta/desarmado -60; Tabla 29).
  - "Si lleva escudo: restar su penalizador especial al Turno y sumar su bono a Parada/Esquiva (si ataca con él, pierde el bono defensivo ese turno)."
  - "Control opcional de rotura: ambos tiran 1d10 + Rotura (más bono de FUE si aplica); superar la Entereza rival rompe el objeto o baja 1 grado (+5) si es de calidad."
quickTable:
  caption: Escudos oficiales (Tabla 33) y calidad de armas
  headers: [Escudo, Turno esp., Bono HP, Bono HE, Entereza / Rot.]
  rows:
    - ["Rodela", "-15", "+10", "+5", "14 / 0"]
    - ["Escudo medio", "-25", "+20", "+10", "16 / 0"]
    - ["Escudo corporal", "-40", "+30", "+15", "18 / 1"]
infobox:
  tipo: Equipo en combate
  subsistema: Combate y Equipo
  libroPrincipal:
    book: Core Exxet
    pages: "62, 73, 77, 91–92"
    section: "Tablas 29 y 33, Entereza y rotura (Recuadro VII)"
  terminosClave: [Escudo, Entereza, Rotura, Calidad, FUE, Dos armas, Ambidiestría]
  formulasRapidas:
    - etiqueta: Control de rotura
      formula: "1d10 + Rotura (+ bono FUE) > Entereza rival"
    - etiqueta: Daño final del arma
      formula: "ceil10(Daño base + Bono FUE [×2 si 2 manos])"
authorFaqs:
  - id: faq-arm-daga-rodela
    question: "¿Qué penalizador aplica una daga de parada sin Ambidiestría y es compatible con rodela o escudo telequinético?"
    summary: "Sin Ambidiestría, parar con un arma en la mano torpe aplica -30 (los escudos no sufren este negativo al parar). Sí se puede combinar un arma adicional con una rodela, pero no con un escudo controlado por telequinesis menor."
    sourceRef: "Compilación de los Foros, p. 34 (Armas Adicionales)"
    sourceType: foros
    impact: aclara
  - id: faq-arm-imposibles-dobles
    question: "¿Se pueden empuñar dos armas imposibles a la vez?"
    summary: "Oficialmente no se pueden combinar, salvo autorización expresa del Director de Juego."
    sourceRef: "Compilación de los Foros, p. 6"
    sourceType: foros
    impact: aclara
  - id: faq-arm-erratas-enormes
    question: "¿Qué erratas afectan a armas enormes/gigantes y requerimientos de Fuerza?"
    summary: "La fe de erratas corrige las armas enormes (+6 Entereza / +3 Rotura) y gigantes (+16 Entereza / +8 Rotura), los requisitos de FUE 1/2 manos (Espada Bastarda 7/9, Lanza 4/6, Tridente 6/7, Hacha de Leñador 5/7) y el daño de la Espada Ancha mediocre -5 (45)."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Erratas pp. 69–72)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "62, 73, 77"
    section: "Tablas 29 y 33, Armas especiales"
  - book: Core Exxet
    pages: "91–92"
    section: "La entereza y la rotura (Recuadro VII) y Parada sin armas"
  - book: Compilación de los Foros
    pages: "6, 34"
  - book: Complemento Web Vol. 2
    pages: "1"
status: revisado
lot: A
---

## Uso de escudos y combate con dos armas

Para la tabla completa de mano torpe, *Ambidiestría*, armas dobles y reglas tácticas de rodela/escudo corporal, consulta [[combate-con-dos-armas-y-escudos|Combate con Dos Armas y Escudos]]. Para máquinas de asedio, armas enormes/gigantes y objetos improvisados, consulta [[armas-improvisadas-y-de-asedio|Armas Improvisadas, Especiales y de Asedio]].

- **Escudos (*Tabla 33*):** usar un escudo de modo defensivo **no** cuenta como arma adicional y **no** sufre penalizador de mano torpe en parada (sí al atacar). Restan su penalizador especial al [[iniciativa|Turno final]]. Si se usan para atacar en ese turno, pierden su bono defensivo.
- **Contra [[combate-a-distancia|proyectiles]]:** parar disparos con escudo reduce el penalizador de `-80` a **`-30`** (`0` con Maestría), y contra lanzamientos es `0`.
- **Dos armas:** concede un ataque adicional (ver [[ataque-y-defensa|Ataque y Defensa]]) con `-40` solo en la segunda mano (`-10` con *Ambidiestría*), tomando la iniciativa del arma más lenta y el penalizador de ataques múltiples del arma mayor.
- **Armas desconocidas (*Tabla 29*):** **Similar `-20`** (misma tipología), **Mixta `-40`** (comparte al menos una tipología), **Distinta / Desarmado `-60`**. Consulta [[modulos-y-tablas-de-combate|Módulos y Tablas de Combate]] y [[ars-magnus|Armas Imposibles]].

:::author-faq{id="faq-arm-daga-rodela"}:::
:::author-faq{id="faq-arm-imposibles-dobles"}:::

## Calidad de armas y armaduras (-5 a +25)

| Escalón | HA / HP | Daño | Turno | TA rival / propia | Rotura | Entereza | Presencia | Req. / Pen. Mov. (arm.) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Mediocre (`-5`)** | `-5` | `-10` | `-5` | `+1` / `-1` | `-2` | `-10` / `-5` | `+0` | `+5` / `+1` |
| **Normal (`+0`)** | `0` | `0` | `0` | `0` | `0` | `0` | `0` | `0` |
| **`+5` (Extraordinaria)** | `+5` | `+10` | `+5` | `-1` / `+1` | `+2` | `+10` / `+5` | `+50` | `-5` / `-1` |
| **`+10` (Maestro)** | `+10` | `+20` | `+10` | `-2` / `+2` | `+4` | `+20` / `+10` | `+100` | `-10` / `-2` |
| **`+15` (Legendaria)** | `+15` | `+30` | `+15` | `-3` / `+3` | `+6` | `+30` / `+15` | `+150` | `-15` / `-3` |
| **`+20` (Casi divina)** | `+20` | `+40` | `+20` | `-4` / `+4` | `+8` | `+40` / `+20` | `+200` | `-20` / `-4` |
| **`+25` (Tope máximo)** | `+25` | `+50` | `+25` | `-5` / `+5` | `+10` | `+50` / `+25` | `+250` | `-25` / `-5` |

En armaduras, el bono de TA **no** se aplica a Energía salvo que la pieza sea mágica; el bono a `Ent.` muestra `Arma / Armadura`. En objetos generales (ni armas ni armaduras), cada `+5` otorga `+10` a la habilidad de uso, `+10` a la Entereza y `+50` a la Presencia (*Core Exxet*, p. 73). *(Nota editorial: la prosa de Core Exxet p. 73 dice que el bono se suma a la rotura, pero el recuadro y el ejemplo de la espada bastarda +10 fijan **`+2` a Rotura por cada `+5`**.)*

Las armas mediocres (`-5`) invierten los bonos pero **no** alteran su Presencia. Para materiales y límites de calidad (`+0` a `+15`), ver [[materiales-especiales-y-gemas|Materiales Especiales y Gemas]], [[fundamentos-de-artefactos|Fundamentos de Artefactos]] y [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]].

## Entereza y rotura (regla opcional)

Cuando chocan armas con gran diferencia de calidad/tamaño o una armadura frena un golpe duro, se tira **`1d10 + Rotura`** frente a la **Entereza** rival (si se supera, se rompe; pueden romperse ambas a la vez):

- **Bono por Fuerza (*Recuadro VII*):** `FUE 8–9` **`+1`**, `10` **`+2`**, `11–12` **`+3`**, `13–14` **`+4`**, `15+` **`+5`**.
- **Armas de calidad (`+5` o más):** no se destruyen de golpe; bajan un escalón de calidad (`+15` → `+10` → `+5` → `0`).
- **Armaduras:** cuando un golpe es detenido sin herir y supera la entereza de la coraza (o de todas las capas), la armadura pierde **`1` punto en todas sus TA** (inservible al llegar a `0`).
- **Parada sin armas:** usa la Entereza corporal (`CON` o `DES`) o de armadura dura completa/camisola; cada punto por el que falla inflige **`5 PV`** de daño sin quitar acción ni contraataque (ignorado con Maestría).

:::author-faq{id="faq-arm-erratas-enormes"}:::

## Catálogo oficial en vivo (equipment.json)

:::catalog{type="weapons" filter="escudo" title="Escudos oficiales" limit="10"}:::
:::catalog{type="weapons" filter="espada" title="Muestra de espadas (Entereza y Rotura)" limit="12"}:::
:::catalog{type="core-table" filter="armasEnormes" title="Modificadores de Armas Enormes y Gigantes (core_tables.json)"}:::
