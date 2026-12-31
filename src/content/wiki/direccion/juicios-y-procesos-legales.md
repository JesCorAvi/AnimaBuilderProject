---
slug: juicios-y-procesos-legales
title: Juicios y Procesos Legales (Tablas 40–41)
aliases: [Juicios, Procesos legales, Tabla 40 Juicios, Tabla 41 Veredicto, Absuelto, Pena máxima, Ley y Persuasión]
namespace: reglas
category: direccion
bookTheme: core
priority: 84
tldr: "Gaïa Vol. I (p. 294, Tablas 40–41) resuelve juicios en estados con estructura judicial mediante un control enfrentado entre acusado/abogado y acusación usando (Persuasión + Ley) / 2 más los 11 modificadores oficiales de Tabla 40 (+20..-120/+120). El margen final determina el veredicto en Tabla 41: Absuelto (≥0), Pena mínima (-1..-20), normal (-21..-80) o máxima (≤-81)."
tldrSteps:
  - "Verificar que el país posea sistema judicial real (no aplica en Salazar ni Haufman, donde priman tradición o fuerza bruta)."
  - "Recopilar pruebas, testigos e interpretación previa para fijar los modificadores aplicables de la Tabla 40."
  - "Resolver control enfrentado con (Persuasión + Ley) / 2 + modificadores (en procesos largos, sumar los márgenes de varias tiradas)."
  - "Leer el margen a favor o en contra del acusado en la Tabla 41 para dictar sentencia."
quickTable:
  caption: "Tablas 40 y 41: Modificadores y Veredicto (Gaïa Vol. I p. 294)"
  headers: [Situación (T40), Mod., Margen acusado (T41), Veredicto]
  rows:
    - ["Opinión pública a favor / contra", "+20 / -40", "+0 o más", "Absuelto"]
    - ["Testigo clave / Multitud testigos", "±60 / ±30", "-1 a -20", "Pena mínima"]
    - ["Chivo expiatorio / Crimen horrible", "-20 / -20", "-21 a -80", "Pena normal"]
    - ["Posición social inferior / superior", "-50 / +50", "-81 o menos", "Pena máxima"]
    - ["Indicios / Pruebas menores / aplast.", "±20 / ±60 / ±120", "Base", "(Persuasión + Ley) / 2"]
infobox:
  tipo: Regla opcional social
  subsistema: Dirección / Ley (Gaïa I)
  libroPrincipal:
    book: Gaïa Vol. I
    pages: "294"
    section: "Juicios y Procesos Legales (Tablas 40–41)"
  terminosClave: [Juicios, Tabla 40, Tabla 41, Ley, Persuasión, Veredicto, Chivo expiatorio]
  formulasRapidas:
    - etiqueta: Habilidad base de juicio
      formula: "(Persuasión + Ley) / 2"
references:
  - book: Gaïa Vol. I
    pages: "294"
    section: "Juicios y Procesos Legales (Tablas 40–41)"
status: revisado
lot: R12C
---

## Ámbito de aplicación y tirada base

Estas reglas solo se emplean en principados y naciones con una **estructura judicial establecida**. En territorios como **Salazar** o **Haufman**, donde las disputas se zanjan por tradición tribal o fuerza bruta, no existe proceso formal. Los reinos influidos por el *[[el-imperio-de-abel-y-la-iglesia|Sacro Santo Imperio]]* comparten base legal, mientras que fuera de su órbita el DJ puede penalizar **Ley**.

- **Partes enfrentadas:** el **defensor** (el propio acusado o su representante legal) contra la **acusación**. Ambas partes efectúan una tirada enfrentada con **`(Persuasión + Ley) / 2`** (ej. *Persuasión* `80` y *Ley* `40` → base **`60`**).
- **No sustituir la investigación por dados:** antes del juicio, la aventura debe centrarse en encontrar pruebas, testigos y coartadas que activen o neutralicen los modificadores de la **Tabla 40**.
- **Juicios largos y complejos:** realiza **varias tiradas enfrentadas** (una por sesión o fase probatoria); cada resultado refleja la evolución pública del proceso y la **suma acumulada de los márgenes parciales** decide el veredicto final.
- **Factores externos del juez:** si el magistrado siente animadversión o existe soborno o presión oculta, el DJ añade el modificador discrecional que estime apropiado.

## Tabla 40: Definiciones oficiales de los 11 modificadores

| Situación | Modificador | Criterio exacto de aplicación |
| --- | --- | --- |
| Opinión pública a favor | `+20` | Solo al **defensor** y solo en juicios de gran trascendencia social en los que la calle simpatiza con el acusado |
| Opinión pública en contra | `-40` | Solo contra el **defensor** y solo en juicios de interés público donde la población desea verlo condenado |
| Testigo clave | `+60 / -60` | Para la parte con un testigo que presenció los hechos con claridad y carece de interés aparente |
| Multitud de testigos | `+30 / -30` | Gran número de testigos menores que inclinan el relato a favor o en contra |
| Chivo expiatorio | `-20` | La sociedad exige un culpable y a las autoridades les importa poco la inocencia real |
| Crimen horrible | `-20` | Delito especialmente grave para la moral del país (asesinato ritual, brujería en estado eclesiástico) |
| Posición social inferior | `-50` | Acusado de clase baja enfrentado a nobleza o Iglesia |
| Posición social superior | `+50` | Acusado de clase alta enfrentado a alguien de clase baja |
| Indicios dudosos | `+20 / -20` | Pistas circunstanciales a favor o en contra, nada concluyente |
| Pruebas menores | `+60 / -60` | Evidencias claras que señalan culpabilidad o inocencia |
| Pruebas aplastantes | `+120 / -120` | Evidencias innegables (ej. hallado junto al cadáver con arma ensangrentada gritando su autoría) |

## Tabla 41: Resolución del veredicto

| Margen del acusado | Veredicto | Consecuencia |
| --- | --- | --- |
| `+0` o superior | **Absuelto** | Declarado inocente de los cargos |
| `-1` a `-20` | **Pena mínima** | Condenado, pero con atenuantes que fijan la sanción más leve posible |
| `-21` a `-80` | **Pena normal** | Condena ordinaria prevista por la ley para ese delito |
| `-81` o menos | **Pena máxima** | Condenado sin duda alguna a la pena más severa contemplada |

Consulta [[trasfondo-ventajas-y-desventajas-gaia|Trasfondo y Nuevas Secundarias]], [[fama-y-reconocimiento|Fama y Reconocimiento]] y [[reglas-de-religiones-y-ordenes-gaia|Reglas de Religiones y Órdenes]].
