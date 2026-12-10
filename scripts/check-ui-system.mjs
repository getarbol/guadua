#!/usr/bin/env node
/**
 * Keeps the interface on its system (docs/ui-system.md): a text size outside the scale, a duration outside the four
 * steps, or `tabular-nums` fails `bun run check`, with the place and the rule it breaks. It reads the source as text
 * and runs nothing.
 *
 *   node scripts/check-ui-system.mjs                        Guadua's own src/
 *   guadua-check src                                        a product's folder, from its root (the package's bin)
 *
 * A product names what the check skips and its drawn letters in its package.json, each with its reason in its own
 * documentation:
 *
 *   "guaduaCheck": {
 *     "ignore": ["src/modules/", "src/lib/paraglide/"],   folders or files it does not draw
 *     "drawnLetters": ["src/features/arbi/answer-text.tsx:9"]   a letter inside a shape under 20px: the file and size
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
 * @returns {{ ignore: string[], drawnLetters: string[] }} The folders it skips and its drawn letters.
 */
function readExceptions() {
  if (own) {
    return { ignore: [], drawnLetters: [] };
  }
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
  } catch {
    return { ignore: [], drawnLetters: [] };
  }
  const config = manifest?.guaduaCheck ?? {};
  return { ignore: strings(config.ignore), drawnLetters: strings(config.drawnLetters) };
}

const exceptions = readExceptions();

/** A letter inside a shape smaller than 20px is part of the drawing: the file, and the size the shape allows. */
const DRAWN_LETTERS = new Set(exceptions.drawnLetters);
/** @type {string[]} */
const problems = [];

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
  .filter((file) => /\.(?:tsx?|css)$/u.test(file) && !file.includes('node_modules/'))
  .sort((a, b) => a.localeCompare(b));
for (const file of sources) {
  if (!NOT_THE_APP.some((skipped) => file.startsWith(skipped))) {
    check(file, readFileSync(join(root, file), 'utf-8'));
  }
}

if (problems.length > 0) {
  console.error(`The interface system (docs/ui-system.md) refuses ${problems.length}:\n`);
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The interface is on its system: every text size and duration is one of docs/ui-system.md.');
