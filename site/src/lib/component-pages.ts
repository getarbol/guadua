/**
 * The component pages, generated from the library's `*.examples.tsx` files: they stay the one source of
 * every component's documentation, and this module turns each one
 * into a docs page before Astro reads the content. It runs from astro.config.ts, so `astro dev`,
 * `astro build` and `astro sync` always see current pages; nothing it writes is committed.
 *
 * For each examples file it writes:
 * - `src/content/docs/components/<category>/<slug>.mdx`: the title, description, each example's live
 *   preview (an island) and its code, rewritten to import from the published entries (`@arbol-ai/guadua`,
 *   `@arbol-ai/guadua/form`), so the page and its Markdown version show code an app can paste;
 * - `src/generated/examples/<slug>.tsx`: the island that renders one example by index. One module per
 *   file keeps each page's JavaScript to its own examples.
 *
 * It also copies the package's agent skill (`skills/` at the repository root) to `site/skills/`, where
 * Nimbus publishes it at /.well-known/agent-skills/ (Nimbus skips symlinks).
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from '@babel/parser';

/** The repository's root, two folders above this site's `src/lib`. */
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const SITE = join(REPO, 'site');
const PAGES = join(SITE, 'src/content/docs/components');
const ISLANDS = join(SITE, 'src/generated/examples');
const GITHUB = 'https://github.com/getarbol/guadua/blob/main';

/** The package entries, in the order an import is looked up (the root entry first). */
const ENTRIES = [
  ['src/index.ts', '@arbol-ai/guadua'],
  ['src/form.ts', '@arbol-ai/guadua/form'],
  ['src/markdown.ts', '@arbol-ai/guadua/markdown'],
] as const;

// Babel's AST, read structurally: the generator only needs node types, ranges and a few fields.
interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

interface Example {
  title: string;
  description?: string;
  code: string;
}

interface Page {
  slug: string;
  file: string;
  title: string;
  category: string;
  description: string;
  examples: Example[];
}

const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && typeof (value as Node).type === 'string';

const parseModule = (code: string) =>
  parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'] }).program.body as unknown as Node[];

/** Every identifier a node mentions, JSX element names included. */
const identifiers = (node: unknown, found = new Set<string>()): Set<string> => {
  if (Array.isArray(node)) {
    for (const child of node) identifiers(child, found);
    return found;
  }
  if (!isNode(node)) return found;
  if (node.type === 'Identifier' || node.type === 'JSXIdentifier') found.add(node.name as string);
  for (const [key, value] of Object.entries(node)) {
    if (key !== 'loc' && key !== 'leadingComments' && key !== 'trailingComments') identifiers(value, found);
  }
  return found;
};

/** A string the examples write as a literal, a template without expressions, or `'a' + 'b'`. */
const text = (node: unknown): string | undefined => {
  if (!isNode(node)) return undefined;
  if (node.type === 'StringLiteral') return node.value as string;
  if (node.type === 'TemplateLiteral' && (node.expressions as unknown[]).length === 0) {
    return ((node.quasis as Node[])[0]?.value as { cooked: string }).cooked;
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    const left = text(node.left);
    const right = text(node.right);
    return left === undefined || right === undefined ? undefined : left + right;
  }
  return undefined;
};

const property = (object: Node, name: string): Node | undefined =>
  (object.properties as Node[]).find(
    (candidate) =>
      candidate.type === 'ObjectProperty' &&
      isNode(candidate.key) &&
      (candidate.key.name === name || candidate.key.value === name)
  )?.value as Node | undefined;

/** Removes the indentation every line of a snippet shares. */
const dedent = (code: string) => {
  const lines = code.split('\n');
  const indents = lines
    .slice(1)
    .filter((line) => line.trim() !== '')
    .map((line) => /^ */u.exec(line)?.[0].length ?? 0);
  const shared = Math.min(...indents, Number.POSITIVE_INFINITY);
  if (!Number.isFinite(shared) || shared === 0) return code;
  return [lines[0], ...lines.slice(1).map((line) => line.slice(shared))].join('\n');
};

/** `name` → the published entry that exports it, per source module (`src/components/button/button`). */
const readEntries = () => {
  const exported = new Map<string, string>();
  for (const [file, entry] of ENTRIES) {
    for (const statement of parseModule(readFileSync(join(REPO, file), 'utf8'))) {
      if (statement.type !== 'ExportNamedDeclaration' || !isNode(statement.source)) continue;
      const module = resolve(REPO, dirname(file), statement.source.value as string);
      for (const specifier of statement.specifiers as Node[]) {
        const local = (specifier.local as Node).name as string;
        const key = `${module}#${local}`;
        if (!exported.has(key)) exported.set(key, entry);
      }
    }
  }
  return exported;
};

/** The category names, in sidebar order, read from src/docs/component-docs.ts. */
const readCategories = () => {
  const source = readFileSync(join(REPO, 'src/docs/component-docs.ts'), 'utf8');
  const list = /DOCS_CATEGORIES = \[([^\]]*)\]/u.exec(source)?.[1] ?? '';
  return [...list.matchAll(/'([^']+)'/gu)].map((match) => match[1] as string);
};

interface Import {
  local: string;
  imported: string;
  from: string;
  isType: boolean;
}

/** Reads one examples file into its page: what `docs` says, and each example's pasteable code. */
const readPage = (file: string, entries: Map<string, string>): Page => {
  const source = readFileSync(file, 'utf8');
  const body = parseModule(source);
  const slice = (node: Node) => source.slice(node.start, node.end);

  const imports: Import[] = [];
  const declarations = new Map<string, Node>();
  let docs: Node | undefined;
  for (const statement of body) {
    if (statement.type === 'ImportDeclaration') {
      const from = (statement.source as Node).value as string;
      for (const specifier of statement.specifiers as Node[]) {
        const local = (specifier.local as Node).name as string;
        const imported =
          specifier.type === 'ImportSpecifier' ? ((specifier.imported as Node).name as string) : local;
        const isType = statement.importKind === 'type' || specifier.importKind === 'type';
        imports.push({ local, imported, from, isType });
      }
      continue;
    }
    const declaration =
      statement.type === 'ExportNamedDeclaration' && isNode(statement.declaration)
        ? statement.declaration
        : statement;
    if (declaration.type === 'FunctionDeclaration' && isNode(declaration.id)) {
      declarations.set(declaration.id.name as string, statement);
    }
    if (declaration.type === 'VariableDeclaration' || declaration.type === 'TSTypeAliasDeclaration') {
      const declarators =
        declaration.type === 'VariableDeclaration' ? (declaration.declarations as Node[]) : [declaration];
      for (const declarator of declarators) {
        const name = (declarator.id as Node).name as string;
        if (name === 'docs') {
          docs = declarator.init as Node;
          if (docs.type === 'TSSatisfiesExpression' || docs.type === 'TSAsExpression') {
            docs = docs.expression as Node;
          }
        } else {
          declarations.set(name, statement);
        }
      }
    }
    if (declaration.type === 'TSInterfaceDeclaration') {
      declarations.set((declaration.id as Node).name as string, statement);
    }
  }
  if (docs?.type !== 'ObjectExpression') throw new Error(`${file}: no \`export const docs = { … }\``);

  const field = (name: string) => {
    const value = text(property(docs as Node, name));
    if (value === undefined) throw new Error(`${file}: docs.${name} must be a string literal`);
    return value;
  };

  const exampleNodes = (property(docs, 'examples')?.elements ?? []) as Node[];
  const examples = exampleNodes.map((example, index) => {
    const title = text(property(example, 'title'));
    if (title === undefined) throw new Error(`${file}: examples[${index}].title must be a string literal`);
    const render = property(example, 'render');
    if (render?.type !== 'ArrowFunctionExpression') {
      throw new Error(`${file}: examples[${index}].render must be an arrow function`);
    }
    const renderBody = render.body as Node;
    const snippet = dedent(renderBody.type === 'BlockStatement' ? slice(render) : slice(renderBody));

    // The file's own helpers the snippet uses, and the helpers they use, in the file's order.
    const used = new Set<string>();
    const pending = [...identifiers(renderBody)];
    while (pending.length > 0) {
      const name = pending.pop() as string;
      const declaration = declarations.get(name);
      if (used.has(name) || declaration === undefined) continue;
      used.add(name);
      pending.push(...identifiers(declaration));
    }
    const helpers = [...new Set([...used].map((name) => declarations.get(name) as Node))]
      .toSorted((a, b) => a.start - b.start)
      .map((node) => slice(node).replace(/^export /u, ''));

    const mentioned = identifiers([renderBody, ...[...used].map((name) => declarations.get(name))]);
    const code = [importLines(file, imports, mentioned, entries), helpers.join('\n\n'), snippet]
      .filter((part) => part !== '')
      .join('\n\n');
    const description = text(property(example, 'description'));
    return description === undefined ? { title, code } : { title, description, code };
  });

  return {
    slug: basename(file).replace('.examples.tsx', ''),
    file: relative(REPO, file),
    title: field('title'),
    category: field('category'),
    description: field('description'),
    examples,
  };
};

/** The imports a snippet needs, the library's own rewritten to the published entry that exports them. */
const importLines = (
  file: string,
  imports: Import[],
  mentioned: Set<string>,
  entries: Map<string, string>
) => {
  const groups = new Map<string, { values: string[]; types: string[] }>();
  for (const item of imports) {
    if (!mentioned.has(item.local) || item.from.endsWith('/docs/component-docs')) continue;
    let from = item.from;
    if (from.startsWith('.')) {
      const module = resolve(dirname(file), from);
      from = entries.get(`${module}#${item.imported}`) ?? '@arbol-ai/guadua';
    }
    const group = groups.get(from) ?? { values: [], types: [] };
    const name = item.imported === item.local ? item.local : `${item.imported} as ${item.local}`;
    (item.isType ? group.types : group.values).push(name);
    groups.set(from, group);
  }
  const lines: string[] = [];
  const order = [...groups.keys()].toSorted((a, b) => {
    const rank = (from: string) => (from.startsWith('@arbol-ai/') ? 1 : 0);
    return rank(a) - rank(b) || a.localeCompare(b);
  });
  for (const from of order) {
    const group = groups.get(from) as { values: string[]; types: string[] };
    if (group.values.length > 0)
      lines.push(`import { ${group.values.toSorted().join(', ')} } from '${from}';`);
    if (group.types.length > 0) {
      lines.push(`import type { ${group.types.toSorted().join(', ')} } from '${from}';`);
    }
  }
  return lines.join('\n');
};

/** Text an MDX page shows as prose: braces and angle brackets would be read as code. */
const prose = (value: string) => value.replaceAll(/[{}<>]/gu, (char) => `&#${char.codePointAt(0)};`);

/** A YAML double-quoted string. */
const yaml = (value: string) => JSON.stringify(value);

/** A code fence longer than any backtick run inside the code. */
const fence = (code: string, lang: string) => {
  const longest = Math.max(2, ...[...code.matchAll(/`+/gu)].map((run) => run[0].length));
  const marks = '`'.repeat(longest + 1);
  return `${marks}${lang}\n${code}\n${marks}`;
};

const kebab = (value: string) => value.toLowerCase().replaceAll(/[^a-z0-9]+/gu, '-');

const islandModule = (page: Page) => {
  const target = relative(ISLANDS, join(REPO, page.file)).replace(/\.tsx$/u, '');
  return `// Generated by site/src/lib/component-pages.ts from ${page.file}. Edit that file.
import { ExampleRoot } from '../../components/examples/ExampleRoot';
import { docs } from '${target.startsWith('.') ? target : `./${target}`}';

/** One live example of ${page.title}, by its index in \`docs.examples\`. */
export default function Example({ index }: { index: number }) {
  return <ExampleRoot render={docs.examples[index]?.render} />;
}
`;
};

const pageSource = (page: Page, order: number) => {
  const sections = page.examples.flatMap((example, index) => [
    `## ${prose(example.title)}`,
    ...(example.description === undefined ? [] : [prose(example.description)]),
    `<ExampleFrame>\n  <Example client:visible index={${index}} />\n</ExampleFrame>`,
    fence(example.code, 'tsx'),
  ]);
  return `---
title: ${yaml(page.title)}
description: ${yaml(page.description)}
sidebar:
  order: ${order}
---
{/* Generated by site/src/lib/component-pages.ts from ${page.file}. Edit that file. */}
import Example from '@/generated/examples/${page.slug}';

${prose(page.description)}

${sections.join('\n\n')}

## Types

Props and options are typed on the export in the package. Prefer the TypeScript types and the JSDoc on the
component over inventing names. Paste from the examples above (imports already use the published entry).

## Source

The examples above are [\`${page.file}\`](${GITHUB}/${page.file}).
`;
};

const categoryIndex = (category: string, order: number, pages: Page[]) => `---
title: ${yaml(category)}
description: ${yaml(`The ${category.toLowerCase()} components of @arbol-ai/guadua: ${pages.map((page) => page.title).join(', ')}.`)}
sidebar:
  order: ${order}
  group:
    label: ${yaml(category)}
---
{/* Generated by site/src/lib/component-pages.ts. */}

${pages.map((page) => `- [${page.title}](/components/${kebab(category)}/${page.slug}/): ${prose(page.description)}`).join('\n')}
`;

const componentsIndex = (categories: [string, Page[]][]) => `---
title: "Components"
description: "Every component of @arbol-ai/guadua, by category, each with live examples and the code to paste."
sidebar:
  order: 10
  group:
    label: "Components"
---
{/* Generated by site/src/lib/component-pages.ts. */}

Each page shows a component's live examples, in the library's own theme, and the code for each one,
importing from the package entry that publishes it. Agents: prefer each page's Markdown
(\`/components/.../index.md\` or \`Accept: text/markdown\`) and the [package map](/get-started/package-map/).

${categories
  .map(
    ([category, pages]) =>
      `## ${category}\n\n${pages.map((page) => `- [${page.title}](/components/${kebab(category)}/${page.slug}/)`).join('\n')}`
  )
  .join('\n\n')}
`;


const findExamples = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findExamples(path);
    return entry.name.endsWith('.examples.tsx') ? [path] : [];
  });

/** Writes every component page, island and the published skill. Returns how many pages it wrote. */
export const generateComponentPages = () => {
  const entries = readEntries();
  const categories = readCategories();
  const pages = findExamples(join(REPO, 'src'))
    .map((file) => readPage(file, entries))
    .toSorted((a, b) => a.title.localeCompare(b.title));

  const unknown = pages.find((page) => !categories.includes(page.category));
  if (unknown !== undefined) throw new Error(`${unknown.file}: unknown category ${unknown.category}`);
  const slugs = new Set<string>();
  for (const page of pages) {
    if (slugs.has(page.slug)) throw new Error(`Two examples files are named ${page.slug}.examples.tsx`);
    slugs.add(page.slug);
  }

  rmSync(PAGES, { recursive: true, force: true });
  rmSync(ISLANDS, { recursive: true, force: true });
  mkdirSync(ISLANDS, { recursive: true });

  const grouped: [string, Page[]][] = categories
    .map((category): [string, Page[]] => [category, pages.filter((page) => page.category === category)])
    .filter(([, list]) => list.length > 0);
  writeFile(join(PAGES, 'index.mdx'), componentsIndex(grouped));
  for (const [categoryOrder, [category, list]] of grouped.entries()) {
    const folder = join(PAGES, kebab(category));
    writeFile(join(folder, 'index.mdx'), categoryIndex(category, categoryOrder + 1, list));
    for (const [order, page] of list.entries()) {
      writeFile(join(folder, `${page.slug}.mdx`), pageSource(page, order + 1));
      writeFile(join(ISLANDS, `${page.slug}.tsx`), islandModule(page));
    }
  }

  writeSystemPages();

  const skills = join(SITE, 'skills');
  rmSync(skills, { recursive: true, force: true });
  if (existsSync(join(REPO, 'skills'))) cpSync(join(REPO, 'skills'), skills, { recursive: true });

  return pages.length;
};

/** The system's documents (docs/ at the repository's root), published as the site's "System" section. */
const SYSTEM_PAGES = [
  {
    source: 'docs/ui-system.md',
    slug: 'interface',
    title: 'The interface system',
    description:
      'Who reads the screen, and every rule that follows: the four faces and eleven sizes, how a number is written, what each colour means, icons, surfaces, forms, charts and the four durations, with the study behind them.',
    order: 1,
  },
  {
    source: 'docs/design.md',
    slug: 'design',
    title: 'Design principles',
    description:
      'What premium and soft means on a screen drawn with Guadua, how a question before an irreversible action is asked, and how a change to the look is proposed.',
    order: 2,
  },
  {
    source: 'docs/waiting.md',
    slug: 'waiting',
    title: 'Waiting',
    description:
      'Which signal each wait gets and when: nothing under 150 ms, dimmed content and a gold line, a skeleton for a page, a spinner inside its own button that never changes its size.',
    order: 3,
  },
  {
    source: 'docs/forms.md',
    slug: 'forms',
    title: 'Forms',
    description:
      'When a field says what is wrong, why nothing moves when it does, the keyboard, the button that sends, and asking before what cannot be undone.',
    order: 4,
  },
  {
    source: 'docs/state.md',
    slug: 'state',
    title: 'Where state lives',
    description:
      'One owner for every piece of state: the address with TanStack Router, reads and writes with TanStack Query, typing with TanStack Form, and the component for the rest.',
    order: 5,
  },
  {
    source: 'docs/address.md',
    slug: 'address',
    title: 'The address',
    description:
      'What a reload, Back or a shared link keeps: searches, filters, views and dialogs in typed search params, and what never goes in a URL.',
    order: 6,
  },
] as const;

/** The pages the documents link to, by the file name they use between themselves. */
const SYSTEM_LINKS = new Map<string, string>(
  SYSTEM_PAGES.map((page) => [basename(page.source), `/system/${page.slug}/`])
);

/**
 * Writes the system's documents as Markdown pages, with their pictures served from the site
 * (`public/ui-system/`): the documents in docs/ stay the one source, as the examples are for the components.
 */
const writeSystemPages = () => {
  const folder = join(SITE, 'src/content/docs/system');
  rmSync(folder, { recursive: true, force: true });
  const pictures = join(SITE, 'public/ui-system');
  rmSync(pictures, { recursive: true, force: true });
  cpSync(join(REPO, 'docs/ui-system'), pictures, { recursive: true });

  writeFile(
    join(folder, 'index.mdx'),
    `---
title: "System"
description: "The rules every screen drawn with Guadua shares, the study behind them, and the principles a product keeps."
sidebar:
  order: 5
  group:
    label: "System"
---
{/* Generated by site/src/lib/component-pages.ts from docs/. */}

${SYSTEM_PAGES.map((page) => `- [${page.title}](/system/${page.slug}/): ${prose(page.description)}`).join('\n')}
`
  );
  for (const page of SYSTEM_PAGES) {
    const text = readFileSync(join(REPO, page.source), 'utf8')
      // The document's own title becomes the page's.
      .replace(/^# .*\n+/u, '')
      .replaceAll(/\]\(ui-system\/([^)]*)\)/gu, '](/ui-system/$1)')
      .replaceAll(/\]\(([a-z-]+\.md)(#[^)]*)?\)/gu, (match, file: string, anchor = '') => {
        const target = SYSTEM_LINKS.get(file);
        return target === undefined ? match : `](${target}${anchor})`;
      });
    writeFile(
      join(folder, `${page.slug}.md`),
      `---
title: ${yaml(page.title)}
description: ${yaml(page.description)}
sidebar:
  order: ${page.order}
---
<!-- Generated by site/src/lib/component-pages.ts from ${page.source}. Edit that file. -->

${text}`
    );
  }
};

const writeFile = (path: string, content: string) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};
