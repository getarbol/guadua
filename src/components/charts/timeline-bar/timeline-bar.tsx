import type { ReactNode } from 'react';

/** A month, YYYY-MM, as a count of months: two months a year apart are twelve apart. */
function monthNumber(month: string): number {
  return Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;
}

/**
 * A span of months on one line, from its first month to today: each month with data is a block in the series'
 * colour, the months being read are outlined in ink, and today is a gold rule. The words under it say where it
 * starts, what its parts are and where it ends; the whole bar has one accessible name. Born in Ambar's PGP board (a
 * contract's validity).
 *
 * @example
 * <TimelineBar first="2025-01" today="2026-12-15" withData={months} selected={['2026-10', '2026-11']} label="Vigencia" />
 */
export function TimelineBar({
  first,
  today,
  withData,
  selected,
  label,
  start,
  end,
  legend,
}: {
  /** The bar's first month, YYYY-MM. */
  first: string;
  /** Today, YYYY-MM-DD: the bar ends with its month. */
  today: string;
  /** Months with data, YYYY-MM. */
  withData: readonly string[];
  /** The months being read, YYYY-MM; the outline spans the first to the last. */
  selected: readonly string[];
  /** The bar in words, for a screen reader. */
  label: string;
  /** Under the bar's start, middle and end. */
  start?: ReactNode;
  end?: ReactNode;
  legend?: ReactNode;
}) {
  const origin = monthNumber(first);
  const total = Math.max(1, monthNumber(today.slice(0, 7)) - origin + 1);
  const at = (months: number) => `${(Math.min(Math.max(months, 0), total) / total) * 100}%`;
  const [selectedFirst] = selected;
  const selectedLast = selected.at(-1);
  const day = Number(today.slice(8, 10)) || 1;
  const todayAt = monthNumber(today.slice(0, 7)) - origin + (day - 0.5) / 31;

  return (
    <figure className="m-0">
      <div className="relative h-[18px] overflow-hidden" role="img" aria-label={label}>
        <i className="bg-hairline absolute inset-x-0 inset-y-1.5 rounded-full" />
        {withData.map((month) => (
          <i
            key={month}
            className="bg-chart-primary absolute inset-y-1.5"
            style={{ left: at(monthNumber(month) - origin), width: `calc(${at(1)} - 1px)` }}
          />
        ))}
        {selectedFirst && selectedLast ? (
          <i
            className="border-ink absolute inset-y-px rounded-[4px] border-2"
            style={{
              left: at(monthNumber(selectedFirst) - origin),
              width: at(monthNumber(selectedLast) - monthNumber(selectedFirst) + 1),
            }}
          />
        ) : null}
        <i className="bg-bloom absolute inset-y-0 w-[3px] rounded-full" style={{ left: at(todayAt) }} />
      </div>
      {start || end || legend ? (
        <figcaption className="text-muted mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px]">
          <span>{start}</span>
          <span>{legend}</span>
          <span>{end}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
