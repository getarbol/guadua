import { llmsRoute } from '@cloudflare/nimbus-docs/agent-endpoints';

// The generated index, plus where the package and its agent skill live
// outside this site (https://nimbus-docs.com/ai/override-markdown/).
const PACKAGE = `
## Package

- [@arbol-ai/guadua on npm](https://www.npmjs.com/package/@arbol-ai/guadua): install with \`bun add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20\`.
- [Source on GitHub](https://github.com/getarbol/guadua): MIT. Every component page's examples are its \`src/**/*.examples.tsx\` files; the system's rules are \`docs/ui-system.md\`.
- [For agents](https://guadua.getarbol.com/for-agents/): skill, Markdown negotiation, MCP, recommended fetch order.
- [Package map](https://guadua.getarbol.com/start/package-map/): type-first index of public exports.
- [Agent skill](https://guadua.getarbol.com/.well-known/agent-skills/index.json): \`guadua\`, also linked into a project by installing the package.
- [ui-sdk for agents](https://ui-sdk.dev/llms.txt): the components and behaviors this library styles, and the agent bridge it re-exports.

## Brand

- [The family](https://guadua.getarbol.com/brand/): Arbol's eight products (arbol, amate, caoba, saman, ambar, manglar, guadua, nido; names without accents), what each is, its colours (icon, text, soft) and the rules.
- [Logos and icons](https://guadua.getarbol.com/brand/logos/) and [Logo motion](https://guadua.getarbol.com/brand/motion/): every SVG, still, animated and loading, in ink and white.
- [family.json](https://guadua.getarbol.com/brand/family.json): the same list as data. Files are at \`https://guadua.getarbol.com/brand/<key>-<logo|mark|icon>…svg\` and in the package as \`@arbol-ai/guadua/brand/<file>\`.

## Agent reading order

1. /for-agents/ (skill, discovery, MCP) then /start/package-map/
2. The component's /components/<slug>/index.md (pasteable examples, then its props)
3. /blocks/ for a whole screen; /patterns/ for forms, waiting, state and the address
4. /foundations/ only when choosing size, colour, face or duration
5. Prefer /section/llms-full.txt over scraping HTML when you need a whole section
`;

export const { GET } = llmsRoute({ body: (text) => `${text.trimEnd()}\n${PACKAGE}` });
