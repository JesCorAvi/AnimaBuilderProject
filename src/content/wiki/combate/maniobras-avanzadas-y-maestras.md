---
slug: maniobras-avanzadas-y-maestras
title: Maniobras Avanzadas, Maestras y Sacrificios
aliases: [Maniobras avanzadas, Maniobras maestras, Acumulación de proyectiles, Pantalla de proyectiles, Prever sorpresa, Daño retrasado, Rebote, Ataque a ropa, Inmovilizar a distancia, Lluvia de proyectiles maestra, Sacrificios de vida]
namespace: reglas
category: combate
bookTheme: dominus
priority: 86
tldr: "Dominus Exxet (pp. 12–13) añade 3 maniobras opcionales (Acumulación de proyectiles, Pantalla de proyectiles -40 y Prever Sorpresa -40), 5 Maniobras Maestras (Ropa, Rebote, Daño retrasado, Lluvia de proyectiles individual e Inmovilizar a distancia) y la regla de Sacrificios de PV (no curables mágicamente; recuperan 10 PV/día)."
tldrSteps:
  - "Maniobras avanzadas: disponibles para cualquiera que declare y asuma sus penalizadores (Prever Sorpresa y Acumulación se declaran antes de iniciativa)."
  - "Maniobras maestras: exigen Maestría (> 200) en Ataque y Defensa."
  - "Sacrificios de PV: ignoran Regeneración, conjuros y técnicas curativas; solo recuperan 10 PV/día (× múltiplo en Acumulación)."
quickTable:
  caption: "Maniobras opcionales y maestras (Dominus Exxet pp. 12–13)"
  headers: [Maniobra, Requisito, Modificador, Efecto clave]
  rows:
    - ["Acumulación de proyectiles", "No ballesta/pólvora", "-5 HA / -10 Turno c/u", "+10 daño c/u (máx. +30 / 4 proy.)"]
    - ["Pantalla de proyectiles", "Cualquiera", "-40 HD (acumulable)", "No cuentan como Defensas Adic."]
    - ["Prever Sorpresa", "Antes de Init.", "-40 1.ª acc. vs blanco", "Anula -90 Sorpresa por velocidad"]
    - ["Apuntado: Ropa", "Maestría HA/HD", "-150 HA (-100 Precisa)", "Corta prendas sin herir"]
    - ["Disparo: Rebote", "Maestría HA/HD", "-20 (1) / -40 (varios)", "-10 daño; rodea coberturas"]
    - ["Daño retrasado", "Maestría HA/HD", "-10 HA (1–5 asaltos)", "Causa desangramiento siempre"]
    - ["Lluvia maestra", "Maestría + ≥5 proy.", "Acc. completa (-50 selec.)", "Radio HA/20 (CF≤50) o HA/40; ×2 daño"]
    - ["Inmovilizar a distancia", "Maestría + pared", "-80 sin daño / -50 daño", "Acc. completa; Presa FUE 8 (±3)"]
infobox:
  tipo: Maniobras avanzadas
  subsistema: Combate (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "12–13"
    section: "Maniobras de Combate, Maniobras maestras y Sacrificios"
  terminosClave: [Acumulación de proyectiles, Pantalla de proyectiles, Prever Sorpresa, Daño retrasado, Rebote, Sacrificios]
  formulasRapidas:
    - etiqueta: Recuperación de Sacrificios
      formula: "10 PV/día (× múltiplo en Acumulación) · inmune a curación"
references:
  - book: Dominus Exxet
    pages: "12–13"
    section: "Maniobras de Combate y Sacrificios"
  - book: Compilación de los Foros
    pages: "35"
status: revisado
lot: R5
---

## Maniobras avanzadas opcionales

- **Acumulación de proyectiles:** carga hasta **`4`** flechas o arrojadizas en un solo ataque (no válido para ballestas, pistolas ni mosquetones; no usa `CF`/Recarga). Suma **`+10` daño base** por proyectil extra (máximo **`+30`**) a cambio de **`-5 HA` y `-10 Turno`** por cada uno. Debe declararse **antes de tirar [[iniciativa|Iniciativa]]**.
- **Pantalla de proyectiles:** declara **`-40 HD`** al defenderte de proyectiles lanzados o disparados (se suma a los de *Tabla 49*, p. ej. `-120` parando flechas sin Maestría); a cambio, ninguna parada o esquiva contra ellos cuenta como [[defensas-adicionales-y-ataques-multiples|Defensa adicional]].
- **Prever Sorpresa:** antes de tirar iniciativa, designa uno o varios rivales veloces. Anula su `-90` de *Sorpresa* por iniciativa, pero aplica **`-40` automático** a la primera acción enfrentada contra cada uno ese asalto (incluso si no lograron sorprenderte). No sirve contra ataques inesperados (emboscadas).

## Maniobras maestras (Maestría en HA y HD)

Exigen superar **`200`** en Ataque y Defensa (quedan a criterio del Director de Juego):

- **Ataque apuntado, Ropa (`-150 HA`; `-100` con arma *Precisa*):** desgarra prendas sin herir el cuerpo (con armaduras requiere control de Rotura vs Entereza). Combinable con *Área*.
- **Disparo apuntado, Rebote (`-20` un rebote / `-40` varios; `-10` daño base):** esquiva coberturas frontales; contra objetivos totalmente ocultos añade `-40` o `-80`.
- **Daño retrasado (`-10 HA`):** retrasa de **`1` a `5` asaltos** (`3–15 s`) la manifestación de un golpe `FIL`/`PEN`/`CON`. En seres orgánicos **siempre provoca desangramiento** (ver *Foros*, p. 35: combinable con técnicas indetectables).
- **Lluvia de proyectiles (individual):** exige poder lanzar **`≥ 5`** proyectiles por asalto y consume al menos `10` armas (`3–4` por metro de radio). Es **acción completa** (sin ataques extra), **dobla el daño base** y cubre `HA / 20 m` de radio si `CF ≤ 50`, o `HA / 40 m` si `CF > 50` (seleccionar blancos aplica `-50 HA`).
- **Inmovilizar a distancia (`-80` sin daño / `-50` con daño):** acción completa cerca de un muro/objeto. Funciona como [[presa|Presa]] con Característica **`8` (`±3` según ropa/arma)**.

## Regla de Sacrificios (Dominus Exxet, p. 13)

Cuando una Técnica o Habilidad de Ki exige **Sacrificar PV**, esa pérdida ignora [[curacion-natural-y-regeneracion|Regeneración]], conjuros, poderes psíquicos y técnicas curativas: **solo se recupera a razón de `10 PV` por día**. Los seres con [[acumulacion-de-dano|Acumulación de Daño]] multiplican tanto el coste como la recuperación diaria por su *Múltiplo de Acumulación*.
