import * as React from 'react';
import { Check, Flame, Plus, Sparkles, Trash2, X } from 'lucide-react';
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
  const [subTab, setSubTab] = React.useState<'resumen' | 'tecnicas'>('resumen');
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
      id: 'draft',
      nombre: techName || 'Técnica sin nombre',
      nivel: techLevel,
      descripcion: techDesc,
      mantenida: techMantenida,
      sostenimiento: techSostenimiento,
      combinable: techCombinable,
      ataduraElemental: techAtadura,
      efectos: draftEffects,
      desventajas: draftDisadvs,
      elementos: techAtadura ? [techAtadura] : [],
      reduccionCM: techRedCM,
      reduccionKi: techRedKi,
      kiDistribuido: techKiDist,
      kiMantDistribuido: techKiMantDist,
    }),
    [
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
    () => Object.values(techKiDist).reduce((a, b) => a + (Number(b) || 0), 0),
    [techKiDist],
  );
  const mantAsignado = React.useMemo(
    () => Object.values(techKiMantDist).reduce((a, b) => a + (Number(b) || 0), 0),
    [techKiMantDist],
  );
  const kiSinRepartir = draftEval.costeKiTotal - kiAsignado;
  const mantSinRepartir = draftEval.mantenimiento - mantAsignado;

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

  const renderTechStatStrip = (techRaw?: KiTechnique) => {
    const { rawKi, rawMant, hasAny } = getTechKiBreakdown(techRaw);
    if (!hasAny) {
      return (
        <div className="text-[10px] text-warning bg-warning-soft/50 rounded px-2 py-1">
          Sin desglose de Ki por característica asignado.
        </div>
      );
    }
    return (
      <div className="grid grid-cols-6 gap-1 text-center text-[10px] tabular-nums">
        {KI_STAT_KEYS.map((st) => {
          const val = rawKi[st] ?? 0;
          const mant = rawMant[st] ?? 0;
          return (
            <div
              key={st}
              className={`rounded border py-1 px-0.5 ${
                val > 0 ? 'border-ki/40 bg-warning-soft/50 text-foreground' : 'border-border/60 bg-surface/50 text-muted'
              }`}
              title={mant > 0 ? `${st}: ${val} Ki (Mant. ${mant})` : `${st}: ${val} Ki`}
            >
              <div className="text-[9px] font-bold text-muted">{st}</div>
              <div className={`font-bold leading-tight ${val > 0 ? 'text-ki' : ''}`}>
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
              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">Puntos de CM</span>
                    <span className={`font-mono font-bold tabular-nums ${ki.excesoCM ? 'text-danger' : 'text-foreground'}`}>
                      Usado {ki.cmUsado} / Total {ki.cmTotal}
                    </span>
                  </div>
                  <ProgressBar value={ki.cmUsado} max={ki.cmTotal} tone={ki.excesoCM ? 'danger' : 'ki'} />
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ki.tecnicas.map((t, idx) => (
                      <div key={t.id} className="rounded-[3px] border border-border bg-surface-elevated/40 p-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <strong className="text-xs text-foreground block truncate">{t.nombre}</strong>
                            {sheet.ki.tecnicas[idx]?.escuela && (
                              <span className="text-[10px] text-muted">{sheet.ki.tecnicas[idx].escuela}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Badge variant="ki" className="font-mono text-[10px]">Nv {t.nivel}</Badge>
                            <button
                              type="button"
                              aria-label={`Quitar técnica ${t.nombre}`}
                              className="text-muted hover:text-danger cursor-pointer p-0.5"
                              onClick={() =>
                                updateActive((s) => ({
                                  ...s,
                                  ki: { ...s.ki, tecnicas: s.ki.tecnicas.filter((x) => x.id !== t.id) },
                                }))
                              }
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-center text-[10px] tabular-nums bg-surface rounded border border-border py-1">
                          <div><div className="text-muted">CM</div><div className="font-bold">{t.cmFinal}</div></div>
                          <div><div className="text-muted">Ki Total</div><div className="font-bold text-ki">{t.costeKiTotal}</div></div>
                          <div><div className="text-muted">Mant.</div><div className="font-bold">{t.mantenimiento}</div></div>
                        </div>
                        {renderTechStatStrip(sheet.ki.tecnicas[idx])}
                        {sheet.ki.tecnicas[idx]?.descripcion && (
                          <p className="text-[11px] text-muted line-clamp-2">{sheet.ki.tecnicas[idx].descripcion}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* SUB-PESTAÑA: Creación de Técnicas fiel a `09_Creación_de_Técnicas_p1.png` */
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Bloque izquierdo: Cabecera + Efectos + Desventajas + Descripción */}
            <Card className="xl:col-span-8">
              <CardHeader className="py-3.5">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-ki" aria-hidden="true" />
                  Creador de Técnicas de Ki
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPresetTechPickerOpen(true)}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Elegir técnica oficial ({PRESET_KI_TECHNIQUES.total})
                  </Button>
                  <Badge variant={draftEval.esValida ? 'success' : 'danger'} className="font-mono">
                    CM: {draftEval.cmFinal} (base {draftEval.cmBase})
                  </Badge>
                  <Badge variant="ki" className="font-mono">Ki: {draftEval.costeKiTotal}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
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
                    disabled={!draftRules.valid && !sheet.permitirOmitirRequisitos}
                    onClick={() => {
                      const next: KiTechnique = {
                        ...draftTech,
                        id: `tech_${Date.now()}`,
                        nombre: techName.trim() || 'Nueva Técnica',
                      };
                      updateActive((s) => ({ ...s, ki: { ...s.ki, tecnicas: [...s.ki.tecnicas, next] } }));
                      setTechName('');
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
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Guardar técnica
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
                            const def = KI_TECHNIQUES_DATA.efectosOpciones.find(
                              (o) => o.efecto === e.efecto && o.opcion === e.opcion,
                            );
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
                                <td className="font-medium">{e.efecto}</td>
                                <td className="text-muted">{e.opcion}</td>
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
                  <div className="flex flex-wrap gap-1.5">
                    {draftDisadvs.map((d) => (
                      <Badge key={d.id} variant="warning" className="gap-1">
                        {d.desventaja} ({d.opcion})
                        <button
                          type="button"
                          className="cursor-pointer hover:text-danger"
                          onClick={() => setDraftDisadvs((prev) => prev.filter((x) => x.id !== d.id))}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <Field label="Descripción de la técnica">
                  <Textarea rows={2} value={techDesc} onChange={(e) => setTechDesc(e.target.value)} />
                </Field>
              </CardContent>
            </Card>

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
                  <Badge variant={draftRules.valid ? 'success' : 'danger'}>
                    {draftRules.rules.filter((r) => r.passed).length} / 11
                  </Badge>
                </CardHeader>
                <CardContent className="p-3">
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ki.tecnicas.map((t, idx) => (
                    <div key={t.id} className="rounded-[3px] bg-surface-elevated/50 p-4 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="text-sm">{t.nombre}</strong>
                          <Badge variant="ki">Nv {t.nivel}</Badge>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Eliminar técnica ${t.nombre}`}
                          onClick={() =>
                            updateActive((s) => ({
                              ...s,
                              ki: { ...s.ki, tecnicas: s.ki.tecnicas.filter((x) => x.id !== t.id) },
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] tabular-nums border-y border-border/80 py-1.5">
                        <div><div className="text-muted">CM</div><div className="font-bold">{t.cmFinal}</div></div>
                        <div><div className="text-muted">Ki Total</div><div className="font-bold text-ki">{t.costeKiTotal}</div></div>
                        <div><div className="text-muted">Mant.</div><div className="font-bold">{t.mantenimiento}</div></div>
                        <div><div className="text-muted">Sost.</div><div className="font-bold">{sheet.ki.tecnicas[idx]?.sostenimiento ?? 'Ning.'}</div></div>
                      </div>
                      {renderTechStatStrip(sheet.ki.tecnicas[idx])}
                      {sheet.ki.tecnicas[idx]?.descripcion && (
                        <p className="text-xs text-muted">{sheet.ki.tecnicas[idx].descripcion}</p>
                      )}
                    </div>
                  ))}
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
        }}
      />
    </div>
  );
}
