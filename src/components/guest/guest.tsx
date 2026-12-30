import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

import { Toaster } from '../toast/toast';
import { GroundContext } from './ground';

/**
 * A piece of Guadua inside a product drawn with another library, such as the assistant's chat. What is inside wears
 * Guadua's look, faces and colours, and nothing outside changes: `@arbol-ai/guadua/guest.css` is the whole look, already
 * built, with every rule kept to this element. A product drawn with Guadua imports `theme.css` and needs none of this.
 *
 * Import the stylesheet beside the piece, so it loads with it. It takes no room of its own: lay it out as if its
 * children stood in its place. It brings its own toasts, which the page around it does not know how to say. What the
 * page puts inside goes in a `Host`.
 *
 * @example
 * import '@arbol-ai/guadua/guest.css';
 *
 * <Guest dark={scheme === 'dark'} hostClassName="font-sans text-foreground">
 *   <AssistantProvider assistant={arbi} person={person}>
 *     <AssistantPage lead={<Host><MenuButton /></Host>} … />
 *   </AssistantProvider>
 * </Guest>
 */
export function Guest({
  dark = false,
  hostClassName,
  children,
}: {
  /** The page around it is dark now. Default false. */
  dark?: boolean;
  /** The page's own classes for its face and its colour, which a `Host` would otherwise take from the guest. */
  hostClassName?: string | undefined;
  children: ReactNode;
}) {
  const [ground, setGround] = useState<HTMLElement | null>(null);
  return (
    <div
      ref={setGround}
      data-guadua-guest=""
      data-theme={dark ? 'dark' : 'light'}
      style={{ display: 'contents' }}
    >
      <GroundContext value={ground}>
        <HostClassContext value={hostClassName}>{children}</HostClassContext>
      </GroundContext>
      <Toaster />
    </div>
  );
}

const HostClassContext = createContext<string | undefined>(undefined);

/**
 * A piece of the page around a `Guest`, inside it: the button of the product's menu in the assistant's bar, the preview of
 * a record in an answer. Guadua's styles leave it out, so it looks as it does in the rest of the page. It takes no room of
 * its own, and can go inside a sentence.
 *
 * @example
 * <Host><RecordPreview record={record} /></Host>
 */
export function Host({ children }: { children: ReactNode }) {
  return (
    <span data-guadua-host="" className={useContext(HostClassContext)} style={{ display: 'contents' }}>
      {children}
    </span>
  );
}
