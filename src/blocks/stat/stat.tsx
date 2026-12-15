import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { Skeleton } from '../../components/skeleton/skeleton';
import { formatNumber } from '../../format/numbers';

/** How large a {@link Stat}'s figure is: 22 px in a card or a cell, or 28 px light for a page's headline figures. */
export type StatSize = 'md' | 'lg';

const FIGURE: Record<StatSize, string> = {
  md: 'figures text-ink text-[22px] leading-[1.2]',
  lg: 'figures text-ink text-[28px] leading-[1.1] font-light',
};

/**
 * One figure a person reads (docs/ui-system.md, "The trend of a measure"): its name at 13 px, the figure in Funnel
 * Display with its unit beside it, how it moved at the right (a `Sparkline`), and under both a quiet line: when it was
 * counted, and how much it changed, written with its sign and what it is counted from («+7 desde el 14 sept»). The
 * change has no colour and no arrow: whether a rise is good is not the interface's to say.
 *
 * A number `value` is written in the locale (`es-CO`: «1.284», «7,4»); text is shown as given («148/92»).
 *
 * @example
 * <Stat
 *   label="Presión arterial"
 *   value="139/88"
 *   unit="mmHg"
 *   trend={<Sparkline label="Presión arterial" unit="mmHg" points={points} />}
 *   note="18 jun"
 *   change="+7/+4"
 *   since="desde el 14 sept"
 * />
 */
export function Stat({
  label,
  value,
  unit,
  trend,
  note,
  change,
  since,
  size = 'md',
  decimals = 1,
  locale,
  loading = false,
  className,
}: {
  /** What the figure is: «Peso», «Consultas este mes». */
  label: ReactNode;
  /** The figure: a number, written in the locale, or text shown as it is. */
  value: number | string;
  /** Its unit, after the figure in the label's quiet grey: «kg», «mmHg», «%». */
  unit?: ReactNode;
  /** How it moved, at the right: a `Sparkline`. */
  trend?: ReactNode;
  /** When it was counted or taken, under the figure: «18 jun», «hoy». */
  note?: ReactNode;
  /** How much it changed, with its sign (a true minus, U+2212): «+7», «−0,5». In ink, medium, never coloured. */
  change?: ReactNode;
  /** What the change is counted from: «desde el 14 sept». */
  since?: ReactNode;
  /** `md` (22 px, the default) in a card or a cell; `lg` (28 px, light) for a page's headline figures. */
  size?: StatSize;
  /** The most decimals a number `value` shows. Default 1. */
  decimals?: number;
  /** The locale a number `value` is written in. Default `es-CO`. */
  locale?: string;
  /** The figure is on its way: its name stays and a line holds the figure's room, at the figure's own height. */
  loading?: boolean;
  /** Classes for the figure's block, after Guadua's. */
  className?: string;
}) {
  const figure =
    typeof value === 'number' ? formatNumber(value, { decimals, ...(locale ? { locale } : {}) }) : value;
  const hasFoot = note !== undefined || change !== undefined;
  return (
    <div
      className={joinClasses('grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3', className)}
    >
      <div className="min-w-0">
        <div className="text-muted text-[13px] leading-[1.4]">{label}</div>
        <div className="text-muted flex flex-wrap items-baseline gap-x-[5px] text-[13px]">
          {loading ? (
            <span className={`${FIGURE[size]} flex h-[1lh] items-center`} aria-hidden="true">
              <Skeleton width={size === 'lg' ? 72 : 56} height={size === 'lg' ? 18 : 14} />
            </span>
          ) : (
            <span className={FIGURE[size]}>{figure}</span>
          )}
          {loading ? null : unit}
        </div>
      </div>
      {trend !== undefined && <div className="shrink-0">{trend}</div>}
      {hasFoot && (
        <div className="text-muted col-span-full mt-1 text-[13px] leading-[1.4]">
          {note}
          {note !== undefined && change !== undefined && ' · '}
          {change !== undefined && <span className="text-ink font-medium">{change}</span>}
          {change !== undefined && since !== undefined && ' '}
          {change !== undefined && since}
        </div>
      )}
    </div>
  );
}

/** The columns of a tiled {@link StatGrid}, as the width allows. */
const COLUMNS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

/**
 * Several {@link Stat}s together. `list` (the default) stacks them divided by hairlines, as a card of a patient's
 * measures reads them; `tiles` sets them side by side in up to four columns, as a report's headline figures. It draws no card: put it in a `card` when it is one.
 *
 * @example
 * <section className={card}>
 *   <h3 className={cardTitle}>Medidas</h3>
 *   <StatGrid>
 *     <Stat label="Peso" value={72.4} unit="kg" … />
 *     <Stat label="Presión arterial" value="139/88" unit="mmHg" … />
 *   </StatGrid>
 * </section>
 */
export function StatGrid({
  layout = 'list',
  columns = 3,
  label,
  className,
  children,
}: {
  /** `list` (the default): rows divided by hairlines. `tiles`: side by side. */
  layout?: 'list' | 'tiles';
  /** For `tiles`: the most columns, as the width allows. Default 3. */
  columns?: keyof typeof COLUMNS;
  /** Names the group for a screen reader when no heading does: «Cifras del mes». */
  label?: string;
  /** Classes for the group, after Guadua's. */
  className?: string;
  /** Its `Stat`s. */
  children: ReactNode;
}) {
  const look =
    layout === 'list'
      ? '[&>*]:border-hairline grid [&>*]:border-t [&>*]:py-3 [&>*:first-child]:border-t-0 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0'
      : joinClasses('grid gap-x-6 gap-y-5', COLUMNS[columns]);
  return (
    <div role="group" aria-label={label} className={joinClasses(look, className)}>
      {children}
    </div>
  );
}
