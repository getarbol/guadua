import { CHART_STATUS_FILL } from '../chart-scale';
import type { ChartStatus } from '../chart-scale';

/** One entry of a legend: how its mark looks in the chart, and its words. */
export interface ChartLegendItem {
  /**
   * The mark: `bar` a bar of the series; `line` its line; `secondary` what it is compared with; `rule` an expected
   * value; `dashed` a target; `band` the agreed band; `hatch` a projected bar; `dot` a standing; `partial` a period
   * still open.
   */
  mark: 'bar' | 'line' | 'secondary' | 'rule' | 'dashed' | 'band' | 'hatch' | 'dot' | 'partial';
  /** For a dot: the standing it stands for. */
  status?: ChartStatus;
  label: string;
}

const MARKS: Record<Exclude<ChartLegendItem['mark'], 'dot' | 'hatch'>, string> = {
  bar: 'size-[11px] rounded-[3px] bg-chart-primary',
  line: 'h-0.5 w-3.5 bg-chart-primary',
  secondary: 'h-0.5 w-3.5 bg-chart-secondary',
  rule: 'h-0.5 w-3.5 bg-ink',
  dashed: 'h-0 w-4 border-t-2 border-dashed border-ink',
  band: 'size-[11px] rounded-[3px] border border-chart-band-edge bg-chart-band',
  partial: 'size-2.5 rounded-full border-2 border-muted bg-white',
};

/** The hatch of a projected bar, drawn as a few strokes rather than a pattern so it needs no id. */
function HatchMark() {
  return (
    <svg aria-hidden="true" width="10" height="12" viewBox="0 0 10 12" className="shrink-0">
      <rect width="10" height="12" rx="2" className="fill-chart-primary-soft" />
      {[-6, -1, 4, 9].map((x) => (
        <line key={x} x1={x} y1="12" x2={x + 6} y2="0" className="stroke-chart-primary" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function LegendMark({ item }: { item: ChartLegendItem }) {
  if (item.mark === 'hatch') {
    return <HatchMark />;
  }
  if (item.mark === 'dot') {
    return (
      <i
        aria-hidden="true"
        className={`size-2.5 rounded-full ${CHART_STATUS_FILL[item.status ?? 'within']}`}
      />
    );
  }
  return <i aria-hidden="true" className={`inline-block ${MARKS[item.mark]}`} />;
}

/**
 * What each mark of a chart means, written beside a small copy of it, on one line that wraps. A chart whose marks are
 * not named on the data has one, so no colour or texture speaks without its word.
 *
 * @example
 * <ChartLegend items={[{ mark: 'bar', label: 'Realizado' }, { mark: 'rule', label: 'Esperado' }]} />
 */
export function ChartLegend({
  items,
  label = 'Leyenda',
}: {
  items: readonly ChartLegendItem[];
  /** The list's accessible name. Default «Leyenda». */
  label?: string;
}) {
  return (
    <ul
      aria-label={label}
      className="text-ink-2 m-0 flex list-none flex-wrap gap-x-[18px] gap-y-2 p-0 text-[13px]"
    >
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          <LegendMark item={item} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
