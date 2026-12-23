import * as React from 'react';
import { BookOpen, Download, Printer, ScrollText } from 'lucide-react';
import { CORE_TABLES } from '@/data';
import { STAT_KEYS, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { InventarioView } from '@/ui/components/InventarioView';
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
  const { updateActive, setActiveTab, exportActiveJson } = useCharacterStore();
  const [subTab, setSubTab] = React.useState<'resumen' | 'equipo' | 'notas'>('resumen');
  const [newLang, setNewLang] = React.useState('');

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

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<ScrollText className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Resumen"
        subtitle="Hojas Resumen y General — vista ejecutiva, visibilidad de bloques, equipo, monedas, idiomas y notas"
        actions={
          <>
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

          <Card>
            <CardContent className="p-5 grid grid-cols-4 sm:grid-cols-8 gap-3 text-center">
              {STAT_KEYS.map((key) => {
                const st = computed.char.stats[key];
                return (
                  <div key={key}>
                    <div className="text-[11px] font-semibold text-muted">{key}</div>
                    <div className="text-xl font-bold tabular-nums">{st.final}</div>
                    <div className="text-xs font-semibold text-primary tabular-nums">
                      {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                    </div>
                  </div>
                );
              })}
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
    </div>
  );
}
