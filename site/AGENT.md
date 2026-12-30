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

# This Nimbus docs site

> `CLAUDE.md` delegates here. Keep project instructions canonical in this file. The library's own guide is
> the repository's `CLAUDE.md`; it wins wherever the two meet.

Astro-based docs. The `nimbus-docs` package handles content schemas, sidebar/TOC, MDX→markdown, build hooks, and the `nimbus-docs` CLI. This site is a Bun workspace of the repository (`site/package.json`, one `bun.lock` at the root): run `bun install` at the root, then the scripts here (`bun run dev`, `bun run build`, `bun run check`) or `bunx nimbus-docs <command>` from `site/`, which use the installed version. Everything in `src/` is yours to edit.

## This site: Guadua's docs

https://guadua.getarbol.com documents `@arbol-ai/guadua`, Arbol's public (MIT) interface born in Folium, and its interface system, for the developers and coding agents who build with it. English only. It is not docs.getarbol.com (Arbol's product docs, project-arbol-docs), which it follows in look and in how it serves agents.

### Component pages are generated

`src/lib/component-pages.ts` runs from `astro.config.ts` on every Astro command and writes, from each `src/**/*.examples.tsx` of the library (the one source of a component's documentation):

- `src/content/docs/<section>/<slug>.mdx`, where the section is where the examples file sits: `src/blocks/` → `blocks/`, `src/chat/` → `chat/`, anything else → `components/`. Each is one flat folder (the sidebar lists it A to Z, after the hand-written pages). A page follows Kumo's order: the description only as the page's lead; **Installation** (the import line of what it documents, from its published entry, and that entry's optional peers); **Usage** (the first example, live, with its code); **Examples** (the others by title); **API reference**, read from the source (props with types, defaults and JSDoc, then a table for each of the library's own object types those props name); **Accessibility** (the examples file's `docs.accessibility`, and the ui-sdk parts it is built on). Its frontmatter `source` is the documented module on GitHub, the header's "View source". The examples' imports are rewritten to the published entries; a name no entry exports (sample data) stays a local module. Plus `components/index.mdx` and `chat/index.mdx`, grouped by category. Categories and their order are `DOCS_CATEGORIES` in `src/docs/component-docs.ts`; each page carries its own in the frontmatter `category`. The hand-written pages of those folders stay (`KEPT` in the generator): `blocks/index.mdx`, which must link every block or the build fails, `blocks/screens/`, `chat/assistant.mdx` and `chat/eve.mdx`.
- `src/generated/examples/<slug>.tsx`: the island a page hydrates (`client:visible`), one module per examples file so each page loads only its own examples.
- `src/content/docs/foundations/`: the repository's `docs/ui-system.md`, split at its `## ` headings into one page per subject (`FOUNDATION_PAGES` in the generator: a new heading fails the build until it is placed), and `docs/design.md`; `src/content/docs/patterns/{forms,waiting,state,address}.md` from the documents of those names; `public/ui-system/`, their pictures.
- `skills/`: a copy of the repository's `skills/` (the package's `guadua` skill), which Nimbus publishes at `/.well-known/agent-skills/` (it skips symlinks).

All of them are gitignored. Never edit them: change the examples file, the document in `docs/`, or the generator. A component page's Markdown version leaves the live previews out (`markdown.componentMap` in `astro.config.ts`) and keeps each example's code.

### Live examples

Each example renders with the library's own stylesheet (`src/components/examples/examples.css`: ui-sdk's layer, Tailwind, then `src/theme.css`), which the PostCSS plugin in `src/lib/scope-examples-css.ts` moves under `.ui-scope`, the root `ExampleRoot.tsx` renders each example into, so the library and the site's theme (also Tailwind, with the same token names) never restyle each other. Popups (ui-sdk's) open in the browser's top layer where they are rendered, inside the example's `.ui-scope`; `@layer ui-sdk;` comes first in `src/styles/globals.css` so ui-sdk's own CSS loses to every style. The site's own variables are all `--nb-*`. Guadua draws in light only, so examples stay on white paper in the site's dark mode. `prose.css` and the `main h1` rule skip `.ui-scope` subtrees.

Examples render on the server and hydrate, as in an app rendered by TanStack Start: A recoverable React error (#418, #419) in the browser console means a component read the browser while rendering: fix the component, not the page.

### Rendering and agents

`astro.config.ts` sets `rendering: { default: "request" }` (Markdown negotiation: every page answers `Accept: text/markdown` at its own URL) and `agents: { mcp: true }` (the MCP server at `/mcp`). Both need the Cloudflare adapter; the Worker is `project-arbol-guadua` (`wrangler.jsonc`), on the custom domain `guadua.getarbol.com`. `src/pages/llms.txt.ts` wraps the generated index with the package's links. `robots.txt` allows every crawler, as docs.getarbol.com's does, with standard directives only.

Navigation is the browser's own (no client router, no Astro prefetch): the getarbol.com zone answers a plain prefetch of a Worker with a 503, so `BaseLayout.astro` uses speculation rules.

### Prose pages

`index.mdx`, `start/`, `blocks/index.mdx`, `blocks/screens/` (whole screens assembled from blocks), `chat/assistant.mdx`, `chat/eve.mdx`,
`for-agents/`, `internals/` and the rest of `patterns/` are written by hand, from the README, the skill and Amate's
code. Keep them true to the code: every component, prop and entry named must exist. The sidebar order is set in
`astro.config.ts` (Overview → Start → Foundations → Components → Blocks → Chat → Patterns → For agents → Internals;
Components, Blocks, Chat and Internals folded unless the page is in them). A folder's `index` page leads its group with `sidebar.order: 0` and a `sidebar.label` of its own, so the
group's name never repeats as a child; a folder without one has a redirect in `astro.config.ts`, as every moved page
does.

### Checks and deploys

Before pushing: `bun run build` (generates the pages and is the real gate for request-rendered pages), then `bun run check` (`nimbus-docs check`: config, links, authoring, types). `astro check` does not run in this workspace. Tests never run without a person's request.

On `main`, the Publish workflow runs `bun run verify` from the root and deploys the built site with Wrangler
to the existing Worker `project-arbol-guadua` at `guadua.getarbol.com`. Documentation and instruction-only
pushes skip automation. Dispatch Publish on `main` to deploy them. The local `bun run deploy` remains available
for recovery and changes to the custom domain.

## File layout

```
astro.config.ts              # imports nimbus + defineNimbusConfig
nimbus.json                  # records the last reviewed Nimbus package version
src/
├── components.ts            # MDX globals — components every .mdx can use without an import
├── components/              # AgentDirective, Header, Logo (drawn from logo.ts), examples/ + ui/<slug>/
├── content/
│   ├── docs/*.mdx
├── content.config.ts        # registers docsCollection()
├── layouts/                 # BaseLayout (NimbusHead), DocsLayout (sidebar/TOC/breadcrumbs)
├── lib/cn.ts                # Tailwind className merger
├── pages/
│   ├── [...slug].astro
│   ├── [...slug]/index.md.ts   # Markdown version of every page, all collections
│   ├── [...slug]/index.mdx.ts  # authored source of every page, all collections
│   ├── [...section]/llms.txt.ts  # per-section llms.txt, nested sections included
│   ├── 404.astro
│   ├── llms.txt.ts
│   ├── llms-full.txt.ts
│   ├── nimbus-api/coordinates.json.ts  # API citation manifest
│   ├── og.png.ts                # site-level OG card
│   ├── og/
│   │   ├── _card.ts             # the card's look, shared by both routes (underscore = not a route)
│   │   ├── _fonts/              # the card's fonts
│   │   └── [...slug].ts         # per-page OG cards
│   └── robots.txt.ts
└── styles/                  # globals.css, prose.css
```

Cloudflare deploys also have `wrangler.jsonc` at the project root. This site adds `src/lib/` (the component page generator and the examples' CSS scoping), `src/components/examples/` (the live examples' frame, settings, root and stylesheet), "View source" in `src/components/ui/page-actions/` (from the frontmatter `source`), and the generated, gitignored `src/content/docs/components/`, the generated pages of `blocks/` and `chat/`, `src/generated/` and `skills/`.

## Writing docs

Frontmatter validates against the schema from `docsCollection()` (`@cloudflare/nimbus-docs/content`). Required: `title`.

```mdx
---
title: My page
description: One-line summary.
---

Content here. The page H1 comes from `title` — don't repeat it in the body.

## Section heading
```

Rules:

- **Components are PascalCase.** Register one in `src/components.ts` to use it in every `.mdx` without an import, or import it in the file that uses it. A pre-build validator catches unresolved names with a "did you mean" hint.
- **Partials use `<Render file="..." />`.** Don't import `.mdx` directly. This site has none yet: the first one adds `partialsCollection()` to `content.config.ts`, the starter's `Render.astro` to `src/components/`, and lives in `src/content/partials/<slug>.mdx`.
- **Icons use Nimbus's `Icon` + Phosphor.** `<Icon name="ph:<glyph>" class="w-4 h-4" />` from `@cloudflare/nimbus-docs/components/Icon.astro`. Glyphs: [phosphoricons.com](https://phosphoricons.com).
- **Don't remove `<AgentDirective />` from `BaseLayout.astro`.** It points agents at `/llms.txt`.

## Adding things

| Goal                         | Action                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| New doc page                 | Create `src/content/docs/<slug>.mdx`. Sidebar picks it up.                                                                                                                                                                                                                                                                                                                                 |
| New partial                  | See "Partials" above; then create `src/content/partials/<slug>.mdx` and use it via `<Render file="<slug>" />`.                                                                                                                                                                                                                                                                             |
| UI from registry             | `npx @cloudflare/nimbus-docs add <slug>`. Register in `src/components.ts` if used in MDX.                                                                                                                                                                                                                                                                                                  |
| Feature recipe               | `npx @cloudflare/nimbus-docs add <feature-slug> --print`. Prints the recipe for you to follow; it changes no files itself.                                                                                                                                                                                                                                                                 |
| Check it builds              | `npx @cloudflare/nimbus-docs check` — build-free preflight (env + structure + authoring + types). `--json` for an agent loop, `--fix` to repair what's safe.                                                                                                                                                                                                                               |
| Custom page route            | Add a file under `src/pages/`.                                                                                                                                                                                                                                                                                                                                                             |
| Custom OG style              | Edit `src/pages/og/_card.ts`. The card draws the logo from `src/components/logo.ts`, the same drawing as the header.                                                                                                                                                                                                                                                                       |
| Check for updates            | `npx @cloudflare/nimbus-docs outdated` — starter files behind their tag + registry components behind.                                                                                                                                                                                                                                                                                      |
| Upgrade Nimbus               | Update the package, then run `npx @cloudflare/nimbus-docs migrate --dry-run --diff`. Review every change and required manual step before applying.                                                                                                                                                                                                                                         |
| Upgrade a starter file       | `npx @cloudflare/nimbus-docs diff <file>` to review, `diff --apply <file>` to pull a clean upstream change.                                                                                                                                                                                                                                                                                |
| Upgrade a registry component | `npx @cloudflare/nimbus-docs add <slug> --overwrite`, then review with `git diff`. Components you edited are kept and listed. To compare one with upstream, commit, run the `--overwrite --yes` command it prints, and read `git diff`; unless the user decided to discard their edits, undo the whole run with `git checkout -- . && git clean -fd`, since it also rewrote `nimbus.json`. |

Sätteri is Nimbus's default Markdown and MDX processor. Extend it using `markdown.mdastPlugins` for Markdown AST transformations or `markdown.hastPlugins` for HTML AST transformations.
If the site replaces Sätteri with another processor, set `admonitions: false` and keep that processor's existing callout implementation.

List installable items: `npx @cloudflare/nimbus-docs list`.

## Sidebar

The sidebar mirrors `src/content/docs/`. A folder becomes a group, and its `index.mdx` is the group's landing page; set `sidebar.group.label` there to rename the group. Within a group, `sidebar.order` sorts entries (lowest first, otherwise alphabetical), `sidebar.label` shortens a page's rail title, and `sidebar.hidden: true` builds a page without listing it.

To add an external link or fix the top-level order, set `sidebar.items` in `defineNimbusConfig` in `astro.config.ts`. Items you list replace the generated top level, and a listed item's `label` wins over the folder's `sidebar.group.label`:

```ts
sidebar: {
  items: [
    { label: "Guides", autogenerate: { directory: "guides" } },
    { label: "GitHub", link: "https://github.com/you/repo" },
  ],
},
```

The header's section tabs come from the same list: each top-level item that autogenerates from another collection (`{ label: "API", autogenerate: { collection: "api", prefix: "/reference" } }`) becomes a tab, and the tabs show once there are two. Folders of `src/content/docs/` and external links stay in the sidebar. For any other header link, edit `src/components/Header.astro`.

Everything else: <https://nimbus-docs.com/navigation/sidebar/>.

## Agent interfaces

Read the release-matched guide at [`node_modules/@cloudflare/nimbus-docs/dist/docs-for-agents.md`](node_modules/@cloudflare/nimbus-docs/dist/docs-for-agents.md), especially for preview packages. Nimbus publishes discovery automatically; add project-owned Skills under `skills/<name>/SKILL.md`. Keep `<WebMCP />` in `BaseLayout.astro` for browser-agent search with default Pagefind, and render `<ConnectMcp />` in `DocsLayout.astro` only when `capabilities.mcpUrl` is set (`agents: { mcp: true }`; needs a server adapter and `@modelcontextprotocol/server`). Markdown negotiation applies to request-rendered pages; static hosting and response headers follow the deployment target's setup.

## Upgrading Nimbus

Keep `nimbus.json` committed. Its `lastReviewedNimbusVersion` is the baseline Nimbus uses to select the versioned reviews crossed by a package upgrade; state-detected migrations come from the current project files. It is not a package pin and should not be edited by hand.

1. Update `@cloudflare/nimbus-docs` with the project's package manager.
2. Preview the complete plan with `npx @cloudflare/nimbus-docs migrate --dry-run --diff`. If no baseline exists yet, add `--from <previous-version>`.
3. Review every versioned entry and resolve each blocked/manual item.
4. Apply safe edits only with explicit consent: `npx @cloudflare/nimbus-docs migrate --yes`. Review the resulting diff, then rerun the preview.
5. When no migration remains, run `npx @cloudflare/nimbus-docs migrate --yes` again to record the completed review in `nimbus.json`.
6. Pull in starter fixes: `npx @cloudflare/nimbus-docs outdated` lists starter files that changed upstream. For each one, review it with `npx @cloudflare/nimbus-docs diff <file>`, and take a clean update with `diff --apply <file>`. Merge files you've edited by hand. `migrate` doesn't cover these.
7. Run the project's typecheck and production build, then run `npx @cloudflare/nimbus-docs check` again for post-build coverage.

Except for task-printing mode (`--print`), `migrate` exits nonzero while work or review remains; that is a pending-upgrade signal, not necessarily a command failure. Never skip versions by changing `nimbus.json` directly.

## Audit this site

First set `site` in `astro.config.ts` to the production URL; a fresh site still has the placeholder. Ask the user for the URL if you don't know it, and never make one up.

Then run `npx @cloudflare/nimbus-docs check --json`. It runs the environment, structural, authoring, and type checks build-free — config validity, `site` placeholder, route collisions, MDX component resolution, the lint rules, and a `tsc` type-check — and returns three top-level signals plus per-scope detail:

- **`status`** (`passed` | `failed` | `partial`) and **`readiness`** (`buildable` | `blocked` | `unknown`) are the primary signals. `status` is the whole-run verdict; `readiness` answers "does env + structure say it builds?". `ok` (=== zero errors) is kept for back-compat only.
- **`findings[{scope,code,severity,file,line,message,fixable,fix}]`** are problems we evaluated. Apply each `fix` (or `check --fix`).
- **`scopes[].notes[{code,reason,requiresBuild?,requiresInput?}]`** are checks we _couldn't_ evaluate yet (e.g. types before a build). A note is never a finding and never carries a `fix` — you resolve it by making the missing thing exist (usually a build), not by `--fix`. `summary.notes` counts them.

Loop until `status !== "failed"` and no finding has a `fix` without `fix.requiresInput` — `summary.fixable` also counts fixes that need input (a placeholder `site`), which `--fix` can't apply for you. An error with no `fix` (such as `nimbus/dependencies-missing`) ends the loop too: do what its message says (install dependencies), then run `check` again, or stop and report it. A `partial` run with nothing left to fix is a **stop** (optionally build, then re-check), not a `--fix` retry. Exit is `1` only when `status` is `"failed"`. For full coverage (types + link-checking) run a build first, then `check` again. With server output, `check` stays `partial` with the note `nimbus/request-rendering-build-required` even after a build: it doesn't verify request-rendered pages, so a passing production build is the gate.

Then walk the categories below for what `check` doesn't cover yet — route-file existence, registry hygiene, the AI surface, post-build search, and Cloudflare config. Emit findings as:

```
- [error|warn|info] FILE:LINE — what + why + fix.
```

End with `Summary: N errors, N warnings.`

- **Config** — `astro.config.ts` calls `nimbus(defineNimbusConfig({ ... }))`; `site` is set; `editPattern` (if set) contains `{path}`; `output:` matches the deploy target.
- **Content** — `content.config.ts` registers `docsCollection()` (and `partialsCollection()` if used); every `.mdx` is inside a registered collection; frontmatter validates.
- **Sidebar** — every sidebar ref resolves to a content entry; no orphans; no slug collisions.
- **MDX** — every PascalCase component in `*.mdx` is registered or imported; every `<Render file=...>` resolves; code-fence languages are valid.
- **Routes** — `llms.txt.ts`, `robots.txt.ts`, `[...slug]/index.md.ts`, `og.png.ts`, `og/[...slug].ts` all exist.
- **Registry hygiene** — every `src/components/ui/<slug>/` is either MDX-registered or imported in `src/`; transitive deps (`lib/cn.ts`, etc.) exist.
- **AI surface** — `<AgentDirective />` renders in `BaseLayout.astro`; doc `<head>` has `<link rel="alternate" type="text/markdown" ...>`.
- **Search** — `data-pagefind-body` is on the docs main wrapper; after a production build, `dist/pagefind/` exists with ≥1 indexed page.
- **Cloudflare** (if applicable) — `wrangler.jsonc` has `name` and `compatibility_date`. Static output: `assets.directory = "./dist"` and `assets.not_found_handling = "404-page"`. Server output (`@astrojs/cloudflare`): no `assets.directory` or `main`; the adapter writes the deploy config to `dist/server/wrangler.json` at build time, so check that file after a build.

## Don't

- Hand-add components under `src/components/ui/` that exists in the Nimbus registry — use `npx @cloudflare/nimbus-docs add <slug>` so deps resolve.
- Import `.mdx` files directly — use `<Render file="..." />`.
- Remove `<AgentDirective />` unless asked.

## Project home

[nimbus-docs.com](https://nimbus-docs.com)
