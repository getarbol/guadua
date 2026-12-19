import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LabelList,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BarShapeProps } from 'recharts';

import { tooltipAside, tooltipLook } from '../../components/tip/tooltip-styles';
import { formatNumber } from '../../format/numbers';
import type { ChatChartData } from '../types';

const TICK = { fontSize: 12, fill: 'var(--color-muted)' };
/** The tip stands at the top of the plot beside the pointer's column, so it never covers the values it names. */
const TIP = { position: { y: 0 }, offset: 10, isAnimationActive: false } as const;
/** The longest name written at a line's end; past it the name is cut, so the plot keeps most of the width. */
const NAME_LENGTH = 24;
/** The room a letter of a 12 px name takes, about: the plot leaves that much at its right for the names. */
const LETTER_WIDTH = 6.5;

/** A name as it is written at its line's end. */
function endName(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > NAME_LENGTH ? `${trimmed.slice(0, NAME_LENGTH - 1)}…` : trimmed;
}

/** A round step for about five intervals over a range: 1, 2 or 5 times a power of ten. */
function roundStep(range: number): number {
  const rough = Math.max(range, 1) / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const steps = [1, 2, 5, 10].map((factor) => factor * power);
  return steps.find((step) => step >= rough) ?? 10 * power;
}

/**
 * The marks of a line's scale, evenly spaced on a round step: a little under the lowest value (never under zero for
 * counts) to a little over the highest. Recharts spaces marks over whatever bounds it gets, so an uneven floor gave
 * uneven marks (16.050, 15.480, 14.680).
 */
function lineTicks(values: number[]): number[] {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const step = roundStep(high - low);
  const floored = Math.floor(low / step) * step;
  const floor = low >= 0 ? Math.max(0, floored) : floored;
  const ceiling = Math.ceil(high / step) * step + (high % step === 0 ? step : 0);
  const ticks: number[] = [];
  for (let tick = floor; tick <= ceiling + step / 2; tick += step) {
    ticks.push(Math.round(tick * 1e6) / 1e6);
  }
  return ticks;
}

/** The scale of a line chart over every value it draws: its marks and its bounds, from zero when it has none. */
function lineScale(points: ChatChartData['points']): { ticks: number[]; domain: [number, number] } {
  const plotted = points
    .flatMap((point) => [point.value, point.versus])
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const ticks = lineTicks(plotted.length > 0 ? plotted : [0]);
  return { ticks, domain: [ticks[0] ?? 0, ticks.at(-1) ?? 0] };
}

/**
 * The plot of a bar or line chart, with recharts: loaded on its own by `ChatChart` the first time an answer draws
 * one, so the chat never carries recharts until then.
 */
export default function ChartPlot({
  chart,
  locale,
  tall = false,
}: {
  chart: ChatChartData;
  locale: string;
  /** Drawn in a report, where it has the room of a page. */
  tall?: boolean;
}) {
  const points = [...chart.points];
  const latest = points.length - 1;
  const unit = chart.unit ? ` ${chart.unit.trim()}` : '';
  const written = (value: number) => formatNumber(value, { decimals: 2, locale });
  const versusEnd = points.findLastIndex((point) => point.versus !== undefined);
  // A line compares only when it names both lines: a second line nobody named would be a guess.
  const names =
    chart.kind === 'line' && chart.names && versusEnd !== -1
      ? { value: endName(chart.names.value), versus: endName(chart.names.versus) }
      : undefined;
  const endRoom = names
    ? 20 + Math.ceil(Math.max(names.value.length, names.versus.length) * LETTER_WIDTH)
    : 12;
  // Two names at one end would cover each other where the lines meet: the higher line's stands over its end, the
  // other's under it.
  const valueOver = (points[latest]?.value ?? 0) >= (points[versusEnd]?.versus ?? 0);
  const scale = lineScale(points);
  return (
    <div className={`${tall ? 'h-80' : 'h-56'} min-w-0`}>
      <ResponsiveContainer>
        {chart.kind === 'line' ? (
          <ComposedChart
            data={points}
            margin={{ top: 8, right: endRoom, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey="label" tick={TICK} axisLine={false} tickLine={false} tickMargin={8} />
            <YAxis
              tick={TICK}
              axisLine={false}
              tickLine={false}
              width="auto"
              allowDecimals={false}
              ticks={scale.ticks}
              tickFormatter={written}
              domain={scale.domain}
            />
            <Tooltip
              {...TIP}
              content={<ChartTip unit={unit} written={written} versusName={names?.versus} />}
              cursor={{ stroke: 'var(--color-line-2)', strokeDasharray: '2 3' }}
            />
            {names && (
              <Line
                dataKey="versus"
                stroke="var(--chart-secondary)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                isAnimationActive={false}
                connectNulls
                dot={false}
                activeDot={false}
                label={lineName(versusEnd, names.versus, valueOver ? 'under' : 'over', 'var(--color-muted)')}
              />
            )}
            {/* A flat wash under the line, never a gradient: it says where the values stand without a second mark. */}
            <Area
              dataKey="value"
              stroke="none"
              fill="var(--chart-primary-soft)"
              isAnimationActive={false}
              activeDot={false}
              tooltipType="none"
            />
            <Line
              dataKey="value"
              stroke="var(--chart-primary)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              isAnimationActive={false}
              dot={lineDot(latest)}
              activeDot={activeLineDot(latest)}
              label={
                names
                  ? lineName(latest, names.value, valueOver ? 'over' : 'under', 'var(--color-ink-2)')
                  : false
              }
            />
          </ComposedChart>
        ) : (
          <BarChart data={points} margin={{ top: 22, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
            <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey="label" tick={TICK} axisLine={false} tickLine={false} tickMargin={8} />
            <YAxis tick={TICK} axisLine={false} tickLine={false} width="auto" tickFormatter={written} />
            <Tooltip
              {...TIP}
              content={<ChartTip unit={unit} written={written} />}
              cursor={{ fill: 'var(--chart-primary-soft)', stroke: 'none', radius: 6 }}
            />
            <Bar
              dataKey="value"
              radius={[6, 6, 2, 2]}
              maxBarSize={40}
              isAnimationActive={false}
              shape={barShape(latest, 'var(--chart-primary-quiet)')}
              activeBar={barShape(latest, 'var(--chart-primary)')}
            >
              {/* The brand labels the data instead of asking for a legend: each bar says its figure over it. */}
              <LabelList dataKey="value" position="top" offset={6} content={barFigure(latest, written)} />
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

/** The line's dots: only the latest value is marked, in the chart's colour on a ring of the page. */
function lineDot(latest: number) {
  return function LineDot(props: { cx?: number; cy?: number; index?: number }) {
    if (props.index !== latest) {
      return <g key={props.index} />;
    }
    return (
      <circle
        key="latest"
        cx={props.cx}
        cy={props.cy}
        r={4.5}
        fill="var(--chart-primary)"
        stroke="var(--color-white)"
        strokeWidth={2.5}
      />
    );
  };
}

/** The dot under the pointer. The latest keeps its own: it is already the mark that stands out. */
function activeLineDot(latest: number) {
  return function ActiveLineDot(dot: { cx?: number; cy?: number; index: number }) {
    if (dot.index === latest) {
      return <g />;
    }
    return (
      <circle
        cx={dot.cx}
        cy={dot.cy}
        r={4}
        fill="var(--chart-primary)"
        stroke="var(--color-white)"
        strokeWidth={2.5}
      />
    );
  };
}

/** A line's name, written at its end and nowhere else: `over` its last point or `under` it. */
function lineName(end: number, name: string, side: 'over' | 'under', fill: string) {
  return function LineName(point: { x?: number | string; y?: number | string; index?: number }) {
    if (point.index !== end) {
      return <g key={point.index} />;
    }
    const x = Number(point.x ?? 0) + 10;
    const y = Number(point.y ?? 0) + (side === 'over' ? -6 : 15);
    return (
      <text key="name" x={x} y={y} fontSize={12} fill={fill}>
        {name}
      </text>
    );
  };
}

/** A bar's figure over it, in the tick's size: the latest in ink, the others muted. */
function barFigure(latest: number, written: (value: number) => string) {
  return function BarFigure(label: {
    x?: number | string;
    y?: number | string;
    width?: number | string;
    value?: unknown;
    index?: number;
  }) {
    if (typeof label.value !== 'number') {
      return <g key={label.index} />;
    }
    const x = Number(label.x ?? 0) + Number(label.width ?? 0) / 2;
    const y = Number(label.y ?? 0) - 7;
    const isLatest = label.index === latest;
    return (
      <text
        key={label.index}
        x={x}
        y={y}
        textAnchor="middle"
        fontSize={12}
        fontWeight={isLatest ? 500 : 400}
        fill={isLatest ? 'var(--color-ink)' : 'var(--color-muted)'}
      >
        {written(label.value)}
      </text>
    );
  };
}

/** A bar: the latest in the chart's colour, the others in `fill`. */
function barShape(latest: number, fill: string) {
  return function BarShape(bar: BarShapeProps) {
    return (
      <Rectangle
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
        radius={[6, 6, 2, 2]}
        fill={bar.index === latest ? 'var(--chart-primary)' : fill}
      />
    );
  };
}

/**
 * The value under the pointer, said as the trend of a measure says it: «148 mmHg · 4 dic», in Guadua's tip. On a line
 * that compares, what it is compared with follows, quieter: «184 llamadas · Semana pasada 150 · lun».
 */
function ChartTip({
  active,
  payload,
  label,
  unit,
  written,
  versusName,
}: {
  active?: boolean;
  payload?: { value?: number | string; dataKey?: unknown }[];
  label?: string | number;
  unit: string;
  written: (value: number) => string;
  versusName?: string | undefined;
}) {
  if (!active || !payload?.length) {
    return null;
  }
  const said = (key: string) => {
    const value = payload.find((entry) => entry.dataKey === key)?.value;
    return typeof value === 'number' ? written(value) : undefined;
  };
  const value = said('value');
  const versus = versusName ? said('versus') : undefined;
  return (
    <p className={tooltipLook}>
      {value !== undefined && `${value}${unit} `}
      <span className={tooltipAside}>
        {versus !== undefined && `· ${versusName} ${versus} `}· {label}
      </span>
    </p>
  );
}
