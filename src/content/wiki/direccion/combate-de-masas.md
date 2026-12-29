---
slug: combate-de-masas
title: Combate de Masas
aliases: [Combate de masas, Masas de enemigos, Enjambre, Batallón, Ejércitos Anima, Tabla 1 bono masa, Tabla 2 multiplicador daño masa]
namespace: reglas
category: direccion
bookTheme: dominus
priority: 91
tldr: "El Combate de Masas (LQC pp. 181–183) agrupa ejércitos o hordas como una sola entidad con Acumulación de Daño e inmunidad a críticos: suma PV redondeados abajo a 50 (10/25 sobre 100 miembros), aplica Tabla 1 (+30..+150 a HA) y Tabla 2 (×2..×25 daño de ataques en área), +50 % daño físico y ×2 sobrenatural, y defensas fijas sin tirada."
tldrSteps:
  - "Agrupar enemigos similares (Δ HA/HD ≤ 50; líderes aparte; máx. 10.000 por masa) sumando sus PV (redondeo abajo a 50)."
  - "Dividir el tamaño de la masa entre los objetivos que ataca para hallar su bono HA en la Tabla 1 (½ si está Desorganizada)."
  - "Fijar Defensa Final = media sin dado, TA media e Iniciativa media; los críticos nunca afectan a la masa."
  - "Resolver ataques en área multiplicando el daño base según Tabla 2 y Resistencias según el margen ±40."
quickTable:
  caption: "Tablas 1 y 2 de Combate de Masas (LQC pp. 181–182)"
  headers: [Enemigos (T1), Bono HA, Enemigos alcanzados (T2), Mult. Daño]
  rows:
    - ["3+ / 5+", "+30 / +50", "2–3 / 3–4", "×2 / ×3"]
    - ["10+ / 15+", "+70 / +90", "5–9 / 10–24", "×4 / ×5"]
    - ["25+ / 50+", "+110 / +130", "25–100 / 100+", "×10 / ×15"]
    - ["100+", "+150", "1.000+", "×25"]
infobox:
  tipo: Regla opcional de combate
  subsistema: Dirección / Combate (LQC)
  libroPrincipal:
    book: Los que Caminaron con Nosotros
    pages: "181–183"
    section: "Capítulo IV: Combate de Masas (Tablas 1–2)"
  terminosClave: [Masa de enemigos, Tabla 1, Tabla 2, Acumulación, Minimizar Daños, No Matar]
  formulasRapidas:
    - etiqueta: PV de masa (sin Acumulación)
      formula: "sum(floor50(PV)) [miembros >100: +10 PV si <250, +25 si ≥250]"
    - etiqueta: PV de masa (con Acumulación)
      formula: "floor100(PV) + (n-1)*floor100(PV)/2 [>50: +100 si <1000, +250 si ≥1000]"
references:
  - book: Los que Caminaron con Nosotros
    pages: "181–183"
    section: "Combate de Masas (Tablas 1–2)"
status: revisado
lot: R12A
---

## Estadísticas y resolución de masas (pp. 181–182)

- **Daño e Iniciativa:** `+50 %` al daño base físico medio, **`×2`** en conjuros/poderes sobrenaturales. **Defensa:** valor fijo medio (sin tirada; nunca penaliza por ataques múltiples, pero conserva limitaciones como no parar `ENE`). **Inmune a críticos.**
- **Ataques en área (*Tabla 2*):** un arma *Pequeña* barre `2–3`, *Media* `3–4`, *Grande* `~5`; poderes en área sin formación cerrada alcanzan `5–10` blancos por cada `10 m` de radio. Nunca puede aplicarse un multiplicador mayor que el número real de miembros restantes.
- **Resistencias en área (un solo objetivo no afecta a una masa):** **`>+40`** ilesa; **`+1..+40`** ½ penalizadores (abajo) o `⅓` bajas; **`-1..-40`** ½ penalizadores (arriba) o `⅔` bajas; **`<-40`** efecto pleno.

## Poderes, maniobras y masas enfrentadas (p. 183)

- **Múltiples ataques y poderes:** cada ataque natural recibe el bono de *Tabla 1*; los efectos con Resistencia lanzados por la masa suben **`+20`** (`≤10`) o **`+50`** (`>10`). Reserva media de Zeón/Ki/CV.
- **Maniobras exclusivas:** *Minimizar Daños* (**`-20 HA`**) y *No Matar* (**`-50 HA`**, deja inconscientes o heridos leves).
- **Desorganización y Masas vs. Masas:** masas caóticas dividen a la **mitad** el bono de *Tabla 1*. Dos masas chocando atacan a la vez con un bono táctico/terreno de **`+10 a +100`** para el bando favorecido. Máximo recomendado: **`10.000`** miembros por masa (dividir ejércitos mayores en batallones).

Consulta [[combate-dramatico|Combate Dramático]] y [[acumulacion-de-dano|Acumulación de Daño]].
