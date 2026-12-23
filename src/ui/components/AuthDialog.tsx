import { Cloud, Lock, ShieldCheck } from 'lucide-react';
import { useCharacterStore } from '@/store/useCharacterStore';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button } from '@/ui/primitives/ui';

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

/**
 * Diálogo editorial de inicio de sesión — exclusivamente Google OAuth.
 * Respeta el estilo pergamino/siena/bronce de DESIGN.md.
 */
export function AuthDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const googleAuthEnabled = useCharacterStore((s) => s.googleAuthEnabled);
  const sharedView = useCharacterStore((s) => s.sharedView);
  const pendingInviteCode = useCharacterStore((s) => s.pendingInviteCode);

  const handleGoogleSignIn = () => {
    const returnTo =
      sharedView?.status === 'auth_required' && sharedView.shareId
        ? `/?s=${encodeURIComponent(sharedView.shareId)}`
        : pendingInviteCode
          ? `/?invite=${encodeURIComponent(pendingInviteCode)}`
          : '';
    window.location.assign(returnTo ? `/auth/google?returnTo=${encodeURIComponent(returnTo)}` : '/auth/google');
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Acceder al Grimorio en la Nube"
      className="modal-dialog-sm"
    >
      <div className="space-y-4 text-sm">
        <p className="font-display text-[15px] leading-relaxed text-foreground">
          {sharedView?.status === 'auth_required'
            ? 'Para consultar esta ficha compartida necesitas iniciar sesión con Google. Así protegemos la base de datos frente a accesos anónimos.'
            : pendingInviteCode
              ? 'Inicia sesión con Google para ver la invitación de campaña y unir uno de tus personajes en la nube.'
              : 'Inicia sesión con tu cuenta de Google para sincronizar tus personajes entre dispositivos y compartir enlaces de consulta en solo lectura.'}
        </p>

        <div className="rounded-[2px] border border-border-strong/60 bg-surface-elevated/70 p-3 space-y-2 text-xs text-muted">
          <div className="flex items-start gap-2">
            <Cloud className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span>Tus fichas locales en IndexedDB no se pierden: podrás importarlas en un clic tras entrar.</span>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" aria-hidden="true" />
            <span>Solo solicitamos nombre, correo verificado y foto pública mediante Google OAuth 2.0.</span>
          </div>
        </div>

        {!googleAuthEnabled && (
          <div
            role="status"
            className="rounded-[2px] border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-warning flex items-start gap-2"
          >
            <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              El inicio de sesión con Google todavía no está configurado en este servidor. Mientras
              tanto, puedes usar todas las fichas en modo invitado local.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2 pt-2 border-t border-border">
          <Button
            size="lg"
            variant="outline"
            disabled={!googleAuthEnabled}
            onClick={handleGoogleSignIn}
            className="w-full justify-center bg-surface border-border-strong font-medium"
          >
            <GoogleMark />
            <span>Continuar con Google</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} className="w-full">
            Seguir en modo invitado local
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
