import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';
import { Toggle } from '@ui-sdk/react/toggle';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@ui-sdk/react/toolbar';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';
import { menuItem, menuSurface } from '../recipes';
import { Tip } from '../tip/tip';
import { Caption } from './caption';
import { bodyOf, countOf, frameOf } from './frame';
import type { FieldVariant } from './frame';
import type { MarkdownEditorLabels } from './labels';
import { WrittenAt } from './written-at';
import type { LineTimes } from './written-at';

/**
 * The editor behind `MarkdownEditor`, loaded on its own: Tiptap on ProseMirror, reading and writing Markdown. Text
 * only: titles, bold, italics, lists and quotes. What a person types turns into what it means as they type it, as in
 * Notion: `# ` a title, `- ` a list, `1. ` a numbered list, `> ` a quote; pasted Markdown, or a page copied from
 * elsewhere, arrives formatted. The text kept is the Markdown, never the editor's own document.
 */

export type RichEditorProps = {
  label: string;
  value: string;
  /** Hears the new Markdown after each change the person makes. */
  onMarkdown: (markdown: string) => void;
  lang?: string;
  placeholder?: string;
  inputId?: string;
  /** `card`: the toolbar always above the text. `inline` and `bare`: the toolbar docked at the foot while in use. */
  variant: FieldVariant;
  /** The text's size and colour, the same as the field it replaces. */
  textClassName: string;
  /** The name an `inline` field shows inside its card. */
  caption?: string;
  /** The most characters the text may have, counted for the person as they near it. */
  maxLength?: number;
  /** The second of a recording now: each line keeps the second it was first written. */
  clock?: () => number | null;
  /** The written seconds show in a gutter beside each line. */
  showTimes: boolean;
  /**
   * For a `bare` field: where it draws its tools instead of docking them under the text. `null` while that place is
   * not drawn yet: the tools wait for it instead of docking.
   */
  toolbarIn?: HTMLElement | null;
  /** Where the second each line was written outlives this editor (written-at.ts). */
  lineTimes?: LineTimes;
  labels: MarkdownEditorLabels;
};

const SHORTCUT =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/u.test(navigator.platform) ? '⌘' : 'Ctrl+';

/** Plain text that reads as Markdown: a title, a list, a quote or a bold word. */
const LOOKS_LIKE_MARKDOWN = /(^|\n)\s*(#{1,3}\s|[-*+]\s|\d+[.)]\s|>\s)|\*\*\S|__\S/u;

/** An empty line the editor writes as `&nbsp;`, which means nothing at the end of the text. */
const TRAILING_BLANKS = /(\s*&nbsp;)+\s*$/u;

/** The Markdown the editor holds, without the blank lines it would leave at the end. */
function markdownOf(editor: Editor): string {
  if (editor.isEmpty) {
    return '';
  }
  return editor.getMarkdown().replace(TRAILING_BLANKS, '').trim();
}

/**
 * A value something made once reads later: the latest one it was given. The editor and its extensions are made on the
 * first render and never again, so what they call back into has to be read at the moment it is called.
 */
function latest<T>(initial: T): { read: () => T; write: (next: T) => void } {
  let value = initial;
  return {
    read: () => value,
    write: (next) => {
      value = next;
    },
  };
}

export function RichEditor({
  label,
  value,
  onMarkdown,
  lang,
  placeholder,
  inputId,
  variant,
  textClassName,
  caption,
  maxLength,
  clock,
  showTimes,
  toolbarIn,
  lineTimes,
  labels,
}: RichEditorProps) {
  // The Markdown the editor last said it holds. A value that differs came from elsewhere (an agent, a discard, an
  // older version), and only then is the document drawn again: drawing it on every keystroke would lose the caret.
  const said = useRef(value);
  // The paste handler is set before the editor exists, so it reads the editor through this.
  const current = useRef<Editor | null>(null);
  const [clockNow] = useState(() => latest(clock));

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        // Underline has no Markdown; a link is written, and opens only from a reading view.
        underline: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
        // Text only: no code, which a written note rarely needs and a stray backtick would start.
        code: false,
        codeBlock: false,
        // An empty line forced after the last list or quote: it shows as a blank row under the text, for nothing.
        trailingNode: false,
      }),
      Placeholder.configure({ placeholder: placeholder ?? '' }),
      Markdown.configure({ indentation: { style: 'space', size: 2 } }),
      WrittenAt.configure({ clock: () => clockNow.read()?.() ?? null, times: lineTimes ?? null }),
    ],
    content: value,
    contentType: 'markdown',
    // A keystroke changes the document, not the toolbar: the toolbar follows the selection on its own
    // (`useEditorState`), so the field does not render again on every letter.
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        id: inputId ?? '',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        lang: lang ?? '',
        spellcheck: 'true',
        class: `md-doc outline-none ${textClassName}`,
      },
      // Text copied from a page or a document brings its HTML, which the editor reads on its own. Plain text that is
      // Markdown (from an assistant, a note, an email) is read as Markdown, or it would arrive with its `#` and `**`.
      handlePaste: (_view, event) => {
        const data = event.clipboardData;
        const text = data?.getData('text/plain') ?? '';
        const active = current.current;
        if (!active || !data || data.types.includes('text/html') || !LOOKS_LIKE_MARKDOWN.test(text)) {
          return false;
        }
        active.commands.insertContent(text, { contentType: 'markdown' });
        return true;
      },
    },
    onUpdate: ({ editor: changed }) => {
      const markdown = markdownOf(changed);
      said.current = markdown;
      onMarkdown(markdown);
    },
  });

  useEffect(() => {
    current.current = editor;
  }, [editor]);

  // The editor is made once; the clock it reads is the latest one its field was given.
  useEffect(() => {
    clockNow.write(clock);
  }, [clockNow, clock]);

  useEffect(() => {
    if (!editor || value === said.current) {
      return;
    }
    said.current = value;
    editor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false });
  }, [editor, value]);

  const frame = frameOf(variant, showTimes);
  const body = bodyOf(variant, Boolean(caption));

  if (variant === 'card') {
    return (
      <div className={frame}>
        <Toolbar
          aria-label={labels.toolbar(label)}
          className="no-scrollbar border-hairline flex items-center gap-0.5 overflow-x-auto border-b px-2 py-1.5"
        >
          <FormatButtons editor={editor} labels={labels} />
        </Toolbar>
        <EditorContent editor={editor} className={body} />
      </div>
    );
  }

  return (
    <div className={frame}>
      {caption && (
        <Caption
          caption={caption}
          onPress={() => {
            editor?.commands.focus('end');
          }}
        />
      )}
      <EditorContent editor={editor} className={body} />
      {editor &&
        toolbarIn &&
        createPortal(
          <Toolbar aria-label={labels.toolbar(label)} className="flex items-center gap-[2px]">
            <FormatButtons editor={editor} labels={labels} />
          </Toolbar>,
          toolbarIn
        )}
      {editor && toolbarIn === undefined && (
        <Dock editor={editor} label={label} labels={labels} count={countOf(value, maxLength)} />
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------------------------- the toolbar */

type Chain = ReturnType<Editor['chain']>;

const TOOL =
  'text-ink-2 hover:bg-paper hover:text-ink data-pressed:bg-paper data-pressed:text-ink focus-visible:outline-ink inline-grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-150 focus-visible:outline-2 disabled:opacity-40';
const BLOCK_TRIGGER =
  'text-ink-2 hover:bg-paper hover:text-ink data-popup-open:bg-paper focus-visible:outline-ink inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg ps-2.5 pe-2 text-[14px] transition-colors duration-150 focus-visible:outline-2 disabled:opacity-40';
const SEPARATOR = 'bg-hairline mx-1 h-5 w-px shrink-0';

type BlockStyle = 'paragraph' | 'h1' | 'h2' | 'h3';

type Block = {
  value: BlockStyle;
  icon: IconName;
  label: (labels: MarkdownEditorLabels) => string;
  /** The line's look in the menu, as it will look in the text. */
  className: string;
};

const PARAGRAPH: Block = {
  value: 'paragraph',
  icon: 'pilcrow',
  label: (labels) => labels.paragraph,
  className: '',
};

const BLOCKS: Block[] = [
  PARAGRAPH,
  {
    value: 'h1',
    icon: 'heading-1',
    label: (labels) => labels.heading1,
    className: 'title-serif text-[18px]',
  },
  {
    value: 'h2',
    icon: 'heading-2',
    label: (labels) => labels.heading2,
    className: 'title-serif text-[18px]',
  },
  { value: 'h3', icon: 'heading-3', label: (labels) => labels.heading3, className: 'font-semibold' },
];

const HEADING_LEVELS = [1, 2, 3] as const;

/** What the selection is, read once per change of selection or format, never per keystroke. */
function useFormat(editor: Editor | null) {
  return useEditorState({
    editor,
    selector: ({ editor: active }) => {
      if (!active) {
        return null;
      }
      let block: BlockStyle = 'paragraph';
      for (const level of HEADING_LEVELS) {
        if (active.isActive('heading', { level })) {
          block = `h${level}`;
        }
      }
      return {
        block,
        bold: active.isActive('bold'),
        italic: active.isActive('italic'),
        bullets: active.isActive('bulletList'),
        numbers: active.isActive('orderedList'),
        quote: active.isActive('blockquote'),
      };
    },
  });
}

/** Turns the line into plain text or a title of a level. */
function setBlock(chain: Chain, block: BlockStyle): Chain {
  if (block === 'h1') {
    return chain.setHeading({ level: 1 });
  }
  if (block === 'h2') {
    return chain.setHeading({ level: 2 });
  }
  if (block === 'h3') {
    return chain.setHeading({ level: 3 });
  }
  return chain.setParagraph();
}

/** The formats a toolbar offers, the same above a card and docked under a field. Off until the editor exists. */
function FormatButtons({ editor, labels }: { editor: Editor | null; labels: MarkdownEditorLabels }) {
  const format = useFormat(editor);
  const run = (command: (chain: Chain) => Chain) => {
    if (editor) {
      command(editor.chain().focus()).run();
    }
  };
  const current = BLOCKS.find((item) => item.value === format?.block) ?? PARAGRAPH;
  const off = !editor;

  return (
    <>
      <BlockMenu
        current={current}
        labels={labels}
        disabled={off}
        onChoose={(block) => {
          run((chain) => setBlock(chain, block));
        }}
      />
      <ToolbarSeparator className={SEPARATOR} />
      <Press
        icon="bold"
        label={labels.bold}
        keys={`${SHORTCUT}B`}
        pressed={format?.bold}
        disabled={off}
        onPress={() => {
          run((chain) => chain.toggleBold());
        }}
      />
      <Press
        icon="italic"
        label={labels.italic}
        keys={`${SHORTCUT}I`}
        pressed={format?.italic}
        disabled={off}
        onPress={() => {
          run((chain) => chain.toggleItalic());
        }}
      />
      <ToolbarSeparator className={SEPARATOR} />
      <Press
        icon="list"
        label={labels.bulletList}
        keys="- "
        pressed={format?.bullets}
        disabled={off}
        onPress={() => {
          run((chain) => chain.toggleBulletList());
        }}
      />
      <Press
        icon="list-ordered"
        label={labels.numberedList}
        keys="1. "
        pressed={format?.numbers}
        disabled={off}
        onPress={() => {
          run((chain) => chain.toggleOrderedList());
        }}
      />
      <Press
        icon="text-quote"
        label={labels.quote}
        keys="> "
        pressed={format?.quote}
        disabled={off}
        onPress={() => {
          run((chain) => chain.toggleBlockquote());
        }}
      />
    </>
  );
}

/**
 * What the line is, text or one of three titles, chosen from a menu that writes each in its own style: the one way to
 * make a title with a pointer, wherever the toolbar is.
 */
function BlockMenu({
  current,
  labels,
  disabled,
  onChoose,
}: {
  current: Block;
  labels: MarkdownEditorLabels;
  disabled: boolean;
  onChoose: (block: BlockStyle) => void;
}) {
  const currentLabel = current.label(labels);
  return (
    <Menu
      onAction={(value) => {
        const chosen = BLOCKS.find((item) => item.value === value);
        if (chosen) {
          onChoose(chosen.value);
        }
      }}
    >
      <ToolbarButton
        render={<MenuTrigger />}
        disabled={disabled}
        aria-label={labels.blockStyle(currentLabel)}
        className={`${BLOCK_TRIGGER} md-tool-wide`}
      >
        <span className={`whitespace-nowrap ${current.className}`}>{currentLabel}</span>
        <Icon name="chevron-down" className="text-muted" />
      </ToolbarButton>
      <MenuContent align="start" sideOffset={6} className={`${menuSurface} min-w-[200px]`}>
        {BLOCKS.map((item) => (
          <MenuItem key={item.value} value={item.value} className={menuItem}>
            <Icon name={item.icon} />
            <span className={`flex-1 ${item.className}`}>{item.label(labels)}</span>
            {item.value === current.value && <Icon name="check" />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

/** A format a press turns on and off, with its name and its shortcut in a bubble. */
function Press({
  icon,
  label,
  keys,
  pressed,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  keys: string;
  pressed: boolean | undefined;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Tip label={`${label} · ${keys.trim()}`} side="top" sideOffset={8}>
      <Toggle
        aria-label={label}
        pressed={pressed === true}
        disabled={disabled}
        onPressedChange={onPress}
        className={`${TOOL} md-tool`}
      >
        <Icon name={icon} size={16} />
      </Toggle>
    </Tip>
  );
}

/**
 * The bar docked at the foot of a field, opened while the field is being written in (theme.css, `.md-dock`): on a page
 * of many fields only the one in use shows its tools, and a finger reaches them without a floating bar.
 */
function Dock({
  editor,
  label,
  labels,
  count,
}: {
  editor: Editor;
  label: string;
  labels: MarkdownEditorLabels;
  count: { text: string; near: boolean } | null;
}) {
  return (
    <div className="md-dock">
      <div>
        <Toolbar aria-label={labels.toolbar(label)} className="md-dock-bar">
          <FormatButtons editor={editor} labels={labels} />
          {count && <span className={`md-count ms-auto ${count.near ? 'is-near' : ''}`}>{count.text}</span>}
        </Toolbar>
      </div>
    </div>
  );
}
