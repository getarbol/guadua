<!-- BEGIN:owner-ci-policy -->
## Owner CI and merge policy

This owner policy takes precedence over older CI and testing guidance in this repository.

- Successful CI is not a prerequisite for merging a pull request into `main`.
  Do not add required status checks or required workflows as a merge restriction.
- Pull requests in Draft mode or marked WIP must not run tests, including tests
  started indirectly by install, build, verification, preview, or reusable workflows.
  WIP means a title beginning with `WIP` or `[WIP]` (case-insensitive), or a
  `wip`, `work-in-progress`, or `status: wip` label. Draft/WIP controls take priority
  over requests for a full suite. Becoming ready for review, changing the title,
  or removing the label must re-evaluate eligibility.
- Documentation and instruction-only changes (Markdown/MDX, reStructuredText,
  plain text, license/notice files, issue/PR templates, and CODEOWNERS) must not
  trigger automatic CI/CD. This includes `AGENTS.md`, `CLAUDE.md`, and skill prose.
  Mixed changes still run the existing pipelines when executable source,
  deployment/build configuration, lockfiles, or test inputs change.
- Keep these controls in every entry workflow and shared runner. Preserve the
  existing checks and deployment ordering for eligible changes. Never start
  tests, including indirectly through hooks or publishing, without the relevant
  explicit human request. A request to edit CI configuration is not a test run request.
<!-- END:owner-ci-policy -->

# @arbol-ai/guadua agent guide

`AGENTS.md` is a symlink to this file; edit this one only. Code, comments and documentation are English; the
words a component says on its own are Spanish (Colombia) by default. This repository is public (MIT): never commit
credentials, customer or patient data, internal hostnames, private business rules or licensed assets. The faces it
ships are open (SIL OFL, from Fontsource); Arbol's licensed faces never enter it.

## What this is

Guadua is the interface Arbol draws its products with, published to npm as `@arbol-ai/guadua`. It was born in Folium
(`getarbol/project-arbol-folium`), and Folium's `src/ui/` and `src/styles/brand.css` are where its pieces came from.
It is ui-sdk's behaviour (`@ui-sdk/react`, `@ui-sdk/core`, pinned to the exact beta) with Arbol's look on Tailwind
CSS v4, plus the system that decides every size, colour, face and duration: [docs/ui-system.md](docs/ui-system.md)
and [docs/design.md](docs/design.md). It holds presentation only: no API calls, routes, permissions or product copy.

It replaces Arbol UI and its Epidermis site for new screens; `@arbol-ai/ui` (`getarbol/project-arbol-ui`) stays the library of
Raíz, Agenda and Account.

## Layout

| Path | What |
| --- | --- |
| `src/components/<name>/` | A component and its `<name>.examples.tsx` (its documentation page). |
| `src/components/shell/` | The frame of a signed-in product: `AppShell`, `Sidebar`, `AccountMenu`, `CommandPalette`. |
| `src/markdown.ts` | `@arbol-ai/guadua/markdown`: the Markdown editor (Tiptap, optional peers). |
| `src/components/recipes.ts` | The class recipes (`button()`, `card`, `field`, menus, tabs, pills). |
| `src/form/` | `@arbol-ai/guadua/form`: TanStack Form and its fields. |
| `src/hooks/` | Small hooks the components share and products use. |
| `src/theme.css`, `src/brand.css` | The stylesheet for Tailwind v4, and the plain-CSS tokens and `ui-*` classes. |
| `docs/` | The system (ui-system, design, waiting, forms, state, address) and its reference pictures, captured from Folium with invented patients. |
| `scripts/check-ui-system.mjs` | Refuses a text size or duration outside the system. |
| `skills/guadua/` | The agent skill shipped with the package and linked into a project on install. |
| `site/` | The documentation site (Nimbus on Astro), at https://guadua.getarbol.com. |

## Rules

- Every size, colour and duration comes from `docs/ui-system.md`. A new one is a new row there with its reason and
  proof, in the same change.
- Behaviour from ui-sdk, never re-implemented: a listbox, dialog or tab list is ui-sdk's.
- Every word a component says on its own has a Spanish default and a prop that changes it.
- Every export has JSDoc that says why, and every component has its examples file.
- Describe visible changes under `## Unreleased` in `CHANGELOG.md`. Publish increments only the
  patch number in `0.8.x`. Leave `package.json` at the current version.

## Commands

```bash
bun install
bun run dev          # the documentation site
bun run typecheck
bun run check        # vp check (Oxlint, Oxfmt, types) and the system's check
bun run fix
bun run verify       # everything above, vp pack, the site build and the package checks
bun run release      # verify, then npm publish from this machine: only when the workflow cannot (it asks for 2FA)
bun run deploy       # build the site and deploy it to Cloudflare (Worker project-arbol-guadua)
```

The toolchain is Vite+ (`vp`): Oxlint and Oxfmt through Ultracite, tsdown for the package. The site is Nimbus on
Astro's Cloudflare adapter. On `main`, `.github/workflows/publish.yml` verifies the package and site. It compares
the installed files and public manifest against the last release, records the new version and dated changelog
when needed, publishes via npm trusted publishing with provenance and creates the corresponding GitHub release.
It submits the same release commit to Workers Builds after the package and GitHub release steps, then waits for the production result. Keep the
workflow filename, which npm trusts. Documentation-only pushes skip it. Dispatch Publish on `main` to deploy
prose alone or resume an interrupted publication. The only automated tests are `src/format/dates.test.ts`
(`bunx vp test`), which neither `verify` nor a workflow starts. Never run tests unless a person asks for that run.
