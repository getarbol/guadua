import { useId, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { chartNumber, plotScale, steppedIndex, useMeasuredWidth } from '../chart-scale';

/** One bucket of time: a day, a month, a quarter or a semester. */
export interface PeriodBarsPoint {
  key: string;
  /** Its name under the axis: «ene 2026», «T1 2026», «3 ene». */
  label: string;
  /** What was realized, or projected at the recent pace. */
  value: number;
  /** What was expected in it; null or absent when unknown. */
  expected?: number | null;
  /** A bar at the recent pace rather than a realized one: drawn hatched. */
  projected?: boolean;
  /** The bucket in words, for the tip and a screen reader: «ene 2026 · realizado 1.250 · esperado 1.300». */
  description: string;
}

/** An agreed band, as percentages of the expected value; a null ceiling has it reach the top. */
export interface ChartBand {
  floor: number;
  ceiling: number | null;
}

const UPPER = 14;
const AXIS = 36;
const TICK_TEXT = 12;

/** How high a bucket reaches, with its expected value and the band's ceiling over it. */
function reachOf(point: PeriodBarsPoint, band: ChartBand | null | undefined): number {
  const expected = point.expected ?? null;
  if (expected === null) {
    return point.value;
  }
  const factor = band ? (band.ceiling ?? band.floor) / 100 : 1;
  return Math.max(point.value, expected, expected * factor);
}

/** The words of a bucket outside its band, when the chart marks it. */
export interface PeriodBarsStatusWords {
  under: string;
  over: string;
}

/** Whether a realized bucket stands under its band's floor or over its ceiling; a projected one is not judged. */
function standingOf(point: PeriodBarsPoint, band: ChartBand | null | undefined): 'under' | 'over' | null {
  const expected = point.expected ?? null;
  if (!band || expected === null || point.projected || point.value <= 0) {
    return null;
  }
  if (point.value < (expected * band.floor) / 100) {
    return 'under';
  }
  if (band.ceiling !== null && point.value > (expected * band.ceiling) / 100) {
    return 'over';
  }
  return null;
}

/** Where the band's ceiling sits for an expected value; without a ceiling the band runs to the top of the plot. */
function bandTopOf(expected: number, band: ChartBand, y: (value: number) => number): number {
  if (band.ceiling === null) {
    return UPPER;
  }
  return Math.max(UPPER, y((expected * band.ceiling) / 100));
}

/** A bar with round top corners from the axis up: the path a band's bar is drawn with, over the band's wash. */
function barPath(left: number, width: number, top: number, bottom: number): string {
  const radius = Math.min(4, width / 2, bottom - top);
  return `M${left} ${bottom} V${top + radius} a${radius} ${radius} 0 0 1 ${radius} ${-radius} h${width - 2 * radius} a${radius} ${radius} 0 0 1 ${radius} ${radius} V${bottom} Z`;
}

/**
 * What was realized against what was expected, bucket by bucket: a bar per bucket from zero, the expected value as a
 * short rule across it, and, with a `band`, the agreed band as a soft green strip from expected × floor to expected
 * × ceiling behind the bar. Projected buckets are hatched and a dashed gold rule marks where the projection starts.
 * The plot is one stop for the keyboard: arrows walk the buckets, the tip follows, and a screen reader hears each
 * bucket's words. With `statusWords`, a realized bucket under its band's floor or over its ceiling carries a dot of
 * its standing over its bar (amber ink under, coral over, as the band's other charts), and its words join the tip;
 * the chart's legend names the dots. Born in Ambar's PGP board.
 *
 * @example
 * <PeriodBars label="Ejecución por mes" points={months} band={{ floor: 90, ceiling: 110 }} />
 */
export function PeriodBars({
  label,
  points,
  band,
  format = chartNumber,
  statusWords,
}: {
  /** The chart's accessible name. */
  label: string;
  points: readonly PeriodBarsPoint[];
  band?: ChartBand | null;
  /** How the axis writes a value. */
  format?: (value: number) => string;
  /**
   * The words of a bucket outside its band: given, such buckets are marked with a dot and the words join their tip.
   * Leave it out where the page names no dot in a legend, so a colour never speaks without its word.
   */
  statusWords?: PeriodBarsStatusWords;
}) {
  const tip = useTipGroup();
  const hatch = useId();
  const live = useId();
  const { ref, width: measured } = useMeasuredWidth();
  const [active, setActive] = useState<number | null>(null);
  const width = Math.max(280, measured);

  const height = band ? 300 : 260;
  const { top, ticks } = plotScale(
    Math.max(1, ...points.map((point) => reachOf(point, band))) * (band ? 1.06 : 1.08)
  );
  const left = Math.max(48, ...ticks.map((tick) => format(tick).length * 7 + 8));
  const right = width - 12;
  const bottom = height - AXIS;
  const slot = (right - left) / Math.max(1, points.length);
  const bar = Math.min(24, Math.max(1, slot * 0.62));
  const y = (value: number) => bottom - ((bottom - UPPER) * Math.max(0, value)) / top;
  const labelWidth = Math.max(1, ...points.map((entry) => entry.label.length * 6 + 8));
  const every = Math.max(1, Math.ceil(points.length / (width < 700 ? 8 : 16)), Math.ceil(labelWidth / slot));
  const firstProjected = points.findIndex((point) => point.projected);
  const describe = (entry: PeriodBarsPoint) => {
    const standing = statusWords ? standingOf(entry, band) : null;
    return standing && statusWords ? `${entry.description} · ${statusWords[standing]}` : entry.description;
  };

  const point = (index: number, svg: SVGSVGElement) => {
    const chosen = points[index];
    if (!chosen) {
      return;
    }
    setActive(index);
    const column = () => {
      const box = svg.getBoundingClientRect();
      const scale = box.width / width;
      return {
        x: box.left + (left + slot * (index + 0.5)) * scale,
        y: box.top + y(reachOf(chosen, band)) * scale,
        width: 0,
        height: 0,
      };
    };
    void tip.open({ payload: describe(chosen), anchor: { getBoundingClientRect: column } });
  };
  const pointAt = (event: PointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget;
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * width;
    const index = Math.floor((x - left) / slot);
    if (index >= 0 && index < points.length && index !== active) {
      point(index, svg);
    }
  };
  const leave = () => {
    setActive(null);
    tip.close();
  };
  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = steppedIndex(event, active, points.length);
    const svg = event.currentTarget.querySelector('svg');
    if (next === null || !svg) {
      return;
    }
    event.preventDefault();
    point(next, svg);
  };
  const activePoint = active === null ? undefined : points[active];

  return (
    <div
      ref={ref}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the plot is one stop that the arrow keys walk, period by period
      tabIndex={0}
      role="group"
      aria-label={label}
      aria-describedby={live}
      onKeyDown={walk}
      onFocus={(event) => {
        const svg = event.currentTarget.querySelector('svg');
        if (svg && points.length > 0) {
          point(active ?? points.length - 1, svg);
        }
      }}
      onBlur={leave}
      className="focus-visible:outline-ink min-w-0 rounded-lg outline-none focus-visible:outline-2"
    >
      <svg
        width={width}
        height={height}
        fontSize={TICK_TEXT}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        className="block max-w-full touch-pan-y"
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        onPointerLeave={leave}
      >
        <defs>
          <pattern
            id={hatch}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="6" className="fill-chart-primary-soft" />
            <path d="M0 0 V6" className="stroke-chart-primary" strokeWidth="2" />
          </pattern>
        </defs>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="stroke-hairline" />
            <text x={left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted">
              {format(tick)}
            </text>
          </g>
        ))}
        {activePoint ? (
          <rect
            x={left + slot * (active ?? 0)}
            y={UPPER}
            width={slot}
            height={bottom - UPPER}
            rx="4"
            className="fill-paper"
          />
        ) : null}
        {points.map((entry, index) => (
          <PeriodBucket
            key={entry.key}
            entry={entry}
            x0={left + slot * index}
            slot={slot}
            bar={bar}
            bottom={bottom}
            band={band}
            hatch={hatch}
            y={y}
            labelled={index % every === 0}
            textY={height - 12}
            width={width}
            standing={statusWords ? standingOf(entry, band) : null}
          />
        ))}
        {firstProjected > 0 ? (
          <line
            x1={left + slot * firstProjected}
            x2={left + slot * firstProjected}
            y1={UPPER}
            y2={bottom}
            className="stroke-bloom"
            strokeDasharray="3 3"
          />
        ) : null}
        <line x1={left} x2={right} y1={bottom} y2={bottom} className="stroke-line-2" />
      </svg>
      <p id={live} className="sr-only" aria-live="polite">
        {activePoint ? describe(activePoint) : ''}
      </p>
      <TipGroupBubble group={tip} side="top" sideOffset={8} />
    </div>
  );
}

/** One bucket: the band behind it, its bar, its expected rule and, every few buckets, its name. */
function PeriodBucket({
  entry,
  x0,
  slot,
  bar,
  bottom,
  band,
  hatch,
  y,
  labelled,
  textY,
  width,
  standing,
}: {
  entry: PeriodBarsPoint;
  x0: number;
  slot: number;
  bar: number;
  bottom: number;
  band: ChartBand | null | undefined;
  hatch: string;
  y: (value: number) => number;
  labelled: boolean;
  textY: number;
  width: number;
  /** Under the band's floor or over its ceiling, when the chart marks it. */
  standing: 'under' | 'over' | null;
}) {
  const center = x0 + slot / 2;
  const expected = entry.expected ?? null;
  const inset = Math.min(2, slot / 4);
  const fill = entry.projected ? `url(#${hatch})` : 'var(--chart-primary)';
  return (
    <g>
      {band && expected !== null ? (
        <rect
          x={x0 + 1}
          y={bandTopOf(expected, band, y)}
          width={Math.max(1, slot - 2)}
          height={Math.max(0, y((expected * band.floor) / 100) - bandTopOf(expected, band, y))}
          className="fill-chart-band"
        />
      ) : null}
      {entry.value > 0 ? (
        <path d={barPath(center - bar / 2, bar, y(entry.value), bottom)} fill={fill} />
      ) : null}
      {expected === null ? null : (
        <>
          {/* A ring of the page around the rule keeps it readable where it crosses the bar. */}
          <line
            x1={x0 + inset}
            x2={x0 + slot - inset}
            y1={y(expected)}
            y2={y(expected)}
            className="stroke-white"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={x0 + inset}
            x2={x0 + slot - inset}
            y1={y(expected)}
            y2={y(expected)}
            className="stroke-ink"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
      {standing ? (
        <circle
          cx={center}
          cy={Math.min(y(entry.value), expected === null ? bottom : y(expected)) - 9}
          r="4"
          className={standing === 'over' ? 'fill-chart-status-over' : 'fill-chart-status-under'}
        />
      ) : null}
      {labelled ? (
        <text
          x={Math.min(center, width - entry.label.length * 3.5)}
          y={textY}
          textAnchor="middle"
          className="fill-muted"
        >
          {entry.label}
        </text>
      ) : null}
    </g>
  );
}
