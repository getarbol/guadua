import { useState } from 'react';
import type { PointerEvent } from 'react';

import { dayKey, dayOfYear, periodText, timeOf } from '../../format/dates';
import type { Instant } from '../../format/dates';
import { formatNumber } from '../../format/numbers';
import type { FormatOptions } from '../../format/zone';
import { TipGroupBubble, useTipGroup } from '../tip/tip';
import { tooltipAside } from '../tip/tooltip-styles';

/** One measure of a {@link Sparkline}. */
export interface SparklinePoint {
  /** When it was taken: its place across the plot. */
  at: Instant;
  value: number;
  /** A second value of the same measure, drawn as a second line on the same scale (a blood pressure's diastolic). */
  second?: number;
  /** How the value is written in the tip and for a screen reader. Default: `format(value)`, or `value/second`. */
  text?: string;
}

/** What a screen reader hears for a {@link Sparkline}. */
export interface SparklineLabels {
  /** The whole figure, given the measure's name, its period and its values oldest to newest. */
  summary: (label: string, period: string, values: string) => string;
}

const LABELS: SparklineLabels = {
  summary: (label, period, values) => `${label}, ${period}, del más antiguo al más reciente: ${values}`,
};

/** The plot's default size: its hairlines sit `EDGE` from the top and the bottom, where the scale's numbers centre. */
const WIDTH = 104;
const HEIGHT = 40;
const EDGE = 6;
/** Room at each side for the dot of the first and the latest measure. */
const SIDE = 5;

/** Each line the points draw, oldest to newest: one, or two when every point has a `second`. */
function seriesOf(points: SparklinePoint[]): number[][] {
  const first = points.map((point) => point.value);
  const second = points.flatMap((point) => (point.second === undefined ? [] : [point.second]));
  return second.length === points.length ? [first, second] : [first];
}

/**
 * Where each measure sits from left to right, 0 to 1, by its date: two measures a week apart sit close and two a year
 * apart sit far, so a slow change and a sudden one do not look alike. Measures of one instant are spread evenly.
 */
function placesOf(times: number[]): number[] {
  const start = times[0] ?? 0;
  const span = (times.at(-1) ?? start) - start;
  if (span <= 0) {
    return times.map((_, index) => index / Math.max(1, times.length - 1));
  }
  return times.map((time) => (time - start) / span);
}

/** When a measure was taken, as short as it tells it from the others: its day, and its hour when a day holds several. */
function whenOf(point: SparklinePoint, points: SparklinePoint[], options: FormatOptions): string {
  const day = dayKey(point.at, options);
  const thatDay = points.filter((other) => dayKey(other.at, options) === day).length;
  if (thatDay === points.length) {
    return timeOf(point.at, options);
  }
  if (thatDay > 1) {
    return `${dayOfYear(point.at, options)}, ${timeOf(point.at, options)}`;
  }
  return dayOfYear(point.at, options);
}

/** Which of the places, in the plot's own units, is nearest to `at`. */
function nearestTo(at: number, places: number[]): number {
  const distances = places.map((place) => Math.abs(place - at));
  return distances.indexOf(Math.min(...distances));
}

/**
 * How a measure moved, small enough to sit beside its latest value (docs/ui-system.md, "The trend of a measure"): a
 * straight ink-2 line through every measure, placed by its date, between a hairline at the highest value and one at
 * the lowest, each with its number; the latest measure larger and in ink; the period written under it. One or two
 * series on one scale. The pointer over the plot names the nearest measure in Guadua's tip («139 mmHg · 18 jun») and
 * slides from one to the next. Nothing moves and nothing has colour. A single measure is not a trend: it draws nothing.
 *
 * The tip is help, never the only place a value lives: list the values on the page too.
 *
 * @example
 * <Sparkline
 *   label="Presión arterial"
 *   unit="mmHg"
 *   points={readings.map((r) => ({ at: r.observedAt, value: r.systolic, second: r.diastolic }))}
 * />
 */
export function Sparkline({
  points: given,
  label,
  unit,
  format,
  width = WIDTH,
  height = HEIGHT,
  locale,
  timeZone,
  labels,
}: {
  /** The measures, in any order: they are drawn oldest to newest. */
  points: SparklinePoint[];
  /** The measure's name, for a screen reader: «Peso». */
  label: string;
  /** Written after a value in the tip: «kg». */
  unit?: string;
  /** How a value of the scale (and of a point without `text`) is written. Default: up to two decimals. */
  format?: (value: number) => string;
  /** The plot's width in pixels. Default 104. */
  width?: number;
  /** The plot's height in pixels. Default 40. */
  height?: number;
  labels?: Partial<SparklineLabels>;
} & FormatOptions) {
  const tip = useTipGroup();
  const [pointed, setPointed] = useState<number>();
  const options: FormatOptions = { locale, timeZone };
  const write =
    format ?? ((value: number) => formatNumber(value, { decimals: 2, ...(locale ? { locale } : {}) }));
  const words = { ...LABELS, ...labels };
  const points = given
    .map((point) => ({ point, time: new Date(point.at).getTime() }))
    .toSorted((a, b) => a.time - b.time);
  const [first] = points;
  const latest = points.at(-1);
  if (!first || !latest || points.length < 2) {
    return null;
  }
  const ordered = points.map(({ point }) => point);
  const textOf = (point: SparklinePoint) =>
    point.text ??
    (point.second === undefined ? write(point.value) : `${write(point.value)}/${write(point.second)}`);
  const series = seriesOf(ordered);
  const values = series.flat();
  const low = Math.min(...values);
  const high = Math.max(...values);
  const flat = high === low;
  const places = placesOf(points.map(({ time }) => time));
  const x = (index: number) => SIDE + (places[index] ?? 0) * (width - SIDE * 2);
  const y = (value: number) =>
    flat ? height / 2 : EDGE + (height - EDGE * 2) * (1 - (value - low) / (high - low));
  const period = periodText(first.time, latest.time, options);
  const summary = words.summary(label, period, ordered.map(textOf).join(', '));
  const rules = flat ? [height / 2] : [EDGE, height - EDGE];
  const scale = flat ? [high] : [high, low];

  /** The tip stands over the pointed measure's column and follows the plot if the page moves under it. */
  const point = (event: PointerEvent<SVGSVGElement>) => {
    const plot = event.currentTarget;
    const seen = plot.getBoundingClientRect();
    const drawn = seen.width / width;
    const at = nearestTo(
      (event.clientX - seen.left) / drawn,
      ordered.map((_, index) => x(index))
    );
    const measure = ordered[at];
    if (at === pointed || !measure) {
      return;
    }
    setPointed(at);
    const column = () => {
      const box = plot.getBoundingClientRect();
      return { x: box.left + x(at) * drawn, y: box.top, width: 0, height: box.height };
    };
    const value = [textOf(measure), unit].filter(Boolean).join(' ');
    void tip.open({
      payload: (
        <>
          {value} <span className={tooltipAside}>· {whenOf(measure, ordered, options)}</span>
        </>
      ),
      anchor: { getBoundingClientRect: column },
    });
  };
  const leave = () => {
    setPointed(undefined);
    tip.close();
  };

  return (
    <figure className="m-0 shrink-0" role="img" aria-label={summary}>
      <div className="flex gap-1.5">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          className="text-ink-2 block shrink-0 touch-none"
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={leave}
          onPointerUp={(event) => {
            if (event.pointerType !== 'mouse') {
              leave();
            }
          }}
        >
          {rules.map((at) => (
            <line key={at} x1="0" x2={width} y1={at} y2={at} stroke="var(--color-hairline)" />
          ))}
          {pointed !== undefined && (
            <line x1={x(pointed)} x2={x(pointed)} y1="0" y2={height} stroke="var(--color-line)" />
          )}
          {series.map((line, which) => (
            <g key={which === 0 ? 'first' : 'second'}>
              <polyline
                points={line.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {line.slice(0, -1).map((value, index) => (
                <circle
                  key={`${points[index]?.time ?? 0}-${String(index)}`}
                  cx={x(index)}
                  cy={y(value)}
                  r={index === pointed ? 3.25 : 1.75}
                  fill="currentColor"
                  stroke={index === pointed ? 'white' : 'none'}
                  strokeWidth="1.5"
                />
              ))}
              <circle
                cx={x(line.length - 1)}
                cy={y(line.at(-1) ?? low)}
                r="3.25"
                fill="var(--color-ink)"
                stroke="white"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>
        <TipGroupBubble group={tip} side="top" sideOffset={6} />
        <span
          aria-hidden="true"
          className={`text-muted flex min-w-[34px] flex-col text-[12px] leading-none ${flat ? 'justify-center' : 'justify-between'}`}
        >
          {scale.map((value) => (
            <span key={value}>{write(value)}</span>
          ))}
        </span>
      </div>
      <figcaption aria-hidden="true" className="text-muted mt-1 text-right text-[12px] leading-[1.3]">
        {period}
      </figcaption>
    </figure>
  );
}
