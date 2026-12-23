import * as React from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORIES_DATA } from '@/data';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import {
  SECONDARY_GROUP_ORDER,
  groupSecondarySkills,
  normalizeSecondaryGroup,
} from '@/ui/lib/secondaryGroups';
import { BreakdownTip } from '@/ui/primitives/BreakdownTip';
import { CollapsibleSection, SlideOverDrawer } from '@/ui/primitives/Layout';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Field,
  Input,
  ProgressBar,
  SectionTitle,
  Select,
  ToggleSwitch,
} from '@/ui/primitives/ui';

const COMBAT_KEYS = [
  { key: 'HA', label: 'Habilidad de Ataque' },
  { key: 'HP', label: 'Habilidad de Parada' },
  { key: 'HE', label: 'Habilidad de Esquiva' },
  { key: 'LlevarArmadura', label: 'Llevar Armadura' },
  { key: 'CM', label: 'Conocimiento Marcial (CM)' },
];

const KI_KEYS = [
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
];

const MAGIC_KEYS = [
  { key: 'Zeon', label: 'Zeón' },
  { key: 'ACT', label: 'ACT (Acúmulo)' },
  { key: 'MultReg', label: 'Múltiplo de Regeneración' },
  { key: 'ProyMag', label: 'Proyección Mágica' },
  { key: 'NivelMagia', label: 'Nivel de Magia' },
  { key: 'Convocar', label: 'Convocar' },
  { key: 'Controlar', label: 'Controlar' },
  { key: 'Atar', label: 'Atar' },
  { key: 'Desconvocar', label: 'Desconvocar' },
];

const PSI_KEYS = [
  { key: 'CV', label: 'CV (Convocación Psíquica)' },
  { key: 'ProyPsi', label: 'Proyección Psíquica' },
];

const ANCHORS = [
  { id: 'pds-desarrollo', label: 'Desarrollo' },
  { id: 'pds-combate', label: 'Combate' },
  { id: 'pds-secundarias', label: 'Habilidades Secundarias' },
  { id: 'pds-ki', label: 'Ki' },
  { id: 'pds-magia', label: 'Sobrenatural / Magia' },
  { id: 'pds-psiquica', label: 'Psíquica' },
];

function formatArchetype(a1: string, a2: string): string {
  const clean1 = (a1 || '').trim();
  const clean2 = (a2 || '').trim();
  if (!clean2 || clean2.toLowerCase() === 'sin' || clean2.toLowerCase() === 'ninguno') {
    return clean1 || 'Sin arquetipo';
  }
  return clean1 ? `${clean1} / ${clean2}` : clean2;
}

export function PDsUnifiedView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { dev, secondary } = computed;
  const cats = dev.categorias;

  // Secundarias state
  const [onlyTrained, setOnlyTrained] = React.useState(false);
  const [secQuery, setSecQuery] = React.useState('');
  const [secGroup, setSecGroup] = React.useState('Todas');

  // Slide-over drawers for special / advanced fields
  const [editingPrimary, setEditingPrimary] = React.useState<{ key: string; label: string } | null>(null);
  const [editingSecName, setEditingSecName] = React.useState<string | null>(null);

  const setPrimaryPD = (key: string, catIdx: number, val: number) => {
    updateActive((s) => {
      const current = [...(s.pdPrimarias[key] ?? [0, 0, 0, 0, 0])];
      while (current.length < 5) current.push(0);
      current[catIdx] = Math.max(0, val);
      return { ...s, pdPrimarias: { ...s.pdPrimarias, [key]: current } };
    });
  };

  const setSkillPD = (skillName: string, catIdx: number, val: number) => {
    updateActive((s) => {
      const current = [...(s.pdSecundarias[skillName] ?? [0, 0, 0, 0, 0])];
      while (current.length < 5) current.push(0);
      current[catIdx] = Math.max(0, val);
      return { ...s, pdSecundarias: { ...s.pdSecundarias, [skillName]: current } };
    });
  };

  const secGroups = React.useMemo(() => ['Todas', ...SECONDARY_GROUP_ORDER], []);

  const filteredSec = React.useMemo(() => {
    const q = secQuery.trim().toLowerCase();
    return secondary.skills.filter((sk) => {
      const hasAnyPD = sk.pdPorCat.some((v) => v > 0);
      const hasNatural = (sheet.bonoNatSecundarias[sk.nombre] ?? 0) > 0;
      const hasEsp = (sheet.bonoEspSecundarias[sk.nombre] ?? 0) !== 0;
      if (onlyTrained && !hasAnyPD && !hasNatural && !hasEsp && sk.bonoCat === 0) return false;
      const normGroup = normalizeSecondaryGroup(sk.grupo);
      if (secGroup !== 'Todas' && normGroup !== secGroup) return false;
      if (!q) return true;
      return `${sk.nombre} ${normGroup} ${sk.especialidad} ${sk.caracteristica}`.toLowerCase().includes(q);
    });
  }, [secondary.skills, onlyTrained, secQuery, secGroup, sheet.bonoNatSecundarias, sheet.bonoEspSecundarias]);

  const groupedFilteredSec = React.useMemo(
    () => groupSecondarySkills(filteredSec),
    [filteredSec],
  );

  const trainedCount = React.useMemo(
    () =>
      secondary.skills.filter(
        (sk) =>
          sk.pdPorCat.some((v) => v > 0) ||
          (sheet.bonoNatSecundarias[sk.nombre] ?? 0) > 0 ||
          (sheet.bonoEspSecundarias[sk.nombre] ?? 0) !== 0 ||
          sk.bonoCat !== 0,
      ).length,
    [secondary.skills, sheet.bonoNatSecundarias, sheet.bonoEspSecundarias],
  );

  const renderPrimaryTable = (rows: Array<{ key: string; label: string }>, ariaLabel: string) => (
    <div className="table-wrapper" role="region" tabIndex={0} aria-label={ariaLabel}>
      <table className="anima-table">
        <thead>
          <tr>
            <th>Habilidad</th>
            {cats.map((c, idx) => (
              <th key={idx} className="text-center w-28">
                {c.nombre} <span className="font-normal opacity-70">Nv {c.nivel}</span>
              </th>
            ))}
            <th className="text-right hidden sm:table-cell w-20">Base</th>
            <th className="text-right hidden md:table-cell w-20">Car.</th>
            <th className="text-right hidden md:table-cell w-20">Cat.</th>
            <th className="text-right w-20">Total</th>
            <th className="w-20 text-right">Detalle</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, label }) => {
            const p = dev.primarias[key];
            if (!p) return null;
            return (
              <tr key={key}>
                <th scope="row" className="min-w-44">
                  <div className="font-medium text-foreground">{label}</div>
                  {p.bonoEsp !== 0 && (
                    <span className="text-[11px] text-primary">
                      Esp. {p.bonoEsp > 0 ? `+${p.bonoEsp}` : p.bonoEsp}
                    </span>
                  )}
                </th>
                {cats.map((_, idx) => (
                  <td key={idx} className="text-center">
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        step={5}
                        className="inline-num-input w-16 text-sm"
                        value={p.pdPorCat[idx] ?? 0}
                        aria-label={`${label} PD categoría ${idx + 1}`}
                        onChange={(e) => setPrimaryPD(key, idx, Number(e.target.value) || 0)}
                      />
                      <span className="text-[11px] text-muted tabular-nums">/{p.costesPorCat[idx] ?? 0}</span>
                    </div>
                  </td>
                ))}
                <td className="text-right text-xs text-muted tabular-nums hidden sm:table-cell">
                  {p.comprado}
                </td>
                <td className="text-right text-xs text-muted tabular-nums hidden md:table-cell">
                  {p.bonoCarac >= 0 ? `+${p.bonoCarac}` : p.bonoCarac}
                </td>
                <td className="text-right text-xs text-muted tabular-nums hidden md:table-cell">
                  {p.bonoCat >= 0 ? `+${p.bonoCat}` : p.bonoCat}
                </td>
                <td className="text-right font-bold text-base text-primary tabular-nums">{p.total}</td>
                <td className="text-right">
                  <div className="inline-flex items-center gap-0.5">
                    <BreakdownTip title={label} breakdown={p.breakdown} />
                    <button
                      type="button"
                      aria-label={`Editar especial de ${label}`}
                      onClick={() => setEditingPrimary({ key, label })}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const editingSecSkill = editingSecName
    ? secondary.skills.find((s) => s.nombre === editingSecName) ?? null
    : null;

  return (
    <div className="space-y-5">
      <SectionTitle
        title="PDs"
        subtitle="Hoja unificada de reparto de Puntos de Desarrollo: Combate y Habilidades Secundarias juntas, tal como en el Excel"
      />

      {/* Barra fija de anclas rápidas + límites visuales */}
      <div className="sticky top-14 z-20 -mx-1 px-1 py-2.5 bg-background/95 backdrop-blur border-b border-border/80 space-y-2.5">
        <nav aria-label="Anclas de PDs" className="flex items-center gap-1.5 overflow-x-auto">
          {ANCHORS.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              className="px-3 py-1 rounded-full bg-surface border border-border text-xs font-medium text-muted hover:text-primary hover:border-primary/40 whitespace-nowrap shrink-0 transition-colors"
            >
              {a.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:grid grid-cols-4 gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">PDs Totales</span>
              <span className={`font-semibold tabular-nums ${dev.pdLibres < 0 ? 'text-danger' : 'text-foreground'}`}>
                {dev.pdGastadosTotal} / {dev.pdTotales}
              </span>
            </div>
            <ProgressBar
              value={dev.pdGastadosTotal}
              max={dev.pdTotales}
              tone={dev.pdLibres < 0 ? 'danger' : 'primary'}
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Lím. Combate</span>
              <span
                className={`font-semibold tabular-nums ${
                  dev.pdPrimariasCombate + dev.pdTablasYArtes > dev.limites.combate ? 'text-danger' : 'text-foreground'
                }`}
              >
                {dev.pdPrimariasCombate + dev.pdTablasYArtes} / {dev.limites.combate}
              </span>
            </div>
            <ProgressBar
              value={dev.pdPrimariasCombate + dev.pdTablasYArtes}
              max={dev.limites.combate}
              tone={dev.pdPrimariasCombate + dev.pdTablasYArtes > dev.limites.combate ? 'danger' : 'warning'}
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Lím. Sobrenatural</span>
              <span
                className={`font-semibold tabular-nums ${
                  dev.pdPrimariasMagia > dev.limites.magia ? 'text-danger' : 'text-foreground'
                }`}
              >
                {dev.pdPrimariasMagia} / {dev.limites.magia}
              </span>
            </div>
            <ProgressBar
              value={dev.pdPrimariasMagia}
              max={dev.limites.magia}
              tone={dev.pdPrimariasMagia > dev.limites.magia ? 'danger' : 'magic'}
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Lím. Psíquica</span>
              <span
                className={`font-semibold tabular-nums ${
                  dev.pdPrimariasPsi > dev.limites.psi ? 'text-danger' : 'text-foreground'
                }`}
              >
                {dev.pdPrimariasPsi} / {dev.limites.psi}
              </span>
            </div>
            <ProgressBar
              value={dev.pdPrimariasPsi}
              max={dev.limites.psi}
              tone={dev.pdPrimariasPsi > dev.limites.psi ? 'danger' : 'psychic'}
            />
          </div>
        </div>
      </div>

      {/* 1. Desarrollo / Niveles / Categorías */}
      <CollapsibleSection
        id="pds-desarrollo"
        title="Desarrollo y Niveles (Categorías 1–5)"
        subtitle={`Nivel total ${dev.nivelTotal} · Cambio de categoría: ${dev.pdMulticlase} PD · Múltiplos PV: ${dev.pdMultiplosVida} PD`}
        badge={<Badge variant={dev.pdLibres < 0 ? 'danger' : 'success'}>{dev.pdLibres} PD libres</Badge>}
        rightSlot={
          <Button
            size="sm"
            variant="outline"
            disabled={sheet.categorias.length >= 5}
            onClick={() =>
              updateActive((s) => ({
                ...s,
                categorias: [...s.categorias, { nombre: 'Guerrero', nivel: 1 }],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir categoría
          </Button>
        }
      >
        <div className="p-5 space-y-4">
          <div className="divide-y divide-border">
            {sheet.categorias.map((cat, idx) => (
              <div key={idx} className="py-2.5 flex flex-wrap items-center gap-3 first:pt-0 last:pb-0">
                <Badge variant={idx === 0 ? 'primary' : 'neutral'}>Cat. {idx + 1}</Badge>
                <Select
                  value={cat.nombre}
                  className="flex-1 min-w-44 max-w-xs"
                  onChange={(e) =>
                    updateActive((s) => {
                      const next = [...s.categorias];
                      next[idx] = { ...next[idx], nombre: e.target.value };
                      return { ...s, categorias: next };
                    })
                  }
                >
                  {CATEGORIES_DATA.categorias.map((c) => (
                    <option key={c.nombre} value={c.nombre}>
                      {c.nombre} ({formatArchetype(c.arquetipo1, c.arquetipo2)})
                    </option>
                  ))}
                </Select>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <span>Nivel</span>
                  <Input
                    type="number"
                    min={0}
                    max={25}
                    className="w-16 h-8 text-center"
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
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <span>Múlt. PV</span>
                  <Input
                    type="number"
                    min={0}
                    className="w-16 h-8 text-center"
                    value={sheet.multiplosVidaComprados[idx] ?? 0}
                    onChange={(e) =>
                      updateActive((s) => {
                        const arr = [...s.multiplosVidaComprados];
                        arr[idx] = Math.max(0, Number(e.target.value) || 0);
                        return { ...s, multiplosVidaComprados: arr };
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border">
            <Field label="Regla límite primarias">
              <Select
                value={sheet.reglaLimitePrimarias}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    reglaLimitePrimarias: e.target.value as CharacterSheet['reglaLimitePrimarias'],
                  }))
                }
              >
                <option value="Ultimo">Última categoría</option>
                <option value="Combinado">Combinado</option>
                <option value="MasConveniente">Más conveniente</option>
                <option value="Individual">Individual</option>
              </Select>
            </Field>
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
          </div>
        </div>
      </CollapsibleSection>

      {/* 2. Combate (HA, HP, HE, Llevar Armadura, CM) */}
      {(() => {
        const haComprado = dev.primarias.HA.comprado;
        const hdComprado = Math.max(dev.primarias.HP.comprado, dev.primarias.HE.comprado);
        const imbalanced = Math.abs(haComprado - hdComprado) > 50;
        const combatOver = dev.pdPrimariasCombate + dev.pdTablasYArtes > dev.limites.combate;
        return (
          <CollapsibleSection
            id="pds-combate"
            title="Combate"
            subtitle={`Ataque + Defensa: ${dev.pdAtaqueDefensa} / ${dev.limites.ataqueDefensa} PD · |HA−HD| = ${Math.abs(haComprado - hdComprado)} (máx 50) · Tablas y Artes: ${dev.pdTablasYArtes} PD`}
            badge={
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={combatOver ? 'danger' : 'neutral'}>
                  {dev.pdPrimariasCombate + dev.pdTablasYArtes} PD
                </Badge>
                {imbalanced && <Badge variant="danger">|HA−HD| &gt; 50</Badge>}
              </div>
            }
            className={combatOver || imbalanced ? 'border-danger/60' : undefined}
          >
            {renderPrimaryTable(COMBAT_KEYS, 'Primarias de combate')}
          </CollapsibleSection>
        );
      })()}

      {/* 3. HABILIDADES SECUNDARIAS DIRECTAMENTE DEBAJO DE COMBATE */}
      <CollapsibleSection
        id="pds-secundarias"
        title="Habilidades Secundarias"
        subtitle="51 oficiales + 5 personalizadas — mostradas directamente bajo Combate como en Ficha Anima v8.7.0.xlsm"
        badge={
          <Badge variant="primary">
            {secondary.pdGastadosTotal} PD · {trainedCount} activas
          </Badge>
        }
        rightSlot={
          <ToggleSwitch
            label="Solo entrenadas"
            checked={onlyTrained}
            onChange={setOnlyTrained}
          />
        }
      >
        <div className="px-5 py-3 border-b border-border bg-surface-elevated/40 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-52 max-w-sm">
            <Search
              className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={secQuery}
              onChange={(e) => setSecQuery(e.target.value)}
              placeholder="Buscar habilidad secundaria o especialidad..."
              className="pl-9 h-8 text-xs"
            />
          </div>
          <Select className="w-40 h-8 text-xs" value={secGroup} onChange={(e) => setSecGroup(e.target.value)}>
            {secGroups.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </Select>
          <span className="text-xs text-muted ml-auto tabular-nums">
            Bonos Nat.: <strong>{Object.values(sheet.bonoNatSecundarias).reduce((a, b) => a + b, 0)}</strong> · Hab. Nat.:{' '}
            <strong>{Object.values(sheet.habNatSecundarias).reduce((a, b) => a + b, 0)}</strong> · Novel:{' '}
            <strong>{Object.values(sheet.bonoNovelSecundarias).reduce((a, b) => a + b, 0)}</strong> ·{' '}
            {filteredSec.length}/{secondary.skills.length}
          </span>
        </div>

        <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de habilidades secundarias">
          <table className="anima-table">
            <thead>
              <tr>
                <th>Habilidad</th>
                <th>Grupo</th>
                {cats.map((c, idx) => (
                  <th key={idx} className="text-center">
                    PD {c.nombre}
                  </th>
                ))}
                <th className="text-center hidden xl:table-cell">Nat.</th>
                <th className="text-center hidden xl:table-cell">Hab.</th>
                <th className="text-center hidden xl:table-cell">Nov.</th>
                <th className="text-right">Pen. Eq.</th>
                <th className="text-right">Total</th>
                <th className="w-20 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {groupedFilteredSec.length === 0 ? (
                <tr>
                  <td colSpan={cats.length + 8} className="text-center py-8 text-sm text-muted">
                    Ninguna habilidad secundaria coincide con el filtro.{' '}
                    {onlyTrained && (
                      <button
                        type="button"
                        onClick={() => setOnlyTrained(false)}
                        className="text-primary underline cursor-pointer ml-1"
                      >
                        Mostrar todas
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                groupedFilteredSec.map(({ group, items }) => (
                  <React.Fragment key={group}>
                    <tr className="bg-surface-elevated/85">
                      <th
                        colSpan={cats.length + 8}
                        scope="colgroup"
                        className="py-2 px-4 text-[11px] font-bold uppercase tracking-wider text-primary border-y border-border"
                      >
                        {group} <span className="font-normal text-muted ml-1.5">({items.length})</span>
                      </th>
                    </tr>
                    {items.map((sk) => {
                      const customIdx = sk.orden - 52;
                      const realKey =
                        Object.keys(sheet.pdSecundarias).find((k) => k === sk.nombre) ?? sk.nombre;
                      return (
                        <tr key={`${sk.orden}-${sk.nombre}`}>
                          <th scope="row" className="min-w-44">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">
                                {sk.oficial ? sk.nombre : sheet.nombresSecundariasExtra[customIdx] || sk.nombre}
                              </span>
                              <span className="text-[10px] font-mono text-muted">{sk.caracteristica}</span>
                            </div>
                            {sk.especialidad && (
                              <div className="text-[11px] text-muted">{sk.especialidad}</div>
                            )}
                          </th>
                          <td className="text-xs text-muted whitespace-nowrap">{normalizeSecondaryGroup(sk.grupo)}</td>
                          {cats.map((_, idx) => (
                            <td key={idx} className="text-center">
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  min={0}
                                  step={5}
                                  className="inline-num-input w-14 text-sm"
                                  value={sk.pdPorCat[idx] ?? 0}
                                  aria-label={`${sk.nombre} PD categoría ${idx + 1}`}
                                  onChange={(e) => setSkillPD(realKey, idx, Number(e.target.value) || 0)}
                                />
                                <span className="text-[11px] text-muted tabular-nums">/{sk.costesPorCat[idx] ?? 2}</span>
                              </div>
                            </td>
                          ))}
                          <td className="text-center text-xs tabular-nums text-muted hidden xl:table-cell">
                            {sheet.bonoNatSecundarias[sk.nombre] || '—'}
                          </td>
                          <td className="text-center text-xs tabular-nums text-muted hidden xl:table-cell">
                            {sheet.habNatSecundarias[sk.nombre] || '—'}
                          </td>
                          <td className="text-center text-xs tabular-nums text-muted hidden xl:table-cell">
                            {sheet.bonoNovelSecundarias[sk.nombre] || '—'}
                          </td>
                          <td className="text-right text-xs tabular-nums text-warning">
                            {sk.penalizadorEquipo !== 0 ? sk.penalizadorEquipo : '—'}
                          </td>
                          <td className="text-right font-bold text-base text-primary tabular-nums">
                            {sk.total}
                          </td>
                          <td className="text-right">
                            <div className="inline-flex items-center gap-0.5">
                              <BreakdownTip title={sk.nombre} breakdown={sk.breakdown} />
                              <button
                                type="button"
                                aria-label={`Editar opciones de ${sk.nombre}`}
                                onClick={() => setEditingSecName(sk.nombre)}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CollapsibleSection>

      {/* 4. Ki y Acumulaciones */}
      <CollapsibleSection
        id="pds-ki"
        title="Ki y Acumulaciones"
        subtitle="Inversión de PDs en puntos de Ki y acumulaciones por característica"
        defaultOpen={computed.ki.kiTotal > 0 || computed.ki.acumTotal > 0}
        badge={<Badge variant="ki">Ki {computed.ki.kiTotal} · Acum {computed.ki.acumTotal}</Badge>}
      >
        {renderPrimaryTable(KI_KEYS, 'Primarias de Ki')}
      </CollapsibleSection>

      {/* 5. Sobrenatural / Magia y Convocación */}
      <CollapsibleSection
        id="pds-magia"
        title="Sobrenatural / Magia y Convocación"
        subtitle={`Zeón, ACT, Nivel de Magia y esferas de convocación (${dev.pdPrimariasMagia} / ${dev.limites.magia} PD)`}
        defaultOpen={dev.pdPrimariasMagia > 0 || computed.magic.zeonMax > 75}
        badge={<Badge variant="magic">{dev.pdPrimariasMagia} PD</Badge>}
      >
        {renderPrimaryTable(MAGIC_KEYS, 'Primarias mágicas')}
      </CollapsibleSection>

      {/* 6. Psíquica */}
      <CollapsibleSection
        id="pds-psiquica"
        title="Psíquica"
        subtitle={`CV y Proyección Psíquica (${dev.pdPrimariasPsi} / ${dev.limites.psi} PD)`}
        defaultOpen={dev.pdPrimariasPsi > 0 || computed.psychic.cvFinal > 0}
        badge={<Badge variant="psychic">{dev.pdPrimariasPsi} PD</Badge>}
      >
        {renderPrimaryTable(PSI_KEYS, 'Primarias psíquicas')}
      </CollapsibleSection>

      {/* DRAWER: Bono especial de primaria */}
      <SlideOverDrawer
        open={editingPrimary !== null}
        onClose={() => setEditingPrimary(null)}
        title={editingPrimary?.label ?? ''}
        subtitle="Bono especial manual y desglose exacto"
      >
        {editingPrimary && dev.primarias[editingPrimary.key] && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">Total actual</div>
                  <div className="text-3xl font-bold tabular-nums text-primary">
                    {dev.primarias[editingPrimary.key].total}
                  </div>
                </div>
                <BreakdownTip
                  title={editingPrimary.label}
                  breakdown={dev.primarias[editingPrimary.key].breakdown}
                />
              </CardContent>
            </Card>
            <Field label="Bono especial manual (PDs!Z)">
              <Input
                type="number"
                value={sheet.bonoEspPrimarias[editingPrimary.key] ?? 0}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonoEspPrimarias: {
                      ...s.bonoEspPrimarias,
                      [editingPrimary.key]: Number(e.target.value) || 0,
                    },
                  }))
                }
              />
            </Field>
          </div>
        )}
      </SlideOverDrawer>

      {/* DRAWER: Detalles avanzados de Habilidad Secundaria */}
      <SlideOverDrawer
        open={editingSecSkill !== null}
        onClose={() => setEditingSecName(null)}
        title={editingSecSkill?.nombre ?? ''}
        subtitle="Especialidad, bono natural por nivel y bono especial"
      >
        {editingSecSkill && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">Total final</div>
                  <div className="text-3xl font-bold tabular-nums text-primary">
                    {editingSecSkill.total}
                  </div>
                </div>
                <BreakdownTip title={editingSecSkill.nombre} breakdown={editingSecSkill.breakdown} />
              </CardContent>
            </Card>
            {!editingSecSkill.oficial && (
              <Field label="Nombre personalizado">
                <Input
                  value={sheet.nombresSecundariasExtra[editingSecSkill.orden - 52] ?? editingSecSkill.nombre}
                  onChange={(e) =>
                    updateActive((s) => {
                      const arr = [...s.nombresSecundariasExtra];
                      arr[editingSecSkill.orden - 52] = e.target.value;
                      return { ...s, nombresSecundariasExtra: arr };
                    })
                  }
                />
              </Field>
            )}
            <Field label="Especialidad">
              <Input
                value={sheet.especialidadesSecundarias[editingSecSkill.nombre] ?? ''}
                placeholder="Ej. Espadas, Bosques, Nobles..."
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    especialidadesSecundarias: {
                      ...s.especialidadesSecundarias,
                      [editingSecSkill.nombre]: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Bono natural por nivel (PDs!W)"
              hint={`Máx. ${Math.max(1, dev.nivelTotal)} por habilidad`}
            >
              <Input
                type="number"
                min={0}
                max={20}
                value={sheet.bonoNatSecundarias[editingSecSkill.nombre] ?? 0}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonoNatSecundarias: {
                      ...s.bonoNatSecundarias,
                      [editingSecSkill.nombre]: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Habilidades Naturales (+10 cada una, PDs!X)"
              hint={`Tope global: ${Math.max(5, dev.nivelTotal * 5)} PD`}
            >
              <Input
                type="number"
                min={0}
                max={20}
                value={sheet.habNatSecundarias[editingSecSkill.nombre] ?? 0}
                aria-label={`Habilidades naturales de ${editingSecSkill.nombre}`}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    habNatSecundarias: {
                      ...s.habNatSecundarias,
                      [editingSecSkill.nombre]: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Bonos de Novel (+10 cada uno, PDs!Y)"
              hint="Según nivel en Novel"
            >
              <Input
                type="number"
                min={0}
                max={20}
                value={sheet.bonoNovelSecundarias[editingSecSkill.nombre] ?? 0}
                aria-label={`Bonos de Novel de ${editingSecSkill.nombre}`}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonoNovelSecundarias: {
                      ...s.bonoNovelSecundarias,
                      [editingSecSkill.nombre]: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
            <Field label="Bono especial manual (PDs!Z)">
              <Input
                type="number"
                value={sheet.bonoEspSecundarias[editingSecSkill.nombre] ?? 0}
                onChange={(e) =>
                  updateActive((s) => ({
                    ...s,
                    bonoEspSecundarias: {
                      ...s.bonoEspSecundarias,
                      [editingSecSkill.nombre]: Number(e.target.value) || 0,
                    },
                  }))
                }
              />
            </Field>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}
