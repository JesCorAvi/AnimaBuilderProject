import * as React from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Info,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteLocalNotebookPage,
  listLocalNotebookPages,
  reorderLocalNotebookPages,
  saveLocalNotebookPage,
} from '@/db/charactersDb';
import {
  createCloudCharacterNotebookPage,
  deleteCloudCharacterNotebookPage,
  listCloudCharacterNotebook,
  listMasterCharacterNotebook,
  reorderCloudCharacterNotebookPages,
  updateCloudCharacterNotebookPage,
  type CharacterNotebookPage,
} from '@/services/notebooksApi';
import { useCharacterStore } from '@/store/useCharacterStore';
import { RichTextEditor } from '@/ui/components/RichTextEditor';
import { EMPTY_TIPTAP_JSON } from '@/ui/lib/richText';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button, Input } from '@/ui/primitives/ui';

/**
 * Cuaderno personal con páginas y editor Tiptap dentro de la ficha de personaje.
 * - Modo invitado: IndexedDB (`characterNotebookPages`), 0 llamadas a `/api/*`.
 * - Modo nube: Cloudflare D1 (`character_notebook_pages`).
 * - Vista de Máster (solo lectura): consulta páginas en solo lectura.
 * - Excluido por diseño de exportaciones `.xlsm`, JSON y PDF.
 */
export function CharacterNotebookPanel({ characterId }: { characterId: string }) {
  const authUser = useCharacterStore((s) => s.authUser);
  const sharedView = useCharacterStore((s) => s.sharedView);
  const masterReadOnlyView = useCharacterStore((s) => s.masterReadOnlyView);

  const isMasterReadOnly = Boolean(masterReadOnlyView && masterReadOnlyView.sheet.id === characterId);
  const isSharedReadOnly = Boolean(sharedView);
  const isReadOnly = isMasterReadOnly || isSharedReadOnly;
  const isCloud = Boolean(authUser) && !isSharedReadOnly;

  const [pages, setPages] = React.useState<CharacterNotebookPage[]>([]);
  const [activePageId, setActivePageId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saveState, setSaveState] = React.useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = React.useState<string | null>(null);
  const [renamingId, setRenamingId] = React.useState<string | null>(null);
  const [renameDraft, setRenameDraft] = React.useState('');
  const [confirmDelete, setConfirmDelete] = React.useState<CharacterNotebookPage | null>(null);
  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        let loaded: CharacterNotebookPage[] = [];
        if (isMasterReadOnly && masterReadOnlyView) {
          loaded = await listMasterCharacterNotebook(masterReadOnlyView.campaignId, characterId);
        } else if (isSharedReadOnly) {
          loaded = [];
        } else if (isCloud) {
          loaded = await listCloudCharacterNotebook(characterId);
        } else {
          loaded = await listLocalNotebookPages(characterId);
        }
        if (cancelled) return;
        setPages(loaded);
        setActivePageId((prev) => (prev && loaded.some((p) => p.id === prev) ? prev : loaded[0]?.id ?? null));
      } catch (err: unknown) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'No se pudo cargar el cuaderno.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [characterId, isCloud, isMasterReadOnly, isSharedReadOnly, masterReadOnlyView]);

  const activePage = pages.find((p) => p.id === activePageId) ?? null;

  const schedulePersistPage = (page: CharacterNotebookPage) => {
    if (isReadOnly) return;
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void (async () => {
        try {
          if (isCloud) {
            await updateCloudCharacterNotebookPage(characterId, page.id, {
              title: page.title,
              contentJson: page.contentJson,
            });
          } else {
            await saveLocalNotebookPage(page);
          }
          setSaveState('saved');
          setError(null);
        } catch (err: unknown) {
          setSaveState('error');
          setError(err instanceof Error ? err.message : 'Error al guardar la página.');
        }
      })();
    }, 600);
  };

  const handleAddPage = async () => {
    if (isReadOnly) return;
    const defaultTitle = `Página ${pages.length + 1}`;
    setError(null);
    try {
      let created: CharacterNotebookPage;
      if (isCloud) {
        created = await createCloudCharacterNotebookPage(characterId, {
          title: defaultTitle,
          contentJson: EMPTY_TIPTAP_JSON,
        });
      } else {
        created = {
          id: `lpg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          characterId,
          title: defaultTitle,
          contentJson: EMPTY_TIPTAP_JSON,
          sortOrder: pages.length,
          updatedAt: new Date().toISOString(),
        };
        await saveLocalNotebookPage(created);
      }
      setPages((prev) => [...prev, created]);
      setActivePageId(created.id);
      setSaveState('saved');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la página.');
    }
  };

  const handleContentChange = (nextJson: string) => {
    if (!activePage || isReadOnly) return;
    const updated: CharacterNotebookPage = {
      ...activePage,
      contentJson: nextJson,
      updatedAt: new Date().toISOString(),
    };
    setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    schedulePersistPage(updated);
  };

  const handleCommitRename = async () => {
    if (!renamingId || isReadOnly) {
      setRenamingId(null);
      return;
    }
    const target = pages.find((p) => p.id === renamingId);
    const nextTitle = renameDraft.trim() || target?.title || 'Sin título';
    setRenamingId(null);
    if (!target || target.title === nextTitle) return;
    const updated: CharacterNotebookPage = {
      ...target,
      title: nextTitle,
      updatedAt: new Date().toISOString(),
    };
    setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    try {
      if (isCloud) {
        await updateCloudCharacterNotebookPage(characterId, updated.id, { title: nextTitle });
      } else {
        await saveLocalNotebookPage(updated);
      }
      setSaveState('saved');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo renombrar la página.');
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    if (isReadOnly) return;
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    const next = [...pages];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((p, i) => ({ ...p, sortOrder: i }));
    setPages(reindexed);
    const ids = reindexed.map((p) => p.id);
    try {
      if (isCloud) {
        await reorderCloudCharacterNotebookPages(characterId, ids);
      } else {
        await reorderLocalNotebookPages(characterId, ids);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo reordenar las páginas.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete || isReadOnly) return;
    const id = confirmDelete.id;
    setConfirmDelete(null);
    try {
      if (isCloud) {
        await deleteCloudCharacterNotebookPage(characterId, id);
      } else {
        await deleteLocalNotebookPage(id);
      }
      setPages((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (activePageId === id) setActivePageId(remaining[0]?.id ?? null);
        return remaining;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la página.');
    }
  };

  if (isSharedReadOnly) {
    return (
      <div className="anima-plate p-6 text-center text-sm text-muted">
        El cuaderno personal del personaje es privado y no se incluye en enlaces compartidos.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted rounded-[2px] border border-border bg-surface-elevated/60 px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
          Exclusivo de la web: las páginas del cuaderno <strong>no se incluyen</strong> al exportar la
          ficha (Excel <code>.xlsm</code>, JSON ni PDF).
        </span>
        {!isReadOnly && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            {saveState === 'saving' ? (
              'Guardando…'
            ) : saveState === 'error' ? (
              <span className="text-danger">Error al guardar</span>
            ) : saveState === 'saved' ? (
              <>
                <Check className="h-3 w-3 text-success" aria-hidden="true" />
                {isCloud ? 'Guardado en la nube' : 'Guardado local'}
              </>
            ) : isCloud ? (
              'Sincronizado en la nube'
            ) : (
              'Guardado local'
            )}
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Lista de páginas */}
        <AnimaPlate
          title="Páginas"
          className="lg:col-span-3"
          right={
            !isReadOnly ? (
              <button
                type="button"
                onClick={() => void handleAddPage()}
                className="inline-flex items-center gap-1 text-[10.5px] font-medium cursor-pointer underline"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Nueva
              </button>
            ) : undefined
          }
        >
          <div className="p-2 space-y-1">
            {loading ? (
              <p className="text-xs text-muted p-2">Cargando páginas…</p>
            ) : pages.length === 0 ? (
              <div className="p-3 text-center space-y-2">
                <BookOpen className="h-6 w-6 text-muted mx-auto" aria-hidden="true" />
                <p className="text-xs text-muted">
                  {isReadOnly
                    ? 'Este personaje aún no tiene páginas en su cuaderno.'
                    : 'Crea páginas para tu diario, mochila detallada o contactos.'}
                </p>
                {!isReadOnly && (
                  <Button size="sm" onClick={() => void handleAddPage()}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Primera página
                  </Button>
                )}
              </div>
            ) : (
              pages.map((p, idx) => {
                const selected = p.id === activePageId;
                return (
                  <div
                    key={p.id}
                    className={`rounded-[2px] border px-2 py-1.5 flex items-center gap-1.5 transition-colors ${
                      selected
                        ? 'border-primary bg-primary-soft/60 text-foreground'
                        : 'border-transparent hover:bg-surface-elevated text-foreground/85'
                    }`}
                  >
                    {renamingId === p.id ? (
                      <Input
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onBlur={() => void handleCommitRename()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleCommitRename();
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        autoFocus
                        className="h-6 text-xs flex-1"
                        aria-label="Nuevo título de página"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActivePageId(p.id)}
                        className="flex-1 text-left text-xs font-medium truncate cursor-pointer"
                      >
                        {p.title}
                      </button>
                    )}

                    {!isReadOnly && renamingId !== p.id && (
                      <div className="flex items-center shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => void handleMove(idx, -1)}
                          title="Subir página"
                          aria-label={`Subir ${p.title}`}
                          className="p-0.5 text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === pages.length - 1}
                          onClick={() => void handleMove(idx, 1)}
                          title="Bajar página"
                          aria-label={`Bajar ${p.title}`}
                          className="p-0.5 text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(p.id);
                            setRenameDraft(p.title);
                          }}
                          title="Renombrar página"
                          aria-label={`Renombrar ${p.title}`}
                          className="p-0.5 text-muted hover:text-foreground cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(p)}
                          title="Eliminar página"
                          aria-label={`Eliminar ${p.title}`}
                          className="p-0.5 text-muted hover:text-danger cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </AnimaPlate>

        {/* Editor de la página activa */}
        <div className="lg:col-span-9 min-w-0">
          {!activePage ? (
            <div className="anima-plate p-8 text-center text-sm text-muted">
              Selecciona o crea una página para empezar a escribir.
            </div>
          ) : (
            <AnimaPlate
              title={activePage.title}
              right={
                isReadOnly ? (
                  <span className="text-[10.5px] opacity-90">Solo lectura</span>
                ) : undefined
              }
            >
              <div className="p-3" data-allow-readonly="true">
                <RichTextEditor
                  key={activePage.id}
                  value={activePage.contentJson}
                  editable={!isReadOnly}
                  onChange={handleContentChange}
                  placeholder="Anota aquí tu diario de viaje, mochila detallada, pistas o contactos…"
                  minHeightClass="min-h-[22rem]"
                />
              </div>
            </AnimaPlate>
          )}
        </div>
      </div>

      <ModalDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Eliminar página del cuaderno"
        className="modal-dialog-sm"
      >
        <div className="space-y-4">
          <p className="text-sm">
            ¿Eliminar permanentemente la página <strong>{confirmDelete?.title}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void handleConfirmDelete()}>
              Eliminar página
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
export default CharacterNotebookPanel;
