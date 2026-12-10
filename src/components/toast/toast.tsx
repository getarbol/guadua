import { useEffect, useSyncExternalStore } from 'react';

import { Icon } from '../icon/icon';

/** Long enough to read a few words once, short enough not to stay over what comes next. */
const SHOWN_MS = 4000;

type Said = { id: number; text: string };

let said: Said | null = null;
let count = 0;
const listeners = new Set<() => void>();

function tell() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Says that something was done, at the foot of the screen, for a few seconds: for a change whose dialog closed when it
 * was saved, so the person is not left to compare the page with what they remember. One at a time; a new one replaces
 * the last. A form that stays open says it beside its button instead (`form.SavedNote`), and a failure is read where
 * it was asked, never here.
 */
export function say(text: string) {
  count += 1;
  said = { id: count, text };
  tell();
}

/** Where `say` is read. Mounted once, at the root of the app. */
export function Toaster() {
  const current = useSyncExternalStore(
    subscribe,
    () => said,
    () => null
  );
  useEffect(() => {
    if (!current) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (said === current) {
        said = null;
        tell();
      }
    }, SHOWN_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [current]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 max-lg:bottom-24 print:hidden"
    >
      {current && (
        <span
          key={current.id}
          className="bg-ink motion-safe:animate-form-problem inline-flex min-h-11 max-w-full items-center gap-2 rounded-full px-5 py-2 text-[15px] text-white shadow-[0_14px_34px_-12px_rgb(18_18_16/0.55)]"
        >
          <Icon name="check" />
          <span className="min-w-0 truncate">{current.text}</span>
        </span>
      )}
    </div>
  );
}
