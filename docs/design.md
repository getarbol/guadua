# Guadua design

A product drawn with Guadua should feel **premium and soft**: calm paper, quiet motion, hairlines instead of boxes,
colour that always travels with a word. It was made for a clinic's desk, which is shared and tired, where the product
must never shout; the same calm suits any screen people read for hours.

## Priority

1. **The product.** What a product's own design file says about its own screens wins for those screens.
2. **This repository.** `README.md`, this file, [ui-system.md](ui-system.md), `src/brand.css`, `src/theme.css` and
   `src/components/recipes.ts` win when they say something about how a screen is drawn.
3. **Arbol's public system.** https://www.getarbol.com/design.md fills gaps Guadua does not name (tokens, type,
   elevation, what gold and coral mean).

If Guadua and getarbol.com disagree, follow Guadua. If Guadua is silent, follow getarbol.com.

The rules every screen shares, with the study behind them, are in [ui-system.md](ui-system.md): the faces and the
eleven sizes, how a number is written, what each colour means, the sidebar, cards, forms, charts and the four
durations. A new screen starts there.

## What "premium and soft" means

- Ink sidebar, white paper workspace, one gold accent used little.
- Newsreader for titles, Schibsted Grotesk for text, Funnel Display for every number in text and data, Martian Mono
  only for codes. Eleven sizes and no half steps ([ui-system.md](ui-system.md), "Type").
- Cards are a hairline inside the edge. Lists are hairlines between rows. Never a box inside a box.
- Flat by default. Depth comes from paper tone and soft ink shadow when something must lift (a dialog).
- Dark is the same room at night, not another room: warm near-black, never `#000`; ivory, never pure white; each
  level a step lighter instead of a shadow, with a ring of light on what floats; the gold unchanged and still rare.
  It comes from roles (`white`, `raised`, `shell`, `block`), so a screen built from them needs no dark of its own
  ([ui-system.md](ui-system.md), "Dark").
- Motion is intentional and scarce: a page cross-fade between real frames, a tab indicator that moves with the link.
  A search change does not animate the page away. Four durations, 100, 150, 250 and 400 ms
  ([ui-system.md](ui-system.md), "Motion").
- Controls come from [ui-sdk](https://ui-sdk.dev/) with Guadua's classes. Do not hand-write a listbox, dialog, or tab
  list.
- Everything a press acts on shows the hand; a disabled control shows the arrow and a busy one the waiting cursor
  (`src/theme.css`). A control that lifts under the pointer or sinks when pressed carries `steady-hit` (the shared
  `button`, `iconButton` and `chip` already do): its picture moves, the place that answers the pointer does not, so the
  hand never flickers on its edge.
- A row that opens something is one target: its link covers the row, and nothing inside it sits above that link, with
  no tooltip, focus stop or raised layer on a name, mark or figure. Passing the pointer down a list then lights one row
  after another, with the hand throughout; the explanation of a column lives once, on its head. A control of its own
  in a row (a menu, a check) is the exception, and it is a real button.
- The opening screen stays until the first page can be drawn whole, and the app arrives with it in one fade: never a
  blank page between them, nor the frame with nothing in it.

## Questions

- What cannot be undone is asked twice in coral: the control that opens the question is quiet (`danger`, coral text
  on white), the one that answers it is the only solid coral button (`destructive`).
- An action that waits for the server shows it on its own button (`loading`). In a dialog it also locks the way out:
  `ConfirmDialog` and `Modal` take `busy`, and while it holds, cancelling, Escape, the backdrop and the X do nothing.
  The dialog closes when the action succeeded and says so in place when it failed.
- A question before an action (`Modal variant="alert"`, `ConfirmDialog`, `useAsk`) is one quiet block: the serif
  title, the fact it needs (what goes, whether it can be undone), then the answers under it. No rule divides it and it
  has no X; «Cancelar» is the way out. Deleting everything adds the word to type, in the same shape.
- Never `window.confirm`: the browser's box cannot say what changes, wears none of the product and blocks the tab.

## Before you change how it looks

Do not invent a layout from a glance. Before proposing a design change:

1. **Study the current screen pixel by pixel.** Why is this spacing here? Why is this type this size? Why does this
   control sit on paper instead of white? Write that down for yourself.
2. **Look at the approved neighbours.** Folium's screens first, the product Guadua was drawn for, then the pictures in
   [ui-system/](ui-system/). Match their quiet density, not a generic dashboard kit.
3. **Run a short proof.** A branch, a screenshot pair, or a throwaway composition that proves the change at the real
   sizes (desktop and phone). If the proof does not beat the current screen on calmness and clarity, do not ship it.
4. **Then propose.** A proposal without that study is not ready.
5. **Stay on the system.** A size, a colour or a duration comes from [ui-system.md](ui-system.md). One that is not
   there is a new row in its tables, with its reason and its proof, in the same change; `bun run check` refuses the
   rest.

## Keep this file current

A new design, pattern or component lands with its description here or in [ui-system.md](ui-system.md), and with its
`*.examples.tsx`, in the same change. Remove what it replaces. A reference that is no longer true is worse than none:
the next person matches the wrong thing.

## Language on screen

Spanish (Colombia), sentence case. Copy says what is, never what to do. Colour always travels with a word. Code and
documentation stay English. Every word a component says on its own has a Spanish default and a prop that changes it.

## Where the pixels live

| File                                   | Role                                                                  |
| -------------------------------------- | --------------------------------------------------------------------- |
| `src/brand.css`                        | Arbol's tokens, base type and `ui-*` classes, as plain CSS.           |
| `src/theme.css`                        | The faces, the tokens as Tailwind's theme, the scale and the motion.  |
| `src/components/recipes.ts`            | The button, field, card, menu, tab and pill classes, for any element. |
| `src/components/`                      | The components on ui-sdk, each beside its `*.examples.tsx`.           |
| `src/form/`                            | TanStack Form's fields (`@arbol-ai/guadua/form`).                     |
| `docs/ui-system.md`, `docs/ui-system/` | The rules every screen shares, their study and reference pictures.    |
| `scripts/check-ui-system.mjs`          | Refuses a size or a duration outside the system (`bun run check`).    |
