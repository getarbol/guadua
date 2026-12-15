import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { plainLink } from '../../components/shell/nav-link';
import type { RenderLink } from '../../components/shell/nav-link';
import { Skeleton } from '../../components/skeleton/skeleton';
import { formatNumber } from '../../format/numbers';

/** One row of a {@link BreakdownList}. */
export interface BreakdownItem {
  /** Its key, unique in the list. */
  id: string;
  /** What the row counts: «Confirmadas», «WhatsApp», «Dra. Gómez». */
  label: string;
  /** Its figure; `null` when it has none (a rate of nothing): «Sin datos» and no bar. */
  value: number | null;
  /** Quiet words after the figure, already written by the product: «3 canceladas». */
  detail?: string;
  /** The address of what the row counts (`/appointments?status=confirmed`): the row is a link there. */
  href?: string;
}

/** The words a {@link BreakdownList} says on its own, in Spanish by default. */
export interface BreakdownListLabels {
  /** What the list says when no row has a value. */
  empty: string;
  /** A row with no figure. */
  noValue: string;
}

const LABELS: BreakdownListLabels = { empty: 'Sin datos en este periodo', noValue: 'Sin datos' };

const ROW = 'block w-full rounded-lg px-2 py-1.5';
const LINK =
  'cursor-pointer text-start transition-colors duration-150 hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

/** A row's words, figure and bar. */
function RowContent({
  item,
  figure,
  share,
  width,
}: {
  item: BreakdownItem;
  figure: string;
  share?: string;
  width: number;
}) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-3 text-[14px] leading-[1.4]">
        <span className="text-ink min-w-0 truncate">{item.label}</span>
        <span className="text-muted shrink-0">
          <span className="text-ink">{figure}</span>
          {share !== undefined && <span> · {share}</span>}
          {item.detail !== undefined && <span> · {item.detail}</span>}
        </span>
      </span>
      {/* The bar is a second reading of the figure, which is the data: a screen reader hears the figure. */}
      <span
        aria-hidden="true"
        className="bg-chart-primary-soft mt-1.5 block h-1.5 overflow-hidden rounded-full"
      >
        <span className="bg-chart-primary block h-full rounded-full" style={{ width: `${width * 100}%` }} />
      </span>
    </>
  );
}

/**
 * How a whole splits into its parts, as a list of meters: each row's name, its figure (and its share of the whole)
 * and a thin bar under it, the longest for the largest. The figure is the data and the bar a second reading of it, so
 * it reads at any width, on a phone too, where a pie (which Guadua does not draw) would squeeze its labels. Every
 * bar is one ink (docs/ui-system.md, "Any new chart"): a part is told by its name, never by a colour to match.
 *
 * A row with `href` is a link, through the product's `renderLink`, to what it counts. With nothing to show it says so; while `loading` it
 * draws its rows as they will stand: each row's name when `items` already holds it (the names rarely wait for the
 * figures), a line where the figure goes and the bar's empty track, so nothing moves when the figures arrive.
 *
 * @example
 * <BreakdownList
 *   label="Citas por estado"
 *   showShare
 *   items={[
 *     { id: 'confirmed', label: 'Confirmadas', value: 812, href: '/appointments?status=confirmed' },
 *     { id: 'cancelled', label: 'Canceladas', value: 64 },
 *   ]}
 * />
 */
export function BreakdownList({
  label,
  items,
  max,
  total,
  showShare = false,
  decimals = 1,
  locale,
  loading = false,
  renderLink = plainLink,
  labels,
  className,
}: {
  /** What the list breaks down, for a screen reader: «Citas por estado». */
  label: string;
  /** The rows, in the order they read: usually the largest first. */
  items: readonly BreakdownItem[];
  /** The value a full bar stands for (`1` for rates). Default: the largest value. */
  max?: number;
  /** The whole the shares are of. Default: the sum of the values. */
  total?: number;
  /** Writes each row's share of the whole after its figure. Default `false`. */
  showShare?: boolean;
  /** The most decimals a figure shows. Default 1. */
  decimals?: number;
  /** The locale the figures are written in. Default `es-CO`. */
  locale?: string;
  /** The figures are on their way: the rows' outline, named from `items` when it has them, else three. */
  loading?: boolean;
  /** Draws a row's link with the product's router, as the `Sidebar` takes it. A plain anchor by default. */
  renderLink?: RenderLink;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<BreakdownListLabels>;
  /** Classes for the list, after Guadua's. */
  className?: string;
}) {
  const words = { ...LABELS, ...labels };
  const where = locale ? { locale } : {};
  if (loading) {
    const rows: (string | null)[] = items.length > 0 ? items.map((item) => item.label) : [null, null, null];
    return (
      <ul
        role="status"
        aria-busy="true"
        aria-label={label}
        className={joinClasses('m-0 -mx-2 flex list-none flex-col gap-0.5 p-0', className)}
      >
        {rows.map((name, at) => (
          <li key={name ?? at} aria-hidden="true" className={ROW}>
            <span className="flex h-[1lh] items-center justify-between gap-3 text-[14px] leading-[1.4]">
              {name === null ? (
                <Skeleton width={`${[46, 58, 38][at % 3] ?? 46}%`} height={10} />
              ) : (
                <span className="text-ink min-w-0 truncate">{name}</span>
              )}
              <Skeleton width={24} height={10} />
            </span>
            <span className="bg-chart-primary-soft mt-1.5 block h-1.5 rounded-full" />
          </li>
        ))}
      </ul>
    );
  }
  const values = items.map((item) => item.value ?? 0);
  const largest = Math.max(0, ...values);
  if (largest === 0) {
    return <p className={joinClasses('text-muted m-0 text-[14px]', className)}>{words.empty}</p>;
  }
  const whole = total ?? values.reduce((sum, part) => sum + part, 0);
  const full = max ?? largest;
  return (
    <ul
      aria-label={label}
      className={joinClasses('m-0 -mx-2 flex list-none flex-col gap-0.5 p-0', className)}
    >
      {items.map((item) => {
        const { value } = item;
        const figure = value === null ? words.noValue : formatNumber(value, { decimals, ...where });
        const share =
          showShare && value !== null && whole > 0
            ? `${formatNumber((value / whole) * 100, { decimals: 0, ...where })} %`
            : undefined;
        const width = value === null ? 0 : Math.min(1, Math.max(0, value / full));
        const content: ReactNode = <RowContent item={item} figure={figure} share={share} width={width} />;
        return (
          <li key={item.id}>
            {item.href === undefined ? (
              <div className={ROW}>{content}</div>
            ) : (
              renderLink({ href: item.href, className: joinClasses(ROW, LINK), children: content })
            )}
          </li>
        );
      })}
    </ul>
  );
}
