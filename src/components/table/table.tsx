import type { ReactNode } from 'react';

import { tableRowHover } from '../recipes';

/** A column's head: its name, and `align: 'end'` for a column of figures, which line up on their right edge. */
export interface TableHead {
  title: string;
  align?: 'start' | 'end';
}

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
 */
export function Table({
  head,
  label,
  children,
}: {
  head: readonly (string | TableHead)[];
  label?: string;
  children: ReactNode;
}) {
  return (
    <table
      aria-label={label}
      className="w-full border-separate border-spacing-0 text-left text-[15px] max-lg:block"
    >
      <thead className="max-lg:hidden">
        <tr>
          {head.map((entry) => {
            const column = typeof entry === 'string' ? { title: entry } : entry;
            return (
              <th
                key={column.title}
                scope="col"
                className={`bg-paper text-muted h-10 px-3 text-[13px] font-medium whitespace-nowrap first:rounded-l-xl first:pl-4 last:rounded-r-xl ${
                  column.align === 'end' ? 'text-right' : ''
                }`}
              >
                {column.title}
              </th>
            );
          })}
        </tr>
        {/* A row on paper under the pointer would touch the head's paper and read as one piece with it. */}
        <tr aria-hidden="true">
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- an empty spacer, hidden from readers */}
          <td colSpan={head.length} className="h-1.5 p-0" />
        </tr>
      </thead>
      <tbody className="max-lg:block">{children}</tbody>
    </table>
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
