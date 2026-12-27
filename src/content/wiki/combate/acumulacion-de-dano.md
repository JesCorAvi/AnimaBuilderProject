---
slug: acumulacion-de-dano
title: Acumulación de Daño
aliases: [Seres con acumulación, Sin defensa, Absorción directa, Criaturas grandes]
namespace: reglas
category: combate
bookTheme: core
priority: 88
tldr: Modalidad defensiva de grandes animales y criaturas sobrenaturales. No tiran Parada ni Esquiva ni pierden su acción al ser heridos; simplemente restan su Absorción directa al Ataque Final. Los críticos reducen su nivel a la mitad (incluso ≤ 200) y los ataques en área que cubran ≥ ½ del cuerpo causan doble daño.
tldrSteps:
  - El atacante tira 1d100 + HA y resta directamente la Absorción (20 + TA × 10) de la criatura.
  - La criatura nunca es puesta a la defensiva ni gana bonos de contraataque; actúa en su iniciativa.
  - "Con Sorpresa: la Absorción se reduce a la mitad."
  - "Si sufre un crítico: Nivel de Crítico ÷ 2; fracaso > 50 le impide actuar ese asalto."
quickTable:
  caption: Diferencias frente al combate estándar
  headers: [Aspecto, Combate normal, Acumulación de daño]
  rows:
    - ["Defensa", "1d100 + HP o HE", "Sin tirada (solo Absorción)"]
    - ["Puesto a la defensiva", "Sí si impacta", "No (salvo crítico > 50)"]
    - ["Contraataque", "Acción Respuesta (+½)", "No dispone de contraataque"]
    - ["Sorpresa", "-90 HD", "Absorción ×½"]
    - ["Ataque en área (≥ ½ cuerpo)", "Daño ×1", "Daño ×2"]
    - ["Nivel de crítico", "÷2 solo exceso > 200", "Siempre ÷2"]
infobox:
  tipo: Regla especial
  subsistema: Combate y Bestiario
  libroPrincipal:
    book: Core Exxet
    pages: "97"
    section: "La Acumulación de Daño en combate"
  terminosClave: [Acumulación, Absorción, Crítico, Área, Bestiario]
  formulasRapidas:
    - etiqueta: Resultado neto
      formula: "Ataque Final - Absorción  (con Sorpresa: - Absorción / 2)"
    - etiqueta: Regeneración
      formula: "PV regenerados × 5"
authorFaqs:
  - id: faq-acum-total-def
    question: "¿Un ser con Acumulación de Daño puede usar Ataque Total o Defensa Total?"
    summary: "No, porque no puede modificar su habilidad defensiva."
    sourceRef: "El Círculo de Bardos, 13/01/2011 (Arcana Exxet)"
    sourceType: circulo_bardos
    impact: aclara
references:
  - book: Core Exxet
    pages: "59, 97"
    section: "Recuperación y La Acumulación de Daño en combate"
  - book: El Círculo de Bardos
    pages: "13/01/2011"
status: revisado
lot: A
---

## Cómo resolver golpes contra Acumulación

Muchos jefes, constructos y criaturas colosales del Bestiario confían en su masa física en lugar de [[ataque-y-defensa|Parada o Esquiva]].

- **Impacto directo:** resta la **Absorción** (`20 + TA × 10`, ver [[dano-y-armadura|Daño y Armadura]]) directamente al `Ataque Final` del agresor.
- **Sin pérdida de acción:** recibir impactos o daño normal no detiene sus acciones activas, aunque tampoco obtiene bonos de contraataque.
- **Sorpresa:** reduce su **Absorción a la mitad**; si no sabe dónde está el atacante (ej. ataque oculto por espalda), tampoco puede devolver el golpe ese asalto.
- **Escudos sobrenaturales:** puede usarlos con **`-80` a su Proyección**, pero si el escudo es superado sí pierde su acción ese asalto.
- **[[criticos-y-localizaciones|Críticos]]:** siguen exigiendo `≥ 50 %` de PV actuales, pero el **Nivel de Crítico se divide por 2** incluso antes de llegar a `200`; un fracaso `> 50` le impide actuar ese asalto.
- **Área masiva:** cualquier ataque en área que cubra al menos la **mitad de su cuerpo** inflige el **doble de daño**.
- **Regeneración:** multiplica por **`5`** los PV curados por [[cansancio-y-recuperacion|Regeneración]].
- **Maniobras inútiles:** *Inutilizar* no afecta a criaturas con acumulación; los modificadores de [[modificadores-de-situacion|Tabla 43]] sí afectan a su ataque.

:::author-faq{id="faq-acum-total-def"}:::

:::catalog{type="bestiary-group" title="Consulta criaturas con Acumulación en el Bestiario"}:::

Ver también [[creacion-de-seres-y-monstruos|Creación de Seres y Monstruos]] y [[taxonomia-de-seres-sobrenaturales|Taxonomía de Seres Sobrenaturales]].
