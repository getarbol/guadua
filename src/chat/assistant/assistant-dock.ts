import { useSyncExternalStore } from 'react';

import { keepHere, readHere } from '../browser-keeps';
import type { AssistantRequest } from './assistant-chat';

/** The assistant's docked panel, as the person left it. */
export interface AssistantDockState {
  open: boolean;
  /** The conversation it shows; none is the start of a new one. */
  conversationId: string | undefined;
  /** The width the person gave it, in pixels, where the product's panel takes one. */
  width: number | undefined;
  /**
   * What opened it in this visit, for the chat inside (`request`): only then does it take the keyboard from the page.
   * A panel a reload brought back asks nothing.
   */
  request: AssistantRequest | null;
}

/** The panel this browser remembers, or a closed one for anything missing or malformed. */
function readDock(key: string): AssistantDockState {
  let kept: unknown = null;
  try {
    kept = JSON.parse(readHere('localStorage', key) ?? 'null');
  } catch {
    // What another version kept: it starts closed.
  }
  const { open, conversationId, width }: Partial<Record<string, unknown>> =
    typeof kept === 'object' && kept !== null ? { ...kept } : {};
  return {
    open: open === true,
    conversationId: typeof conversationId === 'string' && conversationId ? conversationId : undefined,
    width: typeof width === 'number' && width > 0 ? width : undefined,
    request: null,
  };
}

const NOWHERE: AssistantDockState = {
  open: false,
  conversationId: undefined,
  width: undefined,
  request: null,
};

/**
 * The assistant's docked panel, shared by the button that opens it, the pages that ask something of it and the panel
 * itself, with no provider around them. It is remembered in this browser under `key`, so a reload or tomorrow's visit
 * brings it back as it was: a conversation's id and two preferences, never a word. Declared once; it brings none of the
 * chat with it, so the product's frame can read it before the chat loads.
 *
 * @example
 * export const dock = createAssistantDock('clinic.arbi.panel');
 * // The page's button
 * <Button onClick={() => dock.open()}>Preguntar a Arbi</Button>
 * // The frame
 * const { open, conversationId, request } = dock.use();
 * <Panel open={open}>
 *   <AssistantPanel conversationId={conversationId} onOpen={dock.show} request={request} onClose={dock.close} … />
 * </Panel>
 */
export function createAssistantDock(key: string) {
  let state: AssistantDockState | undefined;
  const listeners = new Set<() => void>();
  const read = () => {
    state ??= readDock(key);
    return state;
  };
  const change = (next: Partial<AssistantDockState>) => {
    const { request, ...kept } = { ...read(), ...next };
    state = { ...kept, request };
    keepHere('localStorage', key, JSON.stringify(kept));
    for (const listener of listeners) {
      listener();
    }
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const open = (request: AssistantRequest = {}) => {
    change({ open: true, request });
  };
  const close = () => {
    change({ open: false, request: null });
  };
  return {
    /** The panel as it is now, for the component that reads it, which follows it. */
    use: () => useSyncExternalStore(subscribe, read, () => NOWHERE),
    /** The panel as it is now, for what is read once. */
    read,
    /** Opens it and gives it the keyboard, with what it is asked, if anything. */
    open,
    close,
    toggle: () => {
      if (read().open) {
        close();
        return;
      }
      open();
    },
    /** Shows a conversation in it, open or not; without its id, the start of a new one. */
    show: (conversationId?: string) => {
      change({ conversationId });
    },
    /** Remembers the width the person gave it. */
    resize: (width: number) => {
      change({ width: Math.round(width) });
    },
  };
}

/** What `createAssistantDock` answers. */
export type AssistantDock = ReturnType<typeof createAssistantDock>;
