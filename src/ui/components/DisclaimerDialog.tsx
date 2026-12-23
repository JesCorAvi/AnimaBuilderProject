import { ModalDialog } from '@/ui/primitives/Dialog';
import { Badge, Button } from '@/ui/primitives/ui';

export function DisclaimerDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <ModalDialog open={open} onClose={onClose} title="Aviso legal y créditos (DISCLAIMER)">
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <div className="flex flex-wrap gap-2">
          <Badge variant="primary">Anima: Beyond Fantasy</Badge>
          <Badge variant="neutral">Paridad Ficha v8.7.0</Badge>
          <Badge variant="success">100 % local (IndexedDB)</Badge>
        </div>
        <p>
          Esta aplicación es una herramienta digital no oficial de gestión de personajes para el juego de rol{' '}
          <strong>Anima: Beyond Fantasy</strong>, propiedad de <em>Anima Project Studio</em> y{' '}
          <em>Edge Entertainment / Asmodee</em>.
        </p>
        <p className="text-muted text-xs">
          Todas las fórmulas matemáticas, tablas y reglas han sido replicadas con fidelidad exacta a partir de la hoja
          de cálculo comunitaria <code>Ficha Anima v8.7.0.xlsm</code>. Los textos descriptivos enriquecidos proceden de
          los manuales oficiales de referencia exclusivamente con fines informativos para facilitar la consulta durante
          la partida.
        </p>
        <div className="rounded-[3px] border border-border bg-surface-elevated p-3 text-xs space-y-1">
          <div className="font-semibold text-foreground">Privacidad y almacenamiento</div>
          <p className="text-muted">
            Tus personajes se guardan únicamente en la base de datos local del navegador (<code>IndexedDB</code>). No se
            envían datos a ningún servidor externo. Puedes exportarlos e importarlos en cualquier momento como archivos{' '}
            <code>.json</code>.
          </p>
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={onClose}>Entendido</Button>
        </div>
      </div>
    </ModalDialog>
  );
}
