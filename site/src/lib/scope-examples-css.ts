/**
 * A PostCSS plugin that confines the library's stylesheet (src/components/examples/examples.css) to the
 * live examples. The library and this site both use Tailwind CSS v4 with tokens of the same names
 * (`--color-primary`, `bg-background`…), so loaded side by side one would restyle the other. Every rule of
 * that one stylesheet is moved under `.ui-scope`, the element each example renders into (and the portal
 * its overlays open in):
 *
 * - `:root`, `:host`, `html` and `body` become `.ui-scope` itself, so the tokens and the page's base
 *   styles start at each example; `body`'s `min-height: 100dvh` is dropped, since an example is no page;
 * - `.dark…`, and a selector that starts with the dark scheme or an appearance (`:is(.dark, …)`,
 *   `[data-color-scheme…]`, `[data-theme…]`), becomes the same on `.ui-scope` itself: the example's root
 *   carries `dark` while the site is dark, which is also the ancestor the library's `dark:` variant looks
 *   for;
 * - any other selector gets `.ui-scope ` in front.
 *
 * Every selector gains the same one class, so the library's own cascade is unchanged, and it outranks the
 * site's utilities of the same name inside an example. Keyframes, `@property` and font faces stay global.
 *
 * The library's token rules (only custom properties, on `:root` or the dark scheme, outside Tailwind's
 * theme layer) also stay on `<html>`: the charts resolve their colors from `<html>` for ECharts, which cannot
 * read a CSS variable. The site never reads those names (`--primary`, `--chart-1`…; its own are
 * `--nb-*`), and BaseLayout mirrors its dark mode to the `dark` class on `<html>` that they key on.
 */
interface Declaration {
  prop: string;
  remove: () => void;
}

interface Parent {
  type: string;
  name?: string;
  params?: string;
  parent?: Parent;
}

interface Rule {
  selector: string;
  parent?: Parent;
  nodes?: { type: string; prop?: string }[];
  source?: { input?: { file?: string } };
  walkDecls: (callback: (declaration: Declaration) => void) => void;
}

const SCOPE = '.ui-scope';

/** How the theme's rules for the dark scheme and the appearances start: states of the root, not descendants. */
const ROOT_STATES = [':is(.dark', '[data-color-scheme', '[data-theme'];

/** Splits a selector list at its top-level commas (not those inside `:is(…)`, `:where(…)`…). */
const splitSelectors = (list: string) => {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of list) {
    if (char === '(' || char === '[') depth++;
    if (char === ')' || char === ']') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  parts.push(current.trim());
  return parts.filter((part) => part !== '');
};

/** Whether `selector` starts with the compound `name` (`html`, `.dark`) and not a longer name. */
const startsWithName = (selector: string, name: string) =>
  selector.startsWith(name) && !/^[\w-]/u.test(selector.slice(name.length));

/** The scoped selectors for one selector; `isToken` keeps a token rule on `<html>` as well. */
const scopeSelector = (selector: string, isToken: boolean): string[] => {
  for (const root of [':root', ':host', 'html', 'body']) {
    if (startsWithName(selector, root)) {
      const rest = selector.slice(root.length);
      return isToken && root === ':root' ? [`${SCOPE}${rest}`, `:root${rest}`] : [`${SCOPE}${rest}`];
    }
  }
  if (startsWithName(selector, '.dark') || ROOT_STATES.some((state) => selector.startsWith(state))) {
    return isToken ? [`${SCOPE}${selector}`, `:root${selector}`] : [`${SCOPE}${selector}`];
  }
  return [`${SCOPE} ${selector}`];
};

/** The plugin, applied only to files whose path ends with `fileSuffix`. */
export const scopeExamplesCss = (fileSuffix: string) => ({
  postcssPlugin: 'scope-examples-css',
  Rule(rule: Rule) {
    if (rule.source?.input?.file?.endsWith(fileSuffix) !== true) return;
    // A rule nested in another (`&::after`) is scoped through its parent; keyframe steps are no selectors.
    let isThemeLayer = false;
    for (let parent = rule.parent; parent !== undefined; parent = parent.parent) {
      if (parent.type === 'rule') return;
      if (parent.type === 'atrule' && parent.name?.endsWith('keyframes') === true) return;
      if (parent.type === 'atrule' && parent.name === 'layer' && parent.params === 'theme')
        isThemeLayer = true;
    }
    if (rule.selector.includes(SCOPE)) return;
    const declarations = (rule.nodes ?? []).filter((node) => node.type === 'decl');
    const isToken =
      !isThemeLayer &&
      declarations.length > 0 &&
      declarations.every((node) => node.prop?.startsWith('--') === true);
    const isBody = splitSelectors(rule.selector).some((selector) => startsWithName(selector, 'body'));
    rule.selector = [
      ...new Set(splitSelectors(rule.selector).flatMap((selector) => scopeSelector(selector, isToken))),
    ].join(', ');
    if (isBody) {
      rule.walkDecls((declaration) => {
        if (declaration.prop === 'min-height') declaration.remove();
      });
    }
  },
});
