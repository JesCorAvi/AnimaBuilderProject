import * as React from 'react';
import { Brain, Search } from 'lucide-react';
import { PSYCHIC_DATA } from '@/data';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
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
  const [query, setQuery] = React.useState('');
  const [discFilter, setDiscFilter] = React.useState('Todas');

  const filteredPowers = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return PSYCHIC_DATA.poderes.filter((p) => {
      if (discFilter !== 'Todas' && p.disciplina !== discFilter) return false;
      if (!q) return true;
      return `${p.nombre} ${p.disciplina} ${p.descripcionPdf ?? ''}`.toLowerCase().includes(q);
    });
  }, [query, discFilter]);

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
        title="Poderes Psíquicos y Grimorio Psíquico"
        subtitle="Hojas Psíquicos y Grimorio Psíquica — 13 disciplinas, 16 patrones mentales y 125 poderes completos"
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3.5 space-y-1.5">
            <div className="text-xs text-muted">CV Gastados / Final</div>
            <div className={`text-xl font-bold tabular-nums ${psychic.cvLibres < 0 ? 'text-danger' : 'text-psychic'}`}>
              {psychic.cvGastados} / {psychic.cvFinal}
            </div>
            <ProgressBar
              value={psychic.cvGastados}
              max={psychic.cvFinal}
              tone={psychic.cvLibres < 0 ? 'danger' : 'psychic'}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Potencial Psíquico</span>
              <BreakdownTip title="Potencial Psíquico" breakdown={psychic.breakdown.potencialPsi} />
            </div>
            <div className="text-2xl font-bold text-psychic tabular-nums">{psychic.potencialPsi}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Proy. Psíquica (Of / Def)</div>
            <div className="text-2xl font-bold tabular-nums">
              {psychic.proyPsiOfensiva} <span className="text-sm font-normal text-muted">/ {psychic.proyPsiDefensiva}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 grid grid-cols-2 gap-2">
            <Field label="CV Pot.">
              <Input
                type="number"
                min={0}
                max={10}
                className="h-8 text-xs"
                value={sheet.psiquicos.cvPotencial}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    psiquicos: { ...s.psiquicos, cvPotencial: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
              />
            </Field>
            <Field label="CV Innatos">
              <Input
                type="number"
                min={0}
                className="h-8 text-xs"
                value={sheet.psiquicos.cvInnatos}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    psiquicos: { ...s.psiquicos, cvInnatos: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
              />
            </Field>
          </CardContent>
        </Card>
      </div>

      {/* Disciplinas y Patrones Mentales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Disciplinas ({sheet.psiquicos.disciplinas.length} / {PSYCHIC_DATA.disciplinas.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {PSYCHIC_DATA.disciplinas.map((d) => {
              const active = sheet.psiquicos.disciplinas.includes(d.nombre);
              return (
                <button
                  key={d.nombre}
                  type="button"
                  onClick={() => toggleDisc(d.nombre)}
                  className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                    active ? 'border-psychic bg-psychic/15 text-psychic font-semibold' : 'border-border bg-surface-elevated text-foreground hover:border-border-strong'
                  }`}
                >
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
          <CardContent className="max-h-52 overflow-y-auto space-y-1.5">
            {PSYCHIC_DATA.patronesMentales.map((pm) => {
              const active = sheet.psiquicos.patronesMentales.includes(pm.nombre);
              return (
                <button
                  key={pm.nombre}
                  type="button"
                  onClick={() => togglePattern(pm.nombre)}
                  className={`w-full text-left rounded-lg border p-2 text-xs cursor-pointer ${
                    active ? 'border-psychic bg-psychic/12' : 'border-border bg-surface-elevated'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>{pm.nombre}</strong>
                    <Badge variant={active ? 'psychic' : 'neutral'}>{pm.coste} CV</Badge>
                  </div>
                  <div className="text-[11px] text-muted mt-0.5">{pm.descripcion}</div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Catálogo de 125 poderes psíquicos */}
      <Card>
        <CardHeader>
          <CardTitle>Grimorio Psíquico ({PSYCHIC_DATA.poderes.length} poderes)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-52">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar poder psíquico..."
                className="pl-9"
              />
            </div>
            <Select className="w-48" value={discFilter} onChange={(e) => setDiscFilter(e.target.value)}>
              <option value="Todas">Todas las disciplinas</option>
              {PSYCHIC_DATA.disciplinas.map((d) => (
                <option key={d.nombre} value={d.nombre}>{d.nombre}</option>
              ))}
            </Select>
          </div>
          <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
            {filteredPowers.map((pow) => {
              const known = sheet.psiquicos.poderes.some((p) => p.nombre === pow.nombre);
              return (
                <div key={`${pow.fila}-${pow.nombre}`} className="rounded-lg border border-border bg-surface-elevated p-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-foreground">{pow.nombre}</strong>{' '}
                      <span className="text-muted">({pow.disciplina} · Nv {pow.nivel} · {pow.accion})</span>
                    </div>
                    <Button size="sm" variant={known ? 'secondary' : 'outline'} onClick={() => togglePower(pow.nombre)}>
                      {known ? 'Adquirido' : '+ Añadir (1 CV)'}
                    </Button>
                  </div>
                  {pow.descripcionPdf && <p className="text-muted text-[11px]">{pow.descripcionPdf}</p>}
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(pow.efectos)
                      .slice(0, 6)
                      .map(([k, v]) => (
                        <Badge key={k} variant="neutral">{k}: {String(v).slice(0, 32)}</Badge>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
