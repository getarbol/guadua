import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import { Textarea } from '@ui-sdk/react/textarea';
import { Component, Suspense, lazy } from 'react';
import type { ReactNode } from 'react';

import { NO_AUTOFILL } from '../no-autofill';
import { Caption } from './caption';
import { bodyOf, frameOf } from './frame';
import type { FieldVariant } from './frame';
import { SPANISH } from './labels';
import type { MarkdownEditorLabels } from './labels';
import { markdownPrimitive } from './markdown-primitive';
import type { LineTimes } from './written-at';

const loadEditor = async () => await import('./rich-editor');
const RichEditor = lazy(async () => {
  const loaded = await loadEditor();
  return { default: loaded.RichEditor };
});

// Fetched once the page is quiet, so the editor is ready before anyone reaches a field. The editor (Tiptap and
// ProseMirror) is most of this entry's weight, and a page that shows a field should not wait for it to draw.
if (typeof window !== 'undefined') {
  const preload = () => {
    void loadEditor();
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(preload);
  } else {
    // Safari had no idle callback until recently: a moment after the page settles does the same.
    setTimeout(preload, 1200);
  }
}

export type MarkdownEditorProps = {
  /** The field's name: for a screen reader, for an agent's snapshot and for the toolbar's name. */
  label: string;
  /** The text, as Markdown. */
  value: string;
  /** Hears the new Markdown after each change, the person's or an agent's. */
  onChange: (markdown: string) => void;
  /** The text's language, so the spelling check reads Spanish as Spanish. */
  lang?: string;
  placeholder?: string;
  /**
   * The most characters the Markdown may have, as the application stores it. An agent's text past it is refused with a
   * message it can act on; a person's typing is never dropped, and a docked field counts it as it nears the limit.
   */
  maxLength?: number;
  /** The text's id, for a `<label htmlFor>` beside it. */
  id?: string;
  /**
   * `card` (default): framed, the toolbar always above. `inline`: a card that may name itself (`caption`), its toolbar
   * docked at its foot while in use. `bare`: no frame, for text inside a cell or a sheet; its toolbar docks the same way.
   */
  variant?: MarkdownEditorVariant;
  /** The text's size, colour and leading, as the field it stands in for. Titles and lists scale with it (em). */
  textClassName?: string;
  /** For an `inline` field: the name it shows of itself inside its card. A press on it puts the caret in the text. */
  caption?: string;
  /**
   * While something is being recorded, its second now (or `null` when nothing is): each line keeps the second it was
   * first written, so a note can be traced back to what was being said. Without it no line is marked.
   */
  clock?: () => number | null;
  /** Shows each line's written second in a gutter at its start. Turning it on slides the text aside, never jumps. */
  showTimes?: boolean;
  /**
   * For a `bare` field: where it draws its tools instead of docking them under the text, such as the head of the panel
   * it fills, so the tools sit with the name of what they write in. `null` while that place is not drawn yet: the
   * tools wait for it instead of docking.
   */
  toolbarIn?: HTMLElement | null;
  /**
   * Where the second each line was written outlives this editor: a `Map` the page keeps, so the times survive the
   * editor being drawn again or the text coming back from elsewhere.
   */
  lineTimes?: LineTimes;
  /** The words the editor says on its own; Spanish (Colombia) by default. */
  labels?: MarkdownEditorLabels;
};

/** How a Markdown field is framed: `card`, `inline` or `bare`. */
export type MarkdownEditorVariant = FieldVariant;

/**
 * Where a long text is written: instructions, a note's sections, what a form asks for at length. The text is Markdown,
 * which an application stores, a model reads and every screen draws the same way (`.md-doc` in theme.css); the person
 * sees it formatted as they write it, and keeps it in their own words (no code, no tables: titles, bold, italics,
 * lists and quotes).
 *
 * Two layers, so it is light and an agent can use it from the first moment:
 * - this component is ui-sdk's `markdown-editor` primitive: the page's snapshot lists it by `label` with its Markdown
 *   as `value`, and an agent's `setValue`, `append` or `clear` changes it through `onChange` like a person's typing;
 * - the editor itself (Tiptap) is its own file, fetched while the browser is idle, and until it arrives the text shows
 *   as it will look, so nothing moves when it does. If it cannot be fetched, the field is a plain text box holding the
 *   same Markdown.
 *
 *   <MarkdownEditor label="Indicaciones" value={text} onChange={setText} />
 *
 * Needs the `@tiptap/*` peers (core, extensions, markdown, pm, react, starter-kit) 3.
 */
export function MarkdownEditor({
  label,
  value,
  onChange,
  lang,
  placeholder,
  maxLength,
  id,
  variant = 'card',
  textClassName = 'text-ink text-[15px] leading-[1.6]',
  caption,
  clock,
  showTimes = false,
  toolbarIn,
  lineTimes,
  labels = SPANISH,
}: MarkdownEditorProps) {
  const handle = usePrimitive(markdownPrimitive, {
    value,
    maxLength,
    onValueChange: (next) => {
      onChange(next);
    },
  });
  const body = bodyOf(variant, Boolean(caption));

  // What stands in for the editor while it loads: the same frame and text, so nothing moves when it arrives.
  const waiting = (
    <div className={frameOf(variant, showTimes)}>
      {variant === 'card' && <div className="border-hairline h-[45px] border-b" />}
      {variant === 'inline' && caption && <Caption caption={caption} />}
      <div className={`md-doc whitespace-pre-wrap ${body} ${textClassName}`}>
        {value || <span className="text-faint">{placeholder}</span>}
      </div>
    </div>
  );

  const plain = (
    <Textarea
      {...NO_AUTOFILL}
      id={id}
      aria-label={label}
      value={value}
      lang={lang}
      placeholder={placeholder}
      onValueChange={onChange}
      className={`block field-sizing-content min-h-20 w-full resize-none outline-none ${frameOf(variant, false)} ${body} ${textClassName}`}
    />
  );

  const hearMarkdown = (markdown: string) => {
    // A person's typing is never dropped: past the field's limit it still reaches the form, which says so when it is
    // saved. The limit refuses only an agent's text, with a message it can act on.
    try {
      handle.api.setValue(markdown);
    } catch {
      onChange(markdown);
    }
  };

  return usePart(
    handle,
    'root',
    {},
    {
      'aria-label': label,
      children: (
        <WhenEditorFails fallback={plain}>
          <Suspense fallback={waiting}>
            <RichEditor
              label={label}
              value={value}
              onMarkdown={hearMarkdown}
              lang={lang}
              placeholder={placeholder}
              inputId={id}
              variant={variant}
              textClassName={textClassName}
              caption={caption}
              maxLength={maxLength}
              clock={clock}
              showTimes={showTimes}
              toolbarIn={toolbarIn}
              lineTimes={lineTimes}
              labels={labels}
            />
          </Suspense>
        </WhenEditorFails>
      ),
    },
    'div'
  );
}

/**
 * When the editor's file cannot be fetched (a dropped connection, or a deploy that replaced it while the page was
 * open), the field becomes a plain text box holding the same Markdown: the person keeps writing and loses nothing.
 */
class WhenEditorFails extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
