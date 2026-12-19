import type { ReactNode } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';

/** One ranked row: a name and how much it holds. */
export interface RankBar {
  key: string;
  /** Its words, rank first when the order matters: «1. Consulta de primera vez». */
  label: string;
  value: number;
  /** Written after the bar: «1.250 · 12,4 %». */
  valueText: string;
  /**
   * The bar's ink: `primary` the series (default), `secondary` what it is compared with, `muted` what stands outside
   * (a code outside the agreement, a cost beside two incomes), which its label says too.
   */
  tone?: 'primary' | 'secondary' | 'muted';
  /** What the tip over the row says; without one, the row has none. */
  tip?: ReactNode;
}

const FILL: Record<NonNullable<RankBar['tone']>, string> = {
  primary: 'bg-chart-primary',
  secondary: 'bg-chart-secondary',
  muted: 'bg-muted',
};

/**
 * Horizontal bars from zero on one scale, each with its value written after it: the largest first for a ranking, or
 * a few named amounts side by side (an income under two payment models and its cost). On a wide column the label
 * stands to the left, on a narrow one over its bar. Every row is a stop for the keyboard and opens the same tip as the
 * pointer. Born in Ambar's PGP board.
 *
 * @example
 * <RankBars label="Diez servicios más usados" rows={top} />
 */
export function RankBars({ rows, label }: { rows: readonly RankBar[]; label: string }) {
  const tip = useTipGroup();
  const highest = Math.max(1, ...rows.map((row) => row.value));
  return (
    // On a wide chart the names' column grows with it, to two fifths, so a long service name reads whole in a dialog.
    <div className="@container">
      <ol className="m-0 list-none p-0" aria-label={label}>
        {rows.map((row) => {
          const open = (event: { currentTarget: HTMLElement }) => {
            if (row.tip !== undefined) {
              void tip.open({ payload: row.tip, anchor: event.currentTarget });
            }
          };
          const reach = `${(Math.max(0, row.value) / highest) * 100}%`;
          return (
            <li
              key={row.key}
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- each bar with a tip is a stop, so a keyboard reaches it as a pointer does
              tabIndex={0}
              aria-label={`${row.label}: ${row.valueText}`}
              onPointerEnter={open}
              onFocus={open}
              onPointerLeave={() => {
                tip.close();
              }}
              onBlur={() => {
                tip.close();
              }}
              className="focus-visible:outline-ink hover:bg-paper grid h-10 items-center gap-x-2.5 rounded-lg pl-2 outline-none focus-visible:outline-2 @[640px]:h-[28px] @[640px]:grid-cols-[max(242px,42cqw)_minmax(0,1fr)]"
            >
              <span className="text-ink-2 truncate text-[13px] @[640px]:text-right" title={row.label}>
                {row.label}
              </span>
              {/* The track leaves room for the value at its right end, so the longest bar keeps its words. */}
              <span className="block min-w-0 pr-28 @[640px]:pr-[120px]" aria-hidden="true">
                <span className="relative block h-5">
                  <span
                    className={`absolute top-0.5 left-0 h-4 min-w-[2px] rounded-r-[4px] ${FILL[row.tone ?? 'primary']}`}
                    style={{ width: reach }}
                  />
                  <span
                    className="text-ink absolute top-0 ps-1.5 text-[12px] whitespace-nowrap"
                    style={{ left: reach }}
                  >
                    {row.valueText}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <TipGroupBubble group={tip} side="top" sideOffset={6} />
    </div>
  );
}
