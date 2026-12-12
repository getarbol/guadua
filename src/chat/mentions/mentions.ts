/**
 * Mentions in a question to an assistant: `@` followed by a record the person picked from the composer's menu (a
 * patient, an Agent, a report).
 *
 * While the question is written a mention is plain text (`@Marta Gómez`), and the composer remembers which record it
 * names. On sending, each one becomes a Markdown link whose address carries the record's kind and id
 * (`[@Marta Gómez](record://patient/pat_…)`): the model reads the id and passes it to the matching read, and a question
 * draws the link as a chip. The text is the whole contract, so no service learns a new message field, and a reader
 * without this client still sees a readable link.
 */
import type { ChatMention } from '../types';

/** The scheme a mention's address starts with, unless the product names its own. */
export const MENTION_SCHEME = 'record';

/** Long enough for a full name after `@`, short enough to stay a mention. */
const MAX_QUERY_LENGTH = 40;

/** What may stand right before an `@` that starts a mention (not an email). */
const OPENING = /[\s([{"'¿¡]/u;

/** A character that would make the mention part of a longer word. */
const WORD_CHARACTER = /[\p{L}\p{N}_]/u;

const QUERY_BREAK = /[\n\r]|\s{2}/u;

const ESCAPED = /\\(?<character>.)/gu;

const ESCAPABLE = /[[\]\\]/gu;

/** `[@label](scheme://kind/id)`, with `\`-escaped brackets in the label. */
function mentionLinkPattern(scheme: string) {
  const escaped = scheme.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
  return new RegExp(
    String.raw`\[@(?<label>(?:\\.|[^\]\\])+)\]\(${escaped}:\/\/(?<kind>[a-z][\w-]*)\/(?<id>[^)\s]+)\)`,
    'gu'
  );
}

/**
 * The `@` being written at the caret: where it starts and what follows it, or null when the caret is not in a mention.
 *
 * @example
 * mentionAt('Resume a @Mar', 13); // { query: 'Mar', start: 9 }
 */
export function mentionAt(text: string, caret: number): { query: string; start: number } | null {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf('@');
  if (start === -1) {
    return null;
  }
  const previous = before[start - 1];
  if (previous !== undefined && !OPENING.test(previous)) {
    return null;
  }
  const query = before.slice(start + 1);
  if (query.length > MAX_QUERY_LENGTH || query.startsWith(' ') || QUERY_BREAK.test(query)) {
    return null;
  }
  return { query, start };
}

function standsAlone(text: string, index: number, token: string): boolean {
  const previous = text[index - 1];
  const next = text[index + token.length];
  return (
    (previous === undefined || OPENING.test(previous)) && (next === undefined || !WORD_CHARACTER.test(next))
  );
}

/** The mentions a draft still contains, each once, as the person left them. */
export function mentionsIn(text: string, mentions: readonly ChatMention[]): ChatMention[] {
  const seen = new Set<string>();
  return mentions.filter((mention) => {
    const token = `@${mention.label}`;
    let index = text.indexOf(token);
    while (index !== -1 && !standsAlone(text, index, token)) {
      index = text.indexOf(token, index + 1);
    }
    if (index === -1 || seen.has(mention.label)) {
      return false;
    }
    seen.add(mention.label);
    return true;
  });
}

/**
 * A mention as it is sent: `[@label](scheme://kind/id)`.
 *
 * @example
 * mentionLink({ id: 'pat_1', kind: 'patient', label: 'Marta Gómez' }); // '[@Marta Gómez](record://patient/pat_1)'
 */
export function mentionLink(mention: ChatMention, scheme = MENTION_SCHEME): string {
  const label = mention.label.replaceAll(ESCAPABLE, (character) => `\\${character}`);
  return `[@${label}](${scheme}://${mention.kind}/${encodeURIComponent(mention.id)})`;
}

/** A piece of a draft or a sent question: words, or a mention. */
export type MentionPiece =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'mention'; readonly text: string; readonly mention: ChatMention };

/**
 * A draft split into its words and the mentions still in it, the longest first at each `@`, so `@Marta Gómez` is never
 * read as `@Marta`. The pieces join back into the draft exactly.
 */
export function draftPieces(text: string, mentions: readonly ChatMention[]): MentionPiece[] {
  const ordered = mentionsIn(text, mentions).toSorted((a, b) => b.label.length - a.label.length);
  const pieces: MentionPiece[] = [];
  let last = 0;
  let index = text.indexOf('@');
  while (index !== -1) {
    const at = index;
    const found = ordered.find((mention) => {
      const token = `@${mention.label}`;
      return text.startsWith(token, at) && standsAlone(text, at, token);
    });
    if (!found) {
      index = text.indexOf('@', at + 1);
      continue;
    }
    if (at > last) {
      pieces.push({ type: 'text', text: text.slice(last, at) });
    }
    const token = `@${found.label}`;
    pieces.push({ type: 'mention', text: token, mention: found });
    last = at + token.length;
    index = text.indexOf('@', last);
  }
  if (last < text.length) {
    pieces.push({ type: 'text', text: text.slice(last) });
  }
  return pieces;
}

/**
 * What is sent: every mention still in the draft becomes its link.
 *
 * @example
 * serializeMentions('Resume a @Marta Gómez', picked); // 'Resume a [@Marta Gómez](record://patient/pat_1)'
 */
export function serializeMentions(
  text: string,
  mentions: readonly ChatMention[],
  scheme = MENTION_SCHEME
): string {
  return draftPieces(text, mentions)
    .map((piece) => (piece.type === 'mention' ? mentionLink(piece.mention, scheme) : piece.text))
    .join('');
}

/** A sent question split into its words and the mentions it carries, each with the record it names. */
export function messagePieces(text: string, scheme = MENTION_SCHEME): MentionPiece[] {
  const pieces: MentionPiece[] = [];
  let last = 0;
  for (const match of text.matchAll(mentionLinkPattern(scheme))) {
    const [whole] = match;
    const { label = '', kind = '', id = '' } = match.groups ?? {};
    if (match.index > last) {
      pieces.push({ type: 'text', text: text.slice(last, match.index) });
    }
    let decoded = id;
    try {
      decoded = decodeURIComponent(id);
    } catch {
      // An id the client did not encode reads as written.
    }
    const name = label.replaceAll(ESCAPED, '$<character>');
    pieces.push({ type: 'mention', text: `@${name}`, mention: { id: decoded, kind, label: name } });
    last = match.index + whole.length;
  }
  if (last < text.length) {
    pieces.push({ type: 'text', text: text.slice(last) });
  }
  return pieces;
}

/**
 * The text a model or a transcript reads for a sent question: each mention as its `@label`, without its address.
 *
 * @example
 * plainMentions('Resume a [@Marta Gómez](record://patient/pat_1)'); // 'Resume a @Marta Gómez'
 */
export function plainMentions(text: string, scheme = MENTION_SCHEME): string {
  return messagePieces(text, scheme)
    .map((piece) => piece.text)
    .join('');
}
