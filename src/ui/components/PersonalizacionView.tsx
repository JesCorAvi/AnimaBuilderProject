import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CORE_TABLES, EQUIPMENT_DATA, SECONDARY_SKILLS } from '@/data';
import {
  DAMAGE_TYPE_KEYS,
  DEFAULT_PERSONALIZACION,
  type CharacterSheet,
  type ComputedCharacter,
  type DamageTypeKey,
  type PersonalizacionData,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { AnimaPlate, AnimaSheetHeader } from '@/ui/primitives/AnimaOrnament';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Button, Field, Input, Select, Textarea, ToggleSwitch } from '@/ui/primitives/ui';

const CRIT_NAT_OPTS = ['-', 'FIL', 'CON', 'PEN'];
const CRIT_ALL_OPTS = ['-', 'FIL', 'CON', 'PEN', 'CAL', 'ELE', 'FRI', 'ENE'];
const ARMAS_NAT_OPTS = [
  'Daño incrementado',
  'Velocidad incrementada',
  'Precisa',
  'Presa incrementada',
  'Escudo contra proyectiles',
  'Reducción de Armadura',
  'Crítico incrementado',
  'Área excepcional',
  'Dual',
];
const SAGITTARIUS_OPTS = [
  'Destructor',
  'Penetrante',
  'Área',
  'Precisión absoluta',
  'Exterminador',
  'Quebrantador de escudos',
];
const CANCER_OPTS = [
  'Presa incrementada',
  'Alcance incrementado',
  'Visibilidad menor',
  'Daño superior',
  'Perforación incrementada',
  'Imparable',
];
const CAL_GEMINIS_OPTS = [
  'Medio',
  'Difícil',
  'Muy Difícil',
  'Absurdo',
  'Casi Imposible',
  'Imposible',
  'Inhumano',
  'Zen',
];
const ELEM_KI_OPTS = ['Aire', 'Agua', 'Fuego', 'Tierra', 'Luz', 'Oscuridad'];
const EXTASIS_OPTS = ['', '+1 AGI', '+1 CON', '+1 DES', '+1 FUE', '+1 INT', '+1 PER', '+1 POD', '+1 VOL'];
const TUAN_DALYR_OPTS = ['', '+1 FUE', '+2 FUE', '+1 DES', '+2 DES', '+1 AGI', '+2 AGI', '+1 PER', '+2 PER'];
const DONES_DEMONIO = [
  'Alma Demoníaca',
  'Inhumano',
  'Lazo de Poder Demoníaco',
  'Ojos de Demonio',
  'Monstruo Sin Corazón',
];
const EREBUS_INF = ['+2 POD', '+2 VOL'];
const EREBUS_DEM = ['+1 INT', '+1 POD', '+1 VOL'];
const TIPOLOGIAS_ARMAS = [
  'Espada',
  'Espadón',
  'Hacha',
  'Maza',
  'Martillo',
  'Lanza',
  'Asta',
  'Cadena',
  'Escudo',
  'Proyectiles',
  'Corta',
  'Sin arma',
];
const LOCALIZACIONES = ['Camisola', 'Cota', 'Peto', 'Completa', 'Cabeza'];

const VENTAJAS_SEC_SLOTS = [
  { key: 'Apto en m. (1)', label: 'Apto en una materia (1)' },
  { key: 'Apto en m. (2)', label: 'Apto en una materia (2)' },
  { key: 'Apr. innato (1)', label: 'Apr. innato (1)' },
  { key: 'Apr. innato (2)', label: 'Apr. innato (2)' },
  { key: 'Apr. innato (3)', label: 'Apr. innato (3)' },
];

export function PersonalizacionView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const p: PersonalizacionData = sheet.personalizacion ?? DEFAULT_PERSONALIZACION;

  const patchP = (updater: (prev: PersonalizacionData) => PersonalizacionData) => {
    updateActive((s) => ({
      ...s,
      personalizacion: updater(s.personalizacion ?? DEFAULT_PERSONALIZACION),
    }));
  };

  const secNames = React.useMemo(
    () => SECONDARY_SKILLS.filter((sk) => sk.oficial).map((sk) => sk.nombre),
    [],
  );
  const weaponNames = React.useMemo(
    () => [
      '',
      'Armas naturales',
      ...sheet.combate.armasPersonalizadas.map((w) => w.nombre),
      ...EQUIPMENT_DATA.armasYEscudos.map((w) => w.nombre),
    ],
    [sheet.combate.armasPersonalizadas],
  );

  // Cálculo transparente en vivo para Bonos finales de Erebus (Personalización!N91:P91)
  const erebusTotals = React.useMemo(() => {
    const out = { INT: 0, POD: 0, VOL: 0 };
    for (const tok of [...p.erebus.demiurgo, ...p.erebus.influjo]) {
      const m = /\+(\d+)\s*(INT|POD|VOL)/.exec(tok);
      if (m) out[m[2] as 'INT' | 'POD' | 'VOL'] += Number(m[1]);
    }
    return out;
  }, [p.erebus]);

  const [newLang, setNewLang] = React.useState('');
  const [kiExpanded, setKiExpanded] = React.useState(false);

  const ensureKiSlots = () => {
    if (p.efectosKiPers.length >= 5) return p.efectosKiPers;
    return [
      ...p.efectosKiPers,
      ...Array.from({ length: 5 - p.efectosKiPers.length }, () => ({
        efecto: '',
        tipo: 'Acción',
        clase: 'Ataque',
        carPrimaria: 'AGI',
        carOpcionales: '',
        elemAfines: [] as string[],
        coste1: 0,
        coste2: 0,
        cm: 0,
        mant: 0,
        sMe: 0,
        sMa: 0,
        nv: 1,
      })),
    ];
  };
  const kiSlots = kiExpanded ? ensureKiSlots() : p.efectosKiPers;

  return (
    <div className="space-y-3" data-book="core">
      <AnimaSheetHeader
        sheetTitle="Personalización"
        book="core"
        actions={
          <span className="text-[11px] text-muted tabular-nums">
            {computed.resumen.nombre} · Hoja espejo de <code>Personalización</code> (Excel v8.7.0)
          </span>
        }
      />

      {/* Disposición exacta 2 columnas del Excel: Izquierda (C..Q) | Derecha (V..AJ) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* ====================================================================
            COLUMNA IZQUIERDA (C..Q)
            ==================================================================== */}
        <div className="xl:col-span-6 space-y-3 min-w-0">
          {/* 1. PERSONALIZACIÓN: VENTAJAS Y CREACIÓN (C3:Q52) */}
          <AnimaPlate title="Personalización: Ventajas y creación">
            <div className="p-3 space-y-3.5 text-xs">
              {/* F6, F9, I6 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-border/70">
                <div className="flex flex-col items-start gap-2">
                  <Field label="Nivel sobrenatural de la campaña (F6)" className="w-full">
                    <Select
                      value={sheet.nivelSobrenatural}
                      onChange={(e) =>
                        updateActive((s) => ({
                          ...s,
                          nivelSobrenatural: e.target.value as CharacterSheet['nivelSobrenatural'],
                        }))
                      }
                    >
                      <option value="No aplicar">No aplicar</option>
                      <option value="Bajo">Bajo</option>
                      <option value="Medio">Medio</option>
                      <option value="Alto">Alto</option>
                    </Select>
                  </Field>
                  <ToggleSwitch
                    label="Criatura con PCs (F9)"
                    checked={sheet.criaturaConPCs}
                    onChange={(v) => updateActive((s) => ({ ...s, criaturaConPCs: v }))}
                  />
                  <ToggleSwitch
                    label="Permitir omitir requisitos (regla de DJ)"
                    checked={sheet.permitirOmitirRequisitos}
                    onChange={(v) => updateActive((s) => ({ ...s, permitirOmitirRequisitos: v }))}
                  />
                </div>
                <div className="flex flex-col items-start gap-2">
                  <div className="anima-rule-title text-[11px] w-full">
                    Opciones de ajuste de nivel (No oficial)
                  </div>
                  <ToggleSwitch
                    label="Sin ajuste de raza"
                    checked={sheet.sinAjusteRaza}
                    onChange={(v) => updateActive((s) => ({ ...s, sinAjusteRaza: v }))}
                  />
                  <ToggleSwitch
                    label="Sin ajuste de legados (L7)"
                    checked={sheet.sinAjusteLegados}
                    onChange={(v) => updateActive((s) => ({ ...s, sinAjusteLegados: v }))}
                  />
                  <ToggleSwitch
                    label="Legados: +1 Nivel (No = +1 PC c/u, Y24)"
                    checked={sheet.ajusteLegadosComoNivel}
                    onChange={(v) => updateActive((s) => ({ ...s, ajusteLegadosComoNivel: v }))}
                  />
                  <ToggleSwitch
                    label="Sin ajuste por Artefactos (O6)"
                    checked={sheet.sinAjusteArtefactos}
                    onChange={(v) => updateActive((s) => ({ ...s, sinAjusteArtefactos: v }))}
                  />
                  <ToggleSwitch
                    label="Sin ajuste por PDs (O7)"
                    checked={sheet.sinAjustePDs}
                    onChange={(v) => updateActive((s) => ({ ...s, sinAjustePDs: v }))}
                  />
                </div>
              </div>

              {/* Ventajas en Secundarias (I9:Q16) */}
              <div className="space-y-1.5 pb-3 border-b border-border/70">
                <div className="anima-rule-title">Ventajas en Secundarias</div>
                <div className="table-wrapper">
                  <table className="anima-table text-[11px]">
                    <thead>
                      <tr>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Ventaja</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Habilidad 1</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Habilidad 2</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Habilidad 3</th>
                      </tr>
                    </thead>
                    <tbody>
                      {VENTAJAS_SEC_SLOTS.map((slot) => {
                        const vals = sheet.ventajasHabilidades[slot.key] ?? ['', '', ''];
                        return (
                          <tr key={slot.key}>
                            <th scope="row" className="!py-1 !px-1.5 whitespace-nowrap text-[11px]">
                              {slot.key}
                            </th>
                            {[0, 1, 2].map((i) => (
                              <td key={i} className="!py-0.5 !px-1">
                                <Select
                                  className="h-6 text-[10.5px] min-w-24"
                                  aria-label={`${slot.label} habilidad ${i + 1}`}
                                  value={vals[i] ?? ''}
                                  onChange={(e) => {
                                    const nextArr = [...(sheet.ventajasHabilidades[slot.key] ?? ['', '', ''])];
                                    nextArr[i] = e.target.value;
                                    updateActive((s) => ({
                                      ...s,
                                      ventajasHabilidades: {
                                        ...s.ventajasHabilidades,
                                        [slot.key]: nextArr,
                                      },
                                    }));
                                  }}
                                >
                                  <option value="">—</option>
                                  {secNames.map((nm) => (
                                    <option key={nm} value={nm}>{nm}</option>
                                  ))}
                                </Select>
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {(() => {
                  // Personalización!K11:K15 -> I16
                  let delta = 0;
                  for (const slot of VENTAJAS_SEC_SLOTS) {
                    const reqCount = sheet.ventajas.filter(
                      (v) => v.trim().toLowerCase() === slot.key.trim().toLowerCase(),
                    ).length;
                    const assigned = (sheet.ventajasHabilidades[slot.key] ?? []).filter(Boolean).length;
                    delta += reqCount - assigned;
                  }
                  if (delta === 0) return null;
                  return (
                    <div className="pt-1 text-right">
                      <InlineAlert
                        tone={delta > 0 ? 'warning' : 'danger'}
                        align="right"
                        source="Personalización!I16"
                        testId="inline-alert-pers-sec-adv"
                      >
                        {delta > 0
                          ? 'Selecciona la/s Habilidad/es asociadas a las Ventajas'
                          : 'Exceso de Habilidad/es seleccionadas'}
                      </InlineAlert>
                    </div>
                  );
                })()}
              </div>

              {/* Raíces culturales (C11:G16) + R. culturales pers. (C18:Q21) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3 border-b border-border/70">
                <div className="space-y-2">
                  <div className="anima-rule-title">Raíces culturales</div>
                  <Field label="Aplicar bonos (E12)">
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
                      <option value="No">No</option>
                      <option value="Como bono Especial">Como bono Especial</option>
                      <option value="Como base (No oficial)">Como base (No oficial)</option>
                    </Select>
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Región">
                      <Select
                        value={sheet.general.region}
                        onChange={(e) =>
                          updateActive((s) => ({ ...s, general: { ...s.general, region: e.target.value } }))
                        }
                      >
                        <option value="">No definida</option>
                        {CORE_TABLES.regiones.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Clase social">
                      <Select
                        value={sheet.general.claseSocial}
                        onChange={(e) =>
                          updateActive((s) => ({ ...s, general: { ...s.general, claseSocial: e.target.value } }))
                        }
                      >
                        <option value="">No definida</option>
                        {CORE_TABLES.clasesSociales.map((cs) => (
                          <option key={cs} value={cs}>{cs}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Bono Especial 1">
                      <Select
                        value={p.raicesBono1}
                        onChange={(e) => patchP((x) => ({ ...x, raicesBono1: e.target.value }))}
                      >
                        <option value="">—</option>
                        {secNames.map((nm) => (
                          <option key={nm} value={nm}>{nm}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Bono Especial 2">
                      <Select
                        value={p.raicesBono2}
                        onChange={(e) => patchP((x) => ({ ...x, raicesBono2: e.target.value }))}
                      >
                        <option value="">—</option>
                        {secNames.map((nm) => (
                          <option key={nm} value={nm}>{nm}</option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="anima-rule-title">R. culturales pers. (Región / Clase)</div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Región pers.">
                      <Input
                        value={p.raicesPersRegion}
                        onChange={(e) => patchP((x) => ({ ...x, raicesPersRegion: e.target.value }))}
                      />
                    </Field>
                    <Field label="Clase pers.">
                      <Input
                        value={p.raicesPersClase}
                        onChange={(e) => patchP((x) => ({ ...x, raicesPersClase: e.target.value }))}
                      />
                    </Field>
                    <Field label="Bono hab. 1">
                      <Input
                        placeholder="Ej. Advertir +10"
                        value={p.raicesPersBono1}
                        onChange={(e) => patchP((x) => ({ ...x, raicesPersBono1: e.target.value }))}
                      />
                    </Field>
                    <Field label="Bono hab. 2">
                      <Input
                        placeholder="Ej. Sigilo +10"
                        value={p.raicesPersBono2}
                        onChange={(e) => patchP((x) => ({ ...x, raicesPersBono2: e.target.value }))}
                      />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Lenguas Personalizadas (C23:G26) */}
              <div className="space-y-1.5 pb-3 border-b border-border/70">
                <div className="anima-rule-title">Lenguas Personalizadas</div>
                <div className="flex gap-2">
                  <Input
                    className="h-7 text-xs"
                    placeholder="Añadir idioma personalizado…"
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value)}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const val = newLang.trim();
                      if (!val) return;
                      patchP((x) => ({ ...x, lenguasPers: [...x.lenguasPers, val] }));
                      setNewLang('');
                    }}
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" /> Añadir
                  </Button>
                </div>
                {p.lenguasPers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.lenguasPers.map((l, i) => (
                      <span
                        key={`${l}-${i}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 border border-border rounded-[2px] bg-surface-elevated text-[11px]"
                      >
                        {l}
                        <button
                          type="button"
                          className="text-muted hover:text-danger cursor-pointer"
                          onClick={() => patchP((x) => ({ ...x, lenguasPers: x.lenguasPers.filter((_, idx) => idx !== i) }))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Ventajas Personalizadas + Habilidades Esenciales Personalizadas (C28:Q34) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3 border-b border-border/70">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Ventajas Personalizadas</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() => patchP((x) => ({ ...x, ventajasPers: [...x.ventajasPers, { nombre: '', coste: 1 }] }))}
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.ventajasPers.map((v, i) => (
                    <div key={i} className="flex gap-1.5 items-center">
                      <Input
                        className="h-7 text-xs flex-1"
                        placeholder="Ventaja"
                        value={v.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            ventajasPers: x.ventajasPers.map((it, idx) => (idx === i ? { ...it, nombre: e.target.value } : it)),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs w-14 text-center"
                        aria-label="Coste PC"
                        value={v.coste}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            ventajasPers: x.ventajasPers.map((it, idx) => (idx === i ? { ...it, coste: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() => patchP((x) => ({ ...x, ventajasPers: x.ventajasPers.filter((_, idx) => idx !== i) }))}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <div className="pt-1">
                    <ToggleSwitch
                      label="Incluir ventajas especiales (G34)"
                      checked={p.incluirVentajasEspeciales}
                      onChange={(v) => patchP((x) => ({ ...x, incluirVentajasEspeciales: v }))}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Habilidades Esenciales Pers.</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() =>
                        patchP((x) => ({ ...x, habEsencialesPers: [...x.habEsencialesPers, { nombre: '', gnosis: 10, pds: 0 }] }))
                      }
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.habEsencialesPers.map((h, i) => (
                    <div key={i} className="grid grid-cols-[minmax(0,1fr)_52px_52px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Habilidad"
                        value={h.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            habEsencialesPers: x.habEsencialesPers.map((it, idx) =>
                              idx === i ? { ...it, nombre: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Gnosis"
                        value={h.gnosis}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            habEsencialesPers: x.habEsencialesPers.map((it, idx) =>
                              idx === i ? { ...it, gnosis: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="PDs"
                        value={h.pds}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            habEsencialesPers: x.habEsencialesPers.map((it, idx) =>
                              idx === i ? { ...it, pds: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() =>
                          patchP((x) => ({ ...x, habEsencialesPers: x.habEsencialesPers.filter((_, idx) => idx !== i) }))
                        }
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Armas naturales Crit 1/2 + Poderes de Criatura Pers. (C36:Q47) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3 border-b border-border/70">
                <div className="space-y-2">
                  <div className="anima-rule-title">Armas naturales</div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Crit. 1 (F36)">
                      <Select
                        value={p.armasNaturalesCrit1}
                        onChange={(e) => patchP((x) => ({ ...x, armasNaturalesCrit1: e.target.value }))}
                      >
                        {CRIT_NAT_OPTS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </Select>
                    </Field>
                    <Field label="Crit. 2 (F37)">
                      <Select
                        value={p.armasNaturalesCrit2}
                        onChange={(e) => patchP((x) => ({ ...x, armasNaturalesCrit2: e.target.value }))}
                      >
                        {CRIT_NAT_OPTS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </Select>
                    </Field>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Poderes de Criatura Pers.</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() =>
                        patchP((x) => ({ ...x, poderesCriaturaPers: [...x.poderesCriaturaPers, { nombre: '', gnosis: 10, pds: 0 }] }))
                      }
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.poderesCriaturaPers.map((pw, i) => (
                    <div key={i} className="grid grid-cols-[minmax(0,1fr)_52px_52px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Poder"
                        value={pw.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            poderesCriaturaPers: x.poderesCriaturaPers.map((it, idx) =>
                              idx === i ? { ...it, nombre: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Gnosis"
                        value={pw.gnosis}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            poderesCriaturaPers: x.poderesCriaturaPers.map((it, idx) =>
                              idx === i ? { ...it, gnosis: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="PDs"
                        value={pw.pds}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            poderesCriaturaPers: x.poderesCriaturaPers.map((it, idx) =>
                              idx === i ? { ...it, pds: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() =>
                          patchP((x) => ({ ...x, poderesCriaturaPers: x.poderesCriaturaPers.filter((_, idx) => idx !== i) }))
                        }
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Turak, Vetala, Tuan Dalyr, Ebudan: Sue' Aman (C39:Q52) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="anima-rule-title">Turak: Cercanía con El dragón</div>
                    <Input
                      className="h-7 text-xs"
                      placeholder="Ej. Fuego / Oscuridad / Vacío"
                      value={p.turakCercania}
                      onChange={(e) => patchP((x) => ({ ...x, turakCercania: e.target.value }))}
                    />
                  </div>
                  <div className="flex flex-col items-start gap-1.5">
                    <div className="anima-rule-title w-full">Vetala</div>
                    <Field label="Atributo éxtasis sanguíneo" className="w-full">
                      <Select
                        value={p.vetala.atributoExtasis}
                        onChange={(e) => patchP((x) => ({ ...x, vetala: { ...x.vetala, atributoExtasis: e.target.value } }))}
                      >
                        {EXTASIS_OPTS.map((o) => <option key={o || 'none'} value={o}>{o || 'Ninguno'}</option>)}
                      </Select>
                    </Field>
                    <ToggleSwitch
                      label="Aplicar bono éxtasis (G46)"
                      checked={p.vetala.aplicarExtasis}
                      onChange={(v) => patchP((x) => ({ ...x, vetala: { ...x.vetala, aplicarExtasis: v } }))}
                    />
                    <ToggleSwitch
                      label="Aplicar bono nocturno (G47)"
                      checked={p.vetala.aplicarNocturno}
                      onChange={(v) => patchP((x) => ({ ...x, vetala: { ...x.vetala, aplicarNocturno: v } }))}
                    />
                    <ToggleSwitch
                      label="Aplicar bien alimentado (G48)"
                      checked={p.vetala.aplicarBienAlimentado}
                      onChange={(v) => patchP((x) => ({ ...x, vetala: { ...x.vetala, aplicarBienAlimentado: v } }))}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="anima-rule-title">Tuan Dalyr</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <Select
                          key={i}
                          className="h-7 text-xs"
                          aria-label={`Bono transformación Tuan Dalyr ${i + 1}`}
                          value={p.tuanDalyr.bonosTransformacion[i] ?? ''}
                          onChange={(e) => {
                            const next = [...p.tuanDalyr.bonosTransformacion];
                            next[i] = e.target.value;
                            patchP((x) => ({ ...x, tuanDalyr: { ...x.tuanDalyr, bonosTransformacion: next } }));
                          }}
                        >
                          {TUAN_DALYR_OPTS.map((o) => <option key={o || 'none'} value={o}>{o || '—'}</option>)}
                        </Select>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2 items-center pt-1">
                      <ToggleSwitch
                        label="Transformado"
                        checked={p.tuanDalyr.transformado}
                        onChange={(v) => patchP((x) => ({ ...x, tuanDalyr: { ...x.tuanDalyr, transformado: v } }))}
                      />
                      <Field label="Fase lunar">
                        <Select
                          value={p.tuanDalyr.faseLunar}
                          onChange={(e) =>
                            patchP((x) => ({
                              ...x,
                              tuanDalyr: { ...x.tuanDalyr, faseLunar: e.target.value as PersonalizacionData['tuanDalyr']['faseLunar'] },
                            }))
                          }
                        >
                          <option value="Afín">Afín</option>
                          <option value="Neutra">Neutra</option>
                          <option value="Opuesta">Opuesta</option>
                        </Select>
                      </Field>
                    </div>
                    {(() => {
                      // Personalización!I51
                      const sumTrans = p.tuanDalyr.bonosTransformacion.reduce((acc, s) => {
                        const m = /^(\d+)/.exec((s ?? '').trim());
                        return acc + (m ? Number(m[1]) : 0);
                      }, 0);
                      const msg =
                        sumTrans > 3
                          ? 'Exceso de bonos de transformación'
                          : p.tuanDalyr.faseLunar === 'Opuesta'
                            ? 'Sin poderes raciales'
                            : null;
                      if (!msg) return null;
                      return (
                        <div className="pt-0.5 text-right">
                          <InlineAlert align="right" source="Personalización!I51" testId="inline-alert-pers-tuan">
                            {msg}
                          </InlineAlert>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-border/70">
                    <div className="anima-rule-title">Ebudan: Sue&apos; Aman</div>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <Field label="Sue' Aman (E50)">
                        <Select
                          value={p.ebudan.sueAmanEstado}
                          onChange={(e) => patchP((x) => ({ ...x, ebudan: { ...x.ebudan, sueAmanEstado: e.target.value } }))}
                        >
                          <option value="No Cumplido">No Cumplido</option>
                          <option value="Cumplido">Cumplido</option>
                        </Select>
                      </Field>
                      <ToggleSwitch
                        label="Trascendido (E52)"
                        checked={p.ebudan.trascendido}
                        onChange={(v) => patchP((x) => ({ ...x, ebudan: { ...x.ebudan, trascendido: v } }))}
                      />
                    </div>
                    <ToggleSwitch
                      label="Sue Aman activo en hoja"
                      checked={sheet.general.sueAman}
                      onChange={(v) => updateActive((s) => ({ ...s, general: { ...s.general, sueAman: v } }))}
                    />
                  </div>
                </div>
              </div>
            </div>
          </AnimaPlate>

          {/* 2. PERSONALIZACIÓN: TÉCNICAS DE KI (C54:Q84) */}
          <AnimaPlate
            book="dominus"
            title="Personalización: Técnicas de Ki"
            right={
              <button
                type="button"
                className="text-[10.5px] underline cursor-pointer"
                onClick={() => {
                  if (!kiExpanded) patchP((x) => ({ ...x, efectosKiPers: ensureKiSlots() }));
                  setKiExpanded((v) => !v);
                }}
              >
                {kiExpanded ? 'Contraer slots' : 'Mostrar 5 efectos'}
              </button>
            }
          >
            <div className="p-3 space-y-3 text-xs">
              {kiSlots.length === 0 ? (
                <p className="text-muted text-[11px]">
                  Sin efectos personalizados. Pulsa <strong>Mostrar 5 efectos</strong> para editar las 5 ranuras de <code>Personalización!C57:Q76</code>.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {kiSlots.map((ef, i) => (
                    <div key={i} className="border-b border-border/70 pb-2.5 last:border-b-0 space-y-1.5">
                      <div className="anima-rule-title text-[11px]">Efecto personalizado {i + 1}</div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        <Input
                          className="h-7 text-xs sm:col-span-2"
                          placeholder="Nombre del efecto"
                          value={ef.efecto}
                          onChange={(e) =>
                            patchP((x) => {
                              const arr = x.efectosKiPers.length ? [...x.efectosKiPers] : ensureKiSlots();
                              arr[i] = { ...arr[i], efecto: e.target.value };
                              return { ...x, efectosKiPers: arr };
                            })
                          }
                        />
                        <Select
                          className="h-7 text-xs"
                          value={ef.tipo}
                          onChange={(e) =>
                            patchP((x) => {
                              const arr = x.efectosKiPers.length ? [...x.efectosKiPers] : ensureKiSlots();
                              arr[i] = { ...arr[i], tipo: e.target.value };
                              return { ...x, efectosKiPers: arr };
                            })
                          }
                        >
                          <option value="Acción">Acción</option>
                          <option value="Asalto">Asalto</option>
                        </Select>
                        <Select
                          className="h-7 text-xs"
                          value={ef.clase}
                          onChange={(e) =>
                            patchP((x) => {
                              const arr = x.efectosKiPers.length ? [...x.efectosKiPers] : ensureKiSlots();
                              arr[i] = { ...arr[i], clase: e.target.value };
                              return { ...x, efectosKiPers: arr };
                            })
                          }
                        >
                          {['Ataque', 'Defensa', 'Contra', 'Variable', 'Mixta'].map((cl) => (
                            <option key={cl} value={cl}>{cl}</option>
                          ))}
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 text-[10px]">
                        {(
                          [
                            ['coste1', 'Coste 1'],
                            ['coste2', 'Coste 2'],
                            ['cm', 'CM'],
                            ['mant', 'Mant'],
                            ['sMe', 'SMe'],
                            ['sMa', 'SMa'],
                            ['nv', 'Nv'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <Field key={k} label={lbl}>
                            <Input
                              type="number"
                              className="h-6 text-[11px] text-center px-1"
                              value={ef[k]}
                              onChange={(e) =>
                                patchP((x) => {
                                  const arr = x.efectosKiPers.length ? [...x.efectosKiPers] : ensureKiSlots();
                                  arr[i] = { ...arr[i], [k]: Number(e.target.value) || 0 };
                                  return { ...x, efectosKiPers: arr };
                                })
                              }
                            />
                          </Field>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {ELEM_KI_OPTS.map((el) => {
                          const on = ef.elemAfines.includes(el);
                          return (
                            <button
                              key={el}
                              type="button"
                              onClick={() =>
                                patchP((x) => {
                                  const arr = x.efectosKiPers.length ? [...x.efectosKiPers] : ensureKiSlots();
                                  const nextEl = on
                                    ? arr[i].elemAfines.filter((z) => z !== el)
                                    : [...arr[i].elemAfines, el];
                                  arr[i] = { ...arr[i], elemAfines: nextEl };
                                  return { ...x, efectosKiPers: arr };
                                })
                              }
                              className={`px-1.5 py-0.5 rounded-[2px] border text-[10px] cursor-pointer ${
                                on ? 'border-primary bg-primary-soft text-primary font-semibold' : 'border-border text-muted'
                              }`}
                            >
                              {el}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Desventajas de Técnicas de Ki (C78:Q82) */}
              <div className="pt-2 border-t border-border/70 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Desventajas de Técnicas de Ki</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-1.5 text-[10.5px]"
                    onClick={() =>
                      patchP((x) => ({
                        ...x,
                        desventajasKiPers: [...x.desventajasKiPers, { nombre: '', reduccionCM: -5, clase: 'Cualquiera', nivel: 1 }],
                      }))
                    }
                  >
                    + Desventaja
                  </Button>
                </div>
                {p.desventajasKiPers.map((d, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,1fr)_56px_84px_46px_18px] gap-1 items-center">
                    <Input
                      className="h-7 text-xs"
                      placeholder="Nombre desventaja"
                      value={d.nombre}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          desventajasKiPers: x.desventajasKiPers.map((it, idx) =>
                            idx === i ? { ...it, nombre: e.target.value } : it,
                          ),
                        }))
                      }
                    />
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      title="Reducción CM"
                      value={d.reduccionCM}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          desventajasKiPers: x.desventajasKiPers.map((it, idx) =>
                            idx === i ? { ...it, reduccionCM: Number(e.target.value) || 0 } : it,
                          ),
                        }))
                      }
                    />
                    <Select
                      className="h-7 text-[11px]"
                      value={d.clase}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          desventajasKiPers: x.desventajasKiPers.map((it, idx) =>
                            idx === i ? { ...it, clase: e.target.value } : it,
                          ),
                        }))
                      }
                    >
                      {['Cualquiera', 'Ataque', 'Defensa', 'Contra'].map((cl) => <option key={cl} value={cl}>{cl}</option>)}
                    </Select>
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      title="Nivel"
                      value={d.nivel}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          desventajasKiPers: x.desventajasKiPers.map((it, idx) =>
                            idx === i ? { ...it, nivel: Number(e.target.value) || 0 } : it,
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="text-muted hover:text-danger cursor-pointer"
                      onClick={() =>
                        patchP((x) => ({ ...x, desventajasKiPers: x.desventajasKiPers.filter((_, idx) => idx !== i) }))
                      }
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </AnimaPlate>

          {/* 3. PERSONALIZACIÓN: ELAN (C86:Q128) */}
          <AnimaPlate book="elan" title="Personalización: Elan">
            <div className="p-3 space-y-3 text-xs">
              <div className="space-y-1.5 pb-2.5 border-b border-border/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Selección de bonos de Erebus</span>
                  <span className="font-mono text-[11px] text-foreground tabular-nums">
                    INT +{erebusTotals.INT} · POD +{erebusTotals.POD} · VOL +{erebusTotals.VOL}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <strong className="text-[11px]">Demiurgo:</strong>
                    {EREBUS_DEM.map((tok) => {
                      const on = p.erebus.demiurgo.includes(tok);
                      return (
                        <button
                          key={tok}
                          type="button"
                          onClick={() =>
                            patchP((x) => ({
                              ...x,
                              erebus: {
                                ...x.erebus,
                                demiurgo: on ? x.erebus.demiurgo.filter((z) => z !== tok) : [...x.erebus.demiurgo, tok],
                              },
                            }))
                          }
                          className={`px-1.5 py-0.5 rounded-[2px] border text-[10.5px] cursor-pointer ${
                            on ? 'border-brass bg-warning-soft text-foreground font-semibold' : 'border-border text-muted'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <strong className="text-[11px]">Influjo:</strong>
                    {EREBUS_INF.map((tok) => {
                      const on = p.erebus.influjo.includes(tok);
                      return (
                        <button
                          key={tok}
                          type="button"
                          onClick={() =>
                            patchP((x) => ({
                              ...x,
                              erebus: {
                                ...x.erebus,
                                influjo: on ? x.erebus.influjo.filter((z) => z !== tok) : [...x.erebus.influjo, tok],
                              },
                            }))
                          }
                          className={`px-1.5 py-0.5 rounded-[2px] border text-[10.5px] cursor-pointer ${
                            on ? 'border-brass bg-warning-soft text-foreground font-semibold' : 'border-border text-muted'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Elan Personalizado</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-1.5 text-[10.5px]"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        elan: {
                          ...s.elan,
                          personalizadoDones: [
                            ...s.elan.personalizadoDones,
                            { nombre: '', elanMin: 10, coste: 5, descripcion: '' },
                          ],
                        },
                      }))
                    }
                  >
                    + Don
                  </Button>
                </div>
                <Field label="Nombre de la deidad personalizada">
                  <Input
                    value={sheet.elan.personalizadoNombre}
                    onChange={(e) =>
                      updateActive((s) => ({ ...s, elan: { ...s.elan, personalizadoNombre: e.target.value } }))
                    }
                  />
                </Field>
                {sheet.elan.personalizadoDones.map((dn, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,1fr)_48px_48px_18px] gap-1 items-center">
                    <Input
                      className="h-7 text-xs"
                      placeholder="Nombre del poder"
                      value={dn.nombre}
                      onChange={(e) =>
                        updateActive((s) => ({
                          ...s,
                          elan: {
                            ...s.elan,
                            personalizadoDones: s.elan.personalizadoDones.map((it, idx) =>
                              idx === i ? { ...it, nombre: e.target.value } : it,
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      title="Elan mín."
                      value={dn.elanMin}
                      onChange={(e) =>
                        updateActive((s) => ({
                          ...s,
                          elan: {
                            ...s.elan,
                            personalizadoDones: s.elan.personalizadoDones.map((it, idx) =>
                              idx === i ? { ...it, elanMin: Number(e.target.value) || 0 } : it,
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      title="Coste"
                      value={dn.coste}
                      onChange={(e) =>
                        updateActive((s) => ({
                          ...s,
                          elan: {
                            ...s.elan,
                            personalizadoDones: s.elan.personalizadoDones.map((it, idx) =>
                              idx === i ? { ...it, coste: Number(e.target.value) || 0 } : it,
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="text-muted hover:text-danger cursor-pointer"
                      onClick={() =>
                        updateActive((s) => ({
                          ...s,
                          elan: {
                            ...s.elan,
                            personalizadoDones: s.elan.personalizadoDones.filter((_, idx) => idx !== i),
                          },
                        }))
                      }
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <Field label="Elan inferior a 50">
                    <Input value={p.elanPers.menor50} onChange={(e) => patchP((x) => ({ ...x, elanPers: { ...x.elanPers, menor50: e.target.value } }))} />
                  </Field>
                  <Field label="Elan superior a 50">
                    <Input value={p.elanPers.mayor50} onChange={(e) => patchP((x) => ({ ...x, elanPers: { ...x.elanPers, mayor50: e.target.value } }))} />
                  </Field>
                  <Field label="Penalizadores">
                    <Input value={p.elanPers.penalizadores} onChange={(e) => patchP((x) => ({ ...x, elanPers: { ...x.elanPers, penalizadores: e.target.value } }))} />
                  </Field>
                </div>
              </div>
            </div>
          </AnimaPlate>

          {/* 4. PERSONALIZACIÓN: NOTAS (C130:Q139) */}
          <AnimaPlate title="Personalización: Notas">
            <div className="p-3">
              <Textarea
                rows={4}
                placeholder="Notas de Personalización…"
                value={sheet.notas.personalizacion}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, notas: { ...s.notas, personalizacion: e.target.value } }))
                }
              />
            </div>
          </AnimaPlate>
        </div>

        {/* ====================================================================
            COLUMNA DERECHA (V..AJ)
            ==================================================================== */}
        <div className="xl:col-span-6 space-y-3 min-w-0">
          {/* 1. PERSONALIZACIÓN: ARMAS Y ARMADURAS (V3:AJ48) */}
          <AnimaPlate title="Personalización: Armas y armaduras">
            <div className="p-3 space-y-3.5 text-xs">
              {/* Modificadores especiales Sin armas + Armas 1..10 (V6:AJ15) */}
              <div className="space-y-1.5 pb-3 border-b border-border/70">
                <div className="anima-rule-title">Modificadores especiales</div>
                <div className="table-wrapper">
                  <table className="anima-table text-[11px]">
                    <thead>
                      <tr>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border">Arma</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Turno</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">HA</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">HD</th>
                        <th className="!bg-none !bg-surface-elevated !text-muted !py-1 !border-border text-center">Daño</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th scope="row" className="!py-1">Sin armas</th>
                        {(['turno', 'ha', 'hd', 'dano'] as const).map((k) => (
                          <td key={k} className="!py-0.5 text-center">
                            <input
                              type="number"
                              className="inline-num-input w-12 text-[11px]"
                              value={p.modSinArmas[k]}
                              onChange={(e) =>
                                patchP((x) => ({
                                  ...x,
                                  modSinArmas: { ...x.modSinArmas, [k]: Number(e.target.value) || 0 },
                                }))
                              }
                            />
                          </td>
                        ))}
                      </tr>
                      {sheet.combate.armas.slice(0, 10).map((w, idx) => (
                        <tr key={w.id}>
                          <th scope="row" className="!py-1 truncate max-w-36">
                            Arma {idx + 1}: {w.nombre}
                          </th>
                          {(['bonoEspecialTurno', 'bonoEspecialHA', 'bonoEspecialHD', 'bonoEspecialDano'] as const).map((fk) => (
                            <td key={fk} className="!py-0.5 text-center">
                              <input
                                type="number"
                                className="inline-num-input w-12 text-[11px]"
                                value={w[fk]}
                                onChange={(e) =>
                                  updateActive((s) => ({
                                    ...s,
                                    combate: {
                                      ...s.combate,
                                      armas: s.combate.armas.map((it) =>
                                        it.id === w.id ? { ...it, [fk]: Number(e.target.value) || 0 } : it,
                                      ),
                                    },
                                  }))
                                }
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Armas personalizadas (V17:AJ29) */}
              <div className="space-y-2 pb-3 border-b border-border/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Armas personalizadas</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-6 text-[11px]"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: {
                          ...s.combate,
                          armasPersonalizadas: [
                            ...s.combate.armasPersonalizadas,
                            {
                              id: `cwpn_${Date.now()}`,
                              nombre: `Arma pers. ${s.combate.armasPersonalizadas.length + 1}`,
                              dano: 40,
                              turno: 0,
                              fueReq: 5,
                              fueReq2M: 0,
                              critico1: 'FIL',
                              critico2: '-',
                              tipologia1: 'Espada',
                              tipologia2: '-',
                              entereza: 12,
                              rotura: 4,
                              presencia: 30,
                              bonusParada: 0,
                              bonusEsquiva: 0,
                              especial: '',
                            },
                          ],
                        },
                      }))
                    }
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" /> Nueva arma
                  </Button>
                </div>
                {sheet.combate.armasPersonalizadas.length === 0 ? (
                  <p className="text-[11px] text-muted">Sin armas personalizadas (también disponibles desde Combate).</p>
                ) : (
                  sheet.combate.armasPersonalizadas.map((cw) => (
                    <div key={cw.id} className="border border-border/80 rounded-[2px] p-2.5 bg-surface-elevated/35 space-y-1.5">
                      <div className="flex gap-2 items-center">
                        <Input
                          className="h-7 text-xs flex-1 font-semibold"
                          value={cw.nombre}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armasPersonalizadas: s.combate.armasPersonalizadas.map((it) =>
                                  it.id === cw.id ? { ...it, nombre: e.target.value } : it,
                                ),
                              },
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="text-muted hover:text-danger cursor-pointer"
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armasPersonalizadas: s.combate.armasPersonalizadas.filter((it) => it.id !== cw.id),
                              },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[10px]">
                        <Field label="Tipo 1">
                          <Select
                            className="h-6 text-[10.5px]"
                            value={cw.tipologia1}
                            onChange={(e) =>
                              updateActive((s) => ({
                                ...s,
                                combate: {
                                  ...s.combate,
                                  armasPersonalizadas: s.combate.armasPersonalizadas.map((it) =>
                                    it.id === cw.id ? { ...it, tipologia1: e.target.value } : it,
                                  ),
                                },
                              }))
                            }
                          >
                            {TIPOLOGIAS_ARMAS.map((t) => <option key={t} value={t}>{t}</option>)}
                          </Select>
                        </Field>
                        <Field label="Crit. 1">
                          <Select
                            className="h-6 text-[10.5px]"
                            value={cw.critico1}
                            onChange={(e) =>
                              updateActive((s) => ({
                                ...s,
                                combate: {
                                  ...s.combate,
                                  armasPersonalizadas: s.combate.armasPersonalizadas.map((it) =>
                                    it.id === cw.id ? { ...it, critico1: e.target.value } : it,
                                  ),
                                },
                              }))
                            }
                          >
                            {CRIT_ALL_OPTS.map((c) => <option key={c} value={c}>{c}</option>)}
                          </Select>
                        </Field>
                        {(
                          [
                            ['dano', 'Daño'],
                            ['turno', 'Turno'],
                            ['fueReq', 'FUE 1M'],
                            ['entereza', 'Ent.'],
                            ['rotura', 'Rotura'],
                            ['presencia', 'Pres.'],
                          ] as const
                        ).map(([fk, lbl]) => (
                          <Field key={fk} label={lbl}>
                            <Input
                              type="number"
                              className="h-6 text-[11px] text-center px-1"
                              value={cw[fk]}
                              onChange={(e) =>
                                updateActive((s) => ({
                                  ...s,
                                  combate: {
                                    ...s.combate,
                                    armasPersonalizadas: s.combate.armasPersonalizadas.map((it) =>
                                      it.id === cw.id ? { ...it, [fk]: Number(e.target.value) || 0 } : it,
                                    ),
                                  },
                                }))
                              }
                            />
                          </Field>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Armadura personalizada (V31:AJ38) */}
              <div className="space-y-2 pb-3 border-b border-border/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Armadura personalizada</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-6 text-[11px]"
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        combate: {
                          ...s.combate,
                          armadurasPersonalizadas: [
                            ...s.combate.armadurasPersonalizadas,
                            {
                              id: `carm_${Date.now()}`,
                              nombre: `Armadura pers. ${s.combate.armadurasPersonalizadas.length + 1}`,
                              clase: 'Blanda',
                              localizacion: 'Peto',
                              requerimiento: 10,
                              penNatural: 0,
                              restMovimiento: 0,
                              entereza: 12,
                              presencia: 30,
                              ta: { FIL: 2, CON: 2, PEN: 1, CAL: 1, ELE: 0, FRI: 1, ENE: 0 },
                            },
                          ],
                        },
                      }))
                    }
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" /> Nueva armadura
                  </Button>
                </div>
                {sheet.combate.armadurasPersonalizadas.length === 0 ? (
                  <p className="text-[11px] text-muted">Sin armaduras personalizadas.</p>
                ) : (
                  sheet.combate.armadurasPersonalizadas.map((ca) => (
                    <div key={ca.id} className="border border-border/80 rounded-[2px] p-2.5 bg-surface-elevated/35 space-y-1.5">
                      <div className="flex gap-2 items-center">
                        <Input
                          className="h-7 text-xs flex-1 font-semibold"
                          value={ca.nombre}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armadurasPersonalizadas: s.combate.armadurasPersonalizadas.map((it) =>
                                  it.id === ca.id ? { ...it, nombre: e.target.value } : it,
                                ),
                              },
                            }))
                          }
                        />
                        <Select
                          className="h-7 text-[11px] w-24"
                          value={ca.clase}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armadurasPersonalizadas: s.combate.armadurasPersonalizadas.map((it) =>
                                  it.id === ca.id ? { ...it, clase: e.target.value as 'Blanda' | 'Dura' | 'Natural' } : it,
                                ),
                              },
                            }))
                          }
                        >
                          <option value="Blanda">Blanda</option>
                          <option value="Dura">Dura</option>
                          <option value="Natural">Natural</option>
                        </Select>
                        <Select
                          className="h-7 text-[11px] w-24"
                          value={ca.localizacion}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armadurasPersonalizadas: s.combate.armadurasPersonalizadas.map((it) =>
                                  it.id === ca.id ? { ...it, localizacion: e.target.value } : it,
                                ),
                              },
                            }))
                          }
                        >
                          {LOCALIZACIONES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                        </Select>
                        <button
                          type="button"
                          className="text-muted hover:text-danger cursor-pointer"
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              combate: {
                                ...s.combate,
                                armadurasPersonalizadas: s.combate.armadurasPersonalizadas.filter((it) => it.id !== ca.id),
                              },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-[10px]">
                        {DAMAGE_TYPE_KEYS.map((dt: DamageTypeKey) => (
                          <Field key={dt} label={dt}>
                            <Input
                              type="number"
                              className="h-6 text-[11px] text-center px-0.5"
                              value={ca.ta[dt]}
                              onChange={(e) =>
                                updateActive((s) => ({
                                  ...s,
                                  combate: {
                                    ...s.combate,
                                    armadurasPersonalizadas: s.combate.armadurasPersonalizadas.map((it) =>
                                      it.id === ca.id ? { ...it, ta: { ...it.ta, [dt]: Number(e.target.value) || 0 } } : it,
                                    ),
                                  },
                                }))
                              }
                            />
                          </Field>
                        ))}
                      </div>
                      <div className="grid grid-cols-5 gap-1.5 text-[10px]">
                        {(
                          [
                            ['requerimiento', 'Req.'],
                            ['penNatural', 'Pen. Nat.'],
                            ['restMovimiento', 'Rest. Mov.'],
                            ['entereza', 'Entereza'],
                            ['presencia', 'Presencia'],
                          ] as const
                        ).map(([fk, lbl]) => (
                          <Field key={fk} label={lbl}>
                            <Input
                              type="number"
                              className="h-6 text-[11px] text-center px-1"
                              value={ca[fk]}
                              onChange={(e) =>
                                updateActive((s) => ({
                                  ...s,
                                  combate: {
                                    ...s.combate,
                                    armadurasPersonalizadas: s.combate.armadurasPersonalizadas.map((it) =>
                                      it.id === ca.id ? { ...it, [fk]: Number(e.target.value) || 0 } : it,
                                    ),
                                  },
                                }))
                              }
                            />
                          </Field>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Tablas de Armas personalizadas (V40:AJ48) */}
              <div className="space-y-1.5">
                <div className="anima-rule-title">Tablas de Armas personalizadas</div>
                <Input
                  className="h-7 text-xs"
                  placeholder="Nombre de la tabla"
                  value={p.tablasArmasPers.tabla}
                  onChange={(e) => patchP((x) => ({ ...x, tablasArmasPers: { ...x.tablasArmasPers, tabla: e.target.value } }))}
                />
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Select
                      key={i}
                      className="h-7 text-[10.5px]"
                      aria-label={`Arma #${i + 1} tabla personalizada`}
                      value={p.tablasArmasPers.armas[i] ?? ''}
                      onChange={(e) => {
                        const arr = [...p.tablasArmasPers.armas];
                        arr[i] = e.target.value;
                        patchP((x) => ({ ...x, tablasArmasPers: { ...x.tablasArmasPers, armas: arr } }));
                      }}
                    >
                      {weaponNames.slice(0, 120).map((wn) => (
                        <option key={wn || 'none'} value={wn}>{wn || `Arma #${i + 1}`}</option>
                      ))}
                    </Select>
                  ))}
                </div>
              </div>
            </div>
          </AnimaPlate>

          {/* 2. PERSONALIZACIÓN: MÍSTICA Y PSÍQUICA (V50:AJ73) */}
          <AnimaPlate book="arcana" title="Personalización: Mística y psíquica">
            <div className="p-3 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2.5 border-b border-border/70">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Invocaciones Personalizadas</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() => patchP((x) => ({ ...x, invocacionesPers: [...x.invocacionesPers, { nombre: '', dif: 120, zeon: 100 }] }))}
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.invocacionesPers.map((inv, i) => (
                    <div key={i} className="grid grid-cols-[minmax(0,1fr)_52px_52px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Nombre"
                        value={inv.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            invocacionesPers: x.invocacionesPers.map((it, idx) =>
                              idx === i ? { ...it, nombre: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Dif."
                        value={inv.dif}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            invocacionesPers: x.invocacionesPers.map((it, idx) =>
                              idx === i ? { ...it, dif: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Zeón"
                        value={inv.zeon}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            invocacionesPers: x.invocacionesPers.map((it, idx) =>
                              idx === i ? { ...it, zeon: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() => patchP((x) => ({ ...x, invocacionesPers: x.invocacionesPers.filter((_, idx) => idx !== i) }))}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Conjuro especializado</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() =>
                        patchP((x) => ({ ...x, conjurosEspecializados: [...x.conjurosEspecializados, { limite: 30, conjuro: '', nivel: 10 }] }))
                      }
                    >
                      + Fila
                    </Button>
                  </div>
                  {computed.magic.metamagicEffects.conjuroEspLimits.length > 0 && (
                    <div className="text-[10.5px] text-magic bg-surface-elevated/60 border border-border rounded-[2px] px-2 py-1 tabular-nums">
                      <strong>Desbloqueados por Metamagia (AE55:AE61):</strong>{' '}
                      {computed.magic.metamagicEffects.conjuroEspLimits.map((l) => `Nv ${l}`).join(' · ')}
                    </div>
                  )}
                  {p.conjurosEspecializados.map((ce, i) => (
                    <div key={i} className="grid grid-cols-[48px_minmax(0,1fr)_48px_18px] gap-1 items-center">
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Límite"
                        value={ce.limite}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            conjurosEspecializados: x.conjurosEspecializados.map((it, idx) =>
                              idx === i ? { ...it, limite: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        className="h-7 text-xs"
                        placeholder="Conjuro"
                        value={ce.conjuro}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            conjurosEspecializados: x.conjurosEspecializados.map((it, idx) =>
                              idx === i ? { ...it, conjuro: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Nivel"
                        value={ce.nivel}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            conjurosEspecializados: x.conjurosEspecializados.map((it, idx) =>
                              idx === i ? { ...it, nivel: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() =>
                          patchP((x) => ({ ...x, conjurosEspecializados: x.conjurosEspecializados.filter((_, idx) => idx !== i) }))
                        }
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Familiar Demonio: Dones Demoníacos (V63:AC63) */}
              <div className="space-y-1.5 pb-2.5 border-b border-border/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Familiar Demonio: Dones Demoníacos</span>
                  <ToggleSwitch
                    label="Activo"
                    checked={p.familiarDemonio.activo}
                    onChange={(v) => patchP((x) => ({ ...x, familiarDemonio: { ...x.familiarDemonio, activo: v } }))}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DONES_DEMONIO.map((don) => {
                    const on = p.familiarDemonio.dones.includes(don);
                    return (
                      <button
                        key={don}
                        type="button"
                        onClick={() =>
                          patchP((x) => ({
                            ...x,
                            familiarDemonio: {
                              ...x.familiarDemonio,
                              dones: on ? x.familiarDemonio.dones.filter((z) => z !== don) : [...x.familiarDemonio.dones, don],
                            },
                          }))
                        }
                        className={`px-2 py-0.5 rounded-[2px] border text-[11px] cursor-pointer ${
                          on ? 'border-primary bg-primary-soft text-primary font-semibold' : 'border-border text-muted'
                        }`}
                      >
                        {don}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Patrones Mentales Personalizados (V65:AJ73) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="anima-rule-title">Patrones Mentales Personalizados</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-1.5 text-[10.5px]"
                    onClick={() =>
                      patchP((x) => ({
                        ...x,
                        patronesMentalesPers: [
                          ...x.patronesMentalesPers,
                          { nombre: '', coste: 1, coste2: 0, descripcion: '', bonificadores: '', penalizadores: '' },
                        ],
                      }))
                    }
                  >
                    + Patrón
                  </Button>
                </div>
                {p.patronesMentalesPers.map((pm, i) => (
                  <div key={i} className="border border-border/70 rounded-[2px] p-2 space-y-1.5">
                    <div className="grid grid-cols-[minmax(0,1fr)_52px_52px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Patrón mental"
                        value={pm.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            patronesMentalesPers: x.patronesMentalesPers.map((it, idx) =>
                              idx === i ? { ...it, nombre: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Coste"
                        value={pm.coste}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            patronesMentalesPers: x.patronesMentalesPers.map((it, idx) =>
                              idx === i ? { ...it, coste: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="Coste 2"
                        value={pm.coste2}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            patronesMentalesPers: x.patronesMentalesPers.map((it, idx) =>
                              idx === i ? { ...it, coste2: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() =>
                          patchP((x) => ({ ...x, patronesMentalesPers: x.patronesMentalesPers.filter((_, idx) => idx !== i) }))
                        }
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Bonificadores"
                        value={pm.bonificadores}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            patronesMentalesPers: x.patronesMentalesPers.map((it, idx) =>
                              idx === i ? { ...it, bonificadores: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                      <Input
                        className="h-7 text-xs"
                        placeholder="Penalizadores"
                        value={pm.penalizadores}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            patronesMentalesPers: x.patronesMentalesPers.map((it, idx) =>
                              idx === i ? { ...it, penalizadores: e.target.value } : it,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimaPlate>

          {/* 3. PERSONALIZACIÓN: LEGADOS Y ARS MAGNUS (V75:AJ88) */}
          <AnimaPlate title="Personalización: Legados y Ars Magnus">
            <div className="p-3 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2.5 border-b border-border/70">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Legados de Sangre Pers.</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() => patchP((x) => ({ ...x, legadosPers: [...x.legadosPers, { nombre: '', coste: 1 }] }))}
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.legadosPers.map((l, i) => (
                    <div key={i} className="grid grid-cols-[minmax(0,1fr)_52px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Nombre legado"
                        value={l.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            legadosPers: x.legadosPers.map((it, idx) => (idx === i ? { ...it, nombre: e.target.value } : it)),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        value={l.coste}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            legadosPers: x.legadosPers.map((it, idx) => (idx === i ? { ...it, coste: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() => patchP((x) => ({ ...x, legadosPers: x.legadosPers.filter((_, idx) => idx !== i) }))}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="anima-rule-title">Ars Magnus Pers.</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[10.5px]"
                      onClick={() => patchP((x) => ({ ...x, arsMagnusPers: [...x.arsMagnusPers, { nombre: '', pd: 0, cm: 0 }] }))}
                    >
                      + Fila
                    </Button>
                  </div>
                  {p.arsMagnusPers.map((am, i) => (
                    <div key={i} className="grid grid-cols-[minmax(0,1fr)_48px_48px_18px] gap-1 items-center">
                      <Input
                        className="h-7 text-xs"
                        placeholder="Nombre Ars Magnus"
                        value={am.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            arsMagnusPers: x.arsMagnusPers.map((it, idx) => (idx === i ? { ...it, nombre: e.target.value } : it)),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="PD"
                        value={am.pd}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            arsMagnusPers: x.arsMagnusPers.map((it, idx) => (idx === i ? { ...it, pd: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                      <Input
                        type="number"
                        className="h-7 text-xs text-center"
                        title="CM"
                        value={am.cm}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            arsMagnusPers: x.arsMagnusPers.map((it, idx) => (idx === i ? { ...it, cm: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="text-muted hover:text-danger cursor-pointer"
                        onClick={() => patchP((x) => ({ ...x, arsMagnusPers: x.arsMagnusPers.filter((_, idx) => idx !== i) }))}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="anima-rule-title">Armas naturales (V85:V88)</div>
                  {[0, 1, 2, 3].map((i) => (
                    <Select
                      key={i}
                      className="h-7 text-xs"
                      value={p.armasNaturalesOpciones[i] ?? ''}
                      onChange={(e) => {
                        const arr = [...p.armasNaturalesOpciones];
                        arr[i] = e.target.value;
                        patchP((x) => ({ ...x, armasNaturalesOpciones: arr }));
                      }}
                    >
                      <option value="">—</option>
                      {ARMAS_NAT_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </Select>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="anima-rule-title">Sangre de Kami: Señor de la Guerra</div>
                  <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-1.5">
                    <Select
                      className="h-7 text-xs"
                      value={p.sangreKamiArma}
                      onChange={(e) => patchP((x) => ({ ...x, sangreKamiArma: e.target.value }))}
                    >
                      {weaponNames.slice(0, 120).map((wn) => (
                        <option key={wn || 'none'} value={wn}>{wn || 'Arma seleccionada'}</option>
                      ))}
                    </Select>
                    <Input
                      type="number"
                      className="h-7 text-xs text-center"
                      title="Bono Acum. Ki"
                      value={p.sangreKamiBonoKi}
                      onChange={(e) => patchP((x) => ({ ...x, sangreKamiBonoKi: Number(e.target.value) || 0 }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10.5px] font-semibold text-muted">Sagittarius Magister</span>
                      {[0, 1, 2].map((i) => (
                        <Select
                          key={i}
                          className="h-6 text-[10.5px]"
                          value={p.sagittariusMagister[i] ?? ''}
                          onChange={(e) => {
                            const arr = [...p.sagittariusMagister];
                            arr[i] = e.target.value;
                            patchP((x) => ({ ...x, sagittariusMagister: arr }));
                          }}
                        >
                          <option value="">—</option>
                          {SAGITTARIUS_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
                        </Select>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10.5px] font-semibold text-muted">Cáncer magister</span>
                      {[0, 1, 2].map((i) => (
                        <Select
                          key={i}
                          className="h-6 text-[10.5px]"
                          value={p.cancerMagister[i] ?? ''}
                          onChange={(e) => {
                            const arr = [...p.cancerMagister];
                            arr[i] = e.target.value;
                            patchP((x) => ({ ...x, cancerMagister: arr }));
                          }}
                        >
                          <option value="">—</option>
                          {CANCER_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
                        </Select>
                      ))}
                    </div>
                  </div>
                  <ToggleSwitch
                    label="Proy. Exclusivo (AF85)"
                    checked={p.proyExclusivo}
                    onChange={(v) => patchP((x) => ({ ...x, proyExclusivo: v }))}
                  />
                </div>
              </div>
            </div>
          </AnimaPlate>

          {/* 4. GÉMINIS — MARIONETAS 1..3 (V90:AJ139) */}
          <AnimaPlate book="arcana" title="Géminis (Marionetas 1–3)">
            <div className="p-3 space-y-3 text-xs">
              {p.marionetas.slice(0, 3).map((m, i) => (
                <div key={i} className="border-b border-border/70 pb-3 last:border-b-0 last:pb-0 space-y-2">
                  <div className="grid grid-cols-[minmax(0,1.2fr)_110px_86px] gap-2 items-end">
                    <Field label={`Marioneta ${i + 1}`}>
                      <Input
                        className="h-7 text-xs font-semibold"
                        value={m.nombre}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, nombre: e.target.value } : it)),
                          }))
                        }
                      />
                    </Field>
                    <Field label="Tamaño">
                      <Select
                        className="h-7 text-xs"
                        value={m.tamano}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) =>
                              idx === i ? { ...it, tamano: e.target.value as typeof m.tamano } : it,
                            ),
                          }))
                        }
                      >
                        {['Minúsculo', 'Pequeño', 'Medio', 'Grande', 'Enorme'].map((sz) => (
                          <option key={sz} value={sz}>{sz}</option>
                        ))}
                      </Select>
                    </Field>
                    <div className="pb-1">
                      <ToggleSwitch
                        label="Enjambre"
                        checked={m.enjambre}
                        onChange={(v) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, enjambre: v } : it)),
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                    <Field label="Calidad">
                      <Select
                        className="h-6 text-[10.5px]"
                        value={m.calidad}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, calidad: e.target.value } : it)),
                          }))
                        }
                      >
                        {CAL_GEMINIS_OPTS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </Select>
                    </Field>
                    <Field label="PVs">
                      <Input
                        type="number"
                        className="h-6 text-[11px] text-center"
                        value={m.pvs}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, pvs: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                    </Field>
                    <Field label="TA">
                      <Input
                        type="number"
                        className="h-6 text-[11px] text-center"
                        value={m.ta}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, ta: Number(e.target.value) || 0 } : it)),
                          }))
                        }
                      />
                    </Field>
                    <Field label="Cualidades">
                      <Input
                        type="number"
                        className="h-6 text-[11px] text-center"
                        value={m.cualidadesDisponibles}
                        onChange={(e) =>
                          patchP((x) => ({
                            ...x,
                            marionetas: x.marionetas.map((it, idx) =>
                              idx === i ? { ...it, cualidadesDisponibles: Number(e.target.value) || 0 } : it,
                            ),
                          }))
                        }
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[10px]">
                    {(
                      [
                        ['agiBase', 'AGI'],
                        ['agiEsp', 'AGI Esp'],
                        ['desBase', 'DES'],
                        ['desEsp', 'DES Esp'],
                        ['fueBase', 'FUE'],
                        ['fueEsp', 'FUE Esp'],
                      ] as const
                    ).map(([fk, lbl]) => (
                      <Field key={fk} label={lbl}>
                        <Input
                          type="number"
                          className="h-6 text-[11px] text-center px-1"
                          value={m[fk]}
                          onChange={(e) =>
                            patchP((x) => ({
                              ...x,
                              marionetas: x.marionetas.map((it, idx) =>
                                idx === i ? { ...it, [fk]: Number(e.target.value) || 0 } : it,
                              ),
                            }))
                          }
                        />
                      </Field>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <Select
                      className="h-6 text-[10.5px]"
                      aria-label={`Arma 1 Marioneta ${i + 1}`}
                      value={m.arma1}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, arma1: e.target.value } : it)),
                        }))
                      }
                    >
                      {weaponNames.slice(0, 120).map((wn) => (
                        <option key={wn || 'none'} value={wn}>{wn || 'Arma principal'}</option>
                      ))}
                    </Select>
                    <Input
                      className="h-6 text-[11px]"
                      placeholder="Cualidades extraordinarias…"
                      value={m.cualidadesExtra}
                      onChange={(e) =>
                        patchP((x) => ({
                          ...x,
                          marionetas: x.marionetas.map((it, idx) => (idx === i ? { ...it, cualidadesExtra: e.target.value } : it)),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </AnimaPlate>
        </div>
      </div>
    </div>
  );
}
