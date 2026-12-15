import { chartNumber } from '../chart-scale';

/** One row of a mirrored chart: a name and its two figures, one on each side. */
export interface MirrorBar {
  key: string;
  label: string;
  left: number;
  right: number;
}

/**
 * Two series mirrored around their names, on one scale: the left one in the series' colour growing left, the right one
 * in the comparison's growing right, each figure at its bar's end (a population by age, women and men). Both names
 * stand over the chart with their marks. The whole chart has one accessible name, and each row reads its two figures.
 * Born in Ambar's PGP board.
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
          <li
            key={row.key}
            aria-label={`${row.label} · ${names.left} ${format(row.left)} · ${names.right} ${format(row.right)}`}
            className="grid h-[26px] items-center px-10 sm:px-12"
            style={{ gridTemplateColumns: `1fr ${middle}px 1fr` }}
          >
            <span aria-hidden="true" className="flex h-4 justify-end">
              <span
                className="bg-chart-primary relative rounded-l-[4px]"
                style={{ width: `${(row.left / peak) * 100}%` }}
              >
                <span className="absolute right-full mr-1.5">{format(row.left)}</span>
              </span>
            </span>
            <span aria-hidden="true" className="text-ink text-center">
              {row.label}
            </span>
            <span aria-hidden="true" className="flex h-4">
              <span
                className="bg-chart-secondary relative rounded-r-[4px]"
                style={{ width: `${(row.right / peak) * 100}%` }}
              >
                <span className="absolute left-full ml-1.5">{format(row.right)}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
