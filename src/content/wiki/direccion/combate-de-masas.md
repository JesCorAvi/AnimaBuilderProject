---
slug: combate-de-masas
title: Combate de Masas
aliases: [Combate de masas, Masas de enemigos, Enjambre, Batallón, Ejércitos Anima, Tabla 1 bono masa, Tabla 2 multiplicador daño masa]
namespace: reglas
category: direccion
bookTheme: dominus
priority: 91
tldr: "El Combate de Masas (LQC pp. 181–183) agrupa ejércitos o hordas como una sola entidad con Acumulación de Daño e inmunidad a críticos: suma PV redondeados abajo a 50 (10/25 sobre 100 miembros), aplica Tabla 1 (+30..+150 a HA) y Tabla 2 (×2..×25 daño de ataques en área), +50 % daño físico y ×2 sobrenatural, y defensas fijas sin tirada."
tldrSteps:
  - "Agrupar enemigos similares (Δ HA/HD ≤ 50; líderes aparte; máx. 10.000 por masa) sumando sus PV (redondeo abajo a 50)."
  - "Dividir el tamaño de la masa entre los objetivos que ataca para hallar su bono HA en la Tabla 1 (½ si está Desorganizada)."
  - "Fijar Defensa Final = media sin dado, TA media e Iniciativa media; los críticos nunca afectan a la masa."
  - "Resolver ataques en área multiplicando el daño base según Tabla 2 y Resistencias según el margen ±40."
quickTable:
  caption: "Tablas 1 y 2 de Combate de Masas (LQC pp. 181–182)"
  headers: [Enemigos (T1), Bono HA, Enemigos alcanzados (T2), Mult. Daño]
  rows:
    - ["3+ / 5+", "+30 / +50", "2–3 / 3–4", "×2 / ×3"]
    - ["10+ / 15+", "+70 / +90", "5–9 / 10–24", "×4 / ×5"]
    - ["25+ / 50+", "+110 / +130", "25–100 / 100+", "×10 / ×15"]
    - ["100+", "+150", "1.000+", "×25"]
infobox:
  tipo: Regla opcional de combate
  subsistema: Dirección / Combate (LQC)
  libroPrincipal:
    book: Los que Caminaron con Nosotros
    pages: "181–183"
    section: "Capítulo IV: Combate de Masas (Tablas 1–2)"
  terminosClave: [Masa de enemigos, Tabla 1, Tabla 2, Acumulación, Minimizar Daños, No Matar]
  formulasRapidas:
    - etiqueta: PV de masa (sin Acumulación)
      formula: "sum(floor50(PV)) [miembros >100: +10 PV si <250, +25 si ≥250]"
    - etiqueta: PV de masa (con Acumulación)
      formula: "floor100(PV) + (n-1)*floor100(PV)/2 [>50: +100 si <1000, +250 si ≥1000]"
references:
  - book: Los que Caminaron con Nosotros
    pages: "181–183"
    section: "Combate de Masas (Tablas 1–2)"
status: revisado
lot: R12A
---

## Construcción de una masa de enemigos (LQC, p. 181)

En lugar de gestionar decenas o miles de enemigos uno a uno, el grupo actúa como una **única entidad con Acumulación de Daño** e inmunidad total a críticos (conviene que la diferencia entre ataque o defensa de sus miembros sea **`≤ 50`** y separar a los líderes como individuos independientes; máximo **`10.000`** por masa, dividiendo ejércitos mayores en batallones):

- **PV sin Acumulación:** suma los `PV` de cada miembro **redondeados a la baja en grupos de `50`** (`130 → 100`, `190 → 150`). A partir del miembro `101`, cada adicional suma solo **`10 PV`** (si tiene `<250 PV`) o **`25 PV`** (si tiene `≥250 PV`). *Ejemplos oficiales:* `10` soldados de `140 PV` = **`1.000 PV`**; `25` pretorianos de `210 PV` = **`5.000 PV`**; `1.200` soldados de `120 PV` = **`21.000 PV`** (`10.000` por los `100` primeros + `11.000` por los `1.100` extra).
- **PV con Acumulación:** toma la media redondeada a la baja en grupos de **`100`** para el primero y suma la **mitad** por cada adicional (a partir de `51` miembros, solo `+100 PV` si `<1.000` o `+250 PV` si `≥1.000`). *Ejemplo:* `10` cadáveres animados (`345 PV`) = **`1.650 PV`** (`300 + 9 × 150`).
- **Habilidad Ofensiva (*Tabla 1*):** media del ataque base más el bono por número de integrantes. Si la masa ataca a varios PJ, **ataca a todos sin penalizador**, dividiendo su número entre los objetivos para calcular el bono de *Tabla 1* (*ej.:* `20` guardias contra `4` PJ dan `5` por PJ → **`+50`**, no `+90`; `500` soldados contra `4` PJ siguen dando **`+150`**). Puede usar maniobras (*Presa*, *Engatillar*), nunca ataques adicionales contra un solo blanco (salvo varios ataques naturales).
- **Daño, Defensa, TA e [[iniciativa|Iniciativa]]:** `+50 %` al daño base físico medio (`50 → 75`) y **`×2`** al daño de conjuros/poderes sobrenaturales (`60 → 120`); elige el tipo de ataque más ventajoso. La **Defensa Final** es la media **sin tirar dado** (sin penalizador por ataques múltiples, pero manteniendo limitaciones como no parar `ENE`). `TA` e `Iniciativa` = media.

## Bajas, ataques en área y Resistencias (pp. 182–183)

- **Pérdida de efectivos:** al bajar PV, la masa pierde integrantes y reduce su bono de *Tabla 1* (*ej.:* `15` drones = `1.500 PV`; al caer a `900 PV` han caído `6`). **Inmune a críticos.**
- **Ataques en área (*Tabla 2*):** armas *Pequeñas* barren `2–3` blancos, *Medianas* `3–4`, *Grandes* `~5`; poderes en área sin formación cerrada cubren `5–10` objetivos por cada `10 m` de radio. *Ejemplos:* arma `60` golpeando a `5` = **`240` (`×4`)**; *Bola de Fuego* `50` alcanzando `15` = **`250` (`×5`)**. Nunca excede el multiplicador de los enemigos reales restantes.
- **Resistencias en área** (efectos de un solo blanco no afectan a una masa; se tira la **Resistencia media**):
  - **Supera por `> +40`:** la masa no sufre secuelas apreciables.
  - **Supera por `1 a 40`:** mitad de penalizadores (redondeo **abajo**) en el área, o **`⅓`** de bajas (*ej.:* `20` enemigos → `7` caen).
  - **Falla por `1 a 40`:** mitad de penalizadores (redondeo **arriba**) en el área, o **`⅔`** de bajas (*ej.:* *Perdición* `-40` fallada por `10` → `-20`).
  - **Falla por `> 40`:** efecto pleno sobre todos los objetivos del área.

## Poderes, maniobras y masas enfrentadas (p. 183)

- **Múltiples ataques y poderes:** cada ataque natural aplica *Tabla 1* (*ej.:* `10` blatoddeas hacen Fauces y Cuchillas a **`+70`** cada uno). Conjuros/técnicas ofensivas suman *Tabla 1* a `HA/PM/PP`; si exigen **Resistencia**, suben **`+20`** (`≤10` enemigos) o **`+50`** (`>10`), gastando la reserva media de Ki/Zeón/CV.
- **Maniobras exclusivas:** *Minimizar Daños* (**`-20 HA`**, casi sin muertes) y *No Matar* (**`-50 HA`**, solo inconscientes o heridos leves).
- **Desorganización:** masas caóticas o inexpertas reducen a la **mitad** el bono de *Tabla 1*.
- **Masas contra Masas:** ambas atacan en paralelo; ventaja táctica, terreno o armamento concede **`+10 a +100` a `HA`** al bando favorecido. Combina bien con [[combate-dramatico|Combate Dramático]]. Ver [[acumulacion-de-dano|Acumulación de Daño]].
