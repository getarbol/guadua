---
name: guadua
description: Draw or change a screen with @arbol-ai/guadua, Arbol's calm, legible interface (born in Folium). Use when installing or configuring the package, setting a product up so agents must picture and review screens before finishing (guadua-shots, the guadua-ui-gate hooks after each edit and at the end), building a page, picking a size, colour, icon or duration, using its components, blocks, chat or recipes, or proposing a change to how a screen looks.
---

# Guadua

`@arbol-ai/guadua` is presentation only: React components on [ui-sdk](https://ui-sdk.dev) for behaviour, Arbol's
classes on Tailwind CSS v4 for look. Every size, colour, face and duration comes from
[`docs/ui-system.md`](https://guadua.getarbol.com/foundations/) and [`docs/design.md`](https://guadua.getarbol.com/foundations/design/).
Do not invent values outside those tables.

**Docs:** https://guadua.getarbol.com — start at [/for-agents/](https://guadua.getarbol.com/for-agents/) and the
[package map](https://guadua.getarbol.com/start/package-map/). Prefer Markdown (`Accept: text/markdown` or
`/page/index.md`), [`/llms.txt`](https://guadua.getarbol.com/llms.txt), and section
[`/…/llms-full.txt`](https://guadua.getarbol.com/llms-full.txt) over scraping HTML.

## Install

Peers `@ui-sdk/react` and `@ui-sdk/core` must be exactly `0.1.0-beta.20` (ui-sdk is in beta; Guadua is built on that
build).

```bash
npm i @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20
yarn add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20
pnpm add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20
bun add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20
```

Optional peers only when you import that entry:

| When you import                         | Also install                                              |
| --------------------------------------- | --------------------------------------------------------- |
| `@arbol-ai/guadua/form`                 | `@tanstack/react-form`                                    |
| `@arbol-ai/guadua/markdown`             | the six `@tiptap/*` packages Guadua lists                  |
| `@arbol-ai/guadua/chat`                 | `react-markdown`, `remark-gfm`                            |
| `@arbol-ai/guadua/chat` + charts        | `recharts`                                                |
| `@arbol-ai/guadua/chat` + diagrams      | `mermaid`                                                 |
| `@arbol-ai/guadua/chat/eve`             | `eve`                                                     |
| `@arbol-ai/guadua/chat/assistant`       | `eve`, `@tanstack/react-query`; `pdfjs-dist` to draw PDFs |
| `@arbol-ai/guadua/pdf`                  | `pdfjs-dist`                                              |

Also need `react` / `react-dom` 19 and `tailwindcss` 4.1+. Faces ship with the package (Fontsource, SIL OFL).

### Link this skill into the project

Installing the package links `guadua` into `.agents/skills/guadua` and `.claude/skills/guadua` (into `node_modules`,
so it matches the installed version). Bun only runs the postinstall when the app trusts it — put `@arbol-ai/guadua`
in `trustedDependencies`, or link by hand:

```bash
npx guadua-skills
# or: bunx guadua-skills
```

Never run that in CI to replace a hand-made skills folder.

## Configure the project

In the app entry stylesheet, under ui-sdk's layer and right after Tailwind:

```css
@layer ui-sdk;
@import 'tailwindcss';
@import '@arbol-ai/guadua/theme.css';
```

`@layer ui-sdk;` first so Guadua and your utilities win. `theme.css` brings the faces, `brand.css`, tokens
(`bg-ink`, `text-muted`, `bg-paper`, `shadow-control`, `ease-brand`) and an `@source` for the classes components use.

Mount `<Toaster />` once at the root if the app calls `say()`:

```tsx
import { Toaster } from '@arbol-ai/guadua';

root.render(
  <>
    <App />
    <Toaster />
  </>,
);
```

Refuse sizes and durations outside the system over your own source:

```bash
npx guadua-check src
```

Full install and setup walkthrough: [/start/installation/](https://guadua.getarbol.com/start/installation/),
[/start/setup/](https://guadua.getarbol.com/start/setup/).

## Reading the docs site

Header tabs (always visible):

| Tab            | Use for                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| **Home**       | The idea, Start, Foundations, Brand, Patterns, For agents, Changelog. |
| **Components** | One control at a time (Button, Table, …) with Preview / Code.           |
| **Blocks**     | Page parts and whole screens put together from components.              |
| **Chat**       | The assistant conversation pieces (`@arbol-ai/guadua/chat`).            |

The **left sidebar** lists only the open tab's pages (A to Z inside a catalog). Use it to move within that area.
Use the **header** to jump between catalogs and Home. Component and block pages show each example under **Preview**
(live render) and **Code** (pasteable import). Prefer the page's Markdown / "Copy page" when implementing.

## Arbol's product family (brand)

Each product of Arbol has its own logo, icon, colour and motion, shipped as SVG in `@arbol-ai/guadua/brand/*` and at
https://guadua.getarbol.com/brand/ (`brand/family.json` holds the same table as data). Draw a product's logo from
these files; never redraw one, never pair a product's name with a generic icon.

| Product | What it is                           | Mark                          | Icon      | Text on white | Soft fill | Waiting     |
| ------- | ------------------------------------ | ----------------------------- | --------- | ------------- | --------- | ----------- |
| Arbol   | The brand and the platform           | Four woven rings              | `#121210` | `#121210`     | `#f6f5f1` | Cargando    |
| Amate   | The consultation's note (was Folium) | A leaf with its midrib        | `#a3b55e` | `#626c3b`     | `#f2f5e8` | Escribiendo |
| Caoba   | The schedule (was Agenda)            | A board with two growth rings | `#3d5c46` | `#3d5c46`     | `#e4e8e5` | Agendando   |
| Saman   | Talks with each patient (was Raíz)   | The wide crown                | `#5c4033` | `#5c4033`     | `#e8e4e2` | Llamando    |
| Ambar   | Governance                           | A drop of resin               | `#e0a21a` | `#8a5d06`     | `#fcf1d6` | Revisando   |
| Manglar | Keeps what each source sends         | Crown over arched roots       | `#2a6170` | `#2a6170`     | `#e1e9eb` | Consultando |
| Guadua  | The interface (this package)         | Two canes crossed (the roof's scissor) | `#3d4a86` | `#3d4a86`     | `#e4e6ee` | Cargando    |
| Nido    | The account (was Account)            | A person in a nest            | `#6b4870` | `#6b4870`     | `#eae5eb` | Entrando    |

Files per product `<key>` and tone (`ink` on light, `white` on dark): `<key>-logo-<tone>.svg`, `<key>-logo-animated-<tone>.svg`
(draws itself every 4.8 s), `<key>-mark-<tone>.svg`, `<key>-mark-loading-<tone>.svg` (the waiting gesture) and
`<key>-icon.svg` (the mark on the product's colour; ink on Amate and Ambar, white on the rest). The motion is CSS inside
each SVG and stops under reduced motion. Names are written without accents (arbol, saman, ambar). Screens stay ink on
paper: a product's colour lives in its icon and small details, always beside its name.

## Pick, do not invent

- **The frame is the shell.** `AppShell` with `Sidebar`, `AccountMenu` and `CommandPalette`; links through the
  product's router with `renderLink`; a page opens with `PageHeading` and loads with `ListSkeleton` or
  `DetailSkeleton`. State lives where `docs/state.md` / [/patterns/state/](https://guadua.getarbol.com/patterns/state/)
  say (TanStack Router, Query, Form).
- **Behaviour from ui-sdk, look from Guadua.** Use the components and the form fields from `@arbol-ai/guadua/form`.
  For an element Guadua does not draw (a router link, ui-sdk's `Menu`), take the look from a recipe: `button()`,
  `iconButton`, `chip`, `card`, `paperCard`, `field`, `menuSurface`, `menuItem`, `textLink`, `pendingPill`,
  `criticalPill`.
- **Blocks** for list/record/settings pages, problem states, form dialogs; **chat** from `@arbol-ai/guadua/chat`, and a
  product's whole assistant (its page, its panel beside any page, or its chat alone) from
  `@arbol-ai/guadua/chat/assistant`.
- **Text** is one of 12, 13, 14, 15, 16, 18, 22, 28, 36, 44 or 54 px. Titles in the serif (`ui-title`, `title-serif`).
- **Motion** is one of 100, 150, 250 or 400 ms on `ease-brand`; only what the person did moves.
- **Icons** beside words say no size; alone they say one of 12, 14, 16, 18, 20, 22 and carry `aria-label`.

## Before writing a screen

Products drift from Guadua when a screen is written from memory. Every time:

1. **Read the system** shipped beside this skill, in the installed version: `node_modules/@arbol-ai/guadua/docs/`
   (`ui-system.md`, `design.md`, `forms.md`, `state.md`, `address.md`, `waiting.md`, `errors.md`).
2. **Open the component's page** on https://guadua.getarbol.com (Markdown: add `index.md`) and copy its Code tab.
   Its JSDoc in `node_modules/@arbol-ai/guadua/dist/**/*.d.ts` says why each prop exists.
3. **Look at a product that already does it right**: Amate (`getarbol/project-arbol-amate`) is the reference.
4. **If Guadua lacks the piece, add it to Guadua** (`getarbol/guadua`), publish, then use it. Never hand-roll a
   table, a dialog frame, a pill or a ring with local classes in a product.

## Which piece for what

| Need                                   | Use                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------- |
| A list page (search, filters, rows)    | `ListPage`, `SearchField`, `FilterPopover`, `Table` / `GroupedRows`, `ListSkeleton`, `EmptyState` |
| A record page                          | `RecordPage`, `RecordHeader`, `PropertyList`, `Section`                |
| Settings                               | `SettingsPage`, `SettingRow`, `SettingToggle`                          |
| A form                                 | `@arbol-ai/guadua/form` (`useAppForm`, its fields) in `FormDialog` or `Modal` + `DialogActions` |
| A dialog / a side panel                | `Modal` (`variant="drawer"` for a form beside the page); a question: `ConfirmDialog`, `useAsk` |
| A notice in the flow of a page         | a calm sentence (`text-ink-2`); `Notice` only for a state that needs a tone |
| A label for an icon-only control       | `Tip`; a sentence about a concept: `Explain`; an «i» beside a word: `Hint` |
| First steps of a page                  | `Tour`, `useTour`, `TourButton look="icon"`, `data-tour` / `tour` props |
| Header places, account, preferences    | `HeaderNav`, `AccountMenu` or `MenuPreferences`, `MenuSub` for long lists |
| A toast                                | `say()` with `<Toaster />` mounted once                                |
| Something failed or is missing         | `ProblemState`                                                         |

## Motion: dialogs and drawers

`Modal` plays its way in and out by itself, including when the product closes it by no longer rendering it: a close
from inside (X, Escape, backdrop, swipe, `DialogActions`' «Cancelar») plays the way out, then calls `onClose`. So:

- Open with `{open && <Modal open … />}` or `open={…}`; close by setting state in `onClose`. Nothing else.
- A product that composes its own dialog from the parts (`DialogRoot`, `DialogContent`, `DrawerRoot`) takes
  `useDialogLeave(open, onClose)`: `open={leave.open}`, `onOpenChangeComplete={leave.finish}`, and `leave.start` where
  it closed before. A button of its own inside a `Modal` closes through `useCloseModal()`.
- Never write keyframes, `transition` or `animate-*` for a dialog, drawer, menu, popover or tooltip: theme.css draws
  them. Check both ways in a browser: it must arrive and leave, never appear or vanish in one frame.

## Mistakes products made (do not repeat)

- Rounding a cell of a table head (or anything inside a row) on its own: the row's ends are rounded, never a cell.
  A `data-tour` attribute never changes a shape.
- A tooltip on a button that already says its word; long tooltips that hide what should be on the page.
- A `Notice` pill for a plain fact, a black button inside a field, or rounded boxes stacked inside a dialog: one
  surface, the radii of the recipes (`field`, `menuItem`), actions beside their label.
- `text-snow` on an ink surface (it stays white in dark mode); use `text-white` on `bg-ink`.
- The same value twice (a name that is the email, shown above the email).
- A list of more than five choices inline in a menu: put it in a `MenuSub` that scrolls.
- Narrative copy. Words say what is, formally: «No se pudo guardar. Inténtalo de nuevo.», «Sin API keys»,
  «Invitación enviada». No first person, no «en un momento», no explaining how to use the screen.

## Look before done

A screen is done when someone has looked at it in every state, not when it compiles. Products that use Guadua set
this up once, and every agent working there then has to look before it finishes.

### Set up a product (once, in the same change)

1. **Pictures.** Write `guadua.shots.mjs` at the project root: the dev server's address, a `setup` that answers the
   screen's calls with invented data (no real account, no real person, nothing read from production), and each
   screen with the states it can be in. Every list has at least `list`, `empty` and a long or crowded state; every
   dialog has an `act` that opens it.

   ```js
   /** Screens for `npx guadua-shots`. Invented data only. */
   export default {
     url: 'http://localhost:5173',
     ready: 'h1',
     async setup(page, { state }) {
       await page.route('**/api/v1/things**', (route) =>
         route.fulfill({ json: { data: state === 'empty' ? [] : THINGS } })
       );
     },
     screens: [
       { name: 'things', path: '/things', states: ['list', 'empty', 'crowded'] },
       {
         name: 'things-new',
         path: '/things',
         states: ['form'],
         act: async (page) => page.getByRole('button', { name: 'Nuevo' }).click(),
       },
     ],
   };
   ```

   `npx guadua-shots` (Playwright installed, dev server running) pictures each state at 1440 px light and dark and
   at 390 px, into `.guadua/shots/`, and measures text cut by its box, a page wider than the phone, sizes and
   durations outside the system, controls without a name and console errors. Add `.guadua/` to `.gitignore`.

2. **The hooks.** In `.claude/settings.json`: after each edit, a check of that file in a fraction of a second; at the
   end, Claude Code cannot finish a change to a screen without fresh pictures and without lines that leave Guadua:

   ```json
   {
     "hooks": {
       "PostToolUse": [
         {
           "matcher": "Edit|Write|MultiEdit",
           "hooks": [{ "type": "command", "command": "npx --no-install guadua-ui-gate --edit", "timeout": 10 }]
         }
       ],
       "Stop": [{ "hooks": [{ "type": "command", "command": "npx --no-install guadua-ui-gate" }] }]
     }
   }
   ```

   (`bunx --no-install` in a Bun project.) Both refuse another UI library, a bare native control, a browser dialog,
   `tabular-nums`, motion of its own, and a text size or duration outside the system. They read Git and files only. `GUADUA_UI_GATE=off` turns it
   off for one session when a person asks.

3. **The instructions**, in the project's `AGENTS.md` (or `CLAUDE.md`), for every agent, hook or not:

   ```md
   ## Interface

   Screens are drawn with Guadua only (`@arbol-ai/guadua`; skill `guadua`). A missing piece is added to Guadua,
   never drawn here. A change to a screen is done when: `npx guadua-shots` ran with no problem, you opened every
   picture of the screens you touched, and a fresh agent reviewed them against the guadua skill's «Review a screen»
   list. The pictures use invented data only; they are not tests and run only on your machine.
   ```

### Every change to a screen

1. Run the dev server, then `npx guadua-shots --only=<screen>` while working and `npx guadua-shots` before finishing.
2. Open every picture of what you touched. Compare light with dark and desk with phone.
3. Ask a fresh agent, with only the pictures and this list (not your explanation), what looks broken, crowded, loud
   or unclear. Fix what it finds, and picture again.
4. Open and close every dialog in the browser: it arrives and leaves, never appears or vanishes in one frame.

### Review a screen

Premium, calm, soft: the page looks like a quiet document, not a dashboard.

- **Nothing cut, nothing covered.** Every word whole; a hover or focus ring not clipped by its container.
- **Aligned.** Columns start on one line; a row's parts share a baseline; descriptions sit right under their title,
  never stretched to the height of a neighbour.
- **One surface.** No card inside a card, no two tinted boxes stacked; hairlines between rows; a shadow only for
  what floats.
- **Quiet.** One primary action per view; pills only for a state; no tooltip for what a button already says; no
  colour without a word.
- **Every state.** Empty says what is missing and offers the action; loading is a skeleton in the final shape; an
  error says what failed and lets the person retry; long names and many rows still fit; the phone has no sideways
  scroll and its targets are at least 40 px.
- **Copy.** Short, formal, says what is. No narrative, no first person, no explaining how to use the screen.
- **Motion.** Only what the person did moves, at the system's durations.
- **Guadua.** Every control, dialog, list, field and pill is Guadua's; nothing draws its own.

To go deeper, name the passes that fit the change when you ask the fresh agent to review:
[references/passes.md](references/passes.md) defines polish, harden, clarify, adapt and calm, each with what to look
at and the rules it checks. A new list: harden and polish. A copy change: clarify. Any screen: adapt on the phone
pictures. The reviewer reports findings ranked, each with its picture and the rule it breaks.

## Hard rules

- Hairline cards and list rows; never a box inside a box; a shadow only for what floats.
- Spanish copy by default on component-owned words, sentence case, colour always with a word.
- Gold is never text or data. No green, and no colour for a value that rose or fell: write its sign.
- A number is never monospace and never `tabular-nums`; it carries its unit. Mono is for codes.
- What cannot be undone is asked first (`ConfirmDialog`, `useAsk`), answered in coral; never `window.confirm`.
- A spinner only for a short wait on content already on screen; a page loads with a skeleton.

## Before changing the look

Study the current screen pixel by pixel, compare with Folium's screens and the reference pictures, prove the change
at real sizes, then propose it as a new row in `docs/ui-system.md` with its reason. `bun run check` / `guadua-check`
refuses a size or a duration outside the system.
