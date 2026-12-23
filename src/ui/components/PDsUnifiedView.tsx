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

type PrimaryRow = { key: string; label: string };
type PrimaryGroup = { subTitle: string; rows: PrimaryRow[] };

// Orden y nombres exactos de `Ficha Anima v8.7.0.xlsm` → hoja `PDs` (filas 24–42)
const COMBAT_GROUPS: PrimaryGroup[] = [
  {
    subTitle: 'Base',
    rows: [
      { key: 'HA', label: 'H. Ataque' },
      { key: 'HP', label: 'H. Parada' },
      { key: 'HE', label: 'H. Esquiva' },
      { key: 'LlevarArmadura', label: 'Llevar Armadura' },
    ],
  },
  {
    subTitle: 'Puntos de KI',
    rows: [
      { key: 'KiAGI', label: 'AGI' },
      { key: 'KiCON', label: 'CON' },
      { key: 'KiDES', label: 'DES' },
      { key: 'KiFUE', label: 'FUE' },
      { key: 'KiPOD', label: 'POD' },
      { key: 'KiVOL', label: 'VOL' },
    ],
  },
  {
    subTitle: 'Acumulación de KI',
    rows: [
      { key: 'AcumAGI', label: 'AGI' },
      { key: 'AcumCON', label: 'CON' },
      { key: 'AcumDES', label: 'DES' },
      { key: 'AcumFUE', label: 'FUE' },
      { key: 'AcumPOD', label: 'POD' },
      { key: 'AcumVOL', label: 'VOL' },
    ],
  },
  {
    subTitle: 'CM',
    rows: [{ key: 'CM', label: 'Conocimiento Marcial' }],
  },
];

// Orden y nombres exactos de `PDs` (filas 92–101)
const MAGIC_GROUPS: PrimaryGroup[] = [
  {
    subTitle: 'Base',
    rows: [
      { key: 'Zeon', label: 'Zeón' },
      { key: 'ACT', label: 'ACT' },
      { key: 'MultReg', label: 'Múltiplo de regeneración' },
      { key: 'ProyMag', label: 'Proyección Mágica' },
      { key: 'NivelMagia', label: 'Nivel de Magia' },
    ],
  },
  {
    subTitle: 'Conv.',
    rows: [
      { key: 'Convocar', label: 'Convocar' },
      { key: 'Controlar', label: 'Controlar' },
      { key: 'Atar', label: 'Atar' },
      { key: 'Desconvocar', label: 'Desconvocar' },
    ],
  },
];

// Orden y nombres exactos de `PDs` (filas 110–112)
const PSI_GROUPS: PrimaryGroup[] = [
  {
    subTitle: 'Base',
    rows: [
      { key: 'CV', label: 'CV' },
      { key: 'ProyPsi', label: 'Proyección psíquica' },
    ],
  },
];

const ANCHORS = [
  { id: 'pds-desarrollo', label: 'Categorías' },
  { id: 'pds-combate', label: 'Habilidades de Combate' },
  { id: 'pds-magia', label: 'Místicas' },
  { id: 'pds-psiquica', label: 'Psíquicas' },
  { id: 'pds-secundarias', label: 'Habilidades Secundarias' },
  { id: 'pds-multiplos-vida', label: 'Múltiplos de Vida' },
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
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const { dev, secondary } = computed;
  const cats = dev.categorias;

  // Secundarias state
  const [onlyTrained, setOnlyTrained] = React.useState(false);
  const [secQuery, setSecQuery] = React.useState('');
  const [secGroup, setSecGroup] = React.useState('Todas');

  // Slide-over drawers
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

  const deferredSecQuery = React.useDeferredValue(secQuery);
  const filteredSec = React.useMemo(() => {
    const q = deferredSecQuery.trim().toLowerCase();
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
  }, [secondary.skills, onlyTrained, deferredSecQuery, secGroup, sheet.bonoNatSecundarias, sheet.bonoEspSecundarias]);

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

  const renderGroupedPrimaryTable = (groups: PrimaryGroup[], ariaLabel: string) => (
    <div className="table-wrapper" role="region" tabIndex={0} aria-label={ariaLabel}>
      <table className="anima-table text-xs">
        <thead>
          <tr>
            <th className="w-28">Tipo</th>
            <th>Habilidad</th>
            {cats.map((c, idx) => (
              <th key={idx} className="text-center w-28">
                {c.nombre} <span className="font-normal opacity-70">Nv {c.nivel}</span>
              </th>
            ))}
            <th className="text-right hidden sm:table-cell w-16">Base</th>
            <th className="text-right hidden md:table-cell w-16">Car.</th>
            <th className="text-right hidden md:table-cell w-16">Cat.</th>
            <th className="text-right w-16">Total</th>
            <th className="w-16 text-right">Det.</th>
          </tr>
        </thead>
        <tbody>
          {groups.map(({ subTitle, rows }) => (
            <React.Fragment key={subTitle}>
              <tr className="bg-surface-elevated/80">
                <th
                  colSpan={cats.length + 7}
                  scope="colgroup"
                  className="py-1.5 px-3 text-[10.5px] font-bold uppercase tracking-wider text-primary border-y border-border"
                >
                  {subTitle}
                </th>
              </tr>
              {rows.map(({ key, label }) => {
                const p = dev.primarias[key];
                if (!p) return null;
                return (
                  <tr key={key}>
                    <td className="text-[11px] text-muted whitespace-nowrap">{subTitle}</td>
                    <th scope="row" className="min-w-40">
                      <div className="font-medium text-foreground">{label}</div>
                      {p.bonoEsp !== 0 && (
                        <span className="text-[10.5px] text-primary">
                          Esp. {p.bonoEsp > 0 ? `+${p.bonoEsp}` : p.bonoEsp}
                        </span>
                      )}
                    </th>
                    {cats.map((_, idx) => (
                      <td key={idx} className="text-center">
                        <div className="inline-flex items-center justify-center gap-0.5">
                          <input
                            type="number"
                            min={0}
                            step={5}
                            className="inline-num-input w-12 text-right text-xs"
                            value={p.pdPorCat[idx] ?? 0}
                            aria-label={`${label} PD categoría ${idx + 1}`}
                            onChange={(e) => setPrimaryPD(key, idx, Number(e.target.value) || 0)}
                          />
                          <span className="text-[10.5px] text-muted tabular-nums">/{p.costesPorCat[idx] ?? 0}</span>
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
                    <td className="text-right font-bold text-sm text-primary tabular-nums">{p.total}</td>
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
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );

  const editingSecSkill = editingSecName
    ? secondary.skills.find((s) => s.nombre === editingSecName) ?? null
    : null;

  const combatTotal = dev.pdPrimariasCombate + dev.pdTablasYArtes;
  const combatOver = combatTotal > dev.limites.combate;
  const haComprado = dev.primarias.HA.comprado;
  const hdComprado = Math.max(dev.primarias.HP.comprado, dev.primarias.HE.comprado);
  const imbalanced = Math.abs(haComprado - hdComprado) > 50;
  const magiaOver = dev.pdPrimariasMagia > dev.limites.magia;
  const psiOver = dev.pdPrimariasPsi > dev.limites.psi;

  const totalBonosNat = Object.values(sheet.bonoNatSecundarias).reduce((a, b) => a + b, 0);
  const totalHabNat = Object.values(sheet.habNatSecundarias).reduce((a, b) => a + b, 0);
  const totalBonosNovel = Object.values(sheet.bonoNovelSecundarias).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <SectionTitle
        title="PDs"
        subtitle="Orden exacto de la hoja PDs de Ficha Anima v8.7.0.xlsm — Habilidades Primarias (Combate/Ki, Místicas, Psíquicas) y, al final, Habilidades Secundarias con Múltiplos de Vida"
      />

      {/* Barra fija de anclas rápidas + límites visuales */}
      <div className="sticky top-14 z-20 -mx-1 px-1 py-2.5 bg-background border-b border-border space-y-2.5">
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
            <ProgressBar value={dev.pdGastadosTotal} max={dev.pdTotales} tone={dev.pdLibres < 0 ? 'danger' : 'primary'} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Límite Combate</span>
              <span className={`font-semibold tabular-nums ${combatOver ? 'text-danger' : 'text-foreground'}`}>
                {combatTotal} / {dev.limites.combate}
              </span>
            </div>
            <ProgressBar value={combatTotal} max={dev.limites.combate} tone={combatOver ? 'danger' : 'warning'} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Límite Místicas</span>
              <span className={`font-semibold tabular-nums ${magiaOver ? 'text-danger' : 'text-foreground'}`}>
                {dev.pdPrimariasMagia} / {dev.limites.magia}
              </span>
            </div>
            <ProgressBar value={dev.pdPrimariasMagia} max={dev.limites.magia} tone={magiaOver ? 'danger' : 'magic'} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted font-medium">Límite Psíquicas</span>
              <span className={`font-semibold tabular-nums ${psiOver ? 'text-danger' : 'text-foreground'}`}>
                {dev.pdPrimariasPsi} / {dev.limites.psi}
              </span>
            </div>
            <ProgressBar value={dev.pdPrimariasPsi} max={dev.limites.psi} tone={psiOver ? 'danger' : 'psychic'} />
          </div>
        </div>
      </div>

      {/* CABECERA EXCEL (PDs!O4:AA21): Categorías y Cambio de categoría */}
      <CollapsibleSection
        id="pds-desarrollo"
        title="Categorías y Cambio de categoría"
        subtitle="Progresión multiclase y regla de límites primarios"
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

          <div className="pt-3 border-t border-border flex flex-wrap items-end justify-between gap-4">
            <Field label="Límite Habilidades Primarias" className="w-full sm:w-64">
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
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted pb-1.5 tabular-nums">
              <span>Nivel total: <strong className="text-foreground">{dev.nivelTotal}</strong></span>
              <span>Cambio de cat.: <strong className="text-foreground">{dev.pdMulticlase} PD</strong></span>
              <span>PDs base: <strong className="text-foreground">{dev.pdTotales}</strong></span>
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ================================================================= */}
      {/* APARTADO 1: HABILIDADES PRIMARIAS (Combate, Místicas, Psíquicas)  */}
      {/* ================================================================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-primary/30 pb-1.5">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
              1. Habilidades Primarias (Combate / Ki, Místicas y Psíquicas)
            </h2>
            <p className="text-[11px] text-muted">
              Mismo orden que la hoja <code>PDs</code> de Ficha Anima v8.7.0.xlsm (filas 24–120)
            </p>
          </div>
          <Badge variant="neutral" className="font-mono">
            {combatTotal + dev.pdPrimariasMagia + dev.pdPrimariasPsi} PD
          </Badge>
        </div>

        {/* 1.1 Habilidades de Combate (incluye Base, Puntos de KI, Acumulación de KI, CM, Tablas, Artes Marciales y Ars Magnus) */}
        <CollapsibleSection
          id="pds-combate"
          title="Habilidades de Combate"
          subtitle={`Base · Puntos de KI · Acumulación de KI · CM · Tablas y Artes (${dev.pdTablasYArtes} PD) · |HA−HD| = ${Math.abs(haComprado - hdComprado)} (máx 50)`}
          badge={
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={combatOver ? 'danger' : 'ki'}>
                Ki {computed.ki.kiTotal} · Acum {computed.ki.acumTotal}
              </Badge>
              <Badge variant={combatOver ? 'danger' : 'neutral'}>
                {combatTotal} / {dev.limites.combate} PD
              </Badge>
              {imbalanced && <Badge variant="danger">|HA−HD| &gt; 50</Badge>}
            </div>
          }
          className={combatOver || imbalanced ? 'border-danger/60' : undefined}
        >
          {renderGroupedPrimaryTable(COMBAT_GROUPS, 'Habilidades de Combate, Puntos de KI, Acumulación de KI y CM')}

          {/* Subbloques Excel R43–R85: Tablas de Armas, Tablas de Estilos, Artes Marciales, Ars Magnus */}
          <div className="px-4 py-3 border-t border-border bg-surface-elevated/35 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold uppercase text-[10px] tracking-wider text-muted">
                Tablas de Armas ({sheet.combate.tablasArmas.length})
              </div>
              <div className="text-foreground/85 truncate">
                {sheet.combate.tablasArmas.map((t) => t.tabla).join(', ') || 'Ninguna'}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-bold uppercase text-[10px] tracking-wider text-muted">
                Tablas de Estilos ({sheet.combate.tablasEstilo.length})
              </div>
              <div className="text-foreground/85 truncate">
                {sheet.combate.tablasEstilo.map((t) => t.nombre).join(', ') || 'Ninguna'}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-bold uppercase text-[10px] tracking-wider text-muted">
                Artes Marciales ({sheet.combate.artesMarciales.length})
              </div>
              <div className="text-foreground/85 truncate">
                {sheet.combate.artesMarciales.join(', ') || 'Ninguna'}
              </div>
            </div>
            <div className="space-y-1 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold uppercase text-[10px] tracking-wider text-muted">
                  Ars Magnus ({sheet.combate.arsMagnus.length})
                </div>
                <div className="text-foreground/85 truncate">
                  {sheet.combate.arsMagnus.join(', ') || 'Ninguno'}
                </div>
              </div>
              <Button size="sm" variant="outline" className="shrink-0 h-7 text-[11px]" onClick={() => setActiveTab('combate')}>
                Editar en Combate
              </Button>
            </div>
          </div>

          {/* Pie de límite Excel R86 */}
          <div className={`px-4 py-2 border-t border-border flex items-center justify-between text-xs font-semibold ${
            combatOver ? 'bg-danger-soft text-danger' : 'bg-surface-elevated/60 text-foreground'
          }`}>
            <span>Límite en Habilidades de Combate</span>
            <span className="font-mono tabular-nums">{combatTotal} / {dev.limites.combate} PD</span>
          </div>
        </CollapsibleSection>

        {/* 1.2 Místicas (filas 92–104 del Excel) */}
        <CollapsibleSection
          id="pds-magia"
          title="Místicas"
          subtitle="Base (Zeón, ACT, Múltiplo de regeneración, Proyección Mágica, Nivel de Magia) · Conv. · Tablas"
          defaultOpen
          badge={
            <Badge variant={magiaOver ? 'danger' : 'magic'}>
              {dev.pdPrimariasMagia} / {dev.limites.magia} PD
            </Badge>
          }
          className={magiaOver ? 'border-danger/60' : undefined}
        >
          {renderGroupedPrimaryTable(MAGIC_GROUPS, 'Habilidades Místicas y Convocación')}

          {/* Subbloque Excel R102–R103: Tablas Sobrenaturales */}
          <div className="px-4 py-3 border-t border-border bg-surface-elevated/35 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Tablas — Sobrenatural 1">
              <Select
                className="h-8 text-xs"
                value={sheet.tablaSobrenatural1}
                onChange={(e) => updateActive((s) => ({ ...s, tablaSobrenatural1: e.target.value }))}
              >
                <option value="">Ninguna</option>
                <option value="Proyección Mágica como ataque">Proyección Mágica como ataque</option>
                <option value="Proyección Mágica como defensa">Proyección Mágica como defensa</option>
              </Select>
            </Field>
            <Field label="Tablas — Sobrenatural 2">
              <Select
                className="h-8 text-xs"
                value={sheet.tablaSobrenatural2}
                onChange={(e) => updateActive((s) => ({ ...s, tablaSobrenatural2: e.target.value }))}
              >
                <option value="">Ninguna</option>
                <option value="Proyección Mágica como ataque">Proyección Mágica como ataque</option>
                <option value="Proyección Mágica como defensa">Proyección Mágica como defensa</option>
              </Select>
            </Field>
          </div>

          <div className={`px-4 py-2 border-t border-border flex items-center justify-between text-xs font-semibold ${
            magiaOver ? 'bg-danger-soft text-danger' : 'bg-surface-elevated/60 text-foreground'
          }`}>
            <span>Límite en Habilidades Místicas</span>
            <span className="font-mono tabular-nums">{dev.pdPrimariasMagia} / {dev.limites.magia} PD</span>
          </div>
        </CollapsibleSection>

        {/* 1.3 Psíquicas (filas 110–120 del Excel) */}
        <CollapsibleSection
          id="pds-psiquica"
          title="Psíquicas"
          subtitle="Base (CV, Proyección psíquica) · Tablas · Patrones Mentales"
          defaultOpen
          badge={
            <Badge variant={psiOver ? 'danger' : 'psychic'}>
              {dev.pdPrimariasPsi} / {dev.limites.psi} PD
            </Badge>
          }
          className={psiOver ? 'border-danger/60' : undefined}
        >
          {renderGroupedPrimaryTable(PSI_GROUPS, 'Habilidades Psíquicas')}

          {/* Subbloques Excel R113–R119: Tablas + Patrones Mentales */}
          <div className="px-4 py-3 border-t border-border bg-surface-elevated/35 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Field label="Tablas — Proyección psíquica">
              <Select
                className="h-8 text-xs"
                value={sheet.tablaSobrenaturalPsi}
                onChange={(e) => updateActive((s) => ({ ...s, tablaSobrenaturalPsi: e.target.value }))}
              >
                <option value="">Ninguna</option>
                <option value="Proyección Psíquica como ataque">Proyección Psíquica como ataque</option>
                <option value="Proyección Psíquica como defensa">Proyección Psíquica como defensa</option>
              </Select>
            </Field>
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold uppercase text-[10px] tracking-wider text-muted">
                  Patrones Mentales ({sheet.psiquicos.patronesMentales.length})
                </div>
                <div className="text-foreground/85 truncate">
                  {sheet.psiquicos.patronesMentales.join(', ') || 'Ninguno'}
                </div>
              </div>
              <Button size="sm" variant="outline" className="shrink-0 h-7 text-[11px]" onClick={() => setActiveTab('psiquicos')}>
                Editar en Psíquicos
              </Button>
            </div>
          </div>

          <div className={`px-4 py-2 border-t border-border flex items-center justify-between text-xs font-semibold ${
            psiOver ? 'bg-danger-soft text-danger' : 'bg-surface-elevated/60 text-foreground'
          }`}>
            <span>Límite en Habilidades Psíquicas</span>
            <span className="font-mono tabular-nums">{dev.pdPrimariasPsi} / {dev.limites.psi} PD</span>
          </div>
        </CollapsibleSection>
      </div>

      {/* ================================================================= */}
      {/* APARTADO 2: HABILIDADES SECUNDARIAS (AL FINAL, filas 128–194)     */}
      {/* ================================================================= */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-primary/30 pb-1.5">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
              2. Habilidades Secundarias y Múltiplos de Vida
            </h2>
            <p className="text-[11px] text-muted">
              Al final de la hoja <code>PDs</code>, tal como en Ficha Anima v8.7.0.xlsm (filas 128–190)
            </p>
          </div>
          <Badge variant="primary" className="font-mono">
            {secondary.pdGastadosTotal + dev.pdMultiplosVida} PD
          </Badge>
        </div>

        <CollapsibleSection
          id="pds-secundarias"
          title="Habilidades Secundarias"
          subtitle="51 oficiales en sus 7 apartados + 5 personalizadas — con contadores de Mejora Natural y Múltiplos de Vida al pie"
          badge={
            <Badge variant="primary">
              {secondary.pdGastadosTotal} PD · {trainedCount} activas
            </Badge>
          }
          rightSlot={
            <ToggleSwitch label="Solo entrenadas" checked={onlyTrained} onChange={setOnlyTrained} />
          }
        >
          <div className="px-4 py-3 border-b border-border bg-surface-elevated/40 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-52 max-w-sm">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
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
              {filteredSec.length} / {secondary.skills.length}
            </span>
          </div>

          <div className="table-wrapper" role="region" tabIndex={0} aria-label="Tabla de habilidades secundarias">
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  <th>Habilidad</th>
                  <th>Tipo</th>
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
                  <th className="w-16 text-right">Det.</th>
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
                                <div className="inline-flex items-center justify-center gap-0.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step={5}
                                    className="inline-num-input w-12 text-right text-xs"
                                    value={sk.pdPorCat[idx] ?? 0}
                                    aria-label={`${sk.nombre} PD categoría ${idx + 1}`}
                                    onChange={(e) => setSkillPD(realKey, idx, Number(e.target.value) || 0)}
                                  />
                                  <span className="text-[10.5px] text-muted tabular-nums">/{sk.costesPorCat[idx] ?? 2}</span>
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
                            <td className="text-right font-bold text-sm text-primary tabular-nums">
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

          {/* Pie exacto Excel R185–R194: Mejora Natural + Múltiplos de Vida + Totales */}
          <div id="pds-multiplos-vida" className="border-t border-border bg-surface-elevated/45 p-4 space-y-3 scroll-anchor">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg border border-border bg-surface px-3 py-2 flex items-center justify-between">
                <span className="text-muted">Nº Bonos Naturales asignados</span>
                <strong className="font-mono tabular-nums">{totalBonosNat}</strong>
              </div>
              <div className="rounded-lg border border-border bg-surface px-3 py-2 flex items-center justify-between">
                <span className="text-muted">Nº Habilidades Naturales asignadas</span>
                <strong className="font-mono tabular-nums">{totalHabNat}</strong>
              </div>
              <div className="rounded-lg border border-border bg-surface px-3 py-2 flex items-center justify-between">
                <span className="text-muted">Bonos de Novel asignados</span>
                <strong className="font-mono tabular-nums">{totalBonosNovel}</strong>
              </div>
            </div>

            {/* PDs!R188: PVs — Múltiplos de Vida por categoría */}
            <div className="rounded-lg border border-border bg-surface p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <strong className="text-foreground">PVs · Múltiplos de Vida</strong>
                <span className="text-muted ml-2">Coste total: {dev.pdMultiplosVida} PD</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {cats.map((c, idx) => (
                  <label key={idx} className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <span>{c.nombre}</span>
                    <Input
                      type="number"
                      min={0}
                      className="w-16 h-8 text-center"
                      aria-label={`Múltiplos de Vida ${c.nombre} categoría ${idx + 1}`}
                      value={sheet.multiplosVidaComprados[idx] ?? 0}
                      onChange={(e) =>
                        updateActive((s) => {
                          const arr = [...s.multiplosVidaComprados];
                          arr[idx] = Math.max(0, Number(e.target.value) || 0);
                          return { ...s, multiplosVidaComprados: arr };
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* PDs!R190 & R194: Totales */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold px-1">
              <span>
                PDs Habilidades Secundarias:{' '}
                <strong className="font-mono tabular-nums text-primary">{secondary.pdGastadosTotal} PD</strong>
              </span>
              <span>
                PDs usados en total (todas las categorías):{' '}
                <strong className={`font-mono tabular-nums ${dev.pdLibres < 0 ? 'text-danger' : 'text-foreground'}`}>
                  {dev.pdGastadosTotal} / {dev.pdTotales} PD
                </strong>
              </span>
            </div>
          </div>
        </CollapsibleSection>
      </div>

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
                <BreakdownTip title={editingPrimary.label} breakdown={dev.primarias[editingPrimary.key].breakdown} />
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
                  <div className="text-3xl font-bold tabular-nums text-primary">{editingSecSkill.total}</div>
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
            <Field label="Bono natural por nivel (PDs!W)" hint={`Máx. ${Math.max(1, dev.nivelTotal)} por habilidad`}>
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
            <Field label="Habilidades Naturales (+10 cada una, PDs!X)" hint={`Tope global: ${Math.max(5, dev.nivelTotal * 5)} PD`}>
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
            <Field label="Bonos de Novel (+10 cada uno, PDs!Y)" hint="Según nivel en Novel">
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
