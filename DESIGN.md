# DESIGN.md — Sistema de Diseño (Anima: Beyond Fantasy Web Sheet)

> Guía visual y de interacción permanente para `impeccable` y `emil-design-eng`. En caso de conflicto, la fidelidad matemática, de prerrequisitos y de organización de hojas respecto a `./referencia/Ficha Anima v8.7.0.xlsm` **siempre prevalece**.

---

## 1. Naturaleza de la aplicación (Modo `Operate` / `Read`)

- **Propósito:** herramienta de escritorio y mesa de alta densidad informativa para crear, auditar y jugar personajes de *Anima: Beyond Fantasy* (inspiración funcional en *Nivel20* y *Pathbuilder*, topología fiel a `Ficha Anima v8.7.0.xlsm`).
- **Principio rector:** la interfaz debe desaparecer detrás de la tarea. Se priorizan precisión, jerarquía tipográfica, escaneo instantáneo y consistencia de controles sobre ornamentación o efectos llamativos.
- **Idioma y terminología:** 100 % español oficial de *Anima: Beyond Fantasy*; controles con verbos claros y mensajes de error que indican causa y recuperación.

---

## 2. Prohibiciones anti-IA explícitas

1. **Cero bordes gruesos de acento lateral («side-stripe»):** no usar `border-l-2`/`border-l-4` de color en tarjetas o alertas redondeadas. Usar borde fino completo (`1px`), tinte de fondo semántico o etiqueta/icono líder.
2. **Cero glassmorphism gratuito:** nada de fondos traslúcidos con `backdrop-blur` decorativo en tarjetas, cabeceras fijas ni paneles interiores. Reservar un ligero `backdrop-blur` solo en el `::backdrop` de un `<dialog>` modal si ayuda a separar foco.
3. **Cero texto con degradados decorativos:** la jerarquía se construye con tamaño, peso (`500`/`600`/`700`), color semántico y espacio, nunca con `bg-clip-text`.
4. **Cero cajas anidadas dentro de cajas con borde:** máximo 1 nivel de tarjeta elevada (`border border-border bg-surface`). Dentro de una tarjeta, separar sub-bloques con divisores de `1px` (`border-t`/`border-b`/`divide-y`), fondo sutil (`bg-surface-elevated`) o espacio en blanco.
5. **Cero muros caóticos de `<input>` simultáneos:** lectura limpia primero; controles discretos inline (`inline-num-input`) donde el usuario edita con frecuencia (PDs, base, PV/Ki/Zeón en partida) y `SlideOverDrawer` o `CatalogPickerModal` para bonos manuales, textos extensos y catálogos.
6. **Cero kickers/eyebrows superfluos, emojis como iconos o sombras duras:** usar `lucide-react` con trazo consistente y una única elevación suave (`card-shadow` / borde `1px`).

---

## 3. Sistema visual y tokens (`src/index.css`)

### Paletas duales (contraste WCAG AA mínimo 4.5:1 en texto de cuerpo)

| Token | Claro (*Nivel20*, por defecto) | Oscuro (*Pathbuilder*) | Uso |
|---|---|---|---|
| `--bg` | `#f6f5f0` (papel/piedra cálida) | `#0f141a` (pizarra profunda) | Lienzo principal |
| `--surface` | `#ffffff` | `#161d26` | Tarjetas, tablas, sidebar |
| `--surface-elevated` | `#f1efe8` | `#1c2530` | Cabeceras de sección, hover de fila |
| `--surface-muted` | `#eae6dc` | `#25303d` | Tracks de progreso, switches inactivos |
| `--border-col` / `--border-strong-col` | `#e4e0d5` / `#cfc8b8` | `#25303d` / `#374759` | Divisores finos y bordes de foco |
| `--fg` / `--muted-fg` | `#1c1f23` / `#5c6470` | `#e8edf2` / `#94a3b5` | Texto principal y etiquetas secundarias |
| `--primary` / `--primary-soft` | `#8b2635` / `#f7ecee` | `#d4a359` / `#28241d` | Acento principal, pestaña y acción primaria |
| `--success` / `--warning` / `--danger` | `#1f6f4a` / `#9a5b13` / `#b42318` | `#4cc38a` / `#e5a94c` / `#f06a61` | Estados de validación y requisitos |
| `--ki-col` / `--magic-col` / `--psychic-col` | `#a1520d` / `#2f4389` / `#0f6e68` | `#e5a147` / `#8ea4f0` / `#48c2b7` | Codificación semántica de ramas |

### Tipografía, tablas y números

- **Familia única operativa:** `"Inter", "Segoe UI", system-ui, -apple-system, sans-serif` (sin fuentes display en etiquetas, botones ni datos). `"Georgia"` solo en la marca/monograma editorial puntual. Monoespaciada (`JetBrains Mono` / `ui-monospace`) únicamente para códigos de celda Excel (`PDs!AA94`), dados y valores técnicos compactos.
- **Números alineados:** `tabular-nums` obligatorio en toda celda numérica, input numérico, píldora de estado, coste de PD/CM/Ki/Zeón/CV y árbol SVG.
- **Escala fija (`rem`, sin `clamp` dramático):** `text-xl` títulos de hoja, `text-base` encabezados de sección, `text-sm` cuerpo/filas/botones, `text-xs` etiquetas/controles secundarios, `text-[11px]` badges y encabezados de tabla compactos. Medida de prosa `65–75ch` en descripciones de manuales.
- **Tablas densas (`.anima-table`):** encabezados `sticky top-0`, alineación numérica consistente (`text-right` o `text-center` por columna), divisores finos horizontales sin rejilla pesada de Excel 2003, hover de fila sutil y `overflow-x: auto` aislado en `.table-wrapper`.

### Árboles SVG interactivos (`Metamagia`, `Ki`, `Némesis`)

- Topología y coordenadas exactas del Excel / *Arcana Exxet*, cero solapamiento de etiquetas ni líneas cortadas.
- Conectores nítidos que comunican estado de un vistazo: **adquirido** (color de rama/primario), **disponible** (borde activo/contraste medio) y **bloqueado** (tenue).
- Controles uniformes en barra superior (`-`, `%`, `+`, *Ajustar*, `100 %`), arrastre con `pointer events`, rueda vertical en árboles altos (`fitMode="width"`) e inspector lateral con prerrequisitos (`✓`/`✗`).

---

## 4. Interacción y movimiento (`emil-design-eng`)

- **Curvas compartidas:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` para entradas, botones, popovers y micro-interacciones (`120–200ms`).
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` para drawers laterales y modales (`200–280ms`).
- **Reglas estrictas:**
  1. **Nunca `transition: all`:** enumerar siempre las propiedades exactas (`transform`, `opacity`, `background-color`, `border-color`, `color`).
  2. **Respuesta táctil:** botones y controles accionables aplican `active:scale-[0.97]` en `:active` (`120–160ms var(--ease-out)`), gated en dispositivos con cursor fino cuando haya escala en hover.
  3. **Nunca `scale(0)`:** entradas de popovers (`BreakdownTip`) y modales desde `scale(0.96)` + `opacity: 0` usando `@starting-style` cuando esté soportado.
  4. **Drawers y modales:** entrada rápida y suave en `transform`/`opacity`; sin animaciones de entrada en cambios de pestaña frecuentes ni en acciones disparadas por teclado.
  5. **Cero saltos de layout (CLS):** alturas estables en contenedores con scroll (`md:h-[min(70vh,42rem)]` en grimorios), estados vacíos/carga reservados (skeletons sobrios, no spinners centrados sobre pantalla en blanco) y ancho estable de contadores `tabular-nums`.
  6. **Accesibilidad:** foco visible constante (`focus-visible:outline-2 outline-primary`), targets táctiles adecuados, respeto estricto a `@media (prefers-reduced-motion: reduce)` (suprime desplazamientos/escalas y conserva solo transiciones breves de opacidad/color).
