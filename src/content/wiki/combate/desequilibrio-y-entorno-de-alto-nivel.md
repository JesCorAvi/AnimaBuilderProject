---
slug: desequilibrio-y-entorno-de-alto-nivel
title: Desequilibrio, Impactos y Entorno de Alto Nivel
aliases: [Desequilibrio de atributos, Impactos, Dominus Tabla 2, Dominus Tabla 3, Dominus Tabla 4, Terremotos, Entorno de alto nivel, Grados de combate, Penetración de escudos]
namespace: reglas
category: combate
bookTheme: dominus
priority: 87
tldr: "Dominus Exxet (pp. 9–11): Desequilibrio (DES+AGI rival supera en >7 → +10/pto a toda acción física enfrentada), Tablas 2–3 de Impactos (distancias de 1 m a 25+ km, Grados 1–5 con Acrobacias/Saltar para reducir), Tabla 4 de Terremotos (FUE 16–20 con Zen), 4 Grados de entorno según Habilidad Base (150+/200+/300+/400+) y +10 daño a escudos sobrenaturales por cada TA penetrada."
tldrSteps:
  - "Desequilibrio: comparar (DES + AGI) finales; si la ventaja supera 7, sumar +10 por cada punto extra sobre 7 (no aplica a PM/PP)."
  - "Impactos (T2–3): cruzar fracaso en FUE y FUE del golpe; permitir Acrobacias/Saltar sobre Muy Difícil para bajar grados y restar TA CON × 10."
  - "Terremotos (T4, FUE 16+ con Zen): acción completa golpeando el suelo; obliga control de AGI en el radio."
  - "Entorno (HB 150–400+): aplicar efectos colaterales según la Habilidad Base (no por abiertas ni Técnicas)."
quickTable:
  caption: "Grados de daño por Impacto (T3) y Entorno de alto nivel"
  headers: [Grado, Daño Impacto (T3), Entorno (HB base), Efecto colateral]
  rows:
    - ["G1 / 1.º", "Incluido en golpe", "HB 150+", "Muebles rotos, tajos en muros"]
    - ["G2 / 2.º", "5 a 10 PV", "HB 200+", "Borrones; muros y techos vuelan"]
    - ["G3 / 3.º", "10 a 50 PV", "HB 300+", "5–25 m: atq. 240 c/4–5 as. (½ daño)"]
    - ["G4 / 4.º", "50 a 100 PV (+crít. ×2)", "HB 400+", "Cientos m: atq. 280–320 c/4–5 as."]
    - ["G5", "100 a 250 PV (RF o muere)", "—", "Inhumano: RF a la mitad"]
infobox:
  tipo: Reglas épicas
  subsistema: Combate (Dominus Exxet)
  libroPrincipal:
    book: Dominus Exxet
    pages: "9–11"
    section: "Desequilibrio, Impactos (T2–3), Terremotos (T4) y Entorno"
  terminosClave: [Desequilibrio, Impactos, Tabla 2, Tabla 3, Tabla 4, Terremotos, Grados de entorno, Escudos sobrenaturales]
  formulasRapidas:
    - etiqueta: Desequilibrio (DES + AGI)
      formula: "Si diff > 7: Bono = (diff - 7) × +10 (solo físico)"
    - etiqueta: Penetración de escudos
      formula: "+10 daño al escudo por cada -1 TA que aplica el ataque"
references:
  - book: Dominus Exxet
    pages: "9–11"
    section: "Desequilibrio, Tablas 2–4 y Entorno de alto nivel"
status: revisado
lot: R5
---

## Desequilibrio excesivo en atributos

Cuando existe una brecha física abismal entre dos combatientes, se compara la suma **`DES + AGI`** final (incluyendo penalizadores de armadura): si un luchador supera al otro por **más de `7` puntos**, obtiene **`+10` a toda acción física enfrentada por cada punto por encima de `7`** (ej. `Éxodo` `30` vs `Celia` `19` → diferencia `11` → **`+40`**). No se aplica a `Proyección Mágica` ni `Psíquica` (*Dominus Exxet*, p. 9).

## Impactos y distancias (Tablas 2 y 3)

| Fracaso FUE | FUE 6–9 | FUE 10–12 | FUE 13–14 | FUE 15–16 | FUE 17–18 | FUE 19–20 |
| --- | --- | --- | --- | --- | --- | --- |
| **`-1`** | `1–3 m` (G1) | `5–10 m` (G1) | `10–15 m` (G2) | `15–30 m` (G2) | `30–50 m` (G3) | `50–100 m` (G4) |
| **`-2`** | `2–4 m` (G1) | `7–15 m` (G1) | `15–30 m` (G2) | `30–50 m` (G3) | `50–150 m` (G3) | `100–500 m` (G4) |
| **`-3 / -4`** | `3–6 m` (G1) | `10–20 m` (G2) | `30–50 m` (G3) | `50–100 m` (G3) | `150–500 m` (G4) | `500 m–1 km` (G4) |
| **`-5 / -6`** | `5–10 m` (G1) | `15–25 m` (G2) | `50–80 m` (G3) | `100–200 m` (G4) | `500 m–1 km` (G4) | `1–5 km` (G5) |
| **`-7 / -8`** | `7–15 m` (G1) | `20–35 m` (G2) | `80–120 m` (G3) | `200–500 m` (G4) | `1–5 km` (G5) | `5–25 km` (G5) |
| **`-9+`** | `10–20 m` (G2) | `30–50 m` (G2) | `120–150 m` (G4) | `500 m–1 km` (G4) | `5–25 km` (G5) | `25+ km` (G5) |

- **Mitigación:** cada escalón de dificultad superado con *Acrobacias* o *Saltar* por encima de **Muy Difícil** baja **`1` Grado**. La `TA CON` resta `10` de daño por punto; en seres con [[acumulacion-de-dano|Acumulación de Daño]], el daño se multiplica por su múltiplo.
- **Grado 4:** crítico automático con Nivel basado en el **doble del daño recibido**. **Grado 5:** `RF` contra el daño sufrido o muerte automática (dificultad `÷2` si posee capacidades inhumanas).

## Terremotos (Tabla 4 — FUE 16+ y Zen)

Golpear el suelo como **acción completa** (sin ataques extra) genera sacudidas sísmicas:

| FUE | Radio | Control AGI | Duración | Daño a estructuras (Barrera de Daño) |
| ---: | --- | ---: | --- | --- |
| **`16`** | `50 m` | `+2` | `1` asalto | Sin daño estructural |
| **`17`** | `500 m` | `0` | `2` asaltos | Destruye Barrera `≤ 40` |
| **`18`** | `1 km` | `-1` | `3` asaltos | Destruye `≤ 60`; resto como conjuro *Terremoto* |
| **`19`** | `5 km` | `-2` | `5` asaltos | Destruye `≤ 80`; resto como conjuro *Terremoto* |
| **`20`** | `20 km` | `-4` | `10` asaltos | Destruye `≤ 100`; resto como conjuro *Terremoto* |

## Entorno de alto nivel y penetración de escudos

Solo se evalúa la **Habilidad Base** (no bonos de Técnicas ni tiradas abiertas):

- **1.º (`150+`):** destrozo de mobiliario y marcas en muros. **2.º (`200+`):** borrones visuales; se parten árboles y muros.
- **3.º (`300+`):** en `5–25 m`, quienes no promedien `> 140` o carezcan de *Inhumanidad* sufren cada `4–5` asaltos un ataque `240` (`½` del menor daño base).
- **4.º (`400+`):** en cientos de metros, quienes no tengan *Maestría* o *Zen* sufren cada `4–5` asaltos ataques `280–320` (`½` daño base).
- **Contener el poder:** si ambos declaran contenerse, baja `1` grado; si solo uno lo intenta, aplica **`-40`** a su habilidad de combate.
- **Penetrar escudos sobrenaturales:** todo ataque que reduzca la `TA` del rival (calidad, Técnicas de Ki, etc.) inflige **`+10` puntos de daño adicional por cada `TA` reducida** al impactar contra [[escudos-y-defensa-magica|escudos sobrenaturales]].
