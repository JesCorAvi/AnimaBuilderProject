import * as React from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  BookOpen,
  Download,
  ImagePlus,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { CATEGORIES_DATA, CORE_TABLES, RACES } from '@/data';
import { STAT_KEYS, type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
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
  const { updateActive, levelUpActive, setActiveTab, exportActiveJson } = useCharacterStore();
  const [newLang, setNewLang] = React.useState('');
  const imgRef = React.useRef<HTMLInputElement>(null);

  const baseRaces = RACES.filter((r) => !r.esNephilim);
  const nephilimRaces = RACES.filter((r) => r.esNephilim);

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      updateActive((s) => ({ ...s, general: { ...s.general, retratoDataUrl: dataUrl } }));
    };
    reader.readAsDataURL(file);
  };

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
        title="Resumen y Datos Generales"
        subtitle="Equivalente completo de las hojas Resumen y General de Ficha Anima v8.7.0.xlsm"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => levelUpActive()}>
              <ArrowUpCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              Subir +1 nivel
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveTab('impresion')}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Vista PDF / Imprimir
            </Button>
          </>
        }
      />

      {/* Alertas de validación del motor */}
      {computed.warnings.length > 0 && (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Avisos y validaciones de reglas ({computed.warnings.length})</span>
            </div>
            <ul className="space-y-1 text-xs">
              {computed.warnings.slice(0, 8).map((w) => (
                <li key={w.id} className="flex items-center gap-2">
                  <Badge variant={w.severity === 'error' ? 'danger' : w.severity === 'warning' ? 'warning' : 'neutral'}>
                    {w.module}
                  </Badge>
                  <span className="text-foreground">{w.message}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Cabecera KPI viva */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-[11px] text-muted uppercase">
              <span>Nivel</span>
              <BreakdownTip title="Ajuste de nivel" breakdown={computed.char.ajusteNivel} />
            </div>
            <div className="text-xl font-bold tabular-nums mt-0.5">{computed.resumen.nivelTexto}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-[11px] text-muted uppercase">
              <span>PV</span>
              <BreakdownTip title="Puntos de Vida" breakdown={computed.char.pv} />
            </div>
            <div className="text-xl font-bold tabular-nums text-danger mt-0.5">{computed.char.pv.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-[11px] text-muted uppercase">
              <span>Turno Nat.</span>
              <BreakdownTip title="Turno Natural" breakdown={computed.char.turnoNatural} />
            </div>
            <div className="text-xl font-bold tabular-nums mt-0.5">{computed.char.turnoNatural.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-[11px] text-muted uppercase">
              <span>PD Libres</span>
              <BreakdownTip
                title="PD Totales"
                breakdown={{
                  total: computed.dev.pdTotales,
                  items: [
                    { label: 'PD por nivel', value: computed.dev.pdTotales, source: 'PDs!R17' },
                    { label: 'PD gastados', value: -computed.dev.pdGastadosTotal, source: 'PDs!Y188' },
                  ],
                  formulaRef: 'PDs!AA17 - PDs!Y188',
                }}
              />
            </div>
            <div
              className={`text-xl font-bold tabular-nums mt-0.5 ${
                computed.dev.pdLibres < 0 ? 'text-danger' : 'text-success'
              }`}
            >
              {computed.dev.pdLibres}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="text-[11px] text-muted uppercase">Presencia</div>
            <div className="text-xl font-bold tabular-nums mt-0.5">{computed.char.presencia.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="text-[11px] text-muted uppercase">PC Libres</div>
            <div
              className={`text-xl font-bold tabular-nums mt-0.5 ${
                computed.pcResumen.libres < 0 ? 'text-danger' : 'text-primary'
              }`}
            >
              {computed.pcResumen.libres}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mini barra de características en Resumen */}
      <Card>
        <CardContent className="p-3.5 grid grid-cols-4 sm:grid-cols-8 gap-2 text-center">
          {STAT_KEYS.map((key) => {
            const st = computed.char.stats[key];
            return (
              <div key={key} className="rounded-lg bg-surface-elevated border border-border/70 p-2">
                <div className="text-[10px] font-semibold text-muted">{key}</div>
                <div className="text-lg font-bold tabular-nums leading-tight">{st.final}</div>
                <div className="text-[11px] text-primary tabular-nums">
                  {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Visibilidad de módulos (paridad BtnKi / BtnMagia / BtnPsiquica / BtnPoderes de Sheet10.cls) */}
      <Card>
        <CardHeader>
          <CardTitle>Módulos visibles en Resumen y PDF (paridad macros VBA)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-x-6 gap-y-3">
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
            label="Mostrar Poderes / Ventajas"
            checked={sheet.preferencias.mostrarPoderes}
            onChange={(v) => updateActive((s) => ({ ...s, preferencias: { ...s.preferencias, mostrarPoderes: v } }))}
          />
        </CardContent>
      </Card>

      {/* Datos generales + Retrato (paridad Fit_Image_1/2) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Identidad y Origen (hoja General)</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <Field label="Nombre" className="sm:col-span-2">
              <Input
                value={sheet.general.nombre}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, nombre: e.target.value } }))}
              />
            </Field>
            <Field label="Jugador">
              <Input
                value={sheet.general.jugador}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, jugador: e.target.value } }))}
              />
            </Field>
            <Field label="Raza">
              <Select
                value={sheet.general.raza}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, raza: e.target.value } }))}
              >
                {baseRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Nephilim">
              <Select
                value={sheet.general.nephilim}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, nephilim: e.target.value } }))}
              >
                <option value="">Ninguno</option>
                {nephilimRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Etnia">
              <Select
                value={sheet.general.etnia}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, etnia: e.target.value } }))}
              >
                <option value="">Sin especificar</option>
                {CORE_TABLES.etnias.map((et) => (
                  <option key={et} value={et}>{et}</option>
                ))}
              </Select>
            </Field>
            <Field label="Sexo">
              <Select
                value={sheet.general.sexo}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, sexo: e.target.value } }))}
              >
                {CORE_TABLES.generos.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </Select>
            </Field>
            <Field label="Región">
              <Select
                value={sheet.general.region}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, region: e.target.value } }))}
              >
                <option value="">Sin especificar</option>
                {CORE_TABLES.regiones.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </Field>
            <Field label="Clase Social">
              <Select
                value={sheet.general.claseSocial}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, claseSocial: e.target.value } }))}
              >
                {CORE_TABLES.clasesSociales.map((cs) => (
                  <option key={cs} value={cs}>{cs}</option>
                ))}
              </Select>
            </Field>
            <Field label="Raíces culturales">
              <Select
                value={sheet.general.aplicarRaicesCulturales}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    general: {
                      ...s.general,
                      aplicarRaicesCulturales: e.target.value as CharacterSheet['general']['aplicarRaicesCulturales'],
                    },
                  }))
                }
              >
                <option value="No">No aplicar</option>
                <option value="Como bono Especial">Como bono Especial</option>
                <option value="Como base (No oficial)">Como base (No oficial)</option>
              </Select>
            </Field>
            <Field label="Campaña">
              <Input
                value={sheet.general.campana}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, campana: e.target.value } }))}
              />
            </Field>
            <Field label="Experiencia actual">
              <Input
                type="number"
                value={sheet.general.experienciaActual}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    general: { ...s.general, experienciaActual: Number(e.target.value) || 0 },
                  }))
                }
              />
            </Field>
            <Field label="Edad">
              <Input
                value={sheet.general.edad}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, edad: e.target.value } }))}
              />
            </Field>
            <Field label="Altura">
              <Input
                value={sheet.general.altura}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, altura: e.target.value } }))}
              />
            </Field>
            <Field label="Peso">
              <Input
                value={sheet.general.peso}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, peso: e.target.value } }))}
              />
            </Field>
            <Field label="Apariencia (1-10)">
              <Input
                type="number"
                min={0}
                max={10}
                value={sheet.general.apariencia}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, general: { ...s.general, apariencia: Number(e.target.value) || 0 } }))
                }
              />
            </Field>
            <Field label="Tez / Ojos / Pelo" className="sm:col-span-2">
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Tez"
                  value={sheet.general.tez}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, tez: e.target.value } }))}
                />
                <Input
                  placeholder="Ojos"
                  value={sheet.general.ojos}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, ojos: e.target.value } }))}
                />
                <Input
                  placeholder="Pelo"
                  value={sheet.general.pelo}
                  onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, pelo: e.target.value } }))}
                />
              </div>
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Retrato (Fit_Image)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="aspect-[3/4] w-full max-h-64 rounded-lg border border-dashed border-border-strong bg-surface-elevated overflow-hidden flex items-center justify-center">
              {sheet.general.retratoDataUrl ? (
                <img
                  src={sheet.general.retratoDataUrl}
                  alt={`Retrato de ${sheet.general.nombre}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-muted text-center px-4">
                  Sin retrato cargado. La imagen se ajusta manteniendo proporción.
                </span>
              )}
            </div>
            <input
              ref={imgRef}
              type="file"
              accept="image/*"
              onChange={handlePortraitUpload}
              className="hidden"
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => imgRef.current?.click()}>
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Subir imagen
              </Button>
              {sheet.general.retratoDataUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateActive((s) => ({ ...s, general: { ...s.general, retratoDataUrl: '' } }))}
                >
                  Quitar
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categorías y Multiclase */}
      <Card>
        <CardHeader>
          <CardTitle>Categorías y Niveles (Multiclase hasta 5)</CardTitle>
          <Button
            size="sm"
            variant="secondary"
            disabled={sheet.categorias.length >= 5}
            onClick={() =>
              updateActive((s) => ({
                ...s,
                categorias: [...s.categorias, { nombre: 'Guerrero', nivel: 1 }],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir cambio de categoría
          </Button>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {sheet.categorias.map((cat, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-elevated border border-border p-2.5">
              <Badge variant={idx === 0 ? 'primary' : 'neutral'}>Cat. {idx + 1}</Badge>
              <Select
                value={cat.nombre}
                className="flex-1 min-w-44"
                onChange={(e) =>
                  updateActive((s) => {
                    const next = [...s.categorias];
                    next[idx] = { ...next[idx], nombre: e.target.value };
                    return { ...s, categorias: next };
                  })
                }
              >
                {CATEGORIES_DATA.categorias.map((c) => (
                  <option key={c.nombre} value={c.nombre}>{c.nombre} ({c.arquetipo})</option>
                ))}
              </Select>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted">Nivel</span>
                <Input
                  type="number"
                  min={0}
                  max={25}
                  className="w-20"
                  value={cat.nivel}
                  onChange={(e) =>
                    updateActive((s) => {
                      const next = [...s.categorias];
                      next[idx] = { ...next[idx], nivel: Math.max(0, Number(e.target.value) || 0) };
                      return { ...s, categorias: next };
                    })
                  }
                />
              </div>
              {sheet.categorias.length > 1 && (
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Eliminar categoría ${idx + 1}`}
                  onClick={() =>
                    updateActive((s) => ({
                      ...s,
                      categorias: s.categorias.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Idiomas, Títulos, Monedas y Notas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              Idiomas ({sheet.general.idiomas.length} / {computed.char.idiomasMax} base INT)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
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
              <Select
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                className="flex-1"
              >
                <option value="">Seleccionar idioma...</option>
                {CORE_TABLES.lenguas.map((l) => (
                  <option key={l.nombre} value={l.nombre}>{l.nombre} ({l.tipo})</option>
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
                rows={2}
                value={sheet.general.contactos}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, contactos: e.target.value } }))}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notas principales y de campaña</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Field label="Notas generales (incluidas en PDF)">
              <Textarea
                rows={5}
                value={sheet.notas.principal}
                onChange={(e) => updateActive((s) => ({ ...s, notas: { ...s.notas, principal: e.target.value } }))}
                placeholder="Trasfondo, objetivos, aliados, secretos..."
              />
            </Field>
            <Field label="Notas de personalización">
              <Textarea
                rows={2}
                value={sheet.notas.personalizacion}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, notas: { ...s.notas, personalizacion: e.target.value } }))
                }
              />
            </Field>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
