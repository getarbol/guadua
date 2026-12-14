import type { ProblemKind } from './problem-state';

/** Arbol's woven rings, in the order they draw themselves (brand/arbol-mark-ink.svg). */
const RINGS = [
  'M20.62,50.00 A20.835,20.835 0 1 1 47.72,50.00',
  'M50.00,20.62 A20.835,20.835 0 1 1 50.00,47.72',
  'M79.38,50.00 A20.835,20.835 0 1 1 52.28,50.00',
  'M50.00,79.38 A20.835,20.835 0 1 1 50.00,52.28',
];

/**
 * Arbol's mark with its last ring telling what happened, so every product fails in the same drawing: the rings weave
 * in one after another and the fourth does not close. A failure (`server`) leaves it open in coral, reaching for its
 * end and falling short; `offline` draws it in coral dots that come and go; `session` leaves it open in ink, waiting
 * for the person; `forbidden` closes it as a hairline, out of reach; `notFound` leaves only its trace. Under reduced
 * motion the mark is drawn whole and still. Decorative: the words beside it say what it means.
 */
export function ProblemMark({ kind, size = 96 }: { kind: ProblemKind; size?: number }) {
  return (
    <svg
      className="ui-problem-mark"
      data-kind={kind}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      {RINGS.map((ring, index) => (
        <path
          key={ring}
          className={`ui-problem-mark__ring ui-problem-mark__ring--${index + 1}`}
          d={ring}
          pathLength={1}
        />
      ))}
    </svg>
  );
}
