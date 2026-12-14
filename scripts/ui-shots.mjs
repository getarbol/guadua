#!/usr/bin/env node
/// <reference lib="dom" />
// Parameter types are inline JSDoc. The audit runs inside the page (page.evaluate sends one function), so its
// helpers live inside it and it is long; pictures are taken one after another, so a slow dev server keeps up.
/* oxlint-disable complexity, no-await-in-loop, no-inline-comments, unicorn/consistent-function-scoping */
/**
 * Pictures every screen a product lists in `guadua.shots.mjs`, in each of its states, at desk and phone width, light
 * and dark, and measures what a person would see as broken: text cut by its box, a page wider than the phone, a
 * size or a duration outside the system, a control without a name, a failed call, a console error. Agents changed
 * screens they had never looked at; this is how a change is looked at before it is called done.
 *
 *   npx guadua-shots                 every screen
 *   npx guadua-shots --only=keys     the screens whose name contains «keys»
 *
 * The product runs its own dev server and gives its address in the config; the config's `setup` answers the calls
 * the screen makes with invented data, so nothing real is read and no account is needed. Pictures, the report and the
 * proof the Stop hook (`guadua-ui-gate`) reads go to `.guadua/` (ignored by Git). Exit code 1 when a problem is found.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * @typedef {any} Page Playwright's page; Playwright is the product's dependency, not Guadua's.
 * @typedef {{ name: string, path: string, states?: string[], ready?: string, ignore?: string[],
 *   act?: (page: Page, at: { state: string, phone: boolean }) => Promise<unknown> }} Screen
 * @typedef {{ url: string, ready?: string, settle?: number, locale?: string, variants?: string[], screens: Screen[],
 *   setup?: (page: Page, at: { state: string, theme: string, screen: string, phone: boolean }) => Promise<unknown> }} Config
 * @typedef {{ name: string, viewport: { width: number, height: number }, theme: 'light' | 'dark',
 *   isMobile?: boolean, hasTouch?: boolean }} Variant
 * @typedef {{ file: string, problems: string[] }} Result
 */

const root = process.cwd();
const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, ...value] = arg.replace(/^--/u, '').split('=');
    return [key, value.length > 0 ? value.join('=') : true];
  })
);

const SIZES = [12, 13, 14, 15, 16, 18, 22, 28, 36, 44, 54];
const DURATIONS = [0, 100, 150, 250, 400];
/** @type {Variant[]} */
const VARIANTS = [
  { name: 'desk', viewport: { width: 1440, height: 900 }, theme: 'light' },
  { name: 'desk-dark', viewport: { width: 1440, height: 900 }, theme: 'dark' },
  { name: 'phone', viewport: { width: 390, height: 844 }, theme: 'light', isMobile: true, hasTouch: true },
];

const configPath = join(root, 'guadua.shots.mjs');
if (!existsSync(configPath)) {
  console.error(
    'guadua-shots: no guadua.shots.mjs in this folder. See the guadua skill, «Look before done».'
  );
  process.exit(2);
}
const configModule = await import(pathToFileURL(configPath).href);
/** @type {Config} */
const config = configModule.default;

/** @type {any} */
let playwright;
try {
  playwright = createRequire(join(root, 'package.json'))('playwright');
} catch {
  playwright = createRequire(import.meta.url)('playwright');
}

const out = resolve(root, '.guadua/shots');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const only = typeof args.only === 'string' ? args.only : undefined;
const screens = config.screens.filter((screen) => !only || screen.name.includes(only));
const variants = VARIANTS.filter((variant) => !config.variants || config.variants.includes(variant.name));
const browser = await playwright.chromium.launch();
/** @type {Result[]} */
const results = [];

for (const screen of screens) {
  for (const state of screen.states ?? ['default']) {
    for (const variant of variants) {
      results.push(await picture(screen, state, variant));
    }
  }
}
await browser.close();

const problems = results.flatMap((result) => result.problems.map((problem) => `${result.file}: ${problem}`));
const report = { at: new Date().toISOString(), pictures: results.map(({ file }) => file), problems };
writeFileSync(join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
writeFileSync(
  resolve(root, '.guadua/proof.json'),
  `${JSON.stringify({ at: report.at, only: only ?? null, pictures: report.pictures.length, problems: problems.length }, null, 2)}\n`
);
console.log(`${results.length} pictures in .guadua/shots/`);
if (problems.length > 0) {
  console.log(`\n${problems.length} problems:\n${problems.map((problem) => `- ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log('No measured problem. Now look at every picture: measuring finds only what can be measured.');

/**
 * One picture of one screen in one state and one variant, with what the audit and the page reported.
 * @param {Screen} screen The screen from the config.
 * @param {string} state The state its `setup` answers for.
 * @param {Variant} variant The width and theme.
 * @returns {Promise<Result>} The picture's file name and its problems.
 */
async function picture(screen, state, variant) {
  const file = `${screen.name}-${state}-${variant.name}.png`;
  const context = await browser.newContext({
    viewport: variant.viewport,
    isMobile: variant.isMobile,
    hasTouch: variant.hasTouch,
    deviceScaleFactor: 1,
    colorScheme: variant.theme,
    locale: config.locale ?? 'es-CO',
  });
  const page = await context.newPage();
  /** @type {string[]} */
  const found = [];
  page.on('console', (/** @type {any} */ message) => {
    // A failed call is reported with its address by the response listener.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
      found.push(`console error: ${message.text().slice(0, 160)}`);
    }
  });
  page.on('response', (/** @type {any} */ response) => {
    if (response.status() >= 400) {
      const url = new URL(response.url());
      found.push(`${response.status()} from ${response.request().method()} ${url.host}${url.pathname}`);
    }
  });
  page.on('pageerror', (/** @type {Error} */ error) => {
    found.push(`page error: ${error.message.slice(0, 160)}`);
  });
  await page.addInitScript((/** @type {string} */ theme) => {
    try {
      localStorage.setItem('guadua:theme', theme);
    } catch {
      // A page without storage keeps the system's theme.
    }
  }, variant.theme);
  try {
    await config.setup?.(page, {
      state,
      theme: variant.theme,
      screen: screen.name,
      phone: Boolean(variant.isMobile),
    });
    await page.goto(new URL(screen.path, config.url).href, { waitUntil: 'commit' });
    await page.waitForSelector(screen.ready ?? config.ready ?? 'h1', { timeout: 20_000 });
    await page.waitForTimeout(config.settle ?? 800);
    await screen.act?.(page, { state, phone: Boolean(variant.isMobile) });
    await page.waitForTimeout(450);
    // A dialog is pictured as the window shows it; a page whole, however long.
    await page.screenshot({ path: join(out, file), fullPage: !screen.act, animations: 'disabled' });
    found.push(
      ...(await page.evaluate(audit, { sizes: SIZES, durations: DURATIONS, ignore: screen.ignore ?? [] }))
    );
  } catch (error) {
    found.push(
      `could not picture it: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`
    );
    await page.screenshot({ path: join(out, file), fullPage: true }).catch(() => undefined);
  }
  await context.close();
  return { file, problems: [...new Set(found)] };
}

/**
 * Runs in the page: what can be measured of a broken screen.
 * @param {{ sizes: number[], durations: number[], ignore: string[] }} rules The system's sizes and durations, and
 *   the selectors the product asked to leave out.
 * @returns {string[]} One line per problem.
 */
function audit({ sizes, durations, ignore }) {
  /** @type {string[]} */
  const found = [];
  const pixels = (/** @type {string} */ value) => Number(value.replace('px', ''));
  const hasOwnText = (/** @type {Element} */ element) =>
    [...element.childNodes].some((node) => node.nodeType === 3 && (node.textContent ?? '').trim() !== '');
  const describe = (/** @type {Element} */ element) => {
    const text = (element.getAttribute('aria-label') ?? element.textContent ?? '')
      .trim()
      .replaceAll(/\s+/gu, ' ');
    return `<${element.tagName.toLowerCase()}> «${text.slice(0, 40)}»`;
  };
  const visible = (/** @type {Element} */ element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    // checkVisibility also counts an ancestor at opacity 0; inert and aria-hidden parts wait to be shown.
    const shown = element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
    const away = element.closest('[inert], [aria-hidden="true"]') !== null;
    return shown && !away && box.width > 0 && box.height > 0 && style.visibility !== 'hidden';
  };
  const scrollsBetween = (/** @type {Element} */ leaf, /** @type {Element} */ container) => {
    for (let at = leaf.parentElement; at && at !== container; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (/auto|scroll/u.test(`${style.overflowY} ${style.overflowX}`)) {
        return true;
      }
    }
    return false;
  };
  // A word half inside a box that hides its overflow. What sits wholly outside is hidden on purpose, and what a
  // scrolling area holds can be scrolled to. A descender may pass its line by a little; a cut word passes it by more.
  const partlyCut = (/** @type {Element} */ container) => {
    const edge = container.getBoundingClientRect();
    return [...container.querySelectorAll('*')].find((leaf) => {
      if (!hasOwnText(leaf) || !visible(leaf) || scrollsBetween(leaf, container)) {
        return false;
      }
      const box = leaf.getBoundingClientRect();
      const slack = Math.max(4, pixels(getComputedStyle(leaf).fontSize) * 0.6);
      const inside =
        box.bottom > edge.top && box.top < edge.bottom && box.right > edge.left && box.left < edge.right;
      const beyond =
        box.bottom > edge.bottom + slack ||
        box.top < edge.top - slack ||
        box.right > edge.right + slack ||
        box.left < edge.left - slack;
      return inside && beyond;
    });
  };
  const named = (/** @type {Element} */ element) => {
    const label = (
      element.getAttribute('aria-label') ??
      element.getAttribute('aria-labelledby') ??
      element.textContent ??
      ''
    ).trim();
    // A control inside a <label>, or one a <label for> names, takes the label's words.
    const wrapping = element.closest('label')?.textContent?.trim() ?? '';
    const labels =
      element instanceof HTMLButtonElement || element instanceof HTMLInputElement
        ? (element.labels?.length ?? 0)
        : 0;
    return (
      label !== '' ||
      wrapping !== '' ||
      labels > 0 ||
      element.hasAttribute('placeholder') ||
      element.getAttribute('type') === 'hidden'
    );
  };

  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    found.push(
      `the page is ${document.documentElement.scrollWidth - window.innerWidth}px wider than the window`
    );
  }
  for (const element of document.body.querySelectorAll('*')) {
    const box = element.getBoundingClientRect();
    // A drawing keeps its own type and pace; a visually hidden label (1 px) is meant to be cut.
    const ignored = ignore.some((selector) => element.closest(selector)) || element.closest('svg');
    if (ignored || !visible(element) || box.width <= 1 || box.height <= 1) {
      continue;
    }
    const style = getComputedStyle(element);
    const size = Math.round(pixels(style.fontSize));
    if (hasOwnText(element) && !sizes.includes(size)) {
      found.push(`text at ${size}px, outside the system: ${describe(element)}`);
    }
    const clips = /hidden|clip/u.test(`${style.overflowX} ${style.overflowY}`);
    if (clips && style.textOverflow !== 'ellipsis' && style.webkitLineClamp === 'none') {
      const cut = partlyCut(element);
      if (cut) {
        found.push(`text cut by its box: ${describe(cut)}`);
      }
    }
    // A loop (a spinner, a shimmer) keeps its own pace; only what arrives, leaves or answers a hand is measured.
    const loops = style.animationIterationCount.split(',').some((count) => count.trim() === 'infinite');
    const timings = loops ? [style.transitionDuration] : [style.transitionDuration, style.animationDuration];
    for (const part of timings.join(',').split(',')) {
      const value = part.trim();
      const ms = Math.round(Number(value.replace(/m?s$/u, '')) * (value.endsWith('ms') ? 1 : 1000));
      if (!Number.isNaN(ms) && !durations.includes(ms)) {
        found.push(`a duration of ${ms}ms, outside the system: ${describe(element)}`);
      }
    }
    const interactive = element.matches(
      'button, a[href], [role="button"], [role="menuitem"], input, select, textarea'
    );
    if (interactive && !named(element)) {
      found.push(`a control without a name: ${element.outerHTML.slice(0, 80)}`);
    }
  }
  for (const image of document.querySelectorAll('img:not([alt])')) {
    found.push(`an image without alt: ${image.getAttribute('src')?.slice(0, 60)}`);
  }
  return found;
}
