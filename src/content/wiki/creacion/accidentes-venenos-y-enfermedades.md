---
slug: accidentes-venenos-y-enfermedades
title: Accidentes, Venenos y Enfermedades
aliases: [Caída, Caídas, Asfixia, Ahogamiento, Falta de aire, Trampas, Veneno, Venenos, Antídotos, Enfermedad, Enfermedades, Fuego, En llamas, Prendido, Ardiendo, Calcinado, Electricidad, Frío extremo, Edad]
namespace: reglas
category: creacion
bookTheme: core
priority: 94
tldr: "Reglas de peligro del Capítulo 14: Caídas (control de Acrobacias frente a Tabla 71, TA CON), Falta de aire (CON cada 30 s, luego RF 80 cada 3 asaltos), Trampas (nivel 10–100), Venenos (RV = Nivel×2), Enfermedades (RE diaria; curar exige +40) y efectos de Calor/Frío/Electricidad."
tldrSteps:
  - "Caída: Acrobacias vs dificultad; si falla, (diferencia − Absorción CON) % del daño base."
  - "Asfixia: CON cada 10 asaltos (-1 acumulable); al fallar, RF 80 cada 3 asaltos (-5 acum.), inconsciente y muerte."
  - "Veneno: RV = Nivel × 2 (efectos extra -20 RV); antídoto específico anula, genérico da 1 nueva RV con ±2×dif."
  - "Enfermedad: RE diaria; solo se cura del todo al superar por +40 puntos."
quickTable:
  caption: Daños de caídas (Tabla 71) y combustión (Tabla 76)
  headers: [Altura (Dif.), Daño base, Fuego (PV+1d100), Estado / Daño]
  rows:
    - ["2 m (FAC 40)", "20", "100–179", "Prendido (0 PV/as.)"]
    - ["5 m (MED 80)", "40", "180–239", "Ardiendo (10 PV/as.)"]
    - ["10 m (DIF 120)", "60", "240–299", "En llamas (25 PV/as.)"]
    - ["20 m (ABS 180)", "100", "300+", "Calcinado (50 PV/as., sin TA)"]
    - ["30 m (CIM 240)", "120", "Frío / Elec.", "RF vs daño sufrido"]
    - ["50 m+ (IMP/INH)", "140 / 160", "Veneno / Enf.", "RV o RE = Nivel × 2"]
infobox:
  tipo: Peligros ambientales
  subsistema: Estados y Accidentes
  libroPrincipal:
    book: Core Exxet
    pages: "230–235"
    section: "Capítulo 14: Estados y Accidentes (Tablas 71–79)"
  terminosClave: [Caída, Asfixia, Veneno, RV, Enfermedad, RE, Fuego, Frío, Electricidad]
  formulasRapidas:
    - etiqueta: RV / RE según Nivel de toxina o enfermedad
      formula: "Dificultad = Nivel × 2  (Nivel 10..100 → RV/RE 20..200)"
    - etiqueta: Combustión (Tabla 76)
      formula: "PV de fuego + 1d100 (sin abierta)  [acum.: ÷5]"
authorFaqs:
  - id: faq-acc-negativo-global
    question: "¿Cómo afecta un negativo a toda acción a la Iniciativa, ACT, Ki y controles de característica?"
    summary: "Reduce la Iniciativa a la mitad, el ACT a la mitad (redondeado arriba en ×5), y baja en 1 todas las características, Movimiento, Índice de Peso y Acumulaciones de Ki por cada -20. No afecta a las Resistencias."
    sourceRef: "Core Exxet, p. 230 (Efectos: Negativo a toda acción)"
    sourceType: complemento
    impact: aclara
  - id: faq-acc-res-auto
    question: "¿Cuándo se supera automáticamente una RV, RE o RF?"
    summary: "La fe de erratas del Core Exxet precisa que basta con que la Resistencia base supere la dificultad del control (no hace falta superarla por +20)."
    sourceRef: "Complemento Web Vol. 3, p. 2 (Errata Core p. 8)"
    sourceType: complemento
    impact: errata
references:
  - book: Core Exxet
    pages: "230–235"
    section: "Capítulo 14: Tablas 71–79"
  - book: Complemento Web Vol. 3
    pages: "2"
status: revisado
lot: B
---

## Caídas y falta de aire

- **Caídas (*Tabla 71*):** control de `Acrobacias` (o `Saltar` con `+1` grado de dificultad) frente a la altura. Si falla, trata `(dificultad - resultado)` como un ataque del que se resta la **Absorción `CON`** (ver [[dano-y-armadura|Daño y Armadura]]). Los pinchos/superficies hostiles suman `+10` a `+40` al daño base o cambian el crítico.
- **Asfixia / falta de aire:** cada **`10` asaltos (`30 s`)** haz un control de `CON` (`-1` acumulable tras cada éxito; `-3` inicial si no cogiste aire). Al fallar, tira **`RF` contra `80` cada `3` asaltos** (`-5` acumulable; recupera `10/asalto` al respirar): el 1.er fallo deja inconsciente y el 2.º mata.

## Venenos (`RV`) y enfermedades (`RE`)

Ambos usan escala de **Nivel `10` a `100`**, donde la Resistencia base es **`Nivel × 2`** (`20` a `200`, ver [[caracteristicas-y-resistencias|Características y Resistencias]]).

- **Venenos (*Tablas 73–74*):** inoculación cada `5` asaltos máx. (activación base `1 h`, duración = `horas` igual al fracaso de `RV`). Modificadores al nivel (no alteran la `RV` base): *Mortal* `+10`, *Coma/parálisis completa* `+5`, *Rápido* `+5`, *Automático* `+10`, *Duración larga* `+5` (días en vez de horas), *Contacto/inhalación* `+10`, *Retardado* `-10`, *Efecto añadido* `+5` (`-20` RV en efectos extra; muerte siempre la más baja). **Inmunidad a venenos naturales:** cubre hasta nivel `70` (Gnosis `≤ 25` y no mágico).
- **Antídotos:** específicos anulan si se aplican a tiempo; genéricos dan **1 sola nueva `RV`** con bono/penalizador de **`2 × (nivel antídoto − nivel veneno)`**.
- **Enfermedades (*Tabla 75*):** pasar la `RE` diaria solo alivia síntomas; para **curarse definitivamente** hay que superar la `RE` por **`+40`**. Modificadores: *Contagiosa* `+10`, *Plaga* `+20` (`50 m` o lugar habitado `> 3 h`).

## Daños elementales especiales y edad

| Elemento | Efecto secundario adicional (no provoca sangrado) |
| --- | --- |
| **Frío** | `RF` vs daño recibido → negativo = fracaso (`-5/asalto`); curación **×2 tiempo** (*seres con acumulación ÷5*). |
| **Electricidad** | `RF` vs daño recibido → negativo = fracaso (`-10/asalto`); fallar por `> 60` deja **inconsciente**. |
| **Calor / Fuego** | Curación **×2 tiempo**. Combustión (*Tabla 76*): `daño + 1d100` sin abierta (`+10..40` ropa inflamable, `-60` ignífuga, `-20` por intensidad reducida, `÷5` si acumulación). Cada asalto sin apagar sube `+10`. TA calor reduce `2 PV/pto` en *Ardiendo/En llamas* (no en *Calcinado*). |

- **Intensidades (*Tablas 77–79*):** el daño base de fuego o electricidad es **`Intensidad × 5`** (ej. antorcha `3 → 15`, hoguera `5 → 25`, incendio de casa/rayo `20 → 100`, volcán `50 → 250`).
- **Edad:** desde los `60` años humanos (`-2` a atributos físicos); desde los `80` (`-4` físicos y `-60` a acciones físicas).

Para ver el catálogo completo de estados alterados en vivo (`Miedo`, `Terror`, `Dolor`, `Parálisis`, `Sangrado`), consulta [[estados-alterados|Estados Alterados]] y [[cansancio-y-recuperacion|Cansancio y Recuperación]].

:::author-faq{id="faq-acc-negativo-global"}:::
:::author-faq{id="faq-acc-res-auto"}:::
