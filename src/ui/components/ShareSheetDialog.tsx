import * as React from 'react';
import { Check, Copy, Globe, Link2, Lock } from 'lucide-react';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button, Input, ToggleSwitch } from '@/ui/primitives/ui';

/**
 * Diálogo editorial para activar, copiar o revocar el enlace público de solo lectura de una ficha.
 */
export function ShareSheetDialog({
  characterId,
  onClose,
}: {
  characterId: string | null;
  onClose: () => void;
}) {
  const authUser = useCharacterStore((s) => s.authUser);
  const cloudMetaById = useCharacterStore((s) => s.cloudMetaById);
  const characters = useCharacterStore((s) => s.characters);
  const setAuthDialogOpen = useCharacterStore((s) => s.setAuthDialogOpen);
  const toggleShareForCharacter = useCharacterStore((s) => s.toggleShareForCharacter);

  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setCopied(false);
    setError(null);
  }, [characterId]);

  if (!characterId) return null;

  const meta = cloudMetaById[characterId];
  const localChar = characters.find((c) => c.id === characterId);
  const characterName = meta?.name ?? localChar?.general.nombre ?? 'Personaje';
  const isPublic = meta?.isPublic ?? false;
  const shareId = meta?.shareId ?? null;
  const shareUrl = shareId && typeof window !== 'undefined' ? `${window.location.origin}/?s=${shareId}` : '';

  const handleToggle = async (next: boolean) => {
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      await toggleShareForCharacter(characterId, next);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el enlace.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setError('No se pudo copiar automáticamente. Selecciona y copia el enlace manualmente.');
    }
  };

  return (
    <ModalDialog
      open={Boolean(characterId)}
      onClose={onClose}
      title={`Compartir ficha · ${characterName}`}
      className="modal-dialog-sm"
    >
      {!authUser ? (
        <div className="space-y-4 text-sm">
          <div className="rounded-[2px] border border-border-strong/60 bg-surface-elevated/70 p-3.5 flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-foreground/90">
              Para generar un enlace público sincronizado en la nube necesitas iniciar sesión con
              Google. En modo invitado tus fichas se guardan únicamente en este navegador.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cerrar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onClose();
                setAuthDialogOpen(true);
              }}
            >
              Iniciar sesión con Google
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="rounded-[2px] border border-border-strong/60 bg-surface-elevated/60 p-3.5 space-y-2">
            <ToggleSwitch
              label="Enlace compartido de solo lectura"
              checked={isPublic}
              onChange={(next) => {
                if (!busy) void handleToggle(next);
              }}
            />
            <p className="text-[11px] text-muted leading-snug">
              {isPublic
                ? 'Cualquier usuario que inicie sesión con Google y tenga este enlace podrá consultar la ficha en solo lectura o guardar su propia copia. Si editas la ficha, el enlace refleja los cambios al instante.'
                : 'Actualmente esta ficha es privada y solo es visible para tu cuenta.'}
            </p>
          </div>

          {isPublic && shareUrl && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Enlace activo de solo lectura
              </div>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <Link2
                    className="h-3.5 w-3.5 text-muted absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="pl-7 font-mono text-[11.5px] bg-surface-elevated/50"
                    aria-label="Enlace público para compartir"
                  />
                </div>
                <Button size="sm" onClick={() => void handleCopy()}>
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copiar enlace
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-danger rounded-[2px] border border-danger/35 bg-danger-soft px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end pt-2 border-t border-border">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>
              Cerrar
            </Button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
