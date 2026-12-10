# Changelog

Every change users of `@arbol-ai/guadua` can see. A version gets its dated section here when it is published.

## 0.1.0 (2026-12-09)

The first version: the interface Folium is drawn with, as its own package.

- Components on ui-sdk 0.1.0-beta.20: `Button`, `Badge`, `EmptyState`, `Notice`, `Skeleton`, `SkeletonRows`,
  `Spinner`, `Modal`, `ConfirmDialog`, `useAsk`, `Choice`, `Switch`, `SegmentedChoice`, `SearchField` with
  `useSearchText`, `ListPager`, `Tip`, `Hint`, `Explain`, `useTipGroup`, `say` and `Toaster`, `RefreshBar`,
  `DocumentId` and `Icon` with Lucide's drawings.
- Recipes for any element: `button()`, `iconButton`, `chip`, `card`, `paperCard`, `field`, the menu, tab and pill
  classes.
- `@arbol-ai/guadua/form`: TanStack Form with `TextField`, `SelectField`, `CheckboxField`, `SubmitButton`,
  `SavedNote` and `FormProblem`.
- `theme.css` (Tailwind CSS v4) and `brand.css` (plain CSS): Árbol's tokens, the four open faces and the scale.
- The interface system (`docs/ui-system.md`) and its design principles (`docs/design.md`), with the check that keeps
  a screen on them (`scripts/check-ui-system.mjs`).
