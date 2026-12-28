import { AlertTriangle, ArrowUp, Copy, Download, FileSpreadsheet, Pencil, Trash2 } from 'lucide-react';
import {
  formatBestiaryNote,
  formatBestiarySubsection,
  getCreatureGroupLabel,
  type BestiaryEntry,
  type BestiaryLoreEntry,
} from '@/engine';
import { Button } from '@/ui/primitives/ui';

export type BestiaryCardBookTheme = 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';

const BOOK_STAT_ORDER = ['FUE', 'DES', 'AGI', 'CON', 'POD', 'INT', 'VOL', 'PER'] as const;
const BOOK_STAT_LABEL: Record<(typeof BOOK_STAT_ORDER)[number], string> = {
  FUE: 'Fue',
  DES: 'Des',
  AGI: 'Agi',
  CON: 'Con',
  POD: 'Pod',
  INT: 'Int',
  VOL: 'Vol',
  PER: 'Per',
};
const BOOK_RES_ORDER = ['RF', 'RM', 'RP', 'RV', 'RE'] as const;

/**
 * Tarjeta editorial reutilizable de estadísticas estilo Bestiario oficial.
 * Se comparte entre `BestiarioView` y el Anexo de Ficha (`WikiNpcStatblock`) de la Wiki.
 */
export function BestiaryStatCard({
  entry,
  lore,
  bookTheme,
  exportBusy = false,
  openingSheet = false,
  isHomebrew = false,
  annexBadge,
  sourceNote,
  onBackToList,
  onClone,
  onEdit,
  onDelete,
  onExportXlsm,
  onExportJson,
  onOpenAsSheet,
}: {
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
  bookTheme: BestiaryCardBookTheme;
  exportBusy?: boolean;
  openingSheet?: boolean;
  isHomebrew?: boolean;
  annexBadge?: string;
  sourceNote?: string;
  onBackToList?: () => void;
  onClone?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onExportXlsm?: () => void;
  onExportJson?: () => void;
  onOpenAsSheet?: () => void;
}) {
  const isCreature = entry.formatoOrigen === 'completo';
  const groupTag = isCreature ? getCreatureGroupLabel(entry) : formatBestiarySubsection(entry.subseccion);
  const subtitleParts = [
    entry.subtitulo && entry.subtitulo !== entry.nombre && entry.subtitulo !== '1' ? entry.subtitulo : '',
    groupTag && groupTag !== entry.subtitulo ? groupTag : '',
  ].filter(Boolean);

  const hasAbilities = Boolean(lore && lore.habilidades.length > 0);
  const hasDesc = Boolean(lore && lore.descripcion);
  const hasModus = Boolean(lore && lore.modusOperandi);
  const hasLoreBlock = hasDesc || hasModus;
  const twoColSpread = hasAbilities || hasLoreBlock;

  const defensaLabel =
    entry.hdTipo === 'HE'
      ? 'Habilidad de esquiva'
      : entry.hdTipo === 'HP'
        ? 'Habilidad de parada'
        : 'Habilidad de defensa';

  const secondaryText = entry.habilidadesSecundarias
    .map((sk) => `${sk.nombre} ${sk.valor}${sk.nota ? ` ${sk.nota}` : ''}`)
    .join(', ');

  const hasPhysicals = Boolean(
    entry.tamanoTexto || entry.regeneracionTexto || entry.movimientoTexto || entry.cansancioTexto,
  );

  const claseValue =
    entry.claseTexto ||
    `${entry.tipoCriatura}${entry.gnosis > 0 ? ` ${entry.gnosis}` : ''}`;

  const loreContent = hasLoreBlock ? (
    <div className={hasAbilities ? 'mt-5 pt-4 border-t border-border/50 space-y-4' : 'space-y-4'}>
      {hasDesc && (
        <div className="space-y-2.5 font-display text-[13.5px] leading-[1.6] text-foreground/95">
          {lore!.descripcion.split(/\n\n+/).map((para, i) => (
            <p key={i} className={i > 0 || !para.startsWith('“') ? 'indent-4' : ''}>
              {para}
            </p>
          ))}
        </div>
      )}
      {hasModus && (
        <div className="space-y-2">
          <h3 className="font-title text-[12px] font-semibold uppercase tracking-[0.14em] text-primary border-b border-border/60 pb-0.5">
            Modus Operandi
          </h3>
          <div className="space-y-2 font-display text-[13.5px] leading-[1.6] text-foreground/95">
            {lore!.modusOperandi.split(/\n\n+/).map((para, i) => (
              <p key={i} className={i > 0 ? 'indent-4' : ''}>
                {para}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  ) : null;

  return (
    <article className="anima-plate overflow-hidden" data-book={bookTheme}>
      {/* Cabecera editorial estilo página de libro */}
      <header className="px-4 sm:px-6 pt-3.5 pb-3 border-b border-border-strong/65 flex flex-wrap items-end justify-between gap-3 bg-surface/40">
        <div className="min-w-0">
          {onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              className="lg:hidden inline-flex items-center gap-1 text-[11px] text-primary hover:underline mb-1 cursor-pointer"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              Volver a la lista
            </button>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-title text-[20px] sm:text-[24px] font-semibold tracking-wide text-primary leading-tight">
              {entry.nombre}
            </h2>
            {annexBadge && (
              <span className="rounded-[2px] border border-brass/55 bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                {annexBadge}
              </span>
            )}
          </div>
          {subtitleParts.length > 0 && (
            <p className="font-title text-[11px] uppercase tracking-[0.13em] text-muted mt-0.5">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>

        {(onEdit || onClone || onExportXlsm || onExportJson || onOpenAsSheet || onDelete) && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {isHomebrew && onEdit && (
              <Button size="sm" variant="secondary" onClick={onEdit}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar
              </Button>
            )}
            {onClone && (
              <Button size="sm" variant="outline" onClick={onClone}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Clonar
              </Button>
            )}
            {onExportXlsm && (
              <Button size="sm" onClick={onExportXlsm} disabled={exportBusy}>
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                {exportBusy ? 'Exportando…' : 'Exportar .xlsm'}
              </Button>
            )}
            {onExportJson && (
              <Button size="sm" variant="outline" onClick={onExportJson}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                JSON
              </Button>
            )}
            {onOpenAsSheet && (
              <Button size="sm" variant="outline" onClick={onOpenAsSheet} disabled={openingSheet}>
                {openingSheet ? 'Creando…' : 'Abrir como ficha'}
              </Button>
            )}
            {isHomebrew && onDelete && (
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Eliminar ${entry.nombre}`}
                onClick={onDelete}
                className="text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </header>

      {/* Cuerpo editorial */}
      <div className="px-4 sm:px-6 py-4 sm:py-5">
        <div
          className={
            twoColSpread
              ? 'grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-y-6 xl:gap-x-8 items-start'
              : 'max-w-3xl'
          }
        >
          {/* Columna izquierda: Bloque estadístico tipográfico */}
          <div className={twoColSpread ? 'xl:border-r xl:border-border/55 xl:pr-8 min-w-0' : 'min-w-0'}>
            <div className="space-y-3 text-[12.5px] leading-[1.48] text-foreground">
              {/* Identidad, atributos y resistencias */}
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p>
                    <strong className="font-semibold">Nivel:</strong>{' '}
                    <span className="tabular-nums">{entry.nivel}</span>
                  </p>
                  <p>
                    <strong className="font-semibold">Clase:</strong> {claseValue}
                  </p>
                </div>
                <p>
                  <strong className="font-semibold">Puntos de Vida:</strong>{' '}
                  <span className="tabular-nums">
                    {entry.pvTexto || entry.pv.toLocaleString('es-ES')}
                  </span>
                </p>
                <p>
                  <strong className="font-semibold">Categoría:</strong> {entry.categoria}
                </p>
                <p className="flex flex-wrap gap-x-2 gap-y-0.5 pt-0.5 text-[12px]">
                  {BOOK_STAT_ORDER.map((st) => {
                    const val = entry.stats[st];
                    return (
                      <span key={st} className="whitespace-nowrap">
                        <strong className="font-semibold">{BOOK_STAT_LABEL[st]}:</strong>{' '}
                        <span className="tabular-nums">{val === null ? '—' : val}</span>
                      </span>
                    );
                  })}
                </p>
                <p className="flex flex-wrap gap-x-3 gap-y-0.5">
                  {BOOK_RES_ORDER.map((rk) => (
                    <span key={rk} className="whitespace-nowrap">
                      <strong className="font-semibold">{rk}</strong>{' '}
                      <span className="tabular-nums">{entry.resistencias[rk]}</span>
                    </span>
                  ))}
                </p>
              </div>

              {/* Combate y equipo */}
              <div className="space-y-0.5">
                <p>
                  <strong className="font-semibold">Turno:</strong>{' '}
                  <span className="tabular-nums">
                    {entry.turnoTexto || (entry.turno !== null ? entry.turno : '—')}
                  </span>
                </p>
                <p>
                  <strong className="font-semibold">Habilidad de ataque:</strong>{' '}
                  {entry.haTexto || (entry.ha !== null ? String(entry.ha) : 'Ninguna')}
                </p>
                <p>
                  <strong className="font-semibold">{defensaLabel}:</strong>{' '}
                  {entry.hdTexto || (entry.hd !== null ? String(entry.hd) : entry.hdTipo || 'Ninguna')}
                </p>
                <p>
                  <strong className="font-semibold">Daño:</strong> {entry.danoTexto || '—'}
                </p>
                <p>
                  <strong className="font-semibold">TA:</strong> {entry.taTexto || 'Ninguna'}
                </p>
                {entry.armasTexto && (
                  <p>
                    <strong className="font-semibold">Armas / Equipo:</strong> {entry.armasTexto}
                  </p>
                )}
              </div>

              {/* Magia / Convocatoria */}
              {entry.magia && (
                <div className="space-y-0.5">
                  {(entry.magia.zeon !== null || entry.magia.actTexto) && (
                    <p className="flex flex-wrap gap-x-4 gap-y-0.5">
                      {entry.magia.actTexto && (
                        <span>
                          <strong className="font-semibold">ACT:</strong> {entry.magia.actTexto}
                        </span>
                      )}
                      {entry.magia.zeon !== null && (
                        <span>
                          <strong className="font-semibold">Zeon:</strong>{' '}
                          <span className="tabular-nums">
                            {entry.magia.zeon.toLocaleString('es-ES')}
                          </span>
                        </span>
                      )}
                    </p>
                  )}
                  {entry.magia.proyeccionMagicaTexto && (
                    <p>
                      <strong className="font-semibold">Proyección mágica:</strong>{' '}
                      {entry.magia.proyeccionMagicaTexto}
                    </p>
                  )}
                  {entry.magia.nivelMagiaTexto && (
                    <p>
                      <strong className="font-semibold">Nivel de magia / vía:</strong>{' '}
                      {entry.magia.nivelMagiaTexto}
                    </p>
                  )}
                  {Object.keys(entry.magia.convocatoria).length > 0 && (
                    <p>
                      <strong className="font-semibold">Convocatoria:</strong>{' '}
                      {Object.entries(entry.magia.convocatoria)
                        .map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)} ${v}`)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}

              {/* Poderes Psíquicos */}
              {entry.psiquicos && (
                <div className="space-y-0.5">
                  {(entry.psiquicos.potencialTexto || entry.psiquicos.cvLibresTexto) && (
                    <p className="flex flex-wrap gap-x-4 gap-y-0.5">
                      {entry.psiquicos.potencialTexto && (
                        <span>
                          <strong className="font-semibold">Potencial psíquico:</strong>{' '}
                          {entry.psiquicos.potencialTexto}
                        </span>
                      )}
                      {entry.psiquicos.cvLibresTexto && (
                        <span>
                          <strong className="font-semibold">CV libres:</strong>{' '}
                          {entry.psiquicos.cvLibresTexto}
                        </span>
                      )}
                    </p>
                  )}
                  {entry.psiquicos.proyeccionPsiquicaTexto && (
                    <p>
                      <strong className="font-semibold">Proyección psíquica:</strong>{' '}
                      {entry.psiquicos.proyeccionPsiquicaTexto}
                    </p>
                  )}
                  {entry.psiquicos.disciplinasTexto && (
                    <p>
                      <strong className="font-semibold">Disciplinas:</strong>{' '}
                      {entry.psiquicos.disciplinasTexto}
                    </p>
                  )}
                  {entry.psiquicos.innatosTexto && (
                    <p>
                      <strong className="font-semibold">Poderes innatos:</strong>{' '}
                      {entry.psiquicos.innatosTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Dominios del Ki */}
              {entry.ki && (
                <div className="space-y-0.5">
                  {entry.ki.kiTexto && (
                    <p>
                      <strong className="font-semibold">Puntos de Ki:</strong> {entry.ki.kiTexto}
                    </p>
                  )}
                  {entry.ki.acumulacionesTexto && (
                    <p>
                      <strong className="font-semibold">Acumulaciones:</strong>{' '}
                      {entry.ki.acumulacionesTexto}
                    </p>
                  )}
                  {entry.ki.habilidadesTexto && (
                    <p>
                      <strong className="font-semibold">Habilidades del Ki:</strong>{' '}
                      {entry.ki.habilidadesTexto}
                    </p>
                  )}
                  {entry.ki.tecnicasTexto && (
                    <p>
                      <strong className="font-semibold">Técnicas:</strong> {entry.ki.tecnicasTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Habilidades esenciales, Poderes y Notas naturales */}
              {(entry.habilidadesEsenciales.length > 0 || entry.poderes.length > 0 || entry.especial) && (
                <div className="space-y-0.5">
                  {entry.habilidadesEsenciales.length > 0 && (
                    <p>
                      <strong className="font-semibold">Habilidades esenciales:</strong>{' '}
                      {entry.habilidadesEsenciales.join(', ')}.
                    </p>
                  )}
                  {entry.poderes.length > 0 && (
                    <p>
                      <strong className="font-semibold">Poderes:</strong>{' '}
                      {entry.poderes.join(', ')}.
                    </p>
                  )}
                  {entry.especial && (
                    <p>
                      <strong className="font-semibold">
                        {isCreature ? 'Habilidades naturales' : 'Especial'}:
                      </strong>{' '}
                      {entry.especial}
                    </p>
                  )}
                </div>
              )}

              {/* Atributos físicos 2x2 */}
              {hasPhysicals && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  {entry.tamanoTexto && (
                    <p>
                      <strong className="font-semibold">Tamaño:</strong> {entry.tamanoTexto}
                    </p>
                  )}
                  {entry.regeneracionTexto && (
                    <p>
                      <strong className="font-semibold">Regeneración:</strong>{' '}
                      {entry.regeneracionTexto}
                    </p>
                  )}
                  {entry.movimientoTexto && (
                    <p>
                      <strong className="font-semibold">Tipo de movimiento:</strong>{' '}
                      {entry.movimientoTexto}
                    </p>
                  )}
                  {entry.cansancioTexto && (
                    <p>
                      <strong className="font-semibold">Cansancio:</strong> {entry.cansancioTexto}
                    </p>
                  )}
                </div>
              )}

              {/* Habilidades Secundarias en línea */}
              <p>
                <strong className="font-semibold">Habilidades Secundarias:</strong>{' '}
                {entry.habilidadesSecundarias.length === 0 ? (
                  <span className="italic text-muted">
                    Variables / sin listar en el bloque de referencia.
                  </span>
                ) : (
                  <span className="tabular-nums">{secondaryText}.</span>
                )}
              </p>
            </div>

            {hasAbilities && loreContent}
          </div>

          {/* Columna derecha: Habilidades y poderes o trasfondo */}
          {twoColSpread && (
            <div className="min-w-0">
              {hasAbilities ? (
                <div className="space-y-3 font-display text-[13.5px] leading-[1.58] text-foreground/95">
                  {lore!.habilidades.map((hab, i) => (
                    <p key={`${hab.titulo}-${i}`} className="whitespace-pre-line">
                      <strong className="font-semibold text-foreground">{hab.titulo}:</strong>{' '}
                      {hab.texto}
                    </p>
                  ))}
                </div>
              ) : (
                loreContent
              )}
            </div>
          )}
        </div>

        {/* Nota de adaptación / fuente */}
        {(entry.notaMecanica || sourceNote) && (
          <div className="mt-5 flex flex-col gap-1.5 border-t border-border/55 pt-3 text-[11.5px] text-muted">
            {entry.notaMecanica && (
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-foreground/85">Nota de adaptación:</strong>{' '}
                  {formatBestiaryNote(entry.notaMecanica)}
                </span>
              </div>
            )}
            {sourceNote && (
              <p className="font-mono text-[10.5px] text-muted">{sourceNote}</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
