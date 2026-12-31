/**
 * The generated pages of the site, written before Astro reads the content. It runs from astro.config.ts, so
 * `astro dev`, `astro build` and `astro sync` always see current pages; nothing it writes is committed.
 *
 * Components, blocks and the chat: the library's `*.examples.tsx` files stay the one source of their documentation.
 * For each one it writes
 * - `src/content/docs/<section>/<slug>.mdx` (`components`, `blocks` or `chat`, by where the file sits): the title,
 *   the description (once, as the page's lead), then, as Kumo's pages, Installation (the import line), Usage (the
 *   first example), Examples (the others), each a live preview (an island) and its code rewritten to import from
 *   the published entries, an API reference read from the source (props with types, defaults and JSDoc, and the
 *   item types they name), and Accessibility (`docs.accessibility` and the ui-sdk parts it is built on);
 * - `src/generated/examples/<slug>.tsx`: the island that renders one example by index. One module per file keeps
 *   each page's JavaScript to its own examples.
 * Each section is one flat folder, so the sidebar lists it A to Z; the components' and the chat's indexes group them
 * by category. The hand-written pages of those folders stay (`KEPT`).
 *
 * Foundations and Patterns: the repository's `docs/*.md`. `docs/ui-system.md` is split by its `## ` headings into
 * one short page per subject (`FOUNDATION_PAGES`); the other documents are one page each.
 *
 * It also copies the package's agent skill (`skills/` at the repository root) to `site/skills/`, where Nimbus
 * publishes it at /.well-known/agent-skills/ (Nimbus skips symlinks).
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from '@babel/parser';

/** The repository's root, two folders above this site's `src/lib`. */
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const SITE = join(REPO, 'site');
const CONTENT = join(SITE, 'src/content/docs');
const ISLANDS = join(SITE, 'src/generated/examples');
const GITHUB = 'https://github.com/getarbol/guadua/blob/main';

/** The package entries, in the order an import is looked up (the root entry first). */
const ENTRIES = (
  [
    ['src/index.ts', '@arbol-ai/guadua'],
    ['src/form.ts', '@arbol-ai/guadua/form'],
    ['src/markdown.ts', '@arbol-ai/guadua/markdown'],
    ['src/format.ts', '@arbol-ai/guadua/format'],
    ['src/chat.ts', '@arbol-ai/guadua/chat'],
    ['src/chat-eve.ts', '@arbol-ai/guadua/chat/eve'],
    ['src/chat-assistant.ts', '@arbol-ai/guadua/chat/assistant'],
    ['src/agent.ts', '@arbol-ai/guadua/agent'],
    ['src/audio.ts', '@arbol-ai/guadua/audio'],
    ['src/pdf.ts', '@arbol-ai/guadua/pdf'],
  ] as const
).filter(([file]) => existsSync(join(REPO, file)));

/**
 * The three sections of generated pages, by where the examples file sits in the library: `src/blocks/` are blocks
 * (a part of a page or a whole one), `src/chat/` is the assistant's chat, everything else is a component. Each is a
 * folder of the site (`/components/`, `/blocks/`, `/chat/`) and a group of the sidebar, its pages A to Z.
 */
type Section = 'components' | 'blocks' | 'chat';

const sectionOf = (file: string): Section => {
  const path = relative(join(REPO, 'src'), file);
  if (path.startsWith('blocks/')) return 'blocks';
  if (path.startsWith('chat/')) return 'chat';
  return 'components';
};

/**
 * The pages of a generated folder written by hand, which the generator keeps: the Blocks overview and its whole
 * screens (`blocks/screens/`, a folder of its own), and the chat's pages about its two entries for an agent.
 */
const KEPT: Record<Section, string[]> = {
  components: [],
  blocks: ['index.mdx', 'screens'],
  chat: ['assistant.mdx', 'eve.mdx'],
};

/** The optional peers an entry needs beyond React, ui-sdk and Tailwind, for a page's Installation section. */
const ENTRY_PEERS: Record<string, string[]> = {
  '@arbol-ai/guadua/form': ['@tanstack/react-form'],
  '@arbol-ai/guadua/markdown': [
    '@tiptap/core',
    '@tiptap/extensions',
    '@tiptap/markdown',
    '@tiptap/pm',
    '@tiptap/react',
    '@tiptap/starter-kit',
  ],
  '@arbol-ai/guadua/chat': ['react-markdown', 'remark-gfm'],
  '@arbol-ai/guadua/chat/eve': ['eve'],
  '@arbol-ai/guadua/chat/assistant': ['@tanstack/react-query', 'eve', 'react-markdown', 'remark-gfm'],
  '@arbol-ai/guadua/pdf': ['pdfjs-dist'],
};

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
  section: Section;
  file: string;
  title: string;
  category: string;
  description: string;
  /** What a keyboard and a screen reader meet, from `docs.accessibility`. */
  accessibility?: string;
  examples: Example[];
  /** The names a product imports to use it, by entry: the Installation section. */
  installs: Map<string, string[]>;
  /** The library's names the examples import from modules beside them: what the API section documents. */
  subjects: { name: string; module: string }[];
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

  const subjects = subjectsOf(file, imports);
  const accessibility = text(property(docs, 'accessibility'));
  return {
    subjects,
    installs: installsOf(file, imports, subjects, entries),
    slug: basename(file).replace('.examples.tsx', ''),
    section: sectionOf(file),
    file: relative(REPO, file),
    title: field('title'),
    category: field('category'),
    description: field('description'),
    ...(accessibility === undefined ? {} : { accessibility }),
    examples,
  };
};

/** One import, its names on lines of their own when it would run past 90 columns. */
const importLine = (keyword: string, names: string[], from: string) => {
  const sorted = names.toSorted();
  const line = `${keyword} { ${sorted.join(', ')} } from '${from}';`;
  if (line.length <= 90) return line;
  return `${keyword} {\n${sorted.map((name) => `  ${name},`).join('\n')}\n} from '${from}';`;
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
      // A name no entry publishes is the examples' own (invented sample data): it stays a module of the reader's.
      from = entries.get(`${module}#${item.imported}`) ?? `./${basename(module)}`;
    }
    const group = groups.get(from) ?? { values: [], types: [] };
    const name = item.imported === item.local ? item.local : `${item.imported} as ${item.local}`;
    (item.isType ? group.types : group.values).push(name);
    groups.set(from, group);
  }
  const lines: string[] = [];
  const order = [...groups.keys()].toSorted((a, b) => {
    const rank = (from: string) => {
      if (from.startsWith('.')) return 2;
      return from.startsWith('@arbol-ai/') ? 1 : 0;
    };
    return rank(a) - rank(b) || a.localeCompare(b);
  });
  for (const from of order) {
    const group = groups.get(from) as { values: string[]; types: string[] };
    if (group.values.length > 0) lines.push(importLine('import', group.values, from));
    if (group.types.length > 0) lines.push(importLine('import type', group.types, from));
  }
  return lines.join('\n');
};

/**
 * What a product imports to use a page's subject, by the entry that publishes it: the subjects the API section
 * documents, or, for a page without one, every name of the library its examples import.
 */
const installsOf = (
  file: string,
  imports: Import[],
  subjects: { name: string; module: string }[],
  entries: Map<string, string>
) => {
  const installs = new Map<string, string[]>();
  const add = (module: string, name: string) => {
    const entry = entries.get(`${module.replace(/(\/index)?\.tsx?$/u, '')}#${name}`);
    if (entry === undefined) return;
    const names = installs.get(entry) ?? [];
    if (!names.includes(name)) names.push(name);
    installs.set(entry, names);
  };
  for (const subject of subjects) add(subject.module, subject.name);
  if (installs.size > 0) return installs;
  for (const item of imports) {
    if (item.isType || !item.from.startsWith('.')) continue;
    add(resolve(dirname(file), item.from), item.imported);
  }
  return installs;
};

/**
 * Text an MDX page shows as prose: braces and angle brackets would be read as code, so they become entities,
 * except inside `inline code`, where MDX shows an entity as typed.
 */
const prose = (value: string) =>
  value
    .split(/(`[^`]*`)/u)
    .map((part, index) =>
      index % 2 === 1 ? part : part.replaceAll(/[{}<>]/gu, (char) => `&#${char.codePointAt(0)};`)
    )
    .join('');

/** A YAML double-quoted string. */
const yaml = (value: string) => JSON.stringify(value);

/** A code fence longer than any backtick run inside the code. */
const fence = (code: string, lang: string) => {
  const longest = Math.max(2, ...[...code.matchAll(/`+/gu)].map((run) => run[0].length));
  const marks = '`'.repeat(longest + 1);
  return `${marks}${lang}\n${code}\n${marks}`;
};

const kebab = (value: string) =>
  value
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');

// ---------------------------------------------------------------------------------------------------------------
// The API section: read from the component's own source with Babel, without type-checking. It reads what is
// written beside the function (an inline props type, or a type or interface in the same module or one it imports
// from), so a prop the source does not name (the rest of a ui-sdk part's props) is said in one line, not listed.
// ---------------------------------------------------------------------------------------------------------------

interface Prop {
  name: string;
  optional: boolean;
  type: string;
  fallback?: string;
  doc?: string;
}

interface Api {
  name: string;
  /** The members the source writes out. */
  props: Prop[];
  /** Types it takes every prop of, written as the source writes them (`ComponentProps<typeof ButtonPart>`). */
  inherits: string[];
  /** What to show when the parameter is not an object type: its signature. */
  signature?: string;
  doc?: string;
  /** The module the function is declared in, where the names its props' types use are looked up. */
  file?: string;
}

const MODULE_EXTENSIONS = ['.tsx', '.ts', '/index.tsx', '/index.ts'];

const resolveModule = (from: string, specifier: string) => {
  const base = resolve(dirname(from), specifier);
  return MODULE_EXTENSIONS.map((extension) => base + extension).find((candidate) => existsSync(candidate));
};

const moduleCache = new Map<string, { source: string; body: Node[] }>();
const readModule = (file: string) => {
  let parsed = moduleCache.get(file);
  if (parsed === undefined) {
    const source = readFileSync(file, 'utf8');
    parsed = { source, body: parseModule(source) };
    moduleCache.set(file, parsed);
  }
  return parsed;
};

/** The JSDoc block right above a node, as one paragraph: `{@link X}` becomes `X`. */
const jsdoc = (node: Node) => {
  const comments = (node.leadingComments ?? []) as { type: string; value: string }[];
  const block = comments.findLast(
    (comment) => comment.type === 'CommentBlock' && comment.value.startsWith('*')
  );
  if (block === undefined) return undefined;
  const lines = block.value.split('\n').map((line) => line.replace(/^\s*\*+ ?/u, '').trim());
  // The description ends at the first tag (`@example`, `@param`): what follows is code or metadata.
  const tag = lines.findIndex((line) => line.startsWith('@'));
  const text = (tag === -1 ? lines : lines.slice(0, tag))
    .join(' ')
    .replaceAll(/\{@link\s+([^}\s]+)\s*\}/gu, '`$1`')
    .replaceAll(/\s+/gu, ' ')
    .trim();
  return text === '' ? undefined : text;
};

/** Finds a top-level declaration by name in a module, following `export { X } from './y'`. */
const findDeclaration = (
  name: string,
  file: string,
  depth = 0
): { node: Node; statement: Node; file: string } | undefined => {
  if (depth > 3) return undefined;
  const { body } = readModule(file);
  for (const statement of body) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' && isNode(statement.declaration)
        ? statement.declaration
        : statement;
    if (
      (declaration.type === 'FunctionDeclaration' ||
        declaration.type === 'TSInterfaceDeclaration' ||
        declaration.type === 'TSTypeAliasDeclaration') &&
      isNode(declaration.id) &&
      declaration.id.name === name
    ) {
      return { node: declaration, statement, file };
    }
    if (declaration.type === 'VariableDeclaration') {
      for (const declarator of declaration.declarations as Node[]) {
        if ((declarator.id as Node).name === name) return { node: declarator, statement, file };
      }
    }
  }
  // Re-exported or imported from a module beside it.
  for (const statement of body) {
    if (
      (statement.type !== 'ExportNamedDeclaration' && statement.type !== 'ImportDeclaration') ||
      !isNode(statement.source)
    ) {
      continue;
    }
    const specifier = statement.source.value as string;
    if (!specifier.startsWith('.')) continue;
    const match = (statement.specifiers as Node[]).find((candidate) => {
      const local =
        (candidate.local as Node | undefined)?.name ?? (candidate.exported as Node | undefined)?.name;
      const exported = (candidate.exported as Node | undefined)?.name;
      return local === name || exported === name;
    });
    if (match === undefined) continue;
    const target = resolveModule(file, specifier);
    if (target === undefined) continue;
    const original =
      ((match.imported as Node | undefined)?.name as string | undefined) ??
      ((match.local as Node | undefined)?.name as string | undefined) ??
      name;
    const found = findDeclaration(original, target, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
};

const oneLine = (value: string) =>
  value
    .replaceAll(/\s+/gu, ' ')
    .replaceAll(/([[(<{]) /gu, '$1')
    .trim();

/** The members of an object type, and what it inherits, following local and imported type names. */
const membersOf = (type: Node, file: string, depth = 0): { props: Prop[]; inherits: string[] } => {
  const { source } = readModule(file);
  const slice = (node: Node) => source.slice(node.start, node.end);
  if (depth > 4) return { props: [], inherits: [slice(type)] };
  if (type.type === 'TSTypeLiteral' || type.type === 'TSInterfaceBody') {
    const members = (type.type === 'TSTypeLiteral' ? type.members : type.body) as Node[];
    const props = members
      .filter((member) => member.type === 'TSPropertySignature' || member.type === 'TSMethodSignature')
      .map((member) => {
        const key = member.key as Node;
        const name = (key.name ?? key.value) as string;
        const annotation = member.typeAnnotation as Node | undefined;
        const typeText =
          member.type === 'TSMethodSignature'
            ? oneLine(slice(member).replace(/^[^(]*/u, ''))
            : annotation
              ? oneLine(slice(annotation.typeAnnotation as Node))
              : 'unknown';
        return { name, optional: member.optional === true, type: typeText, doc: jsdoc(member) };
      });
    return { props, inherits: [] };
  }
  if (type.type === 'TSIntersectionType') {
    const parts = (type.types as Node[]).map((part) => membersOf(part, file, depth + 1));
    return { props: parts.flatMap((part) => part.props), inherits: parts.flatMap((part) => part.inherits) };
  }
  if (type.type === 'TSTypeReference' && isNode(type.typeName) && type.typeName.type === 'Identifier') {
    const found = findDeclaration(type.typeName.name as string, file);
    if (found?.node.type === 'TSTypeAliasDeclaration') {
      return membersOf(found.node.typeAnnotation as Node, found.file, depth + 1);
    }
    if (found?.node.type === 'TSInterfaceDeclaration') {
      const own = membersOf(found.node.body as Node, found.file, depth + 1);
      const { source: declared } = readModule(found.file);
      const extended = ((found.node.extends ?? []) as Node[]).map((heritage) =>
        oneLine(declared.slice(heritage.start, heritage.end))
      );
      return { props: own.props, inherits: [...extended, ...own.inherits] };
    }
  }
  return { props: [], inherits: [oneLine(slice(type))] };
};

/** The defaults a function's destructured first parameter writes (`tone = 'neutral'`). */
const defaultsOf = (parameter: Node, source: string) => {
  const defaults = new Map<string, string>();
  const pattern = parameter.type === 'AssignmentPattern' ? (parameter.left as Node) : parameter;
  if (pattern.type !== 'ObjectPattern') return defaults;
  for (const property of pattern.properties as Node[]) {
    if (property.type !== 'ObjectProperty' || !isNode(property.value)) continue;
    const value = property.value;
    if (value.type === 'AssignmentPattern') {
      const key = (property.key as Node).name as string;
      const right = value.right as Node;
      defaults.set(key, oneLine(source.slice(right.start, right.end)));
    }
  }
  return defaults;
};

/** A function (declared, or an arrow in a `const`) and the statement that carries its JSDoc. */
const functionOf = (found: { node: Node; statement: Node }) => {
  if (found.node.type === 'FunctionDeclaration') return found.node;
  if (found.node.type === 'VariableDeclarator' && isNode(found.node.init)) {
    const init = found.node.init;
    if (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression') return init;
  }
  return undefined;
};

const readApi = (name: string, module: string): Api | undefined => {
  const found = findDeclaration(name, module);
  if (found === undefined) return undefined;
  const fn = functionOf(found);
  if (fn === undefined) return undefined;
  const { source } = readModule(found.file);
  const doc = jsdoc(found.statement) ?? jsdoc(found.node);
  const parameter = (fn.params as Node[])[0];
  const file = found.file;
  if (parameter === undefined) return { name, props: [], inherits: [], signature: `${name}()`, doc, file };
  const pattern = parameter.type === 'AssignmentPattern' ? (parameter.left as Node) : parameter;
  const annotation = (pattern.typeAnnotation as Node | undefined)?.typeAnnotation as Node | undefined;
  const isComponent = /^[A-Z]/u.test(name);
  if (annotation === undefined) return { name, props: [], inherits: [], doc, file };
  const typeText = oneLine(source.slice(annotation.start, annotation.end));
  // A hook or a function whose parameter is not an object: its signature says it best.
  if (!isComponent && pattern.type !== 'ObjectPattern') {
    const parameters = (fn.params as Node[]).map((param) => oneLine(source.slice(param.start, param.end)));
    return { name, props: [], inherits: [], signature: `${name}(${parameters.join(', ')})`, doc, file };
  }
  const { props, inherits } = membersOf(annotation, found.file);
  const defaults = defaultsOf(parameter, source);
  for (const prop of props) {
    const fallback = defaults.get(prop.name);
    if (fallback !== undefined) prop.fallback = fallback;
  }
  if (props.length === 0 && inherits.length === 0) {
    return { name, props, inherits, signature: `${name}(props: ${typeText})`, doc, file };
  }
  return { name, props, inherits, doc, file };
};

/** The ui-sdk parts a module's source imports (`@ui-sdk/react/dialog` → `dialog`). */
const uiSdkPartsOf = (module: string) =>
  readModule(module)
    .body.filter((statement) => statement.type === 'ImportDeclaration')
    .map((statement) => /^@ui-sdk\/react\/([a-z-]+)$/u.exec((statement.source as Node).value as string)?.[1])
    .filter((part): part is string => part !== undefined);

/**
 * What a page's API section documents: the names its examples import from modules beside the examples file. A
 * module named as the file wins (`sidebar.examples.tsx` documents `./sidebar`, not the `AccountMenu` it also
 * shows); an examples file that is not in a component's own folder documents nothing.
 */
const subjectsOf = (file: string, imports: Import[]) => {
  const folder = basename(dirname(file));
  if (folder === 'components' || folder === 'src') return [];
  const siblings = imports.filter((item) => !item.isType && /^\.\/[^/]+$/u.test(item.from));
  const own = basename(file).replace('.examples.tsx', '');
  const named = siblings.filter((item) => item.from === `./${own}`);
  return (named.length > 0 ? named : siblings)
    .map((item) => ({ name: item.imported, module: resolveModule(file, item.from) }))
    .filter((item): item is { name: string; module: string } => item.module !== undefined);
};

/** A table cell: one line, its pipes escaped, prose outside code. */
const cell = (value: string) => prose(value).replaceAll('|', '\\|');
const codeCell = (value: string) => {
  const shown = value.length > 90 ? `${value.slice(0, 87)}…` : value;
  return `\`${shown.replaceAll('`', "'").replaceAll('|', '\\|')}\``;
};

/** A props table: one row a member, its type and default as code, its JSDoc as prose. */
const propsTable = (props: Prop[], heading = 'Prop') =>
  [
    `| ${heading} | Type | Default | Description |`,
    '| --- | --- | --- | --- |',
    ...props.map(
      (prop) =>
        `| \`${prop.name}\`${prop.optional ? '' : ' (required)'} | ${codeCell(prop.type)} | ${
          prop.fallback === undefined ? '' : codeCell(prop.fallback)
        } | ${prop.doc === undefined ? '' : cell(prop.doc)} |`
    ),
  ].join('\n');

/**
 * The library's own object types a set of props names (`items: NavItem[]`, `facts: readonly RecordFact[]`), each with
 * its members: the item types a reader fills in, given a table of their own as the props are.
 */
const itemTypesOf = (apis: Api[], documented: Set<string>) => {
  const found: { name: string; doc?: string; props: Prop[] }[] = [];
  for (const api of apis) {
    if (api.file === undefined) continue;
    const names = new Set(
      api.props.flatMap((prop) => [...prop.type.matchAll(/\b[A-Z][A-Za-z0-9]+\b/gu)].map((m) => m[0]))
    );
    for (const name of names) {
      if (documented.has(name)) continue;
      const declaration = findDeclaration(name, api.file);
      if (declaration === undefined || !declaration.file.startsWith(join(REPO, 'src'))) continue;
      const { node, statement } = declaration;
      let members: { props: Prop[]; inherits: string[] } | undefined;
      if (node.type === 'TSInterfaceDeclaration') members = membersOf(node.body as Node, declaration.file);
      if (node.type === 'TSTypeAliasDeclaration' && (node.typeAnnotation as Node).type === 'TSTypeLiteral') {
        members = membersOf(node.typeAnnotation as Node, declaration.file);
      }
      if (members === undefined || members.props.length === 0) continue;
      documented.add(name);
      const doc = jsdoc(statement) ?? jsdoc(node);
      found.push({ name, props: members.props, ...(doc === undefined ? {} : { doc }) });
    }
  }
  return found;
};

const apiSection = (page: Page) => {
  const apis: Api[] = [];
  // The page's own name first (`RecordHeader` before its parts `AddFact`, `Fact`), then the rest as imported.
  const subjects = page.subjects.toSorted(
    (a, b) => Number(b.name === page.title) - Number(a.name === page.title)
  );
  for (const subject of subjects) {
    const api = readApi(subject.name, subject.module);
    if (api !== undefined) apis.push(api);
  }
  const lines: string[] = ['## API reference'];
  if (apis.length === 0) {
    lines.push(
      'Typed on the export in the package: read the TypeScript types and the JSDoc there, and paste from the examples above (their imports already use the published entry).'
    );
    return lines.join('\n\n');
  }
  for (const api of apis) {
    const section = [`### ${api.name}`];
    if (api.doc !== undefined) section.push(prose(api.doc));
    if (api.signature !== undefined) section.push(fence(api.signature, 'ts'));
    if (api.props.length > 0) section.push(propsTable(api.props));
    if (api.inherits.length > 0) {
      section.push(`Also takes every prop of ${api.inherits.map((type) => `\`${type}\``).join(' and ')}.`);
    }
    lines.push(section.join('\n\n'));
  }
  const items = itemTypesOf(apis, new Set(apis.map((api) => api.name)));
  for (const item of items) {
    const section = [`### ${item.name}`];
    if (item.doc !== undefined) section.push(prose(item.doc));
    section.push(propsTable(item.props, 'Field'));
    lines.push(section.join('\n\n'));
  }
  return lines.join('\n\n');
};

/**
 * What a keyboard and a screen reader meet: the page's own words (`docs.accessibility`), then the ui-sdk parts it is
 * built on, whose behaviour it keeps. Nothing when there is neither.
 */
const accessibilitySection = (page: Page) => {
  const parts = new Set<string>();
  for (const subject of page.subjects) {
    for (const part of uiSdkPartsOf(subject.module)) parts.add(part);
  }
  const lines: string[] = [];
  if (page.accessibility !== undefined) lines.push(prose(page.accessibility));
  if (parts.size > 0) {
    const links = [...parts].map((part) => `[${part}](https://ui-sdk.dev/docs/components/${part})`);
    const whose = parts.size === 1 ? "that part's" : "those parts'";
    lines.push(
      `Built on ui-sdk: ${links.join(', ')}. Its keyboard, focus and screen-reader behaviour is ${whose}.`
    );
  }
  return lines.length === 0 ? '' : ['## Accessibility', ...lines].join('\n\n');
};

/** The import lines of a page's Installation section, and the optional peers their entries need. */
const installationSection = (page: Page) => {
  const lines = ['## Installation'];
  if (page.installs.size === 0) {
    lines.push('Read the examples below: each one imports from the entry that publishes what it uses.');
    return lines.join('\n\n');
  }
  const code = [...page.installs].map(([entry, names]) => importLine('import', names, entry)).join('\n');
  lines.push(fence(code, 'tsx'));
  const peers = [...new Set([...page.installs.keys()].flatMap((entry) => ENTRY_PEERS[entry] ?? []))];
  if (peers.length > 0) {
    lines.push(
      `Its entry needs the optional ${peers.length === 1 ? 'peer' : 'peers'} ${peers
        .map((peer) => `\`${peer}\``)
        .join(', ')} beside Guadua's own ([Installation](/start/installation/#peers)).`
    );
  }
  return lines.join('\n\n');
};

// ---------------------------------------------------------------------------------------------------------------
// The pages.
// ---------------------------------------------------------------------------------------------------------------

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

/** Where a page's subject is written: the module of the first name it documents, or else its examples file. */
const sourceOf = (page: Page) => {
  const module = page.subjects[0]?.module;
  return `${GITHUB}/${module === undefined ? page.file : relative(REPO, module)}`;
};

/** One example: its explanation, then Preview / Code tabs (live render, then pasteable source). */
const exampleBlock = (example: Example, index: number) => [
  ...(example.description === undefined ? [] : [prose(example.description)]),
  `<Tabs>
  <TabItem label="Preview">
    <ExampleFrame>
      <Example client:visible index={${index}} />
    </ExampleFrame>
  </TabItem>
  <TabItem label="Code">

${fence(example.code, 'tsx')}

  </TabItem>
</Tabs>`,
];

/**
 * A page of a component, a block or a piece of the chat, in the order of Kumo's pages: how to import it, the first
 * example as its usage, the other examples by name, its props, and what a keyboard and a screen reader meet. The
 * description is the page's lead (frontmatter), never repeated in the body; the source link and "Copy page" are the
 * layout's, from `source` and the page's Markdown.
 */
const pageSource = (page: Page) => {
  const [usage, ...rest] = page.examples;
  const sections: string[] = [installationSection(page)];
  if (usage !== undefined) {
    sections.push('## Usage', ...exampleBlock(usage, 0));
  }
  if (rest.length > 0) {
    sections.push(
      '## Examples',
      ...rest.flatMap((example, index) => [
        `### ${prose(example.title)}`,
        ...exampleBlock(example, index + 1),
      ])
    );
  }
  sections.push(apiSection(page));
  const accessibility = accessibilitySection(page);
  if (accessibility !== '') sections.push(accessibility);
  return `---
title: ${yaml(page.title)}
description: ${yaml(page.description.replaceAll('`', ''))}
category: ${yaml(page.category)}
source: ${yaml(sourceOf(page))}
---
{/* Generated by site/src/lib/component-pages.ts from ${page.file}. Edit that file. */}
import Example from '@/generated/examples/${page.slug}';

${sections.join('\n\n')}
`;
};

/** A description's first sentence, for a one-line list (a colon ends it too: what follows is the detail). */
const firstSentence = (value: string) => {
  const end = /[.:](\s|$)/u.exec(value);
  return end === null ? value : `${value.slice(0, end.index)}.`;
};

const pageCards = (section: Section, pages: Page[]) =>
  pages
    .map(
      (page) => `  <LinkCard
    title="${prose(page.title).replaceAll('"', '\\"')}"
    description="${prose(firstSentence(page.description)).replaceAll('"', '\\"')}"
    href="/${section}/${page.slug}/"
  />`
    )
    .join('\n');

const byCategory = (section: Section, categories: [string, Page[]][]) =>
  categories
    .map(
      ([category, pages]) => `## ${category}

<CardGrid>
${pageCards(section, pages)}
</CardGrid>`
    )
    .join('\n\n');

const componentsIndex = (categories: [string, Page[]][]) => `---
title: "Components"
description: "Every component of @arbol-ai/guadua, by category, each with live examples, the code to paste and its props."
sidebar:
  label: "Overview"
  order: 0
---
{/* Generated by site/src/lib/component-pages.ts. */}

Open a card for the live render, the code to paste, its props and its keyboard. The header's **Components** tab and
the sidebar list them A to Z; here they are by what they are for. A part of a page, or a whole one, put together from
them is a [block](/blocks/); the assistant's conversation is the [chat](/chat/).

${byCategory('components', categories)}
`;

const chatIndex = (pages: Page[]) => `---
title: "Chat"
description: "The assistant's conversation every Arbol product draws the same way: the thread, its questions and answers, the composer, the history, the steps and the panels, from @arbol-ai/guadua/chat."
sidebar:
  label: "Overview"
  order: 0
---
{/* Generated by site/src/lib/component-pages.ts. */}

Arbi, Arbol's assistant, talks beside the work: in a panel at the side of a consultation, in a drawer from any page,
or on a page of its own. Every product draws it with the same pieces, from their own entry, so a product without an
assistant never loads them:

\`\`\`tsx
import { ChatLayout, ChatThread, ConversationList } from '@arbol-ai/guadua/chat';
import { useEveChat } from '@arbol-ai/guadua/chat/eve';
\`\`\`

\`@arbol-ai/guadua/chat\` needs the optional peers \`react-markdown\` and \`remark-gfm\`; \`ChatChart\` loads
\`recharts\` the first time an answer has a chart. Every piece reads its words and its people from \`ChatProvider\`
(\`CHAT_SPANISH\` by default, \`CHAT_ENGLISH\` beside it). The pieces draw what they are given:
[\`@arbol-ai/guadua/chat/eve\`](/chat/eve/) turns an eve agent's session into that. A whole page put together from
them: [Chat screen](/blocks/screens/chat/).

## Pieces

<CardGrid>
${pageCards('chat', pages)}
</CardGrid>
`;

const findExamples = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findExamples(path);
    return entry.name.endsWith('.examples.tsx') ? [path] : [];
  });

/**
 * Writes every generated page, island and the published skill. Returns the redirects from the addresses the
 * site used to have (`/components/<category>/<slug>/`, `/system/…`) to where those pages are now.
 */
export const generateComponentPages = () => {
  const entries = readEntries();
  const categories = readCategories();
  const pages = findExamples(join(REPO, 'src'))
    .map((file) => readPage(file, entries))
    .toSorted((a, b) => a.title.localeCompare(b.title));

  const unknown = pages.find((page) => !categories.includes(page.category));
  if (unknown !== undefined) throw new Error(`${unknown.file}: unknown category ${unknown.category}`);
  const slugs = new Set<string>(['index', 'screens', 'eve']);
  for (const page of pages) {
    if (slugs.has(page.slug)) throw new Error(`Two pages would be named ${page.slug}: rename ${page.file}`);
    slugs.add(page.slug);
  }

  // Every generated page and island is written again; the hand-written pages of a folder stay (`KEPT`).
  for (const section of Object.keys(KEPT) as Section[]) {
    const folder = join(CONTENT, section);
    if (!existsSync(folder)) continue;
    for (const name of readdirSync(folder)) {
      if (!KEPT[section].includes(name)) rmSync(join(folder, name), { recursive: true, force: true });
    }
  }
  rmSync(ISLANDS, { recursive: true, force: true });
  mkdirSync(ISLANDS, { recursive: true });

  const grouped = (list: Page[]) =>
    categories
      .map((category): [string, Page[]] => [category, list.filter((page) => page.category === category)])
      .filter(([, inCategory]) => inCategory.length > 0);
  const components = pages.filter((page) => page.section === 'components');
  writeFile(join(CONTENT, 'components/index.mdx'), componentsIndex(grouped(components)));
  writeFile(join(CONTENT, 'chat/index.mdx'), chatIndex(pages.filter((page) => page.section === 'chat')));
  checkBlocksIndex(pages.filter((page) => page.section === 'blocks'));

  const redirects: Record<string, string> = {};
  for (const page of pages) {
    const url = `/${page.section}/${page.slug}/`;
    writeFile(join(CONTENT, page.section, `${page.slug}.mdx`), pageSource(page));
    writeFile(join(ISLANDS, `${page.slug}.tsx`), islandModule(page));
    // The addresses a page had: under its category (before 0.4.0), and under /components/ (before 0.5.0).
    redirects[`/components/${kebab(page.category)}/${page.slug}/`] = url;
    if (page.section !== 'components') redirects[`/components/${page.slug}/`] = url;
  }
  for (const [category] of grouped(components)) {
    redirects[`/components/${kebab(category)}/`] = `/components/#${kebab(category)}`;
  }

  writeDocPages();

  const skills = join(SITE, 'skills');
  rmSync(skills, { recursive: true, force: true });
  if (existsSync(join(REPO, 'skills'))) cpSync(join(REPO, 'skills'), skills, { recursive: true });

  return { pages: pages.length, redirects: { ...redirects, ...DOC_REDIRECTS } };
};

/**
 * The Blocks overview is written by hand (it leads with the whole screens), so a block it does not link would go
 * unseen: the build fails until it does. Cards use `href="/blocks/<slug>/"`; markdown links use `](/blocks/<slug>/)`.
 */
const checkBlocksIndex = (blocks: Page[]) => {
  const index = readFileSync(join(CONTENT, 'blocks/index.mdx'), 'utf8');
  const missing = blocks.filter(
    (page) => !index.includes(`](/blocks/${page.slug}/)`) && !index.includes(`href="/blocks/${page.slug}/"`)
  );
  if (missing.length > 0) {
    throw new Error(
      `site/src/content/docs/blocks/index.mdx links no page for ${missing.map((page) => page.title).join(', ')}`
    );
  }
};

// ---------------------------------------------------------------------------------------------------------------
// Foundations and Patterns, from docs/ at the repository's root.
// ---------------------------------------------------------------------------------------------------------------

interface DocPage {
  /** The page's path under src/content/docs, without its extension. */
  path: string;
  title: string;
  label?: string;
  description: string;
  order: number;
}

interface FoundationPage extends DocPage {
  /** The `## ` headings of docs/ui-system.md this page holds, in order. The first page also holds the preamble. */
  headings: string[];
}

/**
 * docs/ui-system.md, one page per subject. Every `## ` heading of the document must be on exactly one page: a new
 * heading fails the build until it is placed here, so nothing in the document goes unpublished.
 */
const FOUNDATION_PAGES: FoundationPage[] = [
  {
    path: 'foundations/index',
    title: 'The interface system',
    description:
      'Who reads a screen drawn with Guadua, and the three things that follow from it: size before style, a number is read, the screen is still.',
    order: 0,
    headings: ['Who reads the screen'],
  },
  {
    path: 'foundations/type',
    title: 'Type',
    description:
      'Four faces with one job each, one face for every number, how a number is written, the eleven sizes, and weight, spacing and line.',
    order: 2,
    headings: ['Type'],
  },
  {
    path: 'foundations/colour',
    title: 'Colour',
    description:
      'What each colour means: ink and paper, one gold that marks Arbol, amber that waits, coral that is critical.',
    order: 3,
    headings: ['Colour'],
  },
  {
    path: 'foundations/icons',
    title: 'Icons',
    description: 'Which drawings, at which of six sizes, and how an icon follows the words beside it.',
    order: 4,
    headings: ['Icons'],
  },
  {
    path: 'foundations/surfaces',
    title: 'Surfaces',
    description: 'The page, the sidebar, cards, lists and tables, dialogs and sheets, menus and tips.',
    order: 5,
    headings: ['Surfaces'],
  },
  {
    path: 'foundations/motion',
    title: 'Motion',
    description: 'Four durations and one curve, and the few scenes that keep a clock of their own.',
    order: 6,
    headings: ['Motion'],
  },
  {
    path: 'foundations/form-fields',
    title: 'Form fields',
    description: 'How a field, its label and its message look, and how they line up.',
    order: 7,
    headings: ['Forms'],
  },
  {
    path: 'foundations/charts',
    title: 'Charts',
    description: "The trend of a measure, Arbi's charts, and what any new chart keeps.",
    order: 8,
    headings: ['Charts'],
  },
  {
    path: 'foundations/adding-something',
    title: 'Adding something',
    description:
      'What Guadua does not use, and how a new size, colour or duration earns its row in the system.',
    order: 9,
    headings: ['What Guadua does not use', 'Adding something'],
  },
  {
    path: 'foundations/the-study',
    title: 'The study',
    description: 'The research behind the rules, and the reference pictures they were measured on.',
    order: 10,
    headings: ['The study', 'The pictures'],
  },
];

/** The other documents, one page each. */
const DOC_PAGES: (DocPage & { source: string })[] = [
  {
    source: 'docs/design.md',
    path: 'foundations/design',
    title: 'Design principles',
    description:
      'What premium and soft means on a screen drawn with Guadua, how a question before an irreversible action is asked, and how a change to the look is proposed.',
    order: 1,
  },
  {
    source: 'docs/forms.md',
    path: 'patterns/forms',
    title: 'Forms',
    description:
      'When a field says what is wrong, why nothing moves when it does, the keyboard, the button that sends, and asking before what cannot be undone.',
    order: 1,
  },
  {
    source: 'docs/waiting.md',
    path: 'patterns/waiting',
    title: 'Waiting',
    description:
      'Which signal each wait gets and when: nothing under 150 ms, dimmed content and a gold line, a skeleton for a page, a spinner inside its own button that never changes its size.',
    order: 2,
  },
  {
    source: 'docs/state.md',
    path: 'patterns/state',
    title: 'Where state lives',
    description:
      'One owner for every piece of state: the address with TanStack Router, reads and writes with TanStack Query, typing with TanStack Form, and the component for the rest.',
    order: 3,
  },
  {
    source: 'docs/errors.md',
    path: 'patterns/errors',
    title: 'Errors',
    description:
      'What a failure says and where it shows: the five kinds, the steps each offers, the whole page drawn with Arbol’s mark, and how TanStack Router and Query own it.',
    order: 5,
  },
  {
    source: 'docs/address.md',
    path: 'patterns/address',
    title: 'The address',
    description:
      'What a reload, Back or a shared link keeps: searches, filters, views and dialogs in typed search params, and what never goes in a URL.',
    order: 4,
  },
];

/** Where each document's links land on the site, by the file name the documents use between themselves. */
const DOC_LINKS = new Map<string, string>([
  ['ui-system.md', '/foundations/'],
  ...DOC_PAGES.map((page): [string, string] => [basename(page.source), `/${page.path}/`]),
]);

/** The addresses the System section had, for the redirects. */
const DOC_REDIRECTS: Record<string, string> = {
  '/system/': '/foundations/',
  '/system/interface/': '/foundations/',
  '/system/design/': '/foundations/design/',
  '/system/forms/': '/patterns/forms/',
  '/system/waiting/': '/patterns/waiting/',
  '/system/state/': '/patterns/state/',
  '/system/address/': '/patterns/address/',
  '/system/errors/': '/patterns/errors/',
};

/** Which page each heading of docs/ui-system.md is on, for links to `ui-system.md#…` (filled by writeDocPages). */
const headingPage = new Map<string, string>();

const pageUrl = (path: string) => `/${path.replace(/\/?index$/u, '')}/`.replace('//', '/');

/** Rewrites a document's links to pictures and to the other documents into the site's addresses. */
const rewriteLinks = (text: string) =>
  text
    // The pictures' folder has no page of its own: its list is the study's last section.
    .replaceAll('](ui-system/)', '](/foundations/the-study/#the-pictures)')
    .replaceAll(/\]\(ui-system\/([^)]*)\)/gu, '](/ui-system/$1)')
    .replaceAll(/\]\(([a-z-]+\.md)(#[^)]*)?\)/gu, (match, file: string, anchor = '') => {
      if (file === 'ui-system.md' && anchor !== '') {
        const path = headingPage.get(anchor.slice(1));
        const slug = anchor.slice(1);
        const isPage = FOUNDATION_PAGES.some(
          (page) => page.path === path && page.headings.map(kebab).includes(slug)
        );
        return `](${path === undefined ? '/foundations/' : pageUrl(path)}${isPage ? '' : anchor})`;
      }
      const target = DOC_LINKS.get(file);
      return target === undefined ? match : `](${target}${anchor})`;
    });

const docFrontmatter = (page: DocPage, source: string) => `---
title: ${yaml(page.title)}
description: ${yaml(page.description)}
sidebar:
${page.label === undefined ? '' : `  label: ${yaml(page.label)}\n`}  order: ${page.order}
---
<!-- Generated by site/src/lib/component-pages.ts from ${source}. Edit that file. -->
`;

/** Splits a Markdown document at its `## ` headings (outside code fences): the preamble, then each section. */
const splitSections = (text: string) => {
  const sections: { heading?: string; body: string }[] = [{ body: '' }];
  let inFence = false;
  for (const line of text.split('\n')) {
    if (/^(```|~~~)/u.test(line)) inFence = !inFence;
    const heading = inFence ? undefined : /^## (.+)$/u.exec(line)?.[1];
    if (heading === undefined) {
      (sections.at(-1) as { body: string }).body += `${line}\n`;
    } else {
      sections.push({ heading: heading.trim(), body: '' });
    }
  }
  return sections;
};

/** Raises every heading one level (outside code fences): a section's `### ` become its own page's `## `. */
const promoteHeadings = (text: string) => {
  let inFence = false;
  return text
    .split('\n')
    .map((line) => {
      if (/^(```|~~~)/u.test(line)) inFence = !inFence;
      return !inFence && /^#{3,6} /u.test(line) ? line.slice(1) : line;
    })
    .join('\n');
};

/** Every generated Markdown file under foundations/ and patterns/, so a stale one is removed. */
const GENERATED_DOCS = [...FOUNDATION_PAGES, ...DOC_PAGES].map((page) => `${page.path}.md`);

/**
 * Writes the system's documents as pages, with their pictures served from the site (`public/ui-system/`): the
 * documents in docs/ stay the one source, as the examples are for the components.
 */
const writeDocPages = () => {
  const content = join(SITE, 'src/content/docs');
  // The System section's folder, from before the split into Foundations and Patterns.
  rmSync(join(content, 'system'), { recursive: true, force: true });
  rmSync(join(content, 'foundations'), { recursive: true, force: true });
  for (const file of GENERATED_DOCS) rmSync(join(content, file), { force: true });

  const pictures = join(SITE, 'public/ui-system');
  rmSync(pictures, { recursive: true, force: true });
  cpSync(join(REPO, 'docs/ui-system'), pictures, { recursive: true });

  const system = readFileSync(join(REPO, 'docs/ui-system.md'), 'utf8').replace(/^# .*\n+/u, '');
  const sections = splitSections(rewriteLinks(system));
  const placed = new Set(FOUNDATION_PAGES.flatMap((page) => page.headings));
  const missing = sections.find((section) => section.heading !== undefined && !placed.has(section.heading));
  if (missing !== undefined) {
    throw new Error(`docs/ui-system.md: "## ${missing.heading}" is on no page; add it to FOUNDATION_PAGES`);
  }
  for (const page of FOUNDATION_PAGES) {
    for (const heading of page.headings) {
      headingPage.set(kebab(heading), page.path);
      const body = sections.find((section) => section.heading === heading)?.body ?? '';
      for (const match of body.matchAll(/^#{3,4} (.+)$/gmu))
        headingPage.set(kebab(match[1] as string), page.path);
    }
  }
  for (const [index, page] of FOUNDATION_PAGES.entries()) {
    const parts = page.headings.map((heading) => {
      const section = sections.find((candidate) => candidate.heading === heading);
      if (section === undefined) throw new Error(`docs/ui-system.md has no "## ${heading}"`);
      // A page about one subject takes that subject as its title; a page of several keeps each heading.
      const single = page.headings.length === 1 && index > 0;
      return single ? promoteHeadings(section.body.trim()) : `## ${heading}\n\n${section.body.trim()}`;
    });
    const preamble = index === 0 ? `${(sections[0] as { body: string }).body.trim()}\n\n` : '';
    const next = FOUNDATION_PAGES[index + 1];
    const onward =
      index === 0
        ? `\n\nThe rules, one subject a page: ${FOUNDATION_PAGES.slice(1)
            .map((other) => `[${other.title}](${pageUrl(other.path)})`)
            .join(', ')}. The principles a product keeps: [Design principles](/foundations/design/).`
        : next === undefined
          ? ''
          : `\n\nNext: [${next.title}](${pageUrl(next.path)}).`;
    writeFile(
      join(content, `${page.path}.md`),
      `${docFrontmatter(page, 'docs/ui-system.md')}\n${preamble}${parts.join('\n\n')}${onward}\n`
    );
  }

  for (const page of DOC_PAGES) {
    const text = rewriteLinks(readFileSync(join(REPO, page.source), 'utf8').replace(/^# .*\n+/u, ''));
    writeFile(join(content, `${page.path}.md`), `${docFrontmatter(page, page.source)}\n${text}`);
  }
};

const writeFile = (path: string, content: string) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};
