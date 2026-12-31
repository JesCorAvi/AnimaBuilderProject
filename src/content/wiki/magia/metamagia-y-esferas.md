---
slug: metamagia-y-esferas
title: Metamagia y Esferas (Arcana Shephirah)
aliases: [Metamagia, Arcana Shephirah, Arcana Shepirah, Esferas metamágicas, Bellum Domini, Potestas Archanum, Esoteros Archanum, Cognos Archanum, Zeon Ilimitado, Doble Daño, Doble Conjuro, Bucle Existencial]
namespace: reglas
category: magia
bookTheme: arcana
priority: 96
tldr: "Arcana Exxet permite gastar Nivel de Magia (NM) en esferas conectadas del árbol Arcana Shephirah (68 nodos en 4 ramas). Debes empezar en una única esfera sin requisito de nivel y avanzar solo a nodos unidos por línea directa, cumpliendo siempre el requisito de Nivel y el coste de NM."
tldrSteps:
  - "Elegir un único punto de inicio en el árbol que no tenga requisito de nivel (no puede abrirse un segundo inicio más tarde)."
  - "Pagar su coste en NM (no PD); estudiar cada esfera equivale a un conjuro de nivel 10 × Requisito de nivel."
  - "Expandirse únicamente hacia esferas adyacentes conectadas por línea directa."
  - "Acumular múltiples esferas del mismo tipo para desbloquear sus grados superiores (Básico/Avanzado/Arcano)."
quickTable:
  caption: Esferas Metamagister y clave de las 4 ramas (Arcana Exxet pp. 022–029)
  headers: [Esfera clave, Rama, Coste NM, Efecto resumido]
  rows:
    - ["Doble Daño", "Bellum Domini", "20", "Duplica el daño base (sin otros bonos)"]
    - ["Zeón Ilimitado", "Potestas Archanum", "20", "Gasta ½ Zeón tras acumular valor pleno"]
    - ["Mantenimiento Añadido", "Esoteros Archanum", "20", "Asalto→cada 5 turnos; diario→semanal (POD/2)"]
    - ["Alta Magia", "Cognos Archanum", "20", "Permite Alta Magia sin Gnosis 25 (coste/mant. ×2)"]
    - ["Doble Conjuro", "Cognos Archanum", "20", "2 conjuros/asalto (≤ACT base) por ×2 Zeón"]
    - ["Bucle Existencial", "Esoteros Archanum", "15–25", "100 Zeón/asalto aislado (2 o 5 asaltos; solo magia)"]
infobox:
  tipo: Progresión avanzada
  subsistema: Magia (Arcana Exxet)
  libroPrincipal:
    book: Arcana Exxet
    pages: "020–029"
    section: "Capítulo III: Las Ventajas Metamágicas"
  terminosClave: [Arcana Shephirah, Esfera metamágica, Bellum Domini, Potestas, Esoteros, Cognos]
  formulasRapidas:
    - etiqueta: Proyección Determinada
      formula: "10→120, 20→140, 40→180, 60→240, 80→280, 100→320, 200→440"
    - etiqueta: Magia Combinada (INT)
      formula: "max(INT) + bono grupo (Tabla 10: 2→+0 .. 101+→+9)"
authorFaqs:
  - id: faq-meta-bucle-ki-psi
    question: "¿El Bucle Existencial permite acumular Ki o concentrarse para poderes psíquicos?"
    summary: "No. El tiempo aislado dentro de un Bucle Existencial sirve únicamente para magia."
    sourceRef: "El Círculo de Bardos, 19/04/2019 (Animaladas 2019)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-meta-proy-predet
    question: "¿Proyección Mágica Determinada se paga en cada defensa de un escudo mantenido?"
    summary: "No. Solo se abona una única vez al lanzar el conjuro; el valor fijado permanece activo mientras el escudo no se cancele o destruya."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
  - id: faq-meta-magia-vital-retro
    question: "¿Cómo funciona Magia Vital en la edición previa vs. Core Exxet?"
    summary: "En Core Exxet suma +20/+40/+60/+80 PV (1 esfera) o el doble (2 esferas), nunca sobre curaciones porcentuales. En la edición antigua (+50%/×2) lo detalla Complemento Web Vol. 3 p. 5."
    sourceRef: "Arcana Exxet, p. 026; Complemento Web Vol. 3, p. 5"
    sourceType: complemento
    impact: matiza
references:
  - book: Arcana Exxet
    pages: "020–029"
    section: "Arcana Shephirah y las cuatro ramas"
  - book: Complemento Web Vol. 3
    pages: "5"
  - book: El Círculo de Bardos
    pages: "13/01/2011; 19/04/2019"
catalogRefs:
  - metamagic-nodes
status: revisado
lot: C
---

## Reglas del árbol Arcana Shephirah

*(El árbol interactivo de 68 esferas se usa directamente en la pestaña **Metamagia** de la ficha web.)*

- **Inicio único:** incluso si entras a nivel alto, solo puedes empezar en una esfera **sin requisito de nivel** y no podrás abrir un segundo punto de origen después.
- **Adyacencia obligatoria:** cada nueva esfera debe estar conectada directamente por una línea con otra ya dominada, pagar su coste en **NM** y cumplir su requisito de nivel.
- **Acumulación:** el orden en el árbol no cambia el efecto; poseer 2 o 3 esferas del mismo nombre potencia su rango (ej. *Erudición Ofensiva*: `+20/+40/+60` Zeón extra a PM; no se apila con el conjuro de LA homónimo).

## Las cuatro ramas y esferas destacadas

1. **Bellum Domini (combate):** *Escudos Potenciados* (aguante `×2/×3`), *Precisión Mística* (`Preciso`; en área con 2 esferas), *Incremento Destructivo* (`+10/+20/+30/+40` o doble al daño base), *Área Potenciada* (`+50%`/`×2`, sin ampliar alcance), *Eliminar Protección* (`1 TA` cada `10 Zeón`, tope `20/40/60`), *Erudición Ofensiva/Defensiva* (`20/40/60`) y *Doble Daño*.
2. **Potestas [[logias-perdidas|Archanum]] (Zeón y sinergia):** *[[magia-combinada|Magia Combinada]]* (diferencia máx. PM `100`, cada mago aporta ≥ ½ del coste base, usa turno más lento y PM más alta), *Efectos Persistentes* (repetir RM cada `10` asaltos en vez de `5`), *[[lanzamiento-y-proyeccion-magica|Proyección Mágica]] Determinada* (sin tirar dado ni modificadores), *Explotación de la Energía Física* (`+25/+40 ACT` por Cansancio), *Regeneración Zeónica Avanzada* (`+10/+20/+30` base antes de multiplicadores), *Elevación* (trance `×2` regen., `-200 Adv.`), *Avatar* (intangible, daño a Zeón, `+50 ACT`, `+20 Res.`, gasta ½ Zeón actual, dura `POD` asaltos) y *Zeón Ilimitado*.
3. **Esoteros Archanum (manipulación arcana):** *Seguridad Defensiva* (pifia no anula escudo al lanzarlo), *Magia Vital*, *Sentir la Magia* (`+1 grado` VM), *Magia Oculta* (`½` pen. acumulando; `-120` a quien te detecta), *Bucle Existencial* (`100 Zeón/asalto`, máx. `2/5` asaltos, sin efecto ante Gnosis `≥40`), *Control del Espacio* (`+10 Zeón` elige blancos en área), *Control de la Energía* (`+10 Zeón` daña/detiene energía), *Aguante al Daño Sobrenatural* (½ daño mágico a Zeón; falla si agresor tiene `+20` Gnosis), *Transmisión de Magia* (a `Presencia` metros), *Forzar Velocidad* (`20/40/60 Zeón` → bono a Turno), *Doble Conjuro Innato* y *Mantenimiento Añadido*.
4. **Cognos Archanum (maestría de conjuros):** *Concentración Mística* (½ dif. *Resistir el Dolor*), *Conjuro Especialista* (`+10 ACT` y `+1 INT` al elegido), *Romper Resistencias* (`+5/+10 RM` cada 50 % daño), *Distancia Incrementada* (`×2/×4` alcance de PM), *Enlazar Conjuros* (daño mayor + ½ menor; anímicos en orden elegido; área anímica `-50 RM`), *Maximización de Conjuros* (`+1 INT` general), *Doble Conjuro*, *Conjuro Innato Superior* (innatos mientras acumulas) y *Alta Magia*.

:::author-faq{id="faq-meta-bucle-ki-psi"}:::
:::author-faq{id="faq-meta-proy-predet"}:::
:::author-faq{id="faq-meta-magia-vital-retro"}:::

## Resumen en vivo (metamagic.json)

:::catalog{type="metamagic-nodes" title="Esferas del Arcana Shephirah agrupadas desde metamagic.json" limit="40"}:::

Ver también [[fundamentos-de-la-magia|Fundamentos de la Magia]] y [[alta-magia-rituales-y-grimorios|Alta Magia, Rituales y Grimorios]].
