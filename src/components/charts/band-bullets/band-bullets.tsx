import type { ReactNode } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { CHART_STATUS_FILL, chartPercent } from '../chart-scale';
import type { ChartStatus } from '../chart-scale';

/** One row of the chart: an activity, a group or the whole against the band. */
export interface BandBullet {
  key: string;
  label: string;
  /** A quieter second line under the label, on a wide screen: its code and what it expects a month. */
  detail?: string;
  /** Realized ÷ expected × 100, or null without an expected value. */
  percent: number | null;
  status: ChartStatus;
  /** The standing in words, read with the percent: «Bajo el piso». */
  statusText: string;
  /** What the tip over the row says: realized and expected, in quantity and value. */
  tip: ReactNode;
  /** The total, which leads the list in bold. */
  total?: boolean;
}

/**
 * How far the scale reaches: 150 % at least, past the band, up to 300 %, in steps of 50 that clear the highest mark.
 * A mark beyond it sits at the end with «›».
 */
function scaleTop(rows: readonly BandBullet[], floor: number, ceiling: number | null): number {
  const marks = rows.flatMap((row) =>
    row.percent === null ? [] : [Math.ceil((row.percent + 15) / 50) * 50]
  );
  return Math.min(300, Math.max(150, (ceiling ?? floor) + 20, ...marks));
}

/**
 * Each row's execution as a dot on a track from 0 %, against the agreed band (a soft green strip from the floor to
 * the ceiling) and 100 % (a dashed ink rule). The dot takes the colour of its standing (ink within, amber under,
 * coral over, stone too small to judge), always read with its word. Every row is a stop for the keyboard and opens
 * the same tip as the pointer. On a narrow column the label stands over its track. Born in Ambar's PGP board.
 *
 * @example
 * <BandBullets rows={activities} floor={90} ceiling={110} label="Ejecución por actividad" />
 */
export function BandBullets({
  rows,
  floor,
  ceiling,
  label,
  percentText = chartPercent,
}: {
  rows: readonly BandBullet[];
  /** The band's floor, a percentage of what was expected. */
  floor: number;
  /** Its ceiling; null when the band has none and runs to the end of the scale. */
  ceiling: number | null;
  /** The chart's accessible name. */
  label: string;
  percentText?: (percent: number) => string;
}) {
  const tip = useTipGroup();
  const top = scaleTop(rows, floor, ceiling);
  const ticks = Array.from({ length: Math.floor(top / 50) + 1 }, (_, index) => index * 50);
  const at = (percent: number) => `${(Math.min(Math.max(percent, 0), top) / top) * 100}%`;
  const bandEnd = ceiling === null ? top : Math.min(ceiling, top);
  const bandWidth = `${((bandEnd - Math.min(floor, top)) / top) * 100}%`;

  return (
    // On a wide chart the names' column grows with it, to a third, so a long activity name reads whole; the scale
    // behind the rows starts where that column ends.
    <div className="@container [--chart-label:max(230px,32cqw)]">
      <div className="relative pt-5 pb-[26px] @[640px]:pt-1.5">
        {/* One coordinate system behind the rows keeps the 100 % rule continuous across the whole chart. */}
        <div
          className="absolute top-4 right-14 bottom-[22px] left-2 @[640px]:top-0.5 @[640px]:left-[calc(var(--chart-label)+20px)]"
          aria-hidden="true"
        >
          {ticks.map((tick) => (
            <div key={tick} className="absolute inset-y-0" style={{ left: at(tick) }}>
              <svg width="1" height="100%" className="overflow-visible">
                <line
                  y2="100%"
                  className={tick === 100 ? 'stroke-ink' : 'stroke-hairline'}
                  strokeDasharray={tick === 100 ? '4 3' : undefined}
                />
              </svg>
              <span className="text-muted absolute top-full -translate-x-1/2 text-[12px]">
                {percentText(tick)}
              </span>
            </div>
          ))}
        </div>
        <ul className="relative m-0 list-none p-0" aria-label={label}>
          {rows.map((row) => {
            const shown = row.percent === null ? '—' : percentText(row.percent);
            const beyond = row.percent !== null && row.percent > top;
            const open = (event: { currentTarget: HTMLElement }) => {
              void tip.open({ payload: row.tip, anchor: event.currentTarget });
            };
            return (
              <li
                key={row.key}
                // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- each line is a stop, so a keyboard reaches its tip as a pointer does
                tabIndex={0}
                aria-label={`${row.label}: ${shown}, ${row.statusText}`}
                onPointerEnter={open}
                onFocus={open}
                onPointerLeave={() => {
                  tip.close();
                }}
                onBlur={() => {
                  tip.close();
                }}
                className="focus-visible:outline-ink grid h-[58px] grid-cols-1 grid-rows-[18px_1fr] gap-x-3 rounded-lg pl-2 outline-none focus-visible:outline-2 @[640px]:h-[38px] @[640px]:grid-cols-[var(--chart-label)_minmax(0,1fr)] @[640px]:grid-rows-1"
              >
                <span className="min-w-0 leading-[16px] @[640px]:pt-2 @[640px]:text-right">
                  {/* On a narrow card the state follows the name on one line: a long name gives way with an
                      ellipsis (it is whole in the tip and the label), the state's words never do. */}
                  <span
                    className={`text-ink flex min-w-0 items-baseline gap-1 @[640px]:block ${row.total ? 'text-[14px] font-semibold' : 'text-[13px] font-medium'}`}
                    title={row.label}
                  >
                    <span className="min-w-0 truncate bg-white @[640px]:block">{row.label}</span>
                    {row.status === 'within' || row.percent === null ? null : (
                      <span className="text-muted shrink-0 bg-white text-[12px] font-normal whitespace-nowrap @[640px]:hidden">
                        · {row.statusText}
                      </span>
                    )}
                  </span>
                  {row.detail ? (
                    <span className="text-muted hidden truncate text-[12px] leading-[13px] @[640px]:block">
                      {row.detail}
                    </span>
                  ) : null}
                </span>
                <span className="relative mr-14 block h-4 @[640px]:mt-2" aria-hidden="true">
                  <i
                    className="bg-chart-band absolute inset-y-0 rounded-[3px]"
                    style={{ left: at(floor), width: bandWidth }}
                  />
                  {row.percent === null ? (
                    <span className="text-muted absolute top-1/2 left-0 -translate-y-1/2 bg-white/90 text-[12px] whitespace-nowrap">
                      {row.statusText}
                    </span>
                  ) : (
                    <>
                      <i
                        className={`absolute top-1/2 left-0 h-0.5 -translate-y-1/2 rounded-full opacity-55 ${row.status === 'small' ? 'bg-chart-status-small' : 'bg-ink-2'}`}
                        style={{ width: at(row.percent) }}
                      />
                      <i
                        className={`absolute top-1/2 size-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${CHART_STATUS_FILL[row.status]}`}
                        style={{ left: at(row.percent) }}
                      />
                      <span
                        className="text-ink absolute top-1/2 -translate-y-1/2 bg-white text-[12px] font-semibold whitespace-nowrap"
                        style={{ left: `min(calc(${at(row.percent)} + 12px), calc(100% + 8px))` }}
                      >
                        {shown}
                        {beyond ? ' ›' : ''}
                        {row.status === 'within' ? null : (
                          <span className="text-muted hidden font-normal @[640px]:inline">
                            {' '}
                            · {row.statusText}
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <TipGroupBubble group={tip} side="top" sideOffset={6} />
    </div>
  );
}
