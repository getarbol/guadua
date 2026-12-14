# Waiting

A screen drawn with Guadua is read by someone whose attention belongs to something else: a doctor in the middle of a
consultation, a person on the phone with a customer. It must never ask them to look away, and it must never jump: what
is on screen stays readable and in place until its replacement is ready. Each wait gets the one signal that fits it,
and only once it has lasted long enough to be noticed.

Folium wrote these rules first; every product drawn with Guadua keeps them.

## The thresholds

They follow Nielsen's response-time limits (0.1 s feels instant, 1 s keeps the flow of thought, 10 s is the limit of
attention) and the common practice of delaying an indicator, then keeping it long enough to be read, so a fast answer
never flashes one.

| Wait                | What the person sees                                                                 |
| ------------------- | ------------------------------------------------------------------------------------ |
| Under 150 ms        | Nothing. The change simply happens.                                                  |
| 150 ms – 500 ms     | The content on screen stays, quieter; a thin gold line where the change will appear. |
| Over 500 ms (page)  | The outline of the page (`Skeleton`), kept at least 400 ms once shown.               |
| Seconds (AI, files) | A spinner with words that say what is happening («Transcribiendo la consulta…»).     |

`useRefreshing(waiting)` is the 150 ms: it answers `true` only once a wait has lasted that long, and every indicator in
Guadua uses it.

## Which signal, where

- **Moving to another page.** Preload a page's data when the pointer rests on its link, so most pages are ready before
  the click. The page area (`page-frame`) fades through in a view transition: the old page is gone in 100 ms, then the
  new one rises 6 px and fades in over 250 ms, so two pages never overlap, while the menu and the bar change in place.
  `RefreshBar` shows the wait at the top, after a moment.
- **A page that takes longer than 500 ms** shows its outline: a `Skeleton` in the shape of its own layout, kept at least
  400 ms so it never flickers. A page whose layout no outline fits shows nothing; a logo is never a page's placeholder.
- **What a page shows from its first frame is read with the page**, so a notice is there when the page appears instead
  of arriving and pushing what is under it.
- **A new search, filter or page of a list** never blanks the list. The previous rows stay, at 55 % opacity, marked
  `aria-busy` (`RefreshingList`), with a gold line under the toolbar (`RefreshBar`). Both appear only after 150 ms.
  There is no page transition here: the list is the same place changing.
- **Search inside a dialog** keeps the rows it shows, quieter, with a spinner in the field, so the dialog keeps its
  height.
- **An action** (Guardar, Finalizar) shows a spinner inside its own button and ignores further presses (`Button`
  `loading`). Never swap its words for «Guardando…»; the button never changes size (below).
- **A long process** (a transcription, a note being written, a file being attached) shows a spinner with a sentence
  that names it, in the place where the result will appear.
- **A wait that failed is never shown as waiting.** It says what failed, with «Intentar de nuevo», instead of an outline
  that never ends.
- **A background refresh** of data already on screen is silent.

## Inside a button

A spinner added beside the words makes the button wider, or wraps it onto a second line in a narrow row, and everything
after it moves. `Button` never does that:

- **A button that starts with an icon** («✓ Aprobar») shows the spinner in the icon's place, at the icon's size, and
  keeps its words.
- **A button without one** («Guardar», a round button whose icon is its only child) keeps its words where they were,
  unseen, and the spinner turns over them, centred. Width and height stay exactly what they were.
- **A button that creates something** may show a mark of its own instead (`loader`), which turns in with
  `animate-button-mark`.

The button stops answering at once, and its spinner waits 150 ms before it shows, so a save that answers quickly never
flashes it. A screen reader hears `workingLabel` («Un momento…»).

## When it is done

- **A form that stays open** says «Cambios guardados» beside its button until the next change (`form.SavedNote`).
- **A dialog that closes on a save** says what it saved at the foot of the screen, in an ink pill with a check, for four
  seconds (`say`). One at a time; a failure never goes there.
- **A choice answered in place** spins on the button that was pressed, and the other waits.
- **An action shown at once** (pinning, archiving) goes back when the server refuses it and says so in the same place:
  «No se pudo archivar». Never silently.

## Rules

- Never replace content that is on screen with a skeleton or a spinner; dim it instead.
- Never show a skeleton for a layout you do not know, nor a spinner as a page placeholder.
- Every indicator waits before it appears and, once shown, stays long enough to be read.
- Every motion is wrapped in `prefers-reduced-motion`.
- A failure is never shown as an empty list: a list that cannot be read says so (`EmptyState tone="error"`). When the whole page
  depends on that read, it says so with `page`: centred in the free space, its mark floating inside a breathing halo.
