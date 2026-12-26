import { Extension, InputRule, PasteRule } from '@tiptap/core';
import type { Editor, ExtendedRegExpMatchArray, MarkdownParseHelpers, MarkdownToken } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';

/**
 * What the editor reads as Markdown and what it writes. The text belongs to whoever typed it, and is also shown where
 * nothing reads Markdown (a copy, an export, another system): no word of it is lost, and no sign is added to it that
 * reading it back does not need.
 */

/* ------------------------------------------------------------------------------------------ what is read */

/** A mark has no space just inside its signs, as Markdown reads it: `5 * 3 = 15 * 2` is a sum, not italics. */
function isLoose({ match }: { match: ExtendedRegExpMatchArray }): boolean {
  return /^\s|\s$/u.test(match.at(-1) ?? '');
}

/** An address that Markdown reads as a link. `dolor.No` is a sentence without its space, not a site of Norway. */
const ADDRESS = /^(?:https?:\/\/|www\.)|@/iu;

export function isAddress(text: string): boolean {
  return ADDRESS.test(text);
}

/** The formats of a text, typed, pasted and read as Markdown says. */
export const Formats = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) => {
      if (extension.name === 'listItem') {
        return extension.extend({
          parseMarkdown(token, helpers) {
            return this.parent?.(withItsBox(token), helpers) ?? [];
          },
        });
      }
      if (!['bold', 'italic', 'strike'].includes(extension.name)) {
        return extension;
      }
      return extension.extend({
        addInputRules() {
          const rules: InputRule[] = this.parent?.() ?? [];
          return rules.map(
            ({ find, handler }) =>
              new InputRule({ find, handler: (typed) => (isLoose(typed) ? null : handler(typed)) })
          );
        },
        addPasteRules() {
          const rules: PasteRule[] = this.parent?.() ?? [];
          return rules.map(
            ({ find, handler }) =>
              // Nothing for a loose one, never `null`, which would leave the others of the paste as they are.
              new PasteRule({ find, handler: (pasted) => (isLoose(pasted) ? undefined : handler(pasted)) })
          );
        },
      });
    });
  },
});

/** An item that starts with `[ ]` or `[x]` keeps it as text: a list here has no boxes to press. */
function withItsBox(token: MarkdownToken): MarkdownToken {
  const [box, line, ...others] = token.tokens ?? [];
  if (box?.type !== 'checkbox' || !line?.tokens) {
    return token;
  }
  return { ...token, tokens: [{ ...line, tokens: [box, ...line.tokens] }, ...others] };
}

/** The words of what the editor has no format for. */
function asText({ raw = '' }: MarkdownToken, helpers: MarkdownParseHelpers) {
  return helpers.createTextNode(raw);
}

/** The same for a block. */
function asParagraph({ raw = '' }: MarkdownToken, helpers: MarkdownParseHelpers) {
  return helpers.createNode('paragraph', undefined, [helpers.createTextNode(raw.trimEnd())]);
}

/** The same for a block whose words may have formats of their own. */
function asFormatted({ raw = '' }: MarkdownToken, helpers: MarkdownParseHelpers) {
  const inside = helpers.tokenizeInline?.(raw.trimEnd()) ?? [];
  return helpers.createNode('paragraph', undefined, helpers.parseInline(inside));
}

/**
 * What Markdown has and this editor does not: a table, code (four spaces before a line are enough) or the address of a
 * reference. Each one stays as it was written; without this the editor would drop it, and the next word typed anywhere
 * would save the text without it.
 */
export const KEPT_AS_TEXT = Object.entries({
  codespan: asText,
  checkbox: asText,
  def: asParagraph,
  code: asFormatted,
  table: asFormatted,
}).map(([kind, parseMarkdown]) =>
  Extension.create({ name: `${kind}AsText`, markdownTokenName: kind, parseMarkdown })
);

/* --------------------------------------------------------------------------------------- what is written */

/** An empty line the editor writes as `&nbsp;`, which means nothing at the end of the text. */
const TRAILING_BLANKS = /(\s*&nbsp;)+\s*$/u;

/** What the editor writes so a sign is read as itself, or an empty paragraph as one: an entity or a backslash. */
const ESCAPES = /&(?:amp|lt|gt|nbsp);|\\[\\`*_[\]~!]/gu;
const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': '' };
/** An address written as a link to itself, which Markdown makes a link of on its own. */
const LINKED_ADDRESSES = /\[([^\]\s]+)\]\((?:https?:\/\/|mailto:)?\1\)/gu;

/** What a text means to the editor. `www.` is a link to the same place however its protocol is written. */
function meaningOf(editor: Editor, markdown: string): string {
  return JSON.stringify(editor.markdown?.parse(markdown)).replaceAll('"href":"http://', '"href":"https://');
}

/**
 * The same Markdown with each `written` replaced by its plain form wherever the text still means the same. Most texts
 * need none of them, so all go at once; otherwise the halves are tried apart, down to the ones that are needed.
 */
function plainer(
  editor: Editor,
  markdown: string,
  written: RegExp,
  plainOf: (match: string) => string
): string {
  const count = [...markdown.matchAll(written)].length;
  if (count === 0) {
    return markdown;
  }
  const meaning = meaningOf(editor, markdown);
  let plain = new Set<number>();
  const textWith = (chosen: Set<number>): string => {
    let index = -1;
    return markdown.replace(written, (match) => {
      index += 1;
      return chosen.has(index) ? plainOf(match) : match;
    });
  };
  const tryPlain = (from: number, to: number): void => {
    const chosen = new Set(plain);
    for (let index = from; index < to; index += 1) {
      chosen.add(index);
    }
    if (meaningOf(editor, textWith(chosen)) === meaning) {
      plain = chosen;
    } else if (to - from > 1) {
      const middle = Math.floor((from + to) / 2);
      tryPlain(from, middle);
      tryPlain(middle, to);
    }
  };
  tryPlain(0, count);
  return textWith(plain);
}

/** The Markdown the editor holds, as a person would write it, without the blank lines it would leave at the end. */
export function markdownOf(editor: Editor): string {
  if (editor.isEmpty) {
    return '';
  }
  const markdown = editor.getMarkdown().replace(TRAILING_BLANKS, '').trim();
  const unescaped = plainer(editor, markdown, ESCAPES, (sign) => ENTITIES[sign] ?? sign.slice(1));
  return plainer(editor, unescaped, LINKED_ADDRESSES, (link) => link.slice(1, link.indexOf('](')));
}
