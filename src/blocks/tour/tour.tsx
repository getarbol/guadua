import {
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from '@ui-sdk/react/popover';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import { Tip } from '../../components/tip/tip';
import { useNarrowScreen } from '../../hooks/use-narrow-screen';

/** One stop of a {@link Tour}: the part of the screen it points at, and what that part is for. */
export interface TourStep {
  /** The `data-tour` of the element it points at: `<div data-tour="filters">`. A step whose part is not shown is skipped. */
  target: string;
  /** A few words in the serif: «Quién puede qué». */
  title: ReactNode;
  /** One or two sentences: what the part does, and what to do with it. */
  text: ReactNode;
  /** Where the bubble goes beside the part. Default `bottom`. */
  side?: 'top' | 'right' | 'bottom' | 'left';
}

/** The words a {@link Tour} says on its own. */
export interface TourLabels {
  /** Where in the tour it is: «2 de 4». */
  step: (number: number, count: number) => string;
  skip: string;
  next: string;
  /** The last step's button. */
  done: string;
}

const LABELS: TourLabels = {
  step: (number, count) => `${number} de ${count}`,
  skip: 'Omitir',
  next: 'Siguiente',
  done: 'Finalizar',
};

/** Ink in both modes, as a tip: a tour speaks over the page, never as part of it. */
const PANEL =
  'on-shell bg-block z-40 w-[320px] max-w-[calc(100vw-24px)] origin-(--transform-origin) rounded-2xl p-5 text-white shadow-[0_18px_40px_-14px_rgb(18_18_16/0.6)] outline-none transition-[opacity,scale] duration-250 ease-brand data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-opacity';
const ARROW =
  'bg-block size-3 rotate-45 rounded-[2px] data-[side=bottom]:-top-[5px] data-[side=left]:-right-[5px] data-[side=right]:-left-[5px] data-[side=top]:-bottom-[5px]';

/** White on the ink in both modes (`on-shell` keeps white white), its words in the ink that stays dark. */
const NEXT =
  'text-block inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-medium transition-colors duration-150 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function seenKey(key: string) {
  return `guadua.tour.${key}`;
}

function wasSeen(key: string): boolean {
  try {
    return window.localStorage.getItem(seenKey(key)) === 'seen';
  } catch {
    // Without storage it would show on every visit: better never by itself.
    return true;
  }
}

function rememberSeen(key: string) {
  try {
    window.localStorage.setItem(seenKey(key), 'seen');
  } catch {
    // Nothing to keep it in: it simply shows again next time.
  }
}

/** Whether the part a step points at is on screen now: a phone hides some, a tab not open holds others. */
function shown(target: string): boolean {
  const element = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
  return element !== null && element.getClientRects().length > 0;
}

/**
 * Whether a screen's tour is open, and the ways to open and close it. It opens by itself once in each browser, on a
 * computer, where there is room beside each part; after that only `start` opens it (a «Cómo funciona» button).
 * `key` names the screen, and is kept in the browser once the tour was closed: «nido.team».
 */
export function useTour(key: string, { auto = true }: { auto?: boolean } = {}) {
  const narrow = useNarrowScreen();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (auto && !narrow && !wasSeen(key)) {
      setOpen(true);
    }
  }, [auto, narrow, key]);
  return {
    open,
    start: () => {
      setOpen(true);
    },
    close: () => {
      rememberSeen(key);
      setOpen(false);
    },
  };
}

/** Room between the part and its ring, and the ring's corners: the same as a card's. */
const RING_GAP = 6;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * The ring around the part a step speaks of, drawn above the page rather than on the part: a cell of a table, a sticky
 * head or a box that clips would cut or reshape an outline of the part's own. It follows the part while the page
 * scrolls or moves, and glides from one part to the next.
 */
function Ring({ target }: { target: string }) {
  const [box, setBox] = useState<Box | null>(null);
  useEffect(() => {
    let frame = 0;
    let last = '';
    const measure = () => {
      const element = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
      if (element) {
        const rect = element.getBoundingClientRect();
        const next = {
          top: rect.top - RING_GAP,
          left: rect.left - RING_GAP,
          width: rect.width + RING_GAP * 2,
          height: rect.height + RING_GAP * 2,
        };
        const key = `${next.top}|${next.left}|${next.width}|${next.height}`;
        if (key !== last) {
          last = key;
          setBox(next);
        }
      }
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target]);
  if (!box) {
    return null;
  }
  return createPortal(
    <div
      aria-hidden="true"
      className="border-bloom pointer-events-none fixed z-[60] rounded-[14px] border-2 transition-[top,left,width,height] duration-250 ease-out motion-reduce:transition-none"
      style={box}
    />,
    document.body
  );
}

/**
 * A screen's first steps: a bubble in ink beside each part that needs a word, one after the other, the part ringed in
 * bloom while it is spoken of. Mark each part with `data-tour="<target>"`; a step whose part is not on screen is
 * left out. Escape, «Omitir» and the last «Finalizar» close it, and `useTour` keeps that it was seen.
 *
 * Only for what a screen cannot say by itself; a control that needs a name has a {@link Tip}, not a step.
 *
 * @example
 * const tour = useTour('nido.team');
 * <Button onClick={tour.start}>Cómo funciona</Button>
 * <Tour open={tour.open} onClose={tour.close} steps={[
 *   { target: 'views', title: 'Cuatro formas de verlo', text: 'Personas, grupos, aplicaciones y preguntas.' },
 * ]} />
 */
export function Tour({
  steps,
  open,
  onClose,
  labels: given,
}: {
  steps: TourStep[];
  open: boolean;
  /** Closes it: `useTour`'s `close`, which keeps that it was seen. */
  onClose: () => void;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<TourLabels>;
}) {
  const labels = { ...LABELS, ...given };
  const [index, setIndex] = useState(0);
  const [here, setHere] = useState<TourStep[]>([]);
  // Which parts are on screen is read when it opens: the steps then stay put while it is read.
  useEffect(() => {
    if (open) {
      setHere(steps.filter(({ target }) => shown(target)));
      setIndex(0);
    }
  }, [open, steps]);
  const step = here[index];
  const last = index === here.length - 1;

  useEffect(() => {
    if (!open || !step) {
      return;
    }
    const target = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!target) {
      return;
    }
    target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // Marked for a product's own styles; the ring itself is {@link Ring}, drawn above the page.
    target.dataset.tourActive = '';
    return () => {
      delete target.dataset.tourActive;
    };
  }, [open, step]);

  if (!step) {
    return null;
  }
  return (
    <>
      {open && <Ring target={step.target} />}
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            onClose();
          }
        }}
      >
        <PopoverContent
          anchor={`[data-tour="${step.target}"]`}
          side={step.side ?? 'bottom'}
          align="start"
          sideOffset={16}
          collisionPadding={16}
          className={PANEL}
        >
          <PopoverArrow className={ARROW} />
          {here.length > 1 && (
            <p className="m-0 text-[12px] tracking-[0.14em] text-white/50 uppercase">
              {labels.step(index + 1, here.length)}
            </p>
          )}
          <PopoverTitle className="title-serif m-0 mt-1.5 text-[22px] leading-[1.2] font-normal text-white">
            {step.title}
          </PopoverTitle>
          <PopoverDescription className="m-0 mt-2 text-[15px] leading-[1.5] text-white/80">
            {step.text}
          </PopoverDescription>
          <div className="mt-5 flex items-center justify-between gap-3">
            {last ? (
              <span />
            ) : (
              <Button
                className="cursor-pointer rounded-full text-[14px] text-white/60 transition-colors duration-150 hover:text-white"
                onClick={onClose}
              >
                {labels.skip}
              </Button>
            )}
            <Button
              className={NEXT}
              onClick={() => {
                if (last) {
                  onClose();
                  return;
                }
                setIndex(index + 1);
              }}
            >
              {last ? labels.done : labels.next}
              {!last && <Icon name="arrow-right" />}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}

/**
 * What opens a screen's {@link Tour} again, once it showed by itself: a quiet button beside the page's own action, on a
 * computer, where the tour has room.
 *
 * @example
 * <TourButton onClick={tour.start} />
 */
export function TourButton({
  onClick,
  label = 'Cómo funciona',
  look = 'words',
  className = '',
}: {
  onClick: () => void;
  /** Its words, or its name on a pause when it is only the mark. Default: «Cómo funciona». */
  label?: string;
  /**
   * `words` (default) where a person has to find it, the first screen of a product; `icon`, a quiet round mark beside a
   * page's own action, where the steps already opened once by themselves and only someone coming back looks for them.
   */
  look?: 'words' | 'icon';
  className?: string;
}) {
  if (look === 'icon') {
    return (
      <Tip label={label} side="bottom">
        <Button
          aria-label={label}
          className={`text-muted hover:text-ink hover:bg-paper focus-visible:outline-ink grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 max-lg:hidden ${className}`}
          onClick={onClick}
        >
          <Icon name="info" size={18} />
        </Button>
      </Tip>
    );
  }
  return (
    <Button
      className={`${button({ tone: 'soft', size: 'sm' })} max-lg:hidden ${className}`}
      onClick={onClick}
    >
      <Icon name="info" />
      {label}
    </Button>
  );
}
