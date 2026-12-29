---
slug: ataque-y-defensa
title: Ataque y Defensa
aliases: [HA, HD, HP, HE, Parada, Esquiva, Contraataque, Acción Respuesta, Ataques adicionales, Defensas adicionales, Puesto a la defensiva]
namespace: reglas
category: combate
bookTheme: core
priority: 99
tldr: En cada ataque se enfrentan 1d100 abierto + HA contra 1d100 abierto + HD (Parada o Esquiva). Si Ataque Final > Defensa Final, el golpe impacta y pone al defensor a la defensiva; si Defensa Final > Ataque Final, el defensor obtiene un Contraataque con bono de +1/2 de la diferencia (redondeado a la baja en grupos de 5, máx. +150).
tldrSteps:
  - Sumar 1d100 abierto + HA + modificadores de situación (Ataque Final).
  - Sumar 1d100 abierto + HP o HE + penalizador por defensas adicionales (Defensa Final).
  - Calcular Resultado del Asalto = Ataque Final − Defensa Final.
  - Positivo → impacta (ir a Daño y Armadura) y pone al rival a la defensiva; Negativo → contraataque opcional inmediato (Acción Respuesta).
quickTable:
  caption: Penalizadores por defensas adicionales y ataques adicionales
  headers: [Defensa n.º, Pen. HD, Tamaño arma (atq. extra), Pen. HA]
  rows:
    - ["1.ª", "0", "Pequeña (P)", "-20 c/u"]
    - ["2.ª", "-30", "Media (M)", "-30 c/u"]
    - ["3.ª", "-50", "Grande (G)", "-40 c/u"]
    - ["4.ª", "-70", "2.ª arma (normal)", "-40 solo 2.ª"]
    - ["5.ª+", "-90 (tope)", "2.ª arma (Ambidiestro)", "-10 solo 2.ª"]
infobox:
  tipo: Mecánica básica
  subsistema: Combate
  libroPrincipal:
    book: Core Exxet
    pages: "86–89"
    section: "Capítulo IX: El Combate Cuerpo a Cuerpo"
  terminosClave: [HA, HD, HP, HE, Contraataque, Acción Respuesta]
  formulasRapidas:
    - etiqueta: Resultado del Asalto
      formula: "Ataque Final - Defensa Final"
    - etiqueta: Bono de Contraataque
      formula: "floor(abs(Resultado) / 5) * 2.5 -> floor(diff/2 en ×5), máx. +150"
    - etiqueta: N.º máx. de ataques
      formula: "1 + floor(HA final / 100) ataques extra"
authorFaqs:
  - id: faq-atq-am-gap
    question: "¿Los bonos de Artes Marciales cuentan para el límite máximo de 50 entre HA y HD?"
    summary: "Sí. Los bonificadores obtenidos por Artes Marciales se contabilizan dentro de la diferencia máxima permitida de 50 puntos entre la habilidad de ataque y la de defensa."
    sourceRef: "Compilación de los Foros, p. 34 (Artes Marciales)"
    sourceType: foros
    impact: aclara
  - id: faq-atq-contra-magia
    question: "¿Puede un mago lanzar un conjuro usando su Acción Respuesta tras un contraataque?"
    summary: "No. Incluso si consigue contraatacar defendiéndose con un escudo, no puede emplear la Acción Respuesta para lanzar un conjuro activo ni aplicar el bono de contraataque a su Proyección Mágica."
    sourceRef: "El Círculo de Bardos, 22/12/2019 (Anima a Través de la Red)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-atq-shield-break
    question: "¿Al romper un escudo sobrenatural se recibe el ataque completo como defensa 0?"
    summary: "No. El ataque no entra automáticamente con defensa 0 y se ignora el daño adicional específico contra escudos al resolver el impacto sobre el personaje."
    sourceRef: "Compilación de los Foros, p. 34 (Magia)"
    sourceType: foros
    impact: corrige
references:
  - book: Core Exxet
    pages: "86–89"
    section: "El Combate Cuerpo a Cuerpo y Tabla 44"
  - book: Core Exxet
    pages: "92"
    section: "Parada sin armas"
  - book: Compilación de los Foros
    pages: "34"
  - book: El Círculo de Bardos
    pages: "22/12/2019"
status: revisado
lot: A
---

## Bases de ataque y defensa

- **HA (Habilidad de Ataque):** basada en **DES**. Se usa con armas cuerpo a cuerpo, desarmado o [[combate-a-distancia|proyectiles]].
- **HP (Habilidad de Parada):** basada en **DES**. Desvía el golpe con arma o escudo; usar parada sin arma expone a daños por rotura (ver [[armas-escudos-y-rotura|Parada sin armas]]).
- **HE (Habilidad de Esquiva):** basada en **AGI**. Evita el impacto desplazándose.
- **Usar la defensa opuesta:** si solo desarrollaste Parada y decides Esquivar (o viceversa), aplicas **`-60`** además del cambio de bono de característica (*Core Exxet*, p. 62).

Defenderse es siempre una **acción pasiva**: aunque tengas habilidad muy baja o penalizadores severos, conservas derecho a tirar el dado (salvo si una regla indica explícitamente *Sin Defensa*, ver [[flujo-del-asalto|Flujo del Asalto]]).

:::formula{label="Comparación del asalto"}
Ataque Final  = 1d100 (abierto) + HA + mod. de situación
Defensa Final = 1d100 (abierto) + (HP o HE) - pen. defensas adicionales + mod. de situación
Resultado     = Ataque Final - Defensa Final
:::

## Interpretación del resultado

### Impacto (Resultado > 0)
El atacante supera la guardia: se resta la **Absorción** en [[dano-y-armadura|Daño y Armadura]]. **Cause o no pérdida de PV**, el defensor queda **puesto a la defensiva** y pierde su capacidad de realizar acciones activas durante el resto del asalto (incluso si más tarde logra contraatacar a otro enemigo).

### Contraataque y Acción Respuesta (Resultado < 0)
Si la Defensa Final supera al Ataque Final, el defensor no pierde su acción y puede elegir entre:
1. Actuar normalmente cuando le llegue su turno por [[iniciativa|Iniciativa]].
2. Ejecutar una **Acción Respuesta** inmediata contra **ese agresor directo** (no sirve para atacar a terceros ni realizar ataques en área), interrumpiendo el orden de iniciativa.

El bono de contraataque equivale a la **mitad del margen defensivo redondeado a la baja en grupos de 5**, con tope de **`+150`** (ej.: margen `30` → `+15`; margen `36` → `+15`; margen `76` → `+35`; margen `100` → `+50`).

- Solo puedes ejecutar tantos contraataques en un asalto como ataques te queden disponibles (por defecto **1**).
- En [[combate-a-distancia|combate a distancia]] fuera de bocajarro no se aplica bono de contraataque.

:::author-faq{id="faq-atq-contra-magia"}:::

## Defensas adicionales y ataques múltiples

Consulta el desarrollo completo de tablas, contraataques múltiples y combinaciones en [[defensas-adicionales-y-ataques-multiples|Defensas Adicionales y Ataques Múltiples]] y [[combate-con-dos-armas-y-escudos|Combate con Dos Armas y Escudos]].

- **Defensas adicionales (*Tabla 44*):** contra el 1.er ataque no hay penalizador; contra el **2.º** se aplica **`-30`**; **3.º** **`-50`**; **4.º** **`-70`**; **5.º o posteriores** **`-90`** (tope). Se acumulan con [[modificadores-de-situacion|flanco, espalda y estados]].
- **Ataques adicionales:** por cada **100 puntos de HA** puede declararse un golpe extra (ej. HA 220 permite hasta 3 ataques). El penalizador se aplica a **todos** los ataques de esa secuencia según el tamaño del arma: **Pequeña `-20`**, **Media `-30`**, **Grande `-40`**. Si eres puesto a la defensiva antes de ejecutarlos, pierdes los ataques restantes. Todos cuentan como **una sola acción activa**.
- **Combate con dos armas:** añade **1 ataque extra** con **`-40`** solo en el segundo golpe (**`-10`** si tienes *Ambidiestría*). Se usa la iniciativa del arma más lenta y el penalizador de ataques múltiples del arma más grande. Ver más en [[armas-escudos-y-rotura|Armas, Escudos y Rotura]].

:::callout{variant="ejemplo" title="Ejemplo combinado (dos armas + ataque extra)"}
Con `HA 140`, dos espadas cortas (Pequeñas, `-20`) y *Ambidiestría* (`-10` en segunda arma): al declarar un ataque adicional con la mano principal y el golpe de la segunda, tira los dos primeros con `120` y el tercero con `110`.
:::

:::author-faq{id="faq-atq-am-gap"}:::
:::author-faq{id="faq-atq-shield-break"}:::

## Parada sin armas y criaturas especiales

Parar un arma física con las manos desnudas obliga a superar un control de rotura enfrentado a tu **Entereza corporal** (`CON` o `DES`); cada punto superado causa **5 PV** de daño (sin perder tu acción ni el contraataque). Los maestros en parada desarmada ignoran este control. Para criaturas sin parada ni esquiva, consulta [[acumulacion-de-dano|Acumulación de Daño]].
