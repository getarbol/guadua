import { llmsRoute } from "@cloudflare/nimbus-docs/agent-endpoints";

// The generated index, plus where the package and its agent skill live
// outside this site (https://nimbus-docs.com/ai/override-markdown/).
const PACKAGE = `
## Package

- [@arbol-ai/guadua on npm](https://www.npmjs.com/package/@arbol-ai/guadua): install with \`bun add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20\`.
- [Source on GitHub](https://github.com/getarbol/project-arbol-guadua): MIT. Every component page's examples are its \`src/**/*.examples.tsx\` files; the system's rules are \`docs/ui-system.md\`.
- [Agent skill](https://guadua.getarbol.com/.well-known/agent-skills/index.json): \`guadua\`, also linked into a project by installing the package.
- [ui-sdk for agents](https://ui-sdk.dev/llms.txt): the components and behaviors this library styles, and the agent bridge it re-exports.
`;

export const { GET } = llmsRoute({ body: (text) => `${text.trimEnd()}\n${PACKAGE}` });
