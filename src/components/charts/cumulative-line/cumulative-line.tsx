import { useId, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { chartNumber, plotScale, steppedIndex, useMeasuredWidth } from '../chart-scale';

/** One step of an accumulated line: a day of the month, a month of the year. */
export interface CumulativePoint {
  key: string;
  /** Its name under the axis: «10 ene». */
  label: string;
  /** What has accumulated so far; null after the last measured step. */
  value: number | null;
  /** Where the target is by this step; null when unknown. */
  target: number | null;
  /** The agreed band around the target at this step; a null ceiling has it reach the top. */
  floor: number | null;
  ceiling: number | null;
  /** The step in words, for the tip and a screen reader. */
  description: string;
}

const UPPER = 12;
const AXIS = 34;
const TICK_TEXT = 12;

/** The steps that keep their name under the axis: every few, the last always, none too close to the end. */
function labelledSteps(
  points: readonly CumulativePoint[],
  every: number,
  near: (index: number) => boolean,
  chosen: readonly number[] | undefined
): number[] {
  return points.flatMap((_, index) => {
    const final = index === points.length - 1;
    const regular = chosen ? chosen.includes(index) : index % every === 0;
    return final || (regular && !near(index)) ? [index] : [];
  });
}

/** The line's last value: its dot and its figure, with a ring of the page that keeps it readable over the band. */
function LineEnd({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <>
      <circle cx={x} cy={y} r="4.5" className="fill-chart-primary stroke-white" strokeWidth="2" />
      <text
        x={x + 8}
        y={y + 4}
        className="fill-ink stroke-white font-semibold"
        strokeWidth={4}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {text}
      </text>
    </>
  );
}

/** The step being read: on the line when it has a value, on the target in ink when it has only that. */
function ActiveDot({ x, y, point }: { x: number; y: number; point: CumulativePoint }) {
  if (point.value === null && point.target === null) {
    return null;
  }
  const fill = point.value === null ? 'fill-ink' : 'fill-chart-primary';
  return <circle cx={x} cy={y} r={5} className={`${fill} stroke-white`} strokeWidth={2} />;
}

/** The highest a step reaches: its value, its target or its band's edge. */
function highestOf(point: CumulativePoint): number {
  const edge = point.ceiling ?? point.floor ?? 0;
  return Math.max(point.value ?? 0, point.target ?? 0, edge);
}

/**
 * What has accumulated against where it should be: the measured line in the series' colour up to the last measured
 * step, its value written at its end; the target as a dashed ink line to the end of the period; and the agreed band
 * as a soft green wedge around the target. The plot is one stop for the keyboard: arrows walk the steps, the tip and a
 * cursor follow, and a screen reader hears each step's words. Born in Ámbar's PGP board.
 *
 * @example
 * <CumulativeLine label="Ejecución acumulada del mes" points={days} />
 */
export function CumulativeLine({
  label,
  points,
  format = chartNumber,
  minimumTop = 1,
  labelled,
}: {
  /** The chart's accessible name. */
  label: string;
  points: readonly CumulativePoint[];
  /** How the axis and the line's end write a value. */
  format?: (value: number) => string;
  /** The scale reaches at least this high: 100 for a line of percentages. Default 1. */
  minimumTop?: number;
  /** The steps whose names are written under the axis; by default every few, by the room there is. */
  labelled?: readonly number[];
}) {
  const tip = useTipGroup();
  const live = useId();
  const { ref, width: measured } = useMeasuredWidth();
  const [active, setActive] = useState<number | null>(null);
  const width = Math.max(280, measured);
  const lastIndex = points.findLastIndex((point) => point.value !== null);
  const last = points[lastIndex];
  const hasTarget = points.some((point) => point.target !== null);

  const height = 260;
  const highest = Math.max(minimumTop, ...points.map(highestOf));
  const { top, ticks } = plotScale(highest * 1.05);
  const left = Math.max(46, ...ticks.map((tick) => format(tick).length * 7 + 8));
  const right = width - Math.max(64, format(last?.value ?? 0).length * 7 + 10);
  const bottom = height - AXIS;
  const span = Math.max(1, points.length - 1);
  const x = (index: number) =>
    points.length === 1 ? (left + right) / 2 : left + ((right - left) * index) / span;
  const y = (value: number) => bottom - ((bottom - UPPER) * Math.max(0, value)) / top;
  const line = (field: 'value' | 'target') =>
    points
      .flatMap((point, index) => {
        const value = point[field];
        return value === null ? [] : [`${x(index)},${y(value)}`];
      })
      .join(' ');
  const ceilingOf = (point: CumulativePoint) => (point.ceiling === null ? UPPER : y(point.ceiling));
  const wedge = [
    ...points.map((point, index) => `${x(index)},${ceilingOf(point)}`),
    ...points.map((point, index) => `${x(index)},${y(point.floor ?? 0)}`).toReversed(),
  ].join(' ');
  const every = Math.max(
    1,
    Math.ceil(points.length / (width < 640 ? 5 : 10)),
    Math.ceil((42 * span) / (right - left))
  );
  const marks = labelledSteps(points, every, (index) => right - x(index) < 38, labelled);
  const marker = (point: CumulativePoint) => y(point.value ?? point.target ?? 0);

  const point = (index: number, svg: SVGSVGElement) => {
    const chosen = points[index];
    if (!chosen) {
      return;
    }
    setActive(index);
    const where = () => {
      const box = svg.getBoundingClientRect();
      const scale = box.width / width;
      return { x: box.left + x(index) * scale, y: box.top + marker(chosen) * scale, width: 0, height: 0 };
    };
    void tip.open({ payload: chosen.description, anchor: { getBoundingClientRect: where } });
  };
  const pointAt = (event: PointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget;
    const box = svg.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * width;
    const index = Math.round(((at - left) / (right - left)) * span);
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
          point(active ?? Math.max(0, lastIndex), svg);
        }
      }}
      onBlur={leave}
      className="focus-visible:outline-ink min-w-0 overflow-hidden rounded-lg outline-none focus-visible:outline-2"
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
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="stroke-hairline" />
            <text x={left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted">
              {format(tick)}
            </text>
          </g>
        ))}
        {hasTarget && points.length > 1 ? <polygon points={wedge} className="fill-chart-band" /> : null}
        {hasTarget ? (
          <polyline
            points={line('target')}
            fill="none"
            className="stroke-ink"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        ) : null}
        {activePoint ? (
          <line x1={x(active ?? 0)} x2={x(active ?? 0)} y1={UPPER} y2={bottom} className="stroke-muted" />
        ) : null}
        <polyline
          points={line('value')}
          fill="none"
          className="stroke-chart-primary"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {last && last.value !== null ? (
          <LineEnd x={x(lastIndex)} y={y(last.value)} text={format(last.value)} />
        ) : null}
        {activePoint ? <ActiveDot x={x(active ?? 0)} y={marker(activePoint)} point={activePoint} /> : null}
        {marks.map((index) => (
          <text key={index} x={x(index)} y={height - 10} textAnchor="middle" className="fill-muted">
            {points[index]?.label}
          </text>
        ))}
      </svg>
      <p id={live} className="sr-only" aria-live="polite">
        {activePoint?.description ?? ''}
      </p>
      <TipGroupBubble group={tip} side="top" sideOffset={8} />
    </div>
  );
}
