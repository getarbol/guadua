import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/**
 * True once `ref` has scrolled out from under the sticky header band (~64 px).
 * Used to tighten chrome after the person leaves the page heading.
 */
export function useScrolledPast(ref: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setPast(entry !== undefined && !entry.isIntersecting);
      },
      {
        rootMargin: '-64px 0px 0px 0px',
      }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
  return past;
}
