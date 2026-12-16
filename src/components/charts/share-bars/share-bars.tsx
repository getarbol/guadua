import { chartPercent } from '../chart-scale';

/** One part of a whole, in percent of its row. */
export interface SharePart {
  key: string;
  /** Its share of the row, 0 to 100. */
  share: number;
}

/** One whole split in parts: a population by age group, the services by age group. */
export interface ShareRow {
  key: string;
  label: string;
  /** What the row's right side says, such as the share above an age. */
  note?: string;
  parts: readonly SharePart[];
}

/** One kind of part, in the order the bars stack it, with its name for the legend and the tips. */
export interface ShareKind {
  key: string;
  label: string;
}

const KIND_FILL = [
  'bg-chart-status-small text-ink',
  'bg-chart-secondary text-white',
  'bg-chart-primary text-white',
  'bg-chart-primary-quiet text-white',
] as const;

/**
 * Wholes side by side as bars of the same length, each split into its parts by share, so a reader compares how two
 * wholes divide rather than how big they are: the population against the services, by age group. A part wide enough
 * carries its figure; every part names itself and its share in a tip; the legend above names the kinds. Up to four
 * kinds, in the order they are given. Born in Ambar's board, as «Concentración de atenciones por edad».
 *
 * @example
 * <ShareBars label="Ejemplo: por edad" kinds={kinds} rows={rows} />
 */
export function ShareBars({
  label,
  kinds,
  rows,
  format = chartPercent,
}: {
  /** The chart's accessible name. */
  label: string;
  kinds: readonly ShareKind[];
  rows: readonly ShareRow[];
  /** How a share is written. */
  format?: (share: number) => string;
}) {
  const drawn = kinds.slice(0, KIND_FILL.length);
  return (
    <div role="group" aria-label={label} className="grid gap-2">
      <ul className="mb-2 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-[13px]">
        {drawn.map((kind, index) => (
          <li key={kind.key} className="flex items-center gap-1.5">
            <i aria-hidden="true" className={`size-[11px] rounded-[3px] ${KIND_FILL[index]}`} />
            {kind.label}
          </li>
        ))}
      </ul>
      {rows.map((row) => (
        <div key={row.key} className="min-h-[72px] text-[12px]">
          <div className="mb-2 flex flex-wrap justify-between gap-x-4">
            <span>{row.label}</span>
            {row.note ? <span>{row.note}</span> : null}
          </div>
          <div className="flex h-[34px]">
            {drawn.map((kind, index) => {
              const share = row.parts.find((part) => part.key === kind.key)?.share ?? 0;
              const words = `${row.label} · ${kind.label} · ${format(share)}`;
              return (
                <span
                  key={kind.key}
                  role="img"
                  aria-label={words}
                  title={words}
                  className="overflow-hidden pr-0.5 last:pr-0"
                  style={{ width: `${Math.max(0, share)}%` }}
                >
                  <span className={`flex h-full items-center rounded-[4px] font-medium ${KIND_FILL[index]}`}>
                    {share >= 14 ? <span className="ml-2">{format(share)}</span> : null}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
