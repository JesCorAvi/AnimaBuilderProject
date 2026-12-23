import * as React from 'react';
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InteractiveTreeCanvasHandle {
  fit: () => void;
  focusPoint: (x: number, y: number, targetScale?: number) => void;
}

/**
 * Lienzo interactivo reutilizable con zoom (botones + rueda con Ctrl/Meta o pellizco),
 * arrastre suave (pointer events), ajuste automático a pantalla y centrado por coordenadas.
 */
export const InteractiveTreeCanvas = React.forwardRef<
  InteractiveTreeCanvasHandle,
  {
    width: number;
    height: number;
    className?: string;
    toolbarLeft?: React.ReactNode;
    toolbarRight?: React.ReactNode;
    ariaLabel: string;
    initialFit?: boolean;
    fitMode?: 'contain' | 'width';
    children: React.ReactNode;
  }
>(function InteractiveTreeCanvas(
  { width, height, className, toolbarLeft, toolbarRight, ariaLabel, initialFit = true, fitMode = 'contain', children },
  ref,
) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.8);
  const [tx, setTx] = React.useState(0);
  const [ty, setTy] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<{ x: number; y: number; startTx: number; startTy: number; moved: boolean } | null>(null);

  const fit = React.useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const vw = vp.clientWidth || 800;
    const vh = vp.clientHeight || 520;
    const pad = 14;
    if (fitMode === 'width') {
      const nextScale = Math.max(0.32, Math.min(1.0, (vw - pad * 2) / width));
      setScale(nextScale);
      setTx(Math.max(pad, (vw - width * nextScale) / 2));
      setTy(pad);
      return;
    }
    const nextScale = Math.max(0.16, Math.min(1.25, Math.min((vw - pad * 2) / width, (vh - pad * 2) / height)));
    setScale(nextScale);
    setTx((vw - width * nextScale) / 2);
    setTy(Math.max(pad, (vh - height * nextScale) / 2));
  }, [width, height, fitMode]);

  const focusPoint = React.useCallback(
    (x: number, y: number, targetScale = 1.0) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const vw = vp.clientWidth || 800;
      const vh = vp.clientHeight || 520;
      const s = Math.max(0.35, Math.min(1.8, targetScale));
      setScale(s);
      setTx(vw / 2 - x * s);
      setTy(vh / 2 - y * s);
    },
    [],
  );

  React.useImperativeHandle(ref, () => ({ fit, focusPoint }), [fit, focusPoint]);

  React.useEffect(() => {
    if (!initialFit) return;
    const raf = requestAnimationFrame(() => fit());
    const vp = viewportRef.current;
    if (!vp || typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(raf);
    let lastW = vp.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(vp.clientWidth - lastW) > 40) {
        lastW = vp.clientWidth;
        fit();
      }
    });
    ro.observe(vp);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [fit, initialFit]);

  const zoomBy = (factor: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const vw = vp.clientWidth || 800;
    const vh = vp.clientHeight || 520;
    setScale((prev) => {
      const next = Math.max(0.25, Math.min(2.0, prev * factor));
      const ratio = next / prev;
      setTx((curTx) => vw / 2 - (vw / 2 - curTx) * ratio);
      setTy((curTy) => vh / 2 - (vh / 2 - curTy) * ratio);
      return next;
    });
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomBy(factor);
      return;
    }
    // In vertical 'width' trees (Ki / Némesis), plain mouse wheel pans vertically through the tree
    if (fitMode === 'width') {
      e.preventDefault();
      const vp = viewportRef.current;
      const vh = vp?.clientHeight || 520;
      const minTy = Math.min(14, vh - height * scale - 18);
      setTy((cur) => Math.max(minTy, Math.min(14, cur - e.deltaY * 0.85)));
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Allow clicks on interactive buttons inside the canvas without stealing focus.
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, a, [role="button"]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, startTx: tx, startTy: ty, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
    setTx(d.startTx + dx);
    setTy(d.startTy + dy);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragRef.current = null;
      setDragging(false);
    }
  };

  return (
    <div className={cn('rounded-xl border border-border bg-surface overflow-hidden flex flex-col', className)}>
      {/* Barra de controles */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-border bg-surface-elevated/60">
        <div className="flex flex-wrap items-center gap-2 min-w-0">{toolbarLeft}</div>
        <div className="flex items-center gap-1 shrink-0">
          {toolbarRight}
          <div className="flex items-center rounded-lg border border-border bg-surface p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => zoomBy(0.84)}
              aria-label="Alejar árbol"
              title="Alejar"
              className="h-7 w-7 inline-flex items-center justify-center rounded text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="px-1.5 text-[11px] font-mono tabular-nums text-muted min-w-[44px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.18)}
              aria-label="Acercar árbol"
              title="Acercar"
              className="h-7 w-7 inline-flex items-center justify-center rounded text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            onClick={fit}
            aria-label="Ajustar a pantalla"
            title="Ajustar a pantalla"
            className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-border bg-surface text-xs font-medium text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Ajustar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScale(1);
              setTx(16);
              setTy(16);
            }}
            aria-label="Restablecer vista 100%"
            title="100 %"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Viewport interactivo */}
      <div
        ref={viewportRef}
        role="region"
        aria-label={ariaLabel}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          'relative flex-1 min-h-[240px] sm:min-h-[420px] overflow-hidden select-none touch-none bg-[radial-gradient(var(--border-col)_0.75px,transparent_0.75px)] [background-size:18px_18px]',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        <div
          style={{
            width,
            height,
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
            transformOrigin: '0 0',
          }}
          className="relative"
        >
          {children}
        </div>
      </div>
    </div>
  );
});
