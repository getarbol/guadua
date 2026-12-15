# Errors

Something will fail on every screen of every product: a service that does not answer, a session that ended, a page
the person may not open, a record that is gone, a phone without signal. A product drawn with Guadua says so the same
way everywhere, so a person who has seen one failure knows them all: what happened, in plain words; nothing they saved
is lost; and the one step that helps, first.

This page is the rule for every product. [Waiting](waiting.md) says what shows while something is on its way;
[Where state lives](state.md) says who owns a failure (Query for a read, the mutation for a write, Form for a field).

## The kinds

`problemKindOf(error)` reads the kind from whatever was thrown or answered: an HTTP status on the error, its `response`
or its `cause`; a stable code (`FORBIDDEN`, `…_NOT_FOUND`, `NETWORK_ERROR`); an OAuth error that asks to sign in again;
TanStack Router's `notFound()`; a `fetch` that never left. A product maps its own codes first and lets it read the
rest.

| Kind        | When                                                     | What it says                                         | Steps, in order                          |
| ----------- | -------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------- |
| `server`    | A 5xx, a service that did not answer, anything unknown   | «No se pudo cargar» · «Inténtalo de nuevo.»          | Try again · Go home · Sign out           |
| `offline`   | The browser says it has no connection, or `fetch` failed | «Sin conexión» · «Revisa tu conexión.»               | Try again · Go home · Sign out           |
| `session`   | A 401, a refresh that failed, `login_required`           | «Tu sesión terminó» · «Inicia sesión de nuevo.»      | Sign in (returning to the same address)  |
| `forbidden` | A 403, or a route whose permission the person lacks      | «Sin acceso» · «Pide acceso a un administrador.»     | Go home · Sign out                       |
| `notFound`  | A 404, `…_NOT_FOUND`, `notFound()`                       | «No se encontró» · «No existe en esta organización.» | Back to the list it belongs to (or home) |

- **Try again** is the one `ink` step when it is offered; otherwise the way back is.
- **Go home** is offered on every page but home itself.
- **Sign out** is the last, quiet step (`ghost`): the way out when trying again is not enough, never on `session`.
- **The reference** is the code support asks for (`WORKOS_UNAVAILABLE`, a request id), small, in mono, last, and only on
  `server` and `offline`: `ProblemState` leaves it out of the other kinds. Never a
  stack, a message from a library, a URL or anything a person typed.
- **The words are few and the same everywhere.** A title of two or three words and one short line with the step that
  helps: «Sin acceso» · «Pide acceso a un administrador.», «No se pudo cargar» · «Inténtalo de nuevo.». They are
  `ProblemState`'s own (`PROBLEM_LABELS_ES`, `PROBLEM_LABELS_EN` for English): a product passes them as they are and
  writes its own only to name what is missing («Sin acceso a esta organización»), never to explain the system, list
  cases («Si perteneces a varias organizaciones…»), blame or say «Oops». Never a status number or a code in the
  title or the line («Error 500 (INTERNAL_ERROR)»): a code goes in `reference`.

## Where it shows

A failure shows where the thing that failed would have been, never larger:

| What failed                            | How it shows                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| The read a page cannot exist without   | The whole page: `ProblemState full`, in the page's place, under the product's header           |
| The app itself, before its frame       | The same `ProblemState full`, centred on the whole screen                                      |
| A list, a panel or a tab inside a page | `ProblemState` (or `EmptyState tone="error" compact`) where its rows would be, with its retry  |
| A save, a delete, any write            | In the dialog or beside the button that sent it (`FormProblem`), or a toast for a quick action |
| A field                                | The field's own message (docs/forms.md)                                                        |

- A page that failed **names nothing**: its header shows the places but not the page's title, and the page shows no
  heading, tabs or actions of its own. The problem is the one thing on the screen.
- A failure is **never an empty list**: «Aún no hay pacientes» on a read that failed is a lie.
- A read that only failed to **refresh** keeps what it already shows; Query keeps the data and the page stays.
- **Never a toast for a read.** It disappears, and the page under it is still broken.

## The whole page

`ProblemState full` draws Arbol's tree, the same in every product, with one leaf telling what happened: the trunk and
branches draw themselves, the leaves open one after another, ink with an amber bloom. A failure (`server`) lets a
coral leaf fall, again and again; `offline` keeps it hanging on the branch, flickering like a signal; `session` leaves
the tree at rest, its leaves pale, waiting; `forbidden` draws it pale and still, there but out of reach; `notFound`
leaves only its dotted trace, with no leaves. The tree sways, barely. Then the title rises, the sentence, the steps and
the reference, each after the one before. Under reduced motion the tree is drawn whole and still and nothing moves.

Its steps come in two levels, so three never compete. The one that helps stands alone, large and in ink: try again
(`server`, `offline`), sign in (`session`), or else the way back. Under it, the ways out are quiet words with their
icon, divided by a hairline: back (`back`), another action, and sign out (`onSignOut`) last.

It is centred in the space the page would fill, with no box. On a phone the tree is smaller, the title 28 px, the step
that helps spans a thumb's reach, and the ways out stay on one line under it.

```tsx
<ProblemState
  full
  kind={problemKindOf(error)}
  renderLink={routerLink}
  back={{ href: '/', label: 'Ir al inicio' }}
  onRetry={retry}
  onSignIn={signIn}
  onSignOut={signOut}
  reference={code}
/>
```

## With TanStack Router and Query

The router owns a page's failure; Query owns the reads. Never a `useState` for an error, never an `isError` branch
that draws a whole page in a component, and never a `try`/`catch` around a read.

1. **A page reads before it shows.** Its loader calls `queryClient.ensureQueryData(...)` for every read the page cannot
   exist without, so the page arrives whole and a failure is thrown before it renders. `prefetchQuery` (which never
   throws) is for reads a page can do without, whose panels show their own problem.
2. **The route draws the failure.** Every route of the signed-in frame has an `errorComponent` that renders
   `ProblemState full`, so the header and the places stay. The root route has one for a failure before the frame.
   A route's permission refused in `beforeLoad` lands there too, as `forbidden`; `notFound()` thrown by a loader goes
   to `notFoundComponent`.
3. **A page with nothing to show throws.** A component that reads with `useQuery` and finds an error without data
   (a read that failed after the page opened) throws it, so the same `errorComponent` shows it. `useSuspenseQuery`
   does this by itself. A read that failed but kept its data does not throw.
4. **Trying again resets both.** The error component resets Query's error boundary when it mounts and calls
   `router.invalidate()` to run the loaders again; `ensureQueryData` then reads what failed afresh:

```tsx
import { ProblemState, problemKindOf } from '@arbol-ai/guadua';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';

export function PageError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const reads = useQueryErrorResetBoundary();
  useEffect(() => reads.reset(), [reads]);
  return (
    <ProblemState
      full
      kind={problemKindOf(error)}
      onRetry={() => void router.invalidate()}
      back={{ href: '/', label: 'Ir al inicio' }}
      onSignOut={signOut}
    />
  );
}
```

5. **A stale build reloads.** A chunk that no longer exists after a deploy is not a failure: reload once, and only if
   that does not help, say the product was updated, with one step that reloads.
6. **The header knows.** The frame reads `useMatches()` and, while a match has `status === 'error'`, shows no page title.

## Writes

A write that fails keeps what the person did: the dialog stays open with their words, the button returns to its
label, and the problem shows beside it in the server's own words when the server says what to correct, or «No se pudo
guardar el cambio» otherwise. A write is never retried on its own (`retry: false`); a write whose answer was lost says
so and lets the person check before sending again.
