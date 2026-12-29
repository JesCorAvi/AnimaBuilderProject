---
slug: fracaso-fatiga-y-sobrecarga-psiquica
title: Fracaso, Fatiga y Sobrecarga Psíquica
aliases: [Fracaso psíquico, Fatiga psíquica, Sobrecarga psíquica, Shock psíquico, Coma psíquico, Muerte cerebral psíquica, Eliminar fatiga]
namespace: reglas
category: psiquicos
bookTheme: psychic
priority: 94
tldr: "Al obtener un tramo en cursiva (Fatiga X) al calcular tu Potencial Psíquico, el poder fracasa y pierdes X CV libres; si no quedan, pierdes Cansancio (incluso siendo infatigable). Con Cansancio ≤ 0 sufres shock psíquico: caen todos los innatos y tiras RP contra 100 (+10 por cada punto negativo); fallar implica coma (días = fracaso) y fallar por > 80 causa muerte mental instantánea."
tldrSteps:
  - "Antes de tirar, puedes gastar 1 CV libre en Eliminar fatiga o apoyarte en Resistencia a la fatiga psíquica (sin pérdida hasta Nv 2)."
  - "Tirar 1d100 + Potencial Psíquico; si es pifia, restar además el nivel de pifia al resultado final."
  - "Si caes en un tramo Fatiga X, restar X primero de tus CV libres (recuperan 1/hora) y el resto de Cansancio."
  - "Si Cansancio ≤ 0: apagar todos los poderes innatos y tirar RP vs 100 + 10 × |Cansancio negativo|."
quickTable:
  caption: "Resolución de fracaso, fatiga y shock psíquico (Core Exxet p. 211)"
  headers: [Situación, Coste o penalización, Efecto adicional, Fuente]
  rows:
    - ["Tramo en cursiva (Fatiga X)", "X CV libres (primero)", "El poder fracasa y no surge", "Core p. 211"]
    - ["Sin CV libres restantes", "Diferencia en Cansancio", "Afecta incluso a seres infatigables", "Core p. 211"]
    - ["Pifia al calcular Potencial", "-Nivel de pifia al total", "Agrava el tramo de Fatiga", "Core p. 211"]
    - ["Cansancio ≤ 0 (shock)", "RP vs 100 (+10/negativo)", "Todos los innatos se apagan", "Core p. 211"]
    - ["Fallo RP en shock", "Coma", "Días = nivel de fracaso", "Core p. 211"]
    - ["Fallo RP > 80 en shock", "Muerte instantánea", "Mente destrozada", "Core p. 211"]
    - ["Eliminar fatiga (CV libre)", "1 CV declarado antes", "Anula pérdida de Cansancio", "Core p. 212"]
    - ["Anulación de Matrices (Némesis)", "Sin fatiga", "El fallo no cobra Fatiga", "Dominus p. 71"]
infobox:
  tipo: Regla de riesgo sobrenatural
  subsistema: Poderes Psíquicos (Core)
  libroPrincipal:
    book: Core Exxet
    pages: "211–212"
    section: "Capítulo XIII: El fracaso psíquico y la fatiga"
  terminosClave: [Fatiga X, CV libres, Cansancio, Shock psíquico, RP, Pifia psíquica]
  formulasRapidas:
    - etiqueta: Dificultad de RP en shock
      formula: "100 + 10 * |Cansancio negativo|"
    - etiqueta: Orden de pago de Fatiga X
      formula: "CV libres primero → resto a Cansancio"
authorFaqs:
  - id: faq-fatiga-elim-cansancio
    question: "¿Eliminación de Cansancio evita la fatiga de repetir Acceso poder psíquico natural?"
    summary: "No. El autor aclara que Eliminación de Cansancio no puede usarse para anular el coste de activar Acceso poder psíquico natural más de una vez por minuto ni generar reservas infinitas."
    sourceRef: "El Círculo de Bardos, Parte II (2020)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-fatiga-patron-no-salva
    question: "¿La subida automática de grado de Compasión, Cobardía o Valentía evita un resultado de Fatiga?"
    summary: "No. Arcana Exxet especifica en los tres patrones que el bono de +1 grado solo se aplica si el psíquico no ha obtenido un resultado de Fatiga."
    sourceRef: "Arcana Exxet, p. 102"
    sourceType: complemento
    impact: aclara
references:
  - book: Core Exxet
    pages: "22, 211–212"
    section: "Ventajas psíquicas y El fracaso psíquico y la fatiga"
  - book: Arcana Exxet
    pages: "102"
  - book: El Círculo de Bardos
    pages: "Parte II (2020)"
status: revisado
lot: R9B
---

## Mecánica de fracaso y pago de fatiga

Siempre que un mentalista intenta un poder cuya dificultad mínima supera su Potencial Psíquico corre el riesgo de fallar. En las tablas de cada poder, los tramos en cursiva indican **Fatiga X**: el poder no se manifiesta y el usuario sufre la presión de su propia matriz (*Core Exxet*, p. 211).

- **Prioridad de descuento:** la cantidad `X` se resta primero de los **CV libres** sin gastar del psíquico. Esos CV perdidos se recuperan al ritmo normal de CV temporales (`1 CV/hora`, o `10 / 5 / 1 min` con la ventaja *Recuperación de CVs*).
- **Desbordamiento a Cansancio:** si no quedan suficientes CV libres, la diferencia se descuenta directamente de los puntos de [[cansancio-y-recuperacion|Cansancio]]. Este desgaste afecta **incluso a seres infatigables**.
- **Ejemplo oficial (*Core Exxet*, p. 211):** Pazusu (Potencial `+80`) intenta *Destrozar* (*Muy Difícil*), saca `15` (`95`, *Media*, `Fatiga 4`) y solo tiene `3 CV` libres; pierde sus `3 CV` y `1` punto de Cansancio.

## Pifia psíquica y shock mental por sobrecarga

Si al calcular el Potencial Psíquico obtienes una [[pifias-y-tiradas-abiertas|Pifia]], restas además el **nivel de pifia** al resultado final, lo que suele empujar la tirada a tramos de Fatiga mucho más graves.

Cuando la fatiga psíquica reduce tu Cansancio a **`0` o menos**, sufres inmediatamente un **shock psíquico**:

- **Caída automática:** todos tus poderes mantenidos como [[mantenimiento-y-poderes-innatos|innatos]] se apagan al instante.
- **Control de resistencia:** debes superar una [[caracteristicas-y-resistencias|RP]] contra **`100`**, incrementada en **`+10` por cada punto negativo** de Cansancio (con Cansancio `-6`, la RP es contra `160`).
- **Coma o muerte:** fallar te deja en **coma** tantos días como el nivel de fracaso. Si fallas por **más de `80` puntos**, tu mente queda destrozada y **mueres instantáneamente**.

## Formas de mitigar la fatiga y excepciones

- **Eliminar fatiga (`1 CV` libre):** declarado *antes* de lanzar el dado en [[fundamentos-psiquicos|Usos de CV]], evita la pérdida de Cansancio de ese uso.
- **Resistencia a la fatiga psíquica (`2 PC`):** ventaja de *Core Exxet*, p. 22, que impide perder Cansancio por fracaso en poderes hasta nivel 2.
- **Némesis:** cuando un poder fracasa debido a *Anulación de Matrices* ([[anulacion-de-nemesis|Anulación de Némesis]]), **no** se aplica coste de Fatiga.
- **Patrones mentales:** el grado adicional de *Compasión*, *Cobardía* y *Valentía* nunca rescata una tirada que haya caído en Fatiga (ver [[patrones-mentales|Patrones Mentales]]).

:::author-faq{id="faq-fatiga-elim-cansancio"}:::
:::author-faq{id="faq-fatiga-patron-no-salva"}:::

Consulta [[uso-y-proyeccion-psiquica|Uso y Proyección Psíquica]], [[fundamentos-psiquicos|Fundamentos Psíquicos]] y [[mantenimiento-y-poderes-innatos|Mantenimiento y Poderes Innatos]].
