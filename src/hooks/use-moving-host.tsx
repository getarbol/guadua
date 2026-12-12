import { useLayoutEffect, useRef, useState } from 'react';

/**
 * A node that keeps what React renders into it (through `createPortal`) while it moves between places, even into
 * another window: a conversation goes on in a floating window ({@link useFloatingWindow}) and comes back without
 * starting over, its scroll and its half-written message intact. React listens on a portal's own node, so its events
 * work wherever the node is. Show it with {@link HostSlot}.
 *
 * @example
 * const host = useMovingHost('h-full');
 * return (
 *   <>
 *     {createPortal(<Conversation />, host)}
 *     {floating ? createPortal(<HostSlot host={host} />, floating.document.body) : <HostSlot host={host} />}
 *   </>
 * );
 */
export function useMovingHost(className: string): HTMLDivElement {
  const [host] = useState(() => {
    const node = document.createElement('div');
    node.className = className;
    return node;
  });
  return host;
}

/** Where a {@link useMovingHost} node is shown now: it moves here when this mounts, and leaves when this goes. */
export function HostSlot({ host, className }: { host: HTMLDivElement; className?: string }) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const place = slot.current;
    place?.replaceChildren(host);
    return () => {
      if (host.parentNode === place) {
        host.remove();
      }
    };
  }, [host]);
  return <div ref={slot} className={className} />;
}
