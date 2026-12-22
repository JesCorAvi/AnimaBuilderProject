import { BarChart3 } from 'lucide-react';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import {
  Badge,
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

const PRIMARY_GROUPS: Array<{ title: string; keys: Array<{ key: string; label: string }> }> = [
  {
    title: 'Combate',
    keys: [
      { key: 'HA', label: 'Habilidad de Ataque' },
      { key: 'HP', label: 'Habilidad de Parada' },
      { key: 'HE', label: 'Habilidad de Esquiva' },
      { key: 'LlevarArmadura', label: 'Llevar Armadura' },
    ],
  },
  {
    title: 'Dominios del Ki',
    keys: [
      { key: 'CM', label: 'Conocimiento Marcial (CM)' },
      { key: 'KiAGI', label: 'Ki AGI' },
      { key: 'KiCON', label: 'Ki CON' },
      { key: 'KiDES', label: 'Ki DES' },
      { key: 'KiFUE', label: 'Ki FUE' },
      { key: 'KiPOD', label: 'Ki POD' },
      { key: 'KiVOL', label: 'Ki VOL' },
      { key: 'AcumAGI', label: 'Acumulación AGI' },
      { key: 'AcumCON', label: 'Acumulación CON' },
      { key: 'AcumDES', label: 'Acumulación DES' },
      { key: 'AcumFUE', label: 'Acumulación FUE' },
      { key: 'AcumPOD', label: 'Acumulación POD' },
      { key: 'AcumVOL', label: 'Acumulación VOL' },
    ],
  },
  {
    title: 'Sobrenatural (Magia y Convocación)',
    keys: [
      { key: 'Zeon', label: 'Zeón' },
      { key: 'ACT', label: 'ACT (Acúmulo)' },
      { key: 'MultReg', label: 'Múltiplo de Regeneración' },
      { key: 'ProyMag', label: 'Proyección Mágica' },
      { key: 'NivelMagia', label: 'Nivel de Magia' },
      { key: 'Convocar', label: 'Convocar' },
      { key: 'Controlar', label: 'Controlar' },
      { key: 'Atar', label: 'Atar' },
      { key: 'Desconvocar', label: 'Desconvocar' },
    ],
  },
  {
    title: 'Psíquica',
    keys: [
      { key: 'CV', label: 'CV (Convocación Mental)' },
      { key: 'ProyPsi', label: 'Proyección Psíquica' },
    ],
  },
];

export function DesarrolloView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { dev } = computed;
  const cats = dev.categorias;

  const setPrimaryPD = (key: string, catIdx: number, val: number) => {
    updateActive((s) => {
      const current = [...(s.pdPrimarias[key] ?? [0, 0, 0, 0, 0])];
      while (current.length < 5) current.push(0);
      current[catIdx] = Math.max(0, val);
      return { ...s, pdPrimarias: { ...s.pdPrimarias, [key]: current } };
    });
  };

  const setPrimaryEsp = (key: string, val: number) => {
    updateActive((s) => ({
      ...s,
      bonoEspPrimarias: { ...s.bonoEspPrimarias, [key]: val },
    }));
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Desarrollo y Puntos de Desarrollo (PDs)"
        subtitle="Hoja PDs — reparto multiclase por categoría, límites automáticos y alertas de equilibrio"
        actions={
          <Select
            className="w-52 h-8 text-xs"
            value={sheet.reglaLimitePrimarias}
            aria-label="Regla de límite de primarias"
            onChange={(e) =>
              updateActive((s) => ({
                ...s,
                reglaLimitePrimarias: e.target.value as CharacterSheet['reglaLimitePrimarias'],
              }))
            }
          >
            <option value="Ultimo">Límite: Última categoría</option>
            <option value="Combinado">Límite: Combinado</option>
            <option value="MasConveniente">Límite: Más conveniente</option>
            <option value="Individual">Límite: Individual</option>
          </Select>
        }
      />

      {/* Resumen de PD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted">PD Totales / Gastados</span>
              <span className="font-semibold tabular-nums">
                {dev.pdGastadosTotal} / {dev.pdTotales}
              </span>
            </div>
            <ProgressBar
              value={dev.pdGastadosTotal}
              max={dev.pdTotales}
              tone={dev.pdLibres < 0 ? 'danger' : 'primary'}
            />
            <div className="flex justify-between text-[11px] text-muted">
              <span>Libres: <strong className={dev.pdLibres < 0 ? 'text-danger' : 'text-success'}>{dev.pdLibres}</strong></span>
              <span>Secundarias: {dev.pdSecundarias} · Tablas: {dev.pdTablasYArtes}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted">Límite Combate (HA+HP+HE...)</span>
              <span className="font-semibold tabular-nums">
                {dev.pdPrimariasCombate + dev.pdTablasYArtes} / {dev.limites.combate}
              </span>
            </div>
            <ProgressBar
              value={dev.pdPrimariasCombate + dev.pdTablasYArtes}
              max={dev.limites.combate}
              tone={dev.pdPrimariasCombate + dev.pdTablasYArtes > dev.limites.combate ? 'danger' : 'warning'}
            />
            <div className="text-[11px] text-muted">
              Ataque + Defensa: {dev.pdAtaqueDefensa} / {dev.limites.ataqueDefensa}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted">Sobrenatural / Psíquica</span>
              <span className="font-semibold tabular-nums">
                M:{dev.pdPrimariasMagia}/{dev.limites.magia} · P:{dev.pdPrimariasPsi}/{dev.limites.psi}
              </span>
            </div>
            <ProgressBar value={dev.pdPrimariasMagia} max={dev.limites.magia} tone="magic" />
            <ProgressBar value={dev.pdPrimariasPsi} max={dev.limites.psi} tone="psychic" />
          </CardContent>
        </Card>
      </div>

      {/* Múltiplos de vida y tablas sobrenaturales */}
      <Card>
        <CardHeader>
          <CardTitle>Múltiplos de Vida y Tablas Sobrenaturales</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {cats.map((c, idx) => (
            <Field key={idx} label={`Múltiplos PV (${c.nombre})`}>
              <Input
                type="number"
                min={0}
                value={sheet.multiplosVidaComprados[idx] ?? 0}
                onChange={(e) =>
                  updateActive((s) => {
                    const arr = [...s.multiplosVidaComprados];
                    arr[idx] = Math.max(0, Number(e.target.value) || 0);
                    return { ...s, multiplosVidaComprados: arr };
                  })
                }
              />
            </Field>
          ))}
          <Field label="Tabla Sobrenatural 1">
            <Select
              value={sheet.tablaSobrenatural1}
              onChange={(e) => updateActive((s) => ({ ...s, tablaSobrenatural1: e.target.value }))}
            >
              <option value="">Ninguna</option>
              <option value="Proyección Mágica como ataque">Proyección Mágica como ataque</option>
              <option value="Proyección Mágica como defensa">Proyección Mágica como defensa</option>
            </Select>
          </Field>
          <Field label="Tabla Sobrenatural 2">
            <Select
              value={sheet.tablaSobrenatural2}
              onChange={(e) => updateActive((s) => ({ ...s, tablaSobrenatural2: e.target.value }))}
            >
              <option value="">Ninguna</option>
              <option value="Proyección Mágica como ataque">Proyección Mágica como ataque</option>
              <option value="Proyección Mágica como defensa">Proyección Mágica como defensa</option>
            </Select>
          </Field>
        </CardContent>
      </Card>

      {/* Tablas de primarias */}
      {PRIMARY_GROUPS.map((grp) => (
        <Card key={grp.title}>
          <CardHeader>
            <CardTitle>{grp.title}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="table-wrapper border-0 rounded-none" role="region" tabIndex={0} aria-label={`Tabla PD ${grp.title}`}>
              <table className="anima-table">
                <thead>
                  <tr>
                    <th>Habilidad</th>
                    {cats.map((c, idx) => (
                      <th key={idx}>
                        {c.nombre} <span className="font-normal opacity-75">Nv {c.nivel}</span>
                      </th>
                    ))}
                    <th>Compr.</th>
                    <th>Caract.</th>
                    <th>Cat.</th>
                    <th>Esp.</th>
                    <th>Total</th>
                    <th>Desgl.</th>
                  </tr>
                </thead>
                <tbody>
                  {grp.keys.map(({ key, label }) => {
                    const p = dev.primarias[key];
                    if (!p) return null;
                    return (
                      <tr key={key}>
                        <th scope="row" className="min-w-44">{label}</th>
                        {cats.map((_, idx) => (
                          <td key={idx}>
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                min={0}
                                step={5}
                                className="w-16 h-7 text-xs text-center"
                                value={p.pdPorCat[idx] ?? 0}
                                aria-label={`${label} PD categoría ${idx + 1}`}
                                onChange={(e) => setPrimaryPD(key, idx, Number(e.target.value) || 0)}
                              />
                              <span className="text-[10px] text-muted tabular-nums">/{p.costesPorCat[idx] ?? 0}</span>
                            </div>
                          </td>
                        ))}
                        <td className="tabular-nums text-muted">{p.comprado}</td>
                        <td className="tabular-nums text-muted">{p.bonoCarac >= 0 ? `+${p.bonoCarac}` : p.bonoCarac}</td>
                        <td className="tabular-nums text-muted">{p.bonoCat >= 0 ? `+${p.bonoCat}` : p.bonoCat}</td>
                        <td>
                          <Input
                            type="number"
                            className="w-14 h-7 text-xs text-center"
                            value={sheet.bonoEspPrimarias[key] ?? 0}
                            aria-label={`${label} bono especial`}
                            onChange={(e) => setPrimaryEsp(key, Number(e.target.value) || 0)}
                          />
                        </td>
                        <td className="font-bold text-primary tabular-nums">{p.total}</td>
                        <td>
                          <BreakdownTip title={label} breakdown={p.breakdown} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Desglose categorías */}
      {dev.pdMulticlase > 0 && (
        <div className="text-xs text-muted">
          Coste de cambio de categoría (multiclase): <Badge variant="warning">{dev.pdMulticlase} PD</Badge>
        </div>
      )}
    </div>
  );
}
