import { Activity, Shield } from 'lucide-react';
import { CORE_TABLES } from '@/data';
import { STAT_KEYS, type CharacterSheet, type ComputedCharacter, type ResistanceKey } from '@/engine';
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
  SectionTitle,
  Select,
  ToggleSwitch,
} from '@/ui/primitives/ui';

const STAT_LABELS: Record<(typeof STAT_KEYS)[number], string> = {
  AGI: 'Agilidad',
  CON: 'Constitución',
  DES: 'Destreza',
  FUE: 'Fuerza',
  INT: 'Inteligencia',
  PER: 'Percepción',
  POD: 'Poder',
  VOL: 'Voluntad',
};

const RES_LABELS: Record<ResistanceKey, string> = {
  RF: 'Resistencia Física (RF)',
  RE: 'Resistencia a Enfermedades (RE)',
  RV: 'Resistencia a Venenos (RV)',
  RM: 'Resistencia Mágica (RM)',
  RP: 'Resistencia Psíquica (RP)',
};

export function CaracteristicasView({
  sheet,
  computed,
}: {
  sheet: CharacterSheet;
  computed: ComputedCharacter;
}) {
  const updateActive = useCharacterStore((s) => s.updateActive);

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<Activity className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Características y Resistencias"
        subtitle="Hoja Principal — todos los totales incluyen desglose transparente hacia celdas de Ficha Anima v8.7.0.xlsm"
      />

      {/* Tabla de características */}
      <Card>
        <CardHeader>
          <CardTitle>Características Primarias</CardTitle>
          <Badge variant="primary">Puntos usados: {computed.char.statPointsUsed}</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="table-wrapper border-0 rounded-none" role="region" tabIndex={0} aria-label="Tabla de características">
            <table className="anima-table">
              <thead>
                <tr>
                  <th>Característica</th>
                  <th>Base</th>
                  <th>Raza / Nephilim</th>
                  <th>+1 Nivel (H50:J53)</th>
                  <th>Mod. Temp.</th>
                  <th>Final</th>
                  <th>Bono</th>
                  <th>Desglose</th>
                </tr>
              </thead>
              <tbody>
                {STAT_KEYS.map((key) => {
                  const st = computed.char.stats[key];
                  return (
                    <tr key={key}>
                      <th scope="row">
                        <span className="font-mono text-primary mr-1.5">{key}</span>
                        <span className="font-normal text-muted hidden sm:inline">{STAT_LABELS[key]}</span>
                      </th>
                      <td>
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          className="w-16 h-8 text-center"
                          value={sheet.stats[key].base}
                          aria-label={`${key} base`}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              stats: { ...s.stats, [key]: { ...s.stats[key], base: Number(e.target.value) || 0 } },
                            }))
                          }
                        />
                      </td>
                      <td className="tabular-nums text-muted">{st.raceBonus >= 0 ? `+${st.raceBonus}` : st.raceBonus}</td>
                      <td>
                        <Input
                          type="number"
                          min={0}
                          max={15}
                          className="w-16 h-8 text-center"
                          value={sheet.bonosCaractNivel[key]}
                          aria-label={`${key} bonos por nivel`}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              bonosCaractNivel: {
                                ...s.bonosCaractNivel,
                                [key]: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <Input
                          type="number"
                          min={-15}
                          max={15}
                          className="w-16 h-8 text-center"
                          value={sheet.stats[key].mod}
                          aria-label={`${key} modificador`}
                          onChange={(e) =>
                            updateActive((s) => ({
                              ...s,
                              stats: { ...s.stats, [key]: { ...s.stats[key], mod: Number(e.target.value) || 0 } },
                            }))
                          }
                        />
                      </td>
                      <td className="font-bold text-base tabular-nums">{st.final}</td>
                      <td className="font-semibold text-primary tabular-nums">
                        {st.bonus >= 0 ? `+${st.bonus}` : st.bonus}
                      </td>
                      <td>
                        <BreakdownTip title={STAT_LABELS[key]} breakdown={st.breakdown} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Derivadas + Especiales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">Puntos de Vida</span>
              <BreakdownTip title="PV" breakdown={computed.char.pv} />
            </div>
            <div className="text-2xl font-bold text-danger tabular-nums">{computed.char.pv.total}</div>
            <Field label="Bono especial PV">
              <Input
                type="number"
                className="h-8"
                value={sheet.bonoEspecialVida}
                onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialVida: Number(e.target.value) || 0 }))}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">Regeneración</span>
              <BreakdownTip title="Regeneración" breakdown={computed.char.regeneracion} />
            </div>
            <div className="text-2xl font-bold tabular-nums">{computed.char.regeneracion.total}</div>
            <div className="text-[11px] text-muted">{computed.char.regeneracionTexto}</div>
            <Field label="Bono especial Regen.">
              <Input
                type="number"
                className="h-8"
                value={sheet.bonoEspecialRegen}
                onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialRegen: Number(e.target.value) || 0 }))}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">Cansancio</span>
              <BreakdownTip title="Cansancio" breakdown={computed.char.cansancio} />
            </div>
            <div className="text-2xl font-bold tabular-nums">{computed.char.cansancio.total}</div>
            <Field label="Bono especial Cans.">
              <Input
                type="number"
                className="h-8"
                value={sheet.bonoEspecialCansancio}
                onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialCansancio: Number(e.target.value) || 0 }))}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">Turno Natural</span>
              <BreakdownTip title="Turno Natural" breakdown={computed.char.turnoNatural} />
            </div>
            <div className="text-2xl font-bold tabular-nums">{computed.char.turnoNatural.total}</div>
            <Field label="Bono especial Turno">
              <Input
                type="number"
                className="h-8"
                value={sheet.bonoEspecialTurno}
                onChange={(e) => updateActive((s) => ({ ...s, bonoEspecialTurno: Number(e.target.value) || 0 }))}
              />
            </Field>
          </CardContent>
        </Card>
      </div>

      {/* Tamaño, Movimiento, Carga, Acciones */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Tamaño</span>
              <BreakdownTip title="Tamaño" breakdown={computed.char.tamano} />
            </div>
            <div className="text-xl font-bold tabular-nums">{computed.char.tamano.total}</div>
            <div className="text-[11px] text-muted">{computed.char.tamanoCategoria}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Movimiento</span>
              <BreakdownTip title="Tipo de Movimiento" breakdown={computed.char.tipoMovimiento} />
            </div>
            <div className="text-xl font-bold tabular-nums">{computed.char.tipoMovimiento.total}</div>
            <div className="text-[11px] text-muted">{computed.char.movimientoTexto}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Acciones / Presencia</div>
            <div className="text-xl font-bold tabular-nums">
              {computed.char.numAcciones} <span className="text-sm text-muted font-normal">/ {computed.char.presencia.total}</span>
            </div>
            <div className="text-[11px] text-muted">Acciones por asalto / Presencia</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5">
            <div className="text-xs text-muted">Carga Natural / Máx.</div>
            <div className="text-xl font-bold tabular-nums">
              {computed.char.pesoNatural} <span className="text-sm text-muted font-normal">/ {computed.char.cargaMaxima} kg</span>
            </div>
            <div className="text-[11px] text-muted">Según tabla de FUE</div>
          </CardContent>
        </Card>
      </div>

      {/* Resistencias */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
            Resistencias (RF, RE, RV, RM, RP)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {(['RF', 'RE', 'RV', 'RM', 'RP'] as ResistanceKey[]).map((rk) => (
            <div key={rk} className="rounded-lg border border-border bg-surface-elevated p-3 space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold">{rk}</span>
                <BreakdownTip title={RES_LABELS[rk]} breakdown={computed.char.resistencias[rk]} />
              </div>
              <div className="text-2xl font-bold tabular-nums text-primary">{computed.char.resistencias[rk].total}</div>
              <Field label="Especial">
                <Input
                  type="number"
                  className="h-7 text-xs"
                  value={sheet.bonoEspecialResistencias[rk]}
                  onChange={(e) =>
                    updateActive((s) => ({
                      ...s,
                      bonoEspecialResistencias: {
                        ...s.bonoEspecialResistencias,
                        [rk]: Number(e.target.value) || 0,
                      },
                    }))
                  }
                />
              </Field>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Personalización / Gnosis / Fama / Cordura / Tipo de Ser */}
      <Card>
        <CardHeader>
          <CardTitle>Gnosis, Fama, Salud Mental y Naturaleza del Ser (Principal / Personalización)</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Field label="Tipo de Criatura">
            <Select
              value={sheet.general.tipoCriatura}
              onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, tipoCriatura: e.target.value } }))}
            >
              {CORE_TABLES.tiposSer.map((ts) => (
                <option key={ts} value={ts}>{ts}</option>
              ))}
            </Select>
          </Field>
          <Field label="Gnosis" hint="Base 10 humano">
            <Input
              type="number"
              min={0}
              max={50}
              value={sheet.general.gnosis}
              onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, gnosis: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Fama" hint={computed.char.famaReconocimiento}>
            <Input
              type="number"
              min={0}
              value={sheet.general.fama}
              onChange={(e) => updateActive((s) => ({ ...s, general: { ...s.general, fama: Number(e.target.value) || 0 } }))}
            />
          </Field>
          <Field label="Salud Mental (Cordura)">
            <div className="h-9 flex items-center px-2.5 rounded-lg border border-border bg-surface-elevated text-xs font-medium">
              {computed.char.saludMental} ({computed.char.umbralCordura})
            </div>
          </Field>
          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-x-6 gap-y-3 pt-1">
            <ToggleSwitch
              label="Sue Aman"
              checked={sheet.general.sueAman}
              onChange={(v) => updateActive((s) => ({ ...s, general: { ...s.general, sueAman: v } }))}
            />
            <ToggleSwitch
              label="Usar Gnosis como PD"
              checked={sheet.general.usarGnosisComoPD}
              onChange={(v) => updateActive((s) => ({ ...s, general: { ...s.general, usarGnosisComoPD: v } }))}
            />
            <ToggleSwitch
              label="Sin ajuste de raza"
              checked={sheet.sinAjusteRaza}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteRaza: v }))}
            />
            <ToggleSwitch
              label="Sin ajuste de legados"
              checked={sheet.sinAjusteLegados}
              onChange={(v) => updateActive((s) => ({ ...s, sinAjusteLegados: v }))}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
