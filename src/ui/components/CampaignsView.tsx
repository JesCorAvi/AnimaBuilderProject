import * as React from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Link2,
  LogIn,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  ScrollText,
  Shield,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  createCampaignApi,
  createHandoutApi,
  deleteCampaignApi,
  deleteHandoutApi,
  getCampaignDetailApi,
  listCampaigns,
  removeCampaignMemberApi,
  setMemberVisibilityApi,
  updateCampaignApi,
  updateHandoutApi,
  validateHandoutUrlClient,
  type CampaignDetail,
  type CampaignHandout,
  type CampaignSummary,
  type HandoutType,
} from '@/services/campaignsApi';
import { CampaignBestiaryPanel, CampaignDjScreenPanel } from '@/ui/components/CampaignMasterTools';
import { CampaignNotebooksPanel } from '@/ui/components/CampaignNotebooksPanel';
import { RichTextEditor } from '@/ui/components/RichTextEditor';
import { useCharacterStore } from '@/store/useCharacterStore';
import { pluralEs } from '@/ui/lib/formatSource';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import { BreadcrumbBar } from '@/ui/primitives/Breadcrumb';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { PortraitAvatar } from '@/ui/primitives/PortraitAvatar';
import { Badge, Button, Card, CardContent, Field, Input, Select, Textarea, ToggleSwitch } from '@/ui/primitives/ui';

const HANDOUT_TYPE_META: Record<HandoutType, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  note: { label: 'Nota / Texto', icon: FileText },
  image: { label: 'Imagen (URL https://)', icon: ImageIcon },
  file: { label: 'Archivo / Enlace (https://)', icon: Paperclip },
};

function HandoutPreviewImage({ url, title, onZoom }: { url: string; title: string; onZoom?: () => void }) {
  const [broken, setBroken] = React.useState(false);
  if (broken) {
    return (
      <div className="rounded-[2px] border border-border bg-surface-elevated p-3 text-xs text-muted">
        No se pudo cargar la imagen externa.{' '}
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-primary">
          Abrir enlace
        </a>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onZoom}
      className="block w-full overflow-hidden rounded-[2px] border border-border bg-surface-elevated cursor-zoom-in"
      title="Ampliar imagen"
    >
      <img
        src={url}
        alt={title}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setBroken(true)}
        className="max-h-56 w-full object-contain mx-auto"
      />
    </button>
  );
}

export function CampaignsView() {
  const authUser = useCharacterStore((s) => s.authUser);
  const setAuthDialogOpen = useCharacterStore((s) => s.setAuthDialogOpen);
  const activeCampaignId = useCharacterStore((s) => s.activeCampaignId);
  const setActiveCampaignId = useCharacterStore((s) => s.setActiveCampaignId);
  const selectCharacter = useCharacterStore((s) => s.selectCharacter);
  const openMasterReadOnlySheet = useCharacterStore((s) => s.openMasterReadOnlySheet);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);

  const [loadingList, setLoadingList] = React.useState(false);
  const [asMaster, setAsMaster] = React.useState<CampaignSummary[]>([]);
  const [asPlayer, setAsPlayer] = React.useState<CampaignSummary[]>([]);
  const [detail, setDetail] = React.useState<CampaignDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = React.useState(false);

  // Modales
  const [campaignModal, setCampaignModal] = React.useState<{
    mode: 'create' | 'edit';
    name: string;
    description: string;
  } | null>(null);
  const [savingCampaign, setSavingCampaign] = React.useState(false);
  const [confirmDeleteCampaign, setConfirmDeleteCampaign] = React.useState(false);
  const [confirmRemoveMember, setConfirmRemoveMember] = React.useState<{
    id: string;
    label: string;
    isLeave: boolean;
  } | null>(null);

  const [handoutModal, setHandoutModal] = React.useState<{
    mode: 'create' | 'edit';
    id?: string;
    title: string;
    type: HandoutType;
    content: string;
    url: string;
    isRevealed: boolean;
  } | null>(null);
  const [savingHandout, setSavingHandout] = React.useState(false);
  const [confirmDeleteHandout, setConfirmDeleteHandout] = React.useState<CampaignHandout | null>(null);
  const [zoomImage, setZoomImage] = React.useState<{ url: string; title: string } | null>(null);
  const [masterSubTab, setMasterSubTab] = React.useState<'general' | 'dj' | 'bestiario'>('general');

  const refreshList = React.useCallback(async () => {
    if (!authUser) return;
    setLoadingList(true);
    setError(null);
    try {
      const data = await listCampaigns();
      setAsMaster(data.asMaster);
      setAsPlayer(data.asPlayer);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las campañas.');
    } finally {
      setLoadingList(false);
    }
  }, [authUser]);

  const refreshDetail = React.useCallback(async (id: string) => {
    if (!authUser) return;
    setLoadingDetail(true);
    setError(null);
    try {
      const data = await getCampaignDetailApi(id);
      setDetail(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la campaña.');
      setDetail(null);
    } finally {
      setLoadingDetail(false);
    }
  }, [authUser]);

  React.useEffect(() => {
    if (!authUser) return;
    if (activeCampaignId) {
      setMasterSubTab('general');
      void refreshDetail(activeCampaignId);
    } else {
      setDetail(null);
      void refreshList();
    }
  }, [authUser, activeCampaignId, refreshDetail, refreshList]);

  // Sin login: aviso claro y 0 llamadas a /api/campaigns
  if (!authUser) {
    return (
      <div className="max-w-xl mx-auto my-10 anima-plate p-6 text-center space-y-4">
        <ScrollText className="h-9 w-9 text-primary mx-auto" aria-hidden="true" />
        <div className="space-y-1">
          <h1 className="font-title text-2xl font-semibold text-foreground">Campañas</h1>
          <p className="font-display text-[15px] text-muted leading-relaxed">
            Crea campañas como Máster, invita a tus jugadores con enlace seguro, controla la
            visibilidad de personajes y revela notas, mapas o enlaces en el momento exacto.
          </p>
        </div>
        <div className="pt-1">
          <Button size="lg" onClick={() => setAuthDialogOpen(true)}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Continuar con Google
          </Button>
        </div>
        <p className="text-[11px] text-muted">
          Sin iniciar sesión puedes seguir usando todas tus fichas en modo invitado local (IndexedDB).
        </p>
      </div>
    );
  }

  const handleSaveCampaignModal = async () => {
    if (!campaignModal || !campaignModal.name.trim() || savingCampaign) return;
    setSavingCampaign(true);
    setError(null);
    try {
      if (campaignModal.mode === 'create') {
        const created = await createCampaignApi({
          name: campaignModal.name.trim(),
          description: campaignModal.description.trim(),
        });
        setCampaignModal(null);
        setActiveCampaignId(created.id);
      } else if (detail && detail.role === 'master') {
        await updateCampaignApi(detail.campaign.id, {
          name: campaignModal.name.trim(),
          description: campaignModal.description.trim(),
        });
        setCampaignModal(null);
        await refreshDetail(detail.campaign.id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la campaña.');
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleRegenerateInvite = async () => {
    if (!detail || detail.role !== 'master') return;
    setError(null);
    try {
      await updateCampaignApi(detail.campaign.id, { regenerateInviteCode: true });
      setCopiedInvite(false);
      await refreshDetail(detail.campaign.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo regenerar el enlace.');
    }
  };

  const handleCopyInvite = async (inviteUrl: string) => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      setError('No se pudo copiar automáticamente. Copia el enlace manualmente.');
    }
  };

  const handleDeleteCampaign = async () => {
    if (!detail || detail.role !== 'master') return;
    setError(null);
    try {
      await deleteCampaignApi(detail.campaign.id);
      setConfirmDeleteCampaign(false);
      setDetail(null);
      setActiveCampaignId(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la campaña.');
    }
  };

  const handleToggleMemberVisibility = async (memberId: string, nextRevealed: boolean) => {
    if (!detail || detail.role !== 'master') return;
    setError(null);
    try {
      await setMemberVisibilityApi(detail.campaign.id, memberId, nextRevealed);
      await refreshDetail(detail.campaign.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la visibilidad.');
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!detail || !confirmRemoveMember) return;
    setError(null);
    try {
      await removeCampaignMemberApi(detail.campaign.id, confirmRemoveMember.id);
      const wasLeave = confirmRemoveMember.isLeave;
      setConfirmRemoveMember(null);
      if (wasLeave) {
        setDetail(null);
        setActiveCampaignId(null);
      } else {
        await refreshDetail(detail.campaign.id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar los miembros.');
    }
  };

  const handleSaveHandout = async () => {
    if (!detail || detail.role !== 'master' || !handoutModal || !handoutModal.title.trim()) return;
    if (handoutModal.type === 'image' || handoutModal.type === 'file') {
      const check = validateHandoutUrlClient(handoutModal.url);
      if (!check.valid || !check.url) {
        setError(check.valid ? 'Introduce una URL externa https://.' : check.reason);
        return;
      }
    }
    setSavingHandout(true);
    setError(null);
    try {
      if (handoutModal.mode === 'create') {
        await createHandoutApi(detail.campaign.id, {
          title: handoutModal.title.trim(),
          type: handoutModal.type,
          content: handoutModal.content,
          url: handoutModal.type === 'note' ? null : handoutModal.url.trim(),
          isRevealed: handoutModal.isRevealed,
        });
      } else if (handoutModal.id) {
        await updateHandoutApi(detail.campaign.id, handoutModal.id, {
          title: handoutModal.title.trim(),
          type: handoutModal.type,
          content: handoutModal.content,
          url: handoutModal.type === 'note' ? null : handoutModal.url.trim(),
          isRevealed: handoutModal.isRevealed,
        });
      }
      setHandoutModal(null);
      await refreshDetail(detail.campaign.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el recurso.');
    } finally {
      setSavingHandout(false);
    }
  };

  const handleToggleHandout = async (h: CampaignHandout) => {
    if (!detail || detail.role !== 'master') return;
    setError(null);
    try {
      await updateHandoutApi(detail.campaign.id, h.id, { isRevealed: !h.isRevealed });
      await refreshDetail(detail.campaign.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la visibilidad del recurso.');
    }
  };

  const handleDeleteHandout = async () => {
    if (!detail || detail.role !== 'master' || !confirmDeleteHandout) return;
    setError(null);
    try {
      await deleteHandoutApi(detail.campaign.id, confirmDeleteHandout.id);
      setConfirmDeleteHandout(null);
      await refreshDetail(detail.campaign.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el recurso.');
    }
  };

  // --- VISTA DETALLE DE CAMPAÑA ---
  if (activeCampaignId) {
    const inviteUrl =
      detail?.role === 'master' && typeof window !== 'undefined'
        ? `${window.location.origin}/?invite=${detail.campaign.inviteCode}`
        : '';

    return (
      <div className="max-w-6xl mx-auto space-y-5 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BreadcrumbBar
            items={[
              { label: 'Inicio', href: '/', onSelect: () => setActiveTab('dashboard') },
              {
                label: 'Campañas',
                href: '/?view=campaigns',
                onSelect: () => setActiveCampaignId(null),
              },
              { label: detail?.campaign.name ?? 'Campaña' },
            ]}
            showHistoryControls
            canGoBack
            backLabel="Volver a Campañas"
            onBack={() => setActiveCampaignId(null)}
          />
          {detail?.role === 'master' && (
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCampaignModal({
                    mode: 'edit',
                    name: detail.campaign.name,
                    description: detail.campaign.description,
                  })
                }
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar campaña
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setConfirmDeleteCampaign(true)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Eliminar
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3.5 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        {loadingDetail && !detail ? (
          <div className="anima-plate p-8 text-center text-sm text-muted">Cargando campaña…</div>
        ) : !detail ? (
          <div className="anima-plate p-8 text-center text-sm text-muted">
            No se pudo mostrar esta campaña.
          </div>
        ) : (
          <>
            {/* Cabecera editorial */}
            <div
              className="anima-plate px-5 py-4 space-y-2 border-b-2"
              style={{ borderBottomColor: 'var(--band-core)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h1 className="font-title text-[1.45rem] font-semibold tracking-[0.04em] text-primary">
                      {detail.campaign.name}
                    </h1>
                    <Badge variant={detail.role === 'master' ? 'primary' : 'neutral'}>
                      {detail.role === 'master' ? 'Máster' : `Jugador · DJ: ${detail.campaign.masterName}`}
                    </Badge>
                  </div>
                  {detail.campaign.description && (
                    <p className="font-display text-[14.5px] text-foreground/90 whitespace-pre-line">
                      {detail.campaign.description}
                    </p>
                  )}
                </div>
              </div>

              {detail.role === 'master' && (
                <div className="pt-3 mt-2 border-t border-border/70 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Enlace de invitación:
                  </span>
                  <div className="relative flex-1 min-w-60">
                    <Link2 className="h-3.5 w-3.5 text-muted absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <Input
                      readOnly
                      value={inviteUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      className="pl-7 h-7 font-mono text-[11.5px] bg-surface-elevated/60"
                      aria-label="Enlace de invitación de campaña"
                    />
                  </div>
                  <Button size="sm" onClick={() => void handleCopyInvite(inviteUrl)}>
                    {copiedInvite ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copiedInvite ? 'Copiado' : 'Copiar'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void handleRegenerateInvite()} title="Invalidar enlace actual y generar uno nuevo">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Regenerar
                  </Button>
                </div>
              )}
              {detail.role === 'master' && (
                <div className="pt-2 mt-2 border-t border-border/70 flex items-center gap-1 overflow-x-auto" role="tablist" aria-label="Vistas de Máster">
                  {(
                    [
                      ['general', 'Jugadores y Recursos'],
                      ['dj', 'Pantalla del DJ'],
                      ['bestiario', 'Bestiario de campaña'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={masterSubTab === id}
                      onClick={() => setMasterSubTab(id)}
                      className={`min-h-[34px] px-3 py-1 rounded-[2px] border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                        masterSubTab === id
                          ? 'border-primary bg-primary-solid text-primary-foreground font-semibold'
                          : 'border-border-strong/60 bg-surface text-muted hover:text-foreground'
                      }`}
                    >
                      {id === 'dj' && <Shield className="h-3.5 w-3.5" aria-hidden="true" />}
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {detail.role === 'master' && masterSubTab === 'dj' ? (
              <CampaignDjScreenPanel
                campaignId={detail.campaign.id}
                members={detail.members}
                onOpenSheet={(characterId) => void openMasterReadOnlySheet(detail.campaign.id, characterId)}
              />
            ) : detail.role === 'master' && masterSubTab === 'bestiario' ? (
              <CampaignBestiaryPanel campaignId={detail.campaign.id} />
            ) : (
            <>
            {/* SECCIÓN JUGADORES Y PERSONAJES */}
            <AnimaPlate
              title={detail.role === 'master' ? 'Jugadores y Personajes' : 'Compañeros de grupo'}
              right={
                <span className="text-[11px] opacity-90">
                  {pluralEs(detail.members.length, 'personaje', 'personajes')}
                </span>
              }
            >
              <div className="p-4">
                {detail.members.length === 0 ? (
                  <p className="text-sm text-muted text-center py-6">
                    Todavía no se ha unido ningún personaje. Comparte el enlace de invitación con tus jugadores.
                  </p>
                ) : detail.role === 'master' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {detail.members.map((m) => (
                      <div key={m.id} className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/40 p-3 space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <PortraitAvatar url={m.portraitUrl} name={m.name} className="h-12 w-12" />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-[1.08rem] font-semibold text-foreground truncate leading-tight">
                              {m.name}
                            </h3>
                            <p className="text-[11px] text-muted truncate">
                              {m.race} · {m.category} Nv {m.level}
                            </p>
                            <p className="text-[10.5px] text-muted truncate">
                              Jugador: <strong className="text-foreground/85">{m.playerName}</strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-border/60">
                          <Button
                            size="sm"
                            onClick={() => void openMasterReadOnlySheet(detail.campaign.id, m.characterId)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Ver ficha
                          </Button>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant={m.isRevealed ? 'secondary' : 'outline'}
                              onClick={() => void handleToggleMemberVisibility(m.id, !m.isRevealed)}
                              title={m.isRevealed ? 'Ocultar personaje a otros jugadores' : 'Hacer visible a otros jugadores'}
                            >
                              {m.isRevealed ? (
                                <>
                                  <Eye className="h-3 w-3 text-success" aria-hidden="true" />
                                  Visible
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3 w-3 text-warning" aria-hidden="true" />
                                  Oculto
                                </>
                              )}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-danger hover:bg-danger-soft"
                              aria-label={`Expulsar ${m.name}`}
                              title="Expulsar de la campaña"
                              onClick={() =>
                                setConfirmRemoveMember({ id: m.id, label: m.name, isLeave: false })
                              }
                            >
                              <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {detail.members.map((m) =>
                      m.hidden ? (
                        <div
                          key={m.id}
                          className="rounded-[2px] border border-dashed border-border-strong bg-surface-elevated/35 p-3 flex items-center gap-3"
                        >
                          <div className="h-12 w-12 rounded-[2px] border border-dashed border-brass/70 bg-surface-muted text-muted flex items-center justify-center font-title text-xl font-semibold shrink-0">
                            ?
                          </div>
                          <div className="min-w-0">
                            <div className="font-display italic text-sm text-muted">
                              Personaje oculto por el Máster
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          key={m.id}
                          className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/40 p-3 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PortraitAvatar url={m.portraitUrl} name={m.name} className="h-12 w-12" />
                            <div className="min-w-0">
                              <h3 className="font-display text-[1.08rem] font-semibold text-foreground truncate leading-tight">
                                {m.name}
                              </h3>
                              {m.isOwn && (
                                <span className="text-[10.5px] text-primary font-medium">
                                  Tu personaje {!m.isRevealed ? '· (Oculto al grupo)' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                          {m.isOwn && (
                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => selectCharacter(m.characterId, 'principal')}
                              >
                                Abrir
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-danger hover:bg-danger-soft"
                                title="Abandonar campaña"
                                aria-label={`Abandonar campaña con ${m.name}`}
                                onClick={() =>
                                  setConfirmRemoveMember({ id: m.id, label: m.name, isLeave: true })
                                }
                              >
                                <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            </AnimaPlate>

            {/* SECCIÓN INFORMACIÓN Y RECURSOS (HANDOUTS) */}
            <AnimaPlate
              title={detail.role === 'master' ? 'Información y Recursos (Handouts)' : 'Información y Recursos revelados'}
              right={
                detail.role === 'master' ? (
                  <Button
                    size="sm"
                    onClick={() =>
                      setHandoutModal({
                        mode: 'create',
                        title: '',
                        type: 'note',
                        content: '',
                        url: '',
                        isRevealed: false,
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Añadir recurso
                  </Button>
                ) : undefined
              }
            >
              <div className="p-4">
                {detail.handouts.length === 0 ? (
                  <p className="text-sm text-muted text-center py-6">
                    {detail.role === 'master'
                      ? 'Añade notas, imágenes (https://) o enlaces a archivos/mapas. Por defecto se crean ocultos hasta que decidas mostrarlos.'
                      : 'El Máster todavía no ha revelado ningún recurso para el grupo.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {detail.handouts.map((h) => {
                      const TypeIcon = HANDOUT_TYPE_META[h.type].icon;
                      return (
                        <article
                          key={h.id}
                          className="rounded-[2px] border border-border-strong/70 bg-surface p-3.5 flex flex-col gap-2.5"
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <TypeIcon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                              <h3 className="font-display text-[1.08rem] font-semibold text-foreground truncate">
                                {h.title}
                              </h3>
                            </div>
                            {detail.role === 'master' && (
                              <Badge variant={h.isRevealed ? 'success' : 'warning'} className="shrink-0">
                                {h.isRevealed ? 'Visible' : 'Oculto'}
                              </Badge>
                            )}
                          </div>

                          {h.type === 'image' && h.url && (
                            <HandoutPreviewImage
                              url={h.url}
                              title={h.title}
                              onZoom={() => setZoomImage({ url: h.url!, title: h.title })}
                            />
                          )}

                          {h.content && (
                            <RichTextEditor
                              value={h.content}
                              editable={false}
                              minHeightClass="min-h-0"
                            />
                          )}

                          {h.type === 'file' && h.url && (
                            <a
                              href={h.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline hover:opacity-85 w-fit"
                            >
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              Abrir archivo / enlace externo
                            </a>
                          )}

                          {detail.role === 'master' && (
                            <div className="mt-auto pt-2 border-t border-border/60 flex items-center justify-between gap-1.5">
                              <Button
                                size="sm"
                                variant={h.isRevealed ? 'secondary' : 'default'}
                                onClick={() => void handleToggleHandout(h)}
                              >
                                {h.isRevealed ? (
                                  <>
                                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                    Ocultar
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    Mostrar a jugadores
                                  </>
                                )}
                              </Button>
                              <div className="flex items-center gap-0.5">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  title="Editar recurso"
                                  aria-label={`Editar recurso ${h.title}`}
                                  onClick={() =>
                                    setHandoutModal({
                                      mode: 'edit',
                                      id: h.id,
                                      title: h.title,
                                      type: h.type,
                                      content: h.content,
                                      url: h.url ?? '',
                                      isRevealed: h.isRevealed,
                                    })
                                  }
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-danger hover:bg-danger-soft"
                                  title="Eliminar recurso"
                                  aria-label={`Eliminar recurso ${h.title}`}
                                  onClick={() => setConfirmDeleteHandout(h)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </AnimaPlate>
            {/* SECCIÓN CUADERNOS COMPARTIDOS (JUGADOR ↔ MÁSTER) */}
            <CampaignNotebooksPanel
              campaignId={detail.campaign.id}
              isMaster={detail.role === 'master'}
            />
            </>
            )}
          </>
        )}

        {/* Modal editar campaña */}
        <ModalDialog
          open={Boolean(campaignModal)}
          onClose={() => setCampaignModal(null)}
          title={campaignModal?.mode === 'edit' ? 'Editar campaña' : 'Nueva campaña'}
          className="modal-dialog-sm"
        >
          {campaignModal && (
            <div className="space-y-3.5">
              <Field label="Nombre de la campaña">
                <Input
                  value={campaignModal.name}
                  onChange={(e) => setCampaignModal({ ...campaignModal, name: e.target.value })}
                  placeholder="Ej. Crónicas de Abel"
                  autoFocus
                />
              </Field>
              <Field label="Descripción / Sinopsis">
                <Textarea
                  rows={4}
                  value={campaignModal.description}
                  onChange={(e) => setCampaignModal({ ...campaignModal, description: e.target.value })}
                  placeholder="Ambientación, tono o notas para los jugadores…"
                />
              </Field>
              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <Button variant="secondary" size="sm" onClick={() => setCampaignModal(null)}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  disabled={!campaignModal.name.trim() || savingCampaign}
                  onClick={() => void handleSaveCampaignModal()}
                >
                  {savingCampaign ? 'Guardando…' : 'Guardar'}
                </Button>
              </div>
            </div>
          )}
        </ModalDialog>

        {/* Modal crear/editar handout */}
        <ModalDialog
          open={Boolean(handoutModal)}
          onClose={() => setHandoutModal(null)}
          title={handoutModal?.mode === 'edit' ? 'Editar recurso' : 'Añadir recurso (Handout)'}
          className="max-w-lg"
        >
          {handoutModal && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Título del recurso">
                  <Input
                    value={handoutModal.title}
                    onChange={(e) => setHandoutModal({ ...handoutModal, title: e.target.value })}
                    placeholder="Ej. Mapa de Arkangel"
                    autoFocus
                  />
                </Field>
                <Field label="Tipo">
                  <Select
                    value={handoutModal.type}
                    onChange={(e) =>
                      setHandoutModal({ ...handoutModal, type: e.target.value as HandoutType })
                    }
                  >
                    <option value="note">Nota / Texto</option>
                    <option value="image">Imagen (URL https://)</option>
                    <option value="file">Archivo / Enlace (https://)</option>
                  </Select>
                </Field>
              </div>

              {(handoutModal.type === 'image' || handoutModal.type === 'file') && (
                <Field label="URL externa (https://...)" hint="No se alojan archivos en D1">
                  <Input
                    type="url"
                    value={handoutModal.url}
                    onChange={(e) => setHandoutModal({ ...handoutModal, url: e.target.value })}
                    placeholder={
                      handoutModal.type === 'image'
                        ? 'https://ejemplo.com/mapa.webp'
                        : 'https://drive.google.com/...'
                    }
                  />
                  {handoutModal.url.trim() && !validateHandoutUrlClient(handoutModal.url).valid && (
                    <p className="text-[11px] text-danger mt-1">
                      {(validateHandoutUrlClient(handoutModal.url) as { valid: false; reason: string }).reason}
                    </p>
                  )}
                </Field>
              )}

              {handoutModal.type === 'image' &&
                handoutModal.url.trim() &&
                validateHandoutUrlClient(handoutModal.url).valid && (
                  <HandoutPreviewImage url={handoutModal.url.trim()} title={handoutModal.title || 'Vista previa'} />
                )}

              <Field label={handoutModal.type === 'note' ? 'Contenido de la nota' : 'Descripción / notas (opcional)'}>
                <RichTextEditor
                  key={`${handoutModal.mode}-${handoutModal.id ?? 'new'}`}
                  value={handoutModal.content}
                  onChange={(nextJson) => setHandoutModal({ ...handoutModal, content: nextJson })}
                  placeholder="Escribe aquí pistas, cartas, contexto o detalles para tus jugadores…"
                  minHeightClass="min-h-[10rem]"
                />
              </Field>

              <ToggleSwitch
                label="Mostrar inmediatamente a los jugadores"
                checked={handoutModal.isRevealed}
                onChange={(v) => setHandoutModal({ ...handoutModal, isRevealed: v })}
              />

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <Button variant="secondary" size="sm" onClick={() => setHandoutModal(null)}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  disabled={savingHandout || !handoutModal.title.trim()}
                  onClick={() => void handleSaveHandout()}
                >
                  {savingHandout ? 'Guardando…' : 'Guardar recurso'}
                </Button>
              </div>
            </div>
          )}
        </ModalDialog>

        {/* Confirmación eliminar campaña */}
        <ModalDialog
          open={confirmDeleteCampaign}
          onClose={() => setConfirmDeleteCampaign(false)}
          title="Eliminar campaña"
          className="modal-dialog-sm"
        >
          <div className="space-y-4">
            <p className="text-sm">
              ¿Eliminar permanentemente la campaña <strong>{detail?.campaign.name}</strong> y todos
              sus recursos y membresías? Los personajes de los jugadores no se borrarán.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmDeleteCampaign(false)}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={() => void handleDeleteCampaign()}>
                Eliminar campaña
              </Button>
            </div>
          </div>
        </ModalDialog>

        {/* Confirmación expulsar / abandonar */}
        <ModalDialog
          open={Boolean(confirmRemoveMember)}
          onClose={() => setConfirmRemoveMember(null)}
          title={confirmRemoveMember?.isLeave ? 'Abandonar campaña' : 'Expulsar personaje'}
          className="modal-dialog-sm"
        >
          <div className="space-y-4">
            <p className="text-sm">
              {confirmRemoveMember?.isLeave
                ? `¿Abandonar esta campaña con ${confirmRemoveMember.label}? Tu ficha seguirá intacta en tu biblioteca.`
                : `¿Expulsar a ${confirmRemoveMember?.label} de la campaña?`}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmRemoveMember(null)}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={() => void handleConfirmRemoveMember()}>
                {confirmRemoveMember?.isLeave ? 'Abandonar' : 'Expulsar'}
              </Button>
            </div>
          </div>
        </ModalDialog>

        {/* Confirmación borrar handout */}
        <ModalDialog
          open={Boolean(confirmDeleteHandout)}
          onClose={() => setConfirmDeleteHandout(null)}
          title="Eliminar recurso"
          className="modal-dialog-sm"
        >
          <div className="space-y-4">
            <p className="text-sm">
              ¿Eliminar el recurso <strong>{confirmDeleteHandout?.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmDeleteHandout(null)}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={() => void handleDeleteHandout()}>
                Eliminar
              </Button>
            </div>
          </div>
        </ModalDialog>

        {/* Zoom de imagen */}
        <ModalDialog
          open={Boolean(zoomImage)}
          onClose={() => setZoomImage(null)}
          title={zoomImage?.title ?? 'Imagen'}
          className="modal-dialog-wide"
        >
          {zoomImage && (
            <div className="space-y-3 text-center">
              <img
                src={zoomImage.url}
                alt={zoomImage.title}
                referrerPolicy="no-referrer"
                className="max-h-[72dvh] mx-auto object-contain rounded-[2px]"
              />
              <a
                href={zoomImage.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary underline"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir imagen en pestaña nueva
              </a>
            </div>
          )}
        </ModalDialog>
      </div>
    );
  }

  // --- LISTA DE CAMPAÑAS ---
  return (
    <div className="max-w-6xl mx-auto space-y-6 py-2">
      <div
        className="anima-plate px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2"
        style={{ borderBottomColor: 'var(--band-core)' }}
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="font-title text-[1.4rem] font-semibold tracking-[0.06em] text-primary leading-none">
            Campañas
          </h1>
          <span className="text-xs text-muted">
            {pluralEs(asMaster.length + asPlayer.length, 'campaña activa', 'campañas activas')} ·
            Máster, jugadores y recursos revelables
          </span>
        </div>
        <Button
          size="sm"
          onClick={() => setCampaignModal({ mode: 'create', name: '', description: '' })}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Crear campaña
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-[2px] border border-danger/35 bg-danger-soft px-3.5 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      {loadingList ? (
        <div className="anima-plate p-8 text-center text-sm text-muted">Cargando tus campañas…</div>
      ) : (
        <div className="space-y-6">
          {/* Como Máster */}
          <section className="space-y-3">
            <h2 className="font-title text-sm font-semibold tracking-[0.05em] text-foreground border-b border-border-strong/50 pb-1">
              Mis Campañas (Máster)
            </h2>
            {asMaster.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center space-y-2.5">
                  <p className="text-sm text-muted">
                    Todavía no diriges ninguna campaña. Crea la primera para invitar a tus jugadores.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setCampaignModal({ mode: 'create', name: '', description: '' })}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Crear campaña
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {asMaster.map((c) => (
                  <Card key={c.id} className="overflow-hidden flex flex-col">
                    <div className="anima-band !py-1.5">
                      <span className="font-title text-[11px] font-semibold tracking-[0.04em] truncate text-[var(--band-fg)]">
                        Máster
                      </span>
                      <span className="text-[10.5px] text-[var(--band-fg)]/90 flex items-center gap-1">
                        <Users className="h-3 w-3" aria-hidden="true" />
                        {c.memberCount}
                      </span>
                    </div>
                    <CardContent className="p-4 flex flex-col flex-1 gap-2.5">
                      <h3 className="font-display text-[1.2rem] font-semibold text-foreground truncate">
                        {c.name}
                      </h3>
                      {c.description && (
                        <p className="text-xs text-muted line-clamp-2 leading-relaxed">{c.description}</p>
                      )}
                      <div className="text-[11px] text-muted pt-1 border-t border-border/60 flex flex-wrap gap-x-2">
                        <span>{pluralEs(c.memberCount, 'personaje', 'personajes')}</span>
                        <span>·</span>
                        <span>
                          {c.revealedHandoutCount ?? 0}/{c.handoutCount ?? 0} recursos visibles
                        </span>
                      </div>
                      <Button size="sm" className="mt-auto" onClick={() => setActiveCampaignId(c.id)}>
                        Abrir panel de Máster
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Como Jugador */}
          <section className="space-y-3">
            <h2 className="font-title text-sm font-semibold tracking-[0.05em] text-foreground border-b border-border-strong/50 pb-1">
              Campañas en las que juego (Jugador)
            </h2>
            {asPlayer.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-muted">
                  Cuando un Máster te envíe un enlace de invitación (<code>?invite=...</code>), podrás
                  unir uno de tus personajes aquí.
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {asPlayer.map((c) => (
                  <Card key={c.id} data-book="arcana" className="overflow-hidden flex flex-col">
                    <div className="anima-band !py-1.5">
                      <span className="font-title text-[11px] font-semibold tracking-[0.04em] truncate text-[var(--band-fg)]">
                        DJ: {c.masterName}
                      </span>
                    </div>
                    <CardContent className="p-4 flex flex-col flex-1 gap-2.5">
                      <h3 className="font-display text-[1.2rem] font-semibold text-foreground truncate">
                        {c.name}
                      </h3>
                      {c.myCharacterName && (
                        <p className="text-xs text-primary font-medium">
                          Tu personaje: {c.myCharacterName}
                        </p>
                      )}
                      {c.description && (
                        <p className="text-xs text-muted line-clamp-2 leading-relaxed">{c.description}</p>
                      )}
                      <div className="text-[11px] text-muted pt-1 border-t border-border/60">
                        {pluralEs(c.revealedHandoutCount ?? 0, 'recurso revelado', 'recursos revelados')}
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="mt-auto"
                        onClick={() => setActiveCampaignId(c.id)}
                      >
                        Entrar a la campaña
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modal crear campaña desde lista */}
      <ModalDialog
        open={Boolean(campaignModal)}
        onClose={() => setCampaignModal(null)}
        title="Crear nueva campaña"
        className="modal-dialog-sm"
      >
        {campaignModal && (
          <div className="space-y-3.5">
            <Field label="Nombre de la campaña">
              <Input
                value={campaignModal.name}
                onChange={(e) => setCampaignModal({ ...campaignModal, name: e.target.value })}
                placeholder="Ej. Crónicas de Abel"
                autoFocus
              />
            </Field>
            <Field label="Descripción / Sinopsis">
              <Textarea
                rows={4}
                value={campaignModal.description}
                onChange={(e) => setCampaignModal({ ...campaignModal, description: e.target.value })}
                placeholder="Ambientación, tono o notas para los jugadores…"
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button variant="secondary" size="sm" onClick={() => setCampaignModal(null)}>
                Cancelar
              </Button>
              <Button
                size="sm"
                disabled={!campaignModal.name.trim() || savingCampaign}
                onClick={() => void handleSaveCampaignModal()}
              >
                {savingCampaign ? 'Creando…' : 'Crear campaña'}
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
export default CampaignsView;
