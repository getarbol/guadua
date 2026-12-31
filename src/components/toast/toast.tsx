import { useEffect, useState, useSyncExternalStore } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';

/** Long enough to read a few words once, short enough not to stay over what comes next. */
const SHOWN_MS = 4000;

/** A toast with a way back stays longer: the person has to read it, decide and reach the button. */
const SHOWN_WITH_ACTION_MS = 8000;

/** The one thing a toast may offer to do: almost always the way back («Deshacer»). */
export interface ToastAction {
  /** The button's word, short: «Deshacer». */
  label: string;
  /** What it does. The toast closes after it. */
  onClick: () => void;
}

/** How a toast is said. Every field is optional, so `say(text)` stays as it was. */
export interface SayOptions {
  /** A button beside the words, for undoing what was just done. With it the toast shows its time running out. */
  action?: ToastAction;
  /** How long it stays, in milliseconds. Default 4 s, or 8 s with an action. */
  duration?: number;
  /** What a screen reader hears on the button that closes a toast with an action. Default «Cerrar aviso». */
  closeLabel?: string;
}

type Said = { id: number; text: string; action?: ToastAction; duration: number; closeLabel: string };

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
 *
 * With `action` it offers the way back of what was just done (an archive, a deletion that can be restored) and shows
 * its time running out. It answers a function that takes it away early.
 *
 * @example
 * say('Paciente registrado');
 * say('Conversación archivada', { action: { label: 'Deshacer', onClick: restore } });
 */
export function say(text: string, options: SayOptions = {}): () => void {
  count += 1;
  const { action } = options;
  const current: Said = {
    id: count,
    text,
    duration: options.duration ?? (action ? SHOWN_WITH_ACTION_MS : SHOWN_MS),
    closeLabel: options.closeLabel ?? 'Cerrar aviso',
    ...(action ? { action } : {}),
  };
  said = current;
  tell();
  return () => {
    dismiss(current);
  };
}

function dismiss(which: Said) {
  if (said === which) {
    said = null;
    tell();
  }
}

/** The places mounted where a toast can be read, the first of which says them. */
const places: object[] = [];

/** Whether this place says the toasts: a page and a guest of Guadua's in it, or two guests, never say one twice. */
function useSpeaks() {
  const [place] = useState(() => ({}));
  useEffect(() => {
    places.push(place);
    tell();
    return () => {
      places.splice(places.indexOf(place), 1);
      tell();
    };
  }, [place]);
  return useSyncExternalStore(
    subscribe,
    () => places[0] === place,
    () => false
  );
}

/** Where `say` is read. Mounted at the root of the app; a `Guest` brings its own. */
export function Toaster() {
  const speaks = useSpeaks();
  const last = useSyncExternalStore(
    subscribe,
    () => said,
    () => null
  );
  const current = speaks ? last : null;
  useEffect(() => {
    if (!current) {
      return;
    }
    const timer = window.setTimeout(() => {
      dismiss(current);
    }, current.duration);
    return () => {
      window.clearTimeout(timer);
    };
  }, [current]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 max-lg:bottom-24 print:hidden"
    >
      {current && !current.action && (
        <span
          key={current.id}
          className="on-shell bg-block motion-safe:animate-form-problem inline-flex min-h-11 max-w-full items-center gap-2 rounded-full px-5 py-2 text-[15px] text-white shadow-[0_14px_34px_-12px_rgb(18_18_16/0.55)]"
        >
          <Icon name="check" />
          <span className="min-w-0 truncate">{current.text}</span>
        </span>
      )}
      {current?.action && <ActionToast key={current.id} said={current} action={current.action} />}
    </div>
  );
}

/** A toast with a way back: its words, the action in white and underlined, a close button and a thin line of the time left. */
function ActionToast({ said: current, action }: { said: Said; action: ToastAction }) {
  return (
    <span className="on-shell bg-block motion-safe:animate-form-problem pointer-events-auto relative inline-flex h-12 max-w-full items-center gap-1 overflow-hidden rounded-full pr-1.5 pl-5 text-[15px] text-white shadow-[0_14px_34px_-12px_rgb(18_18_16/0.55)]">
      <span className="min-w-0 truncate pr-3">{current.text}</span>
      <Button
        className="h-9 shrink-0 rounded-full px-3.5 font-medium whitespace-nowrap text-white underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:bg-white/10"
        onClick={() => {
          action.onClick();
          dismiss(current);
        }}
      >
        {action.label}
      </Button>
      <Button
        className="grid size-9 shrink-0 place-items-center rounded-full text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        aria-label={current.closeLabel}
        onClick={() => {
          dismiss(current);
        }}
      >
        <Icon name="x" size={18} />
      </Button>
      <i
        aria-hidden="true"
        className="bg-bloom motion-safe:animate-toast-time absolute inset-x-5 bottom-0 h-0.5 origin-left rounded-full"
        style={{ animationDuration: `${current.duration}ms` }}
      />
    </span>
  );
}
