import * as React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  VersionConflictError,
  createCampaignNotebookApi,
  createCampaignNotebookPageApi,
  deleteCampaignNotebookApi,
  deleteCampaignNotebookPageApi,
  getCampaignNotebookDetailApi,
  listCampaignNotebooksApi,
  pollCampaignNotebookPageApi,
  renameCampaignNotebookApi,
  reorderCampaignNotebookPagesApi,
  saveCampaignNotebookPageApi,
  sendNotebookPresenceApi,
  type CampaignNotebookPage,
  type CampaignNotebookSummary,
  type EditingPresence,
} from '@/services/notebooksApi';
import { RichTextEditor } from '@/ui/components/RichTextEditor';
import { EMPTY_TIPTAP_JSON } from '@/ui/lib/richText';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Field, Input } from '@/ui/primitives/ui';

/**
 * Panel de Cuadernos Compartidos de Campaña (Jugador dueño ↔ Máster) sobre Cloudflare D1.
 * Incluye autoguardado (~1.5 s), polling ligero (3.5 s cuando la pestaña está visible),
 * indicador de presencia ("está escribiendo...") y resolución de conflictos 409.
 */
export function CampaignNotebooksPanel({
  campaignId,
  isMaster,
}: {
  campaignId: string;
  isMaster: boolean;
}) {
  const [notebooks, setNotebooks] = React.useState<CampaignNotebookSummary[]>([]);
  const [loadingList, setLoadingList] = React.useState(true);
  const [activeNb, setActiveNb] = React.useState<CampaignNotebookSummary | null>(null);
  const [pages, setPages] = React.useState<CampaignNotebookPage[]>([]);
  const [activePageId, setActivePageId] = React.useState<string | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);

  const [saveState, setSaveState] = React.useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [syncNotice, setSyncNotice] = React.useState<string | null>(null);
  const [editingBy, setEditingBy] = React.useState<EditingPresence | null>(null);
  const [conflictPage, setConflictPage] = React.useState<CampaignNotebookPage | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Modales
  const [nbModal, setNbModal] = React.useState<{ mode: 'create' | 'rename'; title: string; id?: string } | null>(null);
  const [confirmDeleteNb, setConfirmDeleteNb] = React.useState<CampaignNotebookSummary | null>(null);
  const [renamingPageId, setRenamingPageId] = React.useState<string | null>(null);
  const [renamePageDraft, setRenamePageDraft] = React.useState('');
  const [confirmDeletePage, setConfirmDeletePage] = React.useState<CampaignNotebookPage | null>(null);

  // Refs para debounce, polling y detección de cambios locales sin guardar
  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = React.useRef(false);
  const localContentRef = React.useRef<string>(EMPTY_TIPTAP_JSON);
  const localVersionRef = React.useRef<number>(1);
  const lastPresenceSentRef = React.useRef<number>(0);

  const refreshList = React.useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const list = await listCampaignNotebooksApi(campaignId);
      setNotebooks(list);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los cuadernos.');
    } finally {
      setLoadingList(false);
    }
  }, [campaignId]);

  React.useEffect(() => {
    setActiveNb(null);
    setPages([]);
    setActivePageId(null);
    void refreshList();
  }, [campaignId, refreshList]);

  const activePage = pages.find((p) => p.id === activePageId) ?? null;

  // Mantener refs sincronizadas al cambiar de página
  React.useEffect(() => {
    if (!activePage) return;
    dirtyRef.current = false;
    localContentRef.current = activePage.contentJson;
    localVersionRef.current = activePage.version;
    setConflictPage(null);
    setEditingBy(null);
    setSyncNotice(null);
    setSaveState('idle');
  }, [activePageId]);

  const openNotebook = async (nbId: string) => {
    setLoadingDetail(true);
    setError(null);
    try {
      const res = await getCampaignNotebookDetailApi(campaignId, nbId);
      setActiveNb(res.notebook);
      setPages(res.pages);
      setActivePageId(res.pages[0]?.id ?? null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir el cuaderno.');
    } finally {
      setLoadingDetail(false);
    }
  };

  // Polling automático cada 3.5 s mientras la pestaña esté visible y haya una página abierta
  React.useEffect(() => {
    if (!activeNb || !activePageId) return;
    const nbId = activeNb.id;
    const pgId = activePageId;

    const tick = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await pollCampaignNotebookPageApi(
          campaignId,
          nbId,
          pgId,
          localVersionRef.current,
        );
        setEditingBy(res.editingBy);
        if (res.changed) {
          if (!dirtyRef.current && !conflictPage) {
            localVersionRef.current = res.page.version;
            localContentRef.current = res.page.contentJson;
            setPages((prev) => prev.map((p) => (p.id === res.page.id ? res.page : p)));
            if (res.page.lastEditedByName) {
              setSyncNotice(`Actualizado por ${res.page.lastEditedByName}`);
            }
          } else if (!conflictPage) {
            setConflictPage(res.page);
          }
        }
      } catch {
        // Fallo silencioso de polling transitorio
      }
    };

    const intervalId = setInterval(() => {
      void tick();
    }, 3500);

    return () => {
      clearInterval(intervalId);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      void sendNotebookPresenceApi(campaignId, nbId, pgId, false).catch(() => undefined);
    };
  }, [campaignId, activeNb?.id, activePageId, conflictPage]);

  const sendTypingPresence = () => {
    if (!activeNb || !activePageId) return;
    const now = Date.now();
    if (now - lastPresenceSentRef.current < 6000) return;
    lastPresenceSentRef.current = now;
    void sendNotebookPresenceApi(campaignId, activeNb.id, activePageId, true).catch(() => undefined);
  };

  const persistPage = async (
    nbId: string,
    pgId: string,
    contentJson: string,
    expectedVersion: number,
    forceOverwrite = false,
  ) => {
    setSaveState('saving');
    try {
      const saved = await saveCampaignNotebookPageApi(campaignId, nbId, pgId, {
        contentJson,
        expectedVersion,
        forceOverwrite,
      });
      dirtyRef.current = false;
      localVersionRef.current = saved.version;
      localContentRef.current = saved.contentJson;
      setConflictPage(null);
      setSyncNotice(null);
      setPages((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setSaveState('saved');
      setError(null);
    } catch (err: unknown) {
      if (err instanceof VersionConflictError) {
        setConflictPage(err.latestPage);
        setSaveState('error');
        return;
      }
      setSaveState('error');
      setError(err instanceof Error ? err.message : 'Error al guardar cambios.');
    }
  };

  const handleEditorChange = (nextJson: string) => {
    if (!activeNb || !activePageId) return;
    dirtyRef.current = true;
    localContentRef.current = nextJson;
    setPages((prev) =>
      prev.map((p) => (p.id === activePageId ? { ...p, contentJson: nextJson } : p)),
    );
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const nbId = activeNb.id;
    const pgId = activePageId;
    saveTimerRef.current = setTimeout(() => {
      if (conflictPage) return;
      void persistPage(nbId, pgId, localContentRef.current, localVersionRef.current);
    }, 1500);
  };

  const handleLoadLatestConflict = () => {
    if (!conflictPage) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    dirtyRef.current = false;
    localVersionRef.current = conflictPage.version;
    localContentRef.current = conflictPage.contentJson;
    setPages((prev) => prev.map((p) => (p.id === conflictPage.id ? conflictPage : p)));
    setSyncNotice(`Cargada la versión de ${conflictPage.lastEditedByName ?? 'otro usuario'}`);
    setConflictPage(null);
    setSaveState('saved');
  };

  const handleForceOverwriteConflict = async () => {
    if (!activeNb || !activePageId || !conflictPage) return;
    await persistPage(activeNb.id, activePageId, localContentRef.current, conflictPage.version, true);
  };

  const handleSaveNbModal = async () => {
    if (!nbModal || !nbModal.title.trim()) return;
    setError(null);
    try {
      if (nbModal.mode === 'create') {
        const res = await createCampaignNotebookApi(campaignId, { title: nbModal.title.trim() });
        setNbModal(null);
        await refreshList();
        setActiveNb(res.notebook);
        setPages(res.pages);
        setActivePageId(res.pages[0]?.id ?? null);
      } else if (nbModal.id) {
        const updated = await renameCampaignNotebookApi(campaignId, nbModal.id, nbModal.title.trim());
        setNbModal(null);
        if (activeNb?.id === updated.id) {
          setActiveNb({ ...activeNb, title: updated.title });
        }
        await refreshList();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el cuaderno.');
    }
  };

  const handleDeleteNb = async () => {
    if (!confirmDeleteNb) return;
    try {
      await deleteCampaignNotebookApi(campaignId, confirmDeleteNb.id);
      if (activeNb?.id === confirmDeleteNb.id) {
        setActiveNb(null);
        setPages([]);
        setActivePageId(null);
      }
      setConfirmDeleteNb(null);
      await refreshList();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el cuaderno.');
    }
  };

  const handleAddPage = async () => {
    if (!activeNb) return;
    try {
      const created = await createCampaignNotebookPageApi(campaignId, activeNb.id, {
        title: `Página ${pages.length + 1}`,
        contentJson: EMPTY_TIPTAP_JSON,
      });
      setPages((prev) => [...prev, created]);
      setActivePageId(created.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la página.');
    }
  };

  const handleCommitRenamePage = async () => {
    if (!activeNb || !renamingPageId) {
      setRenamingPageId(null);
      return;
    }
    const target = pages.find((p) => p.id === renamingPageId);
    const nextTitle = renamePageDraft.trim() || target?.title || 'Sin título';
    setRenamingPageId(null);
    if (!target || target.title === nextTitle) return;
    try {
      const saved = await saveCampaignNotebookPageApi(campaignId, activeNb.id, target.id, {
        title: nextTitle,
        expectedVersion: target.version,
        forceOverwrite: true,
      });
      setPages((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      if (target.id === activePageId) localVersionRef.current = saved.version;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo renombrar la página.');
    }
  };

  const handleMovePage = async (index: number, delta: -1 | 1) => {
    if (!activeNb) return;
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    const next = [...pages];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((p, i) => ({ ...p, sortOrder: i }));
    setPages(reindexed);
    try {
      await reorderCampaignNotebookPagesApi(
        campaignId,
        activeNb.id,
        reindexed.map((p) => p.id),
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo reordenar.');
    }
  };

  const handleDeletePage = async () => {
    if (!activeNb || !confirmDeletePage) return;
    const id = confirmDeletePage.id;
    setConfirmDeletePage(null);
    try {
      await deleteCampaignNotebookPageApi(campaignId, activeNb.id, id);
      setPages((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (activePageId === id) setActivePageId(remaining[0]?.id ?? null);
        return remaining;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la página.');
    }
  };

  return (
    <AnimaPlate
      title={isMaster ? 'Cuadernos Compartidos (Jugador ↔ Máster)' : 'Mis Cuadernos Compartidos con el Máster'}
      right={
        !activeNb ? (
          <Button size="sm" onClick={() => setNbModal({ mode: 'create', title: '' })}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo cuaderno
          </Button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setActiveNb(null);
              setPages([]);
              setActivePageId(null);
              void refreshList();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer underline"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            Ver todos los cuadernos
          </button>
        )
      }
    >
      <div className="p-4 space-y-3">
        {error && (
          <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        {!activeNb ? (
          loadingList ? (
            <p className="text-sm text-muted text-center py-6">Cargando cuadernos…</p>
          ) : notebooks.length === 0 ? (
            <div className="text-center py-6 space-y-2.5">
              <BookOpen className="h-7 w-7 text-muted mx-auto" aria-hidden="true" />
              <p className="text-sm text-muted">
                {isMaster
                  ? 'Aún no hay cuadernos compartidos. Cuando un jugador (o tú) cree uno, podrás leerlo y escribir juntos aquí.'
                  : 'Crea un cuaderno privado compartido exclusivamente entre tú y el Máster de esta campaña.'}
              </p>
              <Button size="sm" onClick={() => setNbModal({ mode: 'create', title: '' })}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Crear cuaderno
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {notebooks.map((nb) => (
                <div
                  key={nb.id}
                  className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/40 p-3 space-y-2 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-[1.06rem] font-semibold text-foreground truncate">
                        {nb.title}
                      </h3>
                      <p className="text-[11px] text-muted truncate">
                        {isMaster ? `De: ${nb.ownerName}` : 'Compartido con el Máster'}
                        {nb.characterName ? ` · ${nb.characterName}` : ''}
                      </p>
                    </div>
                    <Badge variant="neutral">{nb.pageCount} pág.</Badge>
                  </div>

                  <div className="mt-auto pt-2 border-t border-border/60 flex items-center justify-between gap-1">
                    <Button size="sm" onClick={() => void openNotebook(nb.id)}>
                      Abrir cuaderno
                    </Button>
                    <div className="flex items-center gap-0.5">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Renombrar cuaderno"
                        aria-label={`Renombrar cuaderno ${nb.title}`}
                        onClick={() => setNbModal({ mode: 'rename', id: nb.id, title: nb.title })}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-danger hover:bg-danger-soft"
                        title="Eliminar cuaderno"
                        aria-label={`Eliminar cuaderno ${nb.title}`}
                        onClick={() => setConfirmDeleteNb(nb)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : loadingDetail ? (
          <p className="text-sm text-muted text-center py-6">Abriendo cuaderno…</p>
        ) : (
          <div className="space-y-3">
            {/* Barra superior de estado/sincronización/presencia */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] rounded-[2px] border border-border bg-surface-elevated/60 px-3 py-1.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <strong className="font-display text-sm text-foreground">{activeNb.title}</strong>
                {editingBy && (
                  <span className="inline-flex items-center gap-1 rounded-[2px] bg-primary-soft text-primary px-2 py-0.5 font-medium">
                    {editingBy.name} está escribiendo…
                  </span>
                )}
                {syncNotice && (
                  <span className="inline-flex items-center gap-1 text-success font-medium">
                    {syncNotice}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-muted tabular-nums">
                {activePage && <span>v{activePage.version}</span>}
                <span>·</span>
                {saveState === 'saving' ? (
                  <span>Guardando…</span>
                ) : saveState === 'error' ? (
                  <span className="text-danger">Conflicto / Error</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-success">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Sincronizado
                  </span>
                )}
              </div>
            </div>

            {/* Banner de conflicto de versión (409) */}
            {conflictPage && (
              <div
                role="alert"
                className="rounded-[2px] border border-warning/50 bg-warning-soft p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Conflicto de edición:</strong>{' '}
                    {conflictPage.lastEditedByName ?? 'Otro usuario'} guardó la versión{' '}
                    <strong>v{conflictPage.version}</strong> mientras editabas.
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant="secondary" onClick={handleLoadLatestConflict}>
                    Cargar versión más reciente
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => void handleForceOverwriteConflict()}>
                    Sobrescribir con mis cambios
                  </Button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
              {/* Lista de páginas */}
              <div className="lg:col-span-3 rounded-[2px] border border-border-strong/60 bg-surface-elevated/35 p-2 space-y-1">
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-border/60">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Páginas ({pages.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleAddPage()}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Nueva
                  </button>
                </div>

                {pages.map((p, idx) => {
                  const selected = p.id === activePageId;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-[2px] border px-2 py-1.5 flex items-center gap-1 ${
                        selected
                          ? 'border-primary bg-primary-soft/60 text-foreground'
                          : 'border-transparent hover:bg-surface-elevated text-foreground/85'
                      }`}
                    >
                      {renamingPageId === p.id ? (
                        <Input
                          value={renamePageDraft}
                          onChange={(e) => setRenamePageDraft(e.target.value)}
                          onBlur={() => void handleCommitRenamePage()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void handleCommitRenamePage();
                            if (e.key === 'Escape') setRenamingPageId(null);
                          }}
                          autoFocus
                          className="h-6 text-xs flex-1"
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
                      {renamingPageId !== p.id && (
                        <div className="flex items-center shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void handleMovePage(idx, -1)}
                            className="p-0.5 text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                            aria-label={`Subir ${p.title}`}
                          >
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pages.length - 1}
                            onClick={() => void handleMovePage(idx, 1)}
                            className="p-0.5 text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                            aria-label={`Bajar ${p.title}`}
                          >
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingPageId(p.id);
                              setRenamePageDraft(p.title);
                            }}
                            className="p-0.5 text-muted hover:text-foreground cursor-pointer"
                            aria-label={`Renombrar ${p.title}`}
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePage(p)}
                            className="p-0.5 text-muted hover:text-danger cursor-pointer"
                            aria-label={`Eliminar ${p.title}`}
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Editor sincronizado */}
              <div className="lg:col-span-9 min-w-0">
                {activePage ? (
                  <RichTextEditor
                    key={activePage.id}
                    value={activePage.contentJson}
                    onChange={handleEditorChange}
                    onActivity={sendTypingPresence}
                    placeholder="Escribe notas compartidas con el Máster o el jugador…"
                    minHeightClass="min-h-[20rem]"
                  />
                ) : (
                  <div className="rounded-[2px] border border-border p-8 text-center text-sm text-muted">
                    Crea una página para empezar a escribir.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modales */}
      <ModalDialog
        open={Boolean(nbModal)}
        onClose={() => setNbModal(null)}
        title={nbModal?.mode === 'create' ? 'Nuevo cuaderno compartido' : 'Renombrar cuaderno'}
        className="modal-dialog-sm"
      >
        {nbModal && (
          <div className="space-y-3.5">
            <Field label="Título del cuaderno">
              <Input
                value={nbModal.title}
                onChange={(e) => setNbModal({ ...nbModal, title: e.target.value })}
                placeholder="Ej. Diario de la sesión / Secretos del personaje"
                autoFocus
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button variant="secondary" size="sm" onClick={() => setNbModal(null)}>
                Cancelar
              </Button>
              <Button size="sm" disabled={!nbModal.title.trim()} onClick={() => void handleSaveNbModal()}>
                Guardar
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>

      <ModalDialog
        open={Boolean(confirmDeleteNb)}
        onClose={() => setConfirmDeleteNb(null)}
        title="Eliminar cuaderno"
        className="modal-dialog-sm"
      >
        <div className="space-y-4">
          <p className="text-sm">
            ¿Eliminar el cuaderno <strong>{confirmDeleteNb?.title}</strong> y todas sus páginas?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDeleteNb(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void handleDeleteNb()}>
              Eliminar
            </Button>
          </div>
        </div>
      </ModalDialog>

      <ModalDialog
        open={Boolean(confirmDeletePage)}
        onClose={() => setConfirmDeletePage(null)}
        title="Eliminar página"
        className="modal-dialog-sm"
      >
        <div className="space-y-4">
          <p className="text-sm">
            ¿Eliminar la página <strong>{confirmDeletePage?.title}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDeletePage(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void handleDeletePage()}>
              Eliminar
            </Button>
          </div>
        </div>
      </ModalDialog>
    </AnimaPlate>
  );
}
export default CampaignNotebooksPanel;
