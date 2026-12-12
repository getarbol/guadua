import { useCallback, useEffect, useRef } from 'react';

import { Skeleton } from '../skeleton/skeleton';

/**
 * The end of what a long list has drawn: when it comes into view (160 px before, so the next page is usually there
 * before the eye), `onReach` asks for more, so a list of 500 costs one page. It shows a placeholder row and, when
 * `total` is known, how many are shown of how many. Render it after the last row only while more remain.
 *
 * @example
 * {shown < total && <MoreRows shown={shown} total={total} onReach={showMore} />}
 */
export function MoreRows({
  shown,
  total,
  onReach,
  labels,
}: {
  /** The rows drawn. */
  shown: number;
  /** The rows there are, when known. */
  total?: number;
  /** Asks for the next page. Called again each time `shown` grows while the sentinel is still in view. */
  onReach: () => void;
  /** The count's words. Default Spanish (Colombia): «20 de 140». */
  labels?: { shownOf?: (shown: number, total: number) => string };
}) {
  const reach = useRef(onReach);
  useEffect(() => {
    reach.current = onReach;
  });
  // A new sentinel for every page drawn (`key={shown}`): observing it again asks once more when it is still in view.
  const observe = useCallback((element: HTMLDivElement | null) => {
    if (!element) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reach.current();
        }
      },
      { rootMargin: '160px' }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  const shownOf =
    labels?.shownOf ??
    ((count: number, all: number) => `${count.toLocaleString('es-CO')} de ${all.toLocaleString('es-CO')}`);
  return (
    <div key={shown} ref={observe} className="px-2.5 py-2">
      <Skeleton width="64%" height={12} />
      {total !== undefined && <p className="text-faint mt-2 text-[12px]">{shownOf(shown, total)}</p>}
    </div>
  );
}
