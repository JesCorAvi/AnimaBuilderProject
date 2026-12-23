import * as React from 'react';
import { ScrollText, Users, Wand2 } from 'lucide-react';
import {
  getCampaignInviteInfoApi,
  joinCampaignByInviteApi,
  type CampaignInviteInfo,
} from '@/services/campaignsApi';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button, Field, Select } from '@/ui/primitives/ui';

export function CampaignInviteDialog({
  inviteCode,
  onJoined,
  onClose,
}: {
  inviteCode: string | null;
  onJoined: (campaignId: string) => void;
  onClose: () => void;
}) {
  const authUser = useCharacterStore((s) => s.authUser);
  const cloudSummaries = useCharacterStore((s) => s.cloudSummaries);
  const setActiveTab = useCharacterStore((s) => s.setActiveTab);
  const setWizardOpen = useCharacterStore((s) => s.setWizardOpen);

  const [loading, setLoading] = React.useState(false);
  const [joining, setJoining] = React.useState(false);
  const [invite, setInvite] = React.useState<CampaignInviteInfo | null>(null);
  const [selectedCharId, setSelectedCharId] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!inviteCode || !authUser) return;
    setLoading(true);
    setError(null);
    setInvite(null);
    void getCampaignInviteInfoApi(inviteCode)
      .then((info) => {
        setInvite(info);
        setSelectedCharId((prev) => prev || cloudSummaries[0]?.id || '');
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Enlace de invitación no válido.');
      })
      .finally(() => setLoading(false));
  }, [inviteCode, authUser, cloudSummaries]);

  if (!inviteCode || !authUser) return null;

  const handleJoin = async () => {
    if (!selectedCharId) return;
    setJoining(true);
    setError(null);
    try {
      const res = await joinCampaignByInviteApi(inviteCode, selectedCharId);
      onJoined(res.campaignId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo unir el personaje a la campaña.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(inviteCode)}
      onClose={onClose}
      title="Invitación a Campaña"
      className="modal-dialog-sm"
    >
      <div className="space-y-4 text-sm">
        {loading ? (
          <p className="text-muted font-display">Consultando detalles de la campaña…</p>
        ) : invite ? (
          <>
            <div className="anima-plate p-3.5 space-y-1.5 bg-surface-elevated/60">
              <div className="flex items-center gap-2 text-primary font-title text-sm font-semibold">
                <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{invite.name}</span>
              </div>
              <p className="text-[11px] text-muted">
                Dirigida por <strong className="text-foreground">{invite.masterName}</strong>
              </p>
              {invite.description && (
                <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-line pt-1 border-t border-border/60">
                  {invite.description}
                </p>
              )}
            </div>

            {cloudSummaries.length === 0 ? (
              <div className="rounded-[2px] border border-warning/40 bg-warning-soft p-3 text-xs space-y-2">
                <p className="text-foreground">
                  Aún no tienes personajes guardados en la nube. Crea o importa uno primero para
                  unirte a esta campaña.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setActiveTab('dashboard');
                      setWizardOpen(true);
                    }}
                  >
                    <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Crear personaje
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setActiveTab('dashboard');
                    }}
                  >
                    Ir a Biblioteca
                  </Button>
                </div>
              </div>
            ) : (
              <Field label="Elige el personaje que se une a la campaña">
                <Select
                  value={selectedCharId}
                  onChange={(e) => setSelectedCharId(e.target.value)}
                  aria-label="Seleccionar personaje para unirse"
                >
                  {cloudSummaries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category} · Nv {c.level})
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </>
        ) : null}

        {error && (
          <div
            role="alert"
            className="rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={joining}>
            Cancelar
          </Button>
          {invite && cloudSummaries.length > 0 && (
            <Button size="sm" onClick={() => void handleJoin()} disabled={joining || !selectedCharId}>
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {joining ? 'Uniendo…' : 'Unirme a la campaña'}
            </Button>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
