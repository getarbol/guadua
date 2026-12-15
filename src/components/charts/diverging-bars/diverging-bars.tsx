import { TipGroupBubble, useTipGroup } from '../../tip/tip';
import { useMeasuredWidth } from '../chart-scale';

/** One row: a name and how far it stands from the middle, below it (negative) or above it. */
export interface DivergingBar {
  key: string;
  label: string;
  /** The difference, in the unit `format` writes; null when unknown. */
  value: number | null;
  /** Drawn in the series' colour and its words in ink; the rest stay quiet. */
  emphasis?: boolean;
  /** The row in words, for the tip and a screen reader: «60–64 · aquí 12 % · país 9 % · +3 %». */
  description: string;
}

/** The words a {@link DivergingBars} writes on its own, over each side. */
export interface DivergingBarsLabels {
  less: string;
  more: string;
}

const LABELS: DivergingBarsLabels = { less: 'Menos', more: 'Más' };

/** A signed difference in percentage points, to one decimal: «+3 %», «−2,4 %», «0 %». */
function signedPercent(value: number | null): string {
  if (value === null) {
    return '—';
  }
  const magnitude = Math.round(Math.abs(value) * 10) / 10;
  if (magnitude === 0) {
    return '0 %';
  }
  return `${value > 0 ? '+' : '−'}${magnitude.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;
}

/**
 * Bars that grow left or right of a middle rule: how far each row stands from what it is compared with (a
 * population's share against the country's, a site against the average). The middle means equal; the scale is
 * symmetric and round. Rows with `emphasis` are drawn in the series' colour, the rest quiet. Every row is a stop for
 * the keyboard with its words. Born in Ambar's PGP board.
 *
 * @example
 * <DivergingBars label="Diferencia con el país" rows={ages} />
 */
export function DivergingBars({
  label,
  rows,
  format = signedPercent,
  labels,
}: {
  /** The chart's accessible name. */
  label: string;
  /** Top to bottom, as they are drawn. */
  rows: readonly DivergingBar[];
  /** How a difference and the scale are written. Default: signed whole percentage points. */
  format?: (value: number | null) => string;
  labels?: Partial<DivergingBarsLabels>;
}) {
  const words = { ...LABELS, ...labels };
  const tip = useTipGroup();
  const { ref, width } = useMeasuredWidth();
  const largest = Math.max(0, ...rows.map((row) => Math.abs(row.value ?? 0)));
  const limit = Math.max(20, Math.ceil((largest * 1.15) / 10) * 10);
  const pad = Math.max(48, format(limit).length * 7 + 8);
  const labelWidth = Math.max(42, ...rows.map((row) => row.label.length * 7 + 8));
  const w = Math.max(width, labelWidth + 160 + 2 * pad);
  const height = 44 + rows.length * 26;
  const middle = (w + labelWidth) / 2;
  const half = middle - labelWidth - 8 - pad;
  const x = (value: number) => middle + (half * value) / limit;
  // On a narrow column the half steps would touch their neighbours, so the scale keeps its ends and the middle.
  const ticks = half < 110 ? [-limit, 0, limit] : [-limit, -limit / 2, 0, limit / 2, limit];
  return (
    <div ref={ref} className="min-w-0 overflow-x-auto">
      <svg width={w} height={height} className="fill-muted block text-[12px]" role="group" aria-label={label}>
        <text x={middle - 8} y={12} textAnchor="end">
          {words.less}
        </text>
        <text x={middle + 8} y={12}>
          {words.more}
        </text>
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={x(tick)}
              x2={x(tick)}
              y1={18}
              y2={height - 20}
              className={tick === 0 ? 'stroke-ink' : 'stroke-hairline'}
            />
            <text x={x(tick)} y={height - 6} textAnchor="middle">
              {format(tick)}
            </text>
          </g>
        ))}
        {rows.map((row, index) => {
          const end = x(row.value ?? 0);
          const before = end < middle;
          const show = (event: { currentTarget: SVGGElement }) => {
            void tip.open({ anchor: event.currentTarget, payload: row.description });
          };
          return (
            <g
              key={row.key}
              transform={`translate(0 ${22 + index * 26})`}
              tabIndex={0}
              role="group"
              aria-label={row.description}
              onPointerEnter={show}
              onFocus={show}
              onPointerLeave={() => {
                tip.close();
              }}
              onBlur={() => {
                tip.close();
              }}
              className={`outline-none ${row.emphasis ? 'fill-ink' : 'fill-muted'}`}
            >
              <rect width={w} height={24} fill="transparent" />
              <text x={labelWidth} y={17} textAnchor="end">
                {row.label}
              </text>
              <rect
                x={Math.min(end, middle)}
                y={5}
                width={Math.abs(middle - end)}
                height={15}
                rx={3}
                className={row.emphasis ? 'fill-chart-primary' : 'fill-chart-primary-quiet'}
              />
              <text x={end + (before ? -6 : 6)} y={17} textAnchor={before ? 'end' : 'start'}>
                {format(row.value)}
              </text>
            </g>
          );
        })}
      </svg>
      <TipGroupBubble group={tip} side="top" />
    </div>
  );
}
