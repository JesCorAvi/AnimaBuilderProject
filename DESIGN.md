# DESIGN.md — Dirección Artística *Anima: Beyond Fantasy* + Plano 1:1 del Excel

> Guía visual y estructural permanente. Extraída directamente de los PDFs oficiales de `./referencia/` (*Core Exxet*, *Arcana Exxet*, *Dominus Exxet*, *Gaia Vol. I*) y de los volcados reales de `Ficha Anima v8.7.0.xlsm` (`Drago 2`, `Ryden 5`, `Emma 6`). En caso de conflicto, la fidelidad matemática y de organización de hojas respecto al `.xlsm` **siempre prevalece**.

---

## 1. Filosofía: Hoja de Rol *Anima* 1:1 (Sin Barra Lateral SaaS)

- **Navegación tipo libro Excel:** sin barra lateral izquierda. La interfaz usa una **barra superior compacta (~44px)** con la marca grabada `ANIMA`, identidad del personaje, ledger (`PDs · PV · Turno`), estado de validación, `Modo Partida`, `Imprimir`, `JSON` y tema; inmediatamente debajo, una **tira horizontal de pestañas de hojas** (`Principal`, `PDs`, `Combate`, `Ki`, `Místicos`, `Psíquicos`, `Elan`, `Resumen`) que libera ~210px de ancho horizontal para emular las láminas completas del Excel (`max-w-[1600px]`).
- **Inspiración real en los PDFs oficiales de `./referencia/`:**
  - *Core Exxet* (pág. 13, *Recuadro II* y pág. 327): pergamino cálido `#F6EFE0` / `#F0E0C0`, cabeceras carmesí-óxido `#6E1F16` / `#962A10` con texto marfil en versalitas serif y doble filete dorado/sepia.
  - *Arcana Exxet* (pág. 19 y 21, *Arcana Shephirah*): tablas con **barra de cabecera sólida terracotta/índigo + filas cebra alternas marfil/arena (`#F7F0DC` / `#E9DEC8`)**, marcos dobles en oro viejo `#8D824E` / `#B38F4C`.
  - *Dominus Exxet* (pág. 14, *Tabla 6*): cabeceras granate/bronce oscuro `#6E2412` / `#8F1711`, filas cebra cálidas y acentos bronce/ámbar.
  - *Psíquicos*: acento verde pizarra / turquesa oscuro `#1B4A48`.
  - *Elan*: acento dorado ceremonial `#57411D` / `#A88332`.

---

## 2. Paletas Duales Muestreadas de los PDFs (WCAG AA)

| Token | Claro (*Pergamino Core Exxet*) | Oscuro (*Grimorio Oscuro*) | Uso |
|---|---|---|---|
| `--bg` | `#e7decb` (pergamino envejecido) | `#100e0c` (obsidiana cálida) | Mesa / lienzo exterior con viñeta sutil |
| `--surface` | `#f7f1e2` (hoja de manual) | `#191613` (página de grimorio) | Láminas y bloques de ficha |
| `--surface-elevated` | `#ede3cf` (franja arena) | `#221e1a` (elevación cálida) | Cebra de tabla y sub-cabeceras |
| `--surface-muted` | `#dfd2b7` | `#2c2722` | Tracks y controles inactivos |
| `--border-col` / `--border-strong-col` | `#c8b89a` / `#8e7959` | `#352f28` / `#5a4d3b` | Filetes sepia/tinta y marcos dobles |
| `--fg` / `--muted-fg` | `#1d1814` / `#5c5042` | `#efe9dd` / `#a89e8e` | Tinta principal y metadatos |
| `--primary` / `--primary-text` | `#7d2219` / `#7d2219` | `#c95a4b` / `#e28275` | Acento *Core Exxet* |
| `--brass` | `#8f6c2e` | `#c49e58` | Oro viejo / bronce para marcos, rombos y SVG |
| `--zebra` | `#ece2cd` | `#211d19` | Rayado sutil de tabla tipo manual |

### Bandas de cabecera por libro Exxet (texto marfil `#faf4e6`)

| Libro / Hoja | Claro | Oscuro |
|---|---|---|
| `core` (`Principal`, `Combate`, `PDs`, `Resumen`, `Dashboard`) | `#6e1f16` (carmesí *Core Exxet*) | `#451b16` (cuero carmesí) |
| `dominus` (`Ki`, `Creación de Técnicas`) | `#6b3114` (bronce-bermellón *Dominus Exxet*) | `#3f2314` (bronce oscuro) |
| `arcana` (`Místicos`, `Metamagia`, `Sheele`, `Grimorio`) | `#2b3154` (índigo tinta *Arcana Exxet*) | `#20243b` (noche índigo) |
| `psychic` (`Psíquicos`, `Grimorio Psíquico`) | `#1b4a48` (verde pizarra psíquico) | `#16302f` (verdigrís oscuro) |
| `elan` (`Elan`) | `#57411d` (oro viejo ceremonial) | `#362914` (cuero dorado) |

**Regla de color semántico:** los valores normales van en tinta/marfil; modificadores y bonos en el acento del libro; el **rojo de alerta** se reserva exclusivamente a errores reales, penalizadores y excesos de PC/PD.

---

## 3. Gramática Visual *Anima* (Primitivos)

- **Láminas de manual (`.anima-plate`):** borde exterior `1px solid var(--border-strong-col)` + marco interior fino (`box-shadow: inset 0 0 0 1px var(--inner-frame)`) y esquinas secas (`2px`), sin sombras SaaS difusas ni `rounded-xl`.
- **Cabeceras de bloque (`.anima-band`):** franja tintada con el color de su libro Exxet (`core`/`dominus`/`arcana`/`psychic`/`elan`), filete dorado inferior de `1px`, pequeño **rombo ornamental SVG (`◆`)** y título en serif editorial (`Cinzel` para títulos mayores / `Newsreader` para encabezados de bloque).
- **Tablas tipo *Core/Arcana/Dominus Exxet* (`.anima-table`):** cabecera sólida en tono de libro con texto marfil (`#faf4e6`), filas alternas cebra (`--zebra`), filetes horizontales finos sepia y números siempre en `tabular-nums`.
- **Separadores de capítulo (`.anima-rule-diamond`):** línea horizontal `1px` con rombo central dorado/sepia (SVG minimalista).
- **Desglose transparente:** el **propio valor numérico** dispara `BreakdownTip` (sin columna de iconos `(i)`).

---

## 4. Tipografía Autoalojada (`public/fonts/*.woff2`, 100 % offline)

- **Títulos de hoja, marca y cabeceras mayores:** `"Cinzel", "Newsreader", Georgia, serif` (pesos `500–700`, evocando el carácter editorial clásico de *Anima: Beyond Fantasy*).
- **Nombres de personaje, subtítulos de bloque y citas:** `"Newsreader", Georgia, serif`.
- **Cuerpo, tablas y formularios:** `"IBM Plex Sans", "Segoe UI", system-ui, sans-serif` con `tabular-nums`.
- **Abreviaturas y códigos (`AGI`, `PDs!AA94`, `d100`):** `"JetBrains Mono", ui-monospace, monospace`.

---

## 5. Mapa Espacial ~1:1 del Excel por Hoja

| Hoja | Estructura espacial exacta replicada |
|---|---|
| `Principal` | **3 columnas exactas de `drago_Principal.png`:** (1) Izq.: `Características` → `Turno` desglosado (`Base + AGI+DES + Cat. + Armad. + Sin arma + Esp. = Total`) → `Resistencias` (`Pres. Base \| RF..RP`) → `Lenguas`; (2) Centro: fila compacta `Puntos de Vida \| Regeneración \| Movimiento \| Cansancio` → `Habilidades de Combate` (`HA, HP, HE, Ll. Arm., Arma des., Acciones`) → `Puntos de Creación` (`Ventajas, Legados, Desventajas, Bonos Caract., PC libres`) → `Notas Principal` & `Puntos de Destino`; (3) Dcha.: `Habilidades Secundarias` vertical completa. Debajo (*Pág. 2 Capacidades Innatas*): `Tipo de Criatura`, `Ajustes de nivel`, `Habilidades Esenciales`, `Poderes de Criatura`. |
| `PDs` | Arriba: `Categorías` + `Cambio de categoría` lado a lado (`drago_PDs.png`) → `1. Habilidades Primarias` (`Habilidades de Combate`, `Místicas`, `Psíquicas`) → `2. Habilidades Secundarias y Múltiplos de Vida` al final, con barras de límite estilo manual. |
| `Combate` | Arriba: `Armadura` (matriz 7 TA + `Cabeza` + `TOTAL` + `Rest. Mov. / Req. / Pen.`) emparejada con `Calculadora de daño`. Medio: `Desarmado` + `Críticos / Armas adicionales` + `Modificadores`. Cuerpo: **cuadrícula 2 columnas de Tarjetas de Arma** (`Turno \| At. \| Def. \| Daño` + `Ent/Rot/Pres/FUE min/TA def`). Abajo: `Capacidades de Combate` (`Tablas de Armas`, `Estilos`, `Artes Marciales`, `Ars Magnus`, `Notas`). |
| `Ki` | **Spread fiel a `drago_Ki.png`:** izq. `Puntos de Ki / Acumulaciones` (`Acu. \| Mitad \| Ki \| Actual`) + `Puntos de CM` + `Sellos Dragón` + `Detección / Ocultación Ki` + `Límite` + árbol `Uso del Némesis`; dcha. árbol `Uso del Ki` (alternables también en pestaña/lista para pantallas estrechas). Debajo: cuadrícula 2 columnas de `Técnicas de Dominio` (`AGI..VOL` + `M:X`). Sub-pestaña `Creación de Técnicas` fiel a `Creación de Técnicas!AM33:AM43`. |
| `Místicos` | **3 columnas de `ryden_Misticos.png`:** `Nivel de Magia + Vías` | `Acumulación + Proyección Mágica + Zeón + Convocatoria + Invocaciones` | `Dificultades` ref. `Metamagia`: lámina completa **11 columnas *Arcana Shephirah*** (esferas con doble filete oro/índigo y cartucho central dorado). `Sheele`: 3 columnas. `Grimorio`: carta de 4 grados con scroll real hasta Nv 100. |
| `Psíquicos` | **2 páginas de `emma_Psiquicos.png`:** izq. `Tabla general de CVs` + `Potencial` + `Proyección` + `Concentración` + `Disciplinas afines` + `Patrones Mentales` + `Dificultades`; dcha. `Poderes` ordenados por nivel + `Innatos activos`. |
| `Elan` | **Exacto a `ryden_Elan.png`:** paneles de deidades lado a lado (`Elan` + `Modificadores <50 / >50 / Penalizadores`) + tabla inferior a ancho completo `Poderes de Elan adquiridos \| Descripción`. |
| `Resumen` | Lámina compacta de mesa estilo `drago_Resumen.png` + sub-pestañas `Equipo y Monedas` / `Idiomas y Notas`. |
| `Dashboard` | Biblioteca de fichas/grimorios sobre pergamino con marcos dobles y botón de importación `.xlsm`/`.json`. |

---

## 6. Interacción y Movimiento (`emil-design-eng`)

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`120–180ms`) y `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (`200–260ms`).
- Nunca `transition: all`, nunca `scale(0)`, `active:scale-[0.97]` en botones, `@starting-style` en modales/drawers/popovers, respeto estricto a `prefers-reduced-motion` y foco visible `focus-visible:outline-2 outline-primary`.
