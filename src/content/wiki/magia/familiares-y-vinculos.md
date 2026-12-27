---
slug: familiares-y-vinculos
title: Familiares y Vínculos
aliases: [Familiar, Familiares, Lazo de unión, Estancar familiar, Muerte del familiar, Daño compartido]
namespace: reglas
category: magia
bookTheme: arcana
priority: 93
tldr: "Un familiar es un Ser Entre Mundos o Espíritu ligado indisolublemente al alma de su señor: exige Presencia base similar (diferencia máx. 5 / 1 nivel), Atar como si tuviera +2 niveles y pagar ×10 Zeón. Cuesta ½ del mantenimiento diario de atadura de forma automática, sube de nivel con su amo (+100 PD) y permite lanzar conjuros a través de él (ACT / 2), pero transmite daño y muerte por shock de RF."
tldrSteps:
  - "Comprobar que la criatura es Ser Entre Mundos o Espíritu (no Nephilim), acepta el vínculo y tiene Presencia a ±5 del señor."
  - "Superar un control de Atar con dificultad de Nivel + 2 y gastar 10 × el coste de Zeón de atadura."
  - "Pagar automáticamente cada día ½ del mantenimiento de atadura (descontado de la regeneración zeónica)."
  - "En combate, tirar RF ante heridas del compañero (2 × daño) o ante muerte (Ruptura: -10/día y -1 POD tras 1 semana sin pagar)."
quickTable:
  caption: Parámetros clave del lazo de Familiar (Core Exxet pp. 198–199)
  headers: [Regla, Valor oficial, Nota]
  rows:
    - ["Diferencia de Presencia", "Máximo 5 (1 nivel)", "Salvo si luego se estanca"]
    - ["Ritual de creación", "Atar a Nv + 2 | Zeón ×10", "Consigue evolución ligada"]
    - ["Mantenimiento diario", "½ del coste de Atar diario", "Obligatorio (sin opción)"]
    - ["Conjuros a través de él", "Permitido con ACT / 2", "Comparte sentidos"]
    - ["Herida en familiar/amo", "RF vs 2 × daño (1/10 si Acum.)", "Fallo: -20 (rec. 5/h); -50: inconsc."]
    - ["Muerte del compañero", "-20 inmediato + RF vs herida letal", "Fallo >60: muere también"]
infobox:
  tipo: Vínculo sobrenatural
  subsistema: Convocatoria
  libroPrincipal:
    book: Core Exxet
    pages: "198–199"
    section: "Familiares"
  terminosClave: [Familiar, Lazo de unión, Estancar, Regeneración Zeónica]
  formulasRapidas:
    - etiqueta: Coste creación (Atar)
      formula: "Dif(Nivel + 2)  |  Zeón_atar(Nivel + 2) * 10"
    - etiqueta: Mantenimiento diario
      formula: "Zeón_atar(Nivel actual) / 2"
authorFaqs:
  - id: faq-fam-nephilim
    question: "¿Es posible tener un Nephilim como familiar?"
    summary: "No. Los Nephilim son seres naturales, no Seres Entre Mundos ni Espíritus, por lo que no pueden convertirse en familiares."
    sourceRef: "El Círculo de Bardos, 28/12/2005"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "198–199"
    section: "Familiares"
  - book: Arcana Exxet
    pages: "089–090"
    section: "Las Sheele como Familiar"
  - book: El Círculo de Bardos
    pages: "28/12/2005"
status: revisado
lot: C
---

## Creación y mantenimiento del vínculo

Solo **Seres Entre Mundos** y **Espíritus** pueden convertirse en familiares (un convocador puede vincular a terceros si ambos aceptan; dominar a una criatura permite forzar su consentimiento).

- **Requisito espiritual:** la diferencia entre las **Presencias base** de amo y criatura no puede superar **5 puntos** (1 nivel).
- **Ritual:** control de **Atar** como si la criatura fuese **2 niveles superior** (`Dif` y `Zeón ×10`). En el caso de una [[sheele-y-espiritus|Sheele]], la dificultad suma **`+3`** niveles (o **`+4`** para un tercero), sin aumentar el Zeón.
- **Mantenimiento obligatorio:** cada día consume automáticamente **½** del coste diario de atadura de su nivel actual, descontado de la regeneración zeónica. Un familiar no regenera Zeón propio, pero puede alimentarse de parte de la regeneración de su señor si este lo autoriza.

:::author-faq{id="faq-fam-nephilim"}:::

## Poderes, daño compartido y ruptura

- **Evolución conjunta:** cada vez que el amo sube de nivel, el familiar gana un nivel (**+100 PD** para habilidades/poderes). Si el amo no puede asumir el coste diario, puede **estancarlo** (no sube hasta el siguiente nivel del amo).
- **Sentidos y magia:** el señor siempre conoce su ubicación, percibe a través de él y puede lanzar conjuros desde la posición del familiar reduciendo su **ACT a la mitad**.
- **Daño compartido (en ambos sentidos):** por cada herida sufrida, el otro tira **RF** contra **`2 × daño`** (o `daño / 10` si la víctima usa [[acumulacion-de-dano|Acumulación de Daño]]). Fallar impone **`-20` a Toda Acción** (recupera `5/hora`); fallar por **`> 50`** deja **inconsciente**. Si uno muere, el otro recibe **`-20`** automático y debe pasar **RF** contra la herida letal (fallo `> 0`: inconsciente; fallo **`> 60`**: **muere también**).
- **Ruptura del lazo:** no puede deshacerse voluntariamente. Si no puedes pagar el Zeón diario, ambos sufren **`-10` acumulativo/día**; tras **1 semana** el vínculo se rompe y el amo pierde **1 punto de POD** permanentemente.

Ver también [[convocacion-y-pactos|Convocación, Invocaciones y Pactos]], [[sheele-y-espiritus|Sheele y Espíritus]] y [[caracteristicas-y-resistencias|Características y Resistencias]].
