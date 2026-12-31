---
slug: criticos-y-localizaciones
title: Críticos y Localizaciones
aliases: [Crítico, Herida crítica, Nivel de crítico, Localización, Ataques apuntados]
namespace: reglas
category: combate
bookTheme: core
priority: 95
tldr: Un único impacto que reste al menos el 50 % de los PV actuales (o el 10 % en cabeza/corazón) provoca un Crítico. Su nivel es daño + 1d100 sin abierta (exceso > 200 a la mitad); el objetivo tira RF contra ese nivel y el margen de fracaso determina la gravedad y posible localización.
tldrSteps:
  - Comprobar umbral (≥ 50 % de PV actuales, o ≥ 10 % si golpeó un punto vulnerable).
  - Calcular Nivel de Crítico = PV perdidos + 1d100 (sin abierta ni pifia; > 200 se reduce el exceso a la mitad).
  - El defensor realiza control de RF contra ese Nivel de Crítico (sin Tirada Abierta).
  - Si falla, aplicar penalizador y efectos de la Tabla 50 según el margen de fracaso (localizar con 1d100 si > 50).
quickTable:
  caption: Gravedad de críticos (Tabla 50)
  headers: [Fracaso RF, Localiz., Efecto principal]
  rows:
    - ["1 a 50", "No", "Penalizador = fracaso (solo dolor: -5/asalto)"]
    - ["51 a 100", "Sí", "½ dolor (-5/asalto) + ½ físico (-5/semana); cabeza = inconsciente"]
    - ["101 a 150", "Sí", "½ dolor + ½ físico; brazo/pierna inservible; cabeza/corazón = muerte; resto torso sin muerte auto."]
    - ["> 150", "Sí", "Igual + inconsciente; muere en CON minutos sin medicina MD"]
infobox:
  tipo: Daño grave
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "58, 90–91, 95–96"
    section: "Los Críticos, Tablas 45, 50 y 51"
  terminosClave: [Crítico, RF, Nivel de Crítico, Localización, Punto vulnerable, Hemorragia]
  formulasRapidas:
    - etiqueta: Umbral estándar / vulnerable
      formula: "≥ 50% PV actuales  |  ≥ 10% PV (cabeza o corazón)"
    - etiqueta: Nivel de Crítico
      formula: "PV perdidos + 1d100 (sin abierta; si >200: 200 + (x-200)/2)"
authorFaqs:
  - id: faq-crit-hemorragia
    question: "¿Todos los críticos producen siempre hemorragia?"
    summary: "Solo si el ataque resulta lógico para causarla (por ejemplo, cortes o perforaciones, no un golpe mínimo que físicamente no sangraría). En los efectos de crítico automático sí se produce."
    sourceRef: "Compilación de los Foros, p. 35 (Dominios del Ki)"
    sourceType: foros
    impact: matiza
  - id: faq-crit-presa-tipo
    question: "¿Qué tipo de crítico corresponde a las presas en las tablas oficiales?"
    summary: "La fe de erratas confirma que los críticos de presa de las tablas de armas hacen referencia a críticos Contundentes (CON)."
    sourceRef: "Complemento Web Vol. 2, p. 1 (Errata pp. 71, 72, 74)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "58"
    section: "Desangrarse"
  - book: Core Exxet
    pages: "90–91"
    section: "Ataques apuntados y Tabla 45"
  - book: Core Exxet
    pages: "95–96"
    section: "Los Críticos, Tablas 50 y 51"
  - book: Compilación de los Foros
    pages: "35"
  - book: Complemento Web Vol. 2
    pages: "1"
status: revisado
lot: A
---

## Cálculo del Nivel de Crítico y Resistencia Física

Un crítico se dispara cuando un solo impacto inflige al menos la **mitad de los PV actuales** de la víctima (al bajar los PV, el siguiente crítico se vuelve más fácil de provocar). En **puntos vulnerables** humanos (**cabeza** y **corazón**), basta con el **10 % de los PV actuales**.

:::formula{label="Nivel de crítico y control"}
Nivel base     = PV perdidos en el golpe + 1d100 (NO admite abierta ni pifia)
Nivel final    = Nivel base ≤ 200 ? Nivel base : 200 + (Nivel base - 200) / 2
Fracaso        = Nivel final - (RF + 1d100 sin abierta)
:::

- Si `RF + 1d100 ≥ Nivel final` (o sale `100` natural), el crítico queda **anulado** y solo se restan los PV normales (ver [[caracteristicas-y-resistencias|Características y Resistencias]]).
- **Acumulación de daño:** en seres con [[acumulacion-de-dano|Acumulación de Daño]], el nivel de crítico se reduce a la mitad incluso por debajo de `200`, y un fracaso superior a `50` impide actuar ese asalto.
- **Desangrarse (*Core Exxet*, p. 58):** un crítico provoca pérdida de `1 PV/minuto` (`-10` por cada `5 PV` perdidos por sangrado); se detiene con *Medicina* **Fácil**.

:::author-faq{id="faq-crit-hemorragia"}:::

## Tabla de localizaciones (1d100, Tabla 51)

No se tira localización si el ataque fue apuntado o si el fracaso de `RF` es `≤ 50`. En el tramo **`101–150`** (*Core Exxet*, p. 96), **brazo o pierna** quedan inservibles/amputados y **cabeza o corazón** matan automáticamente; las demás zonas del **torso** (*costillas, hombro, estómago, riñones y pecho*) aplican el mismo reparto **½ dolor / ½ deterioro físico** sin muerte automática (solo si el fallo supera **`150`** se suma inconsciencia y muerte en `CON` minutos sin atención médica).

| Tirada | Zona general | Detalle anatómico |
| --- | --- | --- |
| `01–50` | **Torso** | Costillas (`01–10`), Hombro (`11–20`), Estómago (`21–30`), Riñones (`31–35`), Pecho (`36–48`), **Corazón** (`49–50`) |
| `51–60` | **Brazo derecho** | Antebrazo sup. (`51–54`), Antebrazo inf. (`55–58`), Mano (`59–60`) |
| `61–70` | **Brazo izquierdo** | Antebrazo sup. (`61–64`), Antebrazo inf. (`65–68`), Mano (`69–70`) |
| `71–80` | **Pierna derecha** | Muslo (`71–74`), Pantorrilla (`75–78`), Pie (`79–80`) |
| `81–90` | **Pierna izquierda** | Muslo (`81–84`), Pantorrilla (`85–88`), Pie (`89–90`) |
| `91–00` | **Cabeza** | Punto vulnerable (inconsciencia a > 50, muerte a > 100) |

## Ataques apuntados (Tabla 45)

Apuntar a una zona concreta aplica el penalizador indicado a `HA` y usa **únicamente la TA de esa zona** (p. ej. cabeza sin yelmo = `TA 0`). Consulta la regla detallada de puntos vulnerables (`10 %` PV), ejemplos e interacción con armas *Precisas* en [[ataques-apuntados-y-puntos-vulnerables|Ataques Apuntados y Puntos Vulnerables]] y [[maniobras-de-combate|Maniobras de Combate]].

| Zona | Pen. HA | Zona | Pen. HA |
| --- | ---: | --- | ---: |
| Ojo | `-100` | Rodilla | `-40` |
| Cuello | `-80` | Mano / Muñeca | `-40` |
| Cabeza | `-60` | Hombro | `-30` |
| Corazón | `-60` | Abdomen / Brazo / Muslo | `-20` |
| Codo / Ingle | `-60` | Pantorrilla / Torso | `-10` |
| Pie | `-50` | — | — |

:::author-faq{id="faq-crit-presa-tipo"}:::
