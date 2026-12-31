# Where state lives: TanStack Router, Query and Form

Guadua draws; it holds no data. A product drawn with it keeps its state where Folium keeps it, with the TanStack
libraries, and every piece of state has exactly one owner. A value with two owners (a record in the address and in a
`useState`, a save's error in the cache and in a `useState`) drifts: one copy changes and the other stays behind, and
the screen shows both. Before adding state, find its row below; when two rows seem to fit, the one higher up wins.

| State                                                                        | Owner                                | Where                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------- |
| What a reload, Back or a shared link must keep: search, filters, tab, dialog | The address (TanStack Router)        | The route's `validateSearch` ([address.md](address.md))          |
| What the server knows: records, lists                                        | TanStack Query, as reads             | One `queryOptions` per read, keys built in one file              |
| A write to the server: in flight, refused, accepted                          | TanStack Query, as mutations         | One `mutationOptions` per write, next to its reads               |
| What a person is typing into a form and whether it is valid                  | TanStack Form                        | `useAppForm` from `@arbol-ai/guadua/form` ([forms.md](forms.md)) |
| A preference of this device                                                  | `localStorage`                       | Beside the shell that reads it (a folded sidebar)                |
| Everything else: a menu open, «Copiado», a drag, a recording in progress     | The component (`useState`, `useRef`) | Beside the markup it moves                                       |

None of these libraries is a dependency of Guadua's components: they take values and callbacks. Two entries need one,
as an optional peer: `@arbol-ai/guadua/form` needs `@tanstack/react-form`, and `@arbol-ai/guadua/chat/assistant` needs
`@tanstack/react-query`, since it reads the assistant's own server, through the product's client.

## The address: TanStack Router

It owns what a person expects to survive a reload, Back or a link: [address.md](address.md) has the rules. Two
consequences for the rest:

- **A page never copies its search into `useState`.** It reads `Route.useSearch()` on every render. A choice made in a
  dialog is written to the address, and the page reads it back from there.
- **A value the address names may have a display cache, never a second owner.** It counts only while its id is the one
  the address names.

Router and Guadua meet in four places:

- **A link that looks like a button** keeps the router's element and takes Guadua's look from a recipe:
  `<Link to="/patients/new" className={button({ tone: 'ink' })}>`.
- **Moving between pages** asks the browser for a view transition of type `page` when the path changes to another
  screen, and the page area carries `page-frame`, so it fades through ([waiting.md](waiting.md)).
- **A page that loads** shows its `Skeleton` as its pending component, after 500 ms and for at least 400 ms
  (`defaultPendingMs: 500`, `defaultPendingMinMs: 400`), and `RefreshBar` while the router is loading.
- **A search box** is `SearchField` with `useSearchText`, which writes the address after the last key.

## Reads: TanStack Query

Everything the server answers is server state: the browser holds a copy that can go stale. Query owns that copy, its
freshness and its sharing between screens.

- **One read, one `queryOptions`.** The route's loader warms it (`ensureQueryData`) and the page reads it (`useQuery`)
  with the same options, so a page never waits twice for the same answer and never builds a key by hand.
- **Every key is built in one file**, each beginning with its resource, so a write refreshes every read of a resource
  with one prefix.
- **A read that fails shows its problem in place** (`EmptyState tone="error"`), never an empty list.
- **Freshness is a number per read, not a refetch by hand.** A write says what it changed and Query reads it again.
- **A list that changes its search keeps its rows**: `placeholderData: keepPreviousData`, then
  `useRefreshing(query.isPlaceholderData)` dims them in `RefreshingList` and shows `RefreshBar`
  ([waiting.md](waiting.md)).
- **Debounce a value before it becomes a key**, not the fetch: `useDebouncedValue`, so a word typed fast is one read.

## Writes: TanStack Query mutations

A write is server state too. A `useState` for «saving» and another for its error is a second owner of it.

- **One write, one `mutationOptions`,** next to the reads it changes. The component reads `isPending` for its
  `Button loading`, and `data` or `error` for its `FormProblem`; it never imports a key.
- **What a write changes is said once, in the write**, when the server accepted it. Invalidate what the screen under
  the dialog shows and await it, so a dialog that closes after saving closes on the new data.
- **Writes to one record run one after another** (`scope`), so a slow first answer cannot bring an old value back.
- **The refusal is the mutation's.** A dialog shows it and calls `mutation.reset()` each time it opens, so a problem
  from last time never greets the next one.
- **A question's work is the mutation:** `useAsk({ …, work: () => remove.mutateAsync(id) })` spins its button and says
  a refusal inside the dialog.
- **No optimistic updates for records that matter.** A record shows what the server stored, and a write waits with the
  spinner inside its button.

## Forms: TanStack Form

A form owns its fields' values, whether each is valid and when to say so ([forms.md](forms.md)). Its values never go
to the address or the cache while a person types. On sending, `onSubmit` calls `mutateAsync` with them; a refusal comes
back as the mutation's problem, shown in `FormProblem`, and the values stay as they were typed.

## Local state

`useState` belongs to what exists only on this screen, now: a menu open, «Copiado» for two seconds, a drag. When a
`useState` holds something the server answered, an id the address names or a field's value, it is in the wrong row.
