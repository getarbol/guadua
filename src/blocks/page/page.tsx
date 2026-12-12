import type { HTMLAttributes } from 'react';

import { joinClasses } from '../../components/parts';

/**
 * How wide a page's content runs:
 * - `list`: the whole width, for a list or a table that uses every column it gets;
 * - `read`: 820 px, for a record or settings read on their own (a line of 15 px stays under ~90 characters);
 * - `form`: 640 px, for a form on its own page (one column of fields, a label above each);
 * - `full`: the whole width with no gutter, for a page that lays out its own columns (a patient's record beside a
 *   panel). Its parts take {@link pageGutter} where they need it.
 */
export type PageWidth = 'list' | 'read' | 'form' | 'full';

/**
 * The space between a page and the edges of the screen: 16 px on a phone, 32 px on a computer. It is what `Page`
 * draws; give it to a part of a `full` page, or to a bar that bleeds to the edges with {@link pageBleed}.
 */
export const pageGutter = 'px-4 lg:px-8';

/**
 * Pulls a part of a page out to the screen's edges, over the gutter (`-mx-4 lg:-mx-8`): a sticky toolbar, a line of
 * tabs, a phone's list of rows. Add {@link pageGutter} when its content must still line up with the page's
 * (`${pageBleed} ${pageGutter}`); the tabs' own padding takes the place of it in a tab line. Only inside a `Page` whose
 * width is not `full`.
 *
 * @example
 * <div className={`sticky top-0 ${pageBleed} ${pageGutter}`}>…</div>
 */
export const pageBleed = '-mx-4 lg:-mx-8';

const WIDTHS: Record<PageWidth, string> = {
  list: '',
  read: 'max-w-[820px]',
  form: 'max-w-[640px]',
  full: '',
};

/**
 * The classes of a page's frame: the gutter, the room above and below, and the width. `Page` draws them; use this
 * where the page's root must be another element (a `form`, a router's outlet).
 *
 * @example
 * <form className={pageFrame('form')}>…</form>
 */
export function pageFrame(width: PageWidth = 'list'): string {
  if (width === 'full') {
    return 'min-w-0';
  }
  return joinClasses('min-w-0 pt-3 pb-12 lg:pt-0', pageGutter, WIDTHS[width]);
}

/**
 * The frame every page of a product sits in: the gutter Folium measured (16 px on a phone, 32 px on a computer), the
 * room under the phone's bar and at the foot, and the width of what it holds (`list`, `read`, `form`, `full`). A page
 * starts with it so its edges line up with every other page and a sticky bar can bleed to the screen's edges with
 * {@link pageBleed}. Content of a narrower width starts at the left, under the title, never centred.
 *
 * @example
 * <Page width="read">
 *   <PageHeading title="Ajustes" />
 *   …
 * </Page>
 */
export function Page({
  width = 'list',
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  /** How wide its content runs. `list` (the whole width) by default. */
  width?: PageWidth;
}) {
  return (
    <div {...props} data-page-width={width} className={joinClasses(pageFrame(width), className)}>
      {children}
    </div>
  );
}
