import * as React from 'react';
import { BookOpenCheck, Search } from 'lucide-react';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { Badge, Card, CardContent, Input, SectionTitle, Select } from '@/ui/primitives/ui';

export function SecundariasView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const [query, setQuery] = React.useState('');
  const [groupFilter, setGroupFilter] = React.useState('Todas');

  const groups = React.useMemo(() => {
    const set = new Set<string>(computed.secondary.skills.map((s) => s.grupo || 'Extra'));
    return ['Todas', ...Array.from(set)];
  }, [computed.secondary.skills]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return computed.secondary.skills.filter((sk) => {
      if (groupFilter !== 'Todas' && (sk.grupo || 'Extra') !== groupFilter) return false;
      if (!q) return true;
      return `${sk.nombre} ${sk.grupo} ${sk.especialidad} ${sk.caracteristica}`.toLowerCase().includes(q);
    });
  }, [computed.secondary.skills, query, groupFilter]);

  const cats = computed.dev.categorias;

  const setSkillPD = (skillName: string, catIdx: number, val: number) => {
    updateActive((s) => {
      const current = [...(s.pdSecundarias[skillName] ?? [0, 0, 0, 0, 0])];
      while (current.length < 5) current.push(0);
      current[catIdx] = Math.max(0, val);
      return { ...s, pdSecundarias: { ...s.pdSecundarias, [skillName]: current } };
    });
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<BookOpenCheck className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Habilidades Secundarias"
        subtitle="51 oficiales + 5 personalizadas — PDs!AA (sin armadura) y Principal!Q (con penalizador de equipo/yelmo)"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="primary">PD Secundarias: {computed.secondary.pdGastadosTotal}</Badge>
            <Badge variant="neutral">Bonos naturales: {computed.secondary.bonosNaturalesUsados}</Badge>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52 max-w-sm">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar habilidad o especialidad..."
            className="pl-9"
          />
        </div>
        <Select className="w-44" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
          {groups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="table-wrapper border-0 rounded-none max-h-[68vh]" role="region" tabIndex={0} aria-label="Tabla de habilidades secundarias">
            <table className="anima-table">
              <thead>
                <tr>
                  <th>Habilidad</th>
                  <th>Grupo</th>
                  <th>Car.</th>
                  <th>Especialidad</th>
                  {cats.map((c, idx) => (
                    <th key={idx}>PD {c.nombre}</th>
                  ))}
                  <th>B. Nat.</th>
                  <th>Esp.</th>
                  <th>Pen. Eq.</th>
                  <th>Final</th>
                  <th>Desgl.</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sk) => {
                  const keyName = sk.oficial ? sk.nombre : `#${sk.orden - 51}`;
                  const realKey = Object.keys(sheet.pdSecundarias).find((k) => k === sk.nombre) ?? sk.nombre;
                  const customIdx = sk.orden - 52;
                  return (
                    <tr key={`${sk.orden}-${sk.nombre}`}>
                      <th scope="row" className="min-w-36">
                        {sk.oficial ? (
                          <span>{sk.nombre}</span>
                        ) : (
                          <Input
                            className="h-7 text-xs w-32"
                            value={sheet.nombresSecundariasExtra[customIdx] ?? sk.nombre}
                            onChange={(e) =>
                              updateActive((s) => {
                                const arr = [...s.nombresSecundariasExtra];
                                arr[customIdx] = e.target.value;
                                return { ...s, nombresSecundariasExtra: arr };
                              })
                            }
                          />
                        )}
                      </th>
                      <td className="text-[11px] text-muted whitespace-nowrap">{sk.grupo || 'Extra'}</td>
                      <td className="font-mono text-[11px] text-muted">{sk.caracteristica}</td>
                      <td>
                        <Input
                          className="h-7 text-xs w-28"
                          value={sheet.especialidadesSecundarias[sk.nombre] ?? ''}
                          placeholder="—"
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              especialidadesSecundarias: {
                                ...s.especialidadesSecundarias,
                                [sk.nombre]: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      {cats.map((_, idx) => (
                        <td key={idx}>
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              min={0}
                              step={5}
                              className="w-14 h-7 text-xs text-center"
                              value={sk.pdPorCat[idx] ?? 0}
                              aria-label={`${keyName} PD categoría ${idx + 1}`}
                              onChange={(e) => setSkillPD(realKey, idx, Number(e.target.value) || 0)}
                            />
                            <span className="text-[10px] text-muted">/{sk.costesPorCat[idx] ?? 2}</span>
                          </div>
                        </td>
                      ))}
                      <td>
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          className="w-12 h-7 text-xs text-center"
                          value={sheet.bonoNatSecundarias[sk.nombre] ?? 0}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              bonoNatSecundarias: {
                                ...s.bonoNatSecundarias,
                                [sk.nombre]: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <Input
                          type="number"
                          className="w-12 h-7 text-xs text-center"
                          value={sheet.bonoEspSecundarias[sk.nombre] ?? 0}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              bonoEspSecundarias: {
                                ...s.bonoEspSecundarias,
                                [sk.nombre]: Number(e.target.value) || 0,
                              },
                            }))
                          }
                        />
                      </td>
                      <td className="tabular-nums text-xs text-warning text-center">
                        {sk.penalizadorEquipo !== 0 ? sk.penalizadorEquipo : '—'}
                      </td>
                      <td className="font-bold tabular-nums text-primary text-center">
                        {sk.total}
                      </td>
                      <td>
                        <BreakdownTip title={sk.nombre} breakdown={sk.breakdown} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
