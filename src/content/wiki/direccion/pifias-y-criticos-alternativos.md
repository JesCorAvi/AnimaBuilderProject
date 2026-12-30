---
slug: pifias-y-criticos-alternativos
title: Tabla de Combate, Pifias y Críticos Alternativos
aliases: [Tabla de combate alternativa, Críticos alternativos, Hemorragias críticos, Core p 335 tabla combate, Pifias alternativas]
namespace: reglas
category: direccion
bookTheme: core
priority: 79
tldr: "Core Exxet (pp. 334–335) publica La Tabla de Combate opcional (TA 0–10, de -301/+150C a +400/400 %), más mortal y precisa que la fórmula algebraica. Un resultado negativo otorga bono de contraataque (+C) y una casilla positiva en blanco equivale a impacto absorbido por la armadura. Compilación de los Foros (p. 35) aclara que las hemorragias de crítico solo aplican si el tipo de ataque resulta lógico (y sí en críticos automáticos)."
tldrSteps:
  - "Cruzar el Resultado del Asalto con la columna de TA (0–10) del tipo de ataque (Filo, Contundente, Penetrante...)."
  - "Interpretar las tres salidas: porcentaje = daño causado; casilla positiva en blanco = golpe anulado por la armadura (absorción); cifra negativa con C = contraataque con ese bono."
  - "Aplicar hemorragia en críticos solo cuando el tipo de daño tenga lógica física (FIL/PEN frente a CON/CAL/FRI/ELE)."
quickTable:
  caption: "Bandas clave de La Tabla de Combate opcional (Core Exxet p. 335)"
  headers: [Resultado, TA 0, TA 1, TA 2, TA 3, TA 4, TA 6, TA 8, TA 10]
  rows:
    - ["-301", "+150 C", "+150 C", "+150 C", "+150 C", "+150 C", "+150 C", "+150 C", "+150 C"]
    - ["-201 a -210", "+100 C", "+100 C", "+100 C", "+100 C", "+100 C", "+100 C", "+100 C", "+100 C"]
    - ["-101 a -110", "+50 C", "+50 C", "+50 C", "+50 C", "+50 C", "+50 C", "+50 C", "+50 C"]
    - ["-1 a -10", "C", "C", "C", "C", "C", "C", "C", "C"]
    - ["1 a 29", "—", "—", "—", "—", "—", "—", "—", "—"]
    - ["30 a 39", "10 %", "10 %", "10 %", "—", "—", "—", "—", "—"]
    - ["40 a 49", "30 %", "20 %", "20 %", "10 %", "—", "—", "—", "—"]
    - ["50 a 59", "50 %", "40 %", "30 %", "20 %", "10 %", "—", "—", "—"]
    - ["60 a 69", "60 %", "50 %", "40 %", "30 %", "20 %", "—", "—", "—"]
    - ["100 a 109", "100 %", "90 %", "80 %", "70 %", "60 %", "40 %", "20 %", "—"]
    - ["110 a 119", "110 %", "100 %", "90 %", "80 %", "70 %", "50 %", "30 %", "10 %"]
    - ["200 a 209", "200 %", "190 %", "180 %", "170 %", "160 %", "140 %", "120 %", "100 %"]
    - ["+400", "400 %", "390 %", "380 %", "370 %", "360 %", "340 %", "320 %", "300 %"]
infobox:
  tipo: Regla opcional de combate
  subsistema: Dirección / Combate (Core)
  libroPrincipal:
    book: Core Exxet
    pages: "334–335"
    section: "Apéndice I: La Tabla de Combate"
  terminosClave: [Tabla de Combate, TA 0–10, Hemorragias, Crítico automático, Contraataque, Absorción]
authorFaqs:
  - id: faq-pca-hemorragias
    question: "¿Todos los críticos producen hemorragias aunque sean contundentes o elementales?"
    summary: "Compilación de los Foros (p. 35) aclara que solo cuando el ataque tiene lógica para causarlas (no en ataques puramente energéticos o elementales que cauterizan/congelan). Los efectos de crítico automático sí producen hemorragia si corresponde por lógica."
    sourceRef: "Compilación de los Foros, p. 35"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "334–335"
  - book: Compilación de los Foros
    pages: "35"
status: revisado
lot: R12C
---

## Lectura exacta de La Tabla de Combate (Core pp. 334–335)

Esta variante opcional reemplaza la fórmula algebraica de absorción por una matriz de intervalos de `10` puntos frente a `TA 0–10` (*más mortal y precisa*):

- **Porcentaje numérico:** el ataque penetra y aplica ese porcentaje sobre el daño base del arma. Desde **`60+`**, el patrón es diagonal exacto: **`(Decena inferior del Resultado − 10 × TA) %`** (ej. `140–149` contra `TA 6` = `80 %`; columnas impares `TA 5, 7, 9` interpolan linealmente entre sus pares adyacentes).
- **Casilla positiva en blanco (`—`):** el golpe supera la guardia pero queda frenado por ropa o armadura (**equivale a Absorción**). Entre `1` y `29` toda la fila está en blanco; en `30–39` solo `TA 0–2` infligen `10 %`; en `40–49`, `TA 0` causa `30 %`, `TA 1–2` causan `20 %` y `TA 3` causa `10 %`.
- **Resultado negativo con `C`:** fallo ofensivo que habilita **contraataque** con el bono mostrado (`+5 C` en `-11..-20`, `+5` por cada decena adicional hasta **`+150 C`** en `-301` o menos).

## Críticos, hemorragias y pifias narrativas

- **Hemorragias lógicas:** no todo crítico sangra automáticamente. El DJ solo activa pérdida de sangre cuando el tipo de arma/ataque lo justifica (por ejemplo, `FIL`/`PEN` frente a `CAL`, `FRI` o `ELE`).
- **Alternativas narrativas en mesa:** cuando se busque ritmo cinematográfico (especialmente con [[combate-dramatico|Combate Dramático]]), pueden sustituirse penalizadores menores por desarmes, pérdida de equilibrio o daños de equipo coherentes con el nivel de pifia (`1–50 / 51–100 / +101`).

:::author-faq{id="faq-pca-hemorragias"}:::

Para la versión estándar algebraica y la errata de *CW1*, consulta [[regla-del-cero-y-tabla-de-combate|Regla del Cero y Tabla de Combate]], [[criticos-y-localizaciones|Críticos y Localizaciones]] y [[pifias-y-tiradas-abiertas|Pifias y Tiradas Abiertas]].
