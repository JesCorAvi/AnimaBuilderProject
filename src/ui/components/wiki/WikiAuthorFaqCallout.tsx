import { AlertTriangle, MessageSquareQuote } from 'lucide-react';
import type { WikiAuthorFaq } from '@/wiki/schemas';

const IMPACT_LABEL: Record<WikiAuthorFaq['impact'], string> = {
  aclara: 'Aclara',
  matiza: 'Matiza',
  corrige: 'Corrige',
  errata: 'Errata',
};

const SOURCE_TYPE_LABEL: Record<WikiAuthorFaq['sourceType'], string> = {
  foros: 'Foros Oficiales',
  circulo_bardos: 'El Círculo de Bardos',
  complemento: 'Complemento Web',
};

export function WikiAuthorFaqCallout({ faq }: { faq: WikiAuthorFaq }) {
  return (
    <aside
      aria-label={`Aclaración del autor: ${faq.question}`}
      className="my-4 rounded-[2px] border border-warning/50 border-l-[3px] border-l-warning bg-warning-soft/55 px-3.5 py-3 space-y-1.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-warning">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Aclaración del Autor
        </span>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className="rounded-[2px] border border-warning/40 bg-surface px-1.5 py-0.5 font-semibold text-warning uppercase">
            {IMPACT_LABEL[faq.impact]}
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <MessageSquareQuote className="h-3 w-3" aria-hidden="true" />
            {SOURCE_TYPE_LABEL[faq.sourceType]}
          </span>
        </div>
      </div>

      <p className="font-display font-semibold text-[14px] text-foreground leading-snug">
        {faq.question}
      </p>
      <p className="font-display text-[14.5px] leading-relaxed text-foreground/95">
        {faq.summary}
      </p>
      <p className="text-[11px] text-muted pt-0.5">
        Fuente: <span className="font-medium text-foreground/85">{faq.sourceRef}</span>
      </p>
    </aside>
  );
}
