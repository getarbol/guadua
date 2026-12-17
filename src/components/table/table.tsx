import { useRef } from 'react';
import type { ReactNode } from 'react';

import { BackToTop } from '../back-to-top/back-to-top';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { MoreRows } from '../more-rows/more-rows';
import { tableHeadRow, tableRowHover } from '../recipes';
import { Skeleton } from '../skeleton/skeleton';

/**
 * A column's head: its name, `align: 'end'` for a column of figures, which line up on their right edge, and `sortKey`
 * for a column the table can be ordered by (its head becomes a button that asks for that order).
 */
export interface TableHead {
  title: string;
  align?: 'start' | 'end';
  sortKey?: string;
}

/** The order a table is shown in: the column's `sortKey` and its direction, as `aria-sort` names them. */
export interface TableSort {
  key: string;
  direction: 'ascending' | 'descending';
}

/** The words a sortable head says on its own, for a screen reader: what pressing it will do. */
export interface TableLabels {
  /** The button's name, built from the column's title and the order it will ask for. */
  sortBy: (title: string, direction: TableSort['direction']) => string;
}

const TABLE_LABELS: TableLabels = {
  sortBy: (title, direction) =>
    `${title}, ordenar ${direction === 'ascending' ? 'de menor a mayor' : 'de mayor a menor'}`,
};

/**
 * A table of records that reads on a phone too. On a computer: a head on paper with rounded ends, set apart from the
 * rows, cells of 15 px
 * divided by hairlines, the whole row on paper under the pointer. Under 1024 px each row becomes a block: its lead cell
 * first, as the row's title, then every other cell under its own label, so nothing scrolls sideways.
 *
 *   <Table head={['Fecha', 'Medicamento', 'Dosis']}>
 *     <TableRow><TableCell label="Medicamento" lead>Losartán</TableCell>…</TableRow>
 *   </Table>
 *
 * A column of figures ends on the right on a computer: `{ title: 'Servicios', align: 'end' }` in `head` and
 * `align="end"` on its cells. On a phone every value stands after its label, as before.
 *
 * A column with a `sortKey` is ordered from its head: the product holds the order (`sort`, from the address when a
 * reload should keep it) and sorts its rows; the table only asks for it through `onSortChange`. The first press asks
 * ascending, the next the other way. The head is hidden on a phone, so a list a person orders there too offers the
 * order beside its filters as well.
 *
 * `stickyFirstColumn` is for a wide report: on a computer the table scrolls sideways inside its own frame and its
 * first column stays in place, so every row keeps its name in sight.
 */
export function Table({
  head,
  label,
  sort,
  onSortChange,
  stickyFirstColumn = false,
  stickyHead,
  more,
  backToTop = false,
  rise = true,
  loading,
  labels = TABLE_LABELS,
  children,
}: {
  head: readonly (string | TableHead)[];
  label?: string;
  /** The order the rows are in now; none when they keep their own. */
  sort?: TableSort;
  /** Asked when a sortable head is pressed, with the order it asks for. Without it no head is a button. */
  onSortChange?: (sort: TableSort) => void;
  /** On a computer, the table scrolls sideways in its frame and its first column stays in place. */
  stickyFirstColumn?: boolean;
  /**
   * The head stays in sight while the page scrolls: at the top, or `under-toolbar` below a sticky `ListToolbar`.
   * Ignored with `stickyFirstColumn`, whose frame scrolls instead of the page.
   */
  stickyHead?: 'top' | 'under-toolbar';
  /**
   * A list that grows as it scrolls: while `shown` is under `total` (or `hasMore` is true), the row after the last asks
   * `onReach` for the next page as it comes into view. Absent, the table draws what it is given.
   */
  more?: { shown: number; total?: number; hasMore?: boolean; onReach: () => void };
  /**
   * The way back to the table's start once the page has scrolled well down (`BackToTop`). Off by default: turn it on
   * for a list that grows as it scrolls, with `true` or its words.
   */
  backToTop?: boolean | { label?: string; screens?: number };
  /**
   * The rows rise into place one after another as they arrive (`rows-rise`), as every list does; a row added later
   * rises on its own. Off for a table whose rows are redrawn while the person reads it.
   */
  rise?: boolean;
  /**
   * The rows are on their way: this many rows of the table's own rows and cells, a line in each, under the head that is
   * already known, so the first rows land where the outline stood. The first column is the row's title (`lead`).
   */
  loading?: number;
  /** The words a sortable head says to a screen reader; Spanish by default. */
  labels?: TableLabels;
  children?: ReactNode;
}) {
  // The column's edge is `--sticky-edge`: a hairline only once the frame has scrolled under it (brand.css).
  const sticky = stickyFirstColumn
    ? 'ui-sticky-first lg:[&_td:first-child]:sticky lg:[&_td:first-child]:left-0 lg:[&_td:first-child]:z-[1] lg:[&_td:first-child]:bg-white lg:[&_td:first-child]:shadow-[inset_-1px_0_0_var(--sticky-edge)] lg:[&_th:first-child]:sticky lg:[&_th:first-child]:left-0 lg:[&_th:first-child]:z-[1] lg:[&_tr:hover>td:first-child]:bg-paper'
    : '';
  const start = useRef<HTMLDivElement>(null);
  const held = stickyHead !== undefined && !stickyFirstColumn;
  const headRow = held ? tableHeadRow({ underToolbar: stickyHead === 'under-toolbar' }) : '';
  const headCell = held
    ? ''
    : 'bg-paper text-muted h-10 px-3 text-[13px] font-medium whitespace-nowrap first:rounded-l-xl first:pl-4 last:rounded-r-xl';
  const table = (
    <table
      aria-label={label}
      className={`w-full border-separate border-spacing-0 text-left text-[15px] max-lg:block ${sticky}`}
    >
      <thead className="max-lg:hidden">
        <tr className={headRow}>
          {head.map((entry) => {
            const column: TableHead = typeof entry === 'string' ? { title: entry } : entry;
            const { sortKey } = column;
            const sortable = sortKey !== undefined && onSortChange !== undefined;
            const current = sortable && sort?.key === sortKey ? sort.direction : undefined;
            const end = column.align === 'end';
            return (
              <th
                key={column.title}
                scope="col"
                aria-sort={sortable ? (current ?? 'none') : undefined}
                className={`${headCell} ${end ? 'text-right' : ''}`}
              >
                {sortable ? (
                  <SortButton
                    title={column.title}
                    current={current}
                    end={end}
                    labels={labels}
                    onSort={(direction) => {
                      onSortChange({ key: sortKey, direction });
                    }}
                  />
                ) : (
                  column.title
                )}
              </th>
            );
          })}
        </tr>
        {/* A row on paper under the pointer would touch the head's paper and read as one piece with it. */}
        <tr aria-hidden="true">
          {/* It is the row's first cell too: it never wears the sticky column's edge, which drew a tick at its end. */}
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- an empty spacer, hidden from readers */}
          <td colSpan={head.length} className="h-1.5 p-0 shadow-none!" />
        </tr>
      </thead>
      <tbody
        className={`max-lg:block ${rise && loading === undefined ? 'rows-rise' : ''}`}
        aria-busy={loading === undefined ? undefined : true}
      >
        {loading === undefined ? children : <LoadingRows rows={loading} head={head} />}
      </tbody>
    </table>
  );
  const remaining =
    more !== undefined && (more.hasMore ?? (more.total !== undefined && more.shown < more.total));
  const back = backToTopOf(backToTop);
  return (
    // The frame scrolls sideways for a sticky first column, so the column has an edge to stay against.
    <div ref={start} className={`outline-none ${stickyFirstColumn ? 'lg:overflow-x-auto' : ''}`}>
      {table}
      {remaining && <MoreRows shown={more.shown} total={more.total} onReach={more.onReach} />}
      {back && <BackToTop target={start} label={back.label} screens={back.screens} />}
    </div>
  );
}

/** Widths of the outline's lines, so its rows read as different rows. */
const LINE_WIDTHS = ['72%', '58%', '84%', '64%', '76%', '52%'];

/** A table's rows while they are read: its own rows and cells, a line where each cell's words go. */
function LoadingRows({ rows, head }: { rows: number; head: readonly (string | TableHead)[] }) {
  const titles = head.map((entry) => (typeof entry === 'string' ? entry : entry.title));
  return Array.from({ length: rows }, (_, row) => (
    <TableRow key={row}>
      {titles.map((title, column) => (
        <TableCell key={title} label={title} lead={column === 0}>
          <span className="flex h-[1lh] items-center" aria-hidden="true">
            <Skeleton
              width={LINE_WIDTHS[(row + column) % LINE_WIDTHS.length] ?? '60%'}
              height={column === 0 ? 12 : 10}
            />
          </span>
        </TableCell>
      ))}
    </TableRow>
  ));
}

/** The way back's settings: none when it is off, its defaults for `true`. */
function backToTopOf(value: boolean | { label?: string; screens?: number }) {
  if (value === false) {
    return undefined;
  }
  if (value === true) {
    return {};
  }
  return value;
}

const ARROWS = { ascending: 'arrow-up', descending: 'arrow-down' } as const;

/**
 * A sortable head: its title and an arrow for the order it is in (a faint pair while it is not the order), as a
 * button the width of its words. Its name says what pressing it asks for; `aria-sort` on the head says the state.
 */
function SortButton({
  title,
  current,
  end,
  labels,
  onSort,
}: {
  title: string;
  current: TableSort['direction'] | undefined;
  end: boolean;
  labels: TableLabels;
  onSort: (direction: TableSort['direction']) => void;
}) {
  const next = current === 'ascending' ? 'descending' : 'ascending';
  const arrow = current === undefined ? 'chevrons-up-down' : ARROWS[current];
  return (
    <Button
      aria-label={labels.sortBy(title, next)}
      onClick={() => {
        onSort(next);
      }}
      className={`hover:text-ink focus-visible:outline-ink -mx-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        current === undefined ? '' : 'text-ink'
      } ${end ? 'flex-row-reverse' : ''}`}
    >
      {title}
      <Icon name={arrow} className={current === undefined ? 'text-faint' : ''} />
    </Button>
  );
}

/** A row; `link` turns it to paper under the pointer, for a row that opens its record (a link inside it fills it). */
export function TableRow({ children, link = false }: { children: ReactNode; link?: boolean }) {
  return (
    <tr
      className={`max-lg:border-hairline max-lg:flex max-lg:flex-col max-lg:border-b max-lg:px-0.5 max-lg:py-3 ${
        link ? `relative ${tableRowHover}` : ''
      }`}
    >
      {children}
    </tr>
  );
}

/**
 * A cell. `label` is its column's name, said before it on a phone. `lead` is the row's title (on a phone it comes
 * first, larger); `figures` sets a number in Funnel Display at 16 px; `nowrap` keeps a date on one line; `align="end"`
 * lines a figure up on the right on a computer, under its head's `align: 'end'`.
 */
export function TableCell({
  label,
  lead = false,
  figures = false,
  nowrap = false,
  align = 'start',
  children,
}: {
  label: string;
  lead?: boolean;
  figures?: boolean;
  nowrap?: boolean;
  align?: 'start' | 'end';
  children: ReactNode;
}) {
  const desk =
    'lg:border-b lg:border-hairline lg:px-3 lg:py-[13px] lg:align-top lg:leading-[1.45] lg:first:pl-4';
  if (lead) {
    return (
      <td
        className={`${desk} text-ink font-medium max-lg:order-first max-lg:block max-lg:pb-1.5 max-lg:text-[16px]`}
      >
        {children}
      </td>
    );
  }
  return (
    <td
      data-label={label}
      className={`${desk} max-lg:before:text-muted max-lg:relative max-lg:block max-lg:min-h-[26px] max-lg:py-[3px] max-lg:pl-28 max-lg:before:absolute max-lg:before:top-[5px] max-lg:before:left-0 max-lg:before:w-[104px] max-lg:before:text-[13px] max-lg:before:leading-[1.4] max-lg:before:content-[attr(data-label)] max-lg:empty:hidden ${
        figures
          ? 'figures text-ink text-[16px] font-normal max-lg:before:font-sans lg:whitespace-nowrap'
          : 'text-ink-2'
      } ${nowrap ? 'lg:whitespace-nowrap' : ''} ${align === 'end' ? 'lg:text-right' : ''}`}
    >
      {children}
    </td>
  );
}
