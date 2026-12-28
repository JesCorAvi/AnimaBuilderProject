import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { loadBestiarySection } from '@/data/bestiary';
import { loadWikiStatblock } from '@/data/wiki/generated/loader';
import {
  buildBestiaryCharacterSheet,
  exportCharacterJson,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type BestiarySectionId,
} from '@/engine';
import type { WikiAuthorReview, WikiStatblockOrigin } from '@/wiki/statblocks';
import { useCharacterStore } from '@/store/useCharacterStore';
import { BestiaryStatCard, type BestiaryCardBookTheme } from '@/ui/components/BestiaryStatCard';
import {
  runXlsmExport,
  saveTemplateAndExport,
  XlsmExportDialog,
  type XlsmExportOutcome,
} from '@/ui/components/XlsmExportDialog';

function downloadJson(filename: string, raw: string) {
  const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function safeSlug(name: string): string {
  return (name || 'personaje').trim().replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_');
}

/**
 * Renderiza el Anexo estadístico de un personaje dentro de la Wiki en carga diferida,
 * reutilizando exactamente `BestiaryStatCard` (y sus acciones `.xlsm` / JSON / Abrir ficha).
 * - Si `statblockRef` está definido, lee de `wiki-statblocks-{a-f,g-m,n-z}`.
 * - Si `bestiaryRefId` está definido, lee directamente del Bestiario sin duplicar JSONs.
 */
const VERDICT_META: Record<
  WikiAuthorReview['verdict'],
  { label: string; cls: string }
> = {
  fiel: { label: 'Evaluación autor: Fiel', cls: 'border-success/45 bg-success-soft text-success' },
  parcial: { label: 'Evaluación autor: Parcial', cls: 'border-brass/60 bg-surface text-primary' },
  discrepante: { label: 'Evaluación autor: Discrepante', cls: 'border-danger/45 bg-danger-soft text-danger' },
  sin_evaluar: { label: 'Sin evaluación del autor', cls: 'border-border-strong/50 bg-surface text-muted' },
};

export function WikiNpcStatblock({
  statblockRef,
  bestiaryRefId,
  bestiarySection,
  bookTheme = 'core',
}: {
  statblockRef?: string;
  bestiaryRefId?: string;
  bestiarySection?: string;
  bookTheme?: BestiaryCardBookTheme;
}) {
  const createCharacter = useCharacterStore((s) => s.createCharacter);

  const [entry, setEntry] = React.useState<BestiaryEntry | null>(null);
  const [lore, setLore] = React.useState<BestiaryLoreEntry | null>(null);
  const [sourceNote, setSourceNote] = React.useState<string | undefined>(undefined);
  const [origin, setOrigin] = React.useState<WikiStatblockOrigin>('oficial');
  const [authorReview, setAuthorReview] = React.useState<WikiAuthorReview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [exportBusy, setExportBusy] = React.useState(false);
  const [openingSheet, setOpeningSheet] = React.useState(false);
  const [xlsmModal, setXlsmModal] = React.useState<{
    mode: 'missing-template' | 'done';
    entry: BestiaryEntry;
    outcome: XlsmExportOutcome | null;
  } | null>(null);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);

    if (statblockRef) {
      void loadWikiStatblock(statblockRef)
        .then((sb) => {
          if (!alive) return;
          if (!sb) {
            setError(`No se encontró el anexo estadístico «${statblockRef}».`);
            setEntry(null);
            return;
          }
          setEntry(sb.entry);
          setLore(sb.statblockOrigin === 'fanmade' ? null : (sb.lore ?? null));
          setOrigin(sb.statblockOrigin ?? 'oficial');
          setAuthorReview(sb.authorReview ?? null);
          setSourceNote(sb.sourceNote ?? `Fuente: ${sb.entry.fuente}, p. ${sb.entry.pagina}`);
        })
        .catch(() => {
          if (alive) setError('No se pudo cargar la ficha estadística.');
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
      return () => {
        alive = false;
      };
    }

    if (bestiaryRefId && bestiarySection) {
      void loadBestiarySection(bestiarySection as BestiarySectionId)
        .then((list) => {
          if (!alive) return;
          const found = list.find((e) => e.id === bestiaryRefId);
          if (!found) {
            setError(`No se encontró «${bestiaryRefId}» en la sección ${bestiarySection}.`);
            return;
          }
          setEntry(found);
          setLore(null);
          setOrigin('oficial');
          setAuthorReview(null);
          setSourceNote(`Enlazada en vivo desde Bestiario oficial (${found.fuente}, p. ${found.pagina})`);
        })
        .catch(() => {
          if (alive) setError('No se pudo cargar el bloque desde el Bestiario.');
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
      return () => {
        alive = false;
      };
    }

    setLoading(false);
    setError('No hay referencia de ficha estadística configurada.');
    return () => {
      alive = false;
    };
  }, [statblockRef, bestiaryRefId, bestiarySection]);

  const handleExportXlsm = async () => {
    if (!entry || exportBusy) return;
    setExportBusy(true);
    try {
      const sheet = buildBestiaryCharacterSheet(entry);
      const outcome = await runXlsmExport(sheet);
      setXlsmModal(
        outcome
          ? { mode: 'done', entry, outcome }
          : { mode: 'missing-template', entry, outcome: null },
      );
    } finally {
      setExportBusy(false);
    }
  };

  const handleExportJson = () => {
    if (!entry) return;
    const sheet = buildBestiaryCharacterSheet(entry);
    downloadJson(`${safeSlug(entry.nombre)}.anima.json`, exportCharacterJson(sheet));
  };

  const handleOpenAsSheet = async () => {
    if (!entry || openingSheet) return;
    setOpeningSheet(true);
    try {
      const sheet = buildBestiaryCharacterSheet(entry);
      await createCharacter(sheet, 'principal');
    } finally {
      setOpeningSheet(false);
    }
  };

  if (loading) {
    return (
      <div className="anima-plate p-6 text-center text-xs text-muted" aria-busy="true">
        Cargando Anexo: Ficha de Combate…
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="anima-plate p-5 text-center text-xs text-danger">
        {error ?? 'Ficha no disponible.'}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {origin === 'fanmade' && (
        <aside
          role="note"
          aria-label="Aviso de conversión fan-made"
          className="rounded-[2px] border border-warning/60 border-l-[3px] border-l-warning bg-warning-soft/75 px-3.5 py-2.5 space-y-1.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-warning">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Conversión fan-made · no oficial
            </span>
            {authorReview && (
              <span
                className={`rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${VERDICT_META[authorReview.verdict].cls}`}
              >
                {VERDICT_META[authorReview.verdict].label}
              </span>
            )}
          </div>
          {authorReview && (
            <p className="font-display text-[13.5px] leading-snug text-foreground">
              {authorReview.summary}{' '}
              <span className="text-[11px] font-sans text-muted">({authorReview.source})</span>
            </p>
          )}
          <p className="text-[11px] text-muted">
            El perfil narrativo y el infobox de este artículo proceden exclusivamente del canon oficial.
          </p>
        </aside>
      )}

      <BestiaryStatCard
        entry={entry}
        lore={lore}
        bookTheme={bookTheme}
        annexBadge={origin === 'fanmade' ? 'Anexo · Fan-Made' : 'Anexo · Ficha'}
        sourceNote={sourceNote}
        exportBusy={exportBusy}
        openingSheet={openingSheet}
        onExportXlsm={() => void handleExportXlsm()}
        onExportJson={handleExportJson}
        onOpenAsSheet={() => void handleOpenAsSheet()}
      />

      {xlsmModal && (
        <XlsmExportDialog
          open
          mode={xlsmModal.mode}
          characterName={xlsmModal.entry.nombre}
          outcome={xlsmModal.outcome}
          onClose={() => setXlsmModal(null)}
          onTemplateSelected={async (file) => {
            const sheet = buildBestiaryCharacterSheet(xlsmModal.entry);
            const outcome = await saveTemplateAndExport(file, sheet);
            setXlsmModal({ mode: 'done', entry: xlsmModal.entry, outcome });
          }}
        />
      )}
    </div>
  );
}
