import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BarShapeProps } from 'recharts';

import { tooltipAside, tooltipLook } from '../../components/tip/tooltip-styles';
import type { ChatChartData } from '../types';

const TICK = { fontSize: 12, fill: 'var(--color-muted)' };
/** The tip stands at the top of the plot beside the pointer's column, so it never covers the values it names. */
const TIP = { position: { y: 0 }, offset: 10, isAnimationActive: false } as const;

/**
 * The figure itself, with recharts: loaded on its own by `ChatChart` the first time an answer draws a chart, so the chat
 * never carries recharts until then.
 */
export default function ChartFigure({ chart }: { chart: ChatChartData }) {
  const points = [...chart.points];
  const latest = points.length - 1;
  const unit = chart.unit ? ` ${chart.unit.trim()}` : '';
  return (
    <figure className="min-w-0">
      <figcaption className="text-ink mb-3 text-[14px] font-medium">{chart.title}</figcaption>
      <div className="text-ink-2 h-56 min-w-0">
        <ResponsiveContainer>
          {chart.kind === 'line' ? (
            <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
              <CartesianGrid stroke="var(--color-hairline)" vertical={false} />
              <XAxis dataKey="label" tick={TICK} axisLine={false} tickLine={false} tickMargin={8} />
              <YAxis
                tick={TICK}
                axisLine={false}
                tickLine={false}
                width="auto"
                allowDecimals={false}
                tickCount={6}
                domain={[
                  (low: number) => Math.floor((low - 5) / 10) * 10,
                  (high: number) => Math.ceil((high + 5) / 10) * 10,
                ]}
              />
              <Tooltip {...TIP} content={<ChartTip unit={unit} />} cursor={{ stroke: 'var(--color-line)' }} />
              <Line
                dataKey="value"
                stroke="currentColor"
                strokeWidth={1.75}
                isAnimationActive={false}
                dot={lineDot(latest)}
                activeDot={activeLineDot(latest)}
              />
            </LineChart>
          ) : (
            <BarChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
              <CartesianGrid stroke="var(--color-hairline)" vertical={false} />
              <XAxis dataKey="label" tick={TICK} axisLine={false} tickLine={false} tickMargin={8} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} width="auto" />
              <Tooltip
                {...TIP}
                content={<ChartTip unit={unit} />}
                cursor={{ fill: 'var(--color-paper)', stroke: 'none' }}
              />
              <Bar
                dataKey="value"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
                isAnimationActive={false}
                shape={barShape(latest, 'var(--color-faint)')}
                activeBar={barShape(latest, 'var(--color-ink-2)')}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** The line's dots: only the latest value is marked, in ink. */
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
        fill="var(--color-ink)"
        stroke="white"
        strokeWidth={2}
      />
    );
  };
}

/** The dot under the pointer. The latest keeps its ink: it is already the mark that stands out. */
function activeLineDot(latest: number) {
  return function ActiveLineDot(dot: { cx?: number; cy?: number; index: number }) {
    if (dot.index === latest) {
      return <g />;
    }
    return <circle cx={dot.cx} cy={dot.cy} r={4} fill="currentColor" stroke="white" strokeWidth={2} />;
  };
}

/** A bar: the latest in ink, the others in `fill`. */
function barShape(latest: number, fill: string) {
  return function BarShape(bar: BarShapeProps) {
    return (
      <Rectangle
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
        radius={[4, 4, 0, 0]}
        fill={bar.index === latest ? 'var(--color-ink)' : fill}
      />
    );
  };
}

/** The value under the pointer, said as the trend of a measure says it: «148 mmHg · 4 dic», in Guadua's tip. */
function ChartTip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { value?: number | string }[];
  label?: string | number;
  unit: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }
  return (
    <p className={tooltipLook}>
      {payload[0]?.value}
      {unit} <span className={tooltipAside}>· {label}</span>
    </p>
  );
}
