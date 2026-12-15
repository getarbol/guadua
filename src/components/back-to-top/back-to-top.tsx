import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

import { Icon } from '../icon/icon';

/** How far the page must scroll, in screens, before the way back shows: a long list, not a long page. */
const SCREENS = 1.5;

/** The height the sticky bands above a list take (the toolbar, 68 px), so the list's start lands below them. */
const BANDS = 68;

/**
 * The way back to the start of a long list, as in a document: a round button at the window's lower right that shows
 * once the page has scrolled `screens` screens down and leaves when it is back. Pressed, it takes the page to the start
 * of `target` (or to the top), gliding unless the person asked for less motion, and puts the focus there so the
 * keyboard starts again where the eye does. It is opt-in: render it beside a list that grows as it scrolls.
 *
 * @example
 * <BackToTop target={listRef} />
 */
export function BackToTop({
  target,
  screens = SCREENS,
  label = 'Volver arriba',
}: {
  /** Where «back» goes: the list's start. Absent, the top of the page. */
  target?: RefObject<HTMLElement | null>;
  /** How many screens down before it shows. 1.5 by default. */
  screens?: number;
  /** Its name for a screen reader and its tip. Spanish by default. */
  label?: string;
}) {
  const shown = useScrolledScreens(screens);
  function goBack() {
    const element = target?.current ?? null;
    const top = element ? Math.max(0, element.getBoundingClientRect().top + window.scrollY - BANDS) : 0;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
    if (element) {
      if (!element.hasAttribute('tabindex')) {
        element.setAttribute('tabindex', '-1');
      }
      element.focus({ preventScroll: true });
    }
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      onClick={goBack}
      className={`bg-ink focus-visible:outline-ink shadow-lift fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+20px)] z-20 grid size-11 place-items-center rounded-full text-white transition-[opacity,translate] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 lg:right-8 lg:bottom-8 print:hidden ${
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <Icon name="arrow-up" size={18} />
    </button>
  );
}

/** True once the window has scrolled `screens` screens down. */
function useScrolledScreens(screens: number): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    function check() {
      setPast(window.scrollY > window.innerHeight * screens);
    }
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check, { passive: true });
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [screens]);
  return past;
}
