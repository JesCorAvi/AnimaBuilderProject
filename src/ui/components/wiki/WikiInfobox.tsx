import { BookOpen } from 'lucide-react';
import { AnimaPlate } from '@/ui/primitives/AnimaOrnament';
import {
  WIKI_CATEGORY_LABELS,
  WIKI_COVERAGE_LABELS,
  type WikiBookTheme,
  type WikiCategory,
  type WikiCoverage,
  type WikiInfobox as WikiInfoboxData,
  type WikiNamespace,
} from '@/wiki/schemas';
import { WikiNamespaceBadge } from './WikiBadge';

export function WikiInfobox({
  title,
  namespace,
  category,
  bookTheme,
  infobox,
  hasAuthorFaq,
  hasStatblock,
  coverage,
}: {
  title: string;
  namespace: WikiNamespace;
  category: WikiCategory;
  bookTheme: WikiBookTheme;
  infobox: WikiInfoboxData;
  hasAuthorFaq: boolean;
  hasStatblock?: boolean;
  coverage?: WikiCoverage;
}) {
  const extraRows: Array<{ label: string; value: string }> = [
    infobox.tituloCargo ? { label: 'Cargo / Título', value: infobox.tituloCargo } : null,
    infobox.afiliacion ? { label: 'Afiliación', value: infobox.afiliacion } : null,
    infobox.raza ? { label: 'Raza / Clase', value: infobox.raza } : null,
    infobox.nivel !== undefined ? { label: 'Nivel', value: String(infobox.nivel) } : null,
    infobox.origen ? { label: 'Origen', value: infobox.origen } : null,
    infobox.estado ? { label: 'Estado', value: infobox.estado } : null,
    infobox.primeraAparicion ? { label: '1.ª aparición', value: infobox.primeraAparicion } : null,
    infobox.bloque ? { label: 'Bloque', value: infobox.bloque } : null,
    infobox.capital ? { label: 'Capital', value: infobox.capital } : null,
    infobox.gobierno ? { label: 'Gobierno', value: infobox.gobierno } : null,
    infobox.lider ? { label: 'Líder', value: infobox.lider } : null,
    infobox.sede ? { label: 'Sede', value: infobox.sede } : null,
    infobox.nivelTecnologico ? { label: 'Nivel tec.', value: infobox.nivelTecnologico } : null,
    infobox.nivelSobrenatural ? { label: 'Nivel sobrenat.', value: infobox.nivelSobrenatural } : null,
  ].filter((x): x is { label: string; value: string } => x !== null);

  return (
    <AnimaPlate
      book={bookTheme}
      title={title}
      headerVariant="band"
      className="text-xs"
      right={<WikiNamespaceBadge namespace={namespace} className="border-brass/60" />}
    >
      <div className="p-3 space-y-2.5">
        <dl className="divide-y divide-border/60 text-xs">
          <div className="py-1.5 flex items-baseline justify-between gap-2">
            <dt className="text-muted shrink-0">Categoría</dt>
            <dd className="text-right font-medium text-foreground">{WIKI_CATEGORY_LABELS[category]}</dd>
          </div>
          <div className="py-1.5 flex items-baseline justify-between gap-2">
            <dt className="text-muted shrink-0">Tipo</dt>
            <dd className="text-right font-medium text-foreground">{infobox.tipo}</dd>
          </div>
          {infobox.subsistema && (
            <div className="py-1.5 flex items-baseline justify-between gap-2">
              <dt className="text-muted shrink-0">Subsistema</dt>
              <dd className="text-right font-medium text-foreground">{infobox.subsistema}</dd>
            </div>
          )}
          {extraRows.map((row) => (
            <div key={row.label} className="py-1.5 flex items-baseline justify-between gap-2">
              <dt className="text-muted shrink-0">{row.label}</dt>
              <dd className="text-right font-medium text-foreground">{row.value}</dd>
            </div>
          ))}
          <div className="py-1.5 flex items-baseline justify-between gap-2">
            <dt className="text-muted shrink-0 inline-flex items-center gap-1">
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              Fuente
            </dt>
            <dd className="text-right font-medium text-foreground">
              {infobox.libroPrincipal.book}, pp. {infobox.libroPrincipal.pages}
            </dd>
          </div>
          {coverage && (
            <div className="py-1.5 flex items-baseline justify-between gap-2">
              <dt className="text-muted shrink-0">Cobertura</dt>
              <dd className="text-right font-medium text-foreground">
                {WIKI_COVERAGE_LABELS[coverage]}
              </dd>
            </div>
          )}
          {hasStatblock && (
            <div className="py-1.5 flex items-baseline justify-between gap-2">
              <dt className="text-muted shrink-0">Anexo estadístico</dt>
              <dd className="text-right font-semibold text-primary">Ficha disponible</dd>
            </div>
          )}
          {hasAuthorFaq && (
            <div className="py-1.5 flex items-baseline justify-between gap-2">
              <dt className="text-muted shrink-0">FAQs integradas</dt>
              <dd className="text-right font-semibold text-warning">Sí (Autor)</dd>
            </div>
          )}
        </dl>

        {infobox.terminosClave.length > 0 && (
          <div className="pt-1 border-t border-border/70">
            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-muted mb-1.5">
              Términos clave
            </p>
            <div className="flex flex-wrap gap-1">
              {infobox.terminosClave.map((term) => (
                <span
                  key={term}
                  className="rounded-[2px] border border-border bg-surface-elevated px-1.5 py-0.5 text-[10.5px] font-mono text-foreground"
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}

        {infobox.formulasRapidas.length > 0 && (
          <div className="pt-1.5 border-t border-border/70 space-y-1.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
              Fórmulas rápidas
            </p>
            {infobox.formulasRapidas.map((f) => (
              <div
                key={`${f.etiqueta}-${f.formula}`}
                className="rounded-[2px] border border-border-strong/50 bg-surface-elevated/80 px-2 py-1.5"
              >
                <div className="text-[10px] text-muted">{f.etiqueta}</div>
                <code className="font-mono text-[11px] font-semibold text-foreground break-words">
                  {f.formula}
                </code>
              </div>
            ))}
          </div>
        )}
      </div>
    </AnimaPlate>
  );
}
