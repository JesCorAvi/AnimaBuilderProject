import * as React from 'react';
import { Backpack, Coins, Plus, Trash2 } from 'lucide-react';
import { type CharacterSheet, type ComputedCharacter } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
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

export function InventarioView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);
  const [name, setName] = React.useState('');
  const [qty, setQty] = React.useState(1);
  const [weight, setWeight] = React.useState(0);
  const [loc, setLoc] = React.useState('Mochila');

  const totalWeight = sheet.inventario.reduce((acc, it) => acc + it.peso * it.cantidad, 0);
  const overloaded = totalWeight > computed.char.pesoNatural;

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Backpack className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Equipo e Inventario"
        subtitle="Hoja General — control de monedas, carga transportada y capacidad máxima por Fuerza"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-primary" aria-hidden="true" />
              Monedas
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3">
            <Field label="Oro (MO)">
              <Input
                type="number"
                min={0}
                value={sheet.general.monedasOro}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, monedasOro: Number(e.target.value) || 0 } }))}
              />
            </Field>
            <Field label="Plata (MP)">
              <Input
                type="number"
                min={0}
                value={sheet.general.monedasPlata}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, monedasPlata: Number(e.target.value) || 0 } }))}
              />
            </Field>
            <Field label="Cobre (MC)">
              <Input
                type="number"
                min={0}
                value={sheet.general.monedasCobre}
                onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, monedasCobre: Number(e.target.value) || 0 } }))}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Capacidad de Carga</CardTitle>
            <Badge variant={overloaded ? 'warning' : 'success'}>
              {totalWeight.toFixed(1)} / {computed.char.pesoNatural} kg (máx {computed.char.cargaMaxima} kg)
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            <ProgressBar
              value={totalWeight}
              max={computed.char.cargaMaxima}
              tone={totalWeight > computed.char.cargaMaxima ? 'danger' : overloaded ? 'warning' : 'success'}
            />
            <p className="text-[11px] text-muted">
              Hasta {computed.char.pesoNatural} kg sin penalizador de carga; máximo puntual {computed.char.cargaMaxima} kg.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Añadir objeto</CardTitle>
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
            <p className="p-4 text-xs text-muted">El inventario está vacío.</p>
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
                      <th scope="row">{it.nombre}</th>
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
    </div>
  );
}
