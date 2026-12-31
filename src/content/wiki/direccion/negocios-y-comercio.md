---
slug: negocios-y-comercio
title: Negocios y Comercio (Tablas 36–39)
aliases: [Negocios y comercio, Caudal de negocio, Tabla 36 Situación comercial, Tabla 37 Fluctuación mercado, Tabla 38 Comerciar, Tabla 39 Resultado trimestre, D'elafeur]
namespace: reglas
category: direccion
bookTheme: core
priority: 85
tldr: "Gaïa Vol. I (pp. 293–294, Tablas 36–39) gestiona negocios trimestrales mientras los PJ siguen de aventuras: la mitad de la inversión inicial forma el caudal de negocio (el salario del encargado va aparte); cada 3 meses se tira 1d100 en Tabla 39 sumando Situación (T36), Fluctuación del mercado (T37) y control de Comerciar del encargado (T38) para obtener entre -100 % y +100 % neto del caudal."
tldrSteps:
  - "Reunir inversión inicial (local, material, empleados y gastos base) y fijar caudal = 50 % del total; designar encargado (PJ o PNJ pagado aparte)."
  - "Cada trimestre (3 meses), sumar los modificadores aplicables de Situación comercial (T36)."
  - "Tirar 1d100 en Fluctuación del mercado (T37) y resolver Comerciar del encargado en T38."
  - "Tirar 1d100 + suma total en Tabla 39: el porcentaje ya descuenta impuestos y gastos externos; el beneficio puede gastarse o reinvertirse en el caudal."
quickTable:
  caption: "Tablas 37–39: Mercado, Comerciar y Resultado trimestral (Gaïa Vol. I p. 293)"
  headers: [Mercado (T37), Mod., Comerciar (T38), Mod., Resultado T39, Ganancia]
  rows:
    - ["1 (Quiebra)", "-60", "Rutinario / Fácil", "-20 / -10", "≤-30 (Quiebra total)", "-100 %"]
    - ["2–10 (Trágico)", "-40", "Medio / Difícil", "0 / +10", "-29..1 (Pésimo)", "-50 %"]
    - ["11–30 (Negativo)", "-20", "Muy Difícil", "+20", "2–10 (Malo)", "-20 %"]
    - ["31–70 (Normal)", "+0", "Absurdo", "+30", "11–20 (Negativo)", "-10 %"]
    - ["71–90 (Positivo)", "+10", "Casi Imposible", "+40", "21–40 (Neutro)", "+0 %"]
    - ["91–99 (Excep.)", "+20", "Imposible", "+50", "41–80 (Positivo)", "+10 %"]
    - ["100 (Milagroso)", "+30", "—", "—", "81–99 (Bueno)", "+30 %"]
    - ["—", "—", "—", "—", "100–129 / 130+", "+50 % / +100 %"]
infobox:
  tipo: Regla opcional económica
  subsistema: Dirección / Economía (Gaïa I)
  libroPrincipal:
    book: Gaïa Vol. I
    pages: "293–294"
    section: "Negocios y Comercio (Tablas 36–39)"
  terminosClave: [Caudal de negocio, Comerciar, Tabla 36, Tabla 37, Tabla 38, Tabla 39, Reinversión]
  formulasRapidas:
    - etiqueta: Caudal de negocio
      formula: "Inversión inicial total / 2"
    - etiqueta: Balance trimestral
      formula: "1d100 + Mod(T36) + Mod(T37) + Mod(T38) → Tabla 39 sobre caudal"
references:
  - book: Gaïa Vol. I
    pages: "293–294"
    section: "Negocios y Comercio (Tablas 36–39)"
status: revisado
lot: R12C
---

## Inversión inicial, caudal y encargado

Para abrir cualquier negocio debe desembolsarse primero el coste conjunto de **local o locales, equipamiento, stock, salarios de empleados y gastos operativos iniciales**. La **mitad** de esa suma constituye el **caudal de negocio**, que es el capital efectivamente puesto en movimiento.

- **Encargado principal:** puede ser uno de los propios PJ o un PNJ contratado para tratar con clientes y distribuidores. Su **salario NO está incluido** en los gastos descontados del balance trimestral y debe pagarse aparte.
- **Impuestos y reinversión:** los porcentajes de la **Tabla 39** ya reflejan impuestos y gastos externos. El beneficio neto (o *ganancias limpias*) puede retirarse libremente o **reinvertirse para ampliar el caudal** de trimestres futuros. (Por ejemplo, un caudal de `150 MO` en un trimestre *Bueno* `+30 %` genera `45 MO` netos.)
- **Pérdidas:** si el resultado es negativo, el porcentaje se resta del caudal; un **`-100 %` (`≤ -30` en T39)** significa **quiebra total** y pérdida íntegra del capital invertido.

## Tabla 36: Situaciones comerciales

Los modificadores aplicables en cada trimestre se **acumulan** entre sí según las circunstancias del establecimiento.

| Situación comercial | Modificador | Notas para el DJ |
| --- | --- | --- |
| Afluencia comercial casi nula | `-30` | Zona aislada, guerra o escasa clientela |
| Mala afluencia comercial | `-10` | Calle secundaria o mala ubicación |
| Buena afluencia comercial | `+10` | Ciudad comercial, puerto o plaza concurrida |
| Negocio prometedor | `+10` | Producto muy demandado o monopolio local |
| Negocio con escaso futuro | `-20` | Mercado saturado o artículo en declive |
| Primer trimestre | `-30` | Apertura, reputación inicial nula |
| Segundo y tercer trimestre | `-10` | Consolidación progresiva de la clientela |
| Robo | `-10 a -40` | Según el alcance del hurto o asalto |
| Catástrofe menor | `-20` | Incendio localizado, inundación leve o huelga |
| Catástrofe mayor | `-50` | [[ruina|Ruina]] del local, saqueo o embargo estatal |
| Ataque comercial rival | `-10 a -30` | Guerra de precios, sabotaje o difamación |

## Procedimiento paso a paso de un trimestre

1. **Situación comercial (T36):** sumar todos los modificadores activos ese trimestre (por ejemplo, negocio prometedor `+10` en zona con buena afluencia `+10` = `+20`).
2. **Fluctuación del mercado (T37):** tirar `1d100` para reflejar el clima económico regional (`1` = quiebra `-60`; `2–10` = trágico `-40`; `11–30` = negativo `-20`; `31–70` = normal `0`; `71–90` = positivo `+10`; `91–99` = excepcional `+20`; `100` = milagroso `+30`).
3. **Control de Comerciar (T38):** el encargado efectúa un control de *Comerciar* (`Rutinario` `-20`, `Fácil` `-10`, `Medio` `0`, `Difícil` `+10`, `Muy Difícil` `+20`, `Absurdo` `+30`, `Casi Imposible` `+40`, `Imposible` `+50`).
4. **Resultado (T39):** tirar `1d100` y sumar los tres modificadores; multiplicar el caudal por el porcentaje resultante.

## Ejemplo oficial: D'elafeur en Chaville

*[[celia|Celia]]* y *Lemures* abren la tienda de armas **D'elafeur** en Chaville (puerto mercantil de Gabriel) contratando a un encargado llamado **Lecleck** (*Comerciar* `80`).

| Paso | Cálculo en el primer trimestre | Valor |
| --- | --- | --- |
| Inversión y caudal | `12.000 MO` invertidos ÷ `2` | **`6.000 MO`** |
| Situación comercial (T36) | Buena afluencia (`+10`) + Primer trimestre (`-30`) | **`-20`** |
| Mercado (T37) | Tirada `27` (Trimestre negativo) | **`-20`** |
| Comerciar (T38) | Lecleck (`80`) supera *Difícil* | **`+10`** |
| Modificador total | `-20 - 20 + 10` | **`-30`** |
| Resultado (T39) | Tirada `90 - 30 = 60` (*Positivo*, `+10 %` del caudal) | **`+600 MO`** |

A su regreso a Chaville, los PJ disponen de **`600 MO` limpios** (sin descontar el sueldo pactado con Lecleck).

Consulta [[raices-culturales-y-economia|Raíces Culturales y Economía]] y [[trasfondo-ventajas-y-desventajas-gaia|Trasfondo y Nuevas Secundarias]].
