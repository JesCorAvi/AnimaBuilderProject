---
slug: ars-magnus-mayores-de-combate
title: Ars Magnus Mayores de Combate (Tablas 22 y 23)
aliases: [Ars Magnus Mayores, Ashuriam, Agnitum, Caos Meister, Etherial, Haima, Magnum, Infinium, Dominus Tabla 22, Matrix, Mundus, Raikou, Rem, Samiel, Shinkyou, Summun, Dominus Tabla 23, Umbra]
namespace: reglas
category: ki
bookTheme: dominus
priority: 85
tldr: "Reúne los 15 Ars Magnus Mayores no transformativos de Dominus Exxet (pp. 084–095), con las Tablas 22 (Infinium: dificultades Advertir por Tipo de Movimiento 11–19+) y 23 (Summun: alcance cuerpo a cuerpo por DES 11–20), las reglas de Matrix, Umbra y Shinkyou, y las erratas oficiales CW3 p. 3 sobre Mundus y Shinkyou."
tldrSteps:
  - "Comprobar requisitos de HA/HD, Legado (Haima exige Sangre Eterna), Inhumanidad y costes de PD + CM."
  - "En Infinium: consultar Tabla 22 por Tipo de Movimiento (2 Ki por salto; +80 Advertir si rival tiene mayor AGI)."
  - "En Summun: consultar Tabla 23 por Destreza (3 m en DES 11 hasta 250 m en DES 20; 1 Ki por golpe)."
  - "Aplicar erratas CW3 p. 3: Barrera Defensiva de Mundus no consume Ki; Shinkyou se activa al superar Defensa Final al Ataque Final rival."
quickTable:
  caption: "Costes oficiales de los 15 Ars Magnus Mayores de combate (combat_arts.json)"
  headers: [Ars Magnus Mayor, PD / CM, Nota mecánica destacada]
  rows:
    - ["Ashuriam / Caos Meister", "80/80 · 80/100", "Asalto dimensional / control del caos"]
    - ["Agnitum / Magnum / Umbra", "30/30 · 30/50 · 30/50", "Ojo absoluto / liberación / arma de sombra"]
    - ["Etherial / Infinium", "40/40 · 40/40", "Ataques infinitos / salto espacial (T22)"]
    - ["Haima (req. Sangre Eterna)", "30/30", "Sombra de sangre (Legado)"]
    - ["Matrix / Raikou", "50/50 · 60/60", "División existencial (≤POD/2) / Hoja relámpago"]
    - ["Mundus / Summun", "30/50 · 30/30", "Entorno (Barrera 0 Ki CW3) / Golpe lejano (T23)"]
    - ["Rem / Samiel / Shinkyou", "40/60 · 60/60 · 60/80", "Ojos del Destino / Retribución / Pos. Espejo"]
infobox:
  tipo: Estilos sobrenaturales épicos
  subsistema: Ki (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "084–095"
    section: "Capítulo VII: Ars Magnus Mayores (Tablas 22 y 23)"
  terminosClave: [Infinium, Tabla 22, Summun, Tabla 23, Matrix, Mundus, Shinkyou, Umbra, Haima]
authorFaqs:
  - id: faq-ammay-mundus-shinkyo
    question: "¿Qué erratas oficiales afectan a Mundus y Shinkyou en Dominus Exxet?"
    summary: "CW3 p. 3 precisa que la Barrera Defensiva de Mundus no consume Ki, y que Shinkyou (Posición Espejo) ejecuta su devolución cuando tu Defensa Final supera al Ataque Final rival (no depende de igualarlo)."
    sourceRef: "Complemento Web Vol. 3, p. 3 (Dominus Exxet pp. 89, 91)"
    sourceType: complemento
    impact: errata
references:
  - book: Dominus Exxet
    pages: "084–095"
    section: "Ars Magnus Mayores y Tablas 22–23"
  - book: Complemento Web Vol. 3
    pages: "3"
status: revisado
lot: R9A
---

## Tablas 22 (Infinium) y 23 (Summun)

| Mov. (`T22 Infinium`) | Espalda (`Adv.`) | Flanco (`Adv.`) | DES (`T23 Summun`) | Alcance CaC |
| :---: | :---: | :---: | :---: | :---: |
| `11` | Fácil (`40`) | Media (`80`) | `11` / `12` | `3 m` / `5 m` |
| `12` | Media (`80`) | Difícil (`120`) | `13` / `14` | `8 m` / `10 m` |
| `13` | Difícil (`120`) | Muy Difícil (`140`) | `15` / `16` | `15 m` / `25 m` |
| `14` | Muy Difícil (`140`) | Absurdo (`180`) | `17` / `18` | `50 m` / `100 m` |
| `15` / `16` | Abs. / Casi Imp. | Casi Imp. / Imp. | `19` | `150 m` |
| `17` / `18` / `19+` | Imp. / Inh. / Zen | Inh. / Zen / Auto. | `20` | `250 m` |

## Claves rápidas de Matrix, Shinkyou y Umbra

- **Matrix (`50 PD / 50 CM`):** acción completa para dividirse en hasta `ceil(POD / 2)` cuerpos reales (máx. `100 m` entre sí; `5 Ki` activar + `1 Ki/5 asaltos` por cuerpo). Divide equitativamente `PV`, `Ki`, `Zeón` y `CV` libres, y resta **`-10` a Toda Acción por cada cuerpo existente**. El daño recibido por copias muertas cuenta como **Sacrificio** al recomponerse (`1 h` de espera).
- **Shinkyou (`60 PD / 80 CM`, req. `HD 250+, PER 10+`):** `10 Ki`, `5` asaltos inmóvil sin acciones activas (`5` de descanso después). Anula penalizadores por ataques adicionales, da **`+50` HP/HE** cuerpo a cuerpo y devuelve automáticamente cualquier ataque defendido.
- **Umbra (`30 PD / 50 CM`, req. `HA 150+, Inhumanidad`):** arma de sombra (`1 Ki / 5 asaltos`, daño `Presencia + bono POD`, `FIL`/`CON`/`PEN` a voluntad, irrompible, escudo vs proyectiles, `+30` *Ocultarse/Sigilo*, `±10 HA/HP` y `±20` daño según oscuridad/luz extrema).
- **Samiel (`60 PD / 60 CM`):** acumula PV perdidos contra cada agresor durante `10 min` para gastarlos en bonos (tope **`+150`** por acción; no apto para *Acumulación de Daño*).

:::author-faq{id="faq-ammay-mundus-shinkyo"}:::
:::catalog{type="ars-magnus" filter="mayores" title="Ars Magnus Mayores en vivo (combat_arts.json)" limit="25"}:::

Ver también [[ars-magnus|Ars Magnus (hub)]] y [[ars-magnus-transformaciones|Transformaciones Ars Magnus]].
