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
import { SlideOverDrawer, StatCard, SubTabs } from '@/ui/primitives/Layout';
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

  const filteredPowers = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return PSYCHIC_DATA.poderes.filter((p) => {
      if (discFilter !== 'Todas' && p.disciplina !== discFilter) return false;
      if (onlyAvailable && !sheet.psiquicos.poderes.some((x) => x.nombre === p.nombre)) {
        if (!checkPsychicPowerEligibility(p.nombre, sheet, computed).available) return false;
      }
      if (!q) return true;
      return `${p.nombre} ${p.disciplina} ${p.descripcionPdf ?? ''}`.toLowerCase().includes(q);
    });
  }, [query, discFilter, onlyAvailable, sheet, computed]);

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

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Brain className="h-5 w-5 text-psychic" aria-hidden="true" />}
        title="Psíquicos"
        subtitle="Disciplinas, patrones mentales y grimorio completo de 125 poderes psíquicos"
        actions={
          <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Asignar CV
          </Button>
        }
      />

      <SubTabs
        ariaLabel="Secciones psíquicas"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'disciplinas', label: 'Disciplinas y Patrones', count: sheet.psiquicos.disciplinas.length },
          { id: 'grimorio', label: 'Grimorio Psíquico', count: PSYCHIC_DATA.poderes.length },
        ]}
      />

      {!psiAccess && (
        <div className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-xs text-danger flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Sin Acceso psíquico:</strong> necesitas «Acceso libre a dis. psiquicas» / «Acceso a 1 disciplina psiquica» en Principal o categoría Mentalista para adquirir disciplinas y poderes (Psíquicos!C22).
          </span>
        </div>
      )}

      {/* KPIs siempre compactos arriba */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4 card-shadow space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            CV Gastados / Disponibles
          </div>
          <div className={`text-2xl font-bold tabular-nums ${psychic.cvLibres < 0 ? 'text-danger' : 'text-psychic'}`}>
            {psychic.cvGastados} / {psychic.cvFinal}
          </div>
          <ProgressBar
            value={psychic.cvGastados}
            max={psychic.cvFinal}
            tone={psychic.cvLibres < 0 ? 'danger' : 'psychic'}
          />
        </div>
        <StatCard
          label="Potencial Psíquico"
          value={psychic.potencialPsi}
          sublabel={`CV Potencial: ${sheet.psiquicos.cvPotencial} · CV Innatos: ${sheet.psiquicos.cvInnatos}`}
          breakdown={psychic.breakdown.potencialPsi}
          tone="psychic"
          onClick={() => setSettingsOpen(true)}
        />
        <StatCard
          label="Proyección Psíquica"
          value={`${psychic.proyPsiOfensiva} / ${psychic.proyPsiDefensiva}`}
          sublabel="Ofensiva / Defensiva"
        />
      </div>

      {subTab === 'disciplinas' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle>
                Disciplinas ({sheet.psiquicos.disciplinas.length} / {PSYCHIC_DATA.disciplinas.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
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
                    className={`px-3.5 py-2 rounded-lg border text-sm transition-colors inline-flex items-center gap-1.5 ${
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

          <Card>
            <CardHeader>
              <CardTitle>Patrones Mentales ({sheet.psiquicos.patronesMentales.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0 max-h-96 overflow-y-auto divide-y divide-border">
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
                    className={`w-full text-left px-5 py-3 transition-colors ${
                      active
                        ? 'bg-success-soft cursor-pointer'
                        : !canClick
                          ? 'opacity-65 bg-surface-elevated/40 disabled:cursor-not-allowed'
                          : 'hover:bg-surface-elevated cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-foreground flex items-center gap-1.5">
                        {!active && !elig.available && <Lock className="h-3 w-3 text-danger shrink-0" aria-hidden="true" />}
                        {pm.nombre}
                      </strong>
                      <Badge variant={active ? 'psychic' : !elig.available ? 'danger' : 'neutral'}>{pm.coste} CV</Badge>
                    </div>
                    {!active && !elig.available && (
                      <p className="text-[11px] text-danger mt-0.5">{elig.reasons[0]}</p>
                    )}
                    <p className="text-xs text-muted mt-0.5">{pm.descripcion}</p>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-border bg-surface-elevated/40">
            <div className="relative flex-1 min-w-52 max-w-md">
              <Search
                className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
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
              className={`h-8 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                onlyAvailable
                  ? 'border-success bg-success-soft text-success'
                  : 'border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              Solo disponibles
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[28rem] max-h-[68vh]">
            <div className="md:col-span-5 overflow-y-auto border-b md:border-b-0 md:border-r border-border divide-y divide-border/70">
              {filteredPowers.map((pow) => {
                const key = `${pow.fila}-${pow.nombre}`;
                const isSelected = selectedPower && `${selectedPower.fila}-${selectedPower.nombre}` === key;
                const known = sheet.psiquicos.poderes.some((p) => p.nombre === pow.nombre);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPowerKey(key)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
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

            <div className="md:col-span-7 overflow-y-auto p-5 space-y-4">
              {selectedPower ? (
                (() => {
                  const powEntry = sheet.psiquicos.poderes.find((p) => p.nombre === selectedPower.nombre);
                  const isKnown = Boolean(powEntry);
                  const isInnate = sheet.psiquicos.innatosActivos.includes(selectedPower.nombre);
                  const elig = checkPsychicPowerEligibility(selectedPower.nombre, sheet, computed);
                  const canToggle = isKnown || elig.available || sheet.permitirOmitirRequisitos;
                  return (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-foreground">{selectedPower.nombre}</h3>
                          <p className="text-xs text-muted">
                            {selectedPower.disciplina} · Nivel {selectedPower.nivel} · Acción: {selectedPower.accion} · Mantenido: {selectedPower.mantenido}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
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
                            variant={isKnown ? 'secondary' : 'default'}
                            onClick={() => togglePower(selectedPower.nombre)}
                          >
                            {isKnown ? 'Quitar poder' : '+ Añadir (1 CV)'}
                          </Button>
                        </div>
                      </div>
                      <RequirementBadges checks={elig.checks} compact />
                      {powEntry && (
                        <div className="flex flex-wrap items-center gap-2 text-xs bg-surface-elevated rounded-lg px-3 py-2">
                          <span>CV extra en potencial (máx. 5, Psíquicos!AI17):</span>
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
                      <p className="text-sm text-foreground/90 leading-relaxed">
                        {selectedPower.descripcionPdf || 'Sin descripción ampliada.'}
                      </p>
                      <div className="divide-y divide-border border-t border-border text-xs">
                        {Object.entries(selectedPower.efectos).map(([k, v]) => (
                          <div key={k} className="py-1.5 flex items-start justify-between gap-4">
                            <strong className="text-muted shrink-0">{k}</strong>
                            <span className="text-right text-foreground">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()
              ) : (
                <div className="text-sm text-muted">Selecciona un poder para consultar sus umbrales.</div>
              )}
            </div>
          </div>
        </Card>
      )}

      <SlideOverDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Asignación de CV psíquicos"
        subtitle="CV invertidos en Potencial Psíquico y Poderes Innatos"
      >
        <div className="space-y-4">
          <Field label="CV en Potencial Psíquico (máx. 10)">
            <Input
              type="number"
              min={0}
              max={10}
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
        </div>
      </SlideOverDrawer>
    </div>
  );
}
