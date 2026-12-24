import * as React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  Globe,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  PageLockedError,
  createCampaignNotebookApi,
  createCampaignNotebookPageApi,
  deleteCampaignNotebookApi,
  deleteCampaignNotebookPageApi,
  getCampaignNotebookDetailApi,
  listCampaignNotebooksApi,
  listNotebookShareCandidatesApi,
  pollCampaignNotebookPageApi,
  reorderCampaignNotebookPagesApi,
  saveCampaignNotebookPageApi,
  sendNotebookPresenceApi,
  updateCampaignNotebookApi,
  type CampaignNotebookPage,
  type CampaignNotebookSummary,
  type EditingPresence,
  type NotebookShareCandidate,
  type NotebookVisibility,
} from '@/services/notebooksApi';
import { RichTextEditor } from '@/ui/components/RichTextEditor';
import { EMPTY_TIPTAP_JSON } from '@/ui/lib/richText';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button, Field, Input } from '@/ui/primitives/ui';

/**
 * Panel de Cuadernos Compartidos de Campaña (Jugador dueño ↔ Máster) sobre Cloudflare D1.
 * Usa bloqueo exclusivo de escritura: mientras una persona está escribiendo, la otra ve
 * la página en solo lectura hasta que pare (y recibe sus cambios automáticamente).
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
  const [lockedBy, setLockedBy] = React.useState<EditingPresence | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Modales
  const [nbModal, setNbModal] = React.useState<{
    mode: 'create' | 'edit';
    title: string;
    id?: string;
    visibility: NotebookVisibility;
    sharedUserIds: string[];
  } | null>(null);
  const [candidates, setCandidates] = React.useState<NotebookShareCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = React.useState(false);
  const [confirmDeleteNb, setConfirmDeleteNb] = React.useState<CampaignNotebookSummary | null>(null);
  const [renamingPageId, setRenamingPageId] = React.useState<string | null>(null);
  const [renamePageDraft, setRenamePageDraft] = React.useState('');
  const [confirmDeletePage, setConfirmDeletePage] = React.useState<CampaignNotebookPage | null>(null);

  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = React.useRef(false);
  const localContentRef = React.useRef<string>(EMPTY_TIPTAP_JSON);
  const localVersionRef = React.useRef<number>(1);
  const lastLockHeartbeatRef = React.useRef<number>(0);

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

  React.useEffect(() => {
    if (!activePage) return;
    dirtyRef.current = false;
    localContentRef.current = activePage.contentJson;
    localVersionRef.current = activePage.version;
    setLockedBy(null);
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

  // Polling ligero cada 2.5 s mientras la pestaña esté visible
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
        setLockedBy(res.editingBy);
        if (res.changed && !dirtyRef.current) {
          localVersionRef.current = res.page.version;
          localContentRef.current = res.page.contentJson;
          setPages((prev) => prev.map((p) => (p.id === res.page.id ? res.page : p)));
          if (res.page.lastEditedByName) {
            setSyncNotice(`Actualizado por ${res.page.lastEditedByName}`);
          }
        }
      } catch {
        // Ignorar fallo transitorio de polling
      }
    };

    const intervalId = setInterval(() => {
      void tick();
    }, 2500);

    return () => {
      clearInterval(intervalId);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      void sendNotebookPresenceApi(campaignId, nbId, pgId, false).catch(() => undefined);
    };
  }, [campaignId, activeNb?.id, activePageId]);

  const acquireOrRenewLock = () => {
    if (!activeNb || !activePageId) return;
    const now = Date.now();
    if (now - lastLockHeartbeatRef.current < 4000) return;
    lastLockHeartbeatRef.current = now;
    void sendNotebookPresenceApi(campaignId, activeNb.id, activePageId, true).catch((err: unknown) => {
      if (err instanceof PageLockedError) {
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        dirtyRef.current = false;
        setLockedBy(err.editingBy);
      }
    });
  };

  const persistPage = async (nbId: string, pgId: string, contentJson: string) => {
    setSaveState('saving');
    try {
      const saved = await saveCampaignNotebookPageApi(campaignId, nbId, pgId, {
        contentJson,
      });
      // Guardar libera automáticamente el bloqueo exclusivo en el servidor
      lastLockHeartbeatRef.current = 0;
      dirtyRef.current = false;
      localVersionRef.current = saved.version;
      localContentRef.current = saved.contentJson;
      setSyncNotice(null);
      setLockedBy(null);
      setPages((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setSaveState('saved');
      setError(null);
    } catch (err: unknown) {
      if (err instanceof PageLockedError) {
        dirtyRef.current = false;
        setLockedBy(err.editingBy);
        setSaveState('idle');
        return;
      }
      setSaveState('error');
      setError(err instanceof Error ? err.message : 'Error al guardar cambios.');
    }
  };

  const handleEditorChange = (nextJson: string) => {
    if (!activeNb || !activePageId || lockedBy) return;
    acquireOrRenewLock();
    dirtyRef.current = true;
    localContentRef.current = nextJson;
    setPages((prev) =>
      prev.map((p) => (p.id === activePageId ? { ...p, contentJson: nextJson } : p)),
    );
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const nbId = activeNb.id;
    const pgId = activePageId;
    // Al parar de escribir (~1.5 s), guarda y libera el bloqueo para la otra persona
    saveTimerRef.current = setTimeout(() => {
      void persistPage(nbId, pgId, localContentRef.current);
    }, 1500);
  };

  const openNbModal = async (
    initial: {
      mode: 'create' | 'edit';
      title: string;
      id?: string;
      visibility: NotebookVisibility;
      sharedUserIds: string[];
    },
  ) => {
    setNbModal(initial);
    setLoadingCandidates(true);
    try {
      const list = await listNotebookShareCandidatesApi(campaignId);
      setCandidates(list);
    } catch {
      setCandidates([]);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleSaveNbModal = async () => {
    if (!nbModal || !nbModal.title.trim()) return;
    setError(null);
    try {
      if (nbModal.mode === 'create') {
        const res = await createCampaignNotebookApi(campaignId, {
          title: nbModal.title.trim(),
          visibility: nbModal.visibility,
          sharedUserIds: nbModal.visibility === 'selected' ? nbModal.sharedUserIds : [],
        });
        setNbModal(null);
        await refreshList();
        setActiveNb(res.notebook);
        setPages(res.pages);
        setActivePageId(res.pages[0]?.id ?? null);
      } else if (nbModal.id) {
        const updated = await updateCampaignNotebookApi(campaignId, nbModal.id, {
          title: nbModal.title.trim(),
          visibility: nbModal.visibility,
          sharedUserIds: nbModal.visibility === 'selected' ? nbModal.sharedUserIds : [],
        });
        setNbModal(null);
        if (activeNb?.id === updated.id) {
          setActiveNb({
            ...activeNb,
            title: updated.title,
            visibility: updated.visibility,
            sharedUserIds: updated.sharedUserIds,
          });
        }
        await refreshList();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el cuaderno.');
    }
  };

  const renderVisibilityBadge = (nb: CampaignNotebookSummary) => {
    if (nb.visibility === 'public') {
      return (
        <Badge variant="success" className="gap-1">
          <Globe className="h-2.5 w-2.5" aria-hidden="true" />
          Público
        </Badge>
      );
    }
    if (nb.visibility === 'selected') {
      return (
        <Badge variant="primary" className="gap-1">
          <Users className="h-2.5 w-2.5" aria-hidden="true" />
          Compartido ({nb.sharedUserIds.length > 0 ? nb.sharedUserIds.length : 'grupo'})
        </Badge>
      );
    }
    return (
      <Badge variant="neutral" className="gap-1">
        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
        Solo + Máster
      </Badge>
    );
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
      title={isMaster ? 'Cuadernos de Campaña' : 'Cuadernos de Campaña'}
      right={
        !activeNb ? (
          <Button
            size="sm"
            onClick={() =>
              void openNbModal({
                mode: 'create',
                title: '',
                visibility: 'private',
                sharedUserIds: [],
              })
            }
          >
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
                  ? 'Crea un cuaderno público, privado o compártelo solo con los jugadores que elijas.'
                  : 'Crea un cuaderno y elige si es solo para ti y el Máster, para participantes concretos o para todo el grupo.'}
              </p>
              <Button
                size="sm"
                onClick={() =>
                  void openNbModal({
                    mode: 'create',
                    title: '',
                    visibility: 'private',
                    sharedUserIds: [],
                  })
                }
              >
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
                        De: {nb.ownerName}
                        {nb.characterName ? ` · ${nb.characterName}` : ''}
                      </p>
                    </div>
                    <Badge variant="neutral">{nb.pageCount} pág.</Badge>
                  </div>

                  <div>{renderVisibilityBadge(nb)}</div>

                  <div className="mt-auto pt-2 border-t border-border/60 flex items-center justify-between gap-1">
                    <Button size="sm" onClick={() => void openNotebook(nb.id)}>
                      Abrir cuaderno
                    </Button>
                    {nb.canManage && (
                      <div className="flex items-center gap-0.5">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Editar nombre y visibilidad"
                          aria-label={`Editar cuaderno ${nb.title}`}
                          onClick={() =>
                            void openNbModal({
                              mode: 'edit',
                              id: nb.id,
                              title: nb.title,
                              visibility: nb.visibility,
                              sharedUserIds: nb.sharedUserIds,
                            })
                          }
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
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : loadingDetail ? (
          <p className="text-sm text-muted text-center py-6">Abriendo cuaderno…</p>
        ) : (
          <div className="space-y-3">
            {/* Barra superior de estado / bloqueo exclusivo */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] rounded-[2px] border border-border bg-surface-elevated/60 px-3 py-1.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <strong className="font-display text-sm text-foreground">{activeNb.title}</strong>
                {renderVisibilityBadge(activeNb)}
                {activeNb.canManage && (
                  <button
                    type="button"
                    onClick={() =>
                      void openNbModal({
                        mode: 'edit',
                        id: activeNb.id,
                        title: activeNb.title,
                        visibility: activeNb.visibility,
                        sharedUserIds: activeNb.sharedUserIds,
                      })
                    }
                    className="text-[10.5px] text-primary underline cursor-pointer"
                  >
                    Compartir / Permisos
                  </button>
                )}
                {lockedBy && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 rounded-[2px] bg-warning-soft text-warning border border-warning/40 px-2 py-0.5 font-medium"
                  >
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {lockedBy.name} está escribiendo… Edición bloqueada hasta que pare.
                  </span>
                )}
                {!lockedBy && syncNotice && (
                  <span className="inline-flex items-center gap-1 text-success font-medium">
                    {syncNotice}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-muted tabular-nums">
                {activePage && <span>v{activePage.version}</span>}
                <span>·</span>
                {lockedBy ? (
                  <span>Solo lectura</span>
                ) : saveState === 'saving' ? (
                  <span>Guardando…</span>
                ) : saveState === 'error' ? (
                  <span className="text-danger">Error</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-success">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Sincronizado
                  </span>
                )}
              </div>
            </div>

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
                      {renamingPageId !== p.id && !lockedBy && (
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

              {/* Editor bloqueado automáticamente si la otra persona está escribiendo */}
              <div className="lg:col-span-9 min-w-0">
                {activePage ? (
                  <RichTextEditor
                    key={activePage.id}
                    value={activePage.contentJson}
                    editable={!lockedBy}
                    onChange={handleEditorChange}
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

      {/* Modal crear / editar visibilidad del cuaderno */}
      <ModalDialog
        open={Boolean(nbModal)}
        onClose={() => setNbModal(null)}
        title={nbModal?.mode === 'create' ? 'Nuevo cuaderno de campaña' : 'Configurar cuaderno y visibilidad'}
        className="max-w-md"
      >
        {nbModal && (
          <div className="space-y-4">
            <Field label="Título del cuaderno">
              <Input
                value={nbModal.title}
                onChange={(e) => setNbModal({ ...nbModal, title: e.target.value })}
                placeholder="Ej. Diario de la sesión / Secretos del personaje"
                autoFocus
              />
            </Field>

            <div className="space-y-2">
              <span className="text-[11px] font-medium text-muted block">
                ¿Quién puede ver y editar este cuaderno? (El Máster siempre tiene acceso)
              </span>
              <div className="space-y-1.5 text-xs">
                {(
                  [
                    { id: 'private', label: 'Privado (solo tú y el Máster)', icon: Lock },
                    { id: 'selected', label: 'Participantes concretos', icon: Users },
                    { id: 'public', label: 'Público (toda la campaña)', icon: Globe },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <label
                    key={id}
                    className={`flex items-center gap-2 rounded-[2px] border px-3 py-2 cursor-pointer transition-colors ${
                      nbModal.visibility === id
                        ? 'border-primary bg-primary-soft/50 text-foreground font-medium'
                        : 'border-border bg-surface hover:bg-surface-elevated text-foreground/85'
                    }`}
                  >
                    <input
                      type="radio"
                      name="nb-visibility"
                      checked={nbModal.visibility === id}
                      onChange={() => setNbModal({ ...nbModal, visibility: id })}
                      className="accent-primary"
                    />
                    <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {nbModal.visibility === 'selected' && (
              <div className="rounded-[2px] border border-border bg-surface-elevated/50 p-3 space-y-2">
                <span className="text-[11px] font-semibold text-foreground block">
                  Elige los participantes autorizados
                </span>
                {loadingCandidates ? (
                  <p className="text-xs text-muted">Cargando participantes…</p>
                ) : candidates.length === 0 ? (
                  <p className="text-xs text-muted">
                    No hay otros participantes visibles disponibles en esta campaña.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {candidates.map((cand) => {
                      const checked = nbModal.sharedUserIds.includes(cand.userId);
                      return (
                        <label key={cand.userId} className="flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? nbModal.sharedUserIds.filter((x) => x !== cand.userId)
                                : [...nbModal.sharedUserIds, cand.userId];
                              setNbModal({ ...nbModal, sharedUserIds: next });
                            }}
                            className="accent-primary"
                          />
                          <span>{cand.label}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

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
