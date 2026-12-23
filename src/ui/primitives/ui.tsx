import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-[3px] text-sm font-medium transition-[background-color,border-color,color,opacity,transform] duration-140 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-primary-solid text-primary-foreground hover:opacity-92',
        secondary: 'bg-surface-elevated text-foreground border border-border hover:bg-surface-muted hover:border-border-strong',
        outline: 'border border-border-strong bg-transparent text-foreground hover:bg-surface-elevated',
        ghost: 'text-muted hover:text-foreground hover:bg-surface-elevated',
        danger: 'bg-danger-soft text-danger border border-danger/30 hover:opacity-90',
        accent: 'bg-accent text-accent-foreground hover:opacity-92',
      },
      size: {
        sm: 'h-7 px-2.5 text-xs',
        md: 'h-8 px-3.5 text-xs',
        lg: 'h-9 px-4 text-sm',
        icon: 'h-7 w-7 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = 'Button';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[3px] border border-border bg-surface',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 border-b border-border', className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-[13px] font-semibold tracking-tight text-foreground', className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-4', className)} {...props} />;
}

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap leading-tight',
  {
    variants: {
      variant: {
        neutral: 'bg-surface-elevated text-muted border border-border/80',
        primary: 'bg-primary-soft text-primary border border-primary/25',
        success: 'bg-success-soft text-success border border-success/25',
        warning: 'bg-warning-soft text-warning border border-warning/30',
        danger: 'bg-danger-soft text-danger border border-danger/30',
        ki: 'bg-warning-soft text-ki border border-ki/25',
        magic: 'bg-surface-elevated text-magic border border-magic/30',
        psychic: 'bg-success-soft text-psychic border border-psychic/30',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-8 w-full rounded-[3px] border border-border bg-surface px-2.5 text-sm text-foreground placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-primary focus-visible:border-primary disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-[3px] border border-border bg-surface p-2.5 text-sm text-foreground placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-primary',
      className,
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-8 w-full rounded-[3px] border border-border bg-surface px-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = 'Select';

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('block text-xs font-medium text-muted mb-1', className)} {...props} />;
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-medium text-muted">{label}</span>
        {hint && <span className="text-[11px] text-muted/80">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  tone = 'primary',
  className,
}: {
  value: number;
  max: number;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'ki' | 'magic' | 'psychic';
  className?: string;
}) {
  const pct = max <= 0 ? (value > 0 ? 100 : 0) : Math.max(0, Math.min(100, (value / max) * 100));
  const colorMap: Record<typeof tone, string> = {
    primary: 'bg-primary-solid',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    ki: 'bg-ki',
    magic: 'bg-magic',
    psychic: 'bg-psychic',
  };
  return (
    <div
      className={cn('h-1 w-full rounded-[1px] bg-surface-muted overflow-hidden', className)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.max(1, Math.round(max))}
    >
      <div
        className={cn('h-full rounded-[1px] transition-[width] duration-200 ease-[var(--ease-out)]', colorMap[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  id?: string;
}) {
  const autoId = React.useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs">
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span className="pointer-events-none relative h-4 w-8 rounded-full bg-surface-muted border border-border-strong transition-[background-color,border-color] duration-150 peer-checked:bg-primary-solid peer-checked:border-primary-solid peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:h-2.5 after:w-2.5 after:rounded-full after:bg-white after:transition-transform after:duration-150 after:ease-[var(--ease-out)] peer-checked:after:translate-x-3.5" />
      <span className="text-foreground font-medium">{label}</span>
    </label>
  );
}

export function Separator({ className }: { className?: string }) {
  return <hr className={cn('border-border my-3', className)} />;
}

/**
 * Banda compacta de encabezado de hoja (título serif + acciones en una sola línea, sin subtítulos largos de 80px).
 */
export function SectionTitle({
  icon,
  title,
  meta,
  actions,
}: {
  icon?: React.ReactNode;
  title: string;
  /** Metadato breve opcional (no subtítulo largo). */
  subtitle?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
        <h1 className="flex items-center gap-2 font-display text-[1.45rem] font-medium tracking-[-0.015em] text-foreground leading-none">
          {icon}
          <span>{title}</span>
        </h1>
        {meta && <span className="text-xs text-muted truncate">{meta}</span>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5">{actions}</div>}
    </div>
  );
}
