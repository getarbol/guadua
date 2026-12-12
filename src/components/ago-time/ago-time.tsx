import { useSyncExternalStore } from 'react';

import { fullTime } from '../../format/dates';
import type { Instant } from '../../format/dates';
import { agoText } from '../../format/relative';
import type { FormatOptions } from '../../format/zone';

/** How often the shared clock ticks, and how old it may be before a new reader takes a fresh time. */
const TICK_MS = 30_000;

/** One clock for every time on the page, ticking each half minute, so «hace 2 min» becomes «hace 3 min» by itself. */
const listeners = new Set<() => void>();
let now = Date.now();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    for (const each of listeners) {
      each();
    }
  }, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/**
 * The shared clock's time. A reader that arrives long after the last tick (the first one on a page, or one after the
 * clock stopped for want of readers) refreshes it, so it never starts out of date; between ticks it stays one value.
 */
function snapshot() {
  if (Date.now() - now >= TICK_MS) {
    now = Date.now();
  }
  return now;
}

/**
 * How long ago something happened, kept current: «ahora», «hace 5 min», «ayer», «28 de nov» ({@link agoText}), in a
 * `<time>` whose `title` holds the exact moment. Every `AgoTime` on the page shares one clock that ticks each half
 * minute, so a list of a hundred messages runs one timer, not a hundred.
 *
 * @example
 * <AgoTime at={message.sentAt} label={(time) => `Enviado: ${time}`} className="text-faint text-[13px]" />
 */
export function AgoTime({
  at,
  label,
  className,
  locale,
  timeZone,
}: {
  /** When it happened. */
  at: Instant;
  /** The tip, given the exact moment («Enviado: …»). Default: the exact moment alone. */
  label?: ((time: string) => string) | undefined;
  className?: string | undefined;
} & FormatOptions) {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot);
  const options = { locale, timeZone };
  const exact = fullTime(at, options);
  return (
    <time dateTime={new Date(at).toISOString()} title={label ? label(exact) : exact} className={className}>
      {agoText(at, { ...options, now: current })}
    </time>
  );
}
