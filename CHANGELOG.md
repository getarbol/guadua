# Changelog

Every change users of `@arbol-ai/guadua` can see. A version gets its dated section here when it is published.

## Unreleased

- Documentation site: clearer sidebar (Get started → For agents → Guides → Components → System → Internals),
  package map, agent reading guide, internals for maintainers, richer live examples (`SegmentedChoice`, `Spinner` /
  refresh, badges, notices, documents, toasts), and JSDoc on feedback/forms hooks that were missing it.
- Nimbus review baseline recorded for `@cloudflare/nimbus-docs` 0.20.2.

## 0.3.1 (2026-12-10)

- `AccountMenu`: a person's photo or an organization's logo that fails to load shows the initials again. The tile
  stayed empty, because ui-sdk never started the delay the initials waited for.
- `Tabs`: a label made of parts («Historia» and a «clínica» that hides on a narrow bar) reads as one, without the
  tab's gap between its words.

## 0.3.0 (2026-12-10)

What Folium still drew itself when it moved onto Guadua.

- `AppShell` `focused="menu"`: a page wants the screen and the phone's bar hides, but the menu stays as the person set
  it. The phone bar's action leaves no gap when the product gives an empty one.
- `AppShell` `locale` (default `es-CO`), which `PageHeading`'s count, `Tabs`' counts and `SectionMenu` write numbers
  in; `labels.loading` is now what `ListSkeleton`, `DetailSkeleton` and `DocumentSkeleton` say unless given a
  `label`. `useShellSettings` reads both.
- `@arbol-ai/guadua/form` exports `fieldContext`, `formContext`, `useFieldContext`, `useFormContext`, `guaduaFields`,
  `guaduaFormParts`, `FieldTitle`, `FieldNote` and `useFieldError`, so a product adds a field of its own to the same
  form (docs/forms.md, "A field of the product's own").
- `theme.css` draws `Modal variant="alert"` and `ConfirmDialog`: one quiet block, 440 px wide, with no rule and no X.
- `AccountMenu` `organizationsLabel` names the list of organizations for a screen reader.
- `Tabs`: `size="lg"` (16 px), a `count` per tab, a `label` that can be an element, `stickyTop` for a line held under
  a header of the page's own, `listClassName` and `panelClassName` to place it, and `tone="ghost"` for pills inside a
  paper card.
- `MenuAction.icon` takes an element (a product's own mark). `SectionMenu`: the way through a long document, its
  sections numbered, a gold dot on each that waits for the person and their count on the button.
- `TextArea` `variant="plain"`: no box, one line that grows, for text written inside a cell; `lang` and `spellCheck`.
- `FilePicker` reports a pick it refuses whole (it was lost before), `layout="bare"` drops the zone so the product
  places `FilePickerTrigger` itself, and the trigger takes the product's own element.
- `guadua-check` reads `guaduaCheck.ignore` and `guaduaCheck.drawnLetters` from the product's package.json.

## 0.2.0 (2026-12-10)

- `ReorderList`, `ReorderItem` and `ReorderHandle`: a list a person puts in order by dragging, or from the keyboard on
  a handle (Space, the arrows, Space; Escape puts it back), on ui-sdk's `createReorder`. The new order arrives once an
  item is dropped, the others make room while it moves, a screen reader hears each step in Spanish
  (`reorderMessageEs`), and it runs down a column, along a line or in a grid. An item without a handle is dragged by
  its face, and a press that does not move still reaches its button.

## 0.1.0 (2026-12-09)

The first version: the interface Folium is drawn with, as its own package.

- Components on ui-sdk 0.1.0-beta.20: `Button`, `Badge`, `EmptyState`, `Notice`, `Skeleton`, `SkeletonRows`,
  `Spinner`, `Modal`, `ConfirmDialog`, `useAsk`, `Choice`, `Switch`, `SegmentedChoice`, `SearchField` with
  `useSearchText`, `ListPager`, `Tip`, `Hint`, `Explain`, `useTipGroup`, `say` and `Toaster`, `RefreshBar`,
  `DocumentId` and `Icon` with Lucide's drawings.
- The shell of a signed-in product: `AppShell`, `Sidebar` (folds to a rail, links through the product's router),
  `AccountMenu`, `CommandPalette` (⌘K), `PhoneHeader`, `PageHeading`, and the page outlines `ListSkeleton`,
  `DetailSkeleton` and `DocumentSkeleton`.
- `Table` (a block per row on a phone), `Tabs` (line and pill), `ActionMenu`, `TextArea` and `FilePicker`.
- `@arbol-ai/guadua/markdown`: the Markdown editor (Tiptap, an optional peer), loaded when the page is quiet.
- Recipes for any element: `button()`, `iconButton`, `chip`, `card`, `paperCard`, `field`, the menu, tab and pill
  classes.
- `@arbol-ai/guadua/form`: TanStack Form with `TextField`, `SelectField`, `CheckboxField`, `TextAreaField`, `SubmitButton`,
  `SavedNote` and `FormProblem`.
- `theme.css` (Tailwind CSS v4) and `brand.css` (plain CSS): Árbol's tokens, the four open faces and the scale.
- The interface system (`docs/ui-system.md`), its design principles (`docs/design.md`), and the rules for waiting,
  forms, state with TanStack Router, Query and Form, and the address, with the check that keeps a screen on them
  (`guadua-check`).
