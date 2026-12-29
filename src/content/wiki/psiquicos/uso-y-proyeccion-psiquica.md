---
slug: uso-y-proyeccion-psiquica
title: Uso y Proyección Psíquica
aliases: [PP, Proyección Psíquica, Fatiga psíquica, Fracaso psíquico, Pifia psíquica, Escudo psíquico, División de potencial, Shock psíquico, Coma psíquico, Poderes psíquicos en combate]
namespace: reglas
category: psiquicos
bookTheme: psychic
priority: 98
tldr: "Usar poderes psíquicos en combate tiene turno +20 (como desarmado), cuenta como una sola acción sin importar cuántos dividas (mín. +10 de Potencial por poder) y exige alcanzar al menos 10 % en la TDA con Proyección Psíquica (salvo Telepatía/Sentiente, que dan +60 a RP si no llegas). Fallar activa Fatiga: pierdes CV libres, luego Cansancio, y al bajar a 0 o menos tiras RP contra 100 (+10/negativo) o quedas en coma (muerte si fallas por > 80)."
tldrSteps:
  - "Declarar si divides el Potencial Psíquico entre varios poderes (mínimo +10 por poder; -25 al Potencial si realizas otra acción activa física/mágica)."
  - "Lanzar 1d100 + Potencial asignado (+ CV libres o Concentración declarados antes). Si el tramo es cursiva (Fatiga X), descontar X CV libres y luego Cansancio."
  - "Tirar Proyección Psíquica (o defender con Escudo Psíquico): se considera proyectil invisible (ceguera total a quien no vea matrices, salvo excepciones)."
  - "Si no alcanzas 10 % en la TDA, el poder no afecta (excepto Telepatía/Sentiente: el blanco gana +60 a RP)."
quickTable:
  caption: "Dificultades de Proyección Psíquica (Recuadro XIV) y Fatiga psíquica"
  headers: [Dificultad PP, Alcance máximo, Consecuencia de fallo / combate, Valor oficial]
  rows:
    - ["Rutinario (20)", "Uno mismo / contacto", "Acción física extra + poder", "-25 Potencial y -25 HA"]
    - ["Fácil (40)", "Hasta 5 m", "Iniciativa base de poder", "+20 (como desarmado)"]
    - ["Media (80)", "Hasta 20 m", "Defensa con HP sin parar ENE", "Imposible (0)"]
    - ["Difícil (120)", "Hasta 100 m", "No ve matrices (ataque invisible)", "Pen. de Cegado"]
    - ["Muy Difícil (140)", "Hasta 250 m", "Cansancio ≤ 0 (shock)", "RP vs 100 (+10/punto neg.)"]
    - ["Absurdo (180)", "Hasta 500 m", "Fallo RP en shock", "Coma (días = fracaso)"]
    - ["Casi Imp. / Imp.", "1 km / 10 km (sin visión)", "Fallo RP > 80", "Muerte cerebral"]
infobox:
  tipo: Reglas de combate
  subsistema: Poderes Psíquicos / Combate
  libroPrincipal:
    book: Core Exxet
    pages: "98–99, 210–211, 213"
    section: "Habilidades psíquicas en combate y Recuadro XIV"
  terminosClave: [Proyección Psíquica, Fatiga, División de Potencial, Escudo psíquico, RP]
  formulasRapidas:
    - etiqueta: División de Potencial
      formula: "Suma asignada ≤ Potencial total  |  Mínimo +10 por poder"
    - etiqueta: Shock por Cansancio ≤ 0
      formula: "RP vs 100 + (10 * |Cansancio negativo|)  [>80 fallo = muerte]"
authorFaqs:
  - id: faq-pp-telepatia-defensiva
    question: "¿Si un psíquico usa Telepatía/Sentiente y no alcanza el 10 % en la TDA, afecta igual?"
    summary: "Sí. El Complemento Web Vol. 2 aclara que Telepatía y Sentiente no fallan por no llegar al 10 %: simplemente el blanco recibe un +60 a su RP. Además, superar una Resistencia invisible no alerta automáticamente al objetivo (salvo matiz narrativo del DJ)."
    sourceRef: "Complemento Web Vol. 2, p. 2; El Círculo de Bardos, 21/08/2026"
    sourceType: complemento
    impact: aclara
  - id: faq-pp-dividir-patron
    question: "¿Al dividir el Potencial Psíquico entre varios poderes, el bono de un Patrón Mental se suma a cada copia?"
    summary: "No. Los bonos de Patrón Mental no se duplican en cada poder separado al dividir; en cambio, los bonos de artefacto o entorno sí pueden aplicar según su naturaleza."
    sourceRef: "El Círculo de Bardos, 15/08/2025"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-pp-natural-proyeccion
    question: "¿Poder Psíquico Natural permite usar HA/HD/PM en lugar de Proyección Psíquica?"
    summary: "No. Siempre usa Proyección Psíquica salvo que compres una tabla o habilidad específica que permita sustituirla."
    sourceRef: "El Círculo de Bardos, 20/09/2019"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-pp-visibles-balistica
    question: "¿Qué poderes psíquicos son visibles sin ver matrices y cómo funciona Balística?"
    summary: "Descarga de Energía y Cúpula de Energía sí son visibles para cualquiera (sin penalizador de Cegado). Además, el Complemento Web Vol. 2 aporta la tabla completa de Balística (20–440), precisando que el ataque en área inflige +50 % de daño adicional y puede pararse/esquivarse según reglas de área."
    sourceRef: "Complemento Web Vol. 2, p. 2 (Erratas Core pp. 207–209)"
    sourceType: complemento
    impact: errata
  - id: faq-pp-escudo-telequin
    question: "¿Se puede atacar con un arma adicional mientras te defiendes con un escudo sostenido por telequinesis menor?"
    summary: "No."
    sourceRef: "Compilación de los Foros, p. 34 (Armas Adicionales)"
    sourceType: foros
    impact: aclara
references:
  - book: Core Exxet
    pages: "98–99, 210–211, 213"
    section: "Combate psíquico, Fracaso psíquico y Recuadro XIV"
  - book: Complemento Web Vol. 2
    pages: "2"
  - book: Compilación de los Foros
    pages: "34"
  - book: El Círculo de Bardos
    pages: "20/09/2019; 15/08/2025; 21/08/2026"
status: revisado
lot: E
---

## Flujo en combate y división de potencial

- **Iniciativa y acciones:** usar poderes psíquicos equivale al combate desarmado (**`+20` [[iniciativa|Turno]]**). Puedes activar **varios poderes en un solo asalto** como una única acción dividiendo tu Potencial Psíquico libremente (mínimo **`+10` por poder**; p. ej. Potencial `+80` permite hasta 8 poderes a `+10`, o `20 / 20 / 40`).
- **Acciones mixtas:** ejecutar otra acción activa (p. ej. atacar físicamente) aplica **`-25` al Potencial** y **`-25` a HA**. La **Proyección Psíquica (`PP`)** nunca sufre penalizadores por acciones adicionales; sí le afectan *ceguera parcial/total* y penalizadores a *Toda Acción*.
- **Defensa rival:** todos los poderes psíquicos cuentan como **proyectiles disparados** (ver [[combate-a-distancia|Combate a Distancia]]). Sin ver matrices, el defensor aplica el penalizador de **Cegado** ([[estados-alterados|Tabla 43]]) y solo puede parar si es capaz de detener energía. Las `TA` no suelen proteger salvo que el poder lo indique.
- **Escudos psíquicos:** funcionan bajo las mismas reglas de [[escudos-y-defensa-magica|Escudos y Defensa Mágica]] (sin penalizador por ataques múltiples ni proyectiles; el desgaste resta daño base).

:::author-faq{id="faq-pp-dividir-patron"}:::
:::author-faq{id="faq-pp-natural-proyeccion"}:::
:::author-faq{id="faq-pp-escudo-telequin"}:::

## Fracaso psíquico, fatiga y shock mental

Cuando `1d100 + Potencial` cae en un tramo en cursiva (*Fatiga X*), el poder no surge y pagas **`X` CV libres**. Si no te quedan CV libres, la diferencia se descuenta de tu **[[cansancio-y-recuperacion|Cansancio]]** (afecta incluso a seres infatigables). Con **[[pifias-y-tiradas-abiertas|Pifia]]** (`1–3` o `1–2`), restas además el Nivel de Pifia al resultado final, agravando el tramo de fatiga.

Si la fatiga psíquica lleva tu Cansancio a **`0` o menos**: todos los poderes innatos se apagan de golpe y tiras **[[caracteristicas-y-resistencias|RP]] contra `100` (`+10` por cada punto negativo)**. Fallar te deja en **coma** tantos días como el nivel de fracaso; fallar por **más de `80` puntos** destruye la mente y causa la **muerte instantánea**. Ver el desglose completo en [[fracaso-fatiga-y-sobrecarga-psiquica|Fracaso, Fatiga y Sobrecarga Psíquica]].

## Alcances de Proyección Psíquica y excepciones (Recuadro XIV)

Fuera de combate o contra blancos inanimados, la Proyección Psíquica fija el alcance (`20` contacto hasta `440` `10 km` sin visión; ver *quickTable*). En **Telepatía** y **Sentiente**, el fallo en alcanzar el `10 %` no anula el efecto: concede **`+60` a la RP rival** (ver [[balistica-y-poderes-visibles|Balística y Poderes Visibles]]).

:::author-faq{id="faq-pp-telepatia-defensiva"}:::
:::author-faq{id="faq-pp-visibles-balistica"}:::

Consulta [[fundamentos-psiquicos|Fundamentos Psíquicos]], [[mantenimiento-y-poderes-innatos|Mantenimiento y Poderes Innatos]], [[fracaso-fatiga-y-sobrecarga-psiquica|Fracaso, Fatiga y Sobrecarga]], [[balistica-y-poderes-visibles|Balística y Poderes Visibles]] y [[nemesis|Némesis y el Vacío]] (donde un fallo por *Anulación de Matrices* **no** genera Fatiga).
