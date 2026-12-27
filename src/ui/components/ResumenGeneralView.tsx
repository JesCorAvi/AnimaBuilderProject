import * as React from 'react';
import { BookOpen, Download, FileSpreadsheet, Printer, ScrollText } from 'lucide-react';
import { ADVANTAGES_DATA, CORE_TABLES } from '@/data';
import { STAT_KEYS, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { formatCategoryAndLevel } from '@/ui/lib/formatCharacter';
import { CharacterNotebookPanel } from '@/ui/components/CharacterNotebookPanel';
import { InventarioView } from '@/ui/components/InventarioView';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';
import { PortraitAvatar } from '@/ui/primitives/PortraitAvatar';
import { StatCard, SubTabs } from '@/ui/primitives/Layout';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  SectionTitle,
  Select,
  Textarea,
  ToggleSwitch,
} from '@/ui/primitives/ui';

export function ResumenGeneralView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const exportActiveJson = useCharacterStore((s) => s.exportActiveJson);
  const [subTab, setSubTab] = React.useState<'resumen' | 'equipo' | 'cuaderno' | 'notas'>('resumen');
  const [newLang, setNewLang] = React.useState('');
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    outcome: XlsmExportOutcome | null;
  } | null>(null);
  const [xlsmExporting, setXlsmExporting] = React.useState(false);

  const handleExport = () => {
    const raw = exportActiveJson();
    if (!raw) return;
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(sheet.general.nombre || 'personaje').replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_')}.anima.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  const handleExportXlsm = async () => {
    if (xlsmExporting) return;
    setXlsmExporting(true);
    try {
      const outcome = await runXlsmExport(sheet);
      if (!outcome) {
        setXlsmModal({ mode: 'missing-template', outcome: null });
      } else {
        setXlsmModal({ mode: 'done', outcome });
      }
    } finally {
      setXlsmExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<ScrollText className="h-4 w-4 text-primary" aria-hidden="true" />}
        title="Resumen"
        meta="Vista ejecutiva, equipo, monedas, idiomas y notas"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={xlsmExporting}
              onClick={() => void handleExportXlsm()}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              {xlsmExporting ? 'Exportando…' : 'Exportar .xlsm'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar JSON
            </Button>
            <Button size="sm" onClick={() => setActiveTab('impresion')}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              PDF / Impresión
            </Button>
          </>
        }
      />

      <SubTabs
        ariaLabel="Secciones de Resumen"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'resumen', label: 'Ficha Resumen' },
          { id: 'equipo', label: 'Equipo y Monedas', count: sheet.inventario.length },
          { id: 'cuaderno', label: 'Cuaderno' },
          { id: 'notas', label: 'Idiomas y Notas', count: sheet.general.idiomas.length },
        ]}
      />

      {subTab === 'resumen' && (
        <div className="space-y-5">
          {(() => {
            const totalWeight = sheet.inventario.reduce((acc, it) => acc + it.peso * it.cantidad, 0);
            const overMax = totalWeight > computed.char.cargaMaxima && computed.char.cargaMaxima > 0;
            const overNat = totalWeight > computed.char.pesoNatural && computed.char.pesoNatural > 0;
            return (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Puntos de Vida" value={computed.char.pv.total} sublabel={`Regen. ${computed.char.regeneracion.total}`} tone="danger" />
                <StatCard label="Turno Natural" value={computed.char.turnoNatural.total} sublabel={`Mov. ${computed.char.tipoMovimiento.total}`} tone="primary" />
                {!sheet.vistaLite && (
                  <>
                    <StatCard label="Zeón / Ki" value={`${computed.magic.zeonMax} / ${computed.ki.kiTotal}`} sublabel={`ACT ${computed.magic.actFinal} · Acum ${computed.ki.acumTotal}`} />
                    <StatCard label="Potencial Psíquico" value={computed.psychic.potencialPsi} sublabel={`CV ${computed.psychic.cvGastados}/${computed.psychic.cvFinal}`} tone="psychic" />
                  </>
                )}
                {sheet.vistaLite && (
                  <StatCard
                    label="Carga"
                    value={`${totalWeight.toFixed(1)} kg`}
                    sublabel={`Nat ${computed.char.pesoNatural} / Máx ${computed.char.cargaMaxima}`}
                    tone={overMax ? 'danger' : overNat ? 'default' : 'success'}
                  />
                )}
              </div>
            );
          })()}

          {/* Vista ejecutiva fiel a `02_Resumen_p1.png`: Identidad/Stats/Resistencias + Combate/TA + Ki/Magia/Psíquica + Secundarias compactas */}
          <Card className="overflow-hidden">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-border">
                <PortraitAvatar
                  url={sheet.general.retratoDataUrl}
                  name={computed.resumen.nombre}
                  className="h-12 w-12"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold text-foreground truncate leading-tight">
                    {computed.resumen.nombre}
                  </h2>
                  <p className="text-xs text-muted truncate">
                    {sheet.general.raza}
                    {sheet.general.nephilim ? ` · ${sheet.general.nephilim}` : ''} — {formatCategoryAndLevel(computed)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 text-center border-b border-border pb-3">
                {STAT_KEYS.map((key) => {
                  const st = computed.char.stats[key];
                  return (
                    <div key={key} className="rounded-[3px] bg-surface-elevated/50 py-1.5">
                      <div className="text-[10px] font-bold text-muted">{key}</div>
                      <div className="text-lg font-bold tabular-nums leading-tight">{st.final}</div>
                      <div className="text-[11px] font-semibold text-primary tabular-nums">
                        {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs tabular-nums">
                {(['RF', 'RE', 'RV', 'RM', 'RP'] as const).map((rk) => (
                  <div key={rk} className="rounded-[3px] border border-border py-1.5">
                    <span className="font-bold text-muted mr-1">{rk}</span>
                    <span className="font-bold text-foreground">{computed.char.resistencias[rk].total}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="rounded-[3px] border border-border p-3 space-y-1.5">
                  <div className="font-bold uppercase tracking-wide text-muted text-[10px]">Combate y Armadura</div>
                  {computed.combat.armas.slice(0, 4).map((w) => (
                    <div key={w.id} className="flex justify-between gap-2 border-b border-border/50 pb-0.5 tabular-nums">
                      <span className="font-medium truncate">{w.nombre}</span>
                      <span className="text-muted shrink-0">
                        T:{w.turnoFinal} · HA:{w.haFinal} · HD:{w.hdFinal} · D:{w.danoFinal}
                      </span>
                    </div>
                  ))}
                  {computed.combat.armas.length === 0 && <div className="text-muted">Sin armas equipadas.</div>}
                  <div className="pt-1 text-[11px] tabular-nums">
                    <strong>TA Cuerpo:</strong>{' '}
                    {(['FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE'] as const)
                      .map((d) => `${d} ${computed.combat.taCuerpo[d]}`)
                      .join(' · ')}
                  </div>
                </div>

                <div className="rounded-[3px] border border-border p-3 space-y-1.5">
                  <div className="font-bold uppercase tracking-wide text-muted text-[10px]">
                    Ramas sobrenaturales y rasgos
                  </div>
                  {sheet.preferencias.mostrarKi && (
                    <div><strong>Ki:</strong> {computed.ki.kiTotal} (Acum {computed.ki.acumTotal} · CM {computed.ki.cmUsado}/{computed.ki.cmTotal})</div>
                  )}
                  {sheet.preferencias.mostrarMagia && (
                    <div><strong>Magia:</strong> Zeón {computed.magic.zeonMax} · ACT {computed.magic.actFinal} · NvMag {computed.magic.nivelMagiaUsado}/{computed.magic.nivelMagiaMax}</div>
                  )}
                  {sheet.preferencias.mostrarPsiquica && (
                    <div><strong>Psíquica:</strong> CV {computed.psychic.cvGastados}/{computed.psychic.cvFinal} · Pot. {computed.psychic.potencialPsi}</div>
                  )}
                  {sheet.preferencias.mostrarPoderes && (
                    <>
                      <div className="text-muted truncate">
                        <strong className="text-foreground">Ventajas:</strong> {sheet.ventajas.join(', ') || '—'}
                      </div>
                      {sheet.legados.length > 0 && (
                        <div className="space-y-0.5">
                          <div className="text-foreground font-semibold">
                            Legados de Sangre ({sheet.legados.length})
                            {!sheet.sinAjusteLegados && sheet.ajusteLegadosComoNivel && (
                              <span className="ml-1.5 font-normal text-danger">(+1 Ajuste Nv)</span>
                            )}
                          </div>
                          {sheet.legados.map((l) => {
                            const def = ADVANTAGES_DATA.legadosDeSangre.find((x) => x.nombre === l);
                            return (
                              <div key={l} className="text-[11px] text-muted leading-snug">
                                <span className="italic text-foreground/90">{l}:</span>{' '}
                                {def?.resumenEfectos || def?.descripcion || 'Legado personalizado.'}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="text-[11px] leading-relaxed border-t border-border pt-2.5 text-muted">
                <strong className="text-foreground uppercase text-[10px] mr-1.5">Secundarias destacadas:</strong>
                {computed.secondary.skills
                  .filter((sk) => sk.oficial && sk.total !== 0)
                  .map((sk) => `${sk.nombre} ${sk.total}`)
                  .join(' · ') || 'Sin bonos aún.'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bloques visibles en Resumen y PDF (equivalente BtnKi / BtnMagia / BtnPsiquica / BtnPoderes)</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-x-8 gap-y-3">
              <ToggleSwitch
                label="Mostrar Ki"
                checked={sheet.preferencias.mostrarKi}
                onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, mostrarKi: v } }))}
              />
              <ToggleSwitch
                label="Mostrar Magia / Sheele"
                checked={sheet.preferencias.mostrarMagia}
                onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, mostrarMagia: v } }))}
              />
              <ToggleSwitch
                label="Mostrar Psíquica"
                checked={sheet.preferencias.mostrarPsiquica}
                onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, mostrarPsiquica: v } }))}
              />
              <ToggleSwitch
                label="Mostrar Poderes y Ventajas"
                checked={sheet.preferencias.mostrarPoderes}
                onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, mostrarPoderes: v } }))}
              />
              <ToggleSwitch
                label="Vista compacta / Lite (Resumen!AU3)"
                checked={sheet.vistaLite}
                onChange={(v) => updateActive((s) => ({ ...s, vistaLite: v }))}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {subTab === 'equipo' && <InventarioView sheet={sheet} computed={computed} />}

      {subTab === 'cuaderno' && <CharacterNotebookPanel characterId={sheet.id} />}

      {subTab === 'notas' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                Idiomas ({sheet.general.idiomas.length} / {computed.char.idiomasMax} base INT)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {sheet.general.idiomas.map((lang) => (
                  <Badge key={lang} variant="primary" className="gap-1.5 pr-1">
                    {lang}
                    <button
                      type="button"
                      aria-label={`Quitar idioma ${lang}`}
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          general: { ...s.general, idiomas: s.general.idiomas.filter((l) => l !== lang) },
                        }))
                      }
                      className="hover:text-danger cursor-pointer px-0.5"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Select value={newLang} onChange={(e) => setNewLang(e.target.value)} className="flex-1">
                  <option value="">Seleccionar idioma...</option>
                  {CORE_TABLES.lenguas.map((l) => (
                    <option key={l.nombre} value={l.nombre}>
                      {l.nombre} ({l.tipo})
                    </option>
                  ))}
                </Select>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!newLang || sheet.general.idiomas.includes(newLang)) return;
                    updateActive((s) => ({
                      ...s,
                      general: { ...s.general, idiomas: [...s.general.idiomas, newLang] },
                    }));
                    setNewLang('');
                  }}
                >
                  Añadir
                </Button>
              </div>
              <Field label="Títulos y rango">
                <Input
                  value={sheet.general.titulos}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, titulos: e.target.value } }))}
                />
              </Field>
              <Field label="Contactos">
                <Textarea
                  rows={3}
                  value={sheet.general.contactos}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, contactos: e.target.value } }))}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notas generales y de personalización</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field label="Notas principales (incluidas en PDF)">
                <Textarea
                  rows={6}
                  value={sheet.notas.principal}
                  onChange={(e) => updateActive((s) => ({ ...s, notas: { ...s.notas, principal: e.target.value } }))}
                  placeholder="Historia, personalidad, aliados, objetivos..."
                />
              </Field>
              <Field label="Notas de personalización">
                <Textarea
                  rows={3}
                  value={sheet.notas.personalizacion}
                  onChange={(e) => updateActive((s) => ({ ...s, notas: { ...s.notas, personalizacion: e.target.value } }))}
                />
              </Field>
            </CardContent>
          </Card>
        </div>
      )}
      {xlsmModal && (
        <XlsmExportDialog
          open
          mode={xlsmModal.mode}
          characterName={sheet.general.nombre}
          outcome={xlsmModal.outcome}
          onClose={() => setXlsmModal(null)}
          onTemplateSelected={async (file) => {
            const outcome = await saveTemplateAndExport(file, sheet);
            setXlsmModal({ mode: 'done', outcome });
          }}
        />
      )}
    </div>
  );
}
