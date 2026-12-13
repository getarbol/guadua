# Contributing

Thanks for helping! `@arbol-ai/guadua` is the interface Arbol draws its products with, born in Folium.

## Setup

```bash
bun install
bun run dev        # the documentation site at http://localhost:5173
```

You need [Bun](https://bun.sh) 1.4 and Node.js 22.18 or later. The toolchain is [Vite+](https://viteplus.dev)
(`vp`, installed with the project).

## Making a change

1. Read [CLAUDE.md](./CLAUDE.md), [docs/design.md](./docs/design.md) and
   [docs/ui-system.md](./docs/ui-system.md). A size, colour or duration outside the system is a new row in its
   tables, with its reason and a picture of the proof, in the same pull request.
2. A component lives in `src/components/<name>/`, beside its `<name>.examples.tsx`, which is its page on the
   documentation site.
3. Before opening a pull request:

   ```bash
   bun run verify          # types, vp check, the system's check, vp pack, the site build and the package checks
   ```

4. Describe user-visible changes under `## Unreleased` at the top of `CHANGELOG.md`. Leave the version to the workflow.

## Releases

The [Publish workflow](https://github.com/getarbol/guadua/actions/workflows/publish.yml) runs on `main`.
Documentation and instruction-only pushes skip it. A manual run on `main` can deploy those edits immediately.

After `bun run verify`, the workflow compares the built package with the last release. A change to an example
or the site's code deploys the site without publishing a package if the distributed files and public manifest
are unchanged. For a package change, use these conventions in the commit that reaches `main` (the pull request
title for a squash merge).

| Commit                                                      | Version change |
| ----------------------------------------------------------- | -------------- |
| `fix: …` or any other unmarked change                       | Patch          |
| `feat: …` or `feat(scope): …`                               | Minor          |
| `feat!: …`, `fix(scope)!: …` or a `BREAKING CHANGE:` footer | Major          |

The largest change since the last release wins. A higher stable version supplied in `package.json` takes
precedence. The workflow dates the Unreleased section or uses commit subjects if there is no section.
It records the version and notes together on `main`, publishes to npm with provenance, creates the GitHub
release and deploys the verified site and MCP server to Cloudflare. To resume an interrupted release, run
Publish on `main` again.

## Reporting problems

Use the issue templates. Report security problems privately, as [SECURITY.md](./SECURITY.md) describes.
Everyone taking part follows the [code of conduct](./CODE_OF_CONDUCT.md).
