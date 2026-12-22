import * as React from 'react';
import { Dices, Flame, Heart, Play, RotateCcw, Shield, Zap } from 'lucide-react';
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

export function ModoPartidaView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const { updateActive, rollAnimaDice, diceLog, clearDiceLog } = useCharacterStore();
  const [deltaPV, setDeltaPV] = React.useState(10);

  const pvMax = computed.char.pv.total;
  const pvCur = sheet.partida.pvActual ?? pvMax;
  const fatMax = computed.char.cansancio.total;
  const fatCur = sheet.partida.cansancioActual ?? fatMax;
  const zeonMax = computed.magic.zeonMax;
  const zeonCur = sheet.partida.zeonActual ?? zeonMax;
  const kiMax = computed.ki.kiTotal;
  const kiCur = sheet.partida.kiActual ?? kiMax;

  const setPV = (val: number) =>
    updateActive((s) => ({ ...s, partida: { ...s.partida, pvActual: Math.max(-200, Math.min(pvMax, val)) } }));
  const setFat = (val: number) =>
    updateActive((s) => ({ ...s, partida: { ...s.partida, cansancioActual: Math.max(0, Math.min(fatMax, val)) } }));
  const setZeon = (val: number) =>
    updateActive((s) => ({ ...s, partida: { ...s.partida, zeonActual: Math.max(0, Math.min(zeonMax, val)) } }));
  const setKi = (val: number) =>
    updateActive((s) => ({ ...s, partida: { ...s.partida, kiActual: Math.max(0, Math.min(kiMax, val)) } }));

  const firstWeapon = computed.combat.armas[0];

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Play className="h-5 w-5 text-success" aria-hidden="true" />}
        title="Modo Partida / Combate en Vivo"
        subtitle="Rastreador rápido sincronizado con penalizadores reales de cansancio y lanzador d100 abierto de Anima"
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              updateActive((s) => ({
                ...s,
                partida: {
                  ...s.partida,
                  pvActual: pvMax,
                  cansancioActual: fatMax,
                  zeonActual: zeonMax,
                  kiActual: kiMax,
                },
              }))
            }
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Descanso completo
          </Button>
        }
      />

      {/* Barras vitales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1.5 text-danger">
                <Heart className="h-4 w-4" aria-hidden="true" /> PV
              </span>
              <span className="font-mono font-bold tabular-nums">{pvCur} / {pvMax}</span>
            </div>
            <ProgressBar value={pvCur} max={pvMax} tone={pvCur < pvMax / 3 ? 'danger' : 'success'} />
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="danger" onClick={() => setPV(pvCur - deltaPV)}>−{deltaPV}</Button>
              <Input
                type="number"
                className="h-8 text-xs text-center"
                value={deltaPV}
                onChange={(e) => setDeltaPV(Math.max(1, Number(e.target.value) || 1))}
              />
              <Button size="sm" variant="secondary" onClick={() => setPV(pvCur + deltaPV)}>+{deltaPV}</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1.5 text-warning">
                <Zap className="h-4 w-4" aria-hidden="true" /> Cansancio
              </span>
              <span className="font-mono font-bold tabular-nums">{fatCur} / {fatMax}</span>
            </div>
            <ProgressBar value={fatCur} max={fatMax} tone={fatCur <= 4 ? 'danger' : 'warning'} />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setFat(fatCur - 1)}>−1</Button>
              <Badge variant={computed.combat.fatigaPenalizador < 0 ? 'danger' : 'success'}>
                Pen {computed.combat.fatigaPenalizador}
              </Badge>
              <Button size="sm" variant="secondary" onClick={() => setFat(fatCur + 1)}>+1</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-magic">Zeón</span>
              <span className="font-mono font-bold tabular-nums">{zeonCur} / {zeonMax}</span>
            </div>
            <ProgressBar value={zeonCur} max={zeonMax} tone="magic" />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setZeon(zeonCur - 10)}>−10</Button>
              <Button size="sm" variant="outline" onClick={() => setZeon(zeonCur + computed.magic.regZeonFinal)}>
                +{computed.magic.regZeonFinal} Reg
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1.5 text-ki">
                <Flame className="h-4 w-4" aria-hidden="true" /> Ki
              </span>
              <span className="font-mono font-bold tabular-nums">{kiCur} / {kiMax}</span>
            </div>
            <ProgressBar value={kiCur} max={kiMax} tone="ki" />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setKi(kiCur - 1)}>−1</Button>
              <Button size="sm" variant="outline" onClick={() => setKi(kiCur + computed.ki.acumTotal)}>
                +{computed.ki.acumTotal} Acum
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tirador d100 abierto */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dices className="h-4 w-4 text-primary" aria-hidden="true" />
              Tirador d100 Abierto de Anima
            </CardTitle>
            {diceLog.length > 0 && (
              <Button size="sm" variant="ghost" onClick={clearDiceLog}>Limpiar</Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => rollAnimaDice('Iniciativa', firstWeapon ? firstWeapon.turnoFinal : computed.combat.sinArmas.turno)}
              >
                Turno ({firstWeapon ? firstWeapon.turnoFinal : computed.combat.sinArmas.turno})
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => rollAnimaDice('Ataque', firstWeapon ? firstWeapon.haFinal : computed.combat.sinArmas.ha)}
              >
                Ataque ({firstWeapon ? firstWeapon.haFinal : computed.combat.sinArmas.ha})
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => rollAnimaDice('Defensa', firstWeapon ? firstWeapon.hdFinal : computed.combat.sinArmas.hd)}
              >
                Defensa ({firstWeapon ? firstWeapon.hdFinal : computed.combat.sinArmas.hd})
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => rollAnimaDice('Proy. Mágica', computed.magic.proyMagOfensiva)}
              >
                Proy. Mag ({computed.magic.proyMagOfensiva})
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => rollAnimaDice('Proy. Psíquica', computed.psychic.proyPsiOfensiva)}
              >
                Proy. Psi ({computed.psychic.proyPsiOfensiva})
              </Button>
              <Button size="sm" variant="ghost" onClick={() => rollAnimaDice('d100 puro', 0)}>
                d100 puro
              </Button>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5">
              {diceLog.length === 0 ? (
                <p className="text-xs text-muted">Pulsa cualquier botón para tirar un d100 abierto (90+, 91+, ...; 1–3 pifia).</p>
              ) : (
                diceLog.map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      r.isPifia ? 'border-danger bg-danger/10' : r.isOpen ? 'border-success bg-success/10' : 'border-border bg-surface-elevated'
                    }`}
                  >
                    <div>
                      <strong>{r.label}</strong>{' '}
                      <span className="text-muted font-mono">
                        [{r.rolls.join(' + ')}] {r.modifier >= 0 ? `+ ${r.modifier}` : `- ${Math.abs(r.modifier)}`}
                      </span>
                      {r.isPifia && <Badge variant="danger" className="ml-2">PIFIA</Badge>}
                      {r.isOpen && <Badge variant="success" className="ml-2">ABIERTA</Badge>}
                    </div>
                    <strong className="text-base font-mono tabular-nums text-primary">{r.total}</strong>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
              Modificadores y notas de sesión
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Mod. Toda Acción (hoja)">
                <Input
                  type="number"
                  value={sheet.combate.modATA}
                  onChange={(e) =>
                    updateActive((s) => ({ ...s, combate: { ...s.combate, modATA: Number(e.target.value) || 0 } }))
                  }
                />
              </Field>
              <Field label="Mod. Físico (hoja)">
                <Input
                  type="number"
                  value={sheet.combate.modFisico}
                  onChange={(e) =>
                    updateActive((s) => ({ ...s, combate: { ...s.combate, modFisico: Number(e.target.value) || 0 } }))
                  }
                />
              </Field>
            </div>
            <Field label="Notas rápidas de la sesión">
              <Textarea
                rows={5}
                value={sheet.partida.notasSesion}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, partida: { ...s.partida, notasSesion: e.target.value } }))
                }
                placeholder="Estados alterados, efectos de conjuros, turnos restantes, daño localizado..."
              />
            </Field>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
