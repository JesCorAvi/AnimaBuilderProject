---
slug: choque-de-descargas-y-contraconjuros
title: Choque de Descargas y Contraconjuros
aliases: [Choque de descargas, Choque de conjuros, Tabla 57, Contraconjuro, Counterspell, Interceptar conjuro]
namespace: reglas
category: magia
bookTheme: arcana
priority: 89
tldr: "Anima: Beyond Fantasy NO posee una regla genérica de contraconjuro (counterspell) como reacción para cancelar hechizos rivales al vuelo. La única intercepción directa universal entre ataques de energía es el Choque de Descargas (Core Exxet p. 117, Tabla 57), que exige disparo paralelo en Iniciativa y PM a menos de 50 pts."
tldrSteps:
  - "Comprobar si ambos lanzadores obtienen disparo paralelo (diferencia de Iniciativa < 25) y el segundo declara interceptar."
  - "Verificar que la 2.ª Proyección (PM/PP/HA) alcanza al menos (1.ª - 50) o la supera."
  - "Tirar 1d100 + Daño base (+ bono POD solo si es conjuro mágico). Aliados extra suman ½, ⅓, ¼ de su daño."
  - "Comparar diferencia en la Tabla 57: 1–50 se anulan; 51–100 pasa a ½ daño; +100 pasa íntegra."
quickTable:
  caption: "Tabla 57: Choque de Descargas (Core Exxet p. 117)"
  headers: [Diferencia final, Desenlace del choque]
  rows:
    - ["1 a 50", "Ambas descargas se anulan mutuamente"]
    - ["51 a 100", "Gana la mayor, pero su daño base se reduce a la mitad"]
    - ["+100", "La menor es anulada y la mayor pasa con daño completo"]
infobox:
  tipo: Regla táctica
  subsistema: Magia / Combate
  libroPrincipal:
    book: Core Exxet
    pages: "117"
    section: "Capítulo XI: Choque de conjuros (Tabla 57)"
  terminosClave: [Choque de descargas, Tabla 57, Disparo paralelo, Contraconjuro, Counterspell, Deshacer Magia, Némesis]
  formulasRapidas:
    - etiqueta: Tirada de choque
      formula: "1d100 + Daño base (+ bono POD solo en magia)"
    - etiqueta: Múltiples aliados
      formula: "1.º entero + 2.º/2 + 3.º/3 + 4.º/4 ..."
authorFaqs:
  - id: faq-choque-no-counterspell
    question: "¿Existe un contraconjuro (counterspell) genérico para interrumpir cualquier hechizo enemigo?"
    summary: "No. El reglamento oficial no incluye una reacción genérica de contraconjuro para anular conjuros anímicos o de efecto antes de completarse. Las vías oficiales son: (1) dañar al mago mientras acumula para forzar Resistir el Dolor, (2) interceptar descargas con Choque de Descargas (Tabla 57), (3) usar conjuros específicos de anulación como Deshacer Magia / Destruir Matrices una vez lanzados, o (4) emplear habilidades de Némesis."
    sourceRef: "Core Exxet, pp. 115–117 (Ausencia de counterspell genérico)"
    sourceType: complemento
    impact: aclara
references:
  - book: Core Exxet
    pages: "93, 115–117"
    section: "Disparos paralelos y Choque de conjuros (Tabla 57)"
status: revisado
lot: R6
---

## Mecánica completa del Choque de Descargas (Tabla 57)

Cuando dos ataques directos de daño se cruzan en el aire —ya sean conjuros, poderes psíquicos, ondas de Ki o disparos sobrenaturales—, puede resolverse un choque siguiendo estos pasos (*Core Exxet*, p. 117):

1. **Iniciativa compatible (disparo paralelo):** ambos deben diferir en **`< 25`** puntos de [[iniciativa|Iniciativa]] (ver [[combate-a-distancia|Combate a Distancia]]).
2. **Intercepción de puntería:** el segundo lanzador declara que intercepta y debe obtener una habilidad proyectada (PM, PP o HA) que **iguale, supere o quede a no más de `50` puntos** por debajo de la del rival.
3. **Tirada de potencia:** cada bando lanza **`1d100 + Daño base`**. **Solo los conjuros mágicos** añaden además el **bono de `POD`** del hechicero.
4. **Múltiples aliados:** se hace una sola tirada por bando; el segundo mayor daño aporta **`½`**, el tercero **`⅓`**, el cuarto **`¼`**, y así sucesivamente.
5. **Solo daño directo:** jamás funciona contra conjuros *Anímicos* o de *Efecto*.

## Por qué no existe el contraconjuro genérico en Anima

:::author-faq{id="faq-choque-no-counterspell"}:::

Para contrarrestar lanzamientos enemigos en partida, consulta las tres herramientas oficiales reales: [[lanzamiento-y-proyeccion-magica|Interrupción por daño (Resistir el Dolor)]], [[escudos-y-defensa-magica|Escudos y Defensa Mágica]] y [[nemesis|Némesis (Anulación de Magia)]].
