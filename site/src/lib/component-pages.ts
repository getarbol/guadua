/**
 * The generated pages of the site, written before Astro reads the content. It runs from astro.config.ts, so
 * `astro dev`, `astro build` and `astro sync` always see current pages; nothing it writes is committed.
 *
 * Components: the library's `*.examples.tsx` files stay the one source of every component's documentation. For
 * each one it writes
 * - `src/content/docs/components/<slug>.mdx`: the title, the description (once, as the page's lead), each
 *   example's live preview (an island) and its code, rewritten to import from the published entries, then an
 *   "API" section read from the component's own source: the ui-sdk parts it is built on and a table of props,
 *   with their types, defaults and JSDoc;
 * - `src/generated/examples/<slug>.tsx`: the island that renders one example by index. One module per file keeps
 *   each page's JavaScript to its own examples.
 * The components are one flat folder, so the sidebar lists them A to Z; the index groups them by category.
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
const PAGES = join(SITE, 'src/content/docs/components');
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
    ['src/audio.ts', '@arbol-ai/guadua/audio'],
    ['src/pdf.ts', '@arbol-ai/guadua/pdf'],
  ] as const
).filter(([file]) => existsSync(join(REPO, file)));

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

  return {
    subjects: subjectsOf(file, imports),
    slug: basename(file).replace('.examples.tsx', ''),
    file: relative(REPO, file),
    title: field('title'),
    category: field('category'),
    description: field('description'),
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
    if (group.values.length > 0) lines.push(importLine('import', group.values, from));
    if (group.types.length > 0) lines.push(importLine('import type', group.types, from));
  }
  return lines.join('\n');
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
  if (parameter === undefined) return { name, props: [], inherits: [], signature: `${name}()`, doc };
  const pattern = parameter.type === 'AssignmentPattern' ? (parameter.left as Node) : parameter;
  const annotation = (pattern.typeAnnotation as Node | undefined)?.typeAnnotation as Node | undefined;
  const isComponent = /^[A-Z]/u.test(name);
  if (annotation === undefined) return { name, props: [], inherits: [], doc };
  const typeText = oneLine(source.slice(annotation.start, annotation.end));
  // A hook or a function whose parameter is not an object: its signature says it best.
  if (!isComponent && pattern.type !== 'ObjectPattern') {
    const parameters = (fn.params as Node[]).map((param) => oneLine(source.slice(param.start, param.end)));
    return { name, props: [], inherits: [], signature: `${name}(${parameters.join(', ')})`, doc };
  }
  const { props, inherits } = membersOf(annotation, found.file);
  const defaults = defaultsOf(parameter, source);
  for (const prop of props) {
    const fallback = defaults.get(prop.name);
    if (fallback !== undefined) prop.fallback = fallback;
  }
  if (props.length === 0 && inherits.length === 0) {
    return { name, props, inherits, signature: `${name}(props: ${typeText})`, doc };
  }
  return { name, props, inherits, doc };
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

const apiSection = (page: Page) => {
  const parts = new Set<string>();
  const apis: Api[] = [];
  for (const subject of page.subjects) {
    for (const part of uiSdkPartsOf(subject.module)) parts.add(part);
    const api = readApi(subject.name, subject.module);
    if (api !== undefined) apis.push(api);
  }
  const lines: string[] = ['## API'];
  if (parts.size > 0) {
    const links = [...parts].map((part) => `[${part}](https://ui-sdk.dev/docs/components/${part})`);
    const whose = parts.size === 1 ? "that part's" : "those parts'";
    lines.push(
      `Built on ui-sdk: ${links.join(', ')}. Its keyboard, focus and screen-reader behaviour is ${whose}.`
    );
  }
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
    if (api.props.length > 0) {
      section.push(
        [
          '| Prop | Type | Default | Description |',
          '| --- | --- | --- | --- |',
          ...api.props.map(
            (prop) =>
              `| \`${prop.name}\`${prop.optional ? '' : ' (required)'} | ${codeCell(prop.type)} | ${
                prop.fallback === undefined ? '' : codeCell(prop.fallback)
              } | ${prop.doc === undefined ? '' : cell(prop.doc)} |`
          ),
        ].join('\n')
      );
    }
    if (api.inherits.length > 0) {
      section.push(`Also takes every prop of ${api.inherits.map((type) => `\`${type}\``).join(' and ')}.`);
    }
    lines.push(section.join('\n\n'));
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

/** A component's page: the description is the page's lead (frontmatter), never repeated in the body. */
const pageSource = (page: Page) => {
  const sections = page.examples.flatMap((example, index) => [
    `## ${prose(example.title)}`,
    ...(example.description === undefined ? [] : [prose(example.description)]),
    `<ExampleFrame>\n  <Example client:visible index={${index}} />\n</ExampleFrame>`,
    fence(example.code, 'tsx'),
  ]);
  return `---
title: ${yaml(page.title)}
description: ${yaml(page.description.replaceAll('`', ''))}
category: ${yaml(page.category)}
---
{/* Generated by site/src/lib/component-pages.ts from ${page.file}. Edit that file. */}
import Example from '@/generated/examples/${page.slug}';

${sections.join('\n\n')}

${apiSection(page)}

## Source

Category: [${page.category}](/components/#${kebab(page.category)}). The examples above are
[\`${page.file}\`](${GITHUB}/${page.file}).
`;
};

/** A description's first sentence, for a one-line list (a colon ends it too: what follows is the detail). */
const firstSentence = (value: string) => {
  const end = /[.:](\s|$)/u.exec(value);
  return end === null ? value : `${value.slice(0, end.index)}.`;
};

const componentsIndex = (categories: [string, Page[]][]) => `---
title: "Components"
description: "Every component of @arbol-ai/guadua, by category, each with live examples, the code to paste and its props."
sidebar:
  label: "All components"
  order: 0
---
{/* Generated by site/src/lib/component-pages.ts. */}

Each page shows a component's live examples in the library's own theme, the code for each one (importing from the
entry that publishes it), and its props. The sidebar lists them A to Z; here they are by what they are for. For
whole screens put together from them, see [Blocks](/blocks/).

${categories
  .map(
    ([category, pages]) =>
      `## ${category}\n\n${pages.map((page) => `- [${page.title}](/components/${page.slug}/): ${prose(firstSentence(page.description))}`).join('\n')}`
  )
  .join('\n\n')}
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
  const slugs = new Set<string>(['index']);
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
  const redirects: Record<string, string> = {};
  for (const page of pages) {
    writeFile(join(PAGES, `${page.slug}.mdx`), pageSource(page));
    writeFile(join(ISLANDS, `${page.slug}.tsx`), islandModule(page));
    redirects[`/components/${kebab(page.category)}/${page.slug}/`] = `/components/${page.slug}/`;
  }
  for (const [category] of grouped) {
    redirects[`/components/${kebab(category)}/`] = `/components/#${kebab(category)}`;
  }

  writeDocPages();

  const skills = join(SITE, 'skills');
  rmSync(skills, { recursive: true, force: true });
  if (existsSync(join(REPO, 'skills'))) cpSync(join(REPO, 'skills'), skills, { recursive: true });

  return { pages: pages.length, redirects: { ...redirects, ...DOC_REDIRECTS } };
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
      'What each colour means: ink and paper, one gold that marks Árbol, amber that waits, coral that is critical.',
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
