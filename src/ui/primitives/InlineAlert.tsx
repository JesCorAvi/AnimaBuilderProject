import * as React from 'react';

export type InlineAlertTone = 'danger' | 'warning' | 'success' | 'info';

const TONE_CLASS: Record<InlineAlertTone, string> = {
  danger: 'text-danger',
  warning: 'text-warning',
  success: 'text-success',
  info: 'text-primary',
};

/**
 * Alerta inline fiel al estilo de `Ficha Anima v8.7.0.xlsm` (texto en cursiva
 * roja/verde ubicado dentro de la propia tabla o bloque junto al valor afectado).
 */
export function InlineAlert({
  children,
  tone = 'danger',
  align = 'left',
  source,
  testId,
  className = '',
}: {
  children: React.ReactNode;
  tone?: InlineAlertTone;
  align?: 'left' | 'center' | 'right';
  source?: string;
  testId?: string;
  className?: string;
}) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <span
      role={tone === 'danger' ? 'alert' : 'status'}
      data-testid={testId}
      title={source ? `Equivalente Excel: ${source}` : undefined}
      className={`text-[11px] font-semibold italic leading-snug ${TONE_CLASS[tone]} ${alignClass} ${className}`}
    >
      {children}
    </span>
  );
}
