import * as React from 'react';
import { Brain, Lock, Search, SlidersHorizontal } from 'lucide-react';
import { PSYCHIC_DATA } from '@/data';
import {
  checkMentalPatternEligibility,
  checkPsychicDisciplineEligibility,
  checkPsychicPowerEligibility,
  hasPsychicAccess,
  type CharacterSheet,
  type ComputedCharacter,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { SlideOverDrawer, SubTabs } from '@/ui/primitives/Layout';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import { RequirementBadges } from '@/ui/primitives/RequirementBadges';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  ProgressBar,
  SectionTitle,
  Select,
} from '@/ui/primitives/ui';

const PSI_DIF_REF = [
  { val: '20', label: 'Rutina' },
  { val: '40', label: 'Fácil' },
  { val: '80', label: 'Media' },
  { val: '120', label: 'Difícil' },
  { val: '140', label: 'Muy Difícil' },
  { val: '180', label: 'Absurda' },
  { val: '240', label: 'Casi Imp.' },
  { val: '280', label: 'Imposible' },
  { val: '320', label: 'Inhumana' },
  { val: '440', label: 'Zen' },
];

const CONCENTRACION_REF = [
  { cond: 'Sin molestias', mod: '+10' },
  { cond: 'Distracción leve', mod: '0' },
  { cond: 'En combate / Daño', mod: '-20' },
  { cond: 'Mantenido pasivo', mod: '-10 c/u' },
];

export function PsiquicosView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { psychic } = computed;
  const [subTab, setSubTab] = React.useState<'disciplinas' | 'grimorio'>('disciplinas');
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [discFilter, setDiscFilter] = React.useState('Todas');
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [selectedPowerKey, setSelectedPowerKey] = React.useState<string | null>(null);

  const psiAccess = hasPsychicAccess(sheet);

  const deferredQuery = React.useDeferredValue(query);
  const filteredPowers = React.useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return PSYCHIC_DATA.poderes.filter((p) => {
      if (discFilter !== 'Todas' && p.disciplina !== discFilter) return false;
      if (onlyAvailable && !sheet.psiquicos.poderes.some((x) => x.nombre === p.nombre)) {
        if (!checkPsychicPowerEligibility(p.nombre, sheet, computed).available) return false;
      }
      if (!q) return true;
      return `${p.nombre} ${p.disciplina} ${p.descripcionPdf ?? ''}`.toLowerCase().includes(q);
    });
  }, [deferredQuery, discFilter, onlyAvailable, sheet, computed]);

  const selectedPower =
    filteredPowers.find((p) => `${p.fila}-${p.nombre}` === selectedPowerKey) ??
    filteredPowers[0] ??
    null;

  const toggleDisc = (name: string) => {
    updateActive((s) => ({
      ...s,
      psiquicos: {
        ...s.psiquicos,
        disciplinas: s.psiquicos.disciplinas.includes(name)
          ? s.psiquicos.disciplinas.filter((d) => d !== name)
          : [...s.psiquicos.disciplinas, name],
      },
    }));
  };

  const togglePattern = (name: string) => {
    updateActive((s) => ({
      ...s,
      psiquicos: {
        ...s.psiquicos,
        patronesMentales: s.psiquicos.patronesMentales.includes(name)
          ? s.psiquicos.patronesMentales.filter((d) => d !== name)
          : [...s.psiquicos.patronesMentales, name],
      },
    }));
  };

  const togglePower = (name: string) => {
    updateActive((s) => ({
      ...s,
      psiquicos: {
        ...s.psiquicos,
        poderes: s.psiquicos.poderes.some((p) => p.nombre === name)
          ? s.psiquicos.poderes.filter((p) => p.nombre !== name)
          : [...s.psiquicos.poderes, { nombre: name, cvBonus: 0 }],
      },
    }));
  };

  const sortedAcquiredPowers = React.useMemo(
    () =>
      [...psychic.poderes].sort((a, b) => a.nivel - b.nivel || a.disciplina.localeCompare(b.disciplina) || a.nombre.localeCompare(b.nombre)),
    [psychic.poderes],
  );

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<Brain className="h-4 w-4 text-psychic" aria-hidden="true" />}
        title="Psíquicos"
        meta={`CV ${psychic.cvGastados}/${psychic.cvFinal} · Potencial ${psychic.potencialPsi}`}
        actions={
          <div className="flex items-center gap-1.5">
            <WikiHelpButton slug="fundamentos-psiquicos" label="Fundamentos Psíquicos" />
            <WikiHelpButton slug="patrones-mentales" label="Patrones Mentales" />
            <WikiHelpButton
              slug="fracaso-fatiga-y-sobrecarga-psiquica"
              label="Fatiga y Sobrecarga Psíquica"
            />
            <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Asignar CV
            </Button>
          </div>
        }
      />

      <SubTabs
        ariaLabel="Secciones psíquicas"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'disciplinas', label: 'Disciplinas y Poderes', count: sheet.psiquicos.disciplinas.length },
          { id: 'grimorio', label: 'Grimorio Psíquico', count: PSYCHIC_DATA.poderes.length },
        ]}
      />

      {!psiAccess && (
        <div className="rounded-[3px] border border-danger/40 bg-danger-soft px-4 py-3 text-xs text-danger flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Sin Acceso psíquico:</strong> necesitas «Acceso libre a dis. psiquicas» / «Acceso a 1 disciplina psiquica» en Principal o categoría Mentalista para adquirir disciplinas y poderes (Psíquicos!C22).
          </span>
        </div>
      )}

      {subTab === 'disciplinas' ? (
        /* Spread 2 páginas fiel a `13_Psíquicos.png` */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Página izquierda: Tabla general de CVs + Potencial + Proyección + Disciplinas + Patrones + Referencias */}
          <div className="xl:col-span-6 space-y-4">
            {/* Bloque superior: Tabla general CVs + Potencial/Proyección */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <Card className="sm:col-span-7 overflow-hidden">
                <CardHeader className="py-2.5 px-3.5">
                  <CardTitle className="text-xs uppercase tracking-[0.02em] text-psychic">Tabla general de CVs</CardTitle>
                  <Badge variant={psychic.cvLibres < 0 ? 'danger' : 'psychic'} className="font-mono">
                    Libres: {psychic.cvLibres}
                  </Badge>
                </CardHeader>
                <table className="anima-table text-xs">
                  <tbody>
                    <tr><th scope="row">CVs Totales</th><td className="text-right font-bold tabular-nums">{psychic.cvFinal}</td></tr>
                    <tr><th scope="row">Disciplinas</th><td className="text-right tabular-nums">{psychic.cvEnDisciplinas}</td></tr>
                    <tr><th scope="row">Poderes</th><td className="text-right tabular-nums">{psychic.cvEnPoderes}</td></tr>
                    <tr><th scope="row">Mejora Poderes</th><td className="text-right tabular-nums">{psychic.cvEnMejorasPoderes}</td></tr>
                    <tr><th scope="row">Potencial / Innatos</th><td className="text-right tabular-nums">{psychic.cvEnPotencial} / {psychic.cvEnInnatos}</td></tr>
                  </tbody>
                </table>
                <div className="px-3.5 py-2 border-t border-border space-y-1">
                  <ProgressBar
                    value={psychic.cvGastados}
                    max={psychic.cvFinal}
                    tone={psychic.cvLibres < 0 ? 'danger' : 'psychic'}
                  />
                  {(psychic.cvLibres < 0 || sheet.psiquicos.innatosActivos.length > sheet.psiquicos.cvInnatos) && (
                    <div className="text-center">
                      <InlineAlert align="center" source="Psíquicos!C22" testId="inline-alert-psi-cv">
                        {psychic.cvLibres < 0 ? 'Exceso de CVs' : 'Exceso de innatos activos'}
                      </InlineAlert>
                    </div>
                  )}
                </div>
              </Card>

              <div className="sm:col-span-5 space-y-3">
                <Card>
                  <CardContent className="p-3.5 text-center space-y-0.5">
                    <div className="text-[10px] font-bold uppercase text-psychic">Potencial Psíquico</div>
                    <div className="text-3xl font-bold text-psychic tabular-nums">{psychic.potencialPsi}</div>
                    <div className="text-[10px] text-muted">CV Pot: {sheet.psiquicos.cvPotencial} · Fatiga +{psychic.fatigaExtraPotencial}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3.5 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase text-psychic text-center">Proyección Psíquica</div>
                    <div className="grid grid-cols-3 gap-1 text-center tabular-nums">
                      <div><div className="text-[9px] text-muted">Turno</div><div className="font-bold text-sm">{computed.char.turnoNatural.total}</div></div>
                      <div><div className="text-[9px] text-muted">At.</div><div className="font-bold text-sm">{psychic.proyPsiOfensiva}</div></div>
                      <div><div className="text-[9px] text-muted">Def.</div><div className="font-bold text-sm">{psychic.proyPsiDefensiva}</div></div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Disciplinas afines */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-sm">
                  Disciplinas Psíquicas ({sheet.psiquicos.disciplinas.length} / {PSYCHIC_DATA.disciplinas.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-wrap gap-2">
                {PSYCHIC_DATA.disciplinas.map((d) => {
                  const active = sheet.psiquicos.disciplinas.includes(d.nombre);
                  const elig = checkPsychicDisciplineEligibility(d.nombre, sheet, computed);
                  const canClick = active || elig.available || sheet.permitirOmitirRequisitos;
                  return (
                    <button
                      key={d.nombre}
                      type="button"
                      disabled={!canClick}
                      title={elig.reasons.join(' | ') || d.nombre}
                      onClick={() => toggleDisc(d.nombre)}
                      className={`px-3 py-1.5 rounded-[3px] border text-xs transition-colors inline-flex items-center gap-1.5 ${
                        active
                          ? 'border-psychic bg-success-soft text-psychic font-semibold cursor-pointer'
                          : !canClick
                            ? 'border-border bg-surface-elevated/60 text-muted opacity-65 disabled:cursor-not-allowed'
                            : 'border-border bg-surface text-foreground hover:border-border-strong cursor-pointer'
                      }`}
                    >
                      {!active && !elig.available && <Lock className="h-3 w-3 text-danger shrink-0" aria-hidden="true" />}
                      {d.nombre}
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Patrones Mentales */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Patrones Mentales ({sheet.psiquicos.patronesMentales.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-72 overflow-y-auto divide-y divide-border">
                {PSYCHIC_DATA.patronesMentales.map((pm) => {
                  const active = sheet.psiquicos.patronesMentales.includes(pm.nombre);
                  const elig = checkMentalPatternEligibility(pm.nombre, sheet);
                  const canClick = active || elig.available || sheet.permitirOmitirRequisitos;
                  return (
                    <button
                      key={pm.nombre}
                      type="button"
                      disabled={!canClick}
                      onClick={() => togglePattern(pm.nombre)}
                      className={`w-full text-left px-4 py-2.5 transition-colors ${
                        active
                          ? 'bg-success-soft cursor-pointer'
                          : !canClick
                            ? 'opacity-65 bg-surface-elevated/40 disabled:cursor-not-allowed'
                            : 'hover:bg-surface-elevated cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs text-foreground flex items-center gap-1.5">
                          {!active && !elig.available && <Lock className="h-3 w-3 text-danger shrink-0" aria-hidden="true" />}
                          {pm.nombre}
                        </strong>
                        <Badge variant={active ? 'psychic' : !elig.available ? 'danger' : 'neutral'}>{pm.coste} CV</Badge>
                      </div>
                      {!active && !elig.available && (
                        <p className="text-[10.5px] text-danger mt-0.5">{elig.reasons[0]}</p>
                      )}
                      <p className="text-[11px] text-muted mt-0.5">{pm.descripcion}</p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Referencias rápidas Concentración & Dificultades */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Card className="overflow-hidden">
                <CardHeader className="py-2 px-3.5"><CardTitle className="text-xs">Concentración</CardTitle></CardHeader>
                <table className="anima-table text-[11px]">
                  <tbody>
                    {CONCENTRACION_REF.map((r) => (
                      <tr key={r.cond}><th scope="row">{r.cond}</th><td className="text-right font-mono">{r.mod}</td></tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              <Card className="overflow-hidden">
                <CardHeader className="py-2 px-3.5"><CardTitle className="text-xs">Umbrales Dificultad</CardTitle></CardHeader>
                <div className="p-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] tabular-nums">
                  {PSI_DIF_REF.map((r) => (
                    <div key={r.val} className="flex justify-between border-b border-border/50 pb-0.5">
                      <span className="text-muted">{r.label}</span>
                      <span className="font-mono font-semibold">{r.val}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Página derecha: Poderes adquiridos + Innatos activos */}
          <div className="xl:col-span-6 space-y-4">
            <Card className="overflow-hidden">
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Poderes Psíquicos Adquiridos ({sortedAcquiredPowers.length})</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setSubTab('grimorio')}>
                  Añadir desde Grimorio
                </Button>
              </CardHeader>
              <div className="table-wrapper" role="region" tabIndex={0} aria-label="Poderes psíquicos adquiridos">
                <table className="anima-table text-xs">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th className="text-center">Nv</th>
                      <th className="text-center">CV Extra</th>
                      <th className="text-center">Bono</th>
                      <th className="text-center">Innato</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedAcquiredPowers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted py-8">
                          Sin poderes adquiridos aún. Abre el «Grimorio Psíquico» para añadir poderes.
                        </td>
                      </tr>
                    ) : (
                      sortedAcquiredPowers.map((p) => {
                        const isInnate = sheet.psiquicos.innatosActivos.includes(p.nombre);
                        return (
                          <tr key={p.nombre}>
                            <th scope="row">
                              <div className="font-semibold">{p.nombre}</div>
                              <div className="text-[10px] text-muted">{p.disciplina}</div>
                            </th>
                            <td className="text-center tabular-nums">{p.nivel}</td>
                            <td className="text-center">
                              <input
                                type="number"
                                min={0}
                                max={10}
                                aria-label={`CV extra para ${p.nombre}`}
                                className="inline-num-input w-12 text-xs"
                                value={p.cvBonus}
                                onChange={(e) => {
                                  const val = Math.max(0, Number(e.target.value) || 0);
                                  updateActive((s) => ({
                                    ...s,
                                    psiquicos: {
                                      ...s.psiquicos,
                                      poderes: s.psiquicos.poderes.map((x) =>
                                        x.nombre === p.nombre ? { ...x, cvBonus: val } : x,
                                      ),
                                    },
                                  }));
                                }}
                              />
                            </td>
                            <td className="text-center font-bold tabular-nums text-psychic">+{p.bonusFinal}</td>
                            <td className="text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  updateActive((s) => ({
                                    ...s,
                                    psiquicos: {
                                      ...s.psiquicos,
                                      innatosActivos: isInnate
                                        ? s.psiquicos.innatosActivos.filter((n) => n !== p.nombre)
                                        : [...s.psiquicos.innatosActivos, p.nombre],
                                    },
                                  }))
                                }
                                className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold cursor-pointer ${
                                  isInnate ? 'bg-accent text-accent-foreground' : 'bg-surface-elevated text-muted hover:text-foreground'
                                }`}
                              >
                                {isInnate ? 'Sí' : 'No'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Innatos activos ({sheet.psiquicos.innatosActivos.length})</CardTitle>
                <Badge variant="neutral" className="font-mono">CV Innatos: {sheet.psiquicos.cvInnatos}</Badge>
              </CardHeader>
              <CardContent className="p-4">
                {sheet.psiquicos.innatosActivos.length === 0 ? (
                  <p className="text-xs text-muted">Ningún poder marcado como innato activo.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {sheet.psiquicos.innatosActivos.map((name) => (
                      <Badge key={name} variant="psychic" className="gap-1">
                        {name}
                        <button
                          type="button"
                          className="cursor-pointer hover:text-danger"
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              psiquicos: {
                                ...s.psiquicos,
                                innatosActivos: s.psiquicos.innatosActivos.filter((n) => n !== name),
                              },
                            }))
                          }
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Tira de umbrales 20..440 fiel a `23_Grimorio_Psíquica.png` */}
          <div className="rounded-[3px] border border-border bg-surface px-4 py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] tabular-nums">
            <span className="font-bold uppercase text-psychic mr-1">Umbrales:</span>
            {PSI_DIF_REF.map((r) => (
              <span key={r.val} className="text-muted">
                <strong className="font-mono text-foreground">{r.val}</strong> {r.label}
              </span>
            ))}
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-border bg-surface-elevated/40">
              <div className="relative flex-1 min-w-52 max-w-md">
                <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar entre los 125 poderes psíquicos..."
                  className="pl-9 h-8 text-xs bg-surface"
                />
              </div>
              <Select className="w-48 h-8 text-xs bg-surface" value={discFilter} onChange={(e) => setDiscFilter(e.target.value)}>
                <option value="Todas">Todas las disciplinas</option>
                {PSYCHIC_DATA.disciplinas.map((d) => (
                  <option key={d.nombre} value={d.nombre}>{d.nombre}</option>
                ))}
              </Select>
              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                aria-pressed={onlyAvailable}
                className={`h-8 px-3 rounded-[3px] border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  onlyAvailable
                    ? 'border-success bg-success-soft text-success'
                    : 'border-border bg-surface text-muted hover:text-foreground'
                }`}
              >
                Solo disponibles
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 md:h-[min(70vh,42rem)] md:overflow-hidden">
              <div className="md:col-span-5 max-h-80 md:max-h-none md:h-full min-h-0 overflow-y-auto overscroll-contain border-b md:border-b-0 md:border-r border-border divide-y divide-border/70">
                {filteredPowers.map((pow) => {
                  const key = `${pow.fila}-${pow.nombre}`;
                  const isSelected = selectedPower && `${selectedPower.fila}-${selectedPower.nombre}` === key;
                  const known = sheet.psiquicos.poderes.some((p) => p.nombre === pow.nombre);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedPowerKey(key)}
                      className={`content-auto w-full text-left px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-[background-color,color] duration-120 ${
                        isSelected ? 'bg-primary-soft' : 'hover:bg-surface-elevated'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-medium truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                          {pow.nombre}
                        </div>
                        <div className="text-xs text-muted truncate">
                          {pow.disciplina} · Nv {pow.nivel}
                        </div>
                      </div>
                      {known && <Badge variant="psychic">Adquirido</Badge>}
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 md:h-full min-h-0 overflow-y-auto overscroll-contain px-6 py-5 sm:px-8 sm:py-6">
                {selectedPower ? (
                  (() => {
                    const powEntry = sheet.psiquicos.poderes.find((p) => p.nombre === selectedPower.nombre);
                    const isKnown = Boolean(powEntry);
                    const isInnate = sheet.psiquicos.innatosActivos.includes(selectedPower.nombre);
                    const elig = checkPsychicPowerEligibility(selectedPower.nombre, sheet, computed);
                    const canToggle = isKnown || elig.available || sheet.permitirOmitirRequisitos;
                    return (
                      <article className="max-w-[65ch] space-y-3 text-[13.5px] leading-[1.48]">
                        {/* Título en color de rama psíquica + filete fino */}
                        <div className="flex flex-wrap items-end justify-between gap-3 border-b-[1.5px] border-psychic pb-1">
                          <h3 className="font-display text-[1.28rem] font-semibold leading-tight text-psychic">
                            {selectedPower.nombre}
                          </h3>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            {isKnown && (
                              <Button
                                size="sm"
                                variant={isInnate ? 'accent' : 'outline'}
                                onClick={() =>
                                  updateActive((s) => ({
                                    ...s,
                                    psiquicos: {
                                      ...s.psiquicos,
                                      innatosActivos: isInnate
                                        ? s.psiquicos.innatosActivos.filter((n) => n !== selectedPower.nombre)
                                        : [...s.psiquicos.innatosActivos, selectedPower.nombre],
                                    },
                                  }))
                                }
                              >
                                {isInnate ? 'Quitar innato' : 'Marcar innato'}
                              </Button>
                            )}
                            <Button
                              size="sm"
                              disabled={!canToggle}
                              variant={isKnown ? 'secondary' : 'outline'}
                              onClick={() => togglePower(selectedPower.nombre)}
                            >
                              {isKnown ? 'Quitar poder' : '+ Añadir (1 CV)'}
                            </Button>
                          </div>
                        </div>

                        {/* Metadatos en 3 columnas limpias sin pills */}
                        <div className="grid grid-cols-3 gap-x-4 text-[13px] pt-0.5">
                          <div><strong>Nivel:</strong> <span className="tabular-nums">{selectedPower.nivel}</span></div>
                          <div className="text-center"><strong>Acción:</strong> {selectedPower.accion}</div>
                          <div className="text-right"><strong>Mantenimiento:</strong> {selectedPower.mantenido}</div>
                        </div>
                        <div className="text-[11.5px] text-muted italic">
                          Disciplina de {selectedPower.disciplina}
                        </div>

                        <RequirementBadges checks={elig.checks} compact />

                        {powEntry && (
                          <div className="flex flex-wrap items-center gap-2 text-xs border-y border-border/70 py-1.5">
                            <span className="text-muted">CV extra en potencial (máx. 5):</span>
                            <Input
                              type="number"
                              min={0}
                              max={5}
                              className="w-16 h-7 text-xs text-center"
                              value={powEntry.cvBonus}
                              onChange={(e) => {
                                const val = Math.max(0, Number(e.target.value) || 0);
                                updateActive((s) => ({
                                  ...s,
                                  psiquicos: {
                                    ...s.psiquicos,
                                    poderes: s.psiquicos.poderes.map((p) =>
                                      p.nombre === selectedPower.nombre ? { ...p, cvBonus: val } : p,
                                    ),
                                  },
                                }));
                              }}
                            />
                          </div>
                        )}

                        <p className="font-display text-[14px] leading-[1.52] text-foreground pt-0.5">
                          <strong className="font-sans font-bold text-[13px]">Efecto:</strong>{' '}
                          {selectedPower.descripcionPdf || 'Sin descripción ampliada.'}
                        </p>

                        {/* Escala de dificultades estilo Tabla 2 (cabecera sólida + cebreado beige-oliva) */}
                        <div className="pt-1 overflow-x-auto border border-border-strong/60 rounded-[2px]">
                          <table className="anima-table text-xs">
                            <thead>
                              <tr>
                                <th className="w-24">Dificultad</th>
                                <th>Efecto</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(selectedPower.efectos).map(([k, v]) => (
                                <tr key={k}>
                                  <th scope="row" className="font-mono font-semibold tabular-nums whitespace-nowrap">{k}</th>
                                  <td className="font-display text-[13px] leading-snug text-foreground">{String(v)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </article>
                    );
                  })()
                ) : (
                  <div className="text-sm text-muted">Selecciona un poder para consultar sus umbrales.</div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      <SlideOverDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Asignación de CV psíquicos"
        subtitle="CV invertidos en Potencial Psíquico y Poderes Innatos"
      >
        <div className="space-y-4">
          <Field label="CV en Potencial Psíquico (máx. 55)">
            <Input
              type="number"
              min={0}
              max={55}
              value={sheet.psiquicos.cvPotencial}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  psiquicos: { ...s.psiquicos, cvPotencial: Math.max(0, Number(e.target.value) || 0) },
                }))
              }
            />
          </Field>
          <Field label="CV en Poderes Innatos">
            <Input
              type="number"
              min={0}
              value={sheet.psiquicos.cvInnatos}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  psiquicos: { ...s.psiquicos, cvInnatos: Math.max(0, Number(e.target.value) || 0) },
                }))
              }
            />
          </Field>
          <Field label="Cristal Psi (bono a Potencial)">
            <Input
              type="number"
              min={0}
              value={sheet.psiquicos.cristalPsi ?? 0}
              onChange={(e) =>
                updateActive((s) => ({
                  ...s,
                  psiquicos: { ...s.psiquicos, cristalPsi: Math.max(0, Number(e.target.value) || 0) },
                }))
              }
            />
            {(sheet.psiquicos.cristalPsi ?? 0) > 0 && (
              <p className="mt-1 text-[11px] text-muted">
                Fatiga extra al usar el cristal: +{psychic.fatigaExtraPotencial} (Psíquicos!K11).
              </p>
            )}
          </Field>
        </div>
      </SlideOverDrawer>
    </div>
  );
}
