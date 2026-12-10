# The address

The address bar is part of the interface. Whatever a person would expect to keep when they reload, press Back, open a
link in a new tab or send it to a colleague lives in the URL: the search they typed, the filters, the page of a list,
the section of a record, the view, the dialog that is open. Whatever only makes sense for the next few seconds does not.
This is the pattern [nuqs](https://nuqs.dev) made popular, written on TanStack Router's typed search params, so the
route stays the one owner of its address. Folium works this way; [state.md](state.md) says where every other kind of
state lives.

## What lives in the address

| State                            | Example                                   | Entry    | Why                                                            |
| -------------------------------- | ----------------------------------------- | -------- | -------------------------------------------------------------- |
| A list's search                  | `/patients?q=gomez`                       | replaces | Reload and Back keep it; typing does not pile up history       |
| A filter, a page of a list       | `?seenBy=me&page=2`                       | pushes   | Back returns to the list as it was                             |
| A section of a record or setting | `/patients/$patientId/medications`        | pushes   | The section is a child route; Back returns to the one before   |
| A view of one page               | `?view=transcript`                        | replaces | Reload keeps it; Back leaves the page instead of the view      |
| A dialog with its own work       | `?dialog=new`, `?dialog=edit&field=phone` | pushes   | Back closes it, Forward opens it again, a reload keeps it open |

What stays in memory, on purpose:

- **A question before an action** (archive, leave without saving): a confirmation must never come back on a reload or
  from a link.
- **Work in progress**: a form's values, a draft. They belong to the screen, never the address.
- **What exists only in this tab**: a menu drawer, a command palette, whether the sidebar is folded (`localStorage`).

## Never in the address

The URL ends up in the browser's history, in its sync, in the address bar of a shared screen, in a screenshot, and in
the access logs of every hop. So it holds **names and ids only**: a dialog's name, a tab's name, an enum value, an
opaque id the server created. Never a person's name or document, never anything a person wrote, never a token. In a
clinical product even a search for a name is better kept as a filter the server resolves.

## The shape of a page's search

Each route validates its search once, in `validateSearch`, the only place that knows what the page's address may say:

- **Unknown or malformed values drop out** instead of failing the page: `?dialog=nope` reads as no dialog.
- **The default leaves the address**: a record opens on `/patients/$patientId`, never on a `/summary` that only repeats
  the default. The address only says what differs.
- **A detail belongs to its dialog**: `field` survives only beside `dialog=edit`.
- **Text is trimmed and capped**, and `?q=1`, which the router reads as a number, is still text.

## A search box: `useSearchText` and `SearchField`

```tsx
import { SearchField, useSearchText } from '@arbol-ai/guadua';

const search = Route.useSearch();
const navigate = Route.useNavigate();
const box = useSearchText(search.q, (q) => {
  void navigate({ replace: true, search: (previous) => ({ ...previous, q, page: undefined }) });
});

<SearchField
  box={box}
  label="Buscar pacientes"
  placeholder="Nombre o documento"
  clearLabel="Borrar la búsqueda"
/>;
```

`useSearchText` gives the box its own text, so every key shows at once, and writes the address 300 ms after the last
key, replacing the entry it is on. It hands `undefined` for an empty box, so `?q=` leaves the address. When the address
changes on its own (Back, a link, «Quitar filtros»), the box shows what it says now; its own write coming back never
overwrites keys typed meanwhile. `SearchField` searches at once on Enter, empties on Escape in every browser, and its ✕
empties it and keeps the focus in the box. A new search usually starts the list again from its first page.

## A dialog in the address

Open it by pushing an entry (`navigate({ search: { ...previous, dialog: 'new' } })`), and close it by going back to the
entry it was opened over, so the history keeps no trace and Forward can open it again. A dialog that arrived with the
address (a shared link) has nothing to go back to: replace the address with the page alone. Every way out goes through
the same close: the ✕, «Cancelar», Escape, the backdrop, a swipe, a successful save. Keep the last value a dialog
opened with while it animates out, so it still has its words to fade with.

## A view: replace, in place

```tsx
void navigate({
  search: (previous) => ({ ...previous, view: next === 'note' ? undefined : next }),
  replace: true,
  resetScroll: false,
});
```

`replace` so Back leaves the page, `resetScroll: false` so the page does not jump.

## What must not happen when only the search changes

- **No page transition.** Animate only when the path changes to another screen; a view, a dialog or a section of the
  same record is not one. Dialogs bring their own motion.
- **No skeleton and no second read.** A list's loader names only the list's keys, so opening a dialog over it reads
  nothing.
- **No scroll to the top**: every navigation that only changes the search sends `resetScroll: false`.
- **No question about unsaved work.** A guard against leaving asks only when the path changes.

## Checking it

For every page that holds state in its address: do it, then reload (the same screen comes back); do it, then Back (a
dialog closes, a view stays, a search returns and its box says so); Forward after closing a dialog (it opens again);
open the address in a new tab (the same screen); put nonsense in the address (the page opens as if it were not there).
