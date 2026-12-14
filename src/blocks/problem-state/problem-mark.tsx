import type { ProblemKind } from './problem-state';

/** The trunk and its four branches, drawn as one stroke in this order. */
const WOOD =
  'M82 168 C83 140 81 112 82 60 M82 118 C72 110 62 98 58 84 M82 104 C92 98 102 88 106 76 M82 86 C78 72 76 58 74 44 M82 86 C86 72 88 58 90 42';

/** One almond leaf, its stem at the origin and its tip up. */
const LEAF = 'M0 0 C6 -6 6 -16 0 -22 C-6 -16 -6 -6 0 0Z';

/** Where the leaves sit at the tips of the branches: x, y, angle and scale. Every fourth one blooms in amber. */
const LEAVES: readonly (readonly [number, number, number, number])[] = [
  [58, 84, -40, 1],
  [52, 70, -70, 0.8],
  [66, 66, -15, 0.9],
  [106, 76, 40, 1],
  [114, 62, 70, 0.8],
  [98, 60, 15, 0.9],
  [82, 58, 0, 1.1],
  [74, 44, -25, 0.85],
  [90, 42, 25, 0.85],
  [82, 30, 0, 0.75],
];

/**
 * Arbol's tree telling what happened, so every product fails in the same drawing: the trunk and branches draw
 * themselves, the leaves open one after another, and one leaf says the kind. A failure (`server`) lets a coral leaf
 * fall, again and again; `offline` keeps it on the branch, flickering like a signal; `session` leaves the tree at rest,
 * its leaves pale; `forbidden` draws it pale and still, out of reach; `notFound` leaves only its trace, dotted, with
 * no leaves. Under reduced motion the tree is drawn whole and still. Decorative: the words beside it say what it means.
 */
export function ProblemMark({ kind, size = 164 }: { kind: ProblemKind; size?: number }) {
  const leafy = kind !== 'notFound';
  return (
    <svg
      className="ui-problem-mark"
      data-kind={kind}
      viewBox="0 0 164 176"
      width={size}
      height={(size * 176) / 164}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse className="ui-problem-mark__ground" cx="82" cy="168" rx="70" ry="7" />
      <g className="ui-problem-mark__tree">
        <path className="ui-problem-mark__wood" d={WOOD} pathLength={1} />
        {leafy &&
          LEAVES.map(([x, y, angle, scale], index) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
              <path
                className={`ui-problem-mark__leaf${index % 4 === 1 ? ' ui-problem-mark__leaf--bloom' : ''}`}
                style={{ animationDelay: `${700 + index * 60}ms` }}
                d={LEAF}
              />
            </g>
          ))}
      </g>
      {(kind === 'server' || kind === 'offline') && (
        <g transform="translate(118 98) rotate(28)">
          <path className="ui-problem-mark__fall" d={LEAF} />
        </g>
      )}
    </svg>
  );
}
