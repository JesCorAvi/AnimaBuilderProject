import * as React from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Info,
  Lightbulb,
  Pin,
  PinOff,
  Shield,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import * as Separator from '@radix-ui/react-separator';
import * as Tabs from '@radix-ui/react-tabs';
import type {
  WikiArticle,
  WikiArticlePreview,
  WikiBlock,
  WikiInlineToken,
} from '@/wiki/schemas';
import { AnimaDiamondRule } from '@/ui/primitives/AnimaOrnament';
import { Button } from '@/ui/primitives/ui';
import { WikiAuthorFaqCallout } from './WikiAuthorFaqCallout';
import {
  WikiAuthorFaqBadge,
  WikiCategoryBadge,
  WikiCoverageBadge,
  WikiNamespaceBadge,
  WikiStatblockBadge,
} from './WikiBadge';
import { WikiCatalogEmbed } from './WikiCatalogEmbed';
import { WikiInfobox } from './WikiInfobox';
import { WikiLinkPopover } from './WikiLinkPopover';
import { WikiNpcStatblock } from './WikiNpcStatblock';

function renderInlineTokens(
  tokens: WikiInlineToken[],
  previews: Record<string, WikiArticlePreview>,
  onNavigate: (slug: string, title?: string) => void,
  onOpenCatalog?: (catalogType: string, target: string) => void,
): React.ReactNode {
  return tokens.map((tok, idx) => {
    switch (tok.kind) {
      case 'text':
        return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
      case 'bold':
        return (
          <strong key={idx} className="font-semibold text-foreground">
            {tok.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic">
            {tok.value}
          </em>
        );
      case 'bold_italic':
        return (
          <strong key={idx} className="font-semibold italic text-foreground">
            {tok.value}
          </strong>
        );
      case 'code':
        return (
          <code
            key={idx}
            className="rounded-[2px] border border-border bg-surface-elevated px-1 py-0.5 font-mono text-[0.86em] text-foreground"
          >
            {tok.value}
          </code>
        );
      case 'wikilink':
        return (
          <WikiLinkPopover
            key={`${tok.slug}-${idx}`}
            slug={tok.slug}
            label={tok.label}
            preview={previews[tok.slug]}
            onNavigate={onNavigate}
          />
        );
      case 'catalog_link':
        return (
          <button
            key={`${tok.catalogType}-${tok.target}-${idx}`}
            type="button"
            onClick={() => onOpenCatalog?.(tok.catalogType, tok.target)}
            className="inline-flex items-baseline gap-0.5 text-magic font-medium underline decoration-magic/50 underline-offset-2 hover:bg-surface-elevated rounded-[1px] px-0.5 cursor-pointer"
            title={`Ver en catálogo: ${tok.catalogType}`}
          >
            {tok.label}
          </button>
        );
    }
  });
}

function renderBlock(
  block: WikiBlock,
  idx: number,
  article: WikiArticle,
  previews: Record<string, WikiArticlePreview>,
  onNavigate: (slug: string, title?: string) => void,
  onOpenCatalog?: (catalogType: string, target: string) => void,
): React.ReactNode {
  switch (block.kind) {
    case 'heading': {
      if (block.level === 2) {
        return (
          <h2
            key={idx}
            id={block.id}
            className="mt-6 mb-2 scroll-mt-24 font-title text-[1.12rem] font-semibold tracking-[0.03em] text-primary border-b border-border-strong/65 pb-1"
          >
            {block.text}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={idx}
            id={block.id}
            className="mt-4 mb-1.5 scroll-mt-24 font-display text-[1.03rem] font-semibold text-foreground"
          >
            {block.text}
          </h3>
        );
      }
      return (
        <h4
          key={idx}
          id={block.id}
          className="mt-3 mb-1 scroll-mt-24 font-sans text-xs font-bold uppercase tracking-wider text-muted"
        >
          {block.text}
        </h4>
      );
    }

    case 'paragraph':
      return (
        <p key={idx} className="my-2.5 font-display text-[15.5px] leading-[1.68] text-foreground/95">
          {renderInlineTokens(block.tokens, previews, onNavigate, onOpenCatalog)}
        </p>
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={idx}
          className={`my-2.5 space-y-1.5 pl-5 font-display text-[15px] leading-[1.6] text-foreground/95 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, iIdx) => (
            <li key={iIdx}>{renderInlineTokens(item, previews, onNavigate, onOpenCatalog)}</li>
          ))}
        </ListTag>
      );
    }

    case 'table':
      return (
        <div key={idx} className="my-4 anima-plate overflow-hidden">
          <div className="table-wrapper">
            <table className="anima-table text-xs">
              <thead>
                <tr>
                  {block.headers.map((h, hIdx) => (
                    <th key={hIdx}>{renderInlineTokens(h, previews, onNavigate, onOpenCatalog)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>
                        {renderInlineTokens(cell, previews, onNavigate, onOpenCatalog)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'formula':
      return (
        <div
          key={idx}
          className="my-3.5 rounded-[2px] border border-border-strong/70 border-l-[3px] border-l-brass bg-surface-elevated/90 px-3.5 py-2.5"
        >
          {block.label && (
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted mb-1">
              {block.label}
            </div>
          )}
          <pre className="font-mono text-[13px] font-semibold text-foreground whitespace-pre-wrap break-words m-0">
            {block.expression}
          </pre>
        </div>
      );

    case 'callout': {
      const cfg =
        block.variant === 'aviso'
          ? {
              icon: AlertCircle,
              cls: 'border-danger/45 border-l-danger bg-danger-soft/50',
              label: block.title || 'Importante',
              textCls: 'text-danger',
            }
          : block.variant === 'regla_opcional'
            ? {
                icon: SlidersHorizontal,
                cls: 'border-accent/40 border-l-accent bg-surface-elevated/80',
                label: block.title || 'Regla opcional',
                textCls: 'text-accent',
              }
            : block.variant === 'nota'
              ? {
                  icon: Info,
                  cls: 'border-border-strong/65 border-l-ki bg-surface-elevated/75',
                  label: block.title || 'Nota editorial',
                  textCls: 'text-foreground',
                }
              : {
                  icon: Lightbulb,
                  cls: 'border-brass/55 border-l-brass bg-surface-elevated/70',
                  label: block.title || 'Ejemplo en partida',
                  textCls: 'text-primary',
                };
      const Icon = cfg.icon;
      return (
        <aside
          key={idx}
          className={`my-3.5 rounded-[2px] border border-l-[3px] px-3.5 py-2.5 space-y-1.5 ${cfg.cls}`}
        >
          <div className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${cfg.textCls}`}>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {cfg.label}
          </div>
          {block.blocks.map((p, pIdx) => (
            <p key={pIdx} className="font-display text-[14.5px] leading-relaxed text-foreground/95">
              {renderInlineTokens(p.tokens, previews, onNavigate, onOpenCatalog)}
            </p>
          ))}
        </aside>
      );
    }

    case 'author_faq': {
      const faq = article.authorFaqs.find((f) => f.id === block.faqId);
      if (!faq) return null;
      return <WikiAuthorFaqCallout key={idx} faq={faq} />;
    }

    case 'catalog_embed':
      return (
        <WikiCatalogEmbed
          key={idx}
          embedType={block.embedType}
          filter={block.filter}
          title={block.title}
          limit={block.limit}
        />
      );

    case 'npc_statblock':
      return (
        <div key={idx} className="my-4">
          <WikiNpcStatblock statblockRef={block.statblockId} bookTheme={article.bookTheme} />
        </div>
      );

    case 'separator':
      return <AnimaDiamondRule key={idx} className="my-5" />;
  }
}

export function WikiArticleRenderer({
  article,
  previews,
  isPinned,
  isFavorite,
  pinLimitReached,
  onTogglePin,
  onToggleFavorite,
  onNavigate,
  onOpenCatalog,
  compact = false,
}: {
  article: WikiArticle;
  previews: Record<string, WikiArticlePreview>;
  isPinned: boolean;
  isFavorite: boolean;
  pinLimitReached?: boolean;
  onTogglePin: () => void;
  onToggleFavorite: () => void;
  onNavigate: (slug: string, title?: string) => void;
  onOpenCatalog?: (catalogType: string, target: string) => void;
  compact?: boolean;
}) {
  // Detectar FAQs declaradas en frontmatter que no se hayan colocado con :::author-faq explícito
  const placedFaqIds = new Set(
    article.blocks
      .filter((b): b is Extract<WikiBlock, { kind: 'author_faq' }> => b.kind === 'author_faq')
      .map((b) => b.faqId),
  );
  const trailingFaqs = article.authorFaqs.filter((f) => !placedFaqIds.has(f.id));

  const hasInlineStatblock = article.blocks.some((b) => b.kind === 'npc_statblock');
  const showStatblockTab =
    Boolean(article.hasStatblock) &&
    !hasInlineStatblock &&
    Boolean(article.statblockRef || (article.bestiaryRefId && article.bestiarySection));

  const loreBody = (
    <>
      {/* Mini índice de secciones (móvil o compacto) */}
      {article.toc.length >= 2 && (
        <nav
          aria-label="Índice del artículo"
          className="mt-4 rounded-[2px] border border-border bg-surface/60 px-3 py-2 xl:hidden"
        >
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted mb-1">
            Contenido
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {article.toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="text-primary hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Desarrollo estructurado */}
      <div className="mt-3">
        {article.blocks.map((b, i) =>
          renderBlock(b, i, article, previews, onNavigate, onOpenCatalog),
        )}
      </div>

      {/* FAQs de autor no colocadas manualmente */}
      {trailingFaqs.map((faq) => (
        <WikiAuthorFaqCallout key={faq.id} faq={faq} />
      ))}
    </>
  );

  return (
    <article
      data-book={article.bookTheme}
      className={compact ? 'space-y-4' : 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'}
    >
      {/* Columna principal de lectura */}
      <div className={compact ? 'min-w-0' : 'xl:col-span-8 min-w-0'}>
        <header className="space-y-2 pb-3 border-b-2" style={{ borderBottomColor: 'var(--book-band)' }}>
          <div className="flex flex-wrap items-center gap-1.5">
            <WikiNamespaceBadge namespace={article.namespace} />
            <WikiCategoryBadge category={article.category} />
            {article.coverage && article.coverage !== 'completo' && (
              <WikiCoverageBadge coverage={article.coverage} />
            )}
            {article.hasStatblock && (
              <WikiStatblockBadge origin={previews[article.slug]?.statblockOrigin} />
            )}
            {article.hasAuthorFaq && <WikiAuthorFaqBadge />}
            {article.namespace === 'campana' && (
              <span className="text-[10.5px] font-medium text-psychic">
                Contenido propio de campaña (no canon oficial)
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-nowrap items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <h1 className="font-title text-[1.6rem] sm:text-[1.9rem] font-semibold tracking-[0.03em] text-primary leading-tight">
                {article.title}
              </h1>
              {article.aliases.length > 0 && (
                <p className="text-[11.5px] text-muted mt-0.5">
                  También conocido como:{' '}
                  <span className="italic">{article.aliases.join(' · ')}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0 sm:mt-1">
              <Button
                size="sm"
                variant={isPinned ? 'default' : 'outline'}
                onClick={onTogglePin}
                title={
                  isPinned
                    ? 'Desfijar de la barra de partida'
                    : pinLimitReached
                      ? 'Límite de 5 pines alcanzado'
                      : 'Fijar en barra de partida'
                }
              >
                {isPinned ? (
                  <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isPinned ? 'Fijado' : 'Fijar'}</span>
              </Button>
              <Button
                size="icon"
                variant={isFavorite ? 'secondary' : 'outline'}
                onClick={onToggleFavorite}
                aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                title={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              >
                <Star
                  className={`h-3.5 w-3.5 ${isFavorite ? 'fill-brass text-brass' : ''}`}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </header>

        {/* Bloque 1: Resumen "En partida" (TL;DR) */}
        <section
          aria-label="Resumen en partida"
          className="mt-4 rounded-[2px] border border-border-strong bg-surface-elevated/85 px-4 py-3 space-y-2"
        >
          <div className="text-[11px] font-title font-semibold uppercase tracking-[0.08em] text-primary">
            En partida · Resumen rápido
          </div>
          <p className="font-display text-[15px] leading-relaxed text-foreground font-medium">
            {article.tldr}
          </p>
          {article.tldrSteps.length > 0 && (
            <ol className="list-decimal pl-5 space-y-1 text-[13px] text-foreground/95">
              {article.tldrSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
        </section>

        {/* Desarrollo: con pestaña de Anexo si el artículo tiene ficha estadística */}
        {showStatblockTab ? (
          <Tabs.Root defaultValue="lore" className="mt-4 space-y-3">
            <Tabs.List
              aria-label="Secciones del artículo y anexo"
              className="flex items-end gap-1 border-b border-border-strong/70"
            >
              <Tabs.Trigger
                value="lore"
                className="px-3.5 py-2 text-xs font-medium rounded-t-[2px] border border-b-0 border-transparent text-muted hover:text-foreground data-[state=active]:border-border-strong data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Lore y perfil
              </Tabs.Trigger>
              <Tabs.Trigger
                value="ficha"
                className="px-3.5 py-2 text-xs font-medium rounded-t-[2px] border border-b-0 border-transparent text-muted hover:text-foreground data-[state=active]:border-border-strong data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Anexo: Ficha de Combate
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="lore" className="focus:outline-none">
              {loreBody}
            </Tabs.Content>

            <Tabs.Content value="ficha" className="focus:outline-none">
              <WikiNpcStatblock
                statblockRef={article.statblockRef}
                bestiaryRefId={article.bestiaryRefId}
                bestiarySection={article.bestiarySection}
                bookTheme={article.bookTheme}
              />
            </Tabs.Content>
          </Tabs.Root>
        ) : (
          loreBody
        )}

        <Separator.Root className="my-6 h-px bg-border-strong/50" />

        {/* Qué enlaza aquí (backlinks automáticos) */}
        <section aria-label="Qué enlaza aquí" className="space-y-2">
          <h2 className="font-title text-sm font-semibold uppercase tracking-wider text-foreground">
            Qué enlaza aquí ({article.backlinks.length})
          </h2>
          {article.backlinks.length === 0 ? (
            <p className="text-xs text-muted">
              Aún no hay otros artículos de la Wiki que enlacen a esta entrada.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {article.backlinks.map((bl) => (
                <button
                  key={bl.slug}
                  type="button"
                  onClick={() => onNavigate(bl.slug, bl.title)}
                  data-book={bl.bookTheme}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-border-strong/70 bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:bg-surface-elevated hover:border-primary cursor-pointer"
                >
                  <ArrowUpRight className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
                  <span>{bl.title}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Referencias bibliográficas al pie */}
        <footer className="mt-5 pt-3 border-t border-border/70 space-y-1.5">
          <h2 className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Referencias
          </h2>
          <ul className="space-y-0.5 text-xs text-muted">
            {article.references.map((ref, idx) => (
              <li key={idx}>
                <em className="text-foreground/90 font-medium">{ref.book}</em>, pp. {ref.pages}
                {ref.section ? ` (${ref.section})` : ''}.
              </li>
            ))}
          </ul>
        </footer>
      </div>

      {/* Columna lateral: Infobox + TOC desktop */}
      {!compact && (
        <aside className="xl:col-span-4 space-y-4 xl:sticky xl:top-24 min-w-0">
          <WikiInfobox
            title={article.title}
            namespace={article.namespace}
            category={article.category}
            bookTheme={article.bookTheme}
            infobox={article.infobox}
            hasAuthorFaq={article.hasAuthorFaq}
            hasStatblock={article.hasStatblock}
            coverage={article.coverage}
          />

          {article.toc.length >= 2 && (
            <nav
              aria-label="Secciones del artículo"
              className="hidden xl:block anima-plate p-3 space-y-1.5"
            >
              <div className="text-[10.5px] font-title font-semibold uppercase tracking-wider text-muted border-b border-border/60 pb-1">
                En este artículo
              </div>
              <ul className="space-y-1 text-xs">
                {article.toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-3' : item.level === 4 ? 'pl-5' : ''}>
                    <a
                      href={`#${item.id}`}
                      className="text-muted hover:text-primary transition-colors block py-0.5"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      )}
    </article>
  );
}
