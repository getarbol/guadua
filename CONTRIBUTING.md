# Contributing

Thanks for helping! `@arbol-ai/guadua` is the interface Árbol draws its products with, born in Folium.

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

4. Add a line to `CHANGELOG.md` when users see the change.

The maintainers run `bun run verify` before merging. A release raises `version` in `package.json` and dates its
section in `CHANGELOG.md`; once that reaches `main`, the Publish workflow verifies it, publishes it to npm with
provenance and releases it on GitHub. The maintainers deploy the site (`bun run deploy`) from their machines.

## Reporting problems

Use the issue templates. Report security problems privately, as [SECURITY.md](./SECURITY.md) describes.
Everyone taking part follows the [code of conduct](./CODE_OF_CONDUCT.md).
