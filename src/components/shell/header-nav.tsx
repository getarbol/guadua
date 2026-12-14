import { Fragment, useLayoutEffect, useRef, useState } from 'react';

import { hitBridge } from '../recipes';
import { Explain } from '../tip/hint';
import { plainLink } from './nav-link';
import type { RenderLink } from './nav-link';

/** One place of a header: where it goes, its word, and whether the person is there. */
export interface HeaderNavItem {
  href: string;
  label: string;
  current?: boolean;
  /** What the place holds, said on a pause over its word: the first time a person looks, before they open it. */
  hint?: string;
}

type Spot = { left: number; width: number };

/**
 * The places of a product drawn in its own header (`AppShell`'s `header`), in a row beside the mark: plain words at
 * 15 px, the one you are on in ink on a paper pill with the gold dot under it. The pill slides to the place a person
 * opens, so moving between places reads as one surface rather than a jump. The page's own name is the page's title,
 * not these words.
 */
export function HeaderNav({
  items,
  label = 'Navegación',
  renderLink = plainLink,
}: {
  items: HeaderNavItem[];
  /** Names the navigation for a screen reader. */
  label?: string;
  /** The product's router link, so each place preloads and keeps its history. */
  renderLink?: RenderLink;
}) {
  const nav = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState<Spot>();
  // The first place is drawn where it is; only a move afterwards slides, so a reload never sweeps in from the left.
  const [moves, setMoves] = useState(false);
  const here = items.findIndex((item) => item.current === true);
  const hereHref = items[here]?.href;

  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) {
      return;
    }
    const measure = (): void => {
      // The place is found by where it goes, so a tip around a word, or a router marking its own links, never shifts
      // which one is measured.
      const link = here === -1 ? undefined : element.querySelector(`[href="${CSS.escape(hereHref ?? '')}"]`);
      setSpot(link instanceof HTMLElement ? { left: link.offsetLeft, width: link.offsetWidth } : undefined);
    };
    measure();
    // The words change width with the language and as the faces load.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [here, hereHref]);

  useLayoutEffect(() => {
    if (spot && !moves) {
      const frame = requestAnimationFrame(() => {
        setMoves(true);
      });
      return () => {
        cancelAnimationFrame(frame);
      };
    }
  }, [spot, moves]);

  const slide = moves
    ? 'transition-[translate,width,opacity] duration-250 ease-brand motion-reduce:transition-none'
    : '';
  return (
    <nav ref={nav} aria-label={label} className="relative flex items-center gap-0.5">
      <span
        aria-hidden="true"
        className={`bg-paper absolute top-0 left-0 h-9 rounded-full ${slide} ${spot ? 'opacity-100' : 'opacity-0'}`}
        style={spot ? { translate: `${spot.left}px 0`, width: spot.width } : undefined}
      >
        <span className="bg-bloom motion-safe:animate-nav-dot absolute -bottom-2.5 left-1/2 size-[5px] -translate-x-1/2 rounded-full" />
      </span>
      {items.map((item) => {
        const link = renderLink({
          href: item.href,
          'aria-current': item.current === true ? 'page' : undefined,
          className: `relative inline-flex h-9 items-center rounded-full px-3.5 text-[15px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${hitBridge} ${
            item.current === true ? 'text-ink font-medium' : 'text-muted hover:text-ink'
          }`,
          children: item.label,
        });
        return (
          <Fragment key={item.href}>
            {item.hint ? (
              <Explain text={item.hint} side="bottom">
                {link}
              </Explain>
            ) : (
              link
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
