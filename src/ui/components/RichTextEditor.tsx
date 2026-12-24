import * as React from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import Underline from '@tiptap/extension-underline';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseTiptapContent } from '@/ui/lib/richText';

function ToolbarButton({
  active,
  disabled,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-[2px] border text-xs transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none',
        active
          ? 'bg-primary-soft text-primary border-primary/50'
          : 'border-transparent text-muted hover:text-foreground hover:bg-surface-muted',
      )}
    >
      {children}
    </button>
  );
}

/**
 * Editor editorial reutilizable basado en Tiptap v3.
 * - Almacena siempre JSON de Tiptap serializado (`onChange(jsonString)`).
 * - Soporta modo solo lectura seguro con `editable={false}` (sin `dangerouslySetInnerHTML`).
 * - Acepta retrocompatibilidad con notas antiguas en texto plano.
 */
export function RichTextEditor({
  value,
  onChange,
  editable = true,
  placeholder = 'Empieza a escribir…',
  className,
  minHeightClass = 'min-h-[14rem]',
  onActivity,
}: {
  value: string;
  onChange?: (nextJson: string) => void;
  editable?: boolean;
  placeholder?: string;
  className?: string;
  minHeightClass?: string;
  onActivity?: () => void;
}) {
  const lastEmittedRef = React.useRef<string>(value);
  const onChangeRef = React.useRef(onChange);
  const onActivityRef = React.useRef(onActivity);
  onChangeRef.current = onChange;
  onActivityRef.current = onActivity;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        underline: false,
      }),
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: parseTiptapContent(value),
    editable,
    editorProps: {
      attributes: {
        class: cn('anima-richtext-content focus:outline-none', minHeightClass),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const json = JSON.stringify(ed.getJSON());
      lastEmittedRef.current = json;
      onChangeRef.current?.(json);
      onActivityRef.current?.();
    },
  });

  // Actualizar modo editable dinámicamente
  React.useEffect(() => {
    if (!editor) return;
    if (editor.isEditable !== editable) {
      editor.setEditable(editable);
    }
  }, [editor, editable]);

  // Sincronizar cambios externos (ej. cambiar de página o actualización remota desde D1)
  React.useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedRef.current) return;
    lastEmittedRef.current = value;
    const nextDoc = parseTiptapContent(value);
    editor.commands.setContent(nextDoc, { emitUpdate: false });
  }, [editor, value]);

  if (!editor) {
    return (
      <div className={cn('rounded-[2px] border border-border-strong/70 bg-surface p-3 text-xs text-muted', minHeightClass, className)}>
        Cargando editor…
      </div>
    );
  }

  return (
    <div
      className={cn(
        editable
          ? 'rounded-[2px] border border-border-strong/80 bg-surface overflow-hidden focus-within:border-primary'
          : 'rounded-[2px] bg-transparent',
        className,
      )}
    >
      {editable && (
        <div
          role="toolbar"
          aria-label="Herramientas de formato"
          className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-border bg-surface-elevated/80"
        >
          <ToolbarButton
            label="Negrita"
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Cursiva"
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Subrayado"
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Tachado"
            active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span className="h-4 w-px bg-border-strong/50 mx-1" aria-hidden="true" />

          <ToolbarButton
            label="Título H2"
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Subtítulo H3"
            active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span className="h-4 w-px bg-border-strong/50 mx-1" aria-hidden="true" />

          <ToolbarButton
            label="Lista con viñetas"
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Lista numerada"
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Lista de tareas"
            active={editor.isActive('taskList')}
            onClick={() => editor.chain().focus().toggleTaskList().run()}
          >
            <ListTodo className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span className="h-4 w-px bg-border-strong/50 mx-1" aria-hidden="true" />

          <ToolbarButton
            label="Cita"
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Separador horizontal"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span className="h-4 w-px bg-border-strong/50 mx-1" aria-hidden="true" />

          <ToolbarButton
            label="Deshacer"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            label="Rehacer"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
        </div>
      )}

      <div className={editable ? 'p-3' : 'p-0'}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
export default RichTextEditor;
