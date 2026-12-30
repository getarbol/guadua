import { keepHere, readHere } from '../browser-keeps';
import type { ChatMention } from '../types';

/** A question half written: its words, and the records its mentions name. */
export interface Draft {
  text: string;
  mentions: readonly ChatMention[];
}

const NOTHING: Draft = { text: '', mentions: [] };

const isMention = (value: unknown): value is ChatMention =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  'kind' in value &&
  'label' in value &&
  [value.id, value.kind, value.label].every((part) => typeof part === 'string');

/** The question left in the field, kept for this visit alone: a reload brings it back, a closed tab forgets it. */
export function readDraft(key: string | undefined): Draft {
  const kept = key === undefined ? null : readHere('sessionStorage', key);
  if (kept === null) {
    return NOTHING;
  }
  try {
    const draft: unknown = JSON.parse(kept);
    return typeof draft === 'object' &&
      draft !== null &&
      'text' in draft &&
      typeof draft.text === 'string' &&
      'mentions' in draft &&
      Array.isArray(draft.mentions)
      ? { text: draft.text, mentions: draft.mentions.filter(isMention) }
      : NOTHING;
  } catch {
    return NOTHING;
  }
}

export function keepDraft(key: string | undefined, { text, mentions }: Draft) {
  if (key === undefined) {
    return;
  }
  // A face is drawn from what the product holds now: only the record is kept.
  const named = mentions.map(({ id, kind, label }) => ({ id, kind, label }));
  keepHere('sessionStorage', key, text ? JSON.stringify({ text, mentions: named }) : null);
}
