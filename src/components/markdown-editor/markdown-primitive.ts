import { createChange, definePrimitive } from '@ui-sdk/core';
import type { ChangeDetails } from '@ui-sdk/core';

/**
 * A text written in Markdown, as ui-sdk knows it: what the editor holds is one Markdown string, the same text an
 * application stores and a model reads. The editor that draws it (Tiptap, loaded later) is only a view of this value.
 *
 * The `agent` key is what makes the editor usable by an agent through ui-sdk's bridge: the page's snapshot lists it by
 * its name with its Markdown as `value`, and a step can replace it, add to it or empty it. Every change, the person's or
 * the agent's, goes through `createChange`, so the application's `onValueChange` hears it and can refuse it like any
 * other.
 */

/** Why the text changed: typed or replaced, added to, or emptied. */
export type MarkdownChangeReason = 'input' | 'append' | 'clear';

export type MarkdownOptions = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, details: ChangeDetails<MarkdownChangeReason>) => void;
  /** The most characters the Markdown may have, as the application stores it. */
  maxLength?: number;
};

export const markdownPrimitive = definePrimitive({
  name: 'markdown-editor',
  options: { value: 'string', defaultValue: 'string', onValueChange: 'callback', maxLength: 'number' },
  controlled: ['value'],
  state: (options: MarkdownOptions) => ({ value: options.value ?? options.defaultValue ?? '' }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context);

    /** Refuses what is not text or does not fit, with a message an agent can act on. */
    const checked = (markdown: unknown): string => {
      if (typeof markdown !== 'string') {
        throw new TypeError('The value is Markdown text: pass one string.');
      }
      const { maxLength } = context.options();
      if (maxLength !== undefined && markdown.length > maxLength) {
        throw new RangeError(
          `The text has ${markdown.length} characters; this field takes up to ${maxLength}.`
        );
      }
      return markdown;
    };

    return {
      /** Replaces the whole text with this Markdown. */
      setValue: (markdown: string, event?: Event) =>
        change('value', checked(markdown), { reason: 'input', event }),
      /** Adds this Markdown at the end, as a paragraph or block of its own. */
      append: (markdown: string) => {
        const current = context.store.get().value.trimEnd();
        const next = current ? `${current}\n\n${markdown}` : markdown;
        return change('value', checked(next), { reason: 'append' });
      },
      /** Empties the text. */
      clear: () => change('value', '', { reason: 'clear' }),
    };
  },
  slots: (slot) => ({
    // A group, named by the field's label: the snapshot shows it under that name.
    root: slot({ role: 'group' }),
  }),
  agent: { actions: ['setValue', 'append', 'clear'] },
});
