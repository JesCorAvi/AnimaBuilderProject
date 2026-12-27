import { Printer } from 'lucide-react';
import { ADVANTAGES_DATA, MAGIC_DATA, PSYCHIC_DATA } from '@/data';
import { DAMAGE_TYPE_KEYS, STAT_KEYS, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import { useCharacterStore } from '@/store/useCharacterStore';
import { groupSecondarySkills } from '@/ui/lib/secondaryGroups';
import { PortraitAvatar } from '@/ui/primitives/PortraitAvatar';
import { Button, Card, CardContent, SectionTitle, ToggleSwitch } from '@/ui/primitives/ui';

export function PrintSheetView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const printMode = useCharacterStore((s) => s.printMode);
  const setPrintMode = useCharacterStore((s) => s.setPrintMode);
  const prefs = sheet.preferencias;

  return (
    <div className="space-y-4">
      <div className="no-print space-y-3">
        <SectionTitle
          icon={<Printer className="h-4 w-4 text-primary" aria-hidden="true" />}
          title="Vista de Impresión / Exportación PDF"
          meta="Paridad con ExportPDF.bas y ExportPDFGrimorio.bas"
          actions={
            <>
              <Button
                size="sm"
                variant={printMode === 'ficha' ? 'default' : 'secondary'}
                onClick={() => setPrintMode('ficha')}
              >
                Ficha completa
              </Button>
              <Button
                size="sm"
                variant={printMode === 'grimorio' ? 'default' : 'secondary'}
                onClick={() => setPrintMode('grimorio')}
              >
                Grimorio / Técnicas
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Imprimir / Guardar PDF
              </Button>
            </>
          }
        />

        <Card>
          <CardContent className="p-3.5 flex flex-wrap gap-x-5 gap-y-2.5">
            <ToggleSwitch
              label="Incluir idiomas"
              checked={prefs.pdfMostrarIdiomas}
              onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, pdfMostrarIdiomas: v } }))}
            />
            <ToggleSwitch
              label="Incluir equipo"
              checked={prefs.pdfMostrarEquipo}
              onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, pdfMostrarEquipo: v } }))}
            />
            <ToggleSwitch
              label="Incluir Sheele"
              checked={prefs.pdfMostrarSheele}
              onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, pdfMostrarSheele: v } }))}
            />
            <ToggleSwitch
              label="Incluir notas"
              checked={prefs.pdfMostrarNotas}
              onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, pdfMostrarNotas: v } }))}
            />
            <ToggleSwitch
              label="Ahorrar tinta (B/N)"
              checked={prefs.pdfAhorrarTinta}
              onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, pdfAhorrarTinta: v } }))}
            />
          </CardContent>
        </Card>
      </div>

      {/* Documento imprimible */}
      <article
        className={`print-page mx-auto max-w-4xl rounded-[3px] border border-border bg-white text-black p-6 space-y-4  ${
          prefs.pdfAhorrarTinta ? 'print-ink-saver' : ''
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-neutral-800 pb-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{computed.resumen.nombre}</h1>
            <p className="text-xs text-neutral-700">
              {sheet.general.raza}
              {sheet.general.nephilim ? ` · ${sheet.general.nephilim}` : ''} — {formatCategoryAndLevel(computed, 'Nivel')}
            </p>
            {sheet.general.jugador && (
              <p className="text-[11px] text-neutral-600">
                Jugador: {sheet.general.jugador} {sheet.general.campana ? `· Campaña: ${sheet.general.campana}` : ''}
              </p>
            )}
          </div>
          <PortraitAvatar
            url={sheet.general.retratoDataUrl}
            name={computed.resumen.nombre}
            hideWhenEmpty
            className="h-20 w-16 border-neutral-400"
            imgClassName="object-contain"
          />
        </header>

        {printMode === 'ficha' ? (
          <>
            <section className="grid grid-cols-8 gap-1.5 text-center print-avoid-break">
              {STAT_KEYS.map((k) => {
                const st = computed.char.stats[k];
                return (
                  <div key={k} className="border border-neutral-400 rounded p-1.5">
                    <div className="text-[10px] font-bold">{k}</div>
                    <div className="text-base font-bold tabular-nums">{st.final}</div>
                    <div className="text-[10px] tabular-nums">{st.bonus >= 0 ? `+${st.bonus}` : st.bonus}</div>
                  </div>
                );
              })}
            </section>

            <section className="grid grid-cols-4 gap-2 text-xs print-avoid-break">
              <div className="border border-neutral-400 rounded p-2">
                <strong>PV:</strong> {computed.char.pv.total} · <strong>Regen:</strong> {computed.char.regeneracion.total}
              </div>
              <div className="border border-neutral-400 rounded p-2">
                <strong>Cansancio:</strong> {computed.char.cansancio.total} · <strong>Mov:</strong> {computed.char.tipoMovimiento.total}
              </div>
              <div className="border border-neutral-400 rounded p-2">
                <strong>Turno Nat:</strong> {computed.char.turnoNatural.total} · <strong>Pres:</strong> {computed.char.presencia.total}
              </div>
              <div className="border border-neutral-400 rounded p-2">
                <strong>Tam:</strong> {computed.char.tamano.total} ({computed.char.tamanoCategoria})
              </div>
            </section>

            <section className="grid grid-cols-5 gap-1.5 text-center text-xs print-avoid-break">
              {(['RF', 'RE', 'RV', 'RM', 'RP'] as const).map((r) => (
                <div key={r} className="border border-neutral-400 rounded p-1.5">
                  <strong>{r}:</strong> {computed.char.resistencias[r].total}
                </div>
              ))}
            </section>

            <section className="space-y-1 text-xs print-avoid-break">
              <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Combate y Armaduras</h2>
              <p>
                <strong>TA Cuerpo:</strong>{' '}
                {DAMAGE_TYPE_KEYS.map((d) => `${d} ${computed.combat.taCuerpo[d]}`).join(' · ')}
              </p>
              <p>
                <strong>TA Cabeza:</strong>{' '}
                {DAMAGE_TYPE_KEYS.map((d) => `${d} ${computed.combat.taCabeza[d]}`).join(' · ')}
              </p>
              {computed.combat.armas.length > 0 && (
                <ul className="list-disc pl-5">
                  {computed.combat.armas.map((w) => (
                    <li key={w.id}>
                      <strong>{w.nombre}</strong> ({w.conocida}): Turno {w.turnoFinal} · HA {w.haFinal} · HD ({w.defensaTipo}) {w.hdFinal} · Daño {w.danoFinal} [{w.critico1}]
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {prefs.mostrarKi && (computed.ki.kiTotal > 0 || computed.ki.cmTotal > 0) && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Dominios del Ki</h2>
                <p>
                  Ki: <strong>{computed.ki.kiTotal}</strong> · Acum: <strong>{computed.ki.acumTotal}</strong> · CM: <strong>{computed.ki.cmUsado}/{computed.ki.cmTotal}</strong>
                </p>
                {sheet.ki.habilidadesActivas.length > 0 && (
                  <p>Habilidades: {sheet.ki.habilidadesActivas.join(', ')}</p>
                )}
              </section>
            )}

            {prefs.mostrarMagia && computed.magic.zeonMax > 0 && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Capacidades Místicas</h2>
                <p>
                  Zeón: <strong>{computed.magic.zeonMax}</strong> · ACT: <strong>{computed.magic.actFinal}</strong> · Reg: <strong>{computed.magic.regZeonFinal}</strong> · Proy. Of/Def: <strong>{computed.magic.proyMagOfensiva}/{computed.magic.proyMagDefensiva}</strong>
                </p>
                {computed.magic.vias.length > 0 && (
                  <p>Vías: {computed.magic.vias.map((v) => `${v.via} (${v.nivelVia})`).join(', ')}</p>
                )}
              </section>
            )}

            {prefs.mostrarPsiquica && computed.psychic.cvFinal > 0 && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Poderes Psíquicos</h2>
                <p>
                  CV: <strong>{computed.psychic.cvGastados}/{computed.psychic.cvFinal}</strong> · Potencial: <strong>{computed.psychic.potencialPsi}</strong> · Proy. Of/Def: <strong>{computed.psychic.proyPsiOfensiva}/{computed.psychic.proyPsiDefensiva}</strong>
                </p>
              </section>
            )}

            {prefs.mostrarPoderes && (sheet.ventajas.length > 0 || sheet.desventajas.length > 0 || sheet.legados.length > 0) && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Ventajas, Desventajas y Legados de Sangre</h2>
                {sheet.ventajas.length > 0 && <p><strong>Ventajas:</strong> {sheet.ventajas.join(', ')}</p>}
                {sheet.desventajas.length > 0 && <p><strong>Desventajas:</strong> {sheet.desventajas.join(', ')}</p>}
                {sheet.legados.length > 0 && (
                  <div className="space-y-0.5 pt-0.5">
                    <p>
                      <strong>Legados de Sangre:</strong>{' '}
                      {!sheet.sinAjusteLegados && sheet.ajusteLegadosComoNivel && '(+1 Mod. de Nivel) '}
                      {sheet.legados.join(', ')}
                    </p>
                    <ul className="list-disc pl-5 text-[10.5px] text-neutral-700">
                      {sheet.legados.map((l) => {
                        const def = ADVANTAGES_DATA.legadosDeSangre.find((x) => x.nombre === l);
                        return (
                          <li key={l}>
                            <strong className="text-neutral-900">{l}:</strong>{' '}
                            {def?.resumenEfectos || def?.descripcion || 'Legado personalizado.'}
                          </li>
                        );
                      })}
                    </ul>
                    {computed.char.recordatorioAfinidadElemental && (
                      <p className="text-[10.5px] italic text-neutral-700">{computed.char.recordatorioAfinidadElemental}</p>
                    )}
                  </div>
                )}
              </section>
            )}

            <section className="text-xs print-avoid-break space-y-2">
              <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Habilidades Secundarias</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                {groupSecondarySkills(computed.secondary.skills.filter((s) => s.oficial)).map(({ group, items }) => (
                  <div key={group} className="print-avoid-break">
                    <div className="font-bold uppercase text-[9.5px] tracking-wider border-b border-neutral-400 mb-0.5">
                      {group}
                    </div>
                    {items.map((sk) => (
                      <div key={sk.orden} className="flex justify-between border-b border-dotted border-neutral-300 text-[10.5px]">
                        <span>{sk.nombre}</span>
                        <strong className="tabular-nums">{sk.total}</strong>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {prefs.pdfMostrarIdiomas && sheet.general.idiomas.length > 0 && (
              <section className="text-xs print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Idiomas</h2>
                <p>{sheet.general.idiomas.join(', ')}</p>
              </section>
            )}

            {prefs.pdfMostrarSheele && sheet.sheele.vinculada !== 'No' && (
              <section className="text-xs print-break-before space-y-1">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Sheele: {computed.sheele.nombre} ({computed.sheele.tipo})</h2>
                <p>Zeón: {computed.sheele.zeonMax} · PV: {computed.sheele.pv} · Presencia: {computed.sheele.presencia} · Regen: {computed.sheele.regeneracion}</p>
              </section>
            )}

            {prefs.pdfMostrarEquipo && sheet.inventario.length > 0 && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Equipo e Inventario</h2>
                <p>Monedas: {sheet.general.monedasOro} MO · {sheet.general.monedasPlata} MP · {sheet.general.monedasCobre} MC</p>
                <ul className="grid grid-cols-2 gap-x-4 list-disc pl-4">
                  {sheet.inventario.map((it) => (
                    <li key={it.id}>{it.nombre} ×{it.cantidad} ({it.ubicacion})</li>
                  ))}
                </ul>
              </section>
            )}

            {prefs.pdfMostrarNotas && sheet.notas.principal && (
              <section className="text-xs space-y-1 print-avoid-break">
                <h2 className="font-bold border-b border-neutral-400 pb-0.5 uppercase text-[11px]">Notas</h2>
                <p className="whitespace-pre-wrap">{sheet.notas.principal}</p>
              </section>
            )}
          </>
        ) : (
          <div className="space-y-4 text-xs">
            {sheet.ki.tecnicas.length > 0 && (
              <section className="space-y-2">
                <h2 className="font-bold border-b border-neutral-500 pb-0.5 uppercase">Técnicas de Ki</h2>
                {computed.ki.tecnicas.map((t, i) => {
                  const raw = sheet.ki.tecnicas[i];
                  const kiParts = raw?.kiDistribuido
                    ? Object.entries(raw.kiDistribuido)
                        .filter(([, v]) => v > 0)
                        .map(([k, v]) => {
                          const m = raw.kiMantDistribuido?.[k] ?? 0;
                          return `${k} ${v}${m > 0 ? ` (Mant. ${m})` : ''}`;
                        })
                        .join(' · ')
                    : '';
                  return (
                    <div key={t.id} className="border border-neutral-400 rounded p-2 print-avoid-break">
                      <strong>{t.nombre}</strong> (Nv {t.nivel} · {t.cmFinal} CM · Ki Total: {t.costeKiTotal}
                      {t.mantenimiento > 0 ? ` · Mant.: ${t.mantenimiento}` : ''})
                      {kiParts && <div className="text-[10.5px] font-semibold text-neutral-800 mt-0.5">Coste Ki: {kiParts}</div>}
                      <p className="text-neutral-700 mt-0.5">{raw?.descripcion}</p>
                    </div>
                  );
                })}
              </section>
            )}

            {sheet.misticos.conjurosVia.length > 0 && (
              <section className="space-y-2">
                <h2 className="font-bold border-b border-neutral-500 pb-0.5 uppercase">Grimorio Místico</h2>
                {sheet.misticos.conjurosVia.map((name) => {
                  const sp = MAGIC_DATA.conjuros.find((c) => c.nombre === name);
                  return (
                    <div key={name} className="border border-neutral-400 rounded p-2 print-avoid-break space-y-1">
                      <div className="flex justify-between gap-2">
                        <strong>{name}</strong>
                        {sp && <span className="text-neutral-600">{sp.via} · Nv {sp.nivel} · {sp.tipo} · {sp.accion || 'Activa'}</span>}
                      </div>
                      {sp && <p className="text-neutral-700">{sp.efecto}</p>}
                      {sp && (
                        <table className="w-full text-[10px] border-t border-neutral-300 mt-1">
                          <thead>
                            <tr className="text-left text-neutral-600">
                              <th className="pr-2">Grado</th>
                              <th className="pr-2">Int. R.</th>
                              <th className="pr-2">Zeón</th>
                              <th className="pr-2">Mant.</th>
                              <th>Efecto</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(['base', 'intermedio', 'avanzado', 'arcano'] as const).map((g) => (
                              <tr key={g} className="border-t border-dotted border-neutral-300">
                                <td className="font-semibold capitalize pr-2">{g}</td>
                                <td className="pr-2 tabular-nums">{sp.intReq[g]}</td>
                                <td className="pr-2 tabular-nums">{sp.zeon[g]}</td>
                                <td className="pr-2 tabular-nums">{sp.mantenimiento[g] || '—'}</td>
                                <td>{sp.grados[g] || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  );
                })}
              </section>
            )}

            {sheet.psiquicos.poderes.length > 0 && (
              <section className="space-y-2">
                <h2 className="font-bold border-b border-neutral-500 pb-0.5 uppercase">Grimorio Psíquico</h2>
                {sheet.psiquicos.poderes.map((pw) => {
                  const def = PSYCHIC_DATA.poderes.find((p) => p.nombre === pw.nombre);
                  return (
                    <div key={pw.nombre} className="border border-neutral-400 rounded p-2 print-avoid-break">
                      <strong>{pw.nombre}</strong> {def ? `(${def.disciplina} · Nv ${def.nivel})` : ''}
                      {def?.descripcionPdf && <p className="text-neutral-700 mt-0.5">{def.descripcionPdf}</p>}
                    </div>
                  );
                })}
              </section>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
