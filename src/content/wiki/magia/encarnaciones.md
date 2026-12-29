---
slug: encarnaciones
title: Encarnaciones (Arcana Exxet Tabla 12)
aliases: [Encarnación, Encarnaciones, Afinidad menor, Afinidad intermedia, Afinidad real, Llaves de encarnación, Arcana Tabla 12]
namespace: reglas
category: magia
bookTheme: arcana
priority: 87
tldr: "Las Encarnaciones (Arcana Exxet pp. 072–073) son entelequias conceptuales nacidas del eco de héroes mortales en el flujo de almas. No requieren pacto (sino conocer su historia; +50 Dif. si falta info), tienen 3 grados de afinidad (Menor, Intermedia y Real) con requisitos de nivel, usan la Tabla 12 de duración y no combinan sus habilidades de combate con Ki, Legados ni Ars Magnus."
tldrSteps:
  - "Comprobar que el invocador cumple el requisito mínimo de Nivel del grado elegido (Menor, Intermedia o Real)."
  - "Sumar los Modificadores de Invocación afines (y posibles Llaves físicas que pertenecieron al héroe)."
  - "Aplicar el modificador de tiempo de sincronización de la Tabla 12 (+50 extra si se desconoce la vida del héroe)."
  - "Sustituir las habilidades/atributos propios por los superiores de la Encarnación durante la duración elegida."
quickTable:
  caption: "Tabla 12: Modificadores de tiempo de sincronización (Arcana Exxet p. 073)"
  headers: [Duración activa, Mod. Dificultad, Regla extra]
  rows:
    - ["5 asaltos", "-50", "Sin pacto previo"]
    - ["10 asaltos", "-25", "Conocer vida/carácter (+50 si no)"]
    - ["1 minuto", "+0", "No compatible con El Loco"]
    - ["10 minutos", "+40", "Armas creadas: daño final directo"]
    - ["Media hora", "+80", "No suma Ki / Legados / Ars Magnus"]
    - ["1 hora", "+120", "Grado sup. hereda poderes inf."]
infobox:
  tipo: Subsistema de invocación
  subsistema: Convocatoria (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "072–074"
    section: "Capítulo VI: Encarnaciones (Tabla 12)"
  terminosClave: [Encarnación, Afinidad Menor, Afinidad Intermedia, Afinidad Real, Llave, Tabla 12]
references:
  - book: Arcana Exxet
    pages: "072–087"
    section: "Capítulo VI: Encarnaciones"
  - book: Compilación de los Foros
    pages: "27, 39"
status: revisado
lot: R7
---

## Cómo se invoca una Encarnación

A diferencia de los [[invocaciones-y-arcanos|Arcanos y Grandes Bestias]], una Encarnación posee al invocador fundiéndose con él (siempre bajo el mando consciente del personaje):

- **Sin pacto previo:** no requiere pacto, pero exige conocimiento detallado de la vida del héroe; carecer de información añade **`+50` a la Dificultad**.
- **Modificadores y Llaves:** cada Encarnación lista rasgos afines/opuestos y artefactos denominados **Llaves** (objetos reales que portó en vida) que otorgan grandes bonificadores al control de *Convocar*.
- **Tres grados de afinidad:** *Menor*, *Intermedia* y *Real*. Cada uno impone un **requisito mínimo de Nivel** (no saltable aunque tu habilidad de *Convocar* sea altísima). Los grados superiores conservan todos los poderes de los grados inferiores.
- **Fallo de llamada:** aplica exactamente los mismos niveles de fracaso que una convocatoria estándar (ver [[convocacion-y-pactos|Convocación, Invocaciones y Pactos]]).

## Sustitución de capacidades y restricciones

- El invocador conserva sus propias estadísticas y **sustituye** solo aquellas en las que la Encarnación sea superior (ej. `HA`/`HD`/`Turno`), manteniendo su propia *Convocatoria*.
- Las armas espirituales manifestadas por la Encarnación incluyen ya en su ficha el **daño base final** (calidad, `FUE` y poderes propios ya incluidos).
- **Incompatibilidad estricta:** no se puede combinar el poder natural de combate de una Encarnación con una **Técnica de Ki**, un **Legado de Sangre** ni un **Ars Magnus** que modifique o incremente la habilidad.
- **El Loco:** *El Loco* **no** funciona con Encarnaciones (*El Círculo de Bardos*).
