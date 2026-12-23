import * as React from 'react';
import { Link2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getCharacterInitials,
  MAX_PORTRAIT_URL_LENGTH,
  validatePortraitUrl,
} from '@/ui/lib/portraitUrl';
import { Button, Field, Input } from '@/ui/primitives/ui';

/**
 * Retrato editorial de personaje que solo carga URLs externas `https://`
 * con `referrerPolicy="no-referrer"`, `loading="lazy"` y fallback automático a monograma.
 */
export function PortraitAvatar({
  url,
  name,
  className,
  imgClassName,
  textClassName,
  hideWhenEmpty = false,
}: {
  url?: string | null;
  name?: string | null;
  className?: string;
  imgClassName?: string;
  textClassName?: string;
  hideWhenEmpty?: boolean;
}) {
  const validation = React.useMemo(() => validatePortraitUrl(url), [url]);
  const validUrl = validation.valid ? validation.url : '';
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (failedUrl && failedUrl !== validUrl) {
      setFailedUrl(null);
    }
  }, [validUrl, failedUrl]);

  const showImage = Boolean(validUrl) && failedUrl !== validUrl;

  if (!showImage && hideWhenEmpty) return null;

  return showImage ? (
    <img
      src={validUrl}
      alt={`Retrato de ${(name ?? '').trim() || 'personaje'}`}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailedUrl(validUrl)}
      className={cn(
        'h-12 w-12 rounded-[2px] border border-brass/70 object-cover shrink-0 bg-surface-elevated',
        imgClassName,
        className,
      )}
    />
  ) : (
    <div
      aria-label={`Iniciales de ${(name ?? '').trim() || 'personaje'}`}
      className={cn(
        'h-12 w-12 rounded-[2px] border border-brass/70 bg-primary-soft text-primary flex items-center justify-center font-title text-lg font-semibold shrink-0 select-none',
        textClassName,
        className,
      )}
    >
      {getCharacterInitials(name)}
    </div>
  );
}

/**
 * Campo editorial para editar la URL externa del retrato con previsualización y validación estricta.
 */
export function PortraitUrlField({
  value,
  name,
  onChange,
  compact = false,
}: {
  value: string;
  name: string;
  onChange: (nextUrl: string) => void;
  compact?: boolean;
}) {
  const [draft, setDraft] = React.useState(value);
  const lastExternalRef = React.useRef(value);

  React.useEffect(() => {
    if (value !== lastExternalRef.current) {
      lastExternalRef.current = value;
      setDraft(value);
    }
  }, [value]);

  const validation = React.useMemo(() => validatePortraitUrl(draft), [draft]);

  const handleInput = (next: string) => {
    setDraft(next);
    const check = validatePortraitUrl(next);
    if (check.valid) {
      lastExternalRef.current = check.url;
      onChange(check.url);
    }
  };

  const handleClear = () => {
    setDraft('');
    lastExternalRef.current = '';
    onChange('');
  };

  return (
    <div className={cn('flex items-start gap-3', !compact && 'pb-3 border-b border-border')}>
      <PortraitAvatar
        url={validation.valid ? validation.url : ''}
        name={name}
        className={compact ? 'h-12 w-12' : 'h-14 w-14'}
        imgClassName="object-cover"
      />
      <div className="flex-1 min-w-0 space-y-1">
        <Field label="URL del retrato (https://...)" hint="Solo enlace externo">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Link2
                className="h-3.5 w-3.5 text-muted absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="url"
                value={draft}
                maxLength={MAX_PORTRAIT_URL_LENGTH + 40}
                onChange={(e) => handleInput(e.target.value)}
                placeholder="https://ejemplo.com/retrato.webp"
                className="pl-7 text-xs"
                aria-invalid={!validation.valid}
              />
            </div>
            {(draft || value) && (
              <Button
                size="icon"
                variant="ghost"
                onClick={handleClear}
                aria-label="Limpiar URL del retrato"
                title="Limpiar URL del retrato"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </Field>
        {!validation.valid ? (
          <p role="alert" className="text-[11px] text-danger leading-snug">
            {validation.reason}
          </p>
        ) : (
          <p className="text-[10.5px] text-muted leading-snug">
            No se alojan imágenes en el servidor. Si el enlace falla, se mostrarán las iniciales del personaje.
          </p>
        )}
      </div>
    </div>
  );
}
