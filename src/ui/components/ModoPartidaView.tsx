import * as React from 'react';
import { Dices, Flame, Heart, RotateCcw, Shield, Zap } from 'lucide-react';
import { type CharacterSheet, type ComputedCharacter, type ResistanceKey } from '@/engine';
import { useCharacterStore } from '@/store/useCharacterStore';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  const updateActive = useCharacterStore((s) => s.updateActive);
  const rollAnimaDice = useCharacterStore((s) => s.rollAnimaDice);
  const diceLog = useCharacterStore((s) => s.diceLog);
  const clearDiceLog = useCharacterStore((s) => s.clearDiceLog);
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
    <div className="space-y-4">
      <SectionTitle
        title="Modo Partida"
        meta="Controles en mesa y d100 abierto"
        actions={
          <Button
            variant="outline"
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

      {/* Contadores vitales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-danger flex items-center gap-1.5">
                <Heart className="h-4 w-4" aria-hidden="true" /> PV
              </span>
              <span className="text-xl font-bold tabular-nums">{pvCur} <span className="text-sm font-normal text-muted">/ {pvMax}</span></span>
            </div>
            <ProgressBar value={pvCur} max={pvMax} tone={pvCur < pvMax / 3 ? 'danger' : 'success'} />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="danger" onClick={() => setPV(pvCur - deltaPV)}>−{deltaPV}</Button>
              <Input
                type="number"
                aria-label="Cantidad de PV"
                className="h-8 w-16 text-xs text-center px-1"
                value={deltaPV}
                onChange={(e) => setDeltaPV(Math.max(1, Number(e.target.value) || 1))}
              />
              <Button size="sm" variant="secondary" onClick={() => setPV(pvCur + deltaPV)}>+{deltaPV}</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-warning flex items-center gap-1.5">
                <Zap className="h-4 w-4" aria-hidden="true" /> Cansancio
              </span>
              <span className="text-xl font-bold tabular-nums">{fatCur} <span className="text-sm font-normal text-muted">/ {fatMax}</span></span>
            </div>
            <ProgressBar value={fatCur} max={fatMax} tone={fatCur <= 4 ? 'danger' : 'warning'} />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setFat(fatCur - 1)}>−1</Button>
              <Badge variant={computed.combat.fatigaPenalizador < 0 ? 'danger' : 'success'}>
                Pen. {computed.combat.fatigaPenalizador}
              </Badge>
              <Button size="sm" variant="secondary" onClick={() => setFat(fatCur + 1)}>+1</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-magic">Zeón</span>
              <span className="text-xl font-bold tabular-nums">{zeonCur} <span className="text-sm font-normal text-muted">/ {zeonMax}</span></span>
            </div>
            <ProgressBar value={zeonCur} max={zeonMax} tone="magic" />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setZeon(zeonCur - 10)}>−10</Button>
              <Button size="sm" variant="outline" onClick={() => setZeon(zeonCur + computed.magic.regZeonFinal)}>
                +{computed.magic.regZeonFinal} Reg.
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ki flex items-center gap-1.5">
                <Flame className="h-4 w-4" aria-hidden="true" /> Ki
              </span>
              <span className="text-xl font-bold tabular-nums">{kiCur} <span className="text-sm font-normal text-muted">/ {kiMax}</span></span>
            </div>
            <ProgressBar value={kiCur} max={kiMax} tone="ki" />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="secondary" onClick={() => setKi(kiCur - 1)}>−1</Button>
              <Button size="sm" variant="outline" onClick={() => setKi(kiCur + computed.ki.acumTotal)}>
                +{computed.ki.acumTotal} Acum.
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tiradas rápidas + Historial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dices className="h-4 w-4 text-primary" aria-hidden="true" />
                Ataques, Defensas y Proyecciones
              </CardTitle>
              <span className="text-[11px] text-muted">d100 abierto</span>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => rollAnimaDice('Iniciativa', firstWeapon ? firstWeapon.turnoFinal : computed.combat.sinArmas.turno)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-muted">Turno</div>
                <div className="text-xl font-semibold tabular-nums">{firstWeapon ? firstWeapon.turnoFinal : computed.combat.sinArmas.turno}</div>
              </button>
              <button
                type="button"
                onClick={() => rollAnimaDice('Ataque', firstWeapon ? firstWeapon.haFinal : computed.combat.sinArmas.ha)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-muted">Ataque</div>
                <div className="text-xl font-semibold text-primary tabular-nums">{firstWeapon ? firstWeapon.haFinal : computed.combat.sinArmas.ha}</div>
              </button>
              <button
                type="button"
                onClick={() => rollAnimaDice('Defensa', firstWeapon ? firstWeapon.hdFinal : computed.combat.sinArmas.hd)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-muted">Defensa</div>
                <div className="text-xl font-semibold tabular-nums">{firstWeapon ? firstWeapon.hdFinal : computed.combat.sinArmas.hd}</div>
              </button>
              <button
                type="button"
                onClick={() => rollAnimaDice('Proy. Mágica', computed.magic.proyMagOfensiva)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-magic">Proy. Mágica</div>
                <div className="text-xl font-semibold text-magic tabular-nums">{computed.magic.proyMagOfensiva}</div>
              </button>
              <button
                type="button"
                onClick={() => rollAnimaDice('Proy. Psíquica', computed.psychic.proyPsiOfensiva)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-psychic">Proy. Psíquica</div>
                <div className="text-xl font-semibold text-psychic tabular-nums">{computed.psychic.proyPsiOfensiva}</div>
              </button>
              <button
                type="button"
                onClick={() => rollAnimaDice('d100 puro', 0)}
                className="rounded-[2px] border border-border p-2.5 text-left hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <div className="text-[11px] text-muted">Dado libre</div>
                <div className="text-xl font-semibold tabular-nums">d100</div>
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
                Resistencias rápidas
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-5 gap-2">
              {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
                <button
                  key={rk}
                  type="button"
                  onClick={() => rollAnimaDice(rk, computed.char.resistencias[rk].total)}
                  className="rounded-[2px] border border-border p-2 text-center hover:border-primary hover:bg-surface-elevated cursor-pointer transition-colors"
                >
                  <div className="text-[11px] font-mono text-muted">{rk}</div>
                  <div className="text-lg font-semibold tabular-nums">{computed.char.resistencias[rk].total}</div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Historial de tiradas</CardTitle>
              {diceLog.length > 0 && (
                <Button size="sm" variant="ghost" onClick={clearDiceLog}>Limpiar</Button>
              )}
            </CardHeader>
            <CardContent className="max-h-64 overflow-y-auto p-0 divide-y divide-border">
              {diceLog.length === 0 ? (
                <p className="p-5 text-sm text-muted">Pulsa cualquier tarjeta de combate o resistencia para lanzar 1d100 abierto.</p>
              ) : (
                diceLog.map((r) => (
                  <div key={r.id} className="px-5 py-3 flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <div className="font-medium flex items-center gap-2">
                        <span>{r.label}</span>
                        {r.isPifia && <Badge variant="danger">PIFIA</Badge>}
                        {r.isOpen && <Badge variant="success">ABIERTA</Badge>}
                      </div>
                      <div className="text-xs font-mono text-muted truncate">
                        [{r.rolls.join(' + ')}] {r.modifier >= 0 ? `+ ${r.modifier}` : `− ${Math.abs(r.modifier)}`}
                      </div>
                    </div>
                    <strong className="text-xl font-bold font-mono tabular-nums text-primary shrink-0">
                      {r.total}
                    </strong>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Notas de sesión</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                value={sheet.partida.notasSesion}
                onChange={(e) =>
                  updateActive((s) => ({ ...s, partida: { ...s.partida, notasSesion: e.target.value } }))
                }
                placeholder="Estados alterados, efectos activos, turnos..."
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
