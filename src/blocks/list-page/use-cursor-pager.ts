/** What a cursor-paged list answers about its neighbours: the platform's `pageInfo`. */
export interface CursorPageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  /** The cursor of the page after this one. */
  nextCursor?: string | null;
  /** The cursor of the page before this one. */
  previousCursor?: string | null;
}

/** Where a pager asks the product to go: the address's `cursor`, `direction` and `page` for the next read. */
export interface CursorTarget {
  /** The cursor to read from; `undefined` on the first page. */
  cursor: string | undefined;
  /** `backward` when going to the previous page; `undefined` (forward) otherwise. */
  direction: 'backward' | undefined;
  /** The number of the page it lands on, from 1, as the pager says it. */
  page: number;
}

/** What `ListPager` needs from a cursor-paged list, and whether a pager is worth drawing. */
export interface CursorPager {
  page: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** `true` when there is another page either way; a complete list needs no pager, only its count. */
  paged: boolean;
}

/**
 * Turns a list's `pageInfo` into a `ListPager`'s props: whether there is a page before and after, and what to do on
 * each. Going back asks for `direction: 'backward'` from the previous cursor and one page fewer (never under 1); going
 * on, the next cursor and one page more. The product writes `onNavigate`'s target into the address (with its search and
 * filters kept, the dialog dropped), so Back, a reload and a shared link land on the same page (docs/address.md).
 * Without `pageInfo` (the list has not answered) neither way is open.
 *
 * @example
 * const pager = useCursorPager({
 *   pageInfo: page?.pageInfo,
 *   page: search.page,
 *   onNavigate: (target) => void navigate({ search: (previous) => ({ ...listOnly(previous), ...target }) }),
 * });
 * <ListPager {...pager} count={page.data.length} noun={{ one: 'paciente', many: 'pacientes' }} busy={refreshing} />
 */
export function useCursorPager({
  pageInfo,
  page = 1,
  onNavigate,
}: {
  /** The list's answer about its neighbours; `undefined` before it answers. */
  pageInfo: CursorPageInfo | undefined;
  /** The page shown, from the address. 1 by default. */
  page?: number;
  /** Goes to another page. */
  onNavigate: (target: CursorTarget) => void;
}): CursorPager {
  const hasPrevious = pageInfo?.hasPreviousPage ?? false;
  const hasNext = pageInfo?.hasNextPage ?? false;
  const onPrevious = () => {
    onNavigate({
      cursor: pageInfo?.previousCursor ?? undefined,
      direction: 'backward',
      page: Math.max(1, page - 1),
    });
  };
  const onNext = () => {
    onNavigate({ cursor: pageInfo?.nextCursor ?? undefined, direction: undefined, page: page + 1 });
  };
  return { page, hasPrevious, hasNext, onPrevious, onNext, paged: hasPrevious || hasNext };
}
