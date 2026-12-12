import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { Tabs } from '../../components/tabs/tabs';
import type { TabItem } from '../../components/tabs/tabs';
import { pageBleed, pageGutter } from '../page/page';

/** The sections of a {@link RecordPage}, as `Tabs` takes them. */
export interface RecordPageTabs {
  /** Names the set for a screen reader: «Historia de Marta». */
  label: string;
  /** The section shown. */
  value: string;
  /** Called with the section chosen; leave it out when every tab is a link (`render`) and the address decides. */
  onValueChange?: (value: string) => void;
  /** The sections; a section that is its own address gives its router link in `render` (docs/address.md). */
  items: TabItem[];
  /**
   * Where the sticky line holds on a computer, in px from the top: 64 under `RecordHeader`'s compact bar (the
   * default), 0 for a head without it.
   */
  top?: number;
}

/**
 * A record's page: its head, the line of its sections that stays in view under the head's sticky bar while the page
 * scrolls, the shown section, and an aside beside it on a wide screen (a record's properties, a preview) that holds in
 * view too. On a narrower screen the aside follows the section. The page carries the workspace's padding (16 px on a
 * phone, 32 px on a computer: `pageGutter`), which `RecordHeader`'s bar and the tabs' hairline reach across to the edges.
 *
 * Sections that are addresses (a router's nested routes) give their links in `tabs.items[].render` and render the
 * route's outlet as `children`; sections that are panels give `onValueChange` and render the shown one.
 *
 * @example
 * <RecordPage
 *   header={<RecordHeader compactOnScroll title={fullName(patient)} … />}
 *   tabs={{
 *     label: `Historia de ${patient.givenName}`,
 *     value: section,
 *     items: SECTIONS.map((item) => ({ value: item, label: LABEL[item], render: <Link to={pathOf(item)} /> })),
 *   }}
 *   aside={<PropertyList>…</PropertyList>}
 *   asideLabel="Datos del paciente"
 * >
 *   <Outlet />
 * </RecordPage>
 */
export function RecordPage({
  header,
  tabs,
  aside,
  asideLabel,
  className,
  children,
}: {
  /** The record's head: a `RecordHeader`. */
  header: ReactNode;
  /** Its sections on a sticky line under the head. Without them the content follows the head. */
  tabs?: RecordPageTabs;
  /** What stays beside the content on a wide screen (from 1280 px): a record's properties, a preview. */
  aside?: ReactNode;
  /** Names the aside for a screen reader: «Datos del paciente». */
  asideLabel?: string;
  /** Classes for the page, after Guadua's: more room at its foot over a phone's action bar (`pb-32`). */
  className?: string;
  /** The shown section. */
  children: ReactNode;
}) {
  const top = tabs?.top ?? 64;
  const body =
    aside === undefined ? (
      children
    ) : (
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
        <div className="min-w-0">{children}</div>
        <aside
          aria-label={asideLabel}
          className={joinClasses('min-w-0 xl:sticky', tabs === undefined ? 'xl:top-20' : 'xl:top-[128px]')}
        >
          {aside}
        </aside>
      </div>
    );
  return (
    <div className={joinClasses('min-w-0 pb-14', pageGutter, className)}>
      {header}
      {tabs === undefined ? (
        <div className="mt-6 lg:mt-8">{body}</div>
      ) : (
        <Tabs
          label={tabs.label}
          value={tabs.value}
          onValueChange={tabs.onValueChange}
          items={tabs.items}
          sticky
          stickyTop={top}
          listClassName={`${pageBleed} mt-6 px-2.5 lg:mt-8 lg:px-[22px]`}
          panelClassName="@container mt-4 lg:mt-[22px]"
        >
          {body}
        </Tabs>
      )}
    </div>
  );
}
