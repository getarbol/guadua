/**
 * Keeps the interface on its system (docs/ui-system.md): a text size outside the scale, a duration outside the four
 * steps, or `tabular-nums` fails `bun run check`, with the place and the rule it breaks. It reads the source as text
 * and runs nothing.
 *
 *   bun scripts/check-ui-system.ts
 *
 * A new size, a new duration or a new exception is a row in that document first, and then a value here.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** The scale: six sizes for text, five for titles. */
const SIZES = new Set([12, 13, 14, 15, 16, 18, 22, 28, 36, 44, 54]);

/** The four durations a class may name, in milliseconds. */
const DURATIONS = new Set([100, 150, 250, 400]);

/** A letter inside a shape smaller than 20px is part of the drawing: the file, and the size the shape allows. */
const DRAWN_LETTERS = new Set<string>();

const root = join(import.meta.dirname, '..');
const problems: string[] = [];

function check(file: string, text: string): void {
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

/** What draws nothing: the documentation pages' types. */
const NOT_THE_APP = ['src/docs/'];

const sources = readdirSync(join(root, 'src'), { recursive: true, encoding: 'utf-8' })
  .map((path) => `src/${path.replaceAll('\\', '/')}`)
  .filter((file) => /\.tsx?$/u.test(file))
  .sort((a, b) => a.localeCompare(b));
for (const file of sources) {
  if (!NOT_THE_APP.some((folder) => file.startsWith(folder))) {
    check(file, readFileSync(join(root, file), 'utf-8'));
  }
}
check('src/theme.css', readFileSync(join(root, 'src/theme.css'), 'utf-8'));

if (problems.length > 0) {
  console.error(`The interface system (docs/ui-system.md) refuses ${problems.length}:\n`);
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The interface is on its system: every text size and duration is one of docs/ui-system.md.');
