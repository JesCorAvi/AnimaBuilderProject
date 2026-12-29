---
slug: combate-en-oscuridad-y-detecciones
title: Combate en Oscuridad, Invisibilidad y Detecciones
aliases: [Oscuridad en combate, Ceguera combinada, Dominus Tabla 1, Detección del Ki en combate, Percepción expandida, Dominus Tabla 5, Erudición combate, Percepción absoluta]
namespace: reglas
category: combate
bookTheme: dominus
priority: 87
tldr: "Dominus Exxet (pp. 9, 11–12) fija la Tabla 1 de modificadores combinados (Flanco/Espalda/Parálisis + Ceguera), cómo las detecciones por Ki (Ceguera parcial, ½ Flanco/Espalda; con Erudición +40 elimina Ceguera/Flanco y deja Espalda en -20), magia o psíquica atenúan la invisibilidad, la excepción de Ceguera en ataques de área y la Tabla 5 de Percepción Expandida (13, 16, 18 y 20)."
tldrSteps:
  - "Comprobar Tabla 1 de Dominus si coinciden Ceguera o Parálisis completa con Flanco/Espalda (sustituye la suma literal)."
  - "Si el atacante no puede ver al rival pero cubre toda la zona con un ataque en área (sin escapatoria): ignorar Ceguera o bajarla a parcial."
  - "Con Detección del Ki / magia / psíquica exitosa: bajar Ceguera absoluta a parcial y dividir Flanco/Espalda entre 2 (con Erudición +40: sin Ceguera ni Flanco, Espalda -20)."
  - "Para Percepción 13+, consultar Tabla 5 (Inhumanidad/Zen)."
quickTable:
  caption: "Tabla 1 (Dominus Exxet p. 9): Modificadores combinados"
  headers: [Combinación, HA, HP, HE, Turno, Acc. Fís.]
  rows:
    - ["Flanco + Ceguera parcial", "-40", "-50", "-40", "—", "-90"]
    - ["Flanco + Ceguera absoluta", "-100", "-100", "-100", "—", "-90"]
    - ["Espalda + Ceguera parcial", "-40", "-90", "-80", "—", "-90"]
    - ["Espalda + Ceguera absoluta", "-100", "-120", "-120", "—", "-90"]
    - ["Parálisis completa + Flanco/Esp./Ceg.", "-200", "-200", "-200", "-100", "-200"]
infobox:
  tipo: Regla avanzada
  subsistema: Combate (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "9, 11–12"
    section: "Combinación de modificadores (T1), Detecciones y Percepción expandida (T5)"
  terminosClave: [Tabla 1 Dominus, Ceguera, Invisibilidad, Detección del Ki, Erudición, Percepción expandida]
  formulasRapidas:
    - etiqueta: Detección + Erudición (+40)
      formula: "Sin Ceguera · sin Flanco · Espalda -20"
references:
  - book: Dominus Exxet
    pages: "9, 11–12"
    section: "Tablas 1 y 5, Detecciones especiales en combate"
  - book: Compilación de los Foros
    pages: "35, 39"
status: revisado
lot: R5
---

## Combinación de modificadores (Dominus Tabla 1)

Como *Espalda* (`-80 HD`) ya incluye parcialmente no ver venir el golpe, sumar literalmente *Ceguera absoluta* (`-80`) resultaría redundante. *Dominus Exxet* (p. 9) publica la *Tabla 1* con los valores oficiales combinados:

- Si dos condiciones **no** aparecen en la *Tabla 1*, se suman con su valor completo habitual (ver [[modificadores-de-situacion|Modificadores de Situación]]).
- **Ceguera y ataques en área:** si un luchador cegado conoce la zona aproximada y libera un ataque en área tan amplio que el rival no puede salir en un asalto (ej. aliento de dragón en una cámara), **no aplica Ceguera** (o baja a parcial a criterio del DJ).

## Detecciones especiales contra enemigos invisibles u ocultos

- **Detección del Ki básica (éxito):** ante un enemigo invisible o fuera de la vista, reduce *Ceguera absoluta* a **Ceguera parcial** y divide a la **mitad** los penalizadores de *Flanco* y *Espalda* (ver [[habilidades-del-ki|Habilidades del Ki]]).
- **Con Erudición y `+40` sobre la dificultad:** se considera que el luchador «ve» continuamente al rival: **anula por completo *Ceguera* y *Flanco***, y deja *Espalda* en solo **`-20`**.
- **Detección mágica o psíquica** (ej. *Detección de Movimiento*, *Zona de Detección*): equivalente a Detección del Ki básica (baja a *Ceguera parcial* y divide *Flanco* y *Espalda* por `2`).
- **Personaje totalmente ciego (Foros p. 35):** si además no percibe el entorno físico (paredes, suelo), el DJ mantiene un penalizador reducido pese a detectar al adversario. Asimismo, no existe una dificultad fija universal de *Advertir/Buscar* para anular oscuridad ambiental (*Foros*, p. 39).

## Percepción expandida (Dominus Tabla 5)

| Percepción | Capacidad | Requisito | Efecto en combate y sentidos |
| ---: | --- | --- | --- |
| **`13`** | **Inmune a luminosidad ambiental** | *Inhumanidad* | No puede ser deslumbrado; reduce a la mitad la oscuridad (la anula si además posee *Visión Nocturna*). |
| **`16`** | **Sentido del entorno** | *Zen* | Con Maestría en *Advertir/Buscar*, todo enemigo no indetectable cuenta como localizado (salvo si su *Subterfugio* supera tu *Percepción*). |
| **`18`** | **Percepción radial** | — | Percibe en `360°` de forma sobrenatural (*Visión radial*). |
| **`20`** | **Percepción absoluta** | *Zen* | Ve a través de objetos y fuerzas invisibles; **`+30` a toda acción enfrentada** (solo negado por mayor Gnosis o protecciones máximas). |
