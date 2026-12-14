---
name: guadua
description: Draw or change a screen with @arbol-ai/guadua, Arbol's calm, legible interface (born in Folium). Use when installing or configuring the package, building a page, picking a size, colour, icon or duration, using its components, blocks, chat or recipes, or proposing a change to how a screen looks.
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
| `@arbol-ai/guadua/chat/eve`             | `eve`                                                     |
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
- **Blocks** for list/record/settings pages, problem states, form dialogs; **chat** from `@arbol-ai/guadua/chat`.
- **Text** is one of 12, 13, 14, 15, 16, 18, 22, 28, 36, 44 or 54 px. Titles in the serif (`ui-title`, `title-serif`).
- **Motion** is one of 100, 150, 250 or 400 ms on `ease-brand`; only what the person did moves.
- **Icons** beside words say no size; alone they say one of 12, 14, 16, 18, 20, 22 and carry `aria-label`.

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
