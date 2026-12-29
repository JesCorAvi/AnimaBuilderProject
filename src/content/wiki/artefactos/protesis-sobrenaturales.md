---
slug: protesis-sobrenaturales
title: Prótesis Sobrenaturales y Cirugía
aliases: [Prótesis, Prótesis mágicas, Tabla 11 Prótesis, Implante mágico, Miembro protésico, Órgano protésico, Cirugía prótesis]
namespace: reglas
category: artefactos
bookTheme: core
priority: 87
tldr: "Prometheus Exxet (p. 031, Tabla 11) permite fabricar prótesis para miembros, órganos sensitivos e internos (calidad Inferior Nv 2, Perfecta Nv 3 o Superior Nv 3), con Armadura 4 no energética en extremidades. Implantarlas exige Medicina (140–240; cirugía +40): fallar degrada la pieza, causa inconsciencia por RF o mata en operaciones."
tldrSteps:
  - "Crear el artefacto eligiendo tipo (Miembro, Órgano Sensitivo u Órgano Interno) y calidad (Inferior, Perfecta o Superior)."
  - "Añadir opcionalmente Tacto (+20 PP) o Arma Natural (+30 PP) en extremidades."
  - "Ejecutar la operación con Medicina contra la Tabla 11 (+40 si especialista en cirugía; -80/-40 a +20/+40 según equipo)."
  - "En caso de fallo, resolver Fallo menor (1–20), completo (21–40, RF 140), absoluto (41–80, RF 160) o Desastre (81+, muerte)."
quickTable:
  caption: "Tabla 11: Dificultades de Medicina y costes PP — Prometheus Exxet p. 031"
  headers: [Zona implantada, Medicina, Fallo (diferencia), Efecto]
  rows:
    - ["Gusto / Mano o Pie", "140 / 160", "1–20 (Menor)", "Queda implantada como Inferior"]
    - ["Brazo/pierna / Olfato", "180", "21–40 (Completo)", "Sin implantar; RF 140 (fallo >60 muere)"]
    - ["Brazos+torso / Piernas+cadera", "200", "41–80 (Absoluto)", "Dañada + irrecuperable; RF 160"]
    - ["Oído / Otros órganos", "200", "81+ (Desastre)", "Muerte inmediata en quirófano"]
    - ["Pulmones / Corazón / Vista", "220 / 240 / 240", "Equipo", "-80/-40 inad. | +0 adec. | +20/+40 exc."]
infobox:
  tipo: Regla de artefacto y cirugía
  subsistema: Artefactos / Medicina (Prometheus)
  libroPrincipal:
    book: Prometheus Exxet
    pages: "031"
    section: "Faceta Esotérica: Prótesis (Tabla 11)"
  terminosClave: [Prótesis, Tabla 11, Medicina, Cirugía, Armadura 4, RF]
  formulasRapidas:
    - etiqueta: Bono de cirugía
      formula: "+40 Medicina si el médico está especializado en cirugía"
references:
  - book: Prometheus Exxet
    pages: "031"
    section: "Prótesis y Operaciones para implantar prótesis (Tabla 11)"
status: revisado
lot: R10
---

## Costes en PP de las prótesis (p. 031)

| Tipo | Inferior (**Nv 2**) | Perfecta (**Nv 3**) | Superior (**Nv 3**) | Efecto diferencial |
| --- | --- | --- | --- | --- |
| **Miembro** (brazo/pierna) | `100 PP` | `60 PP` | `200 PP` | Inferior `-20` / `-2` atr.; Superior `+2` AGI/DES/FUE. **TA 4** no energética |
| **Órgano sensitivo** (ojo, oído...) | `80 PP` | `50 PP` | `150 PP` | Inferior `-20` / `-2` atr.; Superior `+2` atributo vinculado |
| **Órgano interno** (corazón, pulmón...) | `120 PP` | `80 PP` | `250 PP` | Inferior penaliza Cans./RV/`-1 CON`; Superior mejora |

**Modificadores de miembro:** *Tacto* (`+20 PP`, el creador decide si siente dolor) y *Arma natural* (`+30 PP`, cuchillas, garras, etc.). Pueden añadirse otros poderes de artefacto con normalidad.

## Procedimiento quirúrgico (Tabla 11)

Tras fabricar la prótesis, implantarla exige un control de **Medicina** (ver *quickTable*). Una especialización en **cirugía** otorga **`+40`**; el equipo varía de **`-80/-40`** (inadecuado) a **`+20/+40`** (excepcional).

- **Fallo menor (`1–20`):** la prótesis se injerta pero degenera a calidad **Inferior**.
- **Fallo completo (`21–40`):** no se implanta; [[caracteristicas-y-resistencias|RF `140`]] (si falla por `<60`, inconsciente tantos días como fracaso; si falla por `≥60`, **muere**).
- **Fallo absoluto (`41–80`):** prótesis destruida y la zona queda inapta para prótesis futuras; **RF `160`** (misma regla de coma/muerte).
- **Desastre (`81+`):** muerte inevitable en la mesa de operaciones.

Consulta [[faceta-esoterica-ego-y-portales|Faceta Esotérica, Ego y Portales]] y [[creacion-y-forja-de-artefactos|Creación y Forja de Artefactos]].
