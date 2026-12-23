import * as React from 'react';
import { cn } from '@/lib/utils';

export type AnimaBook = 'core' | 'dominus' | 'arcana' | 'psychic' | 'elan';

/** Pequeño rombo geométrico dorado/tinta (ornamento discreto de los PDFs Exxet). */
export function DiamondGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 10 10"
      className={cn('h-2 w-2 shrink-0 text-brass', className)}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 0.5 L9.5 5 L5 9.5 L0.5 5 Z" />
    </svg>
  );
}

/** Separador horizontal de capítulo estilo manual Anima con rombo central. */
export function AnimaDiamondRule({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)} aria-hidden="true">
      <span className="h-px flex-1 bg-border-strong/70" />
      <DiamondGlyph className="h-2.5 w-2.5 text-brass" />
      <span className="h-px flex-1 bg-border-strong/70" />
    </div>
  );
}

/** Banda de cabecera tintada al estilo de los recuadros/tablas de Core, Arcana y Dominus Exxet. */
export function AnimaBand({
  title,
  right,
  book,
  className,
}: {
  title: React.ReactNode;
  right?: React.ReactNode;
  book?: AnimaBook;
  className?: string;
}) {
  return (
    <div data-book={book} className={cn('anima-band', className)}>
      <span className="anima-band-title min-w-0 truncate">
        <DiamondGlyph />
        <span className="truncate">{title}</span>
      </span>
      {right && <div className="flex items-center gap-2 shrink-0 text-[11px]">{right}</div>}
    </div>
  );
}

/** Título ligero de manual con filete horizontal fino de 1px (sin barra sólida). */
export function AnimaRuleHeader({
  title,
  right,
  book,
  italic = false,
  className,
}: {
  title: React.ReactNode;
  right?: React.ReactNode;
  book?: AnimaBook;
  italic?: boolean;
  className?: string;
}) {
  return (
    <div data-book={book} className={cn('anima-rule-header', className)}>
      <span className={cn(italic ? 'anima-rule-title-italic' : 'anima-rule-title', 'min-w-0 truncate')}>
        {title}
      </span>
      {right && <div className="flex items-center gap-2 shrink-0 text-[11px]">{right}</div>}
    </div>
  );
}

/** Lámina / bloque con doble filete sutil de manual Anima. */
export function AnimaPlate({
  book,
  title,
  right,
  headerVariant = 'band',
  className,
  children,
}: {
  book?: AnimaBook;
  title?: React.ReactNode;
  right?: React.ReactNode;
  headerVariant?: 'band' | 'rule' | 'italic';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section data-book={book} className={cn('anima-plate overflow-hidden', className)}>
      {title &&
        (headerVariant === 'band' ? (
          <AnimaBand title={title} right={right} />
        ) : (
          <AnimaRuleHeader title={title} right={right} italic={headerVariant === 'italic'} />
        ))}
      {children}
    </section>
  );
}

/**
 * Sello / cabecera superior compacta de cada hoja Excel, con el emblema editorial ANIMA
 * y datos del personaje alineados como en la parte superior de todas las hojas `.xlsm`.
 */
export function AnimaSheetHeader({
  sheetTitle,
  book,
  actions,
  children,
}: {
  sheetTitle: string;
  book: AnimaBook;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header
      data-book={book}
      className="anima-plate px-3 sm:px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b-2"
      style={{ borderBottomColor: 'var(--book-band)' }}
    >
      <div className="flex items-center gap-3 min-w-0 sm:flex-1">
        <div className="hidden sm:flex flex-col leading-none shrink-0 pr-3 border-r border-border-strong/60">
          <span className="font-title text-[15px] font-bold tracking-[0.14em] text-primary">
            ANIMA
          </span>
          <span className="text-[8.5px] tracking-[0.14em] text-muted uppercase mt-0.5">
            Beyond Fantasy
          </span>
        </div>
        <div className="min-w-0 flex-1">
          {children ? (
            children
          ) : (
            <h1 className="font-title text-[1.05rem] font-semibold tracking-[0.04em] text-foreground leading-tight truncate">
              {sheetTitle}
            </h1>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5 shrink-0">{actions}</div>}
    </header>
  );
}
