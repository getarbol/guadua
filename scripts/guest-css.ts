/**
 * Guadua's look kept to one element of a page that is not drawn with it, a `Guest`: the page changes nothing in it and
 * it changes nothing in the page. `keepToGuest` does it to a stylesheet, and the documentation's examples are drawn
 * that way too; `buildGuestCss` writes dist/guest.css, src/guest.css as Tailwind compiles it, at every build of the
 * package. Nothing is written twice.
 *
 * Tailwind orders its rules with cascade layers, and any rule outside a layer wins over them all. The page's own loose
 * rules (`h1 { font-family: … }`) would then win over Guadua's, so its classes leave their layers and keep their order
 * as specificity: each layer's start a step above the layer before. What it says of bare elements stays in the page's
 * `base` layer, under the page's own classes. A piece of the page inside the guest, in a `Host`, is left out of every
 * rule: the same class (`hidden`) can be in both stylesheets, and there it means the page's.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import { build } from 'vite';

/** What this file reads and writes of a stylesheet, as PostCSS holds it. */
interface CssNode {
  /** A rule's selectors. */
  selectors?: string[];
  /** An at-rule's name and what follows it: `layer`, `utilities`. */
  name?: string;
  params?: string;
  nodes?: readonly CssNode[];
  append: (node: CssNode) => void;
  remove: () => void;
  replaceWith: (nodes: readonly CssNode[]) => void;
}

/** How PostCSS lets a plugin write an at-rule. */
type WriteAtRule = (rule: { name: string; params: string }) => unknown;

const isNode = (value: unknown): value is CssNode =>
  typeof value === 'object' && value !== null && 'remove' in value;

const GUEST = '[data-guadua-guest]';

/** Tailwind's layers, lowest first; what theme.css writes outside them goes last. */
const LAYERS = ['properties', 'theme', 'components', 'utilities'];

/** The guest, as strong as a layer: `#_` is an id no page has, so naming it matches nothing and lifts the selector. */
const guestAt = (step: number) => (step === 0 ? GUEST : `:is(${GUEST}, ${'#_'.repeat(step)})`);

const HOST = '[data-guadua-host]';
/** Anything but the host's pieces. `:where` leaves the selector as strong as it was. */
const OURS = `:where(:not(${HOST}, ${HOST} *))`;

/** What a selector is made of: an escape, a bracket, what joins two elements, a pseudo-class or element, a name. */
const PIECE = /\\(?:[\da-f]{1,6}\s?|.)|[()[\]]|[\s>+~]+|::?[\w-]*|[^\\()[\]\s>+~:]+/giu;
const PSEUDO_ELEMENT = /^(?:::|:(?:before|after|first-line|first-letter)$)/u;

/** The selector with `OURS` on the element it is about: at the end of its last part, before a pseudo-element. */
function leaveHostOut(selector: string): string {
  let depth = 0;
  let end = selector.length;
  for (const { 0: piece, index } of selector.matchAll(PIECE)) {
    if (piece === '(' || piece === '[') {
      depth += 1;
    } else if (piece === ')' || piece === ']') {
      depth -= 1;
    } else if (depth === 0 && /^[\s>+~]/u.test(piece)) {
      end = selector.length;
    } else if (depth === 0 && end === selector.length && PSEUDO_ELEMENT.test(piece)) {
      end = index;
    }
  }
  return selector.slice(0, end) + OURS + selector.slice(end);
}

const ROOT = /^(?::root|html|body)(?![\w-])/u;

/** What is about the whole page, such as what a report's print leaves out, stays about the page. */
const isPage = (selector: string) => selector.startsWith('body:has(');

/** A rule about elements whatever their class: `a`, `h1`, `:focus-visible`. */
const isBare = (selector: string) => !ROOT.test(selector) && !/[#.[]/u.test(selector);

function keep(selector: string, step: number): string {
  if (isPage(selector)) {
    return selector;
  }
  return ROOT.test(selector)
    ? selector.replace(ROOT, guestAt(step))
    : `${guestAt(step)} ${leaveHostOut(selector)}`;
}

/** Leaves a rule in the page's `base` layer. */
function toBase(rule: CssNode, atRule: WriteAtRule) {
  const layer = atRule({ name: 'layer', params: 'base' });
  if (isNode(layer)) {
    rule.replaceWith([layer]);
    layer.append(rule);
  }
}

/** Keeps to the guest a rule and whatever a condition (`@media`, `@supports`) holds. */
function keepRules(atRule: WriteAtRule, nodes: readonly CssNode[] = [], step: number = LAYERS.length) {
  // Over a copy: a rule taken out of the list would make the loop skip the next one.
  const all = [...nodes];
  for (const node of all) {
    if (node.selectors) {
      // `:host` is for a component of its own, which a guest is not. What is nested in a rule is already in the guest.
      const selectors = node.selectors.filter((selector) => selector !== ':host');
      const bare = step > 0 && selectors.every(isBare);
      node.selectors = selectors.map((selector) => keep(selector, bare ? 0 : step));
      if (bare) {
        toBase(node, atRule);
      }
    } else if (node.name === 'layer' && node.nodes) {
      keepRules(atRule, node.nodes, Math.max(LAYERS.indexOf(node.params ?? ''), 0));
      node.replaceWith(node.nodes);
    } else if (/^(?:media|supports|container)$/u.test(node.name ?? '')) {
      keepRules(atRule, node.nodes, step);
    } else if (/^(?:layer|page|view-transition)$/u.test(node.name ?? '') && node.params !== 'ui-sdk') {
      // The layers are gone, but the one ui-sdk writes in; how its pages change and print is the page's own.
      node.remove();
    }
  }
}

/**
 * The PostCSS plugin that keeps a stylesheet to the guest. `only` is how the file's path ends, where a build passes
 * others through it too.
 */
export const keepToGuest = (only = '') => ({
  postcssPlugin: 'keep-to-guest',
  OnceExit: (
    sheet: { nodes: readonly unknown[]; source?: { input: { file?: string | undefined } } | undefined },
    { atRule }: { atRule: WriteAtRule }
  ) => {
    if (sheet.source?.input.file?.endsWith(only)) {
      keepRules(atRule, sheet.nodes.filter(isNode));
    }
  },
});

/** The faces go in a file of their own, dist/fonts.css, whose addresses the product's build resolves. */
const leaveOutFaces = {
  postcssPlugin: 'leave-out-faces',
  AtRule: {
    'font-face': (face: { remove: () => void }) => {
      face.remove();
    },
  },
};

export async function buildGuestCss(folder = 'dist') {
  const answer = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [tailwindcss()],
    css: { postcss: { plugins: [leaveOutFaces, keepToGuest()] } },
    build: {
      write: false,
      cssMinify: false,
      rolldownOptions: { input: path.resolve('src/guest.css') },
    },
  });
  const [made] = [answer].flat();
  const file = made && 'output' in made && made.output.find(({ fileName }) => fileName.endsWith('.css'));
  const css = file && file.type === 'asset' ? file.source : undefined;
  if (typeof css !== 'string') {
    throw new TypeError('The guest stylesheet was not built.');
  }
  writeFileSync(path.join(folder, 'guest.css'), `@import './fonts.css';\n${css}`);
}
