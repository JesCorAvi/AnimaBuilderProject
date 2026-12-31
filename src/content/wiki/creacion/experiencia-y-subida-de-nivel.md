---
slug: experiencia-y-subida-de-nivel
title: Experiencia y Subida de Nivel
aliases: [PX, EX, Experiencia, Subida de nivel, Subir de nivel, Progresión, Tabla 6, Tabla 82, Mejora Natural, Aumento de características, Nivel 15, Experiencia en combate]
namespace: reglas
category: creacion
bookTheme: core
priority: 95
tldr: "Al acumular los PX de la Tabla 6 (100 PX para nivel 2, +25 incremental hasta 3.675 en Nv 15; +450/nivel después), el personaje gana +100 PD, +5 Presencia, bonos de categoría, Mejora Natural (+10 a 5 secundarias y 2 bonos naturales) y en niveles pares +1 a una característica y +1 PC. Cada sesión suele premiar entre 15 y 35 PX."
tldrSteps:
  - "Calcular PX de la sesión (interpretación 5–25, acciones difíciles y combate según Tabla 82)."
  - "Comprobar PX acumulados frente a la Tabla 6 (ajustando por modificador de nivel racial o Legados)."
  - "Invertir +100 PD respetando topes (50/60 PD primaria, 50 PD HA+HD, Proyección ½ límite)."
  - "En niveles pares: +1 a una característica (recalcular bonos, PV y Zeón si cambia CON o POD)."
  - "Sumar Mejora Natural (tope +100), bonos de categoría (combate ≤ +50), PV, Turno y +5 Presencia/Resistencias."
quickTable:
  caption: Progresión oficial (Tabla 6) y experiencia en combate (Tabla 82)
  headers: [Nivel / Dificultad, PD / PX combate, "+Car. / Modificador", PX totales]
  rows:
    - ["Nivel 0 / Nivel 1", "400 / 600 PD", "— (Pres. 20 / 30)", "— / 0"]
    - ["Nivel 2 / Nivel 3", "700 / 800 PD", "+1 (Nv 2) / —", "100 / 225"]
    - ["Nivel 5 / Nivel 10 / Nv 15", "1000 / 1500 / 2000", "+1 en pares", "550 / 1800 / 3675"]
    - ["Rutinario / Fácil / Media", "0 / 1 / 5 PX", "Victoria completa: 100 %", "Tabla 82"]
    - ["Difícil / Muy Difícil / Absurdo", "10 / 15 / 20 PX", "Victoria parcial: ½", "Tabla 82"]
    - ["Casi Imposible / Imposible", "30 / 60 PX", "Derrota (sobrevive): ⅓", "Tabla 82"]
infobox:
  tipo: Progresión de campaña
  subsistema: Creación y Progresión
  libroPrincipal:
    book: Core Exxet
    pages: "25–26, 237–238"
    section: "Tabla 6 y Capítulo 15: La Experiencia (Tabla 82)"
  terminosClave: [PX, PD, Nivel, Nivel par, Presencia, Mejora Natural, Tabla 82]
  formulasRapidas:
    - etiqueta: Subida estándar
      formula: "+100 PD · +5 Presencia · +1 característica en niveles pares"
    - etiqueta: Tope de Mejora Natural
      formula: "Bono car. + hab. natural + bono natural ≤ +100"
authorFaqs:
  - id: faq-px-pc-16
    question: "¿Se continúan obteniendo PC adicionales en los niveles pares a partir del nivel 16?"
    summary: "Sí."
    sourceRef: "Compilación de los Foros, p. 36 (Dudas Varias)"
    sourceType: foros
    impact: aclara
  - id: faq-px-guardar-cat
    question: "¿Puedo ahorrar PDs de un nivel para gastarlos tras un cambio de categoría?"
    summary: "Sí, pero los PD guardados siempre se invierten con los costes de la categoría en la que fueron obtenidos."
    sourceRef: "El Círculo de Bardos, 13/04/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "25–26"
    section: "Tabla 6: Progresión por nivel, Límites y Aumento de características"
  - book: Core Exxet
    pages: "237–238"
    section: "Capítulo 15: La Experiencia (Tabla 82 y Recuadros XVI–XVII)"
  - book: Compilación de los Foros
    pages: "36"
  - book: El Círculo de Bardos
    pages: "13/04/2019"
catalogRefs:
  - core-table
status: revisado
lot: R1
---

## Los seis pasos de subida de nivel

1. **Repartir los `+100 PD`:** respetando los topes de [[creacion-de-personajes|Creación de Personajes]] (`50` o `60 PD` en una primaria, `50 PD` en `HA+HD`, `25–30 PD` en Proyección). Es válido guardar `PD` para gastarlos más adelante (pero conservan la tarifa de la categoría en que se ganaron).
2. **Niveles pares (`2, 4, 6...`):** suma **`+1`** a una característica primaria y obtén **`+1 PC`** adicional (que también continúa concediéndose desde nivel 16 en adelante). Si sube `CON` o `POD`, recalcula inmediatamente PV base/múltiplos o Zeón base (ver [[caracteristicas-y-resistencias|Características, Presencia y Resistencias]]).
3. **Mejora Natural:** elige `5` secundarias distintas (`+10` c/u) y `2` bonificadores naturales (uno físico y uno psíquico). El bloque **BONO** (sumando el bono de característica) nunca supera **`+100`**.
4. **Bonos de categoría:** vuelve a sumar los bonos de tu [[categorias-y-arquetipos|categoría]] (máximo **`+50`** en combate; sin tope en el resto).
5. **PV y Turno:** añade los PV y Turno innatos del nivel.
6. **Presencia y Resistencias:** suma **`+5`** a la Presencia base y a las `5` Resistencias.

## Concesión de experiencia por sesión (Capítulo 15)

El sistema está calibrado para entregar entre **`15` y `35 PX` por sesión** individualmente (Core Exxet, pp. 237–238):

- **Interpretación:** `0 PX` si el jugador apenas intervino; **`5–20 PX`** por participación activa; hasta **`25 PX`** por interpretación excepcional.
- **Acciones difíciles:** secundarias relevantes que supongan un reto real (evitar repetir tiradas rutinarias sin riesgo para sumar puntos).
- **Planes e ingenio:** neutralizar amenazas sin combatir (p. ej. asesinar silenciosamente o anular a un hechicero mediante estrategia) suele premiarse como mérito táctico (~`5 PX`), no como combate.

## Experiencia en combate (Tabla 82 y Recuadro XVII)

| Dificultad del combate | PX base | Ejemplo orientativo (Recuadro XVI) |
| --- | --- | --- |
| **Rutinario** | `0` | Luchador Nv 6 vs 2 guardias; archimago Nv 10 vs 40–50 soldados. |
| **Fácil** | `1` | Guerrero Nv 2 vs 1 guardia; grupo Nv 3–4 vs 1 rival de igual nivel. |
| **Media** | `5` | Luchador vs rival con 20–30 pts menos; grupo sobrenatural vs similar sin poderes. |
| **Difícil** | `10` | Dos iguales con mismo equipo; guerrero Nv 6 vs 50 soldados profesionales. |
| **Muy Difícil** | `15` | Guerrero Nv 4 vs 10 soldados; novel Nv 5–6 vs guerrero igual mejor equipado. |
| **Absurdo** | `20` | Grupo Nv 5 vs Elemental Superior de Oscuridad; Nv 1 vs 20 guardias. |
| **Casi Imposible** | `30` | Rival 4–5 niveles por encima; Nv 2–3 vs 5 soldados de élite. |
| **Imposible** | `60` | Grupo Nv 6–7 vs el Filisnogos; duelo contra rival 7–8 niveles superior. |

**Modificadores de resultado (Recuadro XVII):**
- **Victoria completa:** `100 %` de los PX (incluye perdonar la vida a un rival vencido).
- **Victoria parcial** (el enemigo escapa o se interrumpe la pelea): **mitad (`½`)** de los PX.
- **Derrota con supervivencia** (riesgo real de muerte): **un tercio (`⅓`)** de los PX.

:::callout{variant="ejemplo" title="Ahorro de PD y cambio de categoría"}
Si un *Guerrero* guarda `40 PD` en nivel 3 para gastarlos al pasar a *Hechicero* en nivel 4, esos `40 PD` mantienen los costes de *Guerrero* (p. ej. si compra *Zeón*, paga la tarifa de *Guerrero*, no la de *Hechicero*).
:::

:::author-faq{id="faq-px-pc-16"}:::
:::author-faq{id="faq-px-guardar-cat"}:::

## Tabla viva de experiencia (core_tables.json)

:::catalog{type="core-table" filter="expTotal" title="Experiencia acumulada necesaria por nivel (1–30)" limit="20"}:::
