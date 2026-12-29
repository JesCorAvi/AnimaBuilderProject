---
slug: pifias-y-tiradas-abiertas
title: Pifias y Tiradas Abiertas
aliases: [Pifia, Tirada Abierta, Maestría, Fumble, Pifia en turno, Pifia en defensa, Pifia en ataque, Control de característica]
namespace: reglas
category: combate
bookTheme: core
priority: 94
tldr: Al lanzar 1d100, un 90+ concede Tirada Abierta (umbral +1 por cada repetición; 100 siempre es abierto), mientras que 1, 2 o 3 es Pifia (solo 1–2 con Maestría > 200). En combate, la pifia de ataque falla y abre contraataque, la de defensa resta el Nivel de Pifia a la HD y la de turno obliga a actuar último con penalizador -75/-100/-125.
tldrSteps:
  - "En 90+: volver a tirar 1d100 y sumar (siguiente umbral 91, 92, 93...; 100 siempre repite)."
  - "En 1–3 (o 1–2 con Maestría > 200): fallo automático."
  - "En ataque o defensa: tirar 1d100 sin abierta para el Nivel de Pifia (> 80 añade complicaciones del DJ)."
  - "En iniciativa: actuar último y restar -125 (01), -100 (02) o -75 (03) para comprobar Sorpresa rival."
quickTable:
  caption: Pifias de combate y penalizador en turno (Tabla 52)
  headers: [Situación, Resultado inmediato, Extra / Nota]
  rows:
    - ["Ataque (1–3)", "Falla y pierde resto de acciones activas", "Rival suma Nivel de Pifia en contra"]
    - ["Defensa (1–3)", "Resta Nivel de Pifia (1d100) a su HD", "> 80: tropieza, pierde arma, etc."]
    - ["Turno: 01", "Actúa último", "-125 al turno (para Sorpresa)"]
    - ["Turno: 02", "Actúa último", "-100 al turno (para Sorpresa)"]
    - ["Turno: 03", "Actúa último", "-75 al turno (para Sorpresa)"]
infobox:
  tipo: Mecánica de dados
  subsistema: Core / Combate
  libroPrincipal:
    book: Core Exxet
    pages: "7–8, 96–97"
    section: "La Tirada Abierta, La Pifia y Tabla 52"
  terminosClave: [Tirada Abierta, Pifia, Maestría, Nivel de Pifia, d100]
  formulasRapidas:
    - etiqueta: Secuencia abierta
      formula: "90+ → 91+ → 92+ → 93+ ... (100 siempre abierto)"
    - etiqueta: Rango de pifia
      formula: "1–3 estándar  |  1–2 con Maestría (habilidad > 200)"
authorFaqs:
  - id: faq-pifia-errata-rangos
    question: "¿Cuáles son los rangos correctos de Nivel de Pifia en habilidades secundarias?"
    summary: "La fe de erratas oficial del Core Exxet (p. 46) corrige los tramos de Nivel de Pifia de habilidades a 1–50, 51–100 y +101."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata p. 46)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "7–8"
    section: "La Tirada Abierta, La Pifia, Maestría y Tabla 1"
  - book: Core Exxet
    pages: "96–97"
    section: "Las Tiradas Abiertas y las Pifias en combate (Tabla 52)"
  - book: Complemento Web Vol. 2
    pages: "1"
    section: "Errata La Pifia"
status: revisado
lot: A
---

## Tirada Abierta (90+)

En cualquier control de `1d100` (salvo **Resistencias**, cálculo del **Nivel de Pifia** y cálculo del **Nivel de Crítico**), sacar `90` o más permite volver a lanzar y sumar el nuevo resultado. Cada abierta consecutiva exige **un punto más**:

- **1.ª abierta:** `90–100`
- **2.ª abierta:** `91–100`
- **3.ª abierta:** `92–100`
- Un **`100` natural** siempre vuelve a ser abierto sin importar el encadenamiento.

En los controles de **Resistencia** (`RF`, `RM`, `RP`, `RE`, `RV`) **no** hay Tirada Abierta, pero un `100` natural supera el control automáticamente y tener `+20` sobre la dificultad evita tirar.

## Maestría (> 200)

Al alcanzar una habilidad final superior a `200`, el personaje obtiene **Maestría** en esa pericia: su rango de pifia se reduce en un grado (un **`3` deja de ser pifia**; solo `1` y `2` pifian). También reduce penalizadores en [[combate-a-distancia|defensa contra proyectiles]] y evita el control de rotura en parada desarmada.

## Pifias en combate

Al obtener `1`, `2` o `3` (`1–2` con Maestría), se produce un fallo automático:

- **Pifia en ataque:** el golpe falla de inmediato y el personaje **pierde toda acción activa restante** ese asalto. Si está trabado cuerpo a cuerpo, concede una oportunidad de contraataque al rival, que **suma el Nivel de Pifia** (`1d100` sin abierta) a su ataque de respuesta. Un Nivel de Pifia superior a `80` añade complicaciones decididas por el DJ (perder el arma, herir a un aliado…).
- **Pifia en defensa:** se tira el Nivel de Pifia (`1d100` sin abierta) y se **resta directamente de la HD** frente a ese ataque. Con Nivel `> 80` pueden añadirse contratiempos (tropezar, desarme).
- **Pifia en [[iniciativa|turno / iniciativa]]:** no se tira Nivel de Pifia. El personaje actúa automáticamente **en último lugar** y resta **`-125` (`01`)**, **`-100` (`02`)** o **`-75` (`03`)** a su resultado para comprobar si otros obtienen **Sorpresa** (`≥ 150` de diferencia).

:::author-faq{id="faq-pifia-errata-rangos"}:::

## Controles de característica (1d10)

Para maniobras como [[presa|Presa]], **Derribo** o **Desarmar** se utiliza `1d10 + característica` (dificultad por defecto `10+`; *Tabla 1*: Simple `6+`, Normal `10+`, Complejo `15+`, Extremo `20+`). Ver también [[habilidades-secundarias-y-dificultades|Habilidades Secundarias y Dificultades]] y [[caracteristicas-y-resistencias|Características y Resistencias]].

- **Desigualdad `> 4`:** en controles enfrentados, cada punto por encima de `4` de diferencia entre las características base **vale doble** (ej. `FUE 5` vs `FUE 11` → diferencia `6`, el `11` cuenta como `13`).
- **Regla del 10 (y eliminación de la regla del 1):** sacar `10` suma **`+12`** en lugar de `+10`. Según la fe de erratas oficial (*Complemento Web Vol. 3*, pp. 2 y 4), en *Core Exxet* **la regla del 1 quedó eliminada** (ver [[tiradas-regla-del-10-y-maestria|Tiradas, Regla del 10 y Maestría]]).

Para fallos sobrenaturales específicos, consulta la pifia en [[lanzamiento-y-proyeccion-magica|Lanzamiento y Proyección Mágica]] y el fracaso gradual en [[convocacion-y-pactos|Convocación, Invocaciones y Pactos]].
