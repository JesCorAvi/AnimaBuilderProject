/**
 * Puente ultraligero sin dependencias para abrir el WikiQuickViewDrawer desde
 * cualquier botón de ayuda (`WikiHelpButton`), `Ctrl+K` o `WikiPinBar`,
 * manteniendo `useWikiStore` y el bundle de la Wiki en carga diferida.
 */

type QuickViewRequest = {
  slug: string;
  title?: string;
  mode: 'open' | 'reset';
};

type Listener = (req: QuickViewRequest) => void;

const listeners = new Set<Listener>();

export function subscribeWikiQuickView(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openWikiQuickView(slug: string, title?: string): void {
  const req: QuickViewRequest = { slug, title, mode: 'open' };
  for (const fn of listeners) fn(req);
  void import('@/store/useWikiStore').then((m) => {
    m.useWikiStore.getState().openQuickView(slug, title);
  });
}

export function openWikiQuickViewFresh(slug: string, title?: string): void {
  const req: QuickViewRequest = { slug, title, mode: 'reset' };
  for (const fn of listeners) fn(req);
  void import('@/store/useWikiStore').then((m) => {
    m.useWikiStore.getState().openQuickView(slug, title, { resetStack: true });
  });
}
