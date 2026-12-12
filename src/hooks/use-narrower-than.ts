import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Whether an element is narrower than `limit` pixels, followed as it resizes. For a piece whose layout depends on the
 * room its own container gives it (a panel beside the page, a card in a column), not on the viewport: for the
 * viewport use {@link useNarrowScreen} or {@link useWideScreen}.
 *
 * @example
 * const panel = useRef<HTMLDivElement>(null);
 * const stacked = useNarrowerThan(panel, 560);
 * return <div ref={panel} className={stacked ? 'grid' : 'flex'}>…</div>;
 */
export function useNarrowerThan(ref: RefObject<HTMLElement | null>, limit: number): boolean {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setNarrow(entry.contentRect.width < limit);
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref, limit]);
  return narrow;
}
