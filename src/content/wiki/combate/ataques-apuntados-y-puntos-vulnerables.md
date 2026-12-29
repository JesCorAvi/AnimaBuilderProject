---
slug: ataques-apuntados-y-puntos-vulnerables
title: Ataques Apuntados y Puntos Vulnerables
aliases: [Ataque apuntado, Golpe apuntado, Tabla 45, Puntos vulnerables, Puntos débiles, Cabeza, Corazón, Ojo, Cuello, Inutilizar, Inconsciencia]
namespace: reglas
category: combate
bookTheme: core
priority: 92
tldr: "Los ataques apuntados (Tabla 45) aplican un penalizador a HA (-10 torso hasta -100 ojo), usan únicamente la TA de la zona impactada (p. ej. cabeza sin yelmo = TA 0) y omiten la tirada de localización en críticos. Golpear un punto vulnerable humano (cabeza o corazón) dispara un Crítico al infligir solo el 10 % de los PV actuales en vez del 50 %."
tldrSteps:
  - "Declarar la zona anatómica antes de tirar y restar el penalizador de la Tabla 45 (÷2 en cuerpo a cuerpo con armas Precisas)."
  - "Resolver Defensa y aplicar exclusivamente la TA de esa localización (yelmos solo protegen la cabeza)."
  - "Comprobar umbral de crítico: 10 % de PV actuales en puntos vulnerables (cabeza y corazón) o extremidad en Inutilizar; 50 % en el resto."
  - "Omitir la tirada de Tabla 51 si se produce crítico."
quickTable:
  caption: "Tabla 45: Penalizadores a HA en ataques apuntados (humanoides)"
  headers: [Zona, Pen. HA, Zona, Pen. HA]
  rows:
    - ["Ojo", "-100", "Mano / Muñeca", "-40"]
    - ["Cuello", "-80", "Rodilla", "-40"]
    - ["Cabeza (vulnerable)", "-60", "Hombro", "-30"]
    - ["Corazón (vulnerable)", "-60", "Abdomen / Brazo / Muslo", "-20"]
    - ["Codo / Ingle", "-60", "Pantorrilla / Torso", "-10"]
    - ["Pie", "-50", "Arma Precisa (CaC)", "Mitad del pen."]
infobox:
  tipo: Regla táctica
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "90–91, 96"
    section: "Ataques apuntados (Tabla 45), Inutilizar, Inconsciencia y Puntos vulnerables"
  terminosClave: [Tabla 45, Puntos vulnerables, Cabeza, Corazón, Arma Precisa, Inutilizar, Inconsciencia]
  formulasRapidas:
    - etiqueta: Umbral de crítico
      formula: "Normal: ≥ 50 % PV actuales  |  Punto vulnerable: ≥ 10 % PV actuales"
    - etiqueta: Ejemplo (160 PV)
      formula: "Cuerpo: 80 PV  |  Cabeza o corazón: 16 PV"
references:
  - book: Core Exxet
    pages: "90–91"
    section: "Inutilizar, Inconsciencia, Ataques apuntados y Tabla 45"
  - book: Core Exxet
    pages: "96"
    section: "Puntos vulnerables"
status: revisado
lot: R4
---

## Mecánica de los ataques apuntados

Al declarar un golpe apuntado contra una localización concreta (ver [[maniobras-de-combate|Maniobras de Combate]] y [[criticos-y-localizaciones|Críticos y Localizaciones]]):

- **Penalizador a HA (*Tabla 45*):** aplica el negativo de la tabla anterior antes de lanzar los dados. En **combate cuerpo a cuerpo**, las armas con la regla especial **Precisa** reducen este penalizador a la **mitad** (nunca en proyectiles lanzados; ver [[armas-improvisadas-y-de-asedio|Armas Improvisadas, Especiales y de Asedio]]).
- **TA exclusiva de la zona:** solo protege la pieza de equipo que cubra realmente esa región. Un tajo dirigido a la cabeza contra un caballero con armadura completa **sin yelmo** resuelve el daño contra **`TA 0`** (*Core Exxet*, p. 90). Por su parte, los yelmos protegen únicamente la cabeza (y no cuentan como capa extra de combinación en [[dano-y-armadura|Daño y Armadura]]).
- **Sin localización aleatoria:** si el impacto provoca crítico, no hace falta tirar en la *Tabla 51*.
- **Cuerpos no humanos:** para criaturas con anatomía distinta, el Director de Juego fija los penalizadores según tamaño y accesibilidad del órgano o miembro.

## Puntos vulnerables (umbral del 10 %)

En un ser humano normal, la **cabeza** y el **corazón** son **puntos vulnerables**: en lugar de exigir la pérdida de la mitad (`50 %`) de los PV actuales en un único impacto para disparar un crítico, basta con infligir el **`10 %` de los PV actuales**.

:::callout{variant="ejemplo" title="Ejemplo oficial: Krauser (160 PV)"}
Con sus `160 PV` intactos, Krauser necesita recibir `80 PV` en un único golpe al torso para sufrir un crítico. Sin embargo, si el atacante apunta a la **cabeza** (`-60 HA`), basta con superar **`16 PV`** de daño para forzar el control de `RF` contra el Nivel de Crítico (y un fracaso `> 50` deja inconsciente; `> 100` mata automáticamente).
:::

- **Criaturas sobrenaturales y animales:** pueden poseer puntos débiles diferentes o **carecer por completo de puntos vulnerables**, obligando siempre a quitarles el `50 %` de sus PV actuales.
- **Acumulación de daño:** sigue reduciendo a la mitad el Nivel de Crítico incluso al golpear puntos vulnerables (ver [[acumulacion-de-dano|Acumulación de Daño]]).

## Maniobras vinculadas: Inutilizar e Inconsciencia

- **Inutilizar (brazo o pierna):** reduce el **daño final a la mitad**, pero cuenta el daño **íntegro** para el Nivel de Crítico y trata la extremidad como un **punto vulnerable** (`10 %` PV). Inútil contra criaturas con [[acumulacion-de-dano|Acumulación de Daño]].
- **Inconsciencia (cabeza, `CON`):** exige daño Contundente (`-40` adicional si el arma usa otro tipo). Reduce el daño final a la mitad pero lo cuenta completo para el crítico; si el Nivel de Crítico supera **`50`**, la víctima queda inconsciente automáticamente. Esta maniobra **nunca produce muerte automática**, solo negativos de acción o nocaut.
