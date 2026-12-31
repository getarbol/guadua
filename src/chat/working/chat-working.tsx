import { createContext, useContext } from 'react';

import { Skeleton, SkeletonRows } from '../../components/skeleton/skeleton';
import { Orbit, WorkingIndicator } from '../../components/working-indicator/working-indicator';
import { useChatSettings } from '../chat-context';

/** When the answer being written started, so each working line says how long the assistant has been at it. */
export const ChatClock = createContext<number | null>(null);

/** Where the assistant's face sits while it works: its three dots turning, in the face's place. */
export function ChatWorkingFace() {
  return (
    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center sm:size-7">
      <Orbit className="size-[18px]" />
    </span>
  );
}

/**
 * What the assistant is doing now and for how long: «Buscando en internet · 12 s». It counts from the answer's start
 * (`ChatClock`, which `ChatThread` sets), or from `since`.
 *
 * @example
 * <ChatWorking label="Buscando en internet" since={startedAt} />
 */
export function ChatWorking({
  label,
  since,
}: {
  /** What it is doing. Default «Razonando». */
  label?: string | undefined;
  /** When it started, in milliseconds. Default the answer's start. */
  since?: number | null | undefined;
}) {
  const clock = useContext(ChatClock);
  const { labels, locale } = useChatSettings();
  return <WorkingIndicator label={label ?? labels.thinking} since={since ?? clock} locale={locale} />;
}

/** Three dots that rise in turn: the assistant is still writing, below what is in view. */
export function WritingDots() {
  return (
    <span className="flex items-center gap-[3px]" aria-hidden="true">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="bg-ink-2 size-[5px] rounded-full motion-safe:animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

/**
 * The shape of a conversation while it loads: two questions at the right, each with an answer of three lines.
 *
 * @example
 * {loading && <ChatSkeleton />}
 */
export function ChatSkeleton() {
  const { labels } = useChatSettings();
  return (
    <div role="status" aria-label={labels.loadingConversation} className="space-y-8 pt-10">
      {[0, 1].map((turn) => (
        <div key={turn} className="space-y-6">
          <div className="flex justify-end">
            <Skeleton width={turn === 0 ? '52%' : '36%'} height={40} className="rounded-[20px]" />
          </div>
          <div className="flex gap-3">
            <Skeleton circle width={28} height={28} className="shrink-0" />
            <div className="flex-1 space-y-2.5 pt-1">
              <Skeleton width="92%" height={14} />
              <Skeleton width="84%" height={14} />
              <Skeleton width="58%" height={14} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const HISTORY_WIDTHS = ['78%', '62%', '86%', '54%', '70%'];

/**
 * The history of conversations while it loads: one line per row, each its own length.
 *
 * @example
 * {loading && <ChatHistorySkeleton />}
 */
export function ChatHistorySkeleton() {
  const { labels } = useChatSettings();
  return (
    <ul role="status" aria-label={labels.loadingHistory} className="space-y-1 px-2.5 pt-1">
      <SkeletonRows as="li" rows={HISTORY_WIDTHS.length} widths={(row) => [HISTORY_WIDTHS[row] ?? '60%']} />
    </ul>
  );
}
