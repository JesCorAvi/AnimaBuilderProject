import * as React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Loader2,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { useCharacterStore } from '@/store/useCharacterStore';
import { useWikiStore, type WikiAskChatMessage } from '@/store/useWikiStore';
import {
  ASK_WIKI_MAX_QUESTION_CHARS,
  askWikiQuestion,
  type WikiAskHistoryMessage,
} from '@/wiki/askWiki';
import type { WikiArticlePreview, WikiInlineToken } from '@/wiki/schemas';
import { parseInlineTokens } from '@/wiki/wikilinks';
import { ModalDialog } from '@/ui/primitives/Dialog';
import { Button } from '@/ui/primitives/ui';
import { WikiLinkPopover } from './WikiLinkPopover';

const SAMPLE_PROMPTS = [
  '¿Cómo funciona la maniobra de Presa?',
  '¿Cómo se llama la pantera de Lucanor?',
  '¿Qué es el Conocimiento Marcial (CM)?',
];

function createChatMsgId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function renderInlineAnswerTokens(
  tokens: WikiInlineToken[],
  previews: Record<string, WikiArticlePreview>,
  onOpenArticle: (slug: string, title?: string) => void,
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
            onNavigate={onOpenArticle}
          />
        );
      case 'catalog_link':
        return <span key={idx}>{tok.label}</span>;
    }
  });
}

function renderFormattedAnswer(
  answer: string,
  previews: Record<string, WikiArticlePreview>,
  onOpenArticle: (slug: string, title?: string) => void,
): React.ReactNode {
  const blocks = answer
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, bIdx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const isList = lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l));

    if (isList) {
      return (
        <ul key={bIdx} className="list-disc pl-5 space-y-1 font-display text-[14.5px] leading-relaxed">
          {lines.map((line, lIdx) => {
            const clean = line.replace(/^[-*•]\s+/, '');
            return (
              <li key={lIdx}>
                {renderInlineAnswerTokens(parseInlineTokens(clean), previews, onOpenArticle)}
              </li>
            );
          })}
        </ul>
      );
    }

    const joined = lines.join(' ');
    return (
      <p key={bIdx} className="font-display text-[14.5px] leading-[1.6] text-foreground/95">
        {renderInlineAnswerTokens(parseInlineTokens(joined), previews, onOpenArticle)}
      </p>
    );
  });
}

function getPreviousContextSlugs(messages: WikiAskChatMessage[]): string[] {
  const picked: string[] = [];
  let seenAssistantTurns = 0;

  for (let i = messages.length - 1; i >= 0 && seenAssistantTurns < 2 && picked.length < 2; i -= 1) {
    const msg = messages[i];
    if (msg.role === 'assistant' && !msg.errorKind) {
      seenAssistantTurns += 1;
      const candidates =
        msg.usedSlugs && msg.usedSlugs.length > 0
          ? msg.usedSlugs
          : msg.sources
            ? msg.sources.slice(0, 2).map((s) => s.slug)
            : [];
      for (const slug of candidates) {
        if (!picked.includes(slug)) {
          picked.push(slug);
          if (picked.length >= 2) break;
        }
      }
    }
  }
  return picked;
}

/**
 * Chat conversacional multi-turno "Preguntar a la Wiki" con requisito estricto de sesión Google.
 * El hilo vive en memoria dentro de `useWikiStore` (no se persiste en `localStorage`), por lo que
 * abrir un enlace `[[slug|Título]]` y volver al diálogo mantiene la conversación activa.
 */
export function WikiAskDialog({
  open,
  onClose,
  previews,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  previews: Record<string, WikiArticlePreview>;
  onNavigate: (slug: string, title?: string) => void;
}) {
  const authUser = useCharacterStore((s) => s.authUser);
  const setAuthDialogOpen = useCharacterStore((s) => s.setAuthDialogOpen);

  const askMessages = useWikiStore((s) => s.askMessages);
  const appendAskMessage = useWikiStore((s) => s.appendAskMessage);
  const clearAskMessages = useWikiStore((s) => s.clearAskMessages);

  const [question, setQuestion] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(null);

  const abortRef = React.useRef<AbortController | null>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const threadEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      setLoading(false);
      return;
    }
    if (authUser) {
      const id = setTimeout(() => {
        inputRef.current?.focus();
        threadEndRef.current?.scrollIntoView({ block: 'end' });
      }, 40);
      return () => clearTimeout(id);
    }
  }, [open, authUser]);

  React.useEffect(() => {
    if (open && authUser) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [askMessages.length, loading, open, authUser]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleOpenArticle = (slug: string, title?: string) => {
    onClose();
    onNavigate(slug, title);
  };

  const handleOpenLogin = () => {
    onClose();
    setAuthDialogOpen(true);
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setValidationError(null);
    setQuestion('');
    clearAskMessages();
    inputRef.current?.focus();
  };

  const submitQuestion = async (rawText: string) => {
    if (!authUser || loading) return;

    const trimmed = rawText.trim();
    if (trimmed.length < 2) {
      setValidationError('Escribe una pregunta sobre reglas o lore de Anima.');
      return;
    }
    if (trimmed.length > ASK_WIKI_MAX_QUESTION_CHARS) {
      setValidationError(`La pregunta no puede superar los ${ASK_WIKI_MAX_QUESTION_CHARS} caracteres.`);
      return;
    }

    setValidationError(null);

    // Capturar historial previo (solo mensajes válidos, sin errores) antes de añadir el turno actual
    const priorMessages = useWikiStore.getState().askMessages;
    const historyForRequest: WikiAskHistoryMessage[] = priorMessages
      .filter((m) => !m.errorKind)
      .map((m) => ({ role: m.role, content: m.content }));
    const previousSlugs = getPreviousContextSlugs(priorMessages);

    appendAskMessage({
      id: createChatMsgId('usr'),
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    });
    setQuestion('');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const res = await askWikiQuestion(trimmed, {
        signal: controller.signal,
        history: historyForRequest,
        previousSlugs,
      });
      if (controller.signal.aborted) return;

      if (res.ok) {
        appendAskMessage({
          id: createChatMsgId('ast'),
          role: 'assistant',
          content: res.answer,
          createdAt: Date.now(),
          usedSlugs: res.usedSlugs,
          sources: res.sources,
        });
      } else {
        appendAskMessage({
          id: createChatMsgId('err'),
          role: 'assistant',
          content: res.message,
          createdAt: Date.now(),
          errorKind: res.kind,
        });
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        appendAskMessage({
          id: createChatMsgId('err'),
          role: 'assistant',
          content:
            'El asistente IA no está disponible en este momento o requiere Cloudflare Workers activo.',
          createdAt: Date.now(),
          errorKind: 'offline',
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 20);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(question);
    }
  };

  const charCount = question.length;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Preguntar a la Wiki"
      className="w-[min(96vw,44rem)]"
    >
      {!authUser ? (
        <div className="space-y-4 py-2">
          <div className="rounded-[2px] border border-border-strong/70 bg-surface-elevated/85 p-4 flex items-start gap-3">
            <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="font-title text-sm font-semibold text-primary">
                Inicia sesión para hacer preguntas a la IA de la Wiki
              </p>
              <p className="font-display text-[14.5px] leading-relaxed text-foreground/90">
                El asistente consulta únicamente los artículos oficiales de la Wiki y cita sus
                fuentes con enlaces directos. Para proteger la cuota gratuita del servidor, el
                acceso está reservado a cuentas con sesión iniciada.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border/70">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cerrar
            </Button>
            <Button size="sm" onClick={handleOpenLogin}>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Iniciar sesión</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-[min(68dvh,35rem)] min-h-[22rem]">
          {/* Barra superior discreta del hilo */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border/70">
            <p className="text-[11.5px] text-muted leading-snug">
              Hilo en sesión · búsqueda local (0 neuronas) · respuestas{' '}
              <strong className="text-foreground">cerradas al canon</strong>
            </p>
            {askMessages.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleResetChat}
                className="h-7 px-2 text-[11px] shrink-0"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Nueva conversación</span>
              </Button>
            )}
          </div>

          {/* Zona central desplazable de mensajes */}
          <div
            role="log"
            aria-label="Conversación con el asistente de la Wiki"
            aria-live="polite"
            className="flex-1 overflow-y-auto py-3 pr-1 space-y-3"
          >
            {askMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-3 py-6 space-y-3">
                <Sparkles className="h-6 w-6 text-brass opacity-85" aria-hidden="true" />
                <div className="space-y-1 max-w-md">
                  <p className="font-title text-sm font-semibold text-primary">
                    Pregunta y encadena repreguntas sin perder el hilo
                  </p>
                  <p className="text-xs text-muted leading-relaxed">
                    Si abres un enlace citado en la respuesta, tu conversación seguirá aquí al
                    volver a abrir este panel (mientras no recargues la pestaña).
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setQuestion(sample);
                        inputRef.current?.focus();
                      }}
                      className="rounded-[2px] border border-border-strong/65 bg-surface px-2.5 py-1 text-[11.5px] text-foreground hover:bg-surface-elevated hover:border-primary cursor-pointer transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {askMessages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-[2px] border border-primary/45 bg-primary-soft/55 px-3 py-2 text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  if (msg.errorKind) {
                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div
                          role="alert"
                          className={`max-w-[92%] rounded-[2px] border px-3 py-2.5 text-xs space-y-2 ${
                            msg.errorKind === 'unauthorized'
                              ? 'border-warning/50 bg-warning-soft text-warning'
                              : msg.errorKind === 'offline'
                                ? 'border-border-strong bg-surface-elevated text-foreground'
                                : 'border-danger/45 bg-danger-soft/60 text-danger'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {msg.errorKind === 'offline' ? (
                              <WifiOff className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span className="leading-relaxed">{msg.content}</span>
                          </div>
                          {msg.errorKind === 'unauthorized' && (
                            <div className="pl-5">
                              <Button size="sm" variant="outline" onClick={handleOpenLogin}>
                                Volver a iniciar sesión
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <article className="max-w-[95%] rounded-[2px] border border-border-strong bg-surface-elevated/90 px-3.5 py-2.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-title font-semibold uppercase tracking-[0.08em] text-primary">
                          <Sparkles className="h-3 w-3 text-brass shrink-0" aria-hidden="true" />
                          <span>Asistente · Canon</span>
                        </div>

                        <div className="space-y-1.5">
                          {renderFormattedAnswer(msg.content, previews, handleOpenArticle)}
                        </div>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="pt-2 border-t border-border/60 space-y-1">
                            <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                              <BookOpen className="h-3 w-3" aria-hidden="true" />
                              <span>Fuentes consultadas ({msg.sources.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {msg.sources.map((src) => {
                                const cited = msg.usedSlugs?.includes(src.slug) ?? false;
                                const pv = previews[src.slug];
                                return (
                                  <button
                                    key={`${msg.id}-${src.slug}`}
                                    type="button"
                                    data-book={pv?.bookTheme}
                                    onClick={() => handleOpenArticle(src.slug, src.title)}
                                    title={
                                      cited
                                        ? 'Fuente citada en la respuesta · abrir artículo'
                                        : 'Fuente consultada · abrir artículo'
                                    }
                                    className={`inline-flex items-center gap-0.5 rounded-[2px] border px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                                      cited
                                        ? 'border-primary/70 bg-primary-soft/60 text-primary hover:bg-primary-soft'
                                        : 'border-border-strong/60 bg-surface text-foreground hover:bg-surface-elevated hover:border-primary'
                                    }`}
                                  >
                                    <ArrowUpRight className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                    <span>{src.title}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </article>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div
                      role="status"
                      className="rounded-[2px] border border-border bg-surface-elevated/70 px-3 py-2 text-xs text-muted flex items-center gap-2"
                    >
                      <Loader2 className="h-3.5 w-3.5 text-brass animate-spin shrink-0" aria-hidden="true" />
                      <span>Buscando en la Wiki y redactando respuesta…</span>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={threadEndRef} />
          </div>

          {/* Caja de texto fija abajo */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 pt-2.5 border-t border-border-strong/70 space-y-1.5 bg-surface"
          >
            {validationError && (
              <p role="alert" className="text-[11px] text-danger">
                {validationError}
              </p>
            )}
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <label htmlFor="wiki-ask-input" className="sr-only">
                  Tu pregunta para la Wiki
                </label>
                <textarea
                  ref={inputRef}
                  id="wiki-ask-input"
                  rows={2}
                  maxLength={ASK_WIKI_MAX_QUESTION_CHARS}
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    askMessages.length > 0
                      ? 'Haz una repregunta (ej.: ¿y qué arma usa?)…'
                      : 'Ej.: ¿Cómo se llamaba el guardaespaldas de…?'
                  }
                  disabled={loading}
                  className="w-full rounded-[2px] border border-border-strong bg-surface px-3 py-1.5 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary resize-none"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={loading || question.trim().length < 2}
                className="h-9 px-3 shrink-0"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Enviar</span>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-muted">
              <span>Enter para enviar · Shift+Enter para salto de línea</span>
              <span className="tabular-nums">
                {charCount}/{ASK_WIKI_MAX_QUESTION_CHARS}
              </span>
            </div>
          </form>
        </div>
      )}
    </ModalDialog>
  );
}
