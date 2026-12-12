import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';

/**
 * How the properties of a {@link PropertyList} read:
 *
 * - `stacked`: the label (13 px, muted) over its value (15 px), in one to three columns: a record's data in a card,
 *   an institution's settings.
 * - `inline`: label and value on one line, the value at the end, rows divided by hairlines: an invoice's dates and
 *   totals, a side panel's facts.
 * - `row`: the facts under a record's name, as Folium's chart heads write them: a small-caps label over each value,
 *   in pairs while the list is narrow and on one line divided by hairlines once it has 600 px.
 */
export type PropertyListLayout = 'stacked' | 'inline' | 'row';

/** The words a {@link PropertyList} says on its own, in Spanish by default. */
export interface PropertyListLabels {
  /** What a property with no value shows, faint: never a dash, which reads as «none». */
  empty: string;
}

const LABELS: PropertyListLabels = { empty: 'Sin definir' };

interface ListContext {
  layout: PropertyListLayout;
  labels: PropertyListLabels;
}

const PropertyListContext = createContext<ListContext>({ layout: 'stacked', labels: LABELS });

/** The columns of a stacked list as the width allows: one on a phone, more from `sm` and `lg`. */
const COLUMNS = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
} as const;

const LIST: Record<PropertyListLayout, string> = {
  stacked: 'm-0 grid gap-x-6 gap-y-4',
  inline: 'm-0 grid',
  row: 'm-0 grid grid-cols-2 gap-x-6 gap-y-5 @min-[600px]:flex @min-[600px]:gap-0',
};

const PROPERTY: Record<PropertyListLayout, string> = {
  stacked: 'min-w-0',
  inline:
    'border-hairline flex min-h-11 items-baseline justify-between gap-4 border-b py-2.5 last:border-b-0',
  row: 'min-w-0 @min-[600px]:border-line @min-[600px]:border-l @min-[600px]:px-7 @min-[600px]:first:border-l-0 @min-[600px]:first:pl-0 @min-[600px]:last:pr-0',
};

const TERM: Record<PropertyListLayout, string> = {
  stacked: 'text-muted text-[13px] leading-[1.4]',
  inline: 'text-muted shrink-0 text-[14px] leading-[1.4]',
  row: 'text-faint text-[12px] leading-[1.4] font-medium tracking-[0.14em] uppercase',
};

const VALUE: Record<PropertyListLayout, string> = {
  stacked: 'text-ink m-0 mt-0.5 text-[15px] leading-[1.4] break-words',
  inline: 'text-ink m-0 min-w-0 text-end text-[14px] leading-[1.4] break-words',
  row: 'text-ink m-0 mt-1.5 truncate text-[15px] leading-[1.4]',
};

/**
 * A record's properties as labels and values: one `<dl>`, which a screen reader reads as pairs. Pick the layout by
 * where it sits (see {@link PropertyListLayout}); every property of the list follows it. A property with no value
 * says «Sin definir», faint, so an empty field never reads as a zero or a «none».
 *
 * Use it for facts that are read, not edited: an edit happens in a dialog or a form. Under a record's name use
 * `RecordHeader`'s `facts`, which draws a `row` list.
 *
 * @example
 * <PropertyList columns={2}>
 *   <Property label="País">Colombia</Property>
 *   <Property label="Ciudad">{organization.city}</Property>
 * </PropertyList>
 *
 * <PropertyList layout="inline">
 *   <Property label="Emitida">4 dic 2026</Property>
 *   <Property label="Total">$ 1.240.000</Property>
 * </PropertyList>
 */
export function PropertyList({
  layout = 'stacked',
  columns = 1,
  labels,
  className,
  children,
}: {
  /** How each property reads. Default `stacked`. */
  layout?: PropertyListLayout;
  /** For `stacked`: the columns as the width allows (2 from `sm`, 3 from `lg`). Default 1. */
  columns?: keyof typeof COLUMNS;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<PropertyListLabels>;
  /** Classes for the list, after Guadua's: its place on the page (`mt-6`). */
  className?: string;
  /** Its `Property` items. */
  children: ReactNode;
}) {
  const list = (
    <dl className={joinClasses(LIST[layout], layout === 'stacked' && COLUMNS[columns], className)}>
      {children}
    </dl>
  );
  const context = useMemo(() => ({ layout, labels: { ...LABELS, ...labels } }), [layout, labels]);
  // A row list measures its own width, so it lays out the same in a page, a column or a panel.
  return (
    <PropertyListContext value={context}>
      {layout === 'row' ? <div className="@container min-w-0">{list}</div> : list}
    </PropertyListContext>
  );
}

/** Whether a property has a value to show. */
function hasValue(value: ReactNode): boolean {
  return value !== undefined && value !== null && value !== false && value !== '';
}

/**
 * One label and its value in a {@link PropertyList}, laid out as the list says. `wide` gives it the whole row while a
 * `row` list is narrow (a patient's name before their document and insurer), and at most 46 % of the line once it is
 * wide, so the facts after it keep their room.
 *
 * @example
 * <Property label="Teléfono"><a href="tel:+573001234567">300 123 4567</a></Property>
 */
export function Property({
  label,
  wide = false,
  className,
  children,
}: {
  /** The property's name, in sentence case: «Teléfono», «Aseguradora». */
  label: ReactNode;
  /** In a `row` list: the whole row while narrow, and the first place once wide. Default `false`. */
  wide?: boolean;
  /** Classes for the property's row. */
  className?: string;
  /** Its value: text, a link, a pill. Nothing (`null`, `undefined`, `false`, `''`) shows «Sin definir». */
  children?: ReactNode;
}) {
  const { layout, labels } = useContext(PropertyListContext);
  const value = hasValue(children) ? children : <span className="text-faint">{labels.empty}</span>;
  const span = wide && layout === 'row' ? 'col-span-2 @min-[600px]:max-w-[46%] @min-[600px]:shrink-0' : '';
  return (
    <div className={joinClasses(PROPERTY[layout], span, className)}>
      <dt className={TERM[layout]}>{label}</dt>
      <dd className={VALUE[layout]}>{value}</dd>
    </div>
  );
}
