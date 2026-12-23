import { useId } from 'react';
import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { useShellSettings } from '../../components/shell/shell-settings';

/** One group of {@link GroupedRows}: a day, a month, a status. */
export interface RowGroup<Item> {
  /** Stable and unique among the groups (`2026-12-04`). */
  key: string;
  /** Its name, as the person says it: «Hoy», «Jueves 4 de diciembre», «Jueves 5 de junio de 2025». */
  heading: ReactNode;
  /** How many it holds, when it is not `items.length` (a group cut by the page). `items.length` by default. */
  count?: number;
  items: readonly Item[];
}

/** The words of {@link GroupedRows}, in Spanish by default. */
export interface GroupedRowsLabels {
  /** How many a group holds, from the count as written: «3 consultas». */
  count: (written: string, count: number) => string;
}

const SPANISH: GroupedRowsLabels = {
  count: (written, count) => (count === 1 ? `${written} elemento` : `${written} elementos`),
};

/**
 * A list cut into groups inside one card: each group's heading on paper, its name in medium ink and how many it holds
 * after it, then its rows divided by hairlines. For a list read by when (a day's consultations, `groupByDay` from
 * `@arbol-ai/guadua/format`) or by a state. Each group is a `section` named by its heading, so a screen reader can jump
 * between them. The rows rise in on arrival (`rows-rise`); a row is whatever `renderItem` draws, usually a link over
 * the whole row (`hitBridge`).
 *
 * @example
 * <GroupedRows
 *   groups={groupByDay(consultations, (consultation) => consultation.startedAt)}
 *   itemKey={(consultation) => consultation.id}
 *   renderItem={(consultation) => <ConsultationRow consultation={consultation} />}
 *   labels={{ count: (written, count) => `${written} ${count === 1 ? 'consulta' : 'consultas'}` }}
 * />
 */
export function GroupedRows<Item>({
  groups,
  itemKey,
  renderItem,
  labels = SPANISH,
  className,
}: {
  groups: readonly RowGroup<Item>[];
  /** A row's stable key. */
  itemKey: (item: Item) => string;
  /** Draws a row. */
  renderItem: (item: Item) => ReactNode;
  /** The words, for another language or a noun of the product's. Spanish «elementos» by default. */
  labels?: GroupedRowsLabels;
  /** Classes after Guadua's, on the card. */
  className?: string;
}) {
  const { locale } = useShellSettings();
  const id = useId();
  const number = new Intl.NumberFormat(locale);
  return (
    <div
      className={joinClasses(
        'border-hairline rows-rise overflow-hidden rounded-[18px] border bg-white',
        className
      )}
    >
      {groups.map((group) => {
        const count = group.count ?? group.items.length;
        const headingId = `${id}-${group.key}`;
        return (
          <section key={group.key} aria-labelledby={headingId} className="border-hairline not-first:border-t">
            <h2
              id={headingId}
              className="border-hairline bg-paper text-muted m-0 flex flex-wrap items-baseline gap-x-1.5 border-b px-4 pt-[11px] pb-2.5 text-[14px] leading-[1.3] font-normal text-nowrap lg:px-5 lg:pt-3 lg:pb-[11px]"
            >
              <b className="text-ink font-medium">{group.heading}</b>
              <span>· {labels.count(number.format(count), count)}</span>
            </h2>
            <ul className="divide-hairline m-0 list-none divide-y p-0">
              {group.items.map((item) => (
                <li key={itemKey(item)}>{renderItem(item)}</li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
