import { useState } from 'react';
import type { ReactNode } from 'react';

import { Toaster } from '../toast/toast';
import { GroundContext } from './ground';

/**
 * A piece of Guadua inside a product drawn with another library, such as the assistant's chat. What is inside wears
 * Guadua's look, faces and colours, and nothing outside changes: `@arbol-ai/guadua/guest.css` is the whole look, already
 * built, with every rule kept to this element. A product drawn with Guadua imports `theme.css` and needs none of this.
 *
 * Import the stylesheet beside the piece, so it loads with it. It takes no room of its own: lay it out as if its
 * children stood in its place. It brings its own toasts, which the page around it does not know how to say.
 *
 * @example
 * import '@arbol-ai/guadua/guest.css';
 *
 * <Guest dark={scheme === 'dark'}>
 *   <AssistantProvider assistant={arbi} person={person}>
 *     <AssistantPage … />
 *   </AssistantProvider>
 * </Guest>
 */
export function Guest({
  dark = false,
  children,
}: {
  /** The page around it is dark now. Default false. */
  dark?: boolean;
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
      <GroundContext value={ground}>{children}</GroundContext>
      <Toaster />
    </div>
  );
}
