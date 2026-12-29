---
slug: limites-y-reglas-avanzadas-del-ki
title: Límites, Sellos de Invocación y Reglas Avanzadas
aliases: [Límite, Límites, Mors, Cenobus, Caelum, Agon, Custodium, Cruor, Terminus, Sellos de Invocación, Invocación por Ki, Acumulación de proyectiles, Pantalla de proyectiles, Percepción expandida, Ventajas de Dominus]
namespace: reglas
category: ki
bookTheme: dominus
priority: 95
tldr: "Dominus Exxet permite elegir un único Límite (permanente, solo seres naturales con Natura ≥10) para recuperar Ki en combate gastando CM. También introduce los Sellos de Invocación por Ki (Aire, Agua, Fuego, Metal, Tierra/Madera), las 7 ventajas exclusivas de Dominus y reglas avanzadas de combate y aprendizaje."
tldrSteps:
  - "Para Límites: comprobar Natura ≥10 (no Entre Mundos ni Espíritus), pagar CM y anotar el tope diario/por asalto."
  - "Para Sellos de Invocación: comprar Sello Menor (30 CM, 5 Ki) y opcionalmente Mayor (60 CM, 15 Ki, vale como 5 Menores)."
  - "Tirar 1d100 abierto contra 10 × (Nivel criatura − Nivel PJ), sumando +5/+25 por sello extra; si falla, consultar Tabla 25."
quickTable:
  caption: Los 7 Límites oficiales de Dominus Exxet (p. 027)
  headers: [Límite, Coste CM, Disparador, Ki recuperado y tope]
  rows:
    - ["Mors (Muerte)", "20", "Matar adversario válido", "+1 Ki / víctima (máx. 10/asalto)"]
    - ["Cenobus (Sacrificio)", "20", "Recibir daño en PV", "+1 Ki cada 5 PV (máx. 60/día)"]
    - ["Caelum (Peligro)", "15", "Bajar de ¼ de PV totales", "+30 Ki (1 vez/día)"]
    - ["Agon (Guerra)", "20", "Combate real activo", "+1 Ki/asalto (máx. 80/día)"]
    - ["Custodium (Guardián)", "10", "Ser querido herido / muerto", "+30 Ki / +40 Ki"]
    - ["Cruor (Sangre)", "10", "Sufrir un Crítico", "+10 Ki por Crítico"]
    - ["Terminus (Fin)", "10", "Pasar a PV negativos", "+30 Ki (1 vez/día)"]
infobox:
  tipo: Reglas avanzadas
  subsistema: Ki (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "008–016, 027, 106–107"
    section: "Cap. II (Combate Avanzado), Límites y Cap. VIII (Sellos)"
  terminosClave: [Límites, Sellos de Invocación, Acumulación de proyectiles, Ventajas Dominus]
  formulasRapidas:
    - etiqueta: Control Sellos Invocación
      formula: "1d100 abierto ≥ max(0, (Nv_criatura - Nv_PJ) * 10)"
    - etiqueta: Refuerzo por sello extra
      formula: "Menor: +5 (5 Ki)  |  Mayor: +25 (15 Ki)"
authorFaqs:
  - id: faq-lim-erratas-dominus
    question: "¿Qué erratas afectan a Combate Avanzado y Sellos en Dominus Exxet?"
    summary: "1) Espalda + Ceguera parcial en Acciones Físicas es -90 (p. 9). 2) En dificultades de 4.º grado, 280 es Imposible y 320 es Inhumano (p. 11). 3) El Sello de Fuego rige sobre el Verano (p. 106)."
    sourceRef: "Complemento Web Vol. 3, pp. 2–3 (Dominus Exxet pp. 9, 11, 106)"
    sourceType: complemento
    impact: errata
  - id: faq-lim-vul-dolor-ki
    question: "¿Los poderes del Ki o Elan que eliminan penalizadores suprimen por completo Vulnerable al dolor?"
    summary: "No. Nunca puedes eliminar completamente los efectos derivados de una desventaja de ese tipo."
    sourceRef: "El Círculo de Bardos, 19/06/2020 (Matthew Gaul)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-lim-ceguera-deteccion
    question: "¿Cuánto reducen los penalizadores por ceguera las detecciones sobrenaturales?"
    summary: "Los reducen, aunque si no ves físicamente el entorno sigues aplicando un penalizador menor a criterio del DJ."
    sourceRef: "Compilación de los Foros, p. 35 (Dominios del Ki)"
    sourceType: foros
    impact: matiza
references:
  - book: Dominus Exxet
    pages: "008–016, 027, 106–107"
    section: "Cap. II, III (p. 16 y 27) y VIII (Tabla 25)"
  - book: Complemento Web Vol. 3
    pages: "2–3"
  - book: Compilación de los Foros
    pages: "35"
  - book: El Círculo de Bardos
    pages: "19/06/2020"
status: revisado
lot: D
---

## Ventajas exclusivas de Dominus Exxet (p. 016)

- **Acumulación Plena (`2 PC`):** nunca divides tus acumulaciones por actuar o defenderte.
- **Acumulación de Ki Incrementada (`1 / 2 PC`):** `+1` / `+2` a todas las acumulaciones si **solo** acumulas ese asalto (no combina con *Acumulación Plena*).
- **Aprendizaje Marcial (`1 PC`):** `+2 Grados` en la *Tabla 6*.
- **Ki Imperceptible (`1 PC`) / Percepción del Ki (`1 PC`):** `+10` por nivel a *Ocultación* o *Detección del Ki*.
- **Poder Innato (`1 PC`):** solo con *Reserva Unificada*, tu Ki inicial es `6 × Ki_base(POD)`.
- **Técnicas Desvinculadas (`1 PC`):** omite el requisito de árbol `2 → 1`. *(Permite también llevar 2 Límites si se usa la ventaja correspondiente.)*

Ver [[ventajas-desventajas-y-legados|Ventajas, Desventajas y Legados]].

## Sellos de Invocación por Ki (Dominus, pp. 106–107)

Consulta las Tablas 25–27 completas y la referencia a *LQC* Apéndice II en **[[sellos-de-invocacion-por-ki|Sellos de Invocación por Ki]]**.

Alternativa oriental a la [[convocacion-y-pactos|Convocatoria mística]] sin necesidad de *Convocar/Controlar/Atar/Desconvocar*. Existen **5 elementos**: *Aire* (primavera/este), *Agua* (invierno/norte), *Fuego* (verano/sur), *Metal* (otoño/oeste) y *Tierra/Madera* (cambio de estaciones/centro).

- **Sello Menor:** `30 CM`, cuesta `5 Ki` genéricos activar. **Sello Mayor:** `60 CM` (exige Menor previo), cuesta `15 Ki` genéricos y equivale a **5 Menores**. Sin manos libres, tus acumulaciones se reducen a la mitad.
- **Ejecución:** acción **activa** (turno `+20`). Debes declarar la criatura al iniciar la acumulación; cada turno que retrases activarla pierdes `1 Ki` por sello.
- **Tabla 25 (Fracasos al invocar):** `0 a -20` pierde Ki de sellos; `-21 a -50` además rompe el pacto de sangre con la criatura; `-50 a -100` pierde `×2 Ki` y `½` Cansancio; `≤ -101` inconsciente y pierde todo el Ki.

## Reglas avanzadas de combate (Dominus, Cap. 2)

El Capítulo 2 de *Dominus Exxet* amplía el combate básico con **Percepción expandida**, **Acumulación de proyectiles** (ver *Tabla de Acumulación de Proyectiles* en [[modulos-y-tablas-de-combate|Módulos y Tablas de Combate]]), **Pantalla de proyectiles**, **Prever sorpresa**, **Maniobras maestras** e impactos sobre el entorno/terremotos. Ver también [[combate-a-distancia|Combate a Distancia]], [[modificadores-de-situacion|Modificadores de Situación]] y [[iniciativa|Iniciativa]].

:::author-faq{id="faq-lim-erratas-dominus"}:::
:::author-faq{id="faq-lim-vul-dolor-ki"}:::
:::author-faq{id="faq-lim-ceguera-deteccion"}:::

Ver también [[fundamentos-del-ki|Fundamentos del Ki]], [[habilidades-del-ki|Habilidades del Ki]] y [[nemesis|Némesis]].
