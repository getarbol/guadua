---
name: guadua
description: Draw or change a screen with @arbol-ai/guadua, Árbol's calm, legible interface (born in Folium). Use when building a page, picking a size, colour, icon or duration, using its components or recipes, or proposing a change to how a screen looks.
---

# Guadua

Read `node_modules/@arbol-ai/guadua/docs/design.md` first, then `docs/ui-system.md` beside it: every size, colour,
face and duration comes from its tables, with the reasons and the reference pictures (`docs/ui-system/`). The same
pages are at https://guadua.getarbol.com/system/. Agent entry points:
https://guadua.getarbol.com/for-agents/ (skill, Markdown, MCP) and
https://guadua.getarbol.com/get-started/package-map/ (type-first exports).

## Setup

```css
@layer ui-sdk;
@import 'tailwindcss';
@import '@arbol-ai/guadua/theme.css';
```

Mount `<Toaster />` once at the root if the app calls `say()`.

## Pick, do not invent

- **The frame is the shell.** `AppShell` with `Sidebar`, `AccountMenu` and `CommandPalette`; links through the
  product's router with `renderLink`; a page opens with `PageHeading` and loads with `ListSkeleton` or
  `DetailSkeleton`. State lives where `docs/state.md` says (TanStack Router, Query, Form).
- **Behaviour from ui-sdk, look from Guadua.** Use the components (`Button`, `Table`, `Tabs`, `ActionMenu`,
  `TextArea`, `FilePicker`, `MarkdownEditor` from `@arbol-ai/guadua/markdown`, `Modal`, `ConfirmDialog`, `useAsk`,
  `Choice`, `Switch`, `SegmentedChoice`, `SearchField`, `Tip`, `Hint`, `EmptyState`, `Notice`, `Badge`,
  `Skeleton`, `ListPager`, `DocumentId`, `Icon`) and the form fields from `@arbol-ai/guadua/form`. For an element
  Guadua does not draw (a router link, ui-sdk's `Menu`), take the look from a recipe: `button()`, `iconButton`,
  `chip`, `card`, `paperCard`, `field`, `menuSurface`, `menuItem`, `textLink`, `pendingPill`, `criticalPill`.
- **Text** is one of 12, 13, 14, 15, 16, 18, 22, 28, 36, 44 or 54 px. Titles in the serif (`ui-title`, `title-serif`).
- **Motion** is one of 100, 150, 250 or 400 ms on `ease-brand`; only what the person did moves.
- **Icons** beside words say no size; alone they say one of 12, 14, 16, 18, 20, 22 and carry `aria-label`.

## Hard rules

- Hairline cards and list rows; never a box inside a box; a shadow only for what floats.
- Spanish copy, sentence case, colour always with a word.
- Gold is never text or data. No green, and no colour for a value that rose or fell: write its sign.
- A number is never monospace and never `tabular-nums`; it carries its unit. Mono is for codes.
- What cannot be undone is asked first (`ConfirmDialog`, `useAsk`), answered in coral; never `window.confirm`.
- A spinner only for a short wait on content already on screen; a page loads with a skeleton.

## Before changing the look

Study the current screen pixel by pixel, compare with Folium's screens and the pictures, prove the change at real
sizes, then propose it as a new row in `docs/ui-system.md` with its reason. `bun run check` refuses a size or a
duration outside the system.
