import * as React from 'react';
import { Check, Flame, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { CORE_TABLES, KI_TECHNIQUES_DATA, PRESET_KI_TECHNIQUES } from '@/data';
import {
  KI_STAT_KEYS,
  checkDragonSealEligibility,
  checkKiAbilityEligibility,
  checkKiTechniqueRules,
  checkNemesisAbilityEligibility,
  evaluateKiTechnique,
  type CharacterSheet,
  type ComputedCharacter,
  type KiTechnique,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { formatSourceBook } from '@/ui/lib/formatSource';
import { KiTreeSvg } from '@/ui/components/trees/KiTreeSvg';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import {
  CatalogPickerModal,
  CollapsibleSection,
  SubTabs,
  type CatalogItem,
} from '@/ui/primitives/Layout';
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
  Textarea,
  ToggleSwitch,
} from '@/ui/primitives/ui';

export function KiView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const { ki } = computed;
  const [subTab, setSubTab] = React.useState<'resumen' | 'escuelas' | 'tecnicas'>('resumen');
  const [selectedSchool, setSelectedSchool] = React.useState<string>(
    () =>
      PRESET_KI_TECHNIQUES.escuelas.find((e) => e.toLowerCase().includes('meizo')) ??
      PRESET_KI_TECHNIQUES.escuelas[0] ??
      '',
  );
  const [treeTab, setTreeTab] = React.useState<'ki' | 'nemesis'>('ki');
  const [kiPickerOpen, setKiPickerOpen] = React.useState(false);
  const [nemPickerOpen, setNemPickerOpen] = React.useState(false);
  const [presetTechPickerOpen, setPresetTechPickerOpen] = React.useState(false);

  const [techName, setTechName] = React.useState('');
  const [techLevel, setTechLevel] = React.useState<1 | 2 | 3>(1);
  const [techDesc, setTechDesc] = React.useState('');
  const [techMantenida, setTechMantenida] = React.useState(false);
  const [techSostenimiento, setTechSostenimiento] = React.useState<'Ninguno' | 'Menor' | 'Mayor'>('Ninguno');
  const [techCombinable, setTechCombinable] = React.useState(false);
  const [techAtadura, setTechAtadura] = React.useState('');
  const [techRedCM, setTechRedCM] = React.useState(0);
  const [techRedKi, setTechRedKi] = React.useState(0);
  const [techKiDist, setTechKiDist] = React.useState<Record<string, number>>({});
  const [techKiMantDist, setTechKiMantDist] = React.useState<Record<string, number>>({});
  const [selectedEffect, setSelectedEffect] = React.useState(
    KI_TECHNIQUES_DATA.efectosOpciones[0]?.efecto ?? '',
  );
  const [selectedEffectOpt, setSelectedEffectOpt] = React.useState(
    KI_TECHNIQUES_DATA.efectosOpciones[0]?.opcion ?? '',
  );
  const [draftEffects, setDraftEffects] = React.useState<KiTechnique['efectos']>([]);
  const [selectedDisadv, setSelectedDisadv] = React.useState(
    KI_TECHNIQUES_DATA.desventajasOpciones[0]?.desventaja ?? '',
  );
  const [selectedDisadvOpt, setSelectedDisadvOpt] = React.useState(
    KI_TECHNIQUES_DATA.desventajasOpciones[0]?.opcion ?? '',
  );
  const [draftDisadvs, setDraftDisadvs] = React.useState<KiTechnique['desventajas']>([]);
  const [sealElem, setSealElem] = React.useState('Fuego');
  const [sealLvl, setSealLvl] = React.useState<'Menor' | 'Mayor'>('Menor');
  const [editingTechId, setEditingTechId] = React.useState<string | null>(null);
  const [editingMeta, setEditingMeta] = React.useState<Pick<
    KiTechnique,
    'escuela' | 'equipada' | 'modKiDistribuido' | 'elementos'
  > | null>(null);
  const [editingAsFixed, setEditingAsFixed] = React.useState(false);
  const [editingCmFijo, setEditingCmFijo] = React.useState<number>(0);
  const [editingKiFijo, setEditingKiFijo] = React.useState<number>(0);
  const creatorRef = React.useRef<HTMLDivElement>(null);

  const effectGroups = React.useMemo(() => {
    const map = new Map<string, string[]>();
    const defByName = new Map(
      KI_TECHNIQUES_DATA.efectosDefs.map((d) => [d.nombre.trim().toLowerCase(), d]),
    );
    const seen = new Set<string>();
    for (const o of KI_TECHNIQUES_DATA.efectosOpciones) {
      if (seen.has(o.efecto)) continue;
      seen.add(o.efecto);
      const def = defByName.get(o.efecto.trim().toLowerCase());
      const cat = def?.categoria || 'OTROS EFECTOS';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(o.efecto);
    }
    return Array.from(map.entries()).map(([categoria, efectos]) => ({ categoria, efectos }));
  }, []);
  const selectedEffectDef = React.useMemo(
    () =>
      KI_TECHNIQUES_DATA.efectosDefs.find(
        (d) => d.nombre.trim().toLowerCase() === selectedEffect.trim().toLowerCase(),
      ) ?? null,
    [selectedEffect],
  );
  const effectOptionsForSelected = React.useMemo(
    () => KI_TECHNIQUES_DATA.efectosOpciones.filter((e) => e.efecto === selectedEffect),
    [selectedEffect],
  );

  const presetTechCatalog = React.useMemo<CatalogItem[]>(
    () =>
      PRESET_KI_TECHNIQUES.tecnicas.map((t) => {
        const added = sheet.ki.tecnicas.some(
          (x) => x.nombre.trim().toLowerCase() === t.nombre.trim().toLowerCase(),
        );
        return {
          id: t.id,
          title: t.nombre,
          group: t.escuela,
          subtitle: `${t.escuela} · Nivel ${t.nivel}${t.tipo ? ` · ${t.tipo}` : ''}`,
          metaBadge: `${t.cm} CM`,
          metaVariant: t.nivel === 3 ? 'danger' : t.nivel === 2 ? 'warning' : 'ki',
          details: [
            { label: 'Nivel', value: String(t.nivel) },
            { label: 'CM oficial', value: `${t.cm} CM` },
            { label: 'Ki total', value: t.kiEstimado !== null ? String(t.kiEstimado) : '—' },
            ...KI_STAT_KEYS.map((st) => {
              const v = t.kiPorStat[st];
              const m = t.kiMantPorStat[st];
              return {
                label: `Ki ${st}`,
                value: v ? `${v}${m ? ` (Mant. ${m})` : ''}` : '—',
              };
            }),
            ...(t.efectosTexto ? [{ label: 'Efectos', value: t.efectosTexto }] : []),
            ...(t.desventajasTexto ? [{ label: 'Desventajas', value: t.desventajasTexto }] : []),
          ],
          description: `${t.descripcion}\n\nFuente: ${formatSourceBook(t.fuentePdf, t.paginaPdf)}`,
          isAdded: added,
          actionLabel: added ? 'Quitar técnica' : 'Añadir técnica oficial',
        };
      }),
    [sheet.ki.tecnicas],
  );
  const uniqueDisadvs = React.useMemo(
    () => Array.from(new Set(KI_TECHNIQUES_DATA.desventajasOpciones.map((d) => d.desventaja))),
    [],
  );
  const disadvOptionsForSelected = React.useMemo(
    () => KI_TECHNIQUES_DATA.desventajasOpciones.filter((d) => d.desventaja === selectedDisadv),
    [selectedDisadv],
  );

  const draftTech: KiTechnique = React.useMemo(
    () => ({
      id: editingTechId ?? 'draft',
      nombre: techName || 'Técnica sin nombre',
      nivel: techLevel,
      descripcion: techDesc,
      mantenida: techMantenida,
      sostenimiento: techSostenimiento,
      combinable: techCombinable,
      ataduraElemental: techAtadura,
      efectos: draftEffects,
      desventajas: draftDisadvs,
      elementos: techAtadura
        ? Array.from(new Set([techAtadura, ...(editingMeta?.elementos ?? [])]))
        : (editingMeta?.elementos ?? []),
      reduccionCM: techRedCM,
      reduccionKi: techRedKi,
      kiDistribuido: techKiDist,
      kiMantDistribuido: techKiMantDist,
      ...(editingMeta?.escuela ? { escuela: editingMeta.escuela } : {}),
      ...(editingMeta?.equipada !== undefined ? { equipada: editingMeta.equipada } : {}),
      ...(editingMeta?.modKiDistribuido ? { modKiDistribuido: editingMeta.modKiDistribuido } : {}),
      ...(editingAsFixed ? { cmFijo: editingCmFijo, kiFijo: editingKiFijo } : {}),
    }),
    [
      editingTechId,
      editingMeta,
      editingAsFixed,
      editingCmFijo,
      editingKiFijo,
      techName,
      techLevel,
      techDesc,
      techMantenida,
      techSostenimiento,
      techCombinable,
      techAtadura,
      draftEffects,
      draftDisadvs,
      techRedCM,
      techRedKi,
      techKiDist,
      techKiMantDist,
    ],
  );
  const draftEval = React.useMemo(() => evaluateKiTechnique(draftTech), [draftTech]);
  const draftRules = React.useMemo(() => checkKiTechniqueRules(draftTech), [draftTech]);
  const kiAsignado = React.useMemo(
    () =>
      Object.values(techKiDist).reduce((a, b) => a + (Number(b) || 0), 0) +
      Object.values(editingMeta?.modKiDistribuido ?? {}).reduce((a, b) => a + (Number(b) || 0), 0),
    [techKiDist, editingMeta],
  );
  const mantAsignado = React.useMemo(
    () => Object.values(techKiMantDist).reduce((a, b) => a + (Number(b) || 0), 0),
    [techKiMantDist],
  );
  const kiSinRepartir = (draftRules.costeKiFinal || draftEval.costeKiTotal) - kiAsignado;
  const mantSinRepartir = (draftRules.mantRequerido || draftEval.mantenimiento) - mantAsignado;

  const getTechKiBreakdown = (techRaw?: KiTechnique) => {
    const presetFallback = techRaw
      ? PRESET_KI_TECHNIQUES.tecnicas.find(
          (p) => p.nombre.trim().toLowerCase() === techRaw.nombre.trim().toLowerCase(),
        )
      : undefined;
    const rawKi =
      techRaw?.kiDistribuido && Object.values(techRaw.kiDistribuido).some((v) => v > 0)
        ? techRaw.kiDistribuido
        : (presetFallback?.kiPorStat ?? {});
    const rawMant =
      techRaw?.kiMantDistribuido && Object.values(techRaw.kiMantDistribuido).some((v) => v > 0)
        ? techRaw.kiMantDistribuido
        : (presetFallback?.kiMantPorStat ?? {});
    return { rawKi, rawMant, hasAny: Object.values(rawKi).some((v) => v > 0) };
  };

  const resetTechDraft = () => {
    setEditingTechId(null);
    setEditingMeta(null);
    setEditingAsFixed(false);
    setEditingCmFijo(0);
    setEditingKiFijo(0);
    setTechName('');
    setTechLevel(1);
    setTechDesc('');
    setDraftEffects([]);
    setDraftDisadvs([]);
    setTechMantenida(false);
    setTechSostenimiento('Ninguno');
    setTechCombinable(false);
    setTechAtadura('');
    setTechRedCM(0);
    setTechRedKi(0);
    setTechKiDist({});
    setTechKiMantDist({});
  };

  const startEditTech = (techRaw?: KiTechnique) => {
    if (!techRaw) return;
    const { rawKi, rawMant } = getTechKiBreakdown(techRaw);
    setEditingTechId(techRaw.id);
    setEditingMeta({
      escuela: techRaw.escuela,
      equipada: techRaw.equipada,
      modKiDistribuido: techRaw.modKiDistribuido,
      elementos: techRaw.elementos,
    });
    const isFixed = techRaw.cmFijo !== undefined;
    setEditingAsFixed(isFixed);
    setEditingCmFijo(techRaw.cmFijo ?? 0);
    setEditingKiFijo(
      techRaw.kiFijo ??
        Object.values(rawKi).reduce((a, b) => a + (Number(b) || 0), 0),
    );
    setTechName(techRaw.nombre);
    setTechLevel((Math.max(1, Math.min(3, techRaw.nivel)) || 1) as 1 | 2 | 3);
    setTechDesc(techRaw.descripcion ?? '');
    setDraftEffects(techRaw.efectos.map((e) => ({ ...e })));
    setDraftDisadvs(techRaw.desventajas.map((d) => ({ ...d })));
    setTechMantenida(Boolean(techRaw.mantenida));
    setTechSostenimiento(techRaw.sostenimiento ?? 'Ninguno');
    setTechCombinable(Boolean(techRaw.combinable));
    setTechAtadura(techRaw.ataduraElemental ?? '');
    setTechRedCM(techRaw.reduccionCM ?? 0);
    setTechRedKi(techRaw.reduccionKi ?? 0);
    setTechKiDist({ ...rawKi });
    setTechKiMantDist({ ...rawMant });
    setSubTab('tecnicas');
    setTimeout(() => creatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  };

  const saveDraftTech = () => {
    const cleanName = techName.trim() || 'Nueva Técnica';
    if (editingTechId) {
      const updated: KiTechnique = {
        ...draftTech,
        id: editingTechId,
        nombre: cleanName,
      };
      updateActive((s) => ({
        ...s,
        ki: {
          ...s.ki,
          tecnicas: s.ki.tecnicas.map((x) => (x.id === editingTechId ? updated : x)),
        },
      }));
    } else {
      const next: KiTechnique = {
        ...draftTech,
        id: `tech_${Date.now()}`,
        nombre: cleanName,
      };
      updateActive((s) => ({ ...s, ki: { ...s.ki, tecnicas: [...s.ki.tecnicas, next] } }));
    }
    resetTechDraft();
  };

  const deleteTechById = (techId: string) => {
    if (editingTechId === techId) resetTechDraft();
    updateActive((s) => ({
      ...s,
      ki: { ...s.ki, tecnicas: s.ki.tecnicas.filter((x) => x.id !== techId) },
    }));
  };

  const formatKiItalicCost = (rawKi: Record<string, number>, rawMant: Record<string, number>) => {
    const act = KI_STAT_KEYS.filter((st) => (rawKi[st] ?? 0) > 0).map((st) => `${st} ${rawKi[st]}`);
    const mant = KI_STAT_KEYS.filter((st) => (rawMant[st] ?? 0) > 0).map((st) => `${st} ${rawMant[st]}`);
    return {
      actText: act.join('  '),
      mantText: mant.join('  '),
    };
  };

  const togglePresetTech = (def: (typeof PRESET_KI_TECHNIQUES.tecnicas)[number]) => {
    updateActive((s) => {
      const exists = s.ki.tecnicas.some(
        (x) => x.nombre.trim().toLowerCase() === def.nombre.trim().toLowerCase(),
      );
      if (exists) {
        return {
          ...s,
          ki: {
            ...s.ki,
            tecnicas: s.ki.tecnicas.filter(
              (x) => x.nombre.trim().toLowerCase() !== def.nombre.trim().toLowerCase(),
            ),
          },
        };
      }
      const nextTech: KiTechnique = {
        id: `preset_${def.id}_${Date.now()}`,
        nombre: def.nombre,
        nivel: def.nivel,
        escuela: def.escuela,
        cmFijo: def.cm,
        kiFijo: def.kiEstimado ?? 0,
        descripcion: [
          def.descripcion,
          def.efectosTexto ? `Efectos: ${def.efectosTexto}` : '',
          def.desventajasTexto ? `Desventajas: ${def.desventajasTexto}` : '',
          def.kiTexto ? `Ki: ${def.kiTexto}` : '',
        ]
          .filter(Boolean)
          .join(' · '),
        mantenida: /mantenid/i.test(def.tipo + def.efectosTexto),
        sostenimiento: 'Ninguno',
        combinable: /combinable/i.test(def.efectosTexto + def.descripcion),
        ataduraElemental: '',
        efectos: [],
        desventajas: [],
        elementos: [],
        reduccionCM: 0,
        reduccionKi: 0,
        kiDistribuido: def.kiPorStat,
        kiMantDistribuido: def.kiMantPorStat,
      };
      return { ...s, ki: { ...s.ki, tecnicas: [...s.ki.tecnicas, nextTech] } };
    });
  };

  const schoolTechs = React.useMemo(
    () => PRESET_KI_TECHNIQUES.tecnicas.filter((t) => t.escuela === selectedSchool),
    [selectedSchool],
  );
  const schoolCmTotal = React.useMemo(
    () => schoolTechs.reduce((acc, t) => acc + t.cm, 0),
    [schoolTechs],
  );

  const renderTechStatStrip = (techRaw?: KiTechnique) => {
    const { rawKi, rawMant, hasAny } = getTechKiBreakdown(techRaw);
    if (!hasAny) {
      return (
        <div className="text-[10px] text-warning bg-warning-soft/50 rounded-[2px] px-2 py-1">
          Sin desglose de Ki por característica asignado.
        </div>
      );
    }
    return (
      <div className="grid grid-cols-6 gap-0.5 text-center text-[10px] tabular-nums border-y border-border/70 py-1">
        {KI_STAT_KEYS.map((st) => {
          const val = rawKi[st] ?? 0;
          const mant = rawMant[st] ?? 0;
          return (
            <div
              key={st}
              className="px-0.5"
              title={mant > 0 ? `${st}: ${val} Ki (Mant. ${mant})` : `${st}: ${val} Ki`}
            >
              <div className="text-[8.5px] font-mono text-muted">{st}</div>
              <div className={`font-bold leading-tight ${val > 0 ? 'text-foreground' : 'text-muted/45'}`}>
                {val > 0 ? val : '—'}
              </div>
              {mant > 0 && (
                <div className="text-[8.5px] font-semibold text-primary leading-tight">
                  M:{mant}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const kiCatalog = React.useMemo<CatalogItem[]>(
    () =>
      KI_TECHNIQUES_DATA.habilidadesKi.map((h) => ({
        id: `ki-${h.fila}-${h.nombre}`,
        title: h.nombre,
        group: 'Habilidades del Ki',
        metaBadge: `${h.costeCM} CM`,
        metaVariant: 'ki',
        description: h.descripcionPdf || 'Habilidad oficial de los Dominios del Ki.',
        isAdded: sheet.ki.habilidadesActivas.includes(h.nombre),
        eligibility: checkKiAbilityEligibility(h.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const nemCatalog = React.useMemo<CatalogItem[]>(
    () =>
      KI_TECHNIQUES_DATA.habilidadesNemesis.map((h) => ({
        id: `nem-${h.fila}-${h.nombre}`,
        title: h.nombre,
        group: 'Némesis',
        metaBadge: `${h.costeCM} CM`,
        metaVariant: 'danger',
        description: h.descripcionPdf || 'Habilidad oficial de Némesis.',
        isAdded: sheet.ki.nemesisActivas.includes(h.nombre),
        eligibility: checkNemesisAbilityEligibility(h.nombre, sheet, computed),
      })),
    [sheet, computed],
  );

  const sealElig = React.useMemo(
    () => checkDragonSealEligibility(sealElem, sealLvl, sheet),
    [sealElem, sealLvl, sheet],
  );

  const toggleKi = (name: string) =>
    updateActive((s) => ({
      ...s,
      ki: {
        ...s.ki,
        habilidadesActivas: s.ki.habilidadesActivas.includes(name)
          ? s.ki.habilidadesActivas.filter((h) => h !== name)
          : [...s.ki.habilidadesActivas, name],
      },
    }));

  const toggleNemesis = (name: string) =>
    updateActive((s) => ({
      ...s,
      ki: {
        ...s.ki,
        nemesisActivas: s.ki.nemesisActivas.includes(name)
          ? s.ki.nemesisActivas.filter((h) => h !== name)
          : [...s.ki.nemesisActivas, name],
      },
    }));

  return (
    <div className="space-y-4">
      <SectionTitle
        icon={<Flame className="h-4 w-4 text-ki" aria-hidden="true" />}
        title="Ki"
        meta={`Ki ${ki.kiTotal} · Acum ${ki.acumTotal} · CM ${ki.cmUsado}/${ki.cmTotal}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <WikiHelpButton slug="fundamentos-del-ki" label="Fundamentos del Ki" />
            <WikiHelpButton slug="nemesis" label="Némesis y el Vacío" />
            <WikiHelpButton
              slug="tecnicas-de-dominio-del-ki"
              label="Técnicas de Dominio del Ki"
            />
            <ToggleSwitch
              label="Unificación del Ki"
              checked={sheet.ki.unificacion === 'Sí'}
              onChange={(v) => updateActive((s) => ({ ...s, ki: { ...s.ki, unificacion: v ? 'Sí' : 'No' } }))}
            />
            <Button size="sm" variant="outline" onClick={() => setKiPickerOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir / gestionar
            </Button>
          </div>
        }
      />

      <SubTabs
        ariaLabel="Secciones de Ki"
        active={subTab}
        onChange={setSubTab}
        items={[
          { id: 'resumen', label: 'Dominios del Ki y Árboles', count: sheet.ki.habilidadesActivas.length + sheet.ki.nemesisActivas.length },
          { id: 'escuelas', label: 'Escuelas y Técnicas', count: PRESET_KI_TECHNIQUES.total },
          { id: 'tecnicas', label: 'Creación de Técnicas', count: ki.tecnicas.length },
        ]}
      />

      {subTab === 'resumen' ? (
        <div className="space-y-5">
          {/* Bloque superior fiel a la columna izquierda de `08_Ki.png` */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Matriz Puntos de Ki y Acumulaciones (Acu. | ½ | Ki | Actual) */}
            <Card className="lg:col-span-7 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-border bg-surface-elevated/60">
                <span className="text-xs font-semibold text-ki">Puntos de Ki y Acumulaciones</span>
                <span className="text-[11px] font-mono tabular-nums text-foreground">
                  KI Total: <strong className="text-ki">{ki.kiTotal}</strong> · Acum: <strong>{ki.acumTotal}</strong>
                </span>
              </div>
              {sheet.ki.unificacion === 'Sí' && (
                <div className="px-4 py-1.5 border-b border-border text-[11px] text-muted bg-warning-soft/40">
                  Nota (Ki!G24): Con Unificación del Ki no se unifican las acumulaciones.
                </div>
              )}
              <div className="table-wrapper" role="region" tabIndex={0} aria-label="Matriz de Puntos de Ki y Acumulaciones">
                <table className="anima-table text-xs">
                  <thead>
                    <tr>
                      <th>Car.</th>
                      <th className="text-center">Acu.</th>
                      <th className="text-center">Mitad</th>
                      <th className="text-center">Ki Máx.</th>
                      <th className="text-center">Ki Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KI_STAT_KEYS.map((st) => (
                      <tr key={st}>
                        <th scope="row" className="font-semibold">{st}</th>
                        <td className="text-center tabular-nums font-medium">{ki.acumPorStat[st]}</td>
                        <td className="text-center tabular-nums text-muted">{ki.acumMitadPorStat[st]}</td>
                        <td className="text-center tabular-nums font-bold text-ki">
                          {ki.kiPorStat[st] ?? 'Unif.'}
                        </td>
                        <td className="text-center tabular-nums text-muted">
                          {sheet.ki.unificacion === 'Sí' ? '—' : (ki.kiPorStat[st] ?? 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Columna derecha superior: Puntos de CM, Detección/Ocultación, Límite, Sellos Dragón */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <Card className={ki.excesoCM ? 'border-danger/60' : undefined}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">Puntos de CM</span>
                    <span className="font-mono font-bold tabular-nums">
                      <span className="text-foreground">Total {ki.cmTotal}</span>
                      {' · '}
                      <span className={ki.excesoCM ? 'text-danger italic' : 'text-foreground'}>
                        Usado {ki.cmUsado}
                      </span>
                    </span>
                  </div>
                  <ProgressBar value={ki.cmUsado} max={ki.cmTotal} tone={ki.excesoCM ? 'danger' : 'ki'} />
                  {ki.excesoCM && (
                    <div className="text-center pt-0.5">
                      <InlineAlert align="center" source="Ki!C31" testId="inline-alert-ki-cm">
                        Exceso de CM
                      </InlineAlert>
                    </div>
                  )}
                  <div className="grid grid-cols-4 gap-2 pt-1 text-[10px] text-center tabular-nums">
                    <div><div className="text-muted">Hab. Ki</div><div className="font-semibold">{ki.cmHabilidadesKi}</div></div>
                    <div><div className="text-muted">Némesis</div><div className="font-semibold">{ki.cmNemesis}</div></div>
                    <div><div className="text-muted">Técnicas</div><div className="font-semibold">{ki.cmTecnicas}</div></div>
                    <div><div className="text-muted">AM/Ars</div><div className="font-semibold">{ki.cmArtesYArs}</div></div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <CardContent className="p-3.5 text-center">
                    <div className="text-[10px] font-bold uppercase text-muted">Detección Ki</div>
                    <div className="text-2xl font-bold tabular-nums mt-0.5">{ki.deteccionKi ?? '—'}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3.5 text-center">
                    <div className="text-[10px] font-bold uppercase text-muted">Ocultación Ki</div>
                    <div className="text-2xl font-bold tabular-nums mt-0.5">{ki.ocultacionKi ?? '—'}</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="p-3.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-muted">Límite / Sellos Dragón</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">Lím. libres: {Math.max(0, 1 - (ki.cmLimites > 0 ? 1 : 0))}</Badge>
                    <Badge variant="ki">{sheet.ki.sellosDragon.length} sellos</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Árboles SVG interactivos fieles a `08_Ki.png` (Uso del Ki + Uso del Némesis) */}
          <Card>
            <CardHeader className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTreeTab('ki')}
                  aria-pressed={treeTab === 'ki'}
                  className={`px-2.5 py-1 rounded-[2px] text-xs font-medium cursor-pointer transition-colors ${
                    treeTab === 'ki' ? 'bg-warning-soft text-ki border border-ki/30' : 'text-muted hover:text-foreground hover:bg-surface-elevated border border-transparent'
                  }`}
                >
                  Uso del Ki (40 CM) · {sheet.ki.habilidadesActivas.length}/{KI_TECHNIQUES_DATA.habilidadesKi.length}
                </button>
                <button
                  type="button"
                  onClick={() => setTreeTab('nemesis')}
                  aria-pressed={treeTab === 'nemesis'}
                  className={`px-2.5 py-1 rounded-[2px] text-xs font-medium cursor-pointer transition-colors ${
                    treeTab === 'nemesis' ? 'bg-danger-soft text-danger border border-danger/30' : 'text-muted hover:text-foreground hover:bg-surface-elevated border border-transparent'
                  }`}
                >
                  Uso del Némesis (70 CM) · {sheet.ki.nemesisActivas.length}/{KI_TECHNIQUES_DATA.habilidadesNemesis.length}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => (treeTab === 'ki' ? setKiPickerOpen(true) : setNemPickerOpen(true))}>
                  Catálogo {treeTab === 'ki' ? 'Ki' : 'Némesis'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {treeTab === 'ki' ? (
                <KiTreeSvg variant="ki" sheet={sheet} computed={computed} onToggle={toggleKi} />
              ) : (
                <KiTreeSvg variant="nemesis" sheet={sheet} computed={computed} onToggle={toggleNemesis} />
              )}
            </CardContent>
          </Card>

          {/* Sellos del Dragón & Resumen de Técnicas de Dominio (Página 2 de `08_Ki.png`) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <CollapsibleSection
              className="lg:col-span-5"
              title="Sellos del Dragón"
              defaultOpen
              badge={<Badge variant="ki">{sheet.ki.sellosDragon.length}</Badge>}
              rightSlot={<WikiHelpButton slug="sellos-del-dragon" label="Sellos del Dragón" />}
            >
              <div className="p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Select className="h-8 text-xs w-28" value={sealElem} onChange={(e) => setSealElem(e.target.value)}>
                    {CORE_TABLES.elementosKi.map((el) => (
                      <option key={el.elemento} value={el.elemento}>{el.elemento}</option>
                    ))}
                  </Select>
                  <Select className="h-8 text-xs w-32" value={sealLvl} onChange={(e) => setSealLvl(e.target.value as 'Menor' | 'Mayor')}>
                    <option value="Menor">Menor (30 CM)</option>
                    <option value="Mayor">Mayor (60 CM)</option>
                  </Select>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!sealElig.available && !sheet.permitirOmitirRequisitos}
                    onClick={() =>
                      updateActive((s) => ({
                        ...s,
                        ki: { ...s.ki, sellosDragon: [...s.ki.sellosDragon, { elemento: sealElem, nivel: sealLvl }] },
                      }))
                    }
                  >
                    + Sello
                  </Button>
                </div>
                {!sealElig.available && (
                  <p className="text-[11px] text-danger">{sealElig.reasons[0]}</p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {sheet.ki.sellosDragon.length === 0 ? (
                    <span className="text-xs text-muted">Sin sellos del Dragón activos.</span>
                  ) : (
                    sheet.ki.sellosDragon.map((seal, i) => (
                      <Badge key={i} variant="ki" className="gap-1.5">
                        {seal.elemento} ({seal.nivel})
                        <button
                          type="button"
                          className="cursor-pointer hover:text-danger"
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              ki: { ...s.ki, sellosDragon: s.ki.sellosDragon.filter((_, idx) => idx !== i) },
                            }))
                          }
                        >
                          ×
                        </button>
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </CollapsibleSection>

            <Card className="lg:col-span-7">
              <CardHeader className="py-3">
                <CardTitle className="flex items-center gap-2">
                  <span>Técnicas de Dominio ({ki.tecnicas.length})</span>
                  <Badge variant="ki" className="font-mono">{ki.cmTecnicas} CM</Badge>
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => setPresetTechPickerOpen(true)}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Elegir técnica oficial ({PRESET_KI_TECHNIQUES.total})
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setSubTab('tecnicas')}>
                    Crear personalizada
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {ki.tecnicas.length === 0 ? (
                  <p className="text-xs text-muted">
                    Elige una de las <strong>{PRESET_KI_TECHNIQUES.total} técnicas oficiales</strong> ({PRESET_KI_TECHNIQUES.escuelas.length} escuelas de Core y Dominus Exxet) o crea una técnica personalizada.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                    {ki.tecnicas.map((t, idx) => {
                      const raw = sheet.ki.tecnicas[idx];
                      const { rawKi, rawMant } = getTechKiBreakdown(raw);
                      const { actText, mantText } = formatKiItalicCost(rawKi, rawMant);
                      return (
                        <article
                          key={t.id}
                          className="pb-3 border-b border-border/80 space-y-1.5 text-[12.5px] leading-[1.42]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <h4 className="anima-tech-title truncate"><strong>{t.nombre}</strong></h4>
                                {raw?.equipada === false && (
                                  <Badge variant="neutral" className="text-[10px] shrink-0">En reserva</Badge>
                                )}
                              </div>
                              <div className="text-[11.5px] tabular-nums flex flex-wrap gap-x-3 mt-0.5">
                                <span><strong>Nivel:</strong> {t.nivel}</span>
                                <span><strong>CM:</strong> {t.cmFinal}</span>
                                <span><strong>Ki:</strong> {t.costeKiTotal}</span>
                                {raw?.escuela && (
                                  <span className="text-muted italic">{raw.escuela}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                aria-label={raw?.equipada === false ? `Equipar ${t.nombre}` : `Poner en reserva ${t.nombre}`}
                                title={raw?.equipada === false ? 'Equipar (contabilizar CM)' : 'Mover a reserva (no contabilizar CM)'}
                                className={`text-[10px] px-1.5 py-0.5 rounded-[2px] border cursor-pointer ${
                                  raw?.equipada === false
                                    ? 'border-ki/40 text-ki hover:bg-warning-soft'
                                    : 'border-border text-muted hover:text-foreground hover:bg-surface-elevated'
                                }`}
                                onClick={() =>
                                  updateActive((s) => ({
                                    ...s,
                                    ki: {
                                      ...s.ki,
                                      tecnicas: s.ki.tecnicas.map((x) =>
                                        x.id === t.id ? { ...x, equipada: x.equipada === false ? true : false } : x,
                                      ),
                                    },
                                  }))
                                }
                              >
                                {raw?.equipada === false ? 'Equipar' : 'Reserva'}
                              </button>
                              <button
                                type="button"
                                aria-label={`Editar técnica ${t.nombre}`}
                                title="Editar técnica"
                                className="text-muted hover:text-primary cursor-pointer p-0.5 shrink-0"
                                onClick={() => startEditTech(raw)}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Quitar técnica ${t.nombre}`}
                                className="text-muted hover:text-danger cursor-pointer p-0.5 shrink-0"
                                onClick={() => deleteTechById(t.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {raw?.descripcion && (
                            <p className="font-display text-[13px] text-foreground/92 line-clamp-3 leading-snug">
                              {raw.descripcion}
                            </p>
                          )}
                          {(actText || mantText) && (
                            <div className="font-display italic font-bold text-[12.5px] text-foreground">
                              {actText}
                              {mantText ? ` · Mant.: ${mantText}` : ''}
                            </div>
                          )}
                          {renderTechStatStrip(raw)}
                        </article>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : subTab === 'escuelas' ? (
        /* Vista editorial de Escuelas y Técnicas oficiales — calco exacto de "La Vía de Meizo" (Dominus Exxet) */
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 md:h-[min(74vh,48rem)] md:overflow-hidden">
            {/* Índice de 22 escuelas oficiales */}
            <aside className="md:col-span-4 lg:col-span-3 max-h-64 md:max-h-none md:h-full min-h-0 overflow-y-auto overscroll-contain border-b md:border-b-0 md:border-r border-border divide-y divide-border/60">
              <div className="px-4 py-2 bg-surface-elevated/70 border-b border-border text-[11px] font-title font-semibold tracking-[0.04em] text-primary">
                Escuelas Oficiales ({PRESET_KI_TECHNIQUES.escuelas.length})
              </div>
              {PRESET_KI_TECHNIQUES.escuelas.map((esc) => {
                const count = PRESET_KI_TECHNIQUES.tecnicas.filter((t) => t.escuela === esc).length;
                const active = esc === selectedSchool;
                return (
                  <button
                    key={esc}
                    type="button"
                    onClick={() => setSelectedSchool(esc)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between gap-2 text-[12.5px] cursor-pointer transition-colors ${
                      active ? 'bg-primary-soft text-primary font-semibold' : 'text-foreground hover:bg-surface-elevated/70'
                    }`}
                  >
                    <span className="font-display truncate">{esc}</span>
                    <span className="text-[11px] font-mono text-muted tabular-nums shrink-0">{count}</span>
                  </button>
                );
              })}
            </aside>

            {/* Lámina del manual: La Vía de Meizo / Ryukanzan / Shoryuzan */}
            <div className="md:col-span-8 lg:col-span-9 md:h-full min-h-0 overflow-y-auto overscroll-contain px-6 py-5 sm:px-9 sm:py-6">
              <div className="max-w-[66ch] space-y-5">
                <header className="space-y-1.5 border-b border-primary/50 pb-3">
                  <h2 className="anima-school-title">{selectedSchool}</h2>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[13px] tabular-nums text-foreground">
                    <span><strong>Nº de Técnicas:</strong> {schoolTechs.length}</span>
                    <span><strong>CM total:</strong> {schoolCmTotal}</span>
                  </div>
                </header>

                <div className="space-y-6">
                  {schoolTechs.map((t) => {
                    const added = sheet.ki.tecnicas.some(
                      (x) => x.nombre.trim().toLowerCase() === t.nombre.trim().toLowerCase(),
                    );
                    const { actText, mantText } = formatKiItalicCost(t.kiPorStat, t.kiMantPorStat);
                    // Limpiar "Tipo: ..." o "Ventajas: ..." duplicados si vienen dentro de efectosTexto
                    const rawEf = t.efectosTexto || '';
                    const [efPart, afterVent] = rawEf.split(/\s*Ventajas:\s*/i);
                    const cleanedEf = efPart.replace(/\s*Tipo:\s*[^.]+\.?\s*$/i, '').trim();
                    const ventPart = afterVent ? afterVent.replace(/\s*Tipo:\s*[^.]+\.?\s*$/i, '').trim() : '';

                    return (
                      <article
                        key={t.id}
                        className="pb-4 border-b border-border/55 last:border-b-0 space-y-1 text-[13.5px] leading-[1.48]"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="anima-tech-title">{t.nombre}</h3>
                          <Button
                            size="sm"
                            variant={added ? 'secondary' : 'outline'}
                            className="h-6 text-[11px] px-2 shrink-0"
                            onClick={() => togglePresetTech(t)}
                          >
                            {added ? 'Quitar' : '+ Añadir'}
                          </Button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 text-[13px] tabular-nums">
                          <span><strong>Nivel:</strong> {t.nivel}</span>
                          <span><strong>CM:</strong> {t.cm}</span>
                        </div>

                        <p className="font-display text-[14px] leading-[1.52] text-foreground pt-0.5">
                          {t.descripcion}
                        </p>

                        {(actText || t.kiTexto || mantText) && (
                          <div className="font-display italic font-bold text-[13.5px] text-foreground pt-0.5">
                            {actText || t.kiTexto}
                            {mantText ? `   Mant.: ${mantText}` : ''}
                          </div>
                        )}

                        {cleanedEf && (
                          <div className="font-display text-[13.5px] leading-[1.44]">
                            <strong className="font-sans font-bold text-[12.5px]">Efectos:</strong> {cleanedEf}
                          </div>
                        )}
                        {ventPart && (
                          <div className="font-display text-[13.5px] leading-[1.44]">
                            <strong className="font-sans font-bold text-[12.5px]">Ventajas:</strong> {ventPart}
                          </div>
                        )}
                        {t.desventajasTexto && (
                          <div className="font-display text-[13.5px] leading-[1.44]">
                            <strong className="font-sans font-bold text-[12.5px]">Desventaja:</strong>{' '}
                            <span className="italic">{t.desventajasTexto}</span>
                          </div>
                        )}
                        {t.tipo && (
                          <div className="font-display text-[13.5px] leading-[1.44]">
                            <strong className="font-sans font-bold text-[12.5px]">Tipo:</strong> {t.tipo}.
                          </div>
                        )}
                        <div className="text-[10.5px] text-muted italic pt-0.5">
                          Fuente: {formatSourceBook(t.fuentePdf, t.paginaPdf)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        /* SUB-PESTAÑA: Creación de Técnicas fiel a `09_Creación_de_Técnicas_p1.png` */
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Bloque izquierdo: Cabecera + Efectos + Desventajas + Descripción */}
            <div ref={creatorRef} className="xl:col-span-8 scroll-anchor">
            <Card>
              <CardHeader className="py-3.5">
                <CardTitle className="flex items-center gap-2">
                  {editingTechId ? (
                    <Pencil className="h-4 w-4 text-ki" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-ki" aria-hidden="true" />
                  )}
                  {editingTechId ? `Editando: ${techName.trim() || 'Técnica'}` : 'Creador de Técnicas de Ki'}
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  {editingTechId ? (
                    <Button size="sm" variant="ghost" onClick={resetTechDraft}>
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancelar edición
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setPresetTechPickerOpen(true)}>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Elegir técnica oficial ({PRESET_KI_TECHNIQUES.total})
                    </Button>
                  )}
                  <Badge variant={draftEval.esValida ? 'success' : 'danger'} className="font-mono">
                    CM: {draftEval.cmFinal} (base {draftEval.cmBase})
                  </Badge>
                  <Badge variant="ki" className="font-mono">Ki: {draftEval.costeKiTotal}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {editingAsFixed && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[3px] border border-border-strong/60 bg-surface-elevated/70 px-3 py-2 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-foreground/90">
                        <strong>Técnica oficial (valores fijos):</strong> ajusta CM/Ki o texto directamente, o conviértela para editar efectos.
                      </span>
                      <label className="inline-flex items-center gap-1.5">
                        <span className="text-muted">CM:</span>
                        <input
                          type="number"
                          min={0}
                          aria-label="CM fijo"
                          className="inline-num-input w-14 text-xs"
                          value={editingCmFijo}
                          onChange={(e) => setEditingCmFijo(Math.max(0, Number(e.target.value) || 0))}
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <span className="text-muted">Ki:</span>
                        <input
                          type="number"
                          min={0}
                          aria-label="Ki fijo"
                          className="inline-num-input w-14 text-xs"
                          value={editingKiFijo}
                          onChange={(e) => setEditingKiFijo(Math.max(0, Number(e.target.value) || 0))}
                        />
                      </label>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingAsFixed(false)}
                    >
                      Convertir a editable por efectos
                    </Button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <Field label="Nombre de la técnica" className="sm:col-span-2">
                    <Input
                      value={techName}
                      onChange={(e) => setTechName(e.target.value)}
                      placeholder="Ej. Corte Carmesí"
                    />
                  </Field>
                  <Field label="Nivel">
                    <Select value={techLevel} onChange={(e) => setTechLevel(Number(e.target.value) as 1 | 2 | 3)}>
                      <option value={1}>Nivel 1 (20–50 CM)</option>
                      <option value={2}>Nivel 2 (40–100 CM)</option>
                      <option value={3}>Nivel 3 (60–200 CM)</option>
                    </Select>
                  </Field>
                  <Button
                    className="w-full"
                    disabled={!editingAsFixed && !draftRules.valid && !sheet.permitirOmitirRequisitos}
                    onClick={saveDraftTech}
                  >
                    {editingTechId ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Guardar cambios
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Guardar técnica
                      </>
                    )}
                  </Button>
                </div>

                {/* Opciones de cabecera (Mantenida, Combinable, Sostenimiento, Atadura) */}
                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-border">
                  <ToggleSwitch label="Mantenida" checked={techMantenida} onChange={setTechMantenida} />
                  <ToggleSwitch label="Combinable" checked={techCombinable} onChange={setTechCombinable} />
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-muted">Sostenimiento</span>
                    <Select
                      className="h-8 text-xs w-28"
                      value={techSostenimiento}
                      onChange={(e) => setTechSostenimiento(e.target.value as 'Ninguno' | 'Menor' | 'Mayor')}
                    >
                      <option value="Ninguno">Ninguno</option>
                      <option value="Menor">Menor</option>
                      <option value="Mayor">Mayor</option>
                    </Select>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-muted">Atadura elem.</span>
                    <Select className="h-8 text-xs w-28" value={techAtadura} onChange={(e) => setTechAtadura(e.target.value)}>
                      <option value="">Ninguna</option>
                      {CORE_TABLES.elementosKi.map((el) => (
                        <option key={el.elemento} value={el.elemento}>{el.elemento}</option>
                      ))}
                    </Select>
                  </div>
                </div>

                {/* Tabla de Efectos */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted">
                    Efectos (Primario / Secundario)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Select
                      className="h-8 text-xs flex-1 min-w-44"
                      aria-label="Seleccionar efecto de técnica"
                      value={selectedEffect}
                      onChange={(e) => {
                        const ef = e.target.value;
                        setSelectedEffect(ef);
                        const first = KI_TECHNIQUES_DATA.efectosOpciones.find((o) => o.efecto === ef);
                        setSelectedEffectOpt(first?.opcion ?? '');
                      }}
                    >
                      {effectGroups.map((g) => (
                        <optgroup key={g.categoria} label={g.categoria}>
                          {g.efectos.map((e) => (
                            <option key={e} value={e}>{e}</option>
                          ))}
                        </optgroup>
                      ))}
                    </Select>
                    <Select
                      className="h-8 text-xs w-40"
                      value={selectedEffectOpt}
                      onChange={(e) => setSelectedEffectOpt(e.target.value)}
                    >
                      {effectOptionsForSelected.map((o) => (
                        <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                          {o.opcion} ({o.cm} CM)
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setDraftEffects((prev) => [
                          ...prev,
                          {
                            id: `ef_${Date.now()}_${prev.length}`,
                            efecto: selectedEffect,
                            opcion: selectedEffectOpt,
                            esPrimario: prev.length === 0,
                            esElementoOpcional: false,
                          },
                        ])
                      }
                    >
                      + Efecto
                    </Button>
                  </div>
                  {selectedEffectDef && (
                    <div className="text-[11px] text-muted bg-surface-elevated/50 rounded-[2px] px-2.5 py-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span><strong>{selectedEffectDef.categoria}</strong></span>
                      <span>Tipo: {selectedEffectDef.tipo}</span>
                      <span>Clase: {selectedEffectDef.clase}</span>
                      <span>Car.: {selectedEffectDef.caracteristicas}</span>
                      {selectedEffectDef.elementos.length > 0 && (
                        <span>Elem.: {selectedEffectDef.elementos.join(', ')}</span>
                      )}
                    </div>
                  )}

                  {draftEffects.length > 0 && (
                    <div className="table-wrapper border border-border rounded-[3px] overflow-hidden">
                      <table className="anima-table text-xs">
                        <thead>
                          <tr>
                            <th>Tipo</th>
                            <th>Efecto</th>
                            <th>Opción</th>
                            <th className="text-center">CM</th>
                            <th className="text-center">Ki</th>
                            <th className="w-8" />
                          </tr>
                        </thead>
                        <tbody>
                          {draftEffects.map((e) => {
                            const optsForRow = KI_TECHNIQUES_DATA.efectosOpciones.filter(
                              (o) => o.efecto === e.efecto,
                            );
                            const def = optsForRow.find((o) => o.opcion === e.opcion);
                            return (
                              <tr key={e.id}>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDraftEffects((prev) =>
                                        prev.map((x) => (x.id === e.id ? { ...x, esPrimario: !x.esPrimario } : x)),
                                      )
                                    }
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                      e.esPrimario ? 'bg-warning-soft text-ki' : 'bg-surface-elevated text-muted'
                                    }`}
                                  >
                                    {e.esPrimario ? 'Primario' : 'Secundario'}
                                  </button>
                                </td>
                                <td className="min-w-40">
                                  <Select
                                    className="h-7 text-xs w-full"
                                    aria-label={`Cambiar efecto de ${e.efecto}`}
                                    value={e.efecto}
                                    onChange={(ev) => {
                                      const nextEf = ev.target.value;
                                      const firstOpt = KI_TECHNIQUES_DATA.efectosOpciones.find(
                                        (o) => o.efecto === nextEf,
                                      );
                                      setDraftEffects((prev) =>
                                        prev.map((x) =>
                                          x.id === e.id
                                            ? { ...x, efecto: nextEf, opcion: firstOpt?.opcion ?? '' }
                                            : x,
                                        ),
                                      );
                                    }}
                                  >
                                    {effectGroups.map((g) => (
                                      <optgroup key={g.categoria} label={g.categoria}>
                                        {g.efectos.map((efName) => (
                                          <option key={efName} value={efName}>{efName}</option>
                                        ))}
                                      </optgroup>
                                    ))}
                                  </Select>
                                </td>
                                <td className="min-w-36">
                                  <Select
                                    className="h-7 text-xs w-full"
                                    aria-label={`Cambiar opción de ${e.efecto}`}
                                    value={e.opcion}
                                    onChange={(ev) => {
                                      const nextOpt = ev.target.value;
                                      setDraftEffects((prev) =>
                                        prev.map((x) =>
                                          x.id === e.id ? { ...x, opcion: nextOpt } : x,
                                        ),
                                      );
                                    }}
                                  >
                                    {optsForRow.map((o) => (
                                      <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                                        {o.opcion} ({o.cm} CM)
                                      </option>
                                    ))}
                                  </Select>
                                </td>
                                <td className="text-center tabular-nums font-semibold">{def?.cm ?? 0}</td>
                                <td className="text-center tabular-nums text-ki font-semibold">
                                  {e.esPrimario ? (def?.costeKi1 ?? 0) : (def?.costeKi2 ?? 0)}
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    aria-label={`Quitar ${e.efecto}`}
                                    className="text-muted hover:text-danger cursor-pointer"
                                    onClick={() => setDraftEffects((prev) => prev.filter((x) => x.id !== e.id))}
                                  >
                                    ×
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Desventajas */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted">Desventajas</div>
                  <div className="flex flex-wrap gap-2">
                    <Select
                      className="h-8 text-xs flex-1 min-w-40"
                      value={selectedDisadv}
                      onChange={(e) => {
                        const dv = e.target.value;
                        setSelectedDisadv(dv);
                        const first = KI_TECHNIQUES_DATA.desventajasOpciones.find((o) => o.desventaja === dv);
                        setSelectedDisadvOpt(first?.opcion ?? '');
                      }}
                    >
                      {uniqueDisadvs.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </Select>
                    <Select
                      className="h-8 text-xs w-40"
                      value={selectedDisadvOpt}
                      onChange={(e) => setSelectedDisadvOpt(e.target.value)}
                    >
                      {disadvOptionsForSelected.map((o) => (
                        <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                          {o.opcion} ({o.cm} CM)
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setDraftDisadvs((prev) => [
                          ...prev,
                          {
                            id: `dv_${Date.now()}_${prev.length}`,
                            desventaja: selectedDisadv,
                            opcion: selectedDisadvOpt,
                          },
                        ])
                      }
                    >
                      + Desventaja
                    </Button>
                  </div>
                  {draftDisadvs.length > 0 && (
                    <div className="table-wrapper border border-border rounded-[3px] overflow-hidden">
                      <table className="anima-table text-xs">
                        <thead>
                          <tr>
                            <th>Desventaja</th>
                            <th>Opción</th>
                            <th className="text-center w-14">CM</th>
                            <th className="w-8" />
                          </tr>
                        </thead>
                        <tbody>
                          {draftDisadvs.map((d) => {
                            const optsForDv = KI_TECHNIQUES_DATA.desventajasOpciones.filter(
                              (o) => o.desventaja === d.desventaja,
                            );
                            const defDv = optsForDv.find((o) => o.opcion === d.opcion);
                            return (
                              <tr key={d.id}>
                                <td className="min-w-36">
                                  <Select
                                    className="h-7 text-xs w-full"
                                    aria-label={`Cambiar desventaja ${d.desventaja}`}
                                    value={d.desventaja}
                                    onChange={(ev) => {
                                      const nextDv = ev.target.value;
                                      const firstOpt = KI_TECHNIQUES_DATA.desventajasOpciones.find(
                                        (o) => o.desventaja === nextDv,
                                      );
                                      setDraftDisadvs((prev) =>
                                        prev.map((x) =>
                                          x.id === d.id
                                            ? { ...x, desventaja: nextDv, opcion: firstOpt?.opcion ?? '' }
                                            : x,
                                        ),
                                      );
                                    }}
                                  >
                                    {uniqueDisadvs.map((dvName) => (
                                      <option key={dvName} value={dvName}>{dvName}</option>
                                    ))}
                                  </Select>
                                </td>
                                <td className="min-w-36">
                                  <Select
                                    className="h-7 text-xs w-full"
                                    aria-label={`Cambiar opción de ${d.desventaja}`}
                                    value={d.opcion}
                                    onChange={(ev) => {
                                      const nextOpt = ev.target.value;
                                      setDraftDisadvs((prev) =>
                                        prev.map((x) =>
                                          x.id === d.id ? { ...x, opcion: nextOpt } : x,
                                        ),
                                      );
                                    }}
                                  >
                                    {optsForDv.map((o) => (
                                      <option key={`${o.fila}-${o.opcion}`} value={o.opcion}>
                                        {o.opcion} ({o.cm} CM)
                                      </option>
                                    ))}
                                  </Select>
                                </td>
                                <td className="text-center tabular-nums font-semibold text-warning">
                                  {defDv?.cm ?? 0}
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    aria-label={`Quitar ${d.desventaja}`}
                                    className="text-muted hover:text-danger cursor-pointer"
                                    onClick={() => setDraftDisadvs((prev) => prev.filter((x) => x.id !== d.id))}
                                  >
                                    ×
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <Field label="Descripción de la técnica">
                  <Textarea rows={2} value={techDesc} onChange={(e) => setTechDesc(e.target.value)} />
                </Field>
              </CardContent>
            </Card>
            </div>

            {/* Bloque derecho fiel a `09_Creación_de_Técnicas_p1.png`: Matriz AGI..VOL + Reducción CM/Ki + AM33:AM43 */}
            <div className="xl:col-span-4 space-y-4">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-xs uppercase tracking-[0.02em] text-muted">
                    Distribución de Ki y Reducciones
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Red. CM">
                      <Select className="h-8 text-xs" value={techRedCM} onChange={(e) => setTechRedCM(Number(e.target.value))}>
                        {KI_TECHNIQUES_DATA.reduccionCM.map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Red. Ki">
                      <Select className="h-8 text-xs" value={techRedKi} onChange={(e) => setTechRedKi(Number(e.target.value))}>
                        {KI_TECHNIQUES_DATA.reduccionKi.map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <div className="table-wrapper border border-border rounded-[3px] overflow-hidden">
                    <table className="anima-table text-xs">
                      <thead>
                        <tr>
                          <th>Car.</th>
                          <th className="text-center">Activar</th>
                          <th className="text-center">Mant.</th>
                          <th className="text-center">Acu.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {KI_STAT_KEYS.map((st) => (
                          <tr key={st}>
                            <th scope="row" className="font-semibold">{st}</th>
                            <td className="text-center">
                              <input
                                type="number"
                                min={0}
                                max={99}
                                aria-label={`Ki asignado a ${st}`}
                                className="inline-num-input w-12 text-xs"
                                value={techKiDist[st] ?? 0}
                                onChange={(e) =>
                                  setTechKiDist((prev) => ({ ...prev, [st]: Math.max(0, Number(e.target.value) || 0) }))
                                }
                              />
                            </td>
                            <td className="text-center">
                              <input
                                type="number"
                                min={0}
                                max={99}
                                aria-label={`Ki mantenimiento asignado a ${st}`}
                                className="inline-num-input w-12 text-xs"
                                value={techKiMantDist[st] ?? 0}
                                onChange={(e) =>
                                  setTechKiMantDist((prev) => ({ ...prev, [st]: Math.max(0, Number(e.target.value) || 0) }))
                                }
                              />
                            </td>
                            <td className="text-center tabular-nums text-muted">{ki.acumPorStat[st]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={`flex items-center justify-between text-[11px] px-2 py-1.5 rounded ${
                      kiSinRepartir === 0 ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'
                    }`}>
                      <span className="font-semibold">Ki libre</span>
                      <span className="font-mono font-bold tabular-nums">{kiSinRepartir}</span>
                    </div>
                    <div className={`flex items-center justify-between text-[11px] px-2 py-1.5 rounded ${
                      mantSinRepartir === 0 ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'
                    }`}>
                      <span className="font-semibold">Mant. libre</span>
                      <span className="font-mono font-bold tabular-nums">{mantSinRepartir}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-xs uppercase tracking-[0.02em] text-muted">
                    Validaciones AM33:AM43
                  </CardTitle>
                  {editingAsFixed ? (
                    <Badge variant="neutral">Valores fijos</Badge>
                  ) : (
                    <Badge variant={draftRules.valid ? 'success' : 'danger'}>
                      {draftRules.rules.filter((r) => r.passed).length} / 11
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="p-3">
                  {editingAsFixed ? (
                    <p className="text-[11px] text-muted leading-snug">
                      Esta técnica conserva valores fijos oficiales (CM y Ki). Usa <strong>Convertir a editable por efectos</strong> si deseas añadir/quitar efectos y validarla bajo las 11 reglas <code>AM33:AM43</code>.
                    </p>
                  ) : (
                    <>
                      <ul className="space-y-1 text-[11px]">
                        {draftRules.rules.map((r) => (
                          <li
                            key={r.code}
                            className={`flex items-start gap-1.5 rounded px-2 py-1 ${
                              r.passed ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
                            }`}
                          >
                            {r.passed ? (
                              <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <X className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span>
                              <strong className="font-mono">{r.code}:</strong> {r.label}
                              {r.detail ? ` — ${r.detail}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {!draftEval.esValida && (
                        <ul className="mt-2 text-[11px] text-danger list-disc pl-4 space-y-0.5">
                          {draftEval.errores.map((er, i) => (
                            <li key={i}>{er}</li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Cuadrícula 2 columnas de Técnicas guardadas */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle>Técnicas guardadas ({ki.tecnicas.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {ki.tecnicas.length === 0 ? (
                <p className="text-sm text-muted">Aún no has creado ninguna técnica de Ki.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  {ki.tecnicas.map((t, idx) => {
                    const raw = sheet.ki.tecnicas[idx];
                    const { rawKi, rawMant } = getTechKiBreakdown(raw);
                    const { actText, mantText } = formatKiItalicCost(rawKi, rawMant);
                    const isEditing = editingTechId === t.id;
                    return (
                      <article
                        key={t.id}
                        className={`pb-3.5 border-b border-border/80 flex flex-col gap-1.5 text-[13px] ${
                          isEditing ? 'rounded-[3px] bg-primary-soft/45 px-2.5 pt-2 -mx-2.5 border-l-2 border-l-ki' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="anima-tech-title"><strong>{t.nombre}</strong></h4>
                              {isEditing && <Badge variant="ki" className="text-[10px]">Editando</Badge>}
                            </div>
                            <div className="text-[12px] tabular-nums flex flex-wrap gap-x-4 mt-0.5">
                              <span><strong>Nivel:</strong> {t.nivel}</span>
                              <span><strong>CM:</strong> {t.cmFinal}</span>
                              <span><strong>Ki:</strong> {t.costeKiTotal}</span>
                              {t.mantenimiento > 0 && <span><strong>Mant.:</strong> {t.mantenimiento}</span>}
                              {raw?.sostenimiento && raw.sostenimiento !== 'Ninguno' && (
                                <span><strong>Sost.:</strong> {raw.sostenimiento}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Editar técnica ${t.nombre}`}
                              title="Editar técnica"
                              onClick={() => startEditTech(raw)}
                            >
                              <Pencil className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Eliminar técnica ${t.nombre}`}
                              onClick={() => deleteTechById(t.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                        {raw?.descripcion && (
                          <p className="font-display text-[13.5px] text-foreground/92 leading-snug">{raw.descripcion}</p>
                        )}
                        {(actText || mantText) && (
                          <div className="font-display italic font-bold text-[12.5px] text-foreground">
                            {actText}
                            {mantText ? ` · Mant.: ${mantText}` : ''}
                          </div>
                        )}
                        {renderTechStatStrip(raw)}
                      </article>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <CatalogPickerModal
        open={kiPickerOpen}
        onClose={() => setKiPickerOpen(false)}
        title={`Habilidades del Ki (${KI_TECHNIQUES_DATA.habilidadesKi.length})`}
        items={kiCatalog}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => toggleKi(item.title)}
      />

      <CatalogPickerModal
        open={nemPickerOpen}
        onClose={() => setNemPickerOpen(false)}
        title={`Habilidades de Némesis (${KI_TECHNIQUES_DATA.habilidadesNemesis.length})`}
        items={nemCatalog}
        showOnlyAvailableToggle
        allowOverride={sheet.permitirOmitirRequisitos}
        onPick={(item) => toggleNemesis(item.title)}
      />

      <CatalogPickerModal
        open={presetTechPickerOpen}
        onClose={() => setPresetTechPickerOpen(false)}
        title={`Técnicas de Dominio oficiales (${PRESET_KI_TECHNIQUES.total} · Core y Dominus Exxet)`}
        searchPlaceholder="Buscar técnica, escuela o efecto..."
        items={presetTechCatalog}
        groups={PRESET_KI_TECHNIQUES.escuelas}
        onPick={(item) => {
          const def = PRESET_KI_TECHNIQUES.tecnicas.find((t) => t.id === item.id);
          if (!def) return;
          togglePresetTech(def);
        }}
      />
    </div>
  );
}
