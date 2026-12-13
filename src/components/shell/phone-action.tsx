import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * The place in the phone's bar where a page puts its main action. `AppShell` makes it and provides it; a page reaches it
 * through {@link PhoneAction} (or `PageHeading`'s `phoneAction`). `null` outside a shell, or before the bar is drawn.
 */
export const PhoneActionSlotContext = createContext<HTMLElement | null>(null);

/**
 * Puts a page's main action at the right of the phone's bar, where the shell keeps room for it. The action is drawn
 * by a portal, so it keeps the page's own context (its router, its form, its dialog state) and its clicks bubble
 * through the page; it leaves the bar when the page leaves. Outside an `AppShell` it draws nothing. On a computer the
 * bar is hidden and `PageHeading`'s `action` says the same, so give the phone a short form of it (an icon, «Nuevo»).
 *
 * Why a slot and not a prop of the shell: the action belongs to the page that is shown, deep under the shell, and the
 * page knows it only once it has loaded.
 *
 * @example
 * <PhoneAction>
 *   <Button className={button({ tone: 'ink', size: 'sm' })} onClick={openNew}>
 *     <Icon name="plus" />
 *     Nuevo
 *   </Button>
 * </PhoneAction>
 */
export function PhoneAction({
  children,
}: {
  /** The action, small (`button({ size: 'sm' })`) or an icon button. */
  children: ReactNode;
}) {
  const slot = useContext(PhoneActionSlotContext);
  if (!slot) {
    return null;
  }
  return createPortal(children, slot);
}
