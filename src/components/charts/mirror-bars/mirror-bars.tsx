import type { ReactNode } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { chartNumber } from '../chart-scale';

/** One row of a mirrored chart: a name and its two figures, one on each side. */
export interface MirrorBar {
  key: string;
  label: string;
  left: number;
  right: number;
  /**
   * A row the reading is not about (the ages under sixty when the chart asks about the older): both bars in the small
   * sample's grey and its figures left to the tip, so the rows that matter stand out by their colour and their words.
   */
  quiet?: boolean;
  /** What the tip over the row says (a count beside each share); without one, the row has none. A screen reader hears the row's name and both figures either way. */
  tip?: ReactNode;
}

/**
 * Two series mirrored around their names, on one scale: the left one in the series' colour growing left, the right one
 * in the comparison's growing right, each figure at its bar's end (a population by age, women and men). Both names
 * stand over the chart with their marks. A `quiet` row is drawn in grey without its figures. A row with a `tip` is a
 * stop for the keyboard and opens the same tip as the pointer. Born in Ambar's PGP board.
 *
 * @example
 * <MirrorBars label="Atendidos por edad y sexo" names={{ left: 'Mujeres', right: 'Hombres' }} rows={ages} />
 */
export function MirrorBars({
  label,
  names,
  rows,
  format = chartNumber,
}: {
  /** The chart's accessible name. */
  label: string;
  /** The two series. */
  names: { left: string; right: string };
  /** Top to bottom, as they are drawn. */
  rows: readonly MirrorBar[];
  format?: (value: number) => string;
}) {
  const tip = useTipGroup();
  const peak = Math.max(1, ...rows.flatMap((row) => [row.left, row.right]));
  // The names' column fits the longest, so every row's bars start at the same place.
  const middle = Math.max(56, ...rows.map((row) => row.label.length * 7 + 16));
  return (
    <figure role="group" aria-label={label} className="text-muted m-0 py-1 text-[12px]">
      <figcaption className="text-ink mb-1 flex justify-center gap-12">
        <span className="inline-flex items-center gap-1.5">
          <i aria-hidden="true" className="bg-chart-primary inline-block size-2.5 rounded-[3px]" />
          {names.left}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i aria-hidden="true" className="bg-chart-secondary inline-block size-2.5 rounded-[3px]" />
          {names.right}
        </span>
      </figcaption>
      <ul className="m-0 list-none p-0">
        {rows.map((row) => (
          <MirrorRow
            key={row.key}
            row={row}
            names={names}
            peak={peak}
            middle={middle}
            format={format}
            onTip={(anchor) => {
              if (row.tip !== undefined) {
                void tip.open({ payload: row.tip, anchor });
              }
            }}
            onLeave={() => {
              tip.close();
            }}
          />
        ))}
      </ul>
      <TipGroupBubble group={tip} side="top" sideOffset={6} />
    </figure>
  );
}

function MirrorRow({
  row,
  names,
  peak,
  middle,
  format,
  onTip,
  onLeave,
}: {
  row: MirrorBar;
  names: { left: string; right: string };
  peak: number;
  middle: number;
  format: (value: number) => string;
  onTip: (anchor: HTMLElement) => void;
  onLeave: () => void;
}) {
  const said = `${row.label} · ${names.left} ${format(row.left)} · ${names.right} ${format(row.right)}`;
  const hasTip = row.tip !== undefined;
  const open = (event: { currentTarget: HTMLElement }) => {
    onTip(event.currentTarget);
  };
  const leftFill = row.quiet === true ? 'bg-chart-status-small' : 'bg-chart-primary';
  const rightFill = row.quiet === true ? 'bg-chart-status-small' : 'bg-chart-secondary';
  const figures = row.quiet !== true;
  return (
    <li
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a row with a tip is a stop, so a keyboard reaches it as a pointer does
      tabIndex={hasTip ? 0 : undefined}
      aria-label={said}
      onPointerEnter={hasTip ? open : undefined}
      onFocus={hasTip ? open : undefined}
      onPointerLeave={hasTip ? onLeave : undefined}
      onBlur={hasTip ? onLeave : undefined}
      className={`grid h-[26px] items-center rounded-md px-10 outline-none sm:px-12 ${
        hasTip ? 'hover:bg-paper focus-visible:outline-ink focus-visible:outline-2' : ''
      }`}
      style={{ gridTemplateColumns: `1fr ${middle}px 1fr` }}
    >
      <span aria-hidden="true" className="flex h-4 justify-end">
        <span
          className={`relative rounded-l-[4px] ${leftFill}`}
          style={{ width: `${(row.left / peak) * 100}%` }}
        >
          {figures ? <span className="absolute right-full mr-1.5">{format(row.left)}</span> : null}
        </span>
      </span>
      <span aria-hidden="true" className={`text-center ${row.quiet === true ? '' : 'text-ink'}`}>
        {row.label}
      </span>
      <span aria-hidden="true" className="flex h-4">
        <span
          className={`relative rounded-r-[4px] ${rightFill}`}
          style={{ width: `${(row.right / peak) * 100}%` }}
        >
          {figures ? <span className="absolute left-full ml-1.5">{format(row.right)}</span> : null}
        </span>
      </span>
    </li>
  );
}
