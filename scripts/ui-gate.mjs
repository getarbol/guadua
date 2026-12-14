#!/usr/bin/env node
/**
 * Hooks for coding agents, so a screen leaves Guadua's system neither while it is written nor when it is called done.
 *
 * `guadua-ui-gate --edit` runs after each edit (Claude Code's PostToolUse on Edit|Write|MultiEdit). It reads the
 * lines the change added to that one file and answers at once, in a fraction of a second, when one leaves Guadua.
 *
 * `guadua-ui-gate` runs when the agent stops (Stop). It reads what changed (uncommitted files and commits not yet
 * pushed) and, when a screen is among them:
 *
 * - refuses lines that leave Guadua: another UI library, a bare native control, `window.confirm`, `tabular-nums`,
 *   motion of its own, a text size or a duration outside the system;
 * - asks for pictures newer than the change (`npx guadua-shots`), without a measured problem.
 *
 * Both answer in the hook protocol: nothing to let the agent go on, or `{"decision":"block","reason":…}` to send it
 * back to work. A second stop in a row is let through (`stop_hook_active`), so an agent never loops; the reason
 * already said what is missing. It reads files and Git only, never the network. `GUADUA_UI_GATE=off` turns it off.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const input = readInput();
const afterEdit = process.argv.includes('--edit');
if (input.stop_hook_active === true || process.env.GUADUA_UI_GATE === 'off') {
  process.exit(0);
}

const UI = /\.(tsx|jsx|css)$|(^|\/)messages\/[^/]+\.json$/u;
const NOT_UI = /(\.gen\.|\.test\.|\.spec\.|\.examples\.|(^|\/)(tests?|e2e|node_modules|dist)\/)/u;
/** @type {[RegExp, string][]} */
const LEAVES_GUADUA = [
  [
    /from ['"](@arbol-ai\/ui|@radix-ui\/|@headlessui\/|@mui\/|antd|react-bootstrap|@chakra-ui\/)/u,
    'another UI library',
  ],
  [/<(button|input|select|textarea|dialog)[\s>]/u, 'a bare native control (use Guadua’s)'],
  [/window\.(confirm|alert|prompt)\(/u, 'a browser dialog (use ConfirmDialog or useAsk)'],
  [/tabular-nums/u, 'tabular-nums (numbers share one face)'],
  [/@keyframes|animate-\[/u, 'motion of its own (theme.css draws it)'],
];
/** The sizes and durations of docs/ui-system.md, as check-ui-system.mjs knows them. */
const SIZES = new Set([12, 13, 14, 15, 16, 18, 22, 28, 36, 44, 54]);
const DURATIONS = new Set([100, 150, 250, 400]);
const DRAWN_LETTERS = new Set(drawnLetters());

if (afterEdit) {
  const path = String(input.tool_input?.file_path ?? '');
  const file = path.startsWith(`${root}/`) ? path.slice(root.length + 1) : path;
  if (file === '' || !UI.test(file) || NOT_UI.test(file)) {
    process.exit(0);
  }
  const found = offendingLines(file);
  if (found.length > 0) {
    process.stdout.write(
      JSON.stringify({
        decision: 'block',
        reason: `This edit leaves Guadua's system. Fix it now:\n${found
          .slice(0, 12)
          .map((line) => `- ${line}`)
          .join('\n')}`,
      })
    );
  }
  process.exit(0);
}

const changed = changedFiles().filter((file) => UI.test(file) && !NOT_UI.test(file));
if (changed.length === 0) {
  process.exit(0);
}

const reasons = [];
const offending = changed.flatMap((file) => offendingLines(file));
if (offending.length > 0) {
  reasons.push(
    `These lines leave Guadua:\n${offending
      .slice(0, 12)
      .map((line) => `- ${line}`)
      .join('\n')}`
  );
}

const proofPath = join(root, '.guadua/proof.json');
const newest = Math.max(
  ...changed.filter((file) => existsSync(join(root, file))).map((file) => mtime(file)),
  0
);
if (!existsSync(join(root, 'guadua.shots.mjs'))) {
  reasons.push(
    'This project has no guadua.shots.mjs. Write it (guadua skill, «Look before done»), then run npx guadua-shots.'
  );
} else if (!existsSync(proofPath) || statSync(proofPath).mtimeMs < newest) {
  reasons.push(
    'The screens changed after their last pictures. Run npx guadua-shots (your dev server running).'
  );
} else {
  const proof = JSON.parse(readFileSync(proofPath, 'utf-8'));
  if (proof.problems > 0) {
    reasons.push(
      `The last pictures found ${proof.problems} problems: .guadua/shots/report.json. Fix them, run again.`
    );
  }
}

if (reasons.length > 0) {
  reasons.push(
    'Then open every picture in .guadua/shots/ yourself, and ask a fresh agent to review them against the guadua ' +
      'skill’s «Review a screen» list without your explanation. Fix what either finds before saying it is done.'
  );
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `Changed screens: ${changed.slice(0, 8).join(', ')}\n\n${reasons.join('\n\n')}`,
    })
  );
}

/**
 * The lines a change added to a file that leave Guadua, each with what it does wrong.
 * @param {string} file The file, from the project's root.
 * @returns {string[]} One entry per offending line.
 */
function offendingLines(file) {
  const found = [];
  for (const line of addedLines(file)) {
    const quote = line.trim().slice(0, 90);
    for (const [pattern, what] of LEAVES_GUADUA) {
      if (pattern.test(line)) {
        found.push(`${file}: ${what}: ${quote}`);
      }
    }
    for (const match of line.matchAll(/text-\[(\d+(?:\.\d+)?)px\]|font-size:\s*(\d+(?:\.\d+)?)px/gu)) {
      const size = Number(match[1] ?? match[2]);
      if (!SIZES.has(size) && !DRAWN_LETTERS.has(`${file}:${size}`)) {
        found.push(
          `${file}: ${match[0]} is not a size of the scale (12 13 14 15 16 18 22 28 36 44 54): ${quote}`
        );
      }
    }
    for (const match of line.matchAll(/\bduration-(?:\[(\d+)ms\]|(\d+))(?![\w-])/gu)) {
      if (!DURATIONS.has(Number(match[1] ?? match[2]))) {
        found.push(`${file}: ${match[0]} is not one of the four durations (100 150 250 400): ${quote}`);
      }
    }
  }
  return found;
}

/**
 * The product's drawn letters (`guaduaCheck.drawnLetters` in package.json), which may be smaller than the scale.
 * @returns {string[]} Entries as `file:size`.
 */
function drawnLetters() {
  try {
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
    const list = manifest?.guaduaCheck?.drawnLetters;
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function readInput() {
  try {
    const text = readFileSync(0, 'utf-8').trim();
    return JSON.parse(text === '' ? '{}' : text);
  } catch {
    return {};
  }
}

/**
 * Git's answer, or nothing where Git is missing or refuses.
 * @param {string[]} args The arguments after `git`.
 * @returns {string} What Git printed.
 */
function git(...args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

/** Uncommitted and untracked files, and those in commits the upstream branch does not have yet. */
function changedFiles() {
  const local = git('status', '--porcelain', '--untracked-files=all')
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3).split(' -> ').pop() ?? '');
  const unpushed = git('diff', '--name-only', '@{upstream}...HEAD').split('\n').filter(Boolean);
  return [...new Set([...local, ...unpushed])];
}

/**
 * The lines a change adds to a file: all of an untracked one, the added lines of a tracked one.
 * @param {string} file The file, from the project's root.
 * @returns {string[]} The added lines.
 */
function addedLines(file) {
  const tracked = git('ls-files', '--error-unmatch', file) !== '';
  if (!tracked) {
    return existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf-8').split('\n') : [];
  }
  const base = git('rev-parse', '--verify', '--quiet', '@{upstream}').trim() || 'HEAD';
  return git('diff', base, '--', file)
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1));
}

/**
 * When the file last changed.
 * @param {string} file The file, from the project's root.
 * @returns {number} Milliseconds since the epoch.
 */
function mtime(file) {
  return statSync(join(root, file)).mtimeMs;
}
