import type { ReactNode } from 'react';

import { joinClasses } from '../../components/parts';
import { RefreshBar, RefreshingList } from '../../components/refreshing/refreshing';
import { Page, pageBleed, pageGutter } from '../page/page';

/**
 * A list's toolbar: its search, its filters and, at the end, what acts on the whole list (a view switch, an export).
 * On a computer it is one row of 68 px that holds at the top while the list scrolls (a table's head sticks under it, at
 * `top-[68px]`); on a phone it wraps, the search on a line of its own, and holds under the shell's bar. It bleeds to the
 * screen's edges so rows pass under it, and it owns the gold line that runs along its foot while the next rows load
 * (`refreshing`, from `useRefreshing`). `phone="hidden"` leaves the phone without it (the search moved to a
 * `PhoneActionBar`), and the gold line then runs over the list.
 *
 * @example
 * <ListToolbar
 *   search={<SearchField box={searchBox} label="Buscar paciente" placeholder="Nombre o documento" clearLabel="Borrar" />}
 *   filters={<FilterPopover … />}
 *   refreshing={refreshing}
 * />
 */
export function ListToolbar({
  search,
  filters,
  end,
  sticky = true,
  refreshing = false,
  phone = 'shown',
  refreshLabel,
  className,
}: {
  /** The list's `SearchField`. None by default. */
  search?: ReactNode;
  /** Its filters (a `FilterPopover`, chips). None by default. */
  filters?: ReactNode;
  /** What acts on the whole list, at the right on a computer. None by default. */
  end?: ReactNode;
  /** Holds at the top while the list scrolls. `true` by default. */
  sticky?: boolean;
  /** The next rows are loading: the gold line runs along the toolbar's foot. `false` by default. */
  refreshing?: boolean;
  /** `hidden` draws no toolbar on a phone, only its gold line. `shown` by default. */
  phone?: 'shown' | 'hidden';
  /** What a screen reader hears while it refreshes. The `RefreshBar`'s words by default. */
  refreshLabel?: string;
  /** Classes after Guadua's, on the bar. */
  className?: string;
}) {
  const held = sticky ? 'sticky top-[60px] z-[4] lg:top-0' : 'relative';
  const shown = phone === 'hidden' ? 'max-lg:hidden' : 'flex';
  return (
    <>
      <div
        className={joinClasses(
          shown,
          held,
          pageBleed,
          pageGutter,
          'flex-wrap items-center gap-2.5 bg-white pt-2 pb-3 lg:flex lg:h-[68px] lg:flex-nowrap lg:gap-3 lg:py-0',
          className
        )}
      >
        {search !== undefined && (
          <div className="min-w-0 flex-[1_1_100%] lg:min-w-[220px] lg:flex-[0_1_340px] [&>*]:w-full">
            {search}
          </div>
        )}
        {filters !== undefined && <div className="min-w-0 flex-[1_1_auto] lg:flex-[0_1_auto]">{filters}</div>}
        {end !== undefined && <div className="ml-auto flex shrink-0 items-center gap-2.5">{end}</div>}
        <RefreshBar shown={refreshing} label={refreshLabel} />
      </div>
      {phone === 'hidden' && (
        // On a phone the toolbar is gone, and the gold line runs over the list instead.
        <div className="relative h-0 lg:hidden">
          <RefreshBar shown={refreshing} label={refreshLabel} />
        </div>
      )}
    </>
  );
}

/** The states a list can be in, and which of them `ListStates` shows. */
export interface ListStatesProps {
  /** How many rows the shown page holds. */
  itemCount: number;
  /** Why the list could not be read (a `ProblemState`); shown instead of everything else. None by default. */
  problem?: ReactNode;
  /** The list has nothing yet: what it will hold and the action that adds the first (an `EmptyState`). */
  empty?: ReactNode;
  /** A search or a filter left nothing (an `EmptyState` with «Quitar filtros»). `empty` by default. */
  noMatch?: ReactNode;
  /** A search or a filter is on, so an empty page is `noMatch`, not `empty`. `false` by default. */
  filtered?: boolean;
  /** The next rows are loading: what is shown stays and dims. `false` by default. */
  refreshing?: boolean;
  /** Under the rows: the `ListPager`. None by default. */
  pager?: ReactNode;
  /** Classes after Guadua's, on the dimming frame. */
  className?: string;
  /** The rows (a table on a computer, a list on a phone). */
  children?: ReactNode;
}

/**
 * Decides which of a list's states shows, so every list page answers the same way: the problem when it could not be
 * read; `noMatch` when a search or a filter left nothing; `empty` when there is nothing yet; else the rows and the
 * pager. While the next rows load what is shown stays in place and dims (`RefreshingList`), instead of turning into a
 * skeleton. Part of {@link ListPage}, for a list inside a page of its own (a tab of a record).
 *
 * @example
 * <ListStates itemCount={rows.length} empty={<EmptyState … />} refreshing={refreshing}>
 *   <Table … />
 * </ListStates>
 */
export function ListStates({
  itemCount,
  problem,
  empty,
  noMatch,
  filtered = false,
  refreshing = false,
  pager,
  className,
  children,
}: ListStatesProps) {
  const failed = problem !== undefined && problem !== null && problem !== false;
  const nothing = filtered ? (noMatch ?? empty) : empty;
  let shown: ReactNode = (
    <>
      {children}
      {pager}
    </>
  );
  if (failed) {
    shown = problem;
  } else if (itemCount === 0) {
    shown = nothing;
  }
  return (
    <RefreshingList refreshing={refreshing} className={className}>
      {shown}
    </RefreshingList>
  );
}

/**
 * A page that lists things, whole: its frame (`Page`), its heading, its toolbar, and the one state that applies (see
 * {@link ListStates}). Every list of a product then looks and answers the same, and a page says only what is its own:
 * its rows, its words, its actions. `overlays` (a «Nuevo paciente» dialog, a status line for a screen reader) are drawn
 * whatever the state, so an empty list can still open the dialog that adds the first.
 *
 * @example
 * <ListPage
 *   heading={<PageHeading title="Pacientes" count={total} action={newButton} phoneAction={newShort} />}
 *   toolbar={<ListToolbar search={<SearchField … />} filters={filters} refreshing={refreshing} />}
 *   problem={problem && <ProblemState kind={problemKindOf(problem)} onRetry={retry} />}
 *   empty={<EmptyState icon="users" title="Aún no hay pacientes" actions={newButton} />}
 *   noMatch={<EmptyState icon="search" title="Nada coincide" actions={clearButton} />}
 *   filtered={filtered}
 *   itemCount={rows.length}
 *   refreshing={refreshing}
 *   pager={<ListPager {...pager} … />}
 *   overlays={<NewPatientDialog … />}
 * >
 *   <PatientTable patients={rows} />
 * </ListPage>
 */
export function ListPage({
  heading,
  toolbar,
  overlays,
  className,
  ...states
}: ListStatesProps & {
  /** The page's `PageHeading`. */
  heading: ReactNode;
  /** The list's `ListToolbar`. None by default. */
  toolbar?: ReactNode;
  /** What is drawn whatever the state: dialogs, a status line. None by default. */
  overlays?: ReactNode;
}) {
  return (
    <Page width="list">
      {heading}
      {toolbar}
      <ListStates {...states} className={className} />
      {overlays}
    </Page>
  );
}
