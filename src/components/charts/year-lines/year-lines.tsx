import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { chartNumber, niceScale, useMeasuredWidth } from '../chart-scale';

/** One year of a series. */
export interface YearPoint {
  year: number;
  value: number;
  /** A year still open, or only partly measured: drawn as a hollow point. */
  partial?: boolean;
  /** The year in words, for the tip and a screen reader. */
  description: string;
}

/** One line: a name and its years. A year missing between two others breaks the line there. */
export interface YearSeries {
  key: string;
  label: string;
  points: readonly YearPoint[];
}

const SERIES_STROKE = [
  'stroke-chart-primary',
  'stroke-chart-secondary',
  'stroke-chart-primary-quiet',
] as const;
const SERIES_FILL = ['fill-chart-primary', 'fill-chart-secondary', 'fill-chart-primary-quiet'] as const;
const HEIGHT = 240;
const TOP = 22;
const PLOT = 188;

/** The path of a series: a move where the year before is missing, so a gap is never drawn as a trend. */
function pathOf(
  points: readonly YearPoint[],
  x: (year: number) => number,
  y: (value: number) => number
): string {
  return points
    .map((point, index) => {
      const joined = points[index - 1]?.year === point.year - 1;
      const command = joined ? 'L' : 'M';
      return `${command}${x(point.year)},${y(point.value)}`;
    })
    .join(' ');
}

/**
 * A measure year by year, one line per series (up to three: the series' colour, its comparison, a quiet third), each
 * year's figure written above or below its point so the colour never speaks alone. A partial year is a hollow point;
 * a missing year breaks the line. The plot scrolls sideways when the years need more room than the page gives. Each
 * point is a keyboard stop with its words in a tip. Pair it with `ChartLegend` (`line`, `secondary`, `partial`).
 * Born in Ambar's board, as the evolution of earlier years.
 *
 * @example
 * <YearLines label="Ejemplo: atenciones por año" series={[{ key: 'a', label: 'Contrato', points }]} />
 */
export function YearLines({
  label,
  series,
  format = chartNumber,
  fromZero = true,
}: {
  /** The chart's accessible name. */
  label: string;
  series: readonly YearSeries[];
  /** How the axis and each point write a value. */
  format?: (value: number) => string;
  /** The scale starts at zero; false fits it to the values, for a measure such as a median age. */
  fromZero?: boolean;
}) {
  const tip = useTipGroup();
  const { ref, width } = useMeasuredWidth();
  const drawn = series.slice(0, SERIES_STROKE.length);
  const values = drawn.flatMap((item) => item.points.map((point) => point.value));
  const years = [...new Set(drawn.flatMap((item) => item.points.map((point) => point.year)))].toSorted(
    (a, b) => a - b
  );
  if (years.length === 0) {
    return null;
  }
  const first = years[0] ?? 0;
  const last = years.at(-1) ?? first;
  const highest = Math.max(1, ...values);
  const lowest = fromZero ? 0 : Math.min(...values);
  const scale = niceScale((highest - lowest) * 1.08 || 1);
  const step = scale.ticks[1] ?? scale.top;
  const low = fromZero ? 0 : Math.floor(lowest / step) * step;
  const high = low + scale.top;
  const ticks = scale.ticks.map((tick) => low + tick).filter((tick) => tick <= high);
  const longest = Math.max(
    ...ticks.map((tick) => format(tick).length),
    ...values.map((value) => format(value).length)
  );
  const left = Math.max(40, longest * 7 + 12);
  const right = Math.max(24, longest * 4 + 4);
  const spacing = Math.max(38, longest * 8 + 8);
  const full = Math.max(width, left + right + (last - first) * spacing);
  const x = (year: number) =>
    last === first
      ? (left + full - right) / 2
      : left + ((full - left - right) * (year - first)) / (last - first);
  const y = (value: number) => TOP + (PLOT * (high - value)) / (high - low || 1);
  const close = () => {
    tip.close();
  };

  return (
    <div ref={ref} className="min-w-0 overflow-x-auto">
      <svg width={full} height={HEIGHT} role="group" aria-label={label} fontSize={12} className="block">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={left} x2={full - right} y1={y(tick)} y2={y(tick)} className="stroke-hairline" />
            <text x={left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted">
              {format(tick)}
            </text>
          </g>
        ))}
        {years.map((year) => (
          <text key={year} x={x(year)} y={HEIGHT - 10} textAnchor="middle" className="fill-muted">
            {year}
          </text>
        ))}
        {drawn.map((item, index) => (
          <g key={item.key}>
            <path
              d={pathOf(item.points, x, y)}
              fill="none"
              className={SERIES_STROKE[index]}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {item.points.map((point) => {
              const others = drawn
                .filter((_, other) => other !== index)
                .flatMap((other) => other.points.filter((entry) => entry.year === point.year));
              const above = others.every((other) => point.value >= other.value);
              const labelY = Math.min(HEIGHT - 26, y(point.value) + (above ? -11 : 18));
              const words = `${item.label} · ${point.description}`;
              const open = (event: { currentTarget: SVGCircleElement }) => {
                void tip.open({ anchor: event.currentTarget, payload: words });
              };
              const fill = point.partial ? 'fill-white' : SERIES_FILL[index];
              const stroke = point.partial ? SERIES_STROKE[index] : 'stroke-white';
              return (
                <g key={point.year}>
                  <circle
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- each year is a stop that opens its words
                    tabIndex={0}
                    aria-label={words}
                    onPointerEnter={open}
                    onFocus={open}
                    onBlur={close}
                    onPointerLeave={close}
                    cx={x(point.year)}
                    cy={y(point.value)}
                    r={point.partial ? 4.5 : 6.5}
                    className={`${fill} ${stroke} focus-visible:outline-none`}
                    strokeWidth={2}
                  />
                  <text
                    x={x(point.year)}
                    y={labelY}
                    textAnchor="middle"
                    className="fill-ink pointer-events-none stroke-white"
                    paintOrder="stroke"
                    strokeWidth={4}
                    strokeLinejoin="round"
                  >
                    {format(point.value)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <TipGroupBubble group={tip} side="top" />
    </div>
  );
}
