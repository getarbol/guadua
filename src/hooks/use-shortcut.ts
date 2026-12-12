/**
 * ui-sdk's keyboard shortcuts, re-exported so a product and Guadua share one copy of ui-sdk and one registry of keys:
 * `useShortcut('mod+/', handler, { when })` runs a handler while its screen is mounted, `useShortcutHint` gives the
 * keys a control shows beside its words, and `formatShortcut` writes them as the person's keyboard reads them.
 *
 * @example
 * useShortcut('mod+shift+o', (event) => { event.preventDefault(); startNew(); });
 */
export { formatShortcut, useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
export type { ShortcutKeys, UseShortcutOptions } from '@ui-sdk/react/shortcuts';
