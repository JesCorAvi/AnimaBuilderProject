import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Modal estándar unificado sobre Radix Dialog (`z-50`).
 * Evita conflictos con el Top Layer de `<dialog>.showModal()` para que
 * `GlobalSearchDialog` (`z-[60]`) y `WikiQuickViewDrawer` (`z-[70]`) siempre
 * queden por encima y `Esc` cierre únicamente la capa superior.
 */
export function ModalDialog({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/48 backdrop-blur-[1.5px]" />
        <Dialog.Content
          aria-describedby={undefined}
          data-slot="modal-dialog"
          className={cn(
            'modal-dialog fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 flex flex-col max-h-[88dvh] p-0 focus:outline-none',
            className,
          )}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-surface-elevated shrink-0">
            <Dialog.Title className="font-display text-lg font-medium text-foreground">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Cerrar ventana"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] text-muted hover:text-foreground hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto p-4 flex-1">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
