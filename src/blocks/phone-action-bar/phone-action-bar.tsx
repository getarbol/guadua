import { useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';

import { joinClasses } from '../../components/parts';

/**
 * The bar fixed at the foot of a phone's screen: white that fades in over 22 px above it, so a list scrolling under it
 * thins out instead of being cut, and room for the phone's home indicator (`safe-area-inset-bottom`). Hidden on a
 * computer and in print.
 */
const BAR =
  'fixed inset-x-0 bottom-0 z-20 flex flex-col gap-2.5 bg-[linear-gradient(to_bottom,transparent,white_22px)] px-4 pt-6 pb-[calc(16px+env(safe-area-inset-bottom))] lg:hidden print:hidden';

/**
 * A page's main action at the foot of a phone's screen, where a thumb reaches it: «Empezar consulta», a search with
 * «Nueva consulta» under it. One `ink` button, `size: 'lg'` and `wide`, with `shadow-float`; at most a field above it.
 * Hidden on a computer, where `PageHeading` holds the action.
 *
 * It keeps its own height of room at the end of the page (measured, so one row or two), so the last row of a list is
 * never under it and no page has to guess its padding.
 *
 * @example
 * <PhoneActionBar>
 *   <Link to="/consultations/new" className={`${button({ tone: 'ink', size: 'lg', wide: true })} shadow-float`}>
 *     <Icon name="plus" />
 *     Nueva consulta
 *   </Link>
 * </PhoneActionBar>
 */
export function PhoneActionBar({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const bar = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const element = bar.current;
    if (!element || typeof ResizeObserver === 'undefined') {
      return;
    }
    const measure = () => {
      setHeight(element.offsetHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* The room the bar takes, in the page's flow: the bar itself floats over it. */}
      <div aria-hidden className="lg:hidden print:hidden" style={{ height }} />
      <div {...props} ref={bar} className={joinClasses(BAR, className)}>
        {children}
      </div>
    </>
  );
}
