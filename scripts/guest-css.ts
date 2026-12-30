/**
 * Guadua's look kept to one element of a page that is not drawn with it, a `Guest`: the page changes nothing in it and
 * it changes nothing in the page. `keepToGuest` does it to a stylesheet, and the documentation's examples are drawn
 * that way too; `buildGuestCss` writes dist/guest.css, theme.css as Tailwind compiles it, at every build of the package.
 * Nothing is written twice.
 *
 * Tailwind orders its rules with cascade layers, and any rule outside a layer wins over them all. The page's own loose
 * rules (`h1 { font-family: … }`) would then win over Guadua's, so the layers are written as specificity instead: each
 * one's rules start a step above the layer before.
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
  remove: () => void;
  replaceWith: (nodes: readonly CssNode[]) => void;
}

const isNode = (value: unknown): value is CssNode =>
  typeof value === 'object' && value !== null && 'remove' in value;

const GUEST = '[data-guadua-guest]';

/** Tailwind's layers, lowest first; what theme.css writes outside them goes last. */
const LAYERS = ['properties', 'theme', 'base', 'components', 'utilities'];

/** The guest, as strong as a layer: `#_` is an id no page has, so naming it matches nothing and lifts the selector. */
const guestAt = (step: number) => (step === 0 ? GUEST : `:is(${GUEST}, ${'#_'.repeat(step)})`);

function keep(selector: string, step: number): string {
  // What is about the whole page, such as what a report's print leaves out, stays about the page.
  if (selector.startsWith('body:has(')) {
    return selector;
  }
  const root = /^(?::root|html|body)(?![\w-])/u;
  return root.test(selector) ? selector.replace(root, guestAt(step)) : `${guestAt(step)} ${selector}`;
}

/** Keeps to the guest a rule and whatever a condition (`@media`, `@supports`) holds. */
function keepRules(nodes: readonly CssNode[] = [], step: number = LAYERS.length) {
  // Over a copy: a rule taken out of the list would make the loop skip the next one.
  const all = [...nodes];
  for (const node of all) {
    if (node.selectors) {
      // `:host` is for a component of its own, which a guest is not. What is nested in a rule is already in the guest.
      const selectors = node.selectors.filter((selector) => selector !== ':host');
      node.selectors = selectors.map((selector) => keep(selector, step));
    } else if (node.name === 'layer' && node.nodes) {
      keepRules(node.nodes, Math.max(LAYERS.indexOf(node.params ?? ''), 0));
      node.replaceWith(node.nodes);
    } else if (/^(?:media|supports|container)$/u.test(node.name ?? '')) {
      keepRules(node.nodes, step);
    } else if (/^(?:layer|page|view-transition)$/u.test(node.name ?? '')) {
      // How its pages change and print is the page's own.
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
  OnceExit: (sheet: {
    nodes: readonly unknown[];
    source?: { input: { file?: string | undefined } } | undefined;
  }) => {
    if (sheet.source?.input.file?.endsWith(only)) {
      keepRules(sheet.nodes.filter(isNode));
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
