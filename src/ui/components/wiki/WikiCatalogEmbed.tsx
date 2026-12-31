import * as React from 'react';
import { Database } from 'lucide-react';
import {
  ADVANTAGES_DATA,
  CATEGORIES_DATA,
  COMBAT_ARTS_DATA,
  CORE_TABLES,
  CULTURAL_ROOTS,
  ELAN_DATA,
  EQUIPMENT_DATA,
  KI_TECHNIQUES_DATA,
  MAGIC_DATA,
  METAMAGIC_NODES,
  PRESET_KI_TECHNIQUES,
  PSYCHIC_DATA,
  RACES,
  SECONDARY_SKILLS,
  SHEELE_DATA,
} from '@/data';
import { loadBestiarySection } from '@/data/bestiary';
import type { BestiaryEntry, BestiarySectionId } from '@/engine/bestiary';
import { STATUS_EFFECT_DEFS } from '@/engine/statusEffects';
import { normalizeWikiText } from '@/wiki/aliases';
import { CATALOG_EMBED_META } from '@/wiki/catalogEmbeds';
import type { WikiCatalogEmbedType } from '@/wiki/schemas';

/**
 * Renderiza tablas/listados dinámicos directamente desde `src/data/` y
 * `src/engine/statusEffects.ts` para evitar duplicación manual en la Wiki.
 */
export function WikiCatalogEmbed({
  embedType,
  filter,
  title,
  limit = 20,
}: {
  embedType: WikiCatalogEmbedType;
  filter?: string;
  title?: string;
  limit?: number;
}) {
  const meta = CATALOG_EMBED_META[embedType];
  const heading = title || meta.label;
  const fNorm = filter ? normalizeWikiText(filter) : '';

  const content = React.useMemo(() => {
    switch (embedType) {
      case 'status-effects': {
        const rows = STATUS_EFFECT_DEFS.filter(
          (e) =>
            !fNorm ||
            normalizeWikiText(e.id).includes(fNorm) ||
            normalizeWikiText(e.nombre).includes(fNorm) ||
            normalizeWikiText(e.categoria).includes(fNorm),
        ).slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin estados para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Estado</th>
                <th>Cat.</th>
                <th className="text-right">HA</th>
                <th className="text-right">HP</th>
                <th className="text-right">HE</th>
                <th className="text-right">Turno</th>
                <th className="text-right">Fís.</th>
                <th>Resumen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <th scope="row" className="whitespace-nowrap">{e.nombre}</th>
                  <td className="capitalize text-muted">{e.categoria}</td>
                  <td className={`text-right tabular-nums ${e.ataque < 0 ? 'text-danger font-medium' : ''}`}>
                    {e.ataque}
                  </td>
                  <td className={`text-right tabular-nums ${e.parada < 0 ? 'text-danger font-medium' : ''}`}>
                    {e.parada}
                  </td>
                  <td className={`text-right tabular-nums ${e.esquiva < 0 ? 'text-danger font-medium' : ''}`}>
                    {e.esquiva}
                  </td>
                  <td className={`text-right tabular-nums ${e.turno < 0 ? 'text-danger font-medium' : ''}`}>
                    {e.turno}
                  </td>
                  <td className={`text-right tabular-nums ${e.accionFisica < 0 ? 'text-danger font-medium' : ''}`}>
                    {e.accionFisica}
                  </td>
                  <td className="text-muted">{e.resumen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'weapons': {
        const rows = EQUIPMENT_DATA.armasYEscudos
          .filter(
            (w) =>
              !fNorm ||
              normalizeWikiText(w.nombre).includes(fNorm) ||
              normalizeWikiText(w.tipologia1).includes(fNorm) ||
              normalizeWikiText(w.categoria).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin armas para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Arma / Escudo</th>
                <th>Categoría</th>
                <th className="text-right">Daño</th>
                <th className="text-right">Turno</th>
                <th className="text-right">FUE req.</th>
                <th>Crítico</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={`${w.fila}-${w.nombre}`}>
                  <th scope="row">{w.nombre}</th>
                  <td className="text-muted">{w.tipologia1 || w.categoria}</td>
                  <td className="text-right tabular-nums">{w.dano}</td>
                  <td className="text-right tabular-nums">{w.turno}</td>
                  <td className="text-right tabular-nums">{w.fueReq}</td>
                  <td className="tabular-nums">
                    {w.critico1}
                    {w.critico2 !== '-' ? `/${w.critico2}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'armors': {
        const rows = EQUIPMENT_DATA.armaduras
          .filter(
            (a) =>
              !fNorm ||
              normalizeWikiText(a.nombre).includes(fNorm) ||
              normalizeWikiText(a.clase).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin armaduras para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Armadura</th>
                <th>Clase</th>
                <th className="text-right">Req.</th>
                <th className="text-right">FIL</th>
                <th className="text-right">CON</th>
                <th className="text-right">PEN</th>
                <th className="text-right">CAL</th>
                <th className="text-right">ELE</th>
                <th className="text-right">FRI</th>
                <th className="text-right">ENE</th>
                <th className="text-right">Pen. Nat.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.nombre}>
                  <th scope="row">{a.nombre}</th>
                  <td className="text-muted">{a.clase}</td>
                  <td className="text-right tabular-nums">{a.requerimiento}</td>
                  <td className="text-right tabular-nums">{a.ta.FIL}</td>
                  <td className="text-right tabular-nums">{a.ta.CON}</td>
                  <td className="text-right tabular-nums">{a.ta.PEN}</td>
                  <td className="text-right tabular-nums">{a.ta.CAL}</td>
                  <td className="text-right tabular-nums">{a.ta.ELE}</td>
                  <td className="text-right tabular-nums">{a.ta.FRI}</td>
                  <td className="text-right tabular-nums">{a.ta.ENE}</td>
                  <td className="text-right tabular-nums">{a.penNatural}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'secondary-skills': {
        const rows = SECONDARY_SKILLS.filter(
          (s) =>
            !fNorm ||
            normalizeWikiText(s.nombre).includes(fNorm) ||
            normalizeWikiText(s.grupo).includes(fNorm),
        ).slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Habilidad</th>
                <th>Grupo</th>
                <th>Atributo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.nombre}>
                  <th scope="row">{s.nombre}</th>
                  <td className="text-muted">{s.grupo}</td>
                  <td className="font-mono">{s.caracteristica}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'advantages': {
        const rows = ADVANTAGES_DATA.ventajasYDesventajas
          .filter(
            (v) =>
              !fNorm ||
              normalizeWikiText(v.nombre).includes(fNorm) ||
              normalizeWikiText(v.tipo).includes(fNorm) ||
              normalizeWikiText(v.descripcionPdf ?? '').includes(fNorm),
          )
          .slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Clase</th>
                <th>Tipo</th>
                <th className="text-right">PC</th>
                <th>Efecto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={`${v.esDesventaja ? 'd' : 'v'}-${v.nombre}`}>
                  <th scope="row" className="whitespace-nowrap">{v.nombre}</th>
                  <td className="text-muted whitespace-nowrap">{v.esDesventaja ? 'Desventaja' : 'Ventaja'}</td>
                  <td className="text-muted whitespace-nowrap">{v.tipo}</td>
                  <td className="text-right tabular-nums">{v.coste}</td>
                  <td className="text-muted max-w-md leading-snug">
                    {v.descripcionPdf ? (v.descripcionPdf.length > 180 ? `${v.descripcionPdf.slice(0, 177)}…` : v.descripcionPdf) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'blood-legacies': {
        const rows = ADVANTAGES_DATA.legadosDeSangre
          .filter(
            (l) =>
              !fNorm ||
              normalizeWikiText(l.nombre).includes(fNorm) ||
              normalizeWikiText(l.resumenEfectos ?? '').includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin legados para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Legado de Sangre</th>
                <th className="text-right">PC</th>
                <th>Efecto resumido</th>
                <th className="text-right">Pág.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.nombre}>
                  <th scope="row">{l.nombre}</th>
                  <td className="text-right tabular-nums">{l.coste ?? 1}</td>
                  <td className="text-muted">{l.resumenEfectos || '—'}</td>
                  <td className="text-right tabular-nums text-muted">{l.paginaPdf ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'categories': {
        const rows = CATEGORIES_DATA.categorias
          .filter(
            (c) =>
              !fNorm ||
              normalizeWikiText(c.nombre).includes(fNorm) ||
              normalizeWikiText(c.arquetipo1).includes(fNorm) ||
              normalizeWikiText(c.arquetipo2).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin categorías para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Arquetipo(s)</th>
                <th className="text-right">PV</th>
                <th className="text-right">Mult. PV</th>
                <th className="text-right">Turno</th>
                <th className="text-right">Lím. Comb.</th>
                <th className="text-right">Lím. Mag.</th>
                <th className="text-right">Lím. Psi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const cols = c.columnas;
                const arq =
                  c.arquetipo2 && c.arquetipo2 !== 'Sin'
                    ? `${c.arquetipo1} / ${c.arquetipo2}`
                    : c.arquetipo1;
                return (
                  <tr key={c.nombre}>
                    <th scope="row" className="whitespace-nowrap">{c.nombre}</th>
                    <td className="text-muted whitespace-nowrap">{arq}</td>
                    <td className="text-right tabular-nums">{String(cols['PV'] ?? '—')}</td>
                    <td className="text-right tabular-nums">{String(cols['CosteMultiploPV'] ?? '—')}</td>
                    <td className="text-right tabular-nums">{String(cols['Turno'] ?? '—')}</td>
                    <td className="text-right tabular-nums">{String(cols['Limite Combate'] ?? '—')}</td>
                    <td className="text-right tabular-nums">{String(cols['Limite Magia'] ?? '—')}</td>
                    <td className="text-right tabular-nums">{String(cols['Limite Psi'] ?? '—')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      }

      case 'races': {
        const rows = RACES.filter(
          (r) =>
            !fNorm ||
            normalizeWikiText(r.nombre).includes(fNorm) ||
            normalizeWikiText(r.descripciones ?? '').includes(fNorm) ||
            (fNorm === 'nephilim' && r.esNephilim),
        ).slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin razas para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Raza</th>
                <th>Tipo</th>
                <th className="text-right">Ajuste Nv.</th>
                <th>Rasgos principales</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.nombre}>
                  <th scope="row" className="whitespace-nowrap">{r.nombre}</th>
                  <td className="text-muted">{r.esNephilim ? 'Nephilim' : 'Raza / Base'}</td>
                  <td className="text-right tabular-nums">{r.ajusteNivel ? `+${r.ajusteNivel}` : '0'}</td>
                  <td className="text-muted">{r.descripciones || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'cultural-roots': {
        const rows = CULTURAL_ROOTS.raices
          .filter(
            (r) =>
              !fNorm ||
              normalizeWikiText(r.region).includes(fNorm) ||
              normalizeWikiText(r.claseSocial).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin raíces culturales para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Región</th>
                <th>Clase social</th>
                <th>Bonos de habilidad</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const bonosTxt = Object.entries(r.bonos)
                  .map(([k, v]) => `${k} +${v}`)
                  .join(' · ');
                return (
                  <tr key={r.clave}>
                    <th scope="row" className="whitespace-nowrap">{r.region}</th>
                    <td className="text-muted whitespace-nowrap">{r.claseSocial}</td>
                    <td className="text-muted">{bonosTxt || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      }

      case 'spells-by-via': {
        const rows = MAGIC_DATA.conjuros
          .filter((c) => !fNorm || normalizeWikiText(c.via).includes(fNorm))
          .slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Conjuro</th>
                <th>Vía</th>
                <th className="text-right">Nv</th>
                <th>Tipo</th>
                <th className="text-right">Zeón (Base)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={`${c.via}-${c.fila}-${c.nombre}`}>
                  <th scope="row">{c.nombre}</th>
                  <td className="text-muted">{c.via}</td>
                  <td className="text-right tabular-nums">{c.nivel}</td>
                  <td className="text-muted">{c.tipo}</td>
                  <td className="text-right tabular-nums">{c.zeon.base}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'magic-vias': {
        if (fNorm === 'subvias') {
          const rows = MAGIC_DATA.subviasProhibidas.slice(0, limit);
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Sub-vía</th>
                  <th>Vías cerradas (vínculo prohibido)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.nombre}>
                    <th scope="row" className="whitespace-nowrap">{s.nombre}</th>
                    <td className="text-muted">{s.viasProhibidas.join(', ') || 'Ninguna'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        const rows = MAGIC_DATA.vias
          .filter((v) => !fNorm || normalizeWikiText(v.nombre).includes(fNorm))
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin vías para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Vía</th>
                <th>Tipo</th>
                <th>Opuesta(s) (coste NM ×2)</th>
                <th className="text-right">Conjuros cat.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => {
                const count = MAGIC_DATA.conjuros.filter((c) => c.via === v.nombre).length;
                return (
                  <tr key={v.nombre}>
                    <th scope="row" className="whitespace-nowrap">{v.nombre}</th>
                    <td className="text-muted">{v.tipo}</td>
                    <td className="text-muted">{v.opuestas.join(', ')}</td>
                    <td className="text-right tabular-nums">{count}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      }

      case 'magic-invocations': {
        const clean = MAGIC_DATA.invocaciones.filter(
          (i) => i.categoria !== 'INVOCACIONES PERSONALIZADAS',
        );
        if (!fNorm) {
          const counts = new Map<string, number>();
          for (const item of clean) {
            counts.set(item.categoria, (counts.get(item.categoria) ?? 0) + 1);
          }
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Grupo de invocación</th>
                  <th className="text-right">Entradas registradas</th>
                  <th>Ejemplos</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(counts.entries()).map(([cat, count]) => {
                  const sample = clean
                    .filter((x) => x.categoria === cat)
                    .slice(0, 4)
                    .map((x) => x.nombre)
                    .join(' · ');
                  return (
                    <tr key={cat}>
                      <th scope="row" className="whitespace-nowrap capitalize">{cat.toLowerCase()}</th>
                      <td className="text-right tabular-nums">{count}</td>
                      <td className="text-muted">{sample}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          );
        }
        const rows = clean
          .filter(
            (i) =>
              normalizeWikiText(i.categoria).includes(fNorm) ||
              normalizeWikiText(i.nombre).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin invocaciones para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Invocación / Poder</th>
                <th>Grupo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i, idx) => (
                <tr key={`${i.categoria}-${i.nombre}-${idx}`}>
                  <th scope="row">{i.nombre}</th>
                  <td className="text-muted capitalize">{i.categoria.toLowerCase()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'magic-table': {
        const key = filter ?? 'nivelMagia';
        switch (key) {
          case 'nivelMagia':
            return (
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="text-right">INT</th>
                    <th className="text-right">Nivel de Magia máx.</th>
                  </tr>
                </thead>
                <tbody>
                  {MAGIC_DATA.nivelMagia.slice(0, limit).map((r) => (
                    <tr key={r.int}>
                      <th scope="row" className="text-right tabular-nums">{r.int}</th>
                      <td className="text-right tabular-nums">{r.nivelMagia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          case 'magiaInnata':
            return (
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="text-right">ACT mín.</th>
                    <th className="text-right">Zeón máx. innato</th>
                  </tr>
                </thead>
                <tbody>
                  {MAGIC_DATA.magiaInnata.slice(0, limit).map((r) => (
                    <tr key={r.act}>
                      <th scope="row" className="text-right tabular-nums">{r.act}</th>
                      <td className="text-right tabular-nums">{r.potencial}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          case 'costeConjuros':
            return (
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="text-right">Nivel conjuro desde</th>
                    <th className="text-right">Coste en NM</th>
                  </tr>
                </thead>
                <tbody>
                  {MAGIC_DATA.costeConjuros.slice(0, limit).map((r) => (
                    <tr key={r.nivelConjuro}>
                      <th scope="row" className="text-right tabular-nums">{r.nivelConjuro}–{r.nivelConjuro + 8}</th>
                      <td className="text-right tabular-nums">{r.coste}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          case 'numConjurosLA':
            return (
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="text-right">Nivel de vía</th>
                    <th className="text-right">LA en vía Mayor</th>
                    <th className="text-right">LA en vía Menor</th>
                  </tr>
                </thead>
                <tbody>
                  {MAGIC_DATA.numConjurosLA.slice(0, limit).map((r) => (
                    <tr key={r.nivelVia}>
                      <th scope="row" className="text-right tabular-nums">{r.nivelVia}</th>
                      <td className="text-right tabular-nums">{r.viaMayor}</td>
                      <td className="text-right tabular-nums">{r.viaMenor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          case 'magiaNaturalDifBase':
            return (
              <table className="anima-table text-xs">
                <thead>
                  <tr>
                    <th className="text-right">Nivel de efecto</th>
                    <th className="text-right">Dificultad base (Control de POD)</th>
                  </tr>
                </thead>
                <tbody>
                  {MAGIC_DATA.magiaNaturalDifBase.slice(0, limit).map((r) => (
                    <tr key={r.nivelEfecto}>
                      <th scope="row" className="text-right tabular-nums">{r.nivelEfecto}</th>
                      <td className="text-right tabular-nums">{r.controlPod}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          default:
            return <EmptyRow text={`Tabla mágica «${filter}» no reconocida.`} />;
        }
      }

      case 'metamagic-nodes': {
        const grouped = new Map<
          string,
          { nombre: string; count: number; coste: number; minNv: number | null; maxNv: number | null }
        >();
        for (const n of METAMAGIC_NODES) {
          if (fNorm && !normalizeWikiText(n.nombre).includes(fNorm)) continue;
          const prev = grouped.get(n.nombre);
          if (!prev) {
            grouped.set(n.nombre, {
              nombre: n.nombre,
              count: 1,
              coste: n.costeNivel,
              minNv: n.nivelArquetipo,
              maxNv: n.nivelArquetipo,
            });
          } else {
            prev.count += 1;
            if (n.nivelArquetipo !== null) {
              prev.minNv = prev.minNv === null ? n.nivelArquetipo : Math.min(prev.minNv, n.nivelArquetipo);
              prev.maxNv = prev.maxNv === null ? n.nivelArquetipo : Math.max(prev.maxNv, n.nivelArquetipo);
            }
          }
        }
        const rows = Array.from(grouped.values()).slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin esferas para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Esfera metamágica</th>
                <th className="text-right">Nodos</th>
                <th className="text-right">Coste NM</th>
                <th className="text-right">Req. Nivel</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.nombre}>
                  <th scope="row">{r.nombre}</th>
                  <td className="text-right tabular-nums">{r.count}</td>
                  <td className="text-right tabular-nums">{r.coste}</td>
                  <td className="text-right tabular-nums text-muted">
                    {r.minNv === null
                      ? 'Sin req.'
                      : r.minNv === r.maxNv
                        ? `${r.minNv}`
                        : `${r.minNv}–${r.maxNv}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'sheele-types': {
        if (fNorm === 'escala') {
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th className="text-right">Controlar (mín.)</th>
                  <th className="text-right">Zeón máx. de potenciación</th>
                </tr>
              </thead>
              <tbody>
                {SHEELE_DATA.escalaZeon.slice(0, limit).map((e) => (
                  <tr key={e.controlar}>
                    <th scope="row" className="text-right tabular-nums">{e.controlar}+</th>
                    <td className="text-right tabular-nums">{e.zeonMaximo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (fNorm.startsWith('mejoras')) {
          const sub = fNorm.includes(':') ? fNorm.split(':')[1].trim() : '';
          const rows = SHEELE_DATA.mejoras
            .filter((m) => !sub || normalizeWikiText(m.grupo).includes(sub))
            .slice(0, limit);
          if (rows.length === 0) return <EmptyRow text={`Sin mejoras para «${filter}».`} />;
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Mejora</th>
                  <th>Grupo</th>
                  <th>Efecto</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={`${m.fila}-${m.nombre}`}>
                    <th scope="row" className="whitespace-nowrap">{m.nombre}</th>
                    <td className="text-muted whitespace-nowrap capitalize">{m.grupo.toLowerCase()}</td>
                    <td className="text-muted">{m.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        const rows = SHEELE_DATA.tipos.slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Nombre ej.</th>
                <th className="text-right">AGI</th>
                <th className="text-right">CON</th>
                <th className="text-right">DES</th>
                <th className="text-right">FUE</th>
                <th className="text-right">INT</th>
                <th className="text-right">PER</th>
                <th className="text-right">POD</th>
                <th className="text-right">VOL</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.tipo}>
                  <th scope="row" className="whitespace-nowrap">{s.tipo}</th>
                  <td className="text-muted">{s.nombrePorDefecto}</td>
                  {(['AGI', 'CON', 'DES', 'FUE', 'INT', 'PER', 'POD', 'VOL'] as const).map((k) => (
                    <td key={k} className="text-right tabular-nums">
                      {s.stats[k] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'ki-schools': {
        const rows = PRESET_KI_TECHNIQUES.tecnicas
          .filter(
            (t) =>
              !fNorm ||
              normalizeWikiText(t.escuela).includes(fNorm) ||
              normalizeWikiText(t.nombre).includes(fNorm),
          )
          .slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Técnica</th>
                <th>Escuela</th>
                <th className="text-right">Nv</th>
                <th className="text-right">CM</th>
                <th className="text-right">Ki</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={`${t.escuela}-${t.nombre}`}>
                  <th scope="row">{t.nombre}</th>
                  <td className="text-muted">{t.escuela}</td>
                  <td className="text-right tabular-nums">{t.nivel}</td>
                  <td className="text-right tabular-nums">{t.cm}</td>
                  <td className="text-right tabular-nums">{t.kiEstimado ?? t.kiTexto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'ki-abilities': {
        const isNemesis = fNorm === 'nemesis';
        const source = isNemesis
          ? KI_TECHNIQUES_DATA.habilidadesNemesis
          : KI_TECHNIQUES_DATA.habilidadesKi;
        const rows = source
          .filter(
            (h) =>
              !fNorm ||
              isNemesis ||
              normalizeWikiText(h.nombre).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin habilidades para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Habilidad ({isNemesis ? 'Némesis' : 'Ki'})</th>
                <th className="text-right">Coste CM</th>
                <th className="text-right">Prof.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => (
                <tr key={`${h.rama}-${h.fila}-${h.nombre}`}>
                  <th scope="row">{h.nombre}</th>
                  <td className="text-right tabular-nums">{h.costeCM}</td>
                  <td className="text-right tabular-nums text-muted">{h.profundidad ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'ki-technique-effects': {
        if (fNorm === 'desventajas') {
          const rows = KI_TECHNIQUES_DATA.desventajasDefs.slice(0, limit);
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Desventaja</th>
                  <th>Clase</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.nombre}>
                    <th scope="row">{d.nombre}</th>
                    <td className="text-muted">{d.clase || 'General'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (fNorm === 'resumen') {
          const counts = new Map<string, number>();
          for (const e of KI_TECHNIQUES_DATA.efectosDefs) {
            if (e.categoria === 'EFECTOS PERSONALIZADOS') continue;
            counts.set(e.categoria, (counts.get(e.categoria) ?? 0) + 1);
          }
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Categoría de Efectos</th>
                  <th className="text-right">Efectos definidos</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(counts.entries()).map(([cat, count]) => (
                  <tr key={cat}>
                    <th scope="row" className="capitalize">{cat.toLowerCase()}</th>
                    <td className="text-right tabular-nums">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        const rows = KI_TECHNIQUES_DATA.efectosDefs
          .filter(
            (e) =>
              e.categoria !== 'EFECTOS PERSONALIZADOS' &&
              (!fNorm ||
                normalizeWikiText(e.categoria).includes(fNorm) ||
                normalizeWikiText(e.nombre).includes(fNorm)),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin efectos para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Efecto</th>
                <th>Categoría</th>
                <th>Tipo</th>
                <th>Clase</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={`${e.categoria}-${e.nombre}`}>
                  <th scope="row">{e.nombre}</th>
                  <td className="text-muted capitalize">{e.categoria.replace('EFECTOS ', '').toLowerCase()}</td>
                  <td className="text-muted">{e.tipo || '—'}</td>
                  <td className="text-muted">{e.clase || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'martial-arts': {
        const rows = COMBAT_ARTS_DATA.artesMarciales
          .filter(
            (am) =>
              !fNorm ||
              normalizeWikiText(am.categoria).includes(fNorm) ||
              normalizeWikiText(am.nombre).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin Artes Marciales para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Arte Marcial (grado)</th>
                <th>Tipo</th>
                <th className="text-right">CM</th>
                <th className="text-right">Daño</th>
                <th className="text-right">HA</th>
                <th className="text-right">HP</th>
                <th className="text-right">HE</th>
                <th className="text-right">Turno</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((am) => (
                <tr key={`${am.fila}-${am.nombre}`}>
                  <th scope="row" className="whitespace-nowrap">{am.nombre}</th>
                  <td className="text-muted">{am.categoria.includes('AVANZADAS') ? 'Avanzada' : 'Básica'}</td>
                  <td className="text-right tabular-nums">{am.cmTotal}</td>
                  <td className="text-right tabular-nums">{am.danoBase || '—'}</td>
                  <td className="text-right tabular-nums">{am.bonoAtaque || '—'}</td>
                  <td className="text-right tabular-nums">{am.bonoParada || '—'}</td>
                  <td className="text-right tabular-nums">{am.bonoEsquiva || '—'}</td>
                  <td className="text-right tabular-nums">{am.bonoTurno || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'ars-magnus': {
        const rows = COMBAT_ARTS_DATA.arsMagnus
          .filter(
            (m) =>
              m.categoria !== 'ARS MAGNUS PERSONALIZADOS' &&
              (!fNorm ||
                normalizeWikiText(m.categoria).includes(fNorm) ||
                normalizeWikiText(m.nombre).includes(fNorm)),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin Ars Magnus para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Ars Magnus / Arma</th>
                <th>Grupo</th>
                <th className="text-right">PD</th>
                <th className="text-right">CM</th>
                <th>Resumen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={`${m.fila}-${m.nombre}`}>
                  <th scope="row" className="whitespace-nowrap">{m.nombre}</th>
                  <td className="text-muted capitalize whitespace-nowrap">{m.categoria.toLowerCase()}</td>
                  <td className="text-right tabular-nums">{m.pd}</td>
                  <td className="text-right tabular-nums">{m.cm}</td>
                  <td className="text-muted">{m.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'style-tables': {
        if (fNorm === 'armas-am') {
          const rows = COMBAT_ARTS_DATA.tablasArmasAM.slice(0, limit);
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Tabla de Armas (AM)</th>
                  <th className="text-right">PD</th>
                  <th>Armas compatibles</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.nombre}>
                    <th scope="row" className="whitespace-nowrap">{t.arteMarcial || t.nombre}</th>
                    <td className="text-right tabular-nums">{t.coste}</td>
                    <td className="text-muted">{t.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        const rows = COMBAT_ARTS_DATA.tablasEstilo
          .filter((t) => !fNorm || normalizeWikiText(t.nombre).includes(fNorm))
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin Tablas de Estilo para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Tabla de Estilo</th>
                <th className="text-right">PD</th>
                <th>Efecto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.nombre}>
                  <th scope="row" className="whitespace-nowrap">{t.nombre}</th>
                  <td className="text-right tabular-nums">{t.coste}</td>
                  <td className="text-muted">{t.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'psychic-powers': {
        const rows = PSYCHIC_DATA.poderes
          .filter(
            (p) =>
              !fNorm ||
              normalizeWikiText(p.disciplina).includes(fNorm) ||
              normalizeWikiText(p.nombre).includes(fNorm),
          )
          .slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Poder</th>
                <th>Disciplina</th>
                <th className="text-right">Nv</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={`${p.disciplina}-${p.nombre}`}>
                  <th scope="row">{p.nombre}</th>
                  <td className="text-muted">{p.disciplina}</td>
                  <td className="text-right tabular-nums">{p.nivel}</td>
                  <td className="text-muted">{p.accion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'psychic-disciplines': {
        const rows = PSYCHIC_DATA.disciplinas
          .filter(
            (d) =>
              !fNorm ||
              normalizeWikiText(d.nombre).includes(fNorm) ||
              normalizeWikiText(d.modificador).includes(fNorm),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin disciplinas para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Disciplina</th>
                <th className="text-right">Nv 1</th>
                <th className="text-right">Nv 2</th>
                <th className="text-right">Nv 3</th>
                <th>Modificador / Regla especial</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const pod = PSYCHIC_DATA.poderes.filter((p) => p.disciplina === d.nombre);
                const c1 = pod.filter((p) => p.nivel === 1).length;
                const c2 = pod.filter((p) => p.nivel === 2).length;
                const c3 = pod.filter((p) => p.nivel === 3).length;
                return (
                  <tr key={d.nombre}>
                    <th scope="row" className="whitespace-nowrap">{d.nombre}</th>
                    <td className="text-right tabular-nums">{c1}</td>
                    <td className="text-right tabular-nums">{c2}</td>
                    <td className="text-right tabular-nums">{c3}</td>
                    <td className="text-muted">{d.modificador}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      }

      case 'psychic-patterns': {
        const rows = PSYCHIC_DATA.patronesMentales
          .filter(
            (pm) =>
              !pm.nombre.startsWith('Cancelación:') &&
              !pm.nombre.startsWith('Patrón mental #') &&
              (!fNorm ||
                normalizeWikiText(pm.nombre).includes(fNorm) ||
                normalizeWikiText(pm.opuesto ?? '').includes(fNorm)),
          )
          .slice(0, limit);
        if (rows.length === 0) return <EmptyRow text={`Sin patrones para «${filter}».`} />;
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Patrón mental</th>
                <th className="text-right">Coste PD</th>
                <th>Opuesto</th>
                <th>Bono</th>
                <th>Penalizador</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((pm) => (
                <tr key={pm.nombre}>
                  <th scope="row" className="whitespace-nowrap">{pm.nombre}</th>
                  <td className="text-right tabular-nums whitespace-nowrap">
                    {pm.coste} / {pm.coste2 ?? pm.coste}
                  </td>
                  <td className="text-muted whitespace-nowrap">{pm.opuesto || '—'}</td>
                  <td className="text-muted">{pm.bonos}</td>
                  <td className="text-muted">{pm.penalizador}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'psychic-table': {
        if (fNorm === 'cv') {
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th className="text-right">CV totales gastados</th>
                  <th className="text-right">Bono al Potencial Psíquico</th>
                </tr>
              </thead>
              <tbody>
                {PSYCHIC_DATA.potencialPorCV.slice(0, limit).map((r) => (
                  <tr key={r.cvs}>
                    <th scope="row" className="text-right tabular-nums">{r.cvs} CV</th>
                    <td className="text-right tabular-nums">+{r.bonusPotPsi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th className="text-right">VOL</th>
                <th className="text-right">Potencial Psíquico base</th>
              </tr>
            </thead>
            <tbody>
              {PSYCHIC_DATA.potencialPorVol.slice(0, limit).map((r) => (
                <tr key={r.vol}>
                  <th scope="row" className="text-right tabular-nums">{r.vol}</th>
                  <td className="text-right tabular-nums">+{r.potencial}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'elan-deities': {
        const canon = ELAN_DATA.deidades.filter(
          (d) => d.nombre !== 'Elan Personalizado' && d.nombre !== '0',
        );
        const exactDeity = fNorm
          ? canon.find((d) => normalizeWikiText(d.nombre) === fNorm)
          : undefined;
        if (exactDeity) {
          const dones = exactDeity.dones
            .filter((d) => d.nombre && d.nombre !== '0')
            .slice(0, limit);
          return (
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Don ({exactDeity.nombre})</th>
                  <th className="text-right">Elan mín.</th>
                  <th className="text-right">Coste</th>
                  <th>Resumen</th>
                </tr>
              </thead>
              <tbody>
                {dones.map((d) => (
                  <tr key={`${exactDeity.nombre}-${d.fila}-${d.nombre}`}>
                    <th scope="row" className="whitespace-nowrap">{d.nombre}</th>
                    <td className="text-right tabular-nums">{d.elanMin}</td>
                    <td className="text-right tabular-nums">{d.coste}</td>
                    <td className="text-muted">{d.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        const rows = canon
          .filter((d) => !fNorm || normalizeWikiText(d.nombre).includes(fNorm))
          .slice(0, limit);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                <th>Deidad</th>
                <th className="text-right">Dones registrados</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.nombre}>
                  <th scope="row">{d.nombre}</th>
                  <td className="text-right tabular-nums text-muted">
                    {d.dones.filter((dn) => dn.nombre && dn.nombre !== '0').length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'core-table': {
        const key = (filter ?? 'bonoStats') as keyof typeof CORE_TABLES;
        const raw = CORE_TABLES[key];
        if (!Array.isArray(raw)) {
          return <EmptyRow text={`Tabla base «${filter}» no encontrada en core_tables.json.`} />;
        }
        const slice = raw.slice(0, limit) as Array<Record<string, unknown>>;
        if (slice.length === 0) return <EmptyRow text="Tabla vacía." />;
        const cols = Object.keys(slice[0]);
        return (
          <table className="anima-table text-xs">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((row, idx) => (
                <tr key={idx}>
                  {cols.map((c) => (
                    <td key={c} className="tabular-nums">
                      {String(row[c] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      }

      case 'bestiary-group':
        return <BestiaryGroupEmbed filter={filter} limit={limit} />;
    }
  }, [embedType, fNorm, filter, limit]);

  return (
    <div className="my-4 anima-plate overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-strong/50 bg-surface-elevated/80 px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
          <Database className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
          {heading}
        </span>
        <span className="text-[10px] text-muted" title={meta.sourcePath}>
          Catálogo oficial · referencia integrada
        </span>
      </div>
      <div className="table-wrapper">{content}</div>
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return <div className="p-3 text-xs text-muted">{text}</div>;
}

const BESTIARY_SECTIONS_META: Array<{
  id: BestiarySectionId;
  label: string;
  source: string;
  count: number;
}> = [
  { id: 'seres_core', label: 'Seres del Core Exxet', source: 'Core Exxet (Cap. 27)', count: 20 },
  { id: 'seres_lqc', label: 'Los que Caminaron con Nosotros', source: 'Hijos de Gaïa (Cap. 1)', count: 99 },
  { id: 'seres_web', label: 'Criaturas de Complemento Web', source: 'Complemento Web Vol. 1', count: 4 },
  { id: 'seres_extra', label: 'Seres y entidades extra', source: 'Bestiario compilado', count: 43 },
  { id: 'arquetipos_core', label: 'Arquetipos base', source: 'Core Exxet (Cap. 25)', count: 41 },
  { id: 'arquetipos_gaia1', label: 'Arquetipos del Viejo Continente', source: 'Gaïa Vol. I', count: 80 },
  { id: 'arquetipos_gaia2', label: 'Arquetipos de Eurakia e Interregnos', source: 'Gaïa Vol. II', count: 44 },
  { id: 'animales', label: 'Fauna y animales comunes', source: 'Bestiario oficial', count: 33 },
];

/**
 * Carga bajo demanda una única sección JSON del Bestiario (nunca `seres_lore.json`, 1,19 MB)
 * o muestra el índice resumido de las 8 secciones (364 entradas oficiales).
 */
function BestiaryGroupEmbed({ filter, limit }: { filter?: string; limit: number }) {
  const sectionId = BESTIARY_SECTIONS_META.find((s) => s.id === filter)?.id;
  const [entries, setEntries] = React.useState<BestiaryEntry[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sectionId) return;
    let alive = true;
    void loadBestiarySection(sectionId)
      .then((list) => {
        if (alive) setEntries(list);
      })
      .catch(() => {
        if (alive) setError('No se pudo cargar esta sección del Bestiario.');
      });
    return () => {
      alive = false;
    };
  }, [sectionId]);

  if (!sectionId) {
    return (
      <table className="anima-table text-xs">
        <thead>
          <tr>
            <th>Sección del Bestiario</th>
            <th>Fuente oficial</th>
            <th className="text-right">Fichas</th>
          </tr>
        </thead>
        <tbody>
          {BESTIARY_SECTIONS_META.map((s) => (
            <tr key={s.id}>
              <th scope="row" className="whitespace-nowrap">{s.label}</th>
              <td className="text-muted">{s.source}</td>
              <td className="text-right tabular-nums">{s.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (error) return <EmptyRow text={error} />;
  if (!entries) return <EmptyRow text="Cargando sección en diferido…" />;

  return (
    <table className="anima-table text-xs">
      <thead>
        <tr>
          <th>Criatura / Arquetipo</th>
          <th>Tipo / Gnosis</th>
          <th className="text-right">Nv</th>
          <th className="text-right">PV</th>
          <th>TA</th>
        </tr>
      </thead>
      <tbody>
        {entries.slice(0, limit).map((e) => (
          <tr key={e.id}>
            <th scope="row" className="whitespace-nowrap">{e.nombre}</th>
            <td className="text-muted whitespace-nowrap">
              {e.tipoCriatura}
              {e.gnosis ? ` ${e.gnosis}` : ''}
            </td>
            <td className="text-right tabular-nums">{e.nivel}</td>
            <td className="text-right tabular-nums">{e.pvTexto || e.pv}</td>
            <td className="text-muted truncate max-w-36">{e.taTexto || 'Ninguna'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
