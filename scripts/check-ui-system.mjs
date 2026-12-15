#!/usr/bin/env node
/**
 * Keeps the interface on its system (docs/ui-system.md): a text size outside the scale, a duration outside the four
 * steps, or `tabular-nums` fails `bun run check`, with the place and the rule it breaks. It reads the source as text
 * and runs nothing.
 *
 * A size is read from a Tailwind class (`text-[17px]`), a declaration (`font-size: 17px`, the `font:` shorthand), each
 * px bound of a `clamp()` that sets a size, and an SVG or JSX attribute (`fontSize={17}`, `font-size="17"`). A
 * duration is read from a class (`duration-300`) and from a declaration: `transition`, `animation`, `transitionDuration`
 * or any `*-duration`, in ms or s (`0s` is no motion and passes; a transition's delay is not a duration). A loop
 * (`infinite`) is a scene with its own clock ("Motion") and passes.
 *
 *   node scripts/check-ui-system.mjs                        Guadua's own src/
 *   guadua-check src                                        a product's folder, from its root (the package's bin)
 *
 * A product names what the check skips and its drawn letters in its package.json, each with its reason in its own
 * documentation:
 *
 *   "guaduaCheck": {
 *     "ignore": ["src/modules/", "src/lib/paraglide/"],   folders or files it does not draw
 *     "drawnLetters": ["src/features/arbi/answer-text.tsx:9"],   a letter inside a shape under 20px: the file and size
 *     "scenes": ["src/features/home/greeting.css", "src/app.css:logo-draw"]   a scene with its own clock ("Motion"):
 *       a whole file, or a file and the name of the animation that plays it; its durations pass
 *   }
 *
 * A new size, a new duration or a new exception is a row in that document first, and then a value here.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** The scale: six sizes for text, five for titles. */
const SIZES = new Set([12, 13, 14, 15, 16, 18, 22, 28, 36, 44, 54]);

/** The four durations a class may name, in milliseconds. */
const DURATIONS = new Set([100, 150, 250, 400]);

/** Guadua's own source, or the folder a product names (relative to where it runs). */
const named = process.argv.at(2);
const own = named === undefined;
const root = own ? join(import.meta.dirname, '..') : process.cwd();
const folder = own ? 'src' : named;

/**
 * The strings of a list a product wrote, or none.
 *
 * @param {unknown} list What package.json holds there.
 * @returns {string[]} Its strings.
 */
function strings(list) {
  return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
}

/**
 * The product's own exceptions, from its package.json. Guadua's own check has none.
 *
 * @returns {{ ignore: string[], drawnLetters: string[], scenes: string[] }} The folders it skips, its drawn letters
 *   and its scenes.
 */
function readExceptions() {
  if (own) {
    return { ignore: [], drawnLetters: [], scenes: [] };
  }
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
  } catch {
    return { ignore: [], drawnLetters: [], scenes: [] };
  }
  const config = manifest?.guaduaCheck ?? {};
  return {
    ignore: strings(config.ignore),
    drawnLetters: strings(config.drawnLetters),
    scenes: strings(config.scenes),
  };
}

const exceptions = readExceptions();

/** A letter inside a shape smaller than 20px is part of the drawing: the file, and the size the shape allows. */
const DRAWN_LETTERS = new Set(exceptions.drawnLetters);
/**
 * The scenes, whose durations are their own clock: a file, or `file:animation`. Guadua's own are the ones
 * docs/ui-system.md lists ("Motion") that are not in brand.css.
 */
const SCENES = own ? ['src/theme.css:problem-draw'] : exceptions.scenes;
const SCENE_FILES = SCENES.filter((entry) => !/:[\w-]+$/u.test(entry) || entry.endsWith('.css'));
/** @type {string[]} */
const problems = [];

/**
 * Whether a size is on the scale, or is a drawn letter the product named for this file.
 *
 * @param {string} file The file it is in.
 * @param {number} size The size in px.
 * @returns {boolean} It may stay.
 */
function allowedSize(file, size) {
  return SIZES.has(size) || DRAWN_LETTERS.has(`${file}:${size}`);
}

/**
 * A value's comma-separated items, leaving the commas inside brackets (`cubic-bezier(…)`, `clamp(…)`) alone.
 *
 * @param {string} value A declaration's value.
 * @returns {string[]} Its items.
 */
function items(value) {
  /** @type {string[]} */
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const char = value.charAt(index);
    if (char === '(') {
      depth += 1;
    } else if (char === ')') {
      depth -= 1;
    } else if (char === ',' && depth === 0) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(value.slice(start));
  return parts;
}

/** A time with its unit, not part of a longer number or word. */
const TIME = /(?<![\w.])(\d*\.?\d+)(ms|s)\b/gu;

/**
 * The milliseconds a time names.
 *
 * @param {RegExpMatchArray} match A match of `TIME`.
 * @returns {number} Milliseconds.
 */
function milliseconds(match) {
  const [, amount, unit] = match;
  const value = Number(amount);
  return Math.round(unit === 's' ? value * 1000 : value);
}

/**
 * The line a place in a text is on, counted from one.
 *
 * @param {string} text The whole text.
 * @param {number} index The place.
 * @returns {number} Its line.
 */
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

/**
 * Each px bound of a clamp() that sets a size.
 *
 * @param {string} file The file it is in.
 * @param {string} at Its place, as the report names it.
 * @param {string} clamp The whole `clamp(…)`, as written.
 * @param {string} bounds What the brackets hold.
 */
function checkClamp(file, at, clamp, bounds) {
  for (const bound of bounds.matchAll(/(\d+(?:\.\d+)?)px/gu)) {
    if (!allowedSize(file, Number(bound[1]))) {
      problems.push(`${at}  ${clamp}: ${bound[0]} is not a size of the scale ("The scale")`);
    }
  }
}

/**
 * The size a `font`, `font-size` or `fontSize` declaration names, and the line reading misses: a clamp()'s bounds,
 * the shorthand's size, and a JSX style's number.
 *
 * @param {string} file The file it is in.
 * @param {string} at Its place, as the report names it.
 * @param {string} property The property, as written.
 * @param {string} value Its value.
 */
function checkFontDeclaration(file, at, property, value) {
  const clamp = /clamp\(([^)]*)\)/u.exec(value);
  if (clamp !== null) {
    checkClamp(file, at, clamp[0], clamp[1] ?? '');
    return;
  }
  // `font-size: 17px` is the line reading's; a JSX style writes a number, the shorthand a size before its family.
  const pattern =
    property === 'font'
      ? /(?<![\w.-])(\d+(?:\.\d+)?)px(?=\s*\/|\s+['"\w-])/u
      : property === 'fontSize' && /^['"]?(\d+(?:\.\d+)?)(?:px)?['"]?\s*(?:[,}]|$)/u;
  const size = pattern ? pattern.exec(value.trim()) : null;
  if (size !== null && !allowedSize(file, Number(size[1]))) {
    problems.push(`${at}  ${property}: ${size[1]}px is not a size of the scale ("The scale")`);
  }
}

/**
 * The sizes the line reading misses: the `font:` shorthand, a `clamp()` size in a declaration or a class, and an SVG
 * or JSX attribute, each reported at its line.
 *
 * @param {string} file Where the text came from, as the report names it.
 * @param {string} text The file's whole text.
 */
function checkSizes(file, text) {
  for (const match of text.matchAll(/(?<![\w-])(font|font-size|fontSize)\s*:\s*([^;{}\n]*)/gu)) {
    checkFontDeclaration(file, `${file}:${lineOf(text, match.index)}`, match[1] ?? '', match[2] ?? '');
  }
  // A Tailwind clamp in a class: text-[clamp(30px,4vw,44px)].
  for (const match of text.matchAll(/text-\[clamp\(([^)\]]*)\)\]/gu)) {
    checkClamp(file, `${file}:${lineOf(text, match.index)}`, match[0], match[1] ?? '');
  }
  // An SVG or JSX size: fontSize={17}, fontSize="17", font-size="17px".
  const attribute = /(?<![\w-])(?:fontSize|font-size)=(?:\{\s*['"]?|['"])(\d+(?:\.\d+)?)(?:px)?['"]?\s*\}?/gu;
  for (const match of text.matchAll(attribute)) {
    if (!allowedSize(file, Number(match[1]))) {
      problems.push(
        `${file}:${lineOf(text, match.index)}  ${match[0].trim()} is not a size of the scale ("The scale")`
      );
    }
  }
}

/**
 * The durations a declaration names: `transition`, `animation`, `transitionDuration`, `animationDuration` or any
 * `*-duration`. In a shorthand the first time of each item is its duration and the next its delay. A loop and a named
 * scene keep their own clock, and `0s` is no motion.
 *
 * @param {string} file Where the text came from, as the report names it.
 * @param {string} text The file's whole text.
 */
function checkDurations(file, text) {
  if (SCENE_FILES.some((scene) => file === scene || file.startsWith(scene))) {
    return;
  }
  const scenes = new Set(
    SCENES.filter((entry) => entry.startsWith(`${file}:`)).map((entry) => entry.slice(file.length + 1))
  );
  const motion =
    /(?<![\w-])(transition|animation|transitionDuration|animationDuration|[\w-]*-duration)\s*:\s*([^;{}\n]*)/gu;
  for (const match of text.matchAll(motion)) {
    const [, property, value] = match;
    const shorthand = property === 'transition' || property === 'animation';
    const timed = items(value ?? '').filter(
      (item) => !/\binfinite\b/u.test(item) && !item.split(/\s+/u).some((word) => scenes.has(word))
    );
    for (const item of timed) {
      const times = [...item.matchAll(TIME)];
      for (const time of shorthand ? times.slice(0, 1) : times) {
        const ms = milliseconds(time);
        if (ms !== 0 && !DURATIONS.has(ms)) {
          problems.push(
            `${file}:${lineOf(text, match.index)}  ${property}: ${time[0]} is not one of the four durations ("Motion")`
          );
        }
      }
    }
  }
}

/**
 * @param {string} file Where the text came from, as the report names it.
 * @param {string} text The file's whole text.
 */
function check(file, text) {
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    const at = `${file}:${index + 1}`;
    for (const match of line.matchAll(/text-\[(\d+(?:\.\d+)?)px\]/gu)) {
      const size = Number(match[1]);
      if (!SIZES.has(size) && !DRAWN_LETTERS.has(`${file}:${size}`)) {
        problems.push(`${at}  ${match[0]} is not a size of the scale ("The scale")`);
      }
    }
    for (const match of line.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/gu)) {
      if (!SIZES.has(Number(match[1]))) {
        problems.push(`${at}  ${match[0]} is not a size of the scale ("The scale")`);
      }
    }
    for (const match of line.matchAll(/\bduration-(?:\[(\d+)ms\]|(\d+))(?![\w-])/gu)) {
      if (!DURATIONS.has(Number(match[1] ?? match[2]))) {
        problems.push(`${at}  ${match[0]} is not one of the four durations ("Motion")`);
      }
    }
    if (/\btabular-nums\b/u.test(line) && !line.includes('`tabular-nums`')) {
      problems.push(`${at}  tabular-nums: the digits are already one width ("One face for every digit")`);
    }
  }
}

/**
 * What the check leaves out. In Guadua: the documentation pages' types, and brand.css, which Folium and the SumiMedical
 * dashboard share as it is; theme.css brings its few sizes back onto the scale. In a product: its `ignore`.
 */
const NOT_THE_APP = own ? ['src/docs/', 'src/brand.css'] : exceptions.ignore;

const sources = readdirSync(resolve(root, folder), { recursive: true, encoding: 'utf-8' })
  .map((path) => `${folder.replace(/\/$/u, '')}/${path.replaceAll('\\', '/')}`)
  .filter((file) => /\.(?:[jt]sx?|css|svg)$/u.test(file) && !file.includes('node_modules/'))
  .sort((a, b) => a.localeCompare(b));
for (const file of sources) {
  if (!NOT_THE_APP.some((skipped) => file.startsWith(skipped))) {
    const text = readFileSync(join(root, file), 'utf-8');
    check(file, text);
    checkSizes(file, text);
    checkDurations(file, text);
  }
}

if (problems.length > 0) {
  console.error(`The interface system (docs/ui-system.md) refuses ${problems.length}:\n`);
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The interface is on its system: every text size and duration is one of docs/ui-system.md.');
