---
slug: maniobras-de-combate
title: Maniobras de Combate
aliases: [Maniobra, Derribo, Desarmar, Desarme, Ataque en área, Engatillar, Defensa total, Apartar, Cubrir, Resistir el golpe, Carga, Crítico secundario]
namespace: reglas
category: combate
bookTheme: core
priority: 96
tldr: Ataques específicos y defensas especiales del combate cuerpo a cuerpo. Las maniobras ofensivas pueden combinarse sumando sus penalizadores (y repartirse entre ataques adicionales). Las más usadas (Derribo, Desarmar y Presa) se ejecutan contra TA 0 y exigen un resultado mínimo del 10 % para disparar el control enfrentado de características.
tldrSteps:
  - Declarar la maniobra (y su penalizador) antes de tirar el ataque o antes de calcular iniciativa en Carga/Defensa total.
  - "En Derribo, Desarmar o Presa: comprobar ≥ 10 % frente a TA 0 y resolver el control enfrentado (-3 si < 100 %, +3 si > 200 %)."
  - En Defensas especiales (Defensa total, Apartar, Resistir el golpe), aplicar sus bonos, penalizadores y restricciones de acción.
quickTable:
  caption: Resumen rápido de maniobras ofensivas y defensas especiales
  headers: [Maniobra, Mod. HA/HD, Contra TA, Nota clave]
  rows:
    - ["Derribo", "-30 (-60 corta)", "TA 0", "≥ 10 % → FUE|DES vs FUE|AGI"]
    - ["Desarmar", "-40", "TA 0", "≥ 10 % → FUE|DES vs FUE|DES (sin daño)"]
    - ["Presa", "-40", "TA 0", "Parálisis menor / parcial / completa"]
    - ["Inutilizar", "Apuntado", "Zona", "Daño final ×½, crítico íntegro"]
    - ["Inconsciencia", "Cabeza (-40 no CON)", "Cabeza", "Daño ×½; crít. > 50 = KO (nunca mata)"]
    - ["Crítico secundario", "-10", "Tipo sec.", "Si el arma posee 2.º crítico"]
    - ["Ataque en área", "-50", "Normal", "P: 3, M: 4, G: 5 blancos máx."]
    - ["Engatillar", "-100", "Normal", "Amenazado; sin daño"]
    - ["Defensa total", "+30 HD", "—", "Sin otras acciones activas ese turno"]
    - ["Apartar / Cubrir", "-30 / -40 HD", "—", "Ver aclaración del autor"]
    - ["Resistir el golpe", "-80 HD (mín. 0)", "Normal", "Actúa libre salvo crítico con efecto"]
infobox:
  tipo: Opciones tácticas
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "89–91"
    section: "Ataques específicos y Defensas especiales"
  terminosClave: [Derribo, Desarmar, Presa, Inutilizar, Engatillar, Defensa total, Carga]
  formulasRapidas:
    - etiqueta: Mod. control (Derribo/Desarmar/Presa)
      formula: "< 100 % → -3  |  100–200 % → 0  |  > 200 % → +3"
    - etiqueta: Carga
      formula: "Declarar antes de iniciativa; +10 HA, -10 HP, -20 HE"
authorFaqs:
  - id: faq-man-apartar-cubrir
    question: "¿Qué diferencia hay entre Apartar (-30) y Cubrir (-40), y quién recibe el daño si se falla?"
    summary: "Apartar a alguien aplica -30 y Cubrir a un aliado aplica -40 (no es una errata). Si el defensor falla al apartar o cubrir, por lo general ambos reciben el daño salvo que el atacante especifique uno solo. Con escudos sobrenaturales también rige el -40 al interponerse."
    sourceRef: "Compilación de los Foros, pp. 4–5 y p. 37"
    sourceType: foros
    impact: aclara
  - id: faq-man-acumulacion-total
    question: "¿Puede una criatura con Acumulación de Daño usar Ataque Total o Defensa Total?"
    summary: "No, porque no puede modificar su habilidad defensiva."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "89–91"
    section: "Ataques específicos y Defensas especiales"
  - book: Core Exxet
    pages: "92"
    section: "Acrobacias en combate"
  - book: Compilación de los Foros
    pages: "4–5, 37"
  - book: El Círculo de Bardos
    pages: "13/01/2011"
  - book: Pantalla del Director
    pages: "007–008"
    section: "Capítulo 1: Maniobras opcionales de combate"
status: revisado
lot: A
---

## Ataques específicos

Todas las maniobras ofensivas pueden combinarse entre sí **sumando sus penalizadores** (y repartirse en [[ataque-y-defensa|ataques adicionales]]):

- **Derribo (`-30`; `-60` con arma corta no desarmado, vs `TA 0`):** con `≥ 10 %` se disputa `FUE|DES` vs `FUE|AGI` (`-3` si `< 100 %`, `+3` si `> 200 %`; cuadrúpedos `+3`). Si gana, el rival queda **Derribado** (ver [[estados-alterados|Estados Alterados]]). Opcionalmente inflige daño a la **mitad** (ahí sí aplica armadura).
- **Desarmar (`-40`, vs `TA 0`):** sin daño. Con `≥ 10 %` se disputa `FUE|DES` vs `FUE|DES` con los mismos modificadores `±3`. *(Core Exxet p. 91 no fija distancia de caída ni acción para recoger el arma: queda a criterio del DJ según el entorno.)*
- **[[presa|Presa]] (`-40`, vs `TA 0`):** solo desarmado o armas específicas; impone Parálisis menor, parcial o completa según el margen.
- **Inutilizar:** golpe apuntado a brazo o pierna; reduce el **daño final a la mitad** pero lo cuenta íntegro para el [[criticos-y-localizaciones|Nivel de Crítico]] (la extremidad actúa como punto débil). Inútil contra seres con [[acumulacion-de-dano|Acumulación de Daño]].
- **Inconsciencia:** golpe apuntado a la cabeza con daño `CON` (otro tipo añade `-40`). Reduce el daño a la mitad pero cuenta completo para crítico; si el Nivel de Crítico supera `50`, el objetivo cae inconsciente y nunca causa muerte automática.
- **Crítico secundario (`-10`):** cambia al segundo tipo de ataque de un arma dual (ej. usar un mandoble en `CON`).
- **Ataque en área (`-50`):** golpea hasta **`3` blancos** (arma Pequeña), **`4`** (Media) o **`5`** (Grande) adyacentes. Si uno para y contraataca, detiene la trayectoria y los restantes no tiran; si esquiva, el ataque continúa hasta el final antes de la devolución.
- **Engatillar (`-100`, aplica armadura):** si causara cualquier daño, no resta PV pero deja al objetivo **Amenazado** solo frente a quien lo engatilla. Golpear a un engatillado es acción pasiva (salvo sorpresa sobre el atacante).
- **Ataques apuntados:** penalizadores por zona anatómica y puntos vulnerables (`10 %` PV) en [[ataques-apuntados-y-puntos-vulnerables|Ataques Apuntados y Puntos Vulnerables]] y [[criticos-y-localizaciones|Críticos y Localizaciones]].

## Carga y Acrobacias tácticas

- **Carga:** debe declararse **antes de tirar [[iniciativa|Iniciativa]]** y requiere correr hacia el objetivo desde al menos el turno previo (no vale si ya estás trabado). Otorga **`+10 HA`, `-10 HP`, `-20 HE`** y elimina el penalizador por moverse `> 1/4` del Tipo de Movimiento. Con *Montar* y lanza/asta en dificultad Media, suma el doble del bono de `FUE` de la montura.
- **Flanquear con Acrobacias:** enfrentando `Acrobacias` a la `Acrobacias` o `HA` rival, ganar por `> 100` coloca en **flanco** y por `> 150` en **espalda** (sin penalizador por acción extra). Perder concede un contraataque con bono igual a la diferencia; cada uso repetido otorga `+10` acumulable al rival (se resetea tras un día).

## Defensas especiales

- **Defensa total (`+30` a HP o HE):** declarada antes de iniciativa o teniendo la iniciativa. Impide cualquier otra acción activa y se mantiene hasta que el personaje decida salir en un asalto posterior.
- **Apartar (`-30`) y Cubrir (`-40`):** acciones para desviar o interponer la defensa ante un ataque dirigido a un aliado cercano.
- **Resistir el golpe (`-80` a HD, mínimo `0`):** permite **seguir actuando libremente** aunque no se contraataque (solo pierde la acción si sufre un crítico con efectos).

## Maniobras opcionales — Pantalla del Director (2005, pre-Core Exxet)

Opciones tácticas exclusivas de *La Pantalla del Director* (pp. 007–008), no reeditadas en *Core Exxet* (solo con permiso del DJ; las maniobras de *Presa* adicionales —*Aplastar*, *Estrangular* y *Ataque completo*— están en [[presa|Presa]]):

- **Forzar la velocidad de armas pesadas (p. 007):** declarada **antes de tirar iniciativa**, permite sacrificar parte o todo el bono de `FUE` al daño para **reducir en la misma cantidad el penalizador negativo al Turno** del arma. Solo anula negativos; nunca puede generar un bono positivo de turno *(ej.: `FUE 8` con mandoble de daño `110` y turno `-60` puede elegir daño `105/-55`, `100/-50`, `95/-45` o `90/-40`)*.
- **Movimiento ofensivo y defensivo (p. 007):** declarado antes de tirar iniciativa; se mantiene en asaltos siguientes hasta desactivarlo.
  - ***A la ofensiva:*** **`+10 HA` / `-30 HD`** (solo cuerpo a cuerpo; no combinable con *Ataque total*). *Nota del original:* puede sumarse al efecto de *Seraphite* para un total de **`+30 HA` / `-60 HD`**.
  - ***A la defensiva:*** **`+10 HD` / `-30 HA`** (no combinable con *Defensa total*).
- **Ataque total (p. 008):** opuesto directo a *Defensa total*. Declarado antes de iniciativa (persiste hasta desactivarlo), otorga **`+30 HA`** a cambio de **no poder defenderse** (`HP` y `HE = 0`, usa *Resistir el golpe* contra todo impacto; si recibe un crítico con efectos pierde su acción). *Nota de compatibilidad:* el texto de 2005 permitía a criaturas con *Acumulación de Daño* usar *Ataque total* considerándolas inanimadas; **prevalece la aclaración posterior de *El Círculo de Bardos* (13/01/2011)** que lo prohíbe al no poder modificar su habilidad defensiva.

:::author-faq{id="faq-man-apartar-cubrir"}:::
:::author-faq{id="faq-man-acumulacion-total"}:::
