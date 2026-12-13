import { createContext } from 'react';

/** The side panel opened on every answer at once (the conversation's header), not on one. */
export const ALL_ANSWERS = '*';

/**
 * Where a chat's side panel lives when a page lays it out (`ChatLayout`): which answer it shows, and the element it is
 * drawn into, beside the conversation instead of inside it. Without it, `ChatThread` keeps its own panel.
 */
export interface ChatSide {
  /** The answer whose sources and steps show, `ALL_ANSWERS`, or null when closed. */
  panelFor: string | null;
  setPanelFor: (id: string | null) => void;
  /** The element the panel is drawn into. */
  slot: HTMLElement | null;
}

/** The page's side panel, set by `ChatLayout`. */
export const ChatSideContext = createContext<ChatSide | null>(null);
