import * as React from 'react';
import {
  AlertTriangle,
  Backpack,
  Check,
  Coins,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { loadShopCatalog } from '@/data/shop';
import { WikiHelpButton } from '@/ui/components/wiki/WikiHelpButton';
import {
  addCoins,
  canAffordPurchase,
  computeEncumbrance,
  computeItemUnitPriceMC,
  copperToWallet,
  deductCoins,
  formatCopperPrice,
  walletToCopper,
  type CharacterSheet,
  type ComputedCharacter,
  type ShopItem,
} from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { validatePortraitUrl } from '@/ui/lib/portraitUrl';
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
  Textarea,
} from '@/ui/primitives/ui';

type InvTab = 'inventario' | 'tienda';

const QUALITY_OPTIONS = [
  { value: -5, label: 'Calidad −5 (×0,5)' },
  { value: 0, label: 'Estándar +0 (×1)' },
  { value: 5, label: 'Calidad +5 (×20)' },
  { value: 10, label: 'Calidad +10 (×200)' },
];

function normSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function InventarioView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const [tab, setTab] = React.useState<InvTab>('inventario');
  const [name, setName] = React.useState('');
  const [qty, setQty] = React.useState(1);
  const [weight, setWeight] = React.useState(0);
  const [loc, setLoc] = React.useState('Mochila');

  // Estado de Tienda (carga diferida)
  const [shopItems, setShopItems] = React.useState<ShopItem[] | null>(null);
  const [shopLoading, setShopLoading] = React.useState(false);
  const [shopError, setShopError] = React.useState<string | null>(null);
  const [shopQuery, setShopQuery] = React.useState('');
  const [shopCategory, setShopCategory] = React.useState('Todas');
  const [shopQuality, setShopQuality] = React.useState(0);
  const [shopQty, setShopQty] = React.useState(1);
  const [equipOnBuy, setEquipOnBuy] = React.useState(true);
  const [feedback, setFeedback] = React.useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  React.useEffect(() => {
    if (tab !== 'tienda' || shopItems !== null || shopLoading) return;
    setShopLoading(true);
    setShopError(null);
    loadShopCatalog()
      .then((list) => setShopItems(list))
      .catch((err: unknown) =>
        setShopError(err instanceof Error ? err.message : 'No se pudo cargar la tienda.'),
      )
      .finally(() => setShopLoading(false));
  }, [tab, shopItems, shopLoading]);

  const wallet = React.useMemo(
    () => ({
      mo: sheet.general.monedasOro,
      mp: sheet.general.monedasPlata,
      mc: sheet.general.monedasCobre,
    }),
    [sheet.general.monedasOro, sheet.general.monedasPlata, sheet.general.monedasCobre],
  );
  const walletMC = walletToCopper(wallet);

  const enc = React.useMemo(
    () => computeEncumbrance(sheet.inventario, computed.char.pesoNatural, computed.char.cargaMaxima),
    [sheet.inventario, computed.char.pesoNatural, computed.char.cargaMaxima],
  );

  const setWallet = (next: { mo: number; mp: number; mc: number }) => {
    updateActive((s) => ({
      ...s,
      general: {
        ...s.general,
        monedasOro: Math.max(0, Math.floor(next.mo)),
        monedasPlata: Math.max(0, Math.floor(next.mp)),
        monedasCobre: Math.max(0, Math.floor(next.mc)),
      },
    }));
  };

  const shopCategories = React.useMemo(() => {
    if (!shopItems) return [];
    const set = new Set<string>();
    for (const it of shopItems) set.add(it.categoria);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [shopItems]);

  const filteredShop = React.useMemo(() => {
    if (!shopItems) return [];
    const q = normSearch(shopQuery.trim());
    return shopItems.filter((it) => {
      if (shopCategory !== 'Todas' && it.categoria !== shopCategory) return false;
      if (!q) return true;
      return normSearch(`${it.nombre} ${it.categoria} ${it.resumen ?? ''}`).includes(q);
    });
  }, [shopItems, shopCategory, shopQuery]);

  const isQualityApplicable = (it: ShopItem) =>
    it.tipoRef === 'arma' || it.tipoRef === 'escudo' || it.tipoRef === 'armadura' || it.tipoRef === 'yelmo';

  const acquireItem = (it: ShopItem, payWithCoins: boolean) => {
    const count = Math.max(1, Math.min(99, Math.floor(shopQty) || 1));
    const qVal = isQualityApplicable(it) ? shopQuality : 0;
    const unitMC = computeItemUnitPriceMC(it.precioMC, qVal);
    const totalCostMC = unitMC * count;

    let nextWallet = wallet;
    if (payWithCoins) {
      const res = deductCoins(wallet, totalCostMC);
      if (!res.ok) {
        setFeedback({
          tone: 'err',
          text: `Fondos insuficientes para «${it.nombre}» (${formatCopperPrice(totalCostMC)}). Te faltan ${formatCopperPrice(res.missingMC)}.`,
        });
        return;
      }
      nextWallet = res.wallet;
    }

    const equipName = it.refNombre || it.nombre;
    const calidadText = qVal !== 0 ? (qVal > 0 ? `+${qVal}` : `${qVal}`) : '';

    updateActive((s) => {
      let nextCombate = s.combate;
      if (equipOnBuy && isQualityApplicable(it)) {
        if ((it.tipoRef === 'arma' || it.tipoRef === 'escudo') && !s.combate.armas.some((w) => w.nombre === equipName && w.calidad === qVal)) {
          nextCombate = {
            ...nextCombate,
            armas: [
              ...nextCombate.armas,
              {
                id: `wp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                nombre: equipName,
                manos: 'A una mano',
                calidad: qVal,
                tamano: 'Normal',
                conocidaOverride: 'Auto',
                manoTorpe: false,
                bonoEspecialTurno: 0,
                bonoEspecialHA: 0,
                bonoEspecialHD: 0,
                bonoEspecialDano: 0,
                esEscudo: it.tipoRef === 'escudo',
              },
            ],
          };
        } else if (it.tipoRef === 'armadura') {
          nextCombate = {
            ...nextCombate,
            armaduras: [
              ...nextCombate.armaduras,
              {
                id: `ar_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                nombre: equipName,
                calidad: qVal,
              },
            ],
          };
        } else if (it.tipoRef === 'yelmo') {
          nextCombate = {
            ...nextCombate,
            yelmo: equipName,
            yelmoCalidad: qVal,
          };
        }
      }

      const nextInv = [...s.inventario];
      const existingIdx = nextInv.findIndex(
        (x) => x.nombre === it.nombre && x.calidad === calidadText,
      );
      if (existingIdx >= 0) {
        nextInv[existingIdx] = {
          ...nextInv[existingIdx],
          cantidad: nextInv[existingIdx].cantidad + count,
        };
      } else {
        nextInv.push({
          id: `it_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          nombre: it.nombre,
          cantidad: count,
          peso: it.peso,
          calidad: calidadText,
          ubicacion: equipOnBuy && isQualityApplicable(it) ? 'Equipado' : 'Mochila',
          notas: it.resumen ?? '',
        });
      }

      return {
        ...s,
        general: {
          ...s.general,
          monedasOro: nextWallet.mo,
          monedasPlata: nextWallet.mp,
          monedasCobre: nextWallet.mc,
        },
        combate: nextCombate,
        inventario: nextInv,
      };
    });

    setFeedback({
      tone: 'ok',
      text: payWithCoins
        ? `Comprado: ${count}× ${it.nombre}${calidadText ? ` (${calidadText})` : ''} por ${formatCopperPrice(totalCostMC)}.`
        : `Añadido como botín: ${count}× ${it.nombre}${calidadText ? ` (${calidadText})` : ''}.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionTitle
          icon={<Backpack className="h-4 w-4 text-primary" aria-hidden="true" />}
          title="Equipo, Monedas e Inventario"
          meta={`${enc.totalWeight.toFixed(1)} / ${enc.pesoNatural} kg`}
          actions={
            <div className="flex items-center gap-1">
              <WikiHelpButton
                slug="materiales-especiales-y-gemas"
                label="Materiales Especiales y Gemas"
              />
              <WikiHelpButton slug="fundamentos-de-artefactos" label="Artefactos Sobrenaturales" />
              <WikiHelpButton
                slug="precios-de-sol-negro-y-costes-de-poderes"
                label="Precios de Sol Negro"
              />
            </div>
          }
        />
        <div role="tablist" aria-label="Inventario y tienda" className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'inventario'}
            onClick={() => setTab('inventario')}
            className={`min-h-[34px] px-3 py-1 rounded-[2px] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'inventario'
                ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                : 'border-border-strong/60 bg-surface text-muted hover:text-foreground'
            }`}
          >
            <Backpack className="h-3.5 w-3.5" aria-hidden="true" />
            Mi inventario ({sheet.inventario.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tienda'}
            onClick={() => setTab('tienda')}
            className={`min-h-[34px] px-3 py-1 rounded-[2px] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'tienda'
                ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                : 'border-border-strong/60 bg-surface text-muted hover:text-foreground'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Tienda{shopItems ? ` (${shopItems.length})` : ''}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-primary" aria-hidden="true" />
              Monedas
            </CardTitle>
            <Badge variant="neutral" className="tabular-nums">
              Total: {formatCopperPrice(walletMC)}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2.5">
              <Field label="Oro (MO)">
                <Input
                  type="number"
                  min={0}
                  value={sheet.general.monedasOro}
                  onChange={(e) => setWallet({ ...wallet, mo: Number(e.target.value) || 0 })}
                />
              </Field>
              <Field label="Plata (MP)">
                <Input
                  type="number"
                  min={0}
                  value={sheet.general.monedasPlata}
                  onChange={(e) => setWallet({ ...wallet, mp: Number(e.target.value) || 0 })}
                />
              </Field>
              <Field label="Cobre (MC)">
                <Input
                  type="number"
                  min={0}
                  value={sheet.general.monedasCobre}
                  onChange={(e) => setWallet({ ...wallet, mc: Number(e.target.value) || 0 })}
                />
              </Field>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setWallet(addCoins(wallet, 1000))}>
                +1 MO
              </Button>
              <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setWallet(addCoins(wallet, 100))}>
                +10 MP
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px]"
                disabled={!canAffordPurchase(wallet, 100)}
                onClick={() => {
                  const res = deductCoins(wallet, 100);
                  if (res.ok) setWallet(res.wallet);
                }}
              >
                −10 MP
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-[11px] ml-auto"
                onClick={() => setWallet(copperToWallet(walletMC))}
                title="Convierte monedas sueltas a oro/plata/cobre exactos"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Cambio óptimo
              </Button>
            </div>

            <p className="text-[10.5px] text-muted">
              Equivalencia oficial: <strong>1 MO = 100 MP = 1.000 MC</strong> · <strong>1 MP = 10 MC</strong>.
            </p>

            {(sheet.general.monedasOroTexto || sheet.general.monedasPlataTexto || sheet.general.monedasCobreTexto) && (
              <p className="text-[11px] text-warning">
                Texto literal importado de Excel:{' '}
                {[
                  sheet.general.monedasOroTexto ? `Oro "${sheet.general.monedasOroTexto}"` : '',
                  sheet.general.monedasPlataTexto ? `Plata "${sheet.general.monedasPlataTexto}"` : '',
                  sheet.general.monedasCobreTexto ? `Cobre "${sheet.general.monedasCobreTexto}"` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Capacidad de Carga</CardTitle>
            <Badge
              variant={
                enc.status === 'exceso'
                  ? 'danger'
                  : enc.status === 'sobrepeso'
                    ? 'warning'
                    : 'success'
              }
            >
              {enc.status === 'exceso'
                ? 'Exceso de carga'
                : enc.status === 'sobrepeso'
                  ? 'Sobrepeso'
                  : 'Carga ligera'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline justify-between text-xs tabular-nums">
              <span className="text-muted">Peso total transportado</span>
              <strong className="text-foreground">
                {enc.totalWeight.toFixed(1)} / {enc.pesoNatural} kg{' '}
                <span className="font-normal text-muted">(máx {enc.cargaMaxima} kg)</span>
              </strong>
            </div>
            <ProgressBar
              value={enc.totalWeight}
              max={enc.cargaMaxima}
              tone={enc.status === 'exceso' ? 'danger' : enc.status === 'sobrepeso' ? 'warning' : 'success'}
            />
            <p className={`text-[11px] flex items-start gap-1.5 ${enc.status === 'exceso' ? 'text-danger' : enc.status === 'sobrepeso' ? 'text-warning' : 'text-muted'}`}>
              {enc.status !== 'normal' && <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />}
              <span>{enc.note}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div
          role={feedback.tone === 'err' ? 'alert' : 'status'}
          className={`rounded-[2px] border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
            feedback.tone === 'err'
              ? 'border-danger/35 bg-danger-soft text-danger'
              : 'border-success/35 bg-success-soft text-success'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {feedback.tone === 'ok' ? <Check className="h-3.5 w-3.5 shrink-0" /> : <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] underline cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {tab === 'tienda' ? (
        <Card>
          <CardHeader className="pb-2.5 flex-wrap gap-2">
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
              Tienda y Equipo
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex items-center gap-1">
                <span className="text-muted">Cant.:</span>
                <Input
                  type="number"
                  min={1}
                  max={99}
                  value={shopQty}
                  onChange={(e) => setShopQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                  className="h-7 w-14 text-xs text-center"
                />
              </label>
              <select
                aria-label="Calidad de equipo"
                value={shopQuality}
                onChange={(e) => setShopQuality(Number(e.target.value))}
                className="h-7 rounded-[2px] border border-border-strong bg-surface px-2 text-xs text-foreground"
              >
                {QUALITY_OPTIONS.map((q) => (
                  <option key={q.value} value={q.value}>
                    {q.label}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={equipOnBuy}
                  onChange={(e) => setEquipOnBuy(e.target.checked)}
                />
                Equipar armas/armaduras
              </label>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  value={shopQuery}
                  onChange={(e) => setShopQuery(e.target.value)}
                  placeholder="Buscar armas, armaduras, raciones, venenos, monturas…"
                  className="pl-8 h-8 text-xs"
                  aria-label="Buscar artículos en la tienda"
                />
              </div>
              <span className="text-[11px] text-muted tabular-nums">
                {shopItems ? `${filteredShop.length} de ${shopItems.length}` : ''}
              </span>
            </div>

            {shopCategories.length > 0 && (
              <div className="flex items-center gap-1 overflow-x-auto sm:flex-wrap pb-1">
                {['Todas', ...shopCategories].map((cat) => {
                  const active = shopCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setShopCategory(cat)}
                      className={`px-2 py-1 rounded-[2px] border text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                          : 'border-border-strong/60 bg-surface text-muted hover:text-foreground'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {shopLoading ? (
              <p className="py-8 text-center text-xs text-muted">Cargando catálogo de la tienda…</p>
            ) : shopError ? (
              <p className="py-6 text-center text-xs text-danger">{shopError}</p>
            ) : filteredShop.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">Sin artículos que coincidan con tu búsqueda.</p>
            ) : (
              <div className="table-wrapper max-h-[min(65vh,36rem)] overflow-y-auto" role="region" tabIndex={0} aria-label="Catálogo de la tienda">
                <table className="anima-table text-xs w-full">
                  <thead className="sticky top-0 z-10">
                    <tr>
                      <th className="text-left">Artículo</th>
                      <th className="text-left hidden sm:table-cell">Categoría</th>
                      <th className="text-center w-12" title="Disponibilidad: C (Común), B (Limitada), A (Rara)">Disp.</th>
                      <th className="text-right w-16">Peso</th>
                      <th className="text-right w-28">Precio</th>
                      <th className="text-right w-36">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {filteredShop.map((it) => {
                      const qVal = isQualityApplicable(it) ? shopQuality : 0;
                      const unitMC = computeItemUnitPriceMC(it.precioMC, qVal);
                      const totalMC = unitMC * Math.max(1, Math.min(99, Math.floor(shopQty) || 1));
                      const affordable = canAffordPurchase(wallet, totalMC);
                      return (
                        <tr key={it.id}>
                          <th scope="row" className="text-left font-medium">
                            <div className="leading-tight">
                              {it.nombre}{' '}
                              {it.estimado && (
                                <span
                                  title="Precio orientativo coherente con artículos similares"
                                  className="text-[9.5px] font-normal text-muted border border-border px-1 rounded-[2px] ml-0.5"
                                >
                                  Est.
                                </span>
                              )}
                            </div>
                            {it.resumen && (
                              <div className="text-[10.5px] font-normal text-muted truncate max-w-xs">
                                {it.resumen}
                              </div>
                            )}
                          </th>
                          <td className="text-muted text-[11px] hidden sm:table-cell">{it.categoria}</td>
                          <td className="text-center">
                            <Badge variant={it.disponibilidad === 'C' ? 'success' : it.disponibilidad === 'B' ? 'warning' : 'danger'}>
                              {it.disponibilidad}
                            </Badge>
                          </td>
                          <td className="text-right">{it.peso > 0 ? `${it.peso} kg` : '—'}</td>
                          <td className="text-right font-semibold">
                            {formatCopperPrice(totalMC)}
                            {shopQty > 1 && (
                              <div className="text-[9.5px] font-normal text-muted">
                                ({formatCopperPrice(unitMC)} c/u)
                              </div>
                            )}
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                size="sm"
                                className="h-7 px-2 text-[11px]"
                                disabled={!affordable}
                                title={affordable ? `Comprar por ${formatCopperPrice(totalMC)}` : 'Fondos insuficientes'}
                                onClick={() => acquireItem(it, true)}
                              >
                                Comprar
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-1.5 text-[10.5px]"
                                title="Añadir sin descontar monedas (botín o equipo inicial)"
                                onClick={() => acquireItem(it, false)}
                              >
                                Botín
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-[10.5px] text-muted">
              Disponibilidad: <strong>C</strong> Común · <strong>B</strong> Rara/Limitada · <strong>A</strong> Muy rara/Exótica. Los artículos marcados <em>Est.</em> tienen un precio estimado coherente con el resto del catálogo.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Añadir objeto manual</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end">
              <Field label="Objeto" className="sm:col-span-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Cuerda de cáñamo" />
              </Field>
              <Field label="Cant.">
                <Input type="number" min={0} value={qty} onChange={(e) => setQty(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Peso (kg)">
                <Input type="number" min={0} step={0.1} value={weight} onChange={(e) => setWeight(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Ubicación">
                <Input value={loc} onChange={(e) => setLoc(e.target.value)} />
              </Field>
              <Button
                onClick={() => {
                  if (!name.trim()) return;
                  updateActive((s) => ({
                    ...s,
                    inventario: [
                      ...s.inventario,
                      {
                        id: `it_${Date.now()}`,
                        nombre: name.trim(),
                        cantidad: qty,
                        peso: weight,
                        calidad: '',
                        ubicacion: loc || 'Mochila',
                        notas: '',
                      },
                    ],
                  }));
                  setName('');
                  setQty(1);
                  setWeight(0);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Añadir
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Objetos ({sheet.inventario.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {sheet.inventario.length === 0 ? (
                <p className="p-4 text-xs text-muted">
                  El inventario está vacío. Añade objetos manualmente o abre la{' '}
                  <button type="button" onClick={() => setTab('tienda')} className="underline text-primary cursor-pointer">
                    Tienda
                  </button>.
                </p>
              ) : (
                <div className="table-wrapper border-0 rounded-none" role="region" tabIndex={0} aria-label="Lista de inventario">
                  <table className="anima-table">
                    <thead>
                      <tr>
                        <th>Objeto</th>
                        <th>Cant.</th>
                        <th>Peso ud.</th>
                        <th>Total kg</th>
                        <th>Ubicación</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {sheet.inventario.map((it, idx) => (
                        <tr key={it.id}>
                          <th scope="row">
                            {it.nombre}{' '}
                            {it.calidad && <span className="text-[10.5px] font-normal text-muted">({it.calidad})</span>}
                          </th>
                          <td>
                            <Input
                              type="number"
                              min={0}
                              className="w-16 h-7 text-xs text-center"
                              value={it.cantidad}
                              onChange={(e) =>
                                updateActive((s) => {
                                  const next = [...s.inventario];
                                  next[idx] = { ...next[idx], cantidad: Math.max(0, Number(e.target.value) || 0) };
                                  return { ...s, inventario: next };
                                })
                              }
                            />
                          </td>
                          <td className="tabular-nums">{it.peso}</td>
                          <td className="tabular-nums font-medium">{(it.peso * it.cantidad).toFixed(1)}</td>
                          <td className="text-muted text-xs">{it.ubicacion}</td>
                          <td className="text-right">
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Eliminar ${it.nombre}`}
                              onClick={() =>
                                updateActive((s) => ({ ...s, inventario: s.inventario.filter((x) => x.id !== it.id) }))
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {(sheet.general.artefactos?.length ?? 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Artefactos ({sheet.general.artefactos?.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {sheet.general.artefactos?.map((art) => (
                  <div key={art.id} className="pb-2 border-b border-border/60 last:border-b-0 last:pb-0">
                    <div className="font-semibold text-foreground">{art.nombre}</div>
                    {art.descripcion && (
                      <p className="text-muted leading-snug mt-0.5 whitespace-pre-line">{art.descripcion}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {(sheet.general.titulos || sheet.general.contactos || sheet.general.joyasYOtros || sheet.general.particularidades || (validatePortraitUrl(sheet.general.imagenAdicionalDataUrl).valid && Boolean(sheet.general.imagenAdicionalDataUrl))) && (
            <Card>
              <CardHeader><CardTitle>Títulos, contactos, particularidades y notas de General</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {sheet.general.titulos && (
                  <div>
                    <div className="font-semibold text-muted uppercase text-[10px]">Títulos y Posesiones</div>
                    <p className="whitespace-pre-line text-foreground mt-0.5">{sheet.general.titulos}</p>
                  </div>
                )}
                {sheet.general.contactos && (
                  <div>
                    <div className="font-semibold text-muted uppercase text-[10px]">Contactos</div>
                    <p className="whitespace-pre-line text-foreground mt-0.5">{sheet.general.contactos}</p>
                  </div>
                )}
                {sheet.general.joyasYOtros && (
                  <div>
                    <div className="font-semibold text-muted uppercase text-[10px]">Joyas y otros</div>
                    <p className="whitespace-pre-line text-foreground mt-0.5">{sheet.general.joyasYOtros}</p>
                  </div>
                )}
                {sheet.general.particularidades && (
                  <div>
                    <div className="font-semibold text-muted uppercase text-[10px]">Particularidades</div>
                    <p className="whitespace-pre-line text-foreground mt-0.5">{sheet.general.particularidades}</p>
                  </div>
                )}
                {sheet.general.imagenAdicionalDataUrl && validatePortraitUrl(sheet.general.imagenAdicionalDataUrl).valid && (
                  <div className="md:col-span-2">
                    <div className="font-semibold text-muted uppercase text-[10px] mb-1">Imagen adicional (enlace externo)</div>
                    <img
                      src={sheet.general.imagenAdicionalDataUrl}
                      alt={`Imagen adicional de ${sheet.general.nombre}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="max-h-56 rounded-[3px] border border-border object-contain bg-surface-elevated"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(sheet.notas.extraExcel?.length ?? 0) > 0 && (
            <Card>
              <CardHeader><CardTitle>Anotaciones libres importadas de Excel</CardTitle></CardHeader>
              <CardContent className="text-xs space-y-1">
                {sheet.notas.extraExcel?.map((ex, i) => (
                  <div key={`${ex.hoja}-${ex.celda}-${i}`} className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-muted">{ex.hoja}!{ex.celda}</span>
                    <span className="text-foreground">{ex.valor}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Notas de equipo y combate</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                rows={3}
                value={sheet.notas.equipoCombate}
                onChange={(e) => updateActive((s) => ({ ...s, notas: { ...s.notas, equipoCombate: e.target.value } }))}
                placeholder="Artefactos, propiedades especiales, equipo guardado en montura o base..."
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
