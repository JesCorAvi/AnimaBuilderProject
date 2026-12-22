import * as React from 'react';
import { ADVANTAGES_DATA, CATEGORIES_DATA, CORE_TABLES, RACES } from '@/data';
import { createBlankCharacter, computeCharacter, STAT_KEYS, type StatKey } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Field, Input, Select } from '@/ui/primitives/ui';

export function CharacterWizardDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createCharacter = useCharacterStore((s) => s.createCharacter);
  const [step, setStep] = React.useState(0);
  const [nombre, setNombre] = React.useState('');
  const [jugador, setJugador] = React.useState('');
  const [raza, setRaza] = React.useState('Humano');
  const [nephilim, setNephilim] = React.useState('');
  const [sexo, setSexo] = React.useState('Hombre');
  const [region, setRegion] = React.useState('Abel');
  const [claseSocial, setClaseSocial] = React.useState('Media / Baja');
  const [categoria, setCategoria] = React.useState('Guerrero');
  const [nivel, setNivel] = React.useState(1);
  const [stats, setStats] = React.useState<Record<StatKey, number>>({
    AGI: 7, CON: 7, DES: 7, FUE: 7, INT: 6, PER: 6, POD: 5, VOL: 6,
  });
  const [ventajas, setVentajas] = React.useState<string[]>([]);
  const [desventajas, setDesventajas] = React.useState<string[]>([]);
  const [advQuery, setAdvQuery] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setStep(0);
      setNombre('');
    }
  }, [open]);

  const draft = React.useMemo(() => {
    const base = createBlankCharacter();
    return {
      ...base,
      general: {
        ...base.general,
        nombre: nombre.trim() || 'Aventurero de Gaia',
        jugador,
        raza,
        nephilim,
        sexo,
        region,
        claseSocial,
      },
      categorias: [{ nombre: categoria, nivel: Math.max(0, nivel) }],
      stats: {
        AGI: { base: stats.AGI, mod: 0 },
        CON: { base: stats.CON, mod: 0 },
        DES: { base: stats.DES, mod: 0 },
        FUE: { base: stats.FUE, mod: 0 },
        INT: { base: stats.INT, mod: 0 },
        PER: { base: stats.PER, mod: 0 },
        POD: { base: stats.POD, mod: 0 },
        VOL: { base: stats.VOL, mod: 0 },
      },
      ventajas,
      desventajas,
    };
  }, [nombre, jugador, raza, nephilim, sexo, region, claseSocial, categoria, nivel, stats, ventajas, desventajas]);

  const preview = React.useMemo(() => computeCharacter(draft), [draft]);

  const baseRaces = RACES.filter((r) => !r.esNephilim);
  const nephilimRaces = RACES.filter((r) => r.esNephilim);

  const filteredAdvs = React.useMemo(() => {
    const q = advQuery.trim().toLowerCase();
    return ADVANTAGES_DATA.ventajasYDesventajas
      .filter((a) => !q || a.nombre.toLowerCase().includes(q) || a.tipo.toLowerCase().includes(q))
      .slice(0, 40);
  }, [advQuery]);

  const toggleAdv = (name: string, isDis: boolean) => {
    if (isDis) {
      setDesventajas((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
    } else {
      setVentajas((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
    }
  };

  const handleFinish = async () => {
    await createCharacter(draft, 'principal');
    onClose();
  };

  const steps = ['Identidad y Categoría', 'Características', 'Ventajas y Desventajas', 'Confirmar'];

  return (
    <ModalDialog open={open} onClose={onClose} title="Asistente guiado de creación" className="max-w-2xl">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
          {steps.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                i === step
                  ? 'bg-primary text-primary-foreground'
                  : i < step
                    ? 'bg-success/15 text-success'
                    : 'bg-surface-elevated text-muted'
              }`}
            >
              {i + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Nombre del personaje">
              <Input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Kaelen de Togarini"
                autoFocus
              />
            </Field>
            <Field label="Jugador">
              <Input value={jugador} onChange={(e) => setJugador(e.target.value)} placeholder="Tu nombre" />
            </Field>
            <Field label="Raza">
              <Select value={raza} onChange={(e) => setRaza(e.target.value)}>
                {baseRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Nephilim (opcional)">
              <Select value={nephilim} onChange={(e) => setNephilim(e.target.value)}>
                <option value="">Ninguno</option>
                {nephilimRaces.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </Select>
            </Field>
            <Field label="Categoría inicial">
              <Select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                {CATEGORIES_DATA.categorias.map((c) => (
                  <option key={c.nombre} value={c.nombre}>
                    {c.nombre} ({c.arquetipo2 && c.arquetipo2 !== 'Sin' ? `${c.arquetipo1} / ${c.arquetipo2}` : c.arquetipo1})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Nivel inicial">
              <Input
                type="number"
                min={0}
                max={20}
                value={nivel}
                onChange={(e) => setNivel(Number(e.target.value) || 0)}
              />
            </Field>
            <Field label="Sexo">
              <Select value={sexo} onChange={(e) => setSexo(e.target.value)}>
                {CORE_TABLES.generos.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </Select>
            </Field>
            <Field label="Región">
              <Select value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Sin especificar</option>
                {CORE_TABLES.regiones.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </Field>
            <Field label="Clase social">
              <Select value={claseSocial} onChange={(e) => setClaseSocial(e.target.value)}>
                {CORE_TABLES.clasesSociales.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated px-3.5 py-2 text-xs">
              <span>Puntos invertidos (valor 10 cuesta +1 extra según <code>Principal!D10</code>)</span>
              <Badge variant={preview.char.statPointsUsed > 60 ? 'warning' : 'primary'}>
                {preview.char.statPointsUsed} pts
              </Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STAT_KEYS.map((key) => {
                const st = preview.char.stats[key];
                return (
                  <div key={key} className="rounded-lg border border-border bg-surface-elevated p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-foreground">{key}</span>
                      <Badge variant="neutral">Final {st.final}</Badge>
                    </div>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={stats[key]}
                      aria-label={`Característica base ${key}`}
                      onChange={(e) =>
                        setStats((prev) => ({
                          ...prev,
                          [key]: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                        }))
                      }
                    />
                    <div className="text-[11px] text-muted text-center tabular-nums">
                      Bono: <strong>{st.bonus >= 0 ? `+${st.bonus}` : st.bonus}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <Input
                type="search"
                value={advQuery}
                onChange={(e) => setAdvQuery(e.target.value)}
                placeholder="Buscar ventaja o desventaja (ej. Don, Difícil de matar, Endeble)..."
                className="flex-1 min-w-52"
              />
              <Badge variant={preview.pcResumen.libres < 0 ? 'danger' : 'success'}>
                PC libres: {preview.pcResumen.libres}
              </Badge>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
              {filteredAdvs.map((item) => {
                const active = item.esDesventaja
                  ? desventajas.includes(item.nombre)
                  : ventajas.includes(item.nombre);
                return (
                  <button
                    key={`${item.fila}-${item.nombre}`}
                    type="button"
                    onClick={() => toggleAdv(item.nombre, item.esDesventaja)}
                    className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      active
                        ? item.esDesventaja
                          ? 'border-warning bg-warning/10 text-foreground'
                          : 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-surface-elevated hover:border-border-strong'
                    }`}
                  >
                    <span className="truncate">
                      <strong>{item.nombre}</strong>{' '}
                      <span className="text-muted">({item.tipo})</span>
                    </span>
                    <Badge variant={item.esDesventaja ? 'warning' : 'primary'}>
                      {item.esDesventaja ? `+${Math.abs(item.coste)}` : `-${item.coste}`} PC
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3 text-sm">
            <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{preview.resumen.nombre}</h3>
                <Badge variant="primary">Nv {preview.resumen.nivelTexto}</Badge>
              </div>
              <p className="text-xs text-muted">
                {raza}
                {nephilim ? ` · ${nephilim}` : ''} — {preview.resumen.categoriasTexto}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center">
                <div className="rounded-lg bg-surface p-2 border border-border">
                  <div className="text-[10px] text-muted uppercase">PD Totales</div>
                  <div className="font-semibold tabular-nums">{preview.dev.pdTotales}</div>
                </div>
                <div className="rounded-lg bg-surface p-2 border border-border">
                  <div className="text-[10px] text-muted uppercase">PV</div>
                  <div className="font-semibold tabular-nums">{preview.char.pv.total}</div>
                </div>
                <div className="rounded-lg bg-surface p-2 border border-border">
                  <div className="text-[10px] text-muted uppercase">Turno Nat.</div>
                  <div className="font-semibold tabular-nums">{preview.char.turnoNatural.total}</div>
                </div>
                <div className="rounded-lg bg-surface p-2 border border-border">
                  <div className="text-[10px] text-muted uppercase">PC Libres</div>
                  <div className="font-semibold tabular-nums">{preview.pcResumen.libres}</div>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted">
              Tras crear la ficha podrás repartir PDs en combate, habilidades secundarias, Ki, magia, psíquica, equipo y más.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
          <Button variant="secondary" onClick={step === 0 ? onClose : () => setStep((s) => s - 1)}>
            {step === 0 ? 'Cancelar' : 'Anterior'}
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Siguiente</Button>
          ) : (
            <Button onClick={() => void handleFinish()}>Crear personaje</Button>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
