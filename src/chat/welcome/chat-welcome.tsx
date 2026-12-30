import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { chip } from '../../components/recipes';
import { ChatFace } from '../chat-context';
import type { ChatSuggestion } from '../types';

/**
 * Before the first question: who the assistant is, what it reads, and what to ask it. `page` is the assistant's own
 * page, large and centered; `centered` stands it in the middle of a column (beside a consultation) with the questions
 * one under the other. In a floating window (`.in-window`) only the questions show: it is a phone's height.
 *
 * A suggestion without a `question` puts the cursor in the field instead of asking (`onWrite`).
 *
 * @example
 * <ChatWelcome title="Hola, Ana" text="Pregúntame por tus pacientes." suggestions={suggestions} onAsk={ask} page />
 */
export function ChatWelcome({
  title,
  text,
  suggestions,
  more,
  onAsk,
  onWrite,
  ready = true,
  page = false,
  centered = page,
}: {
  /** The greeting. */
  title: string;
  /** What the assistant reads and does, or how the day goes, in a sentence. */
  text?: ReactNode;
  /** What to ask it first. */
  suggestions: readonly ChatSuggestion[];
  /** What the product says first, under the suggestions, such as what waits for the person. */
  more?: ReactNode;
  /** Asks a suggestion's question. */
  onAsk: (question: string) => void;
  /** Puts the cursor in the field, for a suggestion that is only a start. */
  onWrite?: (() => void) | undefined;
  /** The assistant can take a question. Default true. */
  ready?: boolean;
  /** The assistant's own page: larger, centered. Default false. */
  page?: boolean;
  /** Centered in its column. Default `page`. */
  centered?: boolean;
}) {
  const stacked = centered && !page;
  const choose = (suggestion: ChatSuggestion) => {
    if (suggestion.question === undefined) {
      onWrite?.();
      return;
    }
    onAsk(suggestion.question);
  };
  return (
    <div className={centered ? 'flex flex-col items-center py-10 text-center' : 'pt-4 pb-8'}>
      <ChatFace alive className={`${page ? 'size-16' : 'size-12'} in-[.in-window]:hidden`} />
      <p
        className={`title-serif mt-5 leading-[1.15] tracking-[-0.02em] text-balance in-[.in-window]:hidden ${page ? 'text-[36px] lg:text-[44px]' : 'text-[28px]'}`}
      >
        {title}
      </p>
      {text && (
        <p
          className={`text-ink-2 mt-3 leading-[1.55] text-balance in-[.in-window]:hidden ${page ? 'max-w-[520px] text-[16px]' : 'max-w-[340px] text-[15px]'}`}
        >
          {text}
        </p>
      )}
      <div
        className={`mt-7 flex gap-2 in-[.in-window]:mt-0 ${stacked ? 'flex-col items-center' : 'flex-wrap'} ${page ? 'min-h-10 justify-center' : ''}`}
      >
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion.label}
            className={`${chip} motion-safe:animate-field-note gap-2`}
            disabled={!ready && suggestion.question !== undefined}
            onClick={() => {
              choose(suggestion);
            }}
          >
            {suggestion.icon && <Icon name={suggestion.icon} className="text-muted" />}
            {suggestion.label}
          </Button>
        ))}
      </div>
      {more && <div className="mt-8 w-full max-w-[640px] text-start in-[.in-window]:hidden">{more}</div>}
    </div>
  );
}
